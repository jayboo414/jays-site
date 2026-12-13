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
    private sfx: SoundEffectsService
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
        // March forward toward enemy base
        m.x += dir * m.speed * dt;
        m.walkPhase += dt * 10;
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

    // 1. Pixel dusk sky
    const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
    sky.addColorStop(0, '#1e1035');
    sky.addColorStop(0.65, '#4c1d95');
    sky.addColorStop(1, '#9d174d');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, this.width, GROUND_Y);

    // Distant pixel mountains
    ctx.fillStyle = '#2e1065';
    const peaks = [0, 80, 180, 290, 410, 520, 640, 760, 880];
    for (let i = 0; i < peaks.length - 1; i++) {
      const mid = (peaks[i] + peaks[i + 1]) / 2;
      const ph = 70 + (i % 3) * 38;
      ctx.beginPath();
      ctx.moveTo(peaks[i], GROUND_Y);
      ctx.lineTo(mid, GROUND_Y - ph);
      ctx.lineTo(peaks[i + 1], GROUND_Y);
      ctx.closePath();
      ctx.fill();
    }

    // 2. Pixel Grass & Cobblestone Arena Floor
    ctx.fillStyle = '#14532d';
    ctx.fillRect(0, GROUND_Y - 10, this.width, 18);
    ctx.fillStyle = '#334155';
    ctx.fillRect(0, GROUND_Y + 8, this.width, this.height - GROUND_Y);
    ctx.fillStyle = '#475569';
    for (let x = 0; x < this.width; x += 32) {
      ctx.fillRect(x + 2, GROUND_Y + 12, 26, 8);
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
    const primary = team === 1 ? '#7e22ce' : '#b91c1c';
    const trim = team === 1 ? '#38bdf8' : '#facc15';

    ctx.save();
    ctx.translate(x, GROUND_Y);

    // Stone tower
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(-30, -110, 60, 110);
    ctx.fillStyle = primary;
    ctx.fillRect(-26, -104, 52, 98);

    // Battlements
    for (let bx = -30; bx <= 18; bx += 16) {
      ctx.fillStyle = '#334155';
      ctx.fillRect(bx, -124, 12, 16);
    }

    // Glowing portal gate
    ctx.fillStyle = trim;
    ctx.fillRect(-12, -46, 24, 46);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-8, -40, 16, 40);

    // Base HP bar above tower
    const pct = Math.max(0, hp / BASE_MAX_HP);
    ctx.fillStyle = '#000000';
    ctx.fillRect(-34, -142, 68, 12);
    ctx.fillStyle = team === 1 ? '#a855f7' : '#ef4444';
    ctx.fillRect(-32, -140, Math.round(64 * pct), 8);

    ctx.restore();
  }

  private drawMinion(ctx: CanvasRenderingContext2D, m: Minion): void {
    const dir = m.team === 1 ? 1 : -1;
    const bob = Math.abs(Math.sin(m.walkPhase)) * 3;
    const teamColor = m.team === 1 ? '#9333ea' : '#dc2626';

    ctx.save();
    ctx.translate(Math.round(m.x), Math.round(m.y - bob));
    ctx.scale(dir, 1);

    // Pixel shadow
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.fillRect(-10, -2 + bob, 20, 4);

    if (m.kind === 'warrior') {
      // Armored pixel warrior with helmet, shield & sword
      ctx.fillStyle = teamColor;
      ctx.fillRect(-8, -24, 16, 16);
      ctx.fillStyle = '#cbd5e1'; // helmet
      ctx.fillRect(-7, -34, 14, 10);
      ctx.fillStyle = '#111827'; // visor
      ctx.fillRect(1, -31, 6, 3);
      ctx.fillStyle = '#facc15'; // shield
      ctx.fillRect(5, -24, 5, 14);
      ctx.fillStyle = '#e2e8f0'; // sword
      ctx.fillRect(10, -28, 3, 14);
    } else if (m.kind === 'medic') {
      // White-robed pixel medic with glowing green cross staff
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(-8, -24, 16, 18);
      ctx.fillStyle = teamColor;
      ctx.fillRect(-6, -33, 12, 9);
      ctx.fillStyle = '#22c55e'; // healing cross
      ctx.fillRect(-2, -20, 4, 10);
      ctx.fillRect(-5, -17, 10, 4);
      ctx.fillStyle = '#fde047'; // staff
      ctx.fillRect(8, -32, 3, 28);
    } else {
      // Pointed-hat pixel witch with glowing arcane orb
      ctx.fillStyle = teamColor;
      ctx.fillRect(-8, -24, 16, 18);
      ctx.fillStyle = '#1e1b4b'; // pointed hat
      ctx.fillRect(-10, -32, 20, 4);
      ctx.fillRect(-6, -42, 12, 10);
      ctx.fillRect(-2, -48, 4, 6);
      ctx.fillStyle = '#38bdf8'; // arcane orb
      ctx.fillRect(10, -26, 6, 6);
    }

    // Mini legs
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-6, -8, 4, 8);
    ctx.fillRect(2, -8, 4, 8);

    ctx.restore();

    // Unit HP bar
    const hpPct = Math.max(0, m.hp / m.maxHp);
    ctx.fillStyle = '#000000';
    ctx.fillRect(Math.round(m.x - 12), Math.round(m.y - 54), 24, 5);
    ctx.fillStyle = m.team === 1 ? '#4ade80' : '#fb923c';
    ctx.fillRect(Math.round(m.x - 11), Math.round(m.y - 53), Math.round(22 * hpPct), 3);
  }
}
