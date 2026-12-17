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

type EnemyKind = 'ghost' | 'zombie' | 'demon' | 'hellhound' | 'healer' | 'devil';
type TowerKind = 'cannon' | 'flamethrower' | 'mage';
type TowerUpgrade =
  | 'double_explosives'
  | 'rapid_fire'
  | 'ice_thrower'
  | 'thunder_gun'
  | 'red_beam'
  | 'blue_beams'
  | null;

interface UpgradeDef {
  id: Exclude<TowerUpgrade, null>;
  towerKind: TowerKind;
  name: string;
  cost: number;
  desc: string;
}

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
  beamTargetId2: number | null;
  upgrade: TowerUpgrade;
  chargeTime: number;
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
  slowTimer: number;
  healTimer: number;
}

interface Projectile {
  x: number;
  y: number;
  tx: number;
  ty: number;
  speed: number;
  splashRadius: number;
  damage: number;
  doubleHit: boolean;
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
const MAX_ROUNDS = 11;
const START_LIVES = 20;
const START_GOLD = 150;

export const TOWER_DEFS: TowerDef[] = [
  { kind: 'cannon', name: 'Cannon', cost: 80, range: 2.45, desc: 'AOE Splash', color: '#475569' },
  { kind: 'flamethrower', name: 'Flame Thrower', cost: 120, range: 1.35, desc: 'All in Small Range', color: '#ea580c' },
  { kind: 'mage', name: 'Mage', cost: 160, range: 3.3, desc: 'Single-Target Drain', color: '#9333ea' },
];

export const UPGRADE_DEFS: UpgradeDef[] = [
  { id: 'double_explosives', towerKind: 'cannon', name: 'Double Explosives', cost: 60, desc: 'Projectiles deal 2x damage' },
  { id: 'rapid_fire', towerKind: 'cannon', name: 'Rapid Fire', cost: 30, desc: 'Shoots 60% faster' },
  { id: 'ice_thrower', towerKind: 'flamethrower', name: 'Ice Thrower', cost: 80, desc: 'Damages & slows (less range)' },
  { id: 'thunder_gun', towerKind: 'flamethrower', name: 'Thunder Gun', cost: 80, desc: '1.5x range' },
  { id: 'red_beam', towerKind: 'mage', name: 'Red Beam', cost: 60, desc: 'Charges up to 1.5x damage' },
  { id: 'blue_beams', towerKind: 'mage', name: 'Blue Beams', cost: 100, desc: 'Fires 2 beams at enemies' },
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
  selectedTower: Tower | null = null;
  difficulty: 'hard' | 'easy' = 'hard';
  readonly upgradeDefs = UPGRADE_DEFS;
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
    this.selectedTower = null;
  }

  get availableUpgrades(): UpgradeDef[] {
    if (!this.selectedTower || this.selectedTower.upgrade) return [];
    return this.upgradeDefs.filter((u) => u.towerKind === this.selectedTower!.kind);
  }

  applyUpgrade(upgradeId: Exclude<TowerUpgrade, null>): void {
    if (!this.selectedTower || this.selectedTower.upgrade) return;
    const def = this.upgradeDefs.find((u) => u.id === upgradeId);
    if (!def || this.gold < def.cost) return;
    this.gold -= def.cost;
    this.selectedTower.upgrade = upgradeId;
    if (upgradeId === 'thunder_gun') {
      this.selectedTower.range *= 1.5;
    } else if (upgradeId === 'ice_thrower') {
      this.selectedTower.range *= 0.85;
    }
    this.soundEffects.playPowerUp();
  }

  toggleDifficulty(): void {
    this.difficulty = this.difficulty === 'hard' ? 'easy' : 'hard';
    this.newGame();
  }

