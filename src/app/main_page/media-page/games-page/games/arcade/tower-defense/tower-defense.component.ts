import { CommonModule, isPlatformBrowser } from '@angular/common';
import {
  AfterViewInit,
  Component,
  ElementRef,
  Inject,
  OnDestroy,
  OnInit,
  PLATFORM_ID,
  ViewChild,
} from '@angular/core';
import { GameInstructionsComponent } from '../../../../../../misc/game-instructions/game-instructions.component';
import { MuteButtonComponent } from '../../../../../../misc/mute-button/mute-button.component';
import { SoundEffectsService } from '../../../../../../services/sound-effects.service';
import { UserDataService } from '../../../../../../services/user-data.service';

type EnemyKind = 'ghost' | 'zombie' | 'demon' | 'hellhound';
type TowerKind = 'cannon' | 'flamethrower' | 'mage';

interface GridCell {
  r: number;
  c: number;
  isPath: boolean;
  tower: Tower | null;
}

interface TowerDef {
  kind: TowerKind;
  name: string;
  cost: number;
  range: number; // in grid cells
  desc: string;
  color: string;
}

interface Tower {
  id: number;
  kind: TowerKind;
  r: number;
  c: number;
  x: number;
  y: number;
  range: number;
  cooldown: number;
  angle: number;
  beamTargetId: number | null;
}

interface Enemy {
  id: number;
  kind: EnemyKind;
  hp: number;
  maxHp: number;
  speed: number; // grid cells per second
  damage: number;
  reward: number;
  pathIndex: number; // current segment start index
  progress: number; // 0..1 along segment
  x: number;
  y: number;
  summonTimer: number;
}

interface Projectile {
  x: number;
  y: number;
  tx: number;
  ty: number;
  speed: number;
  splashRadius: number;
  damage: number;
}

interface ExplosionFx {
  x: number;
  y: number;
  radius: number;
  color: string;
  life: number;
  maxLife: number;
}

interface SpawnEntry {
  kind: EnemyKind;
  delay: number;
}

const GRID_COLS = 16;
const GRID_ROWS = 10;
const CELL_PX = 48;
const CANVAS_W = GRID_COLS * CELL_PX; // 768
const CANVAS_H = GRID_ROWS * CELL_PX; // 480
const MAX_ROUNDS = 10;
const START_LIVES = 20;
const START_GOLD = 150;

export const TOWER_DEFS: TowerDef[] = [
  { kind: 'cannon', name: 'Cannon', cost: 80, range: 3.1, desc: 'AOE Splash', color: '#475569' },
  { kind: 'flamethrower', name: 'Flame Thrower', cost: 120, range: 1.75, desc: 'All in Small Range', color: '#ea580c' },
  { kind: 'mage', name: 'Mage', cost: 160, range: 3.3, desc: 'Single-Target Drain', color: '#9333ea' },
];

