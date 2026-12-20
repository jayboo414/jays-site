import { isPlatformBrowser } from '@angular/common';
import {
  AfterViewInit,
  Component,
  ElementRef,
  HostListener,
  Inject,
  OnDestroy,
  OnInit,
  PLATFORM_ID,
  ViewChild
} from '@angular/core';
import { GameInstructionsComponent } from '../../../../../../misc/game-instructions/game-instructions.component';
import { MuteButtonComponent } from '../../../../../../misc/mute-button/mute-button.component';
import { SoundEffectsService } from '../../../../../../services/sound-effects.service';
import { UserDataService } from '../../../../../../services/user-data.service';
import { AchievementsService } from '../../../../../../services/achievements.service';

type MinionKind = 'warrior' | 'medic' | 'witch';

interface Minion {
  id: number;
  team: 1 | 2;
  kind: MinionKind;
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  speed: number;
  range: number;
  damage: number;
  healAmount: number;
  cooldown: number;
  maxCooldown: number;
  walkPhase: number;
}

interface Projectile {
  team: 1 | 2;
  kind: 'bolt' | 'heal';
  x: number;
  y: number;
  vx: number;
  damage: number;
  life: number;
}

interface PixelPop {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  life: number;
  maxLife: number;
}

const MINION_STATS: Record<
  MinionKind,
  { cost: number; hp: number; speed: number; range: number; damage: number; heal: number; cd: number; label: string }
> = {
  warrior: { cost: 2, hp: 110, speed: 58, range: 28, damage: 16, heal: 0, cd: 0.75, label: 'Warrior' },
  medic: { cost: 3, hp: 70, speed: 48, range: 110, damage: 6, heal: 18, cd: 1.05, label: 'Medic' },
  witch: { cost: 4, hp: 55, speed: 44, range: 155, damage: 22, heal: 0, cd: 1.15, label: 'Witch' }
};

const BASE_MAX_HP = 300;
const MAX_MANA = 10;
const P1_BASE_X = 64;
const P2_BASE_X = 816;
const GROUND_Y = 338;