  newGame(): void {
    this.lives = START_LIVES;
    this.gold = this.difficulty === 'easy' ? START_GOLD * 2 : START_GOLD;
    this.round = 0;
    this.roundActive = false;
    this.gameState = 'playing';
    this.selectedTower = null;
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
      // Step right 1-2 cells, then sweep strongly up or down across the map
      const stepRight = Math.min(GRID_COLS - 1 - c, 1 + Math.floor(Math.random() * 2));
      for (let i = 0; i < stepRight; i++) {
        c++;
        cells.push({ r, c });
        this.grid[r][c].isPath = true;
      }

      if (c >= GRID_COLS - 1) break;

      // Bias vertical sweep toward whichever side of the map has more room
      const dir = r < GRID_ROWS / 2 ? 1 : -1;
      const steps = 3 + Math.floor(Math.random() * 5);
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
      pushMany('hellhound', 2, 0.7);
      pushMany('ghost', 5, 0.75);
      pushMany('hellhound', 2, 0.7);
    } else if (round === 3) {
      pushMany('ghost', 5, 0.4);
      pushMany('zombie', 1, 0.5);
      pushMany('ghost', 2, 0.4);
    } else if (round === 4) {
      pushMany('ghost', 10, 0.2);
      pushMany('hellhound', 3, 0.3);
      pushMany('healer', 1, 0.5);
      pushMany('zombie', 1, 0.95);
      pushMany('ghost', 10, 0.1);
      pushMany('hellhound', 3, 0.55);
      pushMany('zombie', 1, 0.5);
    } else if (round === 5) {
      pushMany('ghost', 10, 0.01);
      pushMany('healer', 3, 0.2);
      pushMany('hellhound', 10, 0.1);
      pushMany('healer', 2, 0.5);
      pushMany('demon', 1, 0.5);
      pushMany('healer', 2, 0.5);
      pushMany('hellhound', 17, 0.1);
    } else if (round === 6) {
      pushMany('demon', 1, 0.3);
      pushMany('healer', 2, 0.4);
      pushMany('zombie', 2, 0.5);
      pushMany('healer', 2, 0.5);
      pushMany('demon', 1, 0.3);
      pushMany('zombie', 4, 0.5);
      pushMany('demon', 1, 0.3);
      pushMany('healer', 2, 0.5);
      pushMany('zombie', 4, 0.5);
    } else if (round === 7) {
      pushMany('demon', 2, 0.3);
      pushMany('zombie', 4, .5);
      pushMany('healer', 5, 0.1);
      pushMany('ghost', 10, 0.01);
      pushMany('healer', 5, 0.1);
      pushMany('hellhound', 10, .01);
      pushMany('healer', 5, 0.1);
      pushMany('demon', 5, 0.3);
      pushMany('hellhound', 10, .01);
      pushMany('demon', 5, 0.3);
    } else if (round === 8) {
      pushMany('healer', 0, 0.1);
      pushMany('demon', 10, 0.5);
      pushMany('hellhound', 50, .01);
      pushMany('demon', 2, 0.3);
      pushMany('hellhound', 50, .01);
      pushMany('healer', 5, 0.1);
      pushMany('demon', 2, 0.3);
      pushMany('hellhound', 50, .01);
      pushMany('demon', 4, 0.3);
    } else if (round === 9) {
      pushMany('healer', 2, 0.5);
      pushMany('demon', 4, 0.3);
      pushMany('zombie', 8, .5);
      pushMany('healer', 2, 0.5);
      pushMany('demon', 2, 0.3);
      pushMany('healer', 2, 0.5);
      pushMany('hellhound', 20, 0.01);
      pushMany('zombie', 8, .5);
      pushMany('healer', 2, 0.5);
      pushMany('demon', 6, 0.3);
      pushMany('zombie', 8, .5);
      pushMany('demon', 6, 0.3);
      pushMany('zombie', 8, .5);
    } else if (round === 10) {
      // Round 10 finale
      pushMany('demon', 10, 0.1);
      pushMany('healer', 2, 0.5);
      pushMany('zombie', 10, .1);
      pushMany('demon', 10, 0.01);
      pushMany('healer', 8, 0.4);
      pushMany('hellhound', 4, 0.01);
      pushMany('zombie', 2, .01);
      pushMany('hellhound', 4, 0.01);
      pushMany('zombie', 2, .01);
      pushMany('hellhound', 4, 0.01);
      pushMany('zombie', 8, .5);
      pushMany('demon', 3, 0.01);
      pushMany('hellhound', 2, 0.01);
      pushMany('healer', 20, 0.01);
      pushMany('demon', 3, 0.01);
      pushMany('hellhound', 2, 0.01);
      pushMany('demon', 20, 0.01);
      pushMany('healer', 8, 0.4);
      pushMany('hellhound', 2, 0.01);
      pushMany('demon', 3, 0.01);
      pushMany('healer', 10, 0.01);
      pushMany('hellhound', 2, 0.01);
      pushMany('demon', 20, 0.01);
      pushMany('hellhound', 2, 0.01);
      pushMany('demon', 20, 0.01);
      pushMany('hellhound', 2, 0.01);
    } else {
      // Secret Round 11: The Devil Final Boss
      pushMany('devil', 1, 0.5);
    }