@Component({
  selector: 'app-tower-defense',
  standalone: true,
  imports: [CommonModule, GameInstructionsComponent, MuteButtonComponent],
  templateUrl: './tower-defense.component.html',
  styleUrl: './tower-defense.component.scss',
})
export class TowerDefenseComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('tdCanvas', { static: true }) canvasRef!: ElementRef<HTMLCanvasElement>;

  readonly canvasW = CANVAS_W;
  readonly canvasH = CANVAS_H;
  readonly towerDefs = TOWER_DEFS;
  readonly maxRounds = MAX_ROUNDS;

  showInstructions = true;
  selectedTowerKind: TowerKind = 'cannon';
  lives = START_LIVES;
  gold = START_GOLD;
  round = 0;
  roundActive = false;
  gameState: 'playing' | 'won' | 'lost' = 'playing';
  gamesPlayed = 0;
  wins = 0;
  losses = 0;

  private ctx?: CanvasRenderingContext2D;
  private grid: GridCell[][] = [];
  private path: { r: number; c: number; x: number; y: number }[] = [];
  private towers: Tower[] = [];
  private enemies: Enemy[] = [];
  private projectiles: Projectile[] = [];
  private explosions: ExplosionFx[] = [];
  private spawnQueue: SpawnEntry[] = [];
  private spawnTimer = 0;

  private hoverCell: { r: number; c: number } | null = null;
  private nextId = 1;
  private animFrameId: number | null = null;
  private lastTime = 0;
  private readonly isBrowser: boolean;

  constructor(
    @Inject(PLATFORM_ID) platformId: Object,
    private soundEffects: SoundEffectsService,
    private userData: UserDataService
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  ngOnInit(): void {
    this.showInstructions = !this.userData.shouldSkipInstructions('tower-defense');
    this.gamesPlayed = this.userData.getStat('tdPlayed');
    this.wins = this.userData.getStat('tdWins');
    this.losses = this.userData.getStat('tdLosses');
    this.newGame();
  }

  ngAfterViewInit(): void {
    if (!this.isBrowser) return;
    const canvas = this.canvasRef.nativeElement;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    this.ctx = ctx;
    this.lastTime = performance.now();
    this.loop(this.lastTime);
  }

  ngOnDestroy(): void {
    if (this.animFrameId !== null && this.isBrowser) {
      cancelAnimationFrame(this.animFrameId);
    }
  }

  onInstructionsStart(): void {
    this.showInstructions = false;
  }

  selectTower(kind: TowerKind): void {
    this.selectedTowerKind = kind;
  }

  newGame(): void {
    this.lives = START_LIVES;
    this.gold = START_GOLD;
    this.round = 0;
    this.roundActive = false;
    this.gameState = 'playing';
    this.towers = [];
    this.enemies = [];
    this.projectiles = [];
    this.explosions = [];
    this.spawnQueue = [];
    this.generateRandomPath();
  }

  // ---------- Random Grid Path Generator ----------

  private generateRandomPath(): void {
    this.grid = Array.from({ length: GRID_ROWS }, (_, r) =>
      Array.from({ length: GRID_COLS }, (_, c) => ({ r, c, isPath: false, tower: null }))
    );

    const cells: { r: number; c: number }[] = [];
    let r = Math.floor(Math.random() * (GRID_ROWS - 2)) + 1;
    let c = 0;
    cells.push({ r, c });
    this.grid[r][c].isPath = true;

    while (c < GRID_COLS - 1) {
      // Step right 1-2 cells, then optionally meander up or down
      const stepRight = Math.min(GRID_COLS - 1 - c, 1 + Math.floor(Math.random() * 2));
      for (let i = 0; i < stepRight; i++) {
        c++;
        cells.push({ r, c });
        this.grid[r][c].isPath = true;
      }

      if (c >= GRID_COLS - 1) break;

      // Vertical meander (stay within rows 1..GRID_ROWS-2)
      const dir = Math.random() < 0.5 ? -1 : 1;
      const steps = 1 + Math.floor(Math.random() * 3);
      for (let s = 0; s < steps; s++) {
        const nr = r + dir;
        if (nr < 1 || nr > GRID_ROWS - 2) break;
        if (this.grid[nr][c].isPath) break;
        r = nr;
        cells.push({ r, c });
        this.grid[r][c].isPath = true;
      }
    }

    this.path = cells.map((cell) => ({
      r: cell.r,
      c: cell.c,
      x: (cell.c + 0.5) * CELL_PX,
      y: (cell.r + 0.5) * CELL_PX,
    }));
  }

  // ---------- Rounds & Enemy Spawning ----------

  startNextRound(): void {
    if (this.roundActive || this.gameState !== 'playing' || this.round >= MAX_ROUNDS) return;
    this.round++;
    this.roundActive = true;
    this.spawnQueue = this.buildRoundWave(this.round);
    this.spawnTimer = 0.2;
  }

  private buildRoundWave(round: number): SpawnEntry[] {
    const wave: SpawnEntry[] = [];
    const pushMany = (kind: EnemyKind, count: number, delay: number) => {
      for (let i = 0; i < count; i++) {
        wave.push({ kind, delay });
      }
    };

    if (round === 1) {
      pushMany('ghost', 10, 0.85);
    } else if (round === 2) {
      pushMany('ghost', 5, 0.75);
      pushMany('hellhound', 3, 0.7);
      pushMany('ghost', 5, 0.75);
      pushMany('hellhound', 3, 0.7);
    } else if (round === 3) {
      pushMany('ghost', 5, 0.4);
      pushMany('zombie', 5, .5);
      pushMany('ghost', 5, 0.4);
      pushMany('demon', 1, 1);
    } else if (round === 4) {
      pushMany('hellhound', 4, 0.3);
      pushMany('zombie', 5, 0.95);
      pushMany('ghost', 10, 0.1);
      pushMany('hellhound', 8, 0.55);
      pushMany('zombie', 5, 0.5);
    } else if (round === 5) {
      pushMany('ghost', 10, 0.01);
      pushMany('hellhound', 10, 0.1);
      pushMany('demon', 4, 0.5);
      pushMany('hellhound', 15, 0.1);
    } else if (round === 6) {
      pushMany('demon', 2, 0.3);
      pushMany('zombie', 4, .5);
      pushMany('demon', 2, 0.3);
      pushMany('zombie', 4, .5);
      pushMany('demon', 2, 0.3);
      pushMany('zombie', 4, .5);
    } else if (round === 7) {
      pushMany('demon', 2, 0.3);
      pushMany('zombie', 4, .5);
      pushMany('ghost', 10, 0.01);
      pushMany('hellhound', 10, .01);
      pushMany('demon', 8, 0.3);
    } else if (round === 8) {
      pushMany('demon', 10, 0.5);
      pushMany('hellhound', 50, .01);
      pushMany('demon', 2, 0.3);
      pushMany('hellhound', 50, .01);
      pushMany('demon', 2, 0.3);
      pushMany('hellhound', 50, .01);
      pushMany('demon', 2, 0.3);
    } else if (round === 9) {
      pushMany('demon', 4, 0.3);
      pushMany('zombie', 8, .5);
      pushMany('demon', 2, 0.3);
      pushMany('hellhound', 20, 0.01);
      pushMany('zombie', 8, .5);
      pushMany('demon', 2, 0.3);
      pushMany('zombie', 8, .5);
    } else {
      // Round 10 finale
      pushMany('demon', 10, 0.1);
      pushMany('zombie', 10, .1);
      pushMany('demon', 10, 0.01);
      pushMany('hellhound', 4, 0.01);
      pushMany('zombie', 2, .01);
      pushMany('hellhound', 4, 0.01);
      pushMany('zombie', 2, .01);
      pushMany('hellhound', 4, 0.01);
      pushMany('zombie', 8, .5);
      pushMany('demon', 3, 0.01);
      pushMany('hellhound', 2, 0.01);
      pushMany('demon', 3, 0.01);
      pushMany('hellhound', 2, 0.01);
      pushMany('demon', 3, 0.01);
      pushMany('hellhound', 2, 0.01);
      pushMany('demon', 3, 0.01);
      pushMany('hellhound', 2, 0.01);
      pushMany('demon', 3, 0.01);
      pushMany('hellhound', 2, 0.01);
      pushMany('demon', 3, 0.01);
      pushMany('hellhound', 2, 0.01);
    }

    return wave;
  }

  private spawnEnemy(kind: EnemyKind, pathIndex = 0, progress = 0): void {
    const scale = 1 + (this.round - 1) * 0.3;
    let hp = 28;
    let speed = 1.35;
    let damage = 1;
    let reward = 8;

    if (kind === 'ghost') {
      hp = Math.round(25 * scale);
      speed = 1.5;
      damage = 1;
      reward = 8;
    } else if (kind === 'zombie') {
      hp = Math.round(100 * scale);
      speed = 1;
      damage = 2;
      reward = 16;
    } else if (kind === 'demon') {
      hp = Math.round(150 * scale);
      speed = 0.75;
      damage = 5;
      reward = 34;
    } else if (kind === 'hellhound') {
      hp = Math.round(30 * scale);
      speed = 3;
      damage = 1;
      reward = 10;
    }

    const pt = this.path[pathIndex] ?? this.path[0];
    this.enemies.push({
      id: this.nextId++,
      kind,
      hp,
      maxHp: hp,
      speed,
      damage,
      reward,
      pathIndex,
      progress,
      x: pt.x,
      y: pt.y,
      summonTimer: kind === 'zombie' ? 3.2 : 0,
    });
  }

  // ---------- Mouse / Tower Placement ----------

  onCanvasMouseMove(event: MouseEvent): void {
    const cell = this.eventToCell(event);
    this.hoverCell = cell;
  }

  onCanvasMouseLeave(): void {
    this.hoverCell = null;
  }

  onCanvasClick(event: MouseEvent): void {
    if (this.showInstructions || this.gameState !== 'playing') return;
    const cellCoords = this.eventToCell(event);
    if (!cellCoords) return;

    const cell = this.grid[cellCoords.r][cellCoords.c];
    if (cell.isPath || cell.tower) return;

    const def = this.towerDefs.find((d) => d.kind === this.selectedTowerKind);
    if (!def || this.gold < def.cost) return;

    this.gold -= def.cost;
    const tower: Tower = {
      id: this.nextId++,
      kind: def.kind,
      r: cell.r,
      c: cell.c,
      x: (cell.c + 0.5) * CELL_PX,
      y: (cell.r + 0.5) * CELL_PX,
      range: def.range * CELL_PX,
      cooldown: 0,
      angle: 0,
      beamTargetId: null,
    };
    cell.tower = tower;
    this.towers.push(tower);
    this.soundEffects.playFlip();
  }

  private eventToCell(event: MouseEvent): { r: number; c: number } | null {
    const canvas = this.canvasRef.nativeElement;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    const x = ((event.clientX - rect.left) / rect.width) * CANVAS_W;
    const y = ((event.clientY - rect.top) / rect.height) * CANVAS_H;
    const c = Math.floor(x / CELL_PX);
    const r = Math.floor(y / CELL_PX);
    if (r < 0 || r >= GRID_ROWS || c < 0 || c >= GRID_COLS) return null;
    return { r, c };
  }

  // ---------- Main Loop ----------

  private loop = (now: number): void => {
    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
    this.lastTime = now;

    if (!this.showInstructions && this.gameState === 'playing') {
      this.update(dt);
    }

    this.render();
    this.animFrameId = requestAnimationFrame(this.loop);
  };

  private update(dt: number): void {
    // 1. Spawning
    if (this.roundActive && this.spawnQueue.length > 0) {
      this.spawnTimer -= dt;
      if (this.spawnTimer <= 0) {
        const next = this.spawnQueue.shift()!;
        this.spawnEnemy(next.kind);
        this.spawnTimer = this.spawnQueue.length > 0 ? this.spawnQueue[0].delay : 0;
      }
    }

    // 2. Move enemies & zombie ghost-summoning
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      if (e.kind === 'zombie') {
        e.summonTimer -= dt;
        if (e.summonTimer <= 0) {
          e.summonTimer = 2;
          this.spawnEnemy('ghost', e.pathIndex, Math.max(0, e.progress - 0.1));
          this.explosions.push({ x: e.x, y: e.y, radius: 16, color: '#67e8f9', life: 0.35, maxLife: 0.35 });
        }
      }

      e.progress += e.speed * dt;
      while (e.progress >= 1 && e.pathIndex < this.path.length - 1) {
        e.progress -= 1;
        e.pathIndex++;
      }

      if (e.pathIndex >= this.path.length - 1) {
        // Reached the castle!
        this.lives = Math.max(0, this.lives - e.damage);
        this.enemies.splice(i, 1);
        this.soundEffects.playDeath();
        if (this.lives <= 0) {
          this.gameState = 'lost';
          this.roundActive = false;
          this.gamesPlayed = this.userData.incrementStat('tdPlayed');
          this.losses = this.userData.incrementStat('tdLosses');
          this.soundEffects.playGameOver();
          return;
        }
        continue;
      }

      const p0 = this.path[e.pathIndex];
      const p1 = this.path[e.pathIndex + 1];
      e.x = p0.x + (p1.x - p0.x) * e.progress;
      e.y = p0.y + (p1.y - p0.y) * e.progress;
    }

    // 3. Towers attack
    for (const t of this.towers) {
      if (t.cooldown > 0) t.cooldown -= dt;
      t.beamTargetId = null;

      const inRange = this.enemies.filter((e) => Math.hypot(e.x - t.x, e.y - t.y) <= t.range);
      if (inRange.length === 0) continue;

      // Prioritize enemy furthest along the path
      inRange.sort((a, b) => b.pathIndex + b.progress - (a.pathIndex + a.progress));
      const primary = inRange[0];
      t.angle = Math.atan2(primary.y - t.y, primary.x - t.x);

      if (t.kind === 'cannon') {
        if (t.cooldown <= 0) {
          t.cooldown = 1.05;
          this.projectiles.push({
            x: t.x,
            y: t.y,
            tx: primary.x,
            ty: primary.y,
            speed: 260,
            splashRadius: 56,
            damage: 12,
          });
        }
      } else if (t.kind === 'flamethrower') {
        // Continuous AOE damage to ALL enemies inside its small range
        for (const e of inRange) {
          e.hp -= 12 * dt;
        }
        if (t.cooldown <= 0) {
          t.cooldown = 0.14;
          this.explosions.push({
            x: t.x + Math.cos(t.angle) * (t.range * 0.45),
            y: t.y + Math.sin(t.angle) * (t.range * 0.45),
            radius: t.range * 0.55,
            color: '#fb923c',
            life: 0.18,
            maxLife: 0.18,
          });
        }
      } else if (t.kind === 'mage') {
        // Drains health continuously from one enemy
        t.beamTargetId = primary.id;
        primary.hp -= 38 * dt;
      }
    }

    // 4. Projectiles (Cannon AOE)
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      const dx = p.tx - p.x;
      const dy = p.ty - p.y;
      const dist = Math.hypot(dx, dy);
      const step = p.speed * dt;
      if (dist <= step) {
        // Detonate AOE
        this.explosions.push({ x: p.tx, y: p.ty, radius: p.splashRadius, color: '#facc15', life: 0.28, maxLife: 0.28 });
        for (const e of this.enemies) {
          if (Math.hypot(e.x - p.tx, e.y - p.ty) <= p.splashRadius) {
            e.hp -= p.damage;
          }
        }
        this.projectiles.splice(i, 1);
      } else {
        p.x += (dx / dist) * step;
        p.y += (dy / dist) * step;
      }
    }

    // 5. Remove defeated enemies & award gold
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      if (this.enemies[i].hp <= 0) {
        this.gold += this.enemies[i].reward;
        this.enemies.splice(i, 1);
      }
    }

    // 6. Update explosions
    for (let i = this.explosions.length - 1; i >= 0; i--) {
      this.explosions[i].life -= dt;
      if (this.explosions[i].life <= 0) this.explosions.splice(i, 1);
    }

    // 7. Check round / game completion
    if (this.roundActive && this.spawnQueue.length === 0 && this.enemies.length === 0) {
      this.roundActive = false;
      if (this.round >= MAX_ROUNDS) {
        this.gameState = 'won';
        this.gamesPlayed = this.userData.incrementStat('tdPlayed');
        this.wins = this.userData.incrementStat('tdWins');
        this.soundEffects.playWin();
      } else {
        this.soundEffects.playPowerUp();
      }
    }
  }

  // ---------- Rendering ----------

  private render(): void {
    const ctx = this.ctx;
    if (!ctx) return;

    // 1. Grid grass & dirt path
    for (let r = 0; r < GRID_ROWS; r++) {
      for (let c = 0; c < GRID_COLS; c++) {
        const cell = this.grid[r][c];
        const x = c * CELL_PX;
        const y = r * CELL_PX;
        if (cell.isPath) {
          ctx.fillStyle = '#c9a26b';
          ctx.fillRect(x, y, CELL_PX, CELL_PX);
          ctx.strokeStyle = 'rgba(120, 80, 40, 0.22)';
          ctx.strokeRect(x, y, CELL_PX, CELL_PX);
        } else {
          ctx.fillStyle = (r + c) % 2 === 0 ? '#4ea345' : '#45943d';
          ctx.fillRect(x, y, CELL_PX, CELL_PX);
          ctx.strokeStyle = 'rgba(0, 0, 0, 0.08)';
          ctx.strokeRect(x, y, CELL_PX, CELL_PX);
        }
      }
    }

    // 2. Castle at end of path
    const endPt = this.path[this.path.length - 1];
    if (endPt) {
      this.drawCastle(ctx, endPt.x, endPt.y);
    }

    // 3. Hover placement preview
    if (this.hoverCell && this.gameState === 'playing') {
      const cell = this.grid[this.hoverCell.r][this.hoverCell.c];
      const def = this.towerDefs.find((d) => d.kind === this.selectedTowerKind)!;
      const canPlace = !cell.isPath && !cell.tower && this.gold >= def.cost;
      const cx = (cell.c + 0.5) * CELL_PX;
      const cy = (cell.r + 0.5) * CELL_PX;

      ctx.fillStyle = canPlace ? 'rgba(74, 222, 128, 0.32)' : 'rgba(239, 68, 68, 0.32)';
      ctx.fillRect(cell.c * CELL_PX, cell.r * CELL_PX, CELL_PX, CELL_PX);

      ctx.beginPath();
      ctx.arc(cx, cy, def.range * CELL_PX, 0, Math.PI * 2);
      ctx.fillStyle = canPlace ? 'rgba(255, 255, 255, 0.1)' : 'rgba(239, 68, 68, 0.1)';
      ctx.fill();
      ctx.strokeStyle = canPlace ? 'rgba(255, 255, 255, 0.65)' : 'rgba(239, 68, 68, 0.65)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // 4. Towers & Mage drain beams
    for (const t of this.towers) {
      if (t.kind === 'flamethrower') {
        ctx.beginPath();
        ctx.arc(t.x, t.y, t.range, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(251, 146, 60, 0.25)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
      if (t.kind === 'mage' && t.beamTargetId !== null) {
        const target = this.enemies.find((e) => e.id === t.beamTargetId);
        if (target) {
          ctx.beginPath();
          ctx.moveTo(t.x, t.y);
          ctx.lineTo(target.x, target.y);
          ctx.strokeStyle = '#d8b4fe';
          ctx.lineWidth = 4;
          ctx.stroke();
          ctx.strokeStyle = '#9333ea';
          ctx.lineWidth = 2;
          ctx.stroke();
        }
      }
      this.drawTower(ctx, t);
    }

    // 5. Enemies
    for (const e of this.enemies) {
      this.drawEnemy(ctx, e);
    }

    // 6. Projectiles & Explosions
    for (const p of this.projectiles) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, 5, 0, Math.PI * 2);
      ctx.fillStyle = '#111827';
      ctx.fill();
    }
    for (const fx of this.explosions) {
      const alpha = fx.life / fx.maxLife;
      ctx.beginPath();
      ctx.arc(fx.x, fx.y, fx.radius * (1.1 - alpha * 0.4), 0, Math.PI * 2);
      ctx.fillStyle = fx.color;
      ctx.globalAlpha = alpha * 0.45;
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  }

  private drawCastle(ctx: CanvasRenderingContext2D, x: number, y: number): void {
    ctx.fillStyle = '#64748b';
    ctx.fillRect(x - 18, y - 16, 36, 32);
    // Battlements
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(x - 19, y - 20, 8, 6);
    ctx.fillRect(x - 4, y - 20, 8, 6);
    ctx.fillRect(x + 11, y - 20, 8, 6);
    // Gate
    ctx.fillStyle = '#451a03';
    ctx.fillRect(x - 7, y + 2, 14, 14);
    // Flag
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(x - 1, y - 28, 10, 6);
  }

  private drawTower(ctx: CanvasRenderingContext2D, t: Tower): void {
    ctx.save();
    ctx.translate(t.x, t.y);

    // Base
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.arc(0, 0, 16, 0, Math.PI * 2);
    ctx.fill();

    ctx.rotate(t.angle);
    if (t.kind === 'cannon') {
      ctx.fillStyle = '#475569';
      ctx.beginPath();
      ctx.arc(0, 0, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, -4, 18, 8);
    } else if (t.kind === 'flamethrower') {
      ctx.fillStyle = '#ea580c';
      ctx.beginPath();
      ctx.arc(0, 0, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#facc15';
      ctx.fillRect(2, -3, 15, 6);
    } else {
      ctx.fillStyle = '#9333ea';
      ctx.beginPath();
      ctx.arc(0, 0, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e9d5ff';
      ctx.beginPath();
      ctx.arc(0, 0, 5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  private drawEnemy(ctx: CanvasRenderingContext2D, e: Enemy): void {
    const x = e.x;
    const y = e.y;

    if (e.kind === 'ghost') {
      ctx.fillStyle = 'rgba(207, 250, 254, 0.88)';
      ctx.beginPath();
      ctx.arc(x, y - 2, 10, Math.PI, 0);
      ctx.lineTo(x + 10, y + 10);
      ctx.lineTo(x - 10, y + 10);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(x - 4, y - 4, 2, 3);
      ctx.fillRect(x + 2, y - 4, 2, 3);
    } else if (e.kind === 'zombie') {
      ctx.fillStyle = '#4ade80';
      ctx.fillRect(x - 10, y - 10, 20, 20);
      ctx.fillStyle = '#14532d';
      ctx.fillRect(x - 6, y - 5, 4, 3);
      ctx.fillRect(x + 2, y - 5, 4, 3);
      ctx.fillRect(x - 5, y + 3, 10, 2);
    } else if (e.kind === 'demon') {
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.arc(x, y, 14, 0, Math.PI * 2);
      ctx.fill();
      // Horns
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(x - 11, y - 15, 4, 6);
      ctx.fillRect(x + 7, y - 15, 4, 6);
      ctx.fillStyle = '#111827';
      ctx.fillRect(x - 6, y - 4, 4, 4);
      ctx.fillRect(x + 2, y - 4, 4, 4);
    } else {
      // Hell Hound
      ctx.fillStyle = '#f97316';
      ctx.fillRect(x - 11, y - 7, 22, 14);
      ctx.fillStyle = '#7c2d12';
      ctx.fillRect(x - 9, y - 10, 4, 4);
      ctx.fillRect(x + 5, y - 10, 4, 4);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(x + 4, y - 3, 3, 3);
    }

    // Health bar
    const bw = e.kind === 'demon' ? 28 : 20;
    const ratio = Math.max(0, e.hp / e.maxHp);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
    ctx.fillRect(x - bw / 2, y - 18, bw, 4);
    ctx.fillStyle = ratio > 0.5 ? '#4ade80' : ratio > 0.25 ? '#facc15' : '#ef4444';
    ctx.fillRect(x - bw / 2, y - 18, bw * ratio, 4);
  }
}