@Component({
  selector: 'app-summoner',
  standalone: true,
  imports: [GameInstructionsComponent, MuteButtonComponent],
  templateUrl: './summoner.component.html',
  styleUrl: './summoner.component.scss'
})
export class SummonerComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('arenaCanvas') canvasRef!: ElementRef<HTMLCanvasElement>;

  readonly width = 880;
  readonly height = 430;
  readonly costs = { warrior: 2, medic: 3, witch: 4 };

  showInstructions = true;
  mode: 'pvc' | 'pvp' = 'pvc';
  winner: 0 | 1 | 2 = 0;

  p1Hp = BASE_MAX_HP;
  p2Hp = BASE_MAX_HP;
  p1Mana = 4;
  p2Mana = 4;

  gamesPlayed = 0;
  p1Wins = 0;
  p2Wins = 0;

  private ctx!: CanvasRenderingContext2D;
  private animId = 0;
  private lastTs = 0;
  private nextId = 1;
  private cpuThinkTimer = 0.8;

  private minions: Minion[] = [];
  private projectiles: Projectile[] = [];
  private pops: PixelPop[] = [];
  private readonly isBrowser: boolean;

  constructor(
    @Inject(PLATFORM_ID) platformId: Object,
    private userData: UserDataService,
    private sfx: SoundEffectsService,
    private achievements: AchievementsService
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  ngOnInit(): void {
    this.showInstructions = !this.userData.shouldSkipInstructions('summoner');
    this.gamesPlayed = this.userData.getStat('summonerPlayed');
    this.p1Wins = this.userData.getStat('summonerP1Wins');
    this.p2Wins = this.userData.getStat('summonerP2Wins');
  }

  ngAfterViewInit(): void {
    if (!this.isBrowser) return;
    this.ctx = this.canvasRef.nativeElement.getContext('2d')!;
    this.resetMatch(false);
    this.lastTs = performance.now();
    this.loop(this.lastTs);
  }

  ngOnDestroy(): void {
    if (this.isBrowser) {
      cancelAnimationFrame(this.animId);
    }
  }

  onInstructionsStart(): void {
    this.showInstructions = false;
  }

  setMode(mode: 'pvc' | 'pvp'): void {
    if (this.mode === mode) return;
    this.mode = mode;
    this.resetMatch();
  }

  resetMatch(playSound = true): void {
    this.winner = 0;
    this.p1Hp = BASE_MAX_HP;
    this.p2Hp = BASE_MAX_HP;
    this.p1Mana = 4;
    this.p2Mana = 4;
    this.minions = [];
    this.projectiles = [];
    this.pops = [];
    this.cpuThinkTimer = 0.9;
    if (playSound) {
      this.sfx.playFlip();
    }
  }

  @HostListener('window:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent): void {
    if (this.showInstructions || this.winner || event.ctrlKey || event.metaKey || event.altKey) {
      return;
    }

    const k = event.key;
    if (k === '1') this.summon(1, 'warrior');
    else if (k === '2') this.summon(1, 'medic');
    else if (k === '3') this.summon(1, 'witch');
    else if (this.mode === 'pvp') {
      if (k === '8') this.summon(2, 'warrior');
      else if (k === '9') this.summon(2, 'medic');
      else if (k === '0') this.summon(2, 'witch');
    }
  }

  summon(team: 1 | 2, kind: MinionKind): boolean {
    if (this.showInstructions || this.winner) return false;
    const spec = MINION_STATS[kind];
    if (team === 1) {
      if (this.p1Mana < spec.cost) return false;
      this.p1Mana -= spec.cost;
    } else {
      if (this.p2Mana < spec.cost) return false;
      this.p2Mana -= spec.cost;
    }

    const spawnX = team === 1 ? P1_BASE_X + 34 : P2_BASE_X - 34;
    const laneJitter = ((this.nextId % 5) - 2) * 5;
    this.minions.push({
      id: this.nextId++,
      team,
      kind,
      x: spawnX,
      y: GROUND_Y + laneJitter,
      hp: spec.hp,
      maxHp: spec.hp,
      speed: spec.speed,
      range: spec.range,
      damage: spec.damage,
      healAmount: spec.heal,
      cooldown: 0.25,
      maxCooldown: spec.cd,
      walkPhase: Math.random() * 6
    });

    const teamAlive = this.minions.filter((m) => m.team === team && m.hp > 0);
    if (
      teamAlive.some((m) => m.kind === 'warrior') &&
      teamAlive.some((m) => m.kind === 'medic') &&
      teamAlive.some((m) => m.kind === 'witch')
    ) {
      this.achievements.trackEvent('three_musketeers');
    }

    this.spawnBurst(spawnX, GROUND_Y - 18, team === 1 ? '#a855f7' : '#ef4444', 8);
    this.sfx.playMove();
    return true;
  }

  get p1ManaInt(): number {
    return Math.floor(this.p1Mana);
  }

  get p2ManaInt(): number {
    return Math.floor(this.p2Mana);
  }

  private loop = (ts: number): void => {
    const dt = Math.min(0.05, Math.max(0.001, (ts - this.lastTs) / 1000));
    this.lastTs = ts;

    if (!this.showInstructions && !this.winner) {
      this.update(dt);
    }
    this.draw();
    this.animId = requestAnimationFrame(this.loop);
  };

  private update(dt: number): void {
    // Regenerate mana for both players
    this.p1Mana = Math.min(MAX_MANA, this.p1Mana + dt * 1.15);
    this.p2Mana = Math.min(MAX_MANA, this.p2Mana + dt * 1.15);

    // CPU AI in 1-player mode
    if (this.mode === 'pvc') {
      this.cpuThinkTimer -= dt;
      if (this.cpuThinkTimer <= 0) {
        this.runCpuSummon();
        this.cpuThinkTimer = 0.75 + Math.random() * 0.9;
      }
    }

    // Update minions
    for (const m of this.minions) {
      if (m.hp <= 0) continue;
      m.cooldown = Math.max(0, m.cooldown - dt);

      const dir = m.team === 1 ? 1 : -1;
      const enemyBaseX = m.team === 1 ? P2_BASE_X : P1_BASE_X;

      // 1. Medic prioritizes healing injured friendly minions within range
      if (m.kind === 'medic') {
        const injuredAlly = this.findNearestInjuredAlly(m);
        if (injuredAlly) {
          if (m.cooldown <= 0) {
            injuredAlly.hp = Math.min(injuredAlly.maxHp, injuredAlly.hp + m.healAmount);
            m.cooldown = m.maxCooldown;
            this.spawnBurst(injuredAlly.x, injuredAlly.y - 20, '#4ade80', 6);
          }
          continue; // hold position while healing
        }
      }

      // 2. Find nearest enemy minion or enemy base in range
      const targetEnemy = this.findNearestEnemy(m);
      const distToEnemy = targetEnemy ? Math.abs(targetEnemy.x - m.x) : Infinity;
      const distToBase = Math.abs(enemyBaseX - m.x);

      if (distToEnemy <= m.range) {
        if (m.cooldown <= 0 && targetEnemy) {
          m.cooldown = m.maxCooldown;
          if (m.kind === 'witch') {
            this.projectiles.push({
              team: m.team,
              kind: 'bolt',
              x: m.x + dir * 12,
              y: m.y - 18,
              vx: dir * 240,
              damage: m.damage,
              life: 1.1
            });
          } else {
            targetEnemy.hp -= m.damage;
            this.spawnBurst(targetEnemy.x, targetEnemy.y - 18, '#fde047', 5);
          }
        }
      } else if (distToBase <= m.range + 16) {
        if (m.cooldown <= 0) {
          m.cooldown = m.maxCooldown;
          this.damageBase(m.team === 1 ? 2 : 1, m.damage);
          this.spawnBurst(enemyBaseX, GROUND_Y - 34, '#f97316', 7);
        }
      } else {
        // March forward toward enemy base (medics never pass in front of allied troops)
        let canAdvance = true;
        if (m.kind === 'medic') {
          const frontAllies = this.minions.filter(
            (a) => a.team === m.team && a.hp > 0 && a.kind !== 'medic'
          );
          if (frontAllies.length > 0) {
            if (dir === 1) {
              const frontX = Math.max(...frontAllies.map((a) => a.x));
              const maxX = frontX - 26;
              if (m.x >= maxX) {
                canAdvance = false;
              } else {
                m.x = Math.min(maxX, m.x + dir * m.speed * dt);
                m.walkPhase += dt * 10;
                canAdvance = false;
              }
            } else {
              const frontX = Math.min(...frontAllies.map((a) => a.x));
              const minX = frontX + 26;
              if (m.x <= minX) {
                canAdvance = false;
              } else {
                m.x = Math.max(minX, m.x + dir * m.speed * dt);
                m.walkPhase += dt * 10;
                canAdvance = false;
              }
            }
          }
        }
        if (canAdvance) {
          m.x += dir * m.speed * dt;
          m.walkPhase += dt * 10;
        }
      }
    }

    // Update ranged witch bolts
    for (const p of this.projectiles) {
      p.x += p.vx * dt;
      p.life -= dt;

      const hitEnemy = this.minions.find(
        (m) => m.team !== p.team && m.hp > 0 && Math.abs(m.x - p.x) < 14
      );
      if (hitEnemy) {
        hitEnemy.hp -= p.damage;
        p.life = 0;
        this.spawnBurst(hitEnemy.x, hitEnemy.y - 18, '#c084fc', 7);
        continue;
      }

      const enemyBaseX = p.team === 1 ? P2_BASE_X : P1_BASE_X;
      if (Math.abs(enemyBaseX - p.x) < 22) {
        this.damageBase(p.team === 1 ? 2 : 1, p.damage);
        p.life = 0;
        this.spawnBurst(enemyBaseX, GROUND_Y - 34, '#c084fc', 8);
      }
    }

    // Remove dead minions & expired projectiles
    for (const m of this.minions) {
      if (m.hp <= 0) {
        this.spawnBurst(m.x, m.y - 16, m.team === 1 ? '#a855f7' : '#ef4444', 10);
      }
    }
    this.minions = this.minions.filter((m) => m.hp > 0);
    this.projectiles = this.projectiles.filter((p) => p.life > 0);

    // Update pixel particles
    for (const pop of this.pops) {
      pop.x += pop.vx * dt;
      pop.y += pop.vy * dt;
      pop.vy += 120 * dt;
      pop.life++;
    }
    this.pops = this.pops.filter((pop) => pop.life < pop.maxLife);
  }

  private runCpuSummon(): void {
    const cpuMinions = this.minions.filter((m) => m.team === 2);
    const hasWarrior = cpuMinions.some((m) => m.kind === 'warrior');
    const injuredCount = cpuMinions.filter((m) => m.hp < m.maxHp * 0.75).length;

    if (!hasWarrior && this.p2Mana >= 2) {
      this.summon(2, 'warrior');
    } else if (injuredCount >= 1 && this.p2Mana >= 3 && Math.random() < 0.55) {
      this.summon(2, 'medic');
    } else if (this.p2Mana >= 4 && Math.random() < 0.65) {
      this.summon(2, 'witch');
    } else if (this.p2Mana >= 6) {
      this.summon(2, 'warrior');
    }
  }

  private findNearestEnemy(self: Minion): Minion | undefined {
    let best: Minion | undefined;
    let bestDist = Infinity;
    for (const other of this.minions) {
      if (other.team === self.team || other.hp <= 0) continue;
      const d = Math.abs(other.x - self.x);
      if (d < bestDist) {
        bestDist = d;
        best = other;
      }
    }
    return best;
  }

  private findNearestInjuredAlly(medic: Minion): Minion | undefined {
    let best: Minion | undefined;
    let bestDist = Infinity;
    for (const ally of this.minions) {
      if (ally.team !== medic.team || ally.id === medic.id || ally.hp <= 0 || ally.hp >= ally.maxHp) continue;
      const d = Math.abs(ally.x - medic.x);
      if (d <= medic.range && d < bestDist) {
        bestDist = d;
        best = ally;
      }
    }
    return best;
  }

  private damageBase(targetTeam: 1 | 2, amount: number): void {
    if (this.winner) return;
    if (targetTeam === 1) {
      this.p1Hp = Math.max(0, this.p1Hp - amount);
      if (this.p1Hp === 0) this.finishMatch(2);
    } else {
      this.p2Hp = Math.max(0, this.p2Hp - amount);
      if (this.p2Hp === 0) this.finishMatch(1);
    }
  }

  private finishMatch(winningTeam: 1 | 2): void {
    this.winner = winningTeam;
    this.gamesPlayed = this.userData.incrementStat('summonerPlayed');
    if (winningTeam === 1) {
      this.p1Wins = this.userData.incrementStat('summonerP1Wins');
      this.sfx.playWin();
    } else {
      this.p2Wins = this.userData.incrementStat('summonerP2Wins');
      if (this.mode === 'pvc') {
        this.sfx.playGameOver();
      } else {
        this.sfx.playWin();
      }
    }
  }

  private spawnBurst(x: number, y: number, color: string, count: number): void {
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2 + Math.random() * 0.4;
      const spd = 25 + Math.random() * 65;
      this.pops.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 35,
        color,
        life: 0,
        maxLife: 18 + Math.floor(Math.random() * 12)
      });
    }
  }

  // --- 2D Pixel-Art Arena Rendering ---
  private draw(): void {
    const ctx = this.ctx;
    if (!ctx) return;

    // 1. Pixel dusk sky + stars
    const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
    sky.addColorStop(0, '#0f0a24');
    sky.addColorStop(0.5, '#3b1566');
    sky.addColorStop(1, '#9d174d');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, this.width, GROUND_Y);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
    for (const [sx, sy] of [
      [55, 26], [140, 18], [235, 38], [340, 14], [460, 28],
      [575, 16], [685, 34], [790, 20], [845, 44]
    ]) {
      ctx.fillRect(sx, sy, 2, 2);
    }

    // Far misty mountain silhouettes
    ctx.fillStyle = '#1e1344';
    const farPeaks = [0, 110, 220, 350, 470, 590, 720, 880];
    for (let i = 0; i < farPeaks.length - 1; i++) {
      const mid = (farPeaks[i] + farPeaks[i + 1]) / 2;
      const ph = 95 + (i % 3) * 32;
      ctx.beginPath();
      ctx.moveTo(farPeaks[i], GROUND_Y);
      ctx.lineTo(mid, GROUND_Y - ph);
      ctx.lineTo(farPeaks[i + 1], GROUND_Y);
      ctx.closePath();
      ctx.fill();
    }

    // Mid-ground shaded & snow-capped Middle-earth / Westeros peaks
    const peaks = [0, 95, 195, 310, 430, 545, 665, 780, 880];
    for (let i = 0; i < peaks.length - 1; i++) {
      const lx = peaks[i];
      const rx = peaks[i + 1];
      const mid = (lx + rx) / 2;
      const ph = 65 + (i % 3) * 34;
      const py = GROUND_Y - ph;

      // Lit western slope
      ctx.fillStyle = '#4c1d95';
      ctx.beginPath();
      ctx.moveTo(lx, GROUND_Y);
      ctx.lineTo(mid, py);
      ctx.lineTo(mid + 6, GROUND_Y);
      ctx.closePath();
      ctx.fill();

      // Shadowed eastern slope
      ctx.fillStyle = '#25104d';
      ctx.beginPath();
      ctx.moveTo(mid, py);
      ctx.lineTo(mid + 6, GROUND_Y);
      ctx.lineTo(rx, GROUND_Y);
      ctx.closePath();
      ctx.fill();

      // Snow-capped crest
      ctx.fillStyle = 'rgba(241, 245, 249, 0.78)';
      ctx.beginPath();
      ctx.moveTo(mid, py);
      ctx.lineTo(mid - 16, py + 22);
      ctx.lineTo(mid - 4, py + 17);
      ctx.lineTo(mid + 14, py + 24);
      ctx.closePath();
      ctx.fill();
    }

    // Horizon mist
    const mist = ctx.createLinearGradient(0, GROUND_Y - 26, 0, GROUND_Y);
    mist.addColorStop(0, 'rgba(248, 250, 252, 0)');
    mist.addColorStop(1, 'rgba(248, 250, 252, 0.16)');
    ctx.fillStyle = mist;
    ctx.fillRect(0, GROUND_Y - 26, this.width, 26);

    // 2. Detailed Grass Verge, Cobblestone Street & Foreground Rocks
    ctx.fillStyle = '#14532d';
    ctx.fillRect(0, GROUND_Y - 12, this.width, 16);
    ctx.fillStyle = '#166534';
    for (let gx = 6; gx < this.width; gx += 22) {
      ctx.fillRect(gx, GROUND_Y - 14, 4, 4);
      ctx.fillRect(gx + 8, GROUND_Y - 13, 3, 3);
    }

    // Road curb & mortar bed
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, GROUND_Y + 4, this.width, this.height - GROUND_Y);
    ctx.fillStyle = '#475569';
    ctx.fillRect(0, GROUND_Y + 4, this.width, 4);

    // Staggered beveled cobblestone pavers
    for (let row = 0; row < 3; row++) {
      const ry = GROUND_Y + 11 + row * 18;
      const offset = row % 2 === 0 ? 0 : 18;
      for (let x = -offset; x < this.width; x += 36) {
        ctx.fillStyle = (x + row) % 72 === 0 ? '#334155' : '#3f4b5e';
        ctx.beginPath();
        ctx.roundRect(x + 2, ry, 32, 14, 4);
        ctx.fill();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
        ctx.fillRect(x + 5, ry + 1, 24, 2);
      }
    }

    // Foreground rocks & roadside boulders
    for (const [rx, ry, rw, rh] of [
      [24, GROUND_Y + 44, 18, 10],
      [148, GROUND_Y + 50, 22, 12],
      [295, GROUND_Y + 46, 16, 9],
      [440, GROUND_Y + 52, 24, 12],
      [590, GROUND_Y + 45, 18, 10],
      [740, GROUND_Y + 48, 22, 11],
      [835, GROUND_Y + 44, 16, 9]
    ]) {
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.ellipse(rx, ry, rw, rh, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#64748b';
      ctx.beginPath();
      ctx.ellipse(rx - 2, ry - 2, rw * 0.72, rh * 0.62, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. Left & Right Pixel Castles (Bases)
    this.drawBase(ctx, P1_BASE_X, 1, this.p1Hp);
    this.drawBase(ctx, P2_BASE_X, 2, this.p2Hp);

    // 4. Minions sorted by Y for clean depth
    const sorted = [...this.minions].sort((a, b) => a.y - b.y);
    for (const m of sorted) {
      this.drawMinion(ctx, m);
    }

    // 5. Projectiles
    for (const p of this.projectiles) {
      ctx.fillStyle = p.team === 1 ? '#38bdf8' : '#fbbf24';
      ctx.fillRect(Math.round(p.x - 5), Math.round(p.y - 3), 10, 6);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(Math.round(p.x - 2), Math.round(p.y - 2), 4, 4);
    }

    // 6. Pixel particles
    for (const pop of this.pops) {
      ctx.fillStyle = pop.color;
      ctx.fillRect(Math.round(pop.x), Math.round(pop.y), 4, 4);
    }
  }

  private drawBase(ctx: CanvasRenderingContext2D, x: number, team: 1 | 2, hp: number): void {
    ctx.save();
    ctx.translate(x, GROUND_Y);

    if (team === 1) {
      // Left Base: Gondor / Minas Tirith White-Stone Citadel
      // Outer tiered stone keep
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-38, -124, 76, 124);
      const stoneGrad = ctx.createLinearGradient(-34, -120, 34, 0);
      stoneGrad.addColorStop(0, '#f8fafc');
      stoneGrad.addColorStop(0.6, '#cbd5e1');
      stoneGrad.addColorStop(1, '#94a3b8');
      ctx.fillStyle = stoneGrad;
      ctx.fillRect(-34, -120, 68, 120);

      // Spire & royal sapphire roof
      ctx.fillStyle = '#1e40af';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-26, -120);
      ctx.lineTo(0, -162);
      ctx.lineTo(26, -120);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Battlements & royal banner
      for (let bx = -36; bx <= 24; bx += 15) {
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(bx, -132, 11, 14);
        ctx.strokeRect(bx, -132, 11, 14);
      }
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(-3, -104, 6, 30);

      // Arched Citadel Gate
      ctx.fillStyle = '#78350f';
      ctx.beginPath();
      ctx.arc(0, -32, 14, Math.PI, 0);
      ctx.lineTo(14, 0);
      ctx.lineTo(-14, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else {
      // Right Base: Barad-dur / Mordor Dark Obsidian Spire
      ctx.fillStyle = '#09090b';
      ctx.fillRect(-38, -126, 76, 126);
      const darkGrad = ctx.createLinearGradient(-34, -122, 34, 0);
      darkGrad.addColorStop(0, '#3f3f46');
      darkGrad.addColorStop(0.5, '#18181b');
      darkGrad.addColorStop(1, '#09090b');
      ctx.fillStyle = darkGrad;
      ctx.fillRect(-34, -122, 68, 122);

      // Spiked twin obsidian horns + flaming Eye beacon
      ctx.fillStyle = '#18181b';
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-34, -122);
      ctx.lineTo(-18, -166);
      ctx.lineTo(-6, -122);
      ctx.moveTo(6, -122);
      ctx.lineTo(18, -166);
      ctx.lineTo(34, -122);
      ctx.fill();
      ctx.stroke();

      // Glowing Eye of Sauron / Ember Core
      const eyeGlow = ctx.createRadialGradient(0, -148, 2, 0, -148, 16);
      eyeGlow.addColorStop(0, '#fef08a');
      eyeGlow.addColorStop(0.5, '#f97316');
      eyeGlow.addColorStop(1, 'rgba(220, 38, 38, 0)');
      ctx.fillStyle = eyeGlow;
      ctx.beginPath();
      ctx.arc(0, -148, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#09090b';
      ctx.fillRect(-1.5, -155, 3, 14);

      // Crimson iron war gate
      ctx.fillStyle = '#7f1d1d';
      ctx.beginPath();
      ctx.arc(0, -32, 14, Math.PI, 0);
      ctx.lineTo(14, 0);
      ctx.lineTo(-14, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Ornate Base HP bar above tower
    const pct = Math.max(0, hp / BASE_MAX_HP);
    ctx.fillStyle = '#09090b';
    ctx.beginPath();
    ctx.roundRect(-38, -182, 76, 13, 6);
    ctx.fill();
    ctx.fillStyle = team === 1 ? '#38bdf8' : '#ef4444';
    ctx.beginPath();
    ctx.roundRect(-36, -180, Math.max(0, Math.round(72 * pct)), 9, 4);
    ctx.fill();

    ctx.restore();
  }

  private drawMinion(ctx: CanvasRenderingContext2D, m: Minion): void {
    const dir = m.team === 1 ? 1 : -1;
    const bob = Math.abs(Math.sin(m.walkPhase)) * 3.5;
    const stride = Math.sin(m.walkPhase) * 4;
    const armor = m.team === 1 ? '#2563eb' : '#dc2626';
    const trim = m.team === 1 ? '#93c5fd' : '#fca5a5';

    ctx.save();
    ctx.translate(Math.round(m.x), Math.round(m.y - bob));
    ctx.scale(dir, 1);

    // Soft AAA ground shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
    ctx.beginPath();
    ctx.ellipse(0, bob, 13, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Animated boots
    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(-7 + stride, -7, 6, 7, 2);
    ctx.roundRect(1 - stride, -7, 6, 7, 2);
    ctx.fill();
    ctx.stroke();

    if (m.kind === 'warrior') {
      // Modern mobile game Knight / Warrior
      // Flowing team cape
      ctx.fillStyle = m.team === 1 ? '#1d4ed8' : '#991b1b';
      ctx.beginPath();
      ctx.moveTo(-6, -26);
      ctx.lineTo(-16, -6);
      ctx.lineTo(-6, -8);
      ctx.closePath();
      ctx.fill();

      // Armored torso
      ctx.fillStyle = armor;
      ctx.beginPath();
      ctx.roundRect(-9, -27, 18, 21, 5);
      ctx.fill();
      ctx.stroke();

      // Rounded steel helmet + plume
      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath();
      ctx.arc(0, -34, 9.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(2, -36, 7, 4);
      ctx.fillStyle = trim;
      ctx.beginPath();
      ctx.ellipse(-2, -45, 7, 3, -0.3, 0, Math.PI * 2);
      ctx.fill();

      // Kite Shield + Broadsword
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.roundRect(5, -26, 8, 16, 3);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(12, -34, 3.5, 18);
      ctx.fillStyle = '#d97706';
      ctx.fillRect(10, -18, 7, 3);
    } else if (m.kind === 'medic') {
      // Modern mobile game Cleric / Medic
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.roundRect(-9, -27, 18, 21, 6);
      ctx.fill();
      ctx.stroke();

      // Emerald healing cross + shoulder mantle
      ctx.fillStyle = armor;
      ctx.beginPath();
      ctx.roundRect(-10, -28, 20, 7, 3);
      ctx.fill();
      ctx.fillStyle = '#22c55e';
      ctx.fillRect(-2, -20, 4, 10);
      ctx.fillRect(-5, -17, 10, 4);

      // Hooded head & friendly face
      ctx.fillStyle = '#fde68a';
      ctx.beginPath();
      ctx.arc(0, -34, 8.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Golden Healing Staff with glowing emerald orb
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(11, -38);
      ctx.lineTo(11, -2);
      ctx.stroke();
      ctx.fillStyle = '#4ade80';
      ctx.beginPath();
      ctx.arc(11, -40, 4.5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Modern mobile game Arcane Witch / Mage
      ctx.fillStyle = armor;
      ctx.beginPath();
      ctx.roundRect(-9, -27, 18, 21, 6);
      ctx.fill();
      ctx.stroke();

      // Face + Pointed Wizard Hat
      ctx.fillStyle = '#fde68a';
      ctx.beginPath();
      ctx.arc(0, -33, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#1e1b4b';
      ctx.beginPath();
      ctx.moveTo(-13, -37);
      ctx.lineTo(13, -37);
      ctx.lineTo(0, -54);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#facc15';
      ctx.fillRect(-7, -40, 14, 2.5);

      // Floating glowing arcane orb
      ctx.fillStyle = m.team === 1 ? '#38bdf8' : '#f43f5e';
      ctx.beginPath();
      ctx.arc(12, -24, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    ctx.restore();

    // Sleek mobile-game rounded HP bar
    const hpPct = Math.max(0, m.hp / m.maxHp);
    ctx.fillStyle = '#09090b';
    ctx.beginPath();
    ctx.roundRect(Math.round(m.x - 13), Math.round(m.y - 59), 26, 6, 3);
    ctx.fill();
    ctx.fillStyle = m.team === 1 ? '#4ade80' : '#fb923c';
    ctx.beginPath();
    ctx.roundRect(Math.round(m.x - 12), Math.round(m.y - 58), Math.max(0, Math.round(24 * hpPct)), 4, 2);
    ctx.fill();
  }
}