    return wave;
  }

  private spawnEnemy(kind: EnemyKind, pathIndex = 0, progress = 0): void {
    const scale = 1 + (this.round - 1) * 0.4;
    let hp = 28;
    let speed = 1.35;
    let damage = 1;
    let reward = 8;

    if (kind === 'ghost') {
      hp = Math.round(25 * scale);
      speed = 1.5;
      damage = 1;
      reward = 5;
    } else if (kind === 'zombie') {
      hp = Math.round(100 * scale);
      speed = 1.25;
      damage = 2;
      reward = 10;
    } else if (kind === 'demon') {
      hp = Math.round(150 * scale);
      speed = 1;
      damage = 5;
      reward = 25;
    } else if (kind === 'hellhound') {
      hp = Math.round(20 * scale);
      speed = 3;
      damage = 1;
      reward = 8;
    } else if (kind === 'healer') {
      hp = Math.round(50 * scale);
      speed = 1.1;
      damage = 1;
      reward = 8;
    } else if (kind === 'devil') {
      hp = 3500;
      speed = 0.45;
      damage = 20;
      reward = 500;
    }

    const rewardScale = Math.max(0.25, 1 - (this.round - 1) * 0.2);
    reward = kind === 'devil' ? 500 : Math.max(1, Math.round(reward * rewardScale));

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
      summonTimer: kind === 'zombie' ? 3.2 : kind === 'devil' ? 2.6 : 0,
      slowTimer: 0,
      healTimer: kind === 'healer' ? 2.4 : 0,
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
    if (cell.tower) {
      this.selectedTower = this.selectedTower === cell.tower ? null : cell.tower;
      return;
    }
    this.selectedTower = null;
    if (cell.isPath) return;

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
      beamTargetId2: null,
      upgrade: null,
      chargeTime: 0,
    };
    cell.tower = tower;
    this.towers.push(tower);
    this.selectedTower = tower;
    this.soundEffects.playFlip();
  }

  private eventToCell(event: MouseEvent): { r: number; c: number } | null {
    const canvas = this.canvasRef.nativeElement;
    const rect = canvas.getBoundingClientRect();
    const contentLeft = rect.left + canvas.clientLeft;
    const contentTop = rect.top + canvas.clientTop;
    const cw = canvas.clientWidth;
    const ch = canvas.clientHeight;
    if (cw <= 0 || ch <= 0) return null;

    const x = ((event.clientX - contentLeft) / cw) * CANVAS_W;
    const y = ((event.clientY - contentTop) / ch) * CANVAS_H;
    const c = Math.floor(x / CELL_PX);
    const r = Math.floor(y / CELL_PX);
    if (r < 0 || r >= GRID_ROWS || c < 0 || c >= GRID_COLS) return null;
    return { r, c };
  }

  // ---------- Main Loop ----------

  private loop = (now: number): void => {
    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
    this.lastTime = now;

    try {
      if (!this.showInstructions && this.gameState === 'playing') {
        this.update(dt);
      }
      this.render();
    } finally {
      this.animFrameId = requestAnimationFrame(this.loop);
    }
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
    let playedLeakSound = false;
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      if (e.kind === 'zombie') {
        e.summonTimer -= dt;
        if (e.summonTimer <= 0) {
          e.summonTimer = 2;
          this.spawnEnemy('ghost', e.pathIndex, Math.max(0, e.progress - 0.1));
          this.explosions.push({ x: e.x, y: e.y, radius: 16, color: '#67e8f9', life: 0.35, maxLife: 0.35 });
        }
      } else if (e.kind === 'devil') {
        e.summonTimer -= dt;
        if (e.summonTimer <= 0) {
          e.summonTimer = 3.2;
          this.spawnEnemy('demon', e.pathIndex, Math.max(0, e.progress - 0.15));
          this.spawnEnemy('zombie', e.pathIndex, Math.max(0, e.progress - 0.25));
          this.explosions.push({ x: e.x, y: e.y, radius: 34, color: '#ef4444', life: 0.45, maxLife: 0.45 });
        }
      } else if (e.kind === 'healer') {
        e.healTimer -= dt;
        if (e.healTimer <= 0) {
          e.healTimer = 2.4;
          const injured = this.enemies
            .filter((other) => other.hp < other.maxHp && Math.hypot(other.x - e.x, other.y - e.y) <= 130)
            .sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];
          const target = injured ?? (e.hp < e.maxHp ? e : null);
          if (target) {
            target.hp = Math.min(target.maxHp, target.hp + 6);
            this.explosions.push({ x: target.x, y: target.y, radius: 22, color: '#34d399', life: 0.42, maxLife: 0.42 });
          }
        }
      }

      if (e.slowTimer > 0) e.slowTimer -= dt;
      const moveSpeed = e.slowTimer > 0 ? e.speed * 0.5 : e.speed;
      e.progress += moveSpeed * dt;
      while (e.progress >= 1 && e.pathIndex < this.path.length - 1) {
        e.progress -= 1;
        e.pathIndex++;
      }

      if (e.pathIndex >= this.path.length - 1) {
        // Reached the castle!
        this.lives = Math.max(0, this.lives - e.damage);
        this.enemies.splice(i, 1);
        if (!playedLeakSound) {
          playedLeakSound = true;
          this.soundEffects.playDeath();
        }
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
      t.beamTargetId2 = null;

      const inRange = this.enemies.filter((e) => Math.hypot(e.x - t.x, e.y - t.y) <= t.range);
      if (inRange.length === 0) {
        t.chargeTime = 0;
        continue;
      }

      // Prioritize enemy furthest along the path
      inRange.sort((a, b) => b.pathIndex + b.progress - (a.pathIndex + a.progress));
      const primary = inRange[0];
      t.angle = Math.atan2(primary.y - t.y, primary.x - t.x);

      if (t.kind === 'cannon') {
        if (t.cooldown <= 0) {
          t.cooldown = t.upgrade === 'rapid_fire' ? 1.05 / 1.6 : 1.05;
          this.projectiles.push({
            x: t.x,
            y: t.y,
            tx: primary.x,
            ty: primary.y,
            speed: 260,
            splashRadius: 56,
            damage: 10,
            doubleHit: t.upgrade === 'double_explosives',
          });
        }
      } else if (t.kind === 'flamethrower') {
        // Continuous AOE damage to ALL enemies inside its range
        for (const e of inRange) {
          e.hp -= 9 * dt;
          if (t.upgrade === 'ice_thrower') {
            e.slowTimer = 1;
          }
        }
        if (t.cooldown <= 0) {
          t.cooldown = 0.14;
          const fxColor =
            t.upgrade === 'ice_thrower' ? '#38bdf8' : t.upgrade === 'thunder_gun' ? '#facc15' : '#fb923c';
          this.explosions.push({
            x: t.x + Math.cos(t.angle) * (t.range * 0.45),
            y: t.y + Math.sin(t.angle) * (t.range * 0.45),
            radius: t.range * 0.55,
            color: fxColor,
            life: 0.18,
            maxLife: 0.18,
          });
        }
      } else if (t.kind === 'mage') {
        t.beamTargetId = primary.id;
        if (t.upgrade === 'red_beam') {
          t.chargeTime = Math.min(3.5, t.chargeTime + dt);
          const mult = 1 + (t.chargeTime / 3.5) * 0.5; // Charges up to 1.5x damage
          primary.hp -= 60 * mult * dt;
        } else if (t.upgrade === 'blue_beams') {
          primary.hp -= 50 * dt;
          if (inRange.length > 1) {
            const secondary = inRange[1];
            t.beamTargetId2 = secondary.id;
            secondary.hp -= 50 * dt;
          }
        } else {
          primary.hp -= 50 * dt;
        }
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
        // Detonate AOE (double_explosives deals damage twice)
        const hits = p.doubleHit ? 2 : 1;
        for (let h = 0; h < hits; h++) {
          this.explosions.push({
            x: p.tx + (h === 1 ? 6 : 0),
            y: p.ty - (h === 1 ? 6 : 0),
            radius: p.splashRadius,
            color: p.doubleHit ? '#ef4444' : '#facc15',
            life: 0.28 + h * 0.1,
            maxLife: 0.28 + h * 0.1,
          });
          for (const e of this.enemies) {
            if (Math.hypot(e.x - p.tx, e.y - p.ty) <= p.splashRadius) {
              e.hp -= p.damage;
            }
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
        const reward = this.enemies[i].reward;
        this.gold += this.difficulty === 'easy' ? reward * 2 : reward;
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
        this.gold += this.difficulty === 'easy' ? 200 : 100;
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
      if (t === this.selectedTower) {
        ctx.beginPath();
        ctx.arc(t.x, t.y, t.range, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(250, 204, 21, 0.85)';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      if (t.kind === 'flamethrower') {
        ctx.beginPath();
        ctx.arc(t.x, t.y, t.range, 0, Math.PI * 2);
        ctx.strokeStyle =
          t.upgrade === 'ice_thrower'
            ? 'rgba(56, 189, 248, 0.3)'
            : t.upgrade === 'thunder_gun'
              ? 'rgba(250, 204, 21, 0.3)'
              : 'rgba(251, 146, 60, 0.25)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
      if (t.kind === 'mage') {
        const outerCol = t.upgrade === 'red_beam' ? '#fda4af' : t.upgrade === 'blue_beams' ? '#7dd3fc' : '#d8b4fe';
        const innerCol = t.upgrade === 'red_beam' ? '#e11d48' : t.upgrade === 'blue_beams' ? '#2563eb' : '#9333ea';
        for (const tid of [t.beamTargetId, t.beamTargetId2]) {
          if (tid === null) continue;
          const target = this.enemies.find((e) => e.id === tid);
          if (target) {
            ctx.beginPath();
            ctx.moveTo(t.x, t.y);
            ctx.lineTo(target.x, target.y);
            ctx.strokeStyle = outerCol;
            ctx.lineWidth = t.upgrade === 'red_beam' ? 4 + t.chargeTime : 4;
            ctx.stroke();
            ctx.strokeStyle = innerCol;
            ctx.lineWidth = 2;
            ctx.stroke();
          }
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
    ctx.save();
    ctx.translate(x, y);

    // Clash Royale / Hearthstone stylized Keep
    ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
    ctx.beginPath();
    ctx.ellipse(0, 18, 24, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.4;
    ctx.lineJoin = 'round';

    // Side turrets
    for (const sx of [-16, 16]) {
      ctx.fillStyle = '#475569';
      ctx.beginPath();
      ctx.roundRect(sx - 6, -12, 12, 28, 3);
      ctx.fill();
      ctx.stroke();

      // Royal blue conical Clash roof with golden finial
      ctx.fillStyle = '#2563eb';
      ctx.beginPath();
      ctx.moveTo(sx - 8, -11);
      ctx.lineTo(sx, -24);
      ctx.lineTo(sx + 8, -11);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(sx, -25, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Central stone keep body
    const keepGrad = ctx.createLinearGradient(0, -18, 0, 18);
    keepGrad.addColorStop(0, '#94a3b8');
    keepGrad.addColorStop(1, '#475569');
    ctx.fillStyle = keepGrad;
    ctx.beginPath();
    ctx.roundRect(-14, -16, 28, 34, 4);
    ctx.fill();
    ctx.stroke();

    // Central royal blue pitched crown roof + golden trim
    ctx.fillStyle = '#1d4ed8';
    ctx.beginPath();
    ctx.moveTo(-16, -15);
    ctx.lineTo(0, -30);
    ctx.lineTo(16, -15);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-14, -15);
    ctx.lineTo(14, -15);
    ctx.stroke();

    // Warm Hearthstone glowing windows
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(-9, -9, 5, 6);
    ctx.fillRect(4, -9, 5, 6);

    // Arched oak & iron gate
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    ctx.fillStyle = '#78350f';
    ctx.beginPath();
    ctx.moveTo(-7, 18);
    ctx.lineTo(-7, 5);
    ctx.arc(0, 5, 7, Math.PI, 0);
    ctx.lineTo(7, 18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Golden crown emblem above gate
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(0, -3, 3.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  private drawTower(ctx: CanvasRenderingContext2D, t: Tower): void {
    ctx.save();
    ctx.translate(t.x, t.y);

    // 1. 3D Pixel-Art Ground Shadow & Stepped Stone Plinth
    ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
    ctx.fillRect(-17, -11, 34, 28);

    // Plinth outer outline
    ctx.fillStyle = t === this.selectedTower ? '#facc15' : '#0f172a';
    ctx.fillRect(-18, -16, 36, 34);

    // 3D front bevel face (darker stone)
    ctx.fillStyle = '#334155';
    ctx.fillRect(-16, 6, 32, 10);
    // 3D top face (lighter stone)
    ctx.fillStyle = '#64748b';
    ctx.fillRect(-16, -14, 32, 20);
    // Top-left pixel rim highlight
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(-16, -14, 32, 3);
    ctx.fillRect(-16, -14, 3, 20);
    // Corner pixel bolts
    ctx.fillStyle = t.upgrade ? '#facc15' : '#1e293b';
    ctx.fillRect(-14, -12, 3, 3);
    ctx.fillRect(11, -12, 3, 3);
    ctx.fillRect(-14, 2, 3, 3);
    ctx.fillRect(11, 2, 3, 3);

    // 2. Rotating 3D Pixel-Art Turret / Spire
    ctx.save();
    ctx.translate(0, -4);
    ctx.rotate(t.angle);

    if (t.kind === 'cannon') {
      const dark = t.upgrade === 'double_explosives' ? '#7f1d1d' : t.upgrade === 'rapid_fire' ? '#14532d' : '#1e293b';
      const mid = t.upgrade === 'double_explosives' ? '#dc2626' : t.upgrade === 'rapid_fire' ? '#16a34a' : '#475569';
      const light = t.upgrade === 'double_explosives' ? '#f87171' : t.upgrade === 'rapid_fire' ? '#4ade80' : '#94a3b8';
      const accent = t.upgrade === 'double_explosives' ? '#facc15' : t.upgrade === 'rapid_fire' ? '#bef264' : '#cbd5e1';

      // Barrel(s) with 3D pixel shading
      if (t.upgrade === 'double_explosives') {
        for (const by of [-7, 2]) {
          ctx.fillStyle = '#0f172a';
          ctx.fillRect(4, by - 1, 17, 7);
          ctx.fillStyle = dark;
          ctx.fillRect(5, by + 2, 15, 3);
          ctx.fillStyle = mid;
          ctx.fillRect(5, by, 15, 3);
          ctx.fillStyle = accent;
          ctx.fillRect(17, by, 3, 5);
        }
      } else {
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(4, -5, 18, 10);
        ctx.fillStyle = dark;
        ctx.fillRect(5, 0, 16, 4);
        ctx.fillStyle = mid;
        ctx.fillRect(5, -4, 16, 4);
        ctx.fillStyle = accent;
        ctx.fillRect(18, -4, 3, 8);
        if (t.upgrade === 'rapid_fire') {
          ctx.fillStyle = accent;
          ctx.fillRect(10, -4, 2, 8);
          ctx.fillRect(14, -4, 2, 8);
        }
      }

      // 3D Stepped Pixel Turret Dome
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-12, -12, 24, 24);
      ctx.fillStyle = dark;
      ctx.fillRect(-10, 2, 20, 8);
      ctx.fillStyle = mid;
      ctx.fillRect(-10, -10, 20, 14);
      ctx.fillStyle = light;
      ctx.fillRect(-8, -8, 12, 6);
      ctx.fillStyle = accent;
      ctx.fillRect(-4, -4, 6, 6);
    } else if (t.kind === 'flamethrower') {
      const dark = t.upgrade === 'ice_thrower' ? '#0e7490' : t.upgrade === 'thunder_gun' ? '#312e81' : '#9a3412';
      const mid = t.upgrade === 'ice_thrower' ? '#06b6d4' : t.upgrade === 'thunder_gun' ? '#4f46e5' : '#ea580c';
      const light = t.upgrade === 'ice_thrower' ? '#67e8f9' : t.upgrade === 'thunder_gun' ? '#818cf8' : '#fb923c';
      const tip = t.upgrade === 'ice_thrower' ? '#e0f2fe' : '#facc15';

      // Twin 3D pressurized side tanks
      for (const ty of [-12, 7]) {
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(-8, ty - 1, 14, 7);
        ctx.fillStyle = dark;
        ctx.fillRect(-7, ty + 2, 12, 3);
        ctx.fillStyle = light;
        ctx.fillRect(-7, ty, 12, 2);
      }

      // Stepped nozzle / Tesla coil barrel
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(4, -5, 17, 10);
      ctx.fillStyle = dark;
      ctx.fillRect(5, 0, 14, 4);
      ctx.fillStyle = mid;
      ctx.fillRect(5, -4, 14, 4);
      ctx.fillStyle = tip;
      ctx.fillRect(17, -5, 4, 10);
      if (t.upgrade === 'thunder_gun') {
        ctx.fillRect(9, -6, 2, 12);
        ctx.fillRect(13, -6, 2, 12);
      }

      // 3D Core Housing
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-10, -10, 20, 20);
      ctx.fillStyle = dark;
      ctx.fillRect(-8, 1, 16, 7);
      ctx.fillStyle = mid;
      ctx.fillRect(-8, -8, 16, 11);
      ctx.fillStyle = light;
      ctx.fillRect(-6, -6, 10, 5);
    } else {
      // Mage 3D Arcane Pedestal + Levitating Faceted Pixel Crystal
      const dark = t.upgrade === 'red_beam' ? '#881337' : t.upgrade === 'blue_beams' ? '#1e3a8a' : '#581c87';
      const mid = t.upgrade === 'red_beam' ? '#e11d48' : t.upgrade === 'blue_beams' ? '#2563eb' : '#9333ea';
      const core = t.upgrade === 'red_beam' ? '#fda4af' : t.upgrade === 'blue_beams' ? '#7dd3fc' : '#e9d5ff';

      // Arcane 3D altar frame
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-11, -11, 22, 22);
      ctx.fillStyle = dark;
      ctx.fillRect(-9, 1, 18, 8);
      ctx.fillStyle = mid;
      ctx.fillRect(-9, -9, 18, 12);

      // Levitating faceted pixel crystal(s)
      const drawCrystal = (cx: number, cy: number, s: number) => {
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(cx - s - 1, cy - s - 1, s * 2 + 2, s * 2 + 2);
        ctx.fillStyle = mid;
        ctx.fillRect(cx - s, cy - s, s * 2, s * 2);
        ctx.fillStyle = core;
        ctx.fillRect(cx - s + 1, cy - s + 1, s + 1, s + 1);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(cx - s + 1, cy - s + 1, 2, 2);
      };

      if (t.upgrade === 'blue_beams') {
        drawCrystal(-4, -3, 4);
        drawCrystal(4, 3, 4);
      } else {
        drawCrystal(0, 0, 5);
      }
    }

    ctx.restore();
    ctx.restore();
  }

  private drawEnemy(ctx: CanvasRenderingContext2D, e: Enemy): void {
    const x = e.x;
    const y = e.y;
    ctx.save();
    ctx.translate(x, y);

    const isDevil = e.kind === 'devil';
    const isDemon = e.kind === 'demon';

    // 3D Pixel-Art Mobile Game Drop Shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.44)';
    ctx.fillRect(isDevil ? -17 : -11, isDevil ? 13 : 9, isDevil ? 34 : 22, isDevil ? 7 : 5);

    if (isDevil) {
      // Secret Round 11 Final Boss: 3D Pixel-Art Devil Overlord
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-19, -19, 38, 36);
      ctx.fillRect(-18, -28, 8, 10);
      ctx.fillRect(10, -28, 8, 10);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(-16, -26, 4, 7);
      ctx.fillRect(12, -26, 4, 7);
      ctx.fillStyle = e.slowTimer > 0 ? '#1e3a8a' : '#7f1d1d';
      ctx.fillRect(-17, 2, 34, 13);
      ctx.fillStyle = e.slowTimer > 0 ? '#2563eb' : '#b91c1c';
      ctx.fillRect(-17, -17, 34, 21);
      ctx.fillStyle = e.slowTimer > 0 ? '#60a5fa' : '#ef4444';
      ctx.fillRect(-15, -15, 22, 8);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(-4, 2, 8, 8);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(-10, -7, 5, 5);
      ctx.fillRect(5, -7, 5, 5);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-7, 2, 3, 4);
      ctx.fillRect(4, 2, 3, 4);
    } else if (e.kind === 'ghost') {
      const body = e.slowTimer > 0 ? '#38bdf8' : '#bae6fd';
      const top = e.slowTimer > 0 ? '#7dd3fc' : '#f0f9ff';
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-11, -13, 22, 24);
      ctx.fillStyle = body;
      ctx.fillRect(-9, -11, 18, 20);
      ctx.fillStyle = top;
      ctx.fillRect(-9, -11, 14, 9);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-6, -5, 3, 4);
      ctx.fillRect(3, -5, 3, 4);
    } else if (e.kind === 'zombie') {
      const dark = e.slowTimer > 0 ? '#0284c7' : '#15803d';
      const mid = e.slowTimer > 0 ? '#38bdf8' : '#4ade80';
      const light = e.slowTimer > 0 ? '#bae6fd' : '#86efac';
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-12, -13, 24, 25);
      ctx.fillStyle = dark;
      ctx.fillRect(-10, 2, 20, 8);
      ctx.fillStyle = mid;
      ctx.fillRect(-10, -11, 20, 14);
      ctx.fillStyle = light;
      ctx.fillRect(-8, -9, 12, 5);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(-6, -4, 4, 4);
      ctx.fillRect(2, -4, 4, 4);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-5, 4, 10, 2);
    } else if (isDemon) {
      const dark = e.slowTimer > 0 ? '#1d4ed8' : '#991b1b';
      const mid = e.slowTimer > 0 ? '#60a5fa' : '#dc2626';
      const light = e.slowTimer > 0 ? '#93c5fd' : '#f87171';
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-14, -14, 28, 28);
      ctx.fillRect(-14, -21, 6, 7);
      ctx.fillRect(8, -21, 6, 7);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(-13, -19, 4, 5);
      ctx.fillRect(9, -19, 4, 5);
      ctx.fillStyle = dark;
      ctx.fillRect(-12, 2, 24, 10);
      ctx.fillStyle = mid;
      ctx.fillRect(-12, -12, 24, 15);
      ctx.fillStyle = light;
      ctx.fillRect(-10, -10, 14, 6);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(-7, -4, 4, 4);
      ctx.fillRect(3, -4, 4, 4);
    } else if (e.kind === 'healer') {
      const dark = e.slowTimer > 0 ? '#0284c7' : '#047857';
      const mid = e.slowTimer > 0 ? '#38bdf8' : '#10b981';
      const light = e.slowTimer > 0 ? '#bae6fd' : '#6ee7b7';
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-12, -13, 24, 25);
      ctx.fillStyle = dark;
      ctx.fillRect(-10, 2, 20, 8);
      ctx.fillStyle = mid;
      ctx.fillRect(-10, -11, 20, 14);
      ctx.fillStyle = light;
      ctx.fillRect(-8, -9, 12, 5);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-2, -8, 4, 10);
      ctx.fillRect(-5, -5, 10, 4);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(7, -1, 8, 9);
      ctx.fillStyle = '#86efac';
      ctx.fillRect(8, 1, 6, 6);
    } else {
      const dark = e.slowTimer > 0 ? '#0369a1' : '#c2410c';
      const mid = e.slowTimer > 0 ? '#38bdf8' : '#f97316';
      const light = e.slowTimer > 0 ? '#bae6fd' : '#fdba74';
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-13, -10, 26, 19);
      ctx.fillRect(-12, -15, 5, 5);
      ctx.fillRect(7, -15, 5, 5);
      ctx.fillStyle = '#7c2d12';
      ctx.fillRect(-11, -14, 3, 4);
      ctx.fillRect(8, -14, 3, 4);
      ctx.fillStyle = dark;
      ctx.fillRect(-11, 1, 22, 6);
      ctx.fillStyle = mid;
      ctx.fillRect(-11, -8, 22, 10);
      ctx.fillStyle = light;
      ctx.fillRect(-9, -6, 14, 4);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(5, -4, 4, 4);
    }

    ctx.restore();

    // Crisp Pixel-Art Mobile Game Health Bar
    const bw = isDevil ? 44 : isDemon ? 28 : 22;
    const by = isDevil ? y - 33 : y - 22;
    const ratio = Math.max(0, e.hp / e.maxHp);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(x - bw / 2 - 1, by - 1, bw + 2, isDevil ? 8 : 6);
    ctx.fillStyle = ratio > 0.5 ? '#4ade80' : ratio > 0.25 ? '#facc15' : '#ef4444';
    ctx.fillRect(x - bw / 2, by, bw * ratio, isDevil ? 6 : 4);
  }
}
