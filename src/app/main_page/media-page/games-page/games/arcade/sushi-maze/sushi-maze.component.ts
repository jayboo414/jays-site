import { AfterViewInit, Component, ElementRef, HostListener, OnDestroy, ViewChild } from '@angular/core';
import { UserDataService } from '../../../../../../services/user-data.service';
import { MuteButtonComponent } from '../../../../../../misc/mute-button/mute-button.component';
import { SoundEffectsService } from '../../../../../../services/sound-effects.service';
import { GameInstructionsComponent } from '../../../../../../misc/game-instructions/game-instructions.component';

type Dir = 'up' | 'down' | 'left' | 'right';

interface Ghost {
  x: number;
  y: number;
  dir: Dir;
  color: string;
  homeX: number;
  homeY: number;
  eaten: boolean;
}

const BASE_MAP: number[][] = [
  [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
  [1,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,1],
  [1,3,1,1,0,1,1,1,0,1,0,1,1,1,0,1,1,3,1],
  [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,0,1,1,0,1,0,1,1,1,1,1,0,1,0,1,1,0,1],
  [1,0,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,0,1],
  [1,1,1,1,0,1,1,1,2,1,2,1,1,1,0,1,1,1,1],
  [2,2,2,1,0,1,2,2,2,2,2,2,2,1,0,1,2,2,2],
  [1,1,1,1,0,1,2,1,1,4,1,1,2,1,0,1,1,1,1],
  [2,2,2,2,0,2,2,1,2,2,2,1,2,2,0,2,2,2,2],
  [1,1,1,1,0,1,2,1,1,1,1,1,2,1,0,1,1,1,1],
  [2,2,2,1,0,1,2,2,2,2,2,2,2,1,0,1,2,2,2],
  [1,1,1,1,0,1,2,1,1,1,1,1,2,1,0,1,1,1,1],
  [1,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,1],
  [1,0,1,1,0,1,1,1,0,1,0,1,1,1,0,1,1,0,1],
  [1,3,0,1,0,0,0,0,0,2,0,0,0,0,0,1,0,3,1],
  [1,1,0,1,0,1,0,1,1,1,1,1,0,1,0,1,0,1,1],
  [1,0,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,0,1],
  [1,0,1,1,1,1,1,1,0,1,0,1,1,1,1,1,1,0,1],
  [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
];

@Component({
  selector: 'app-sushi-maze',
  standalone: true,
  imports: [GameInstructionsComponent, MuteButtonComponent],
  templateUrl: './sushi-maze.component.html',
  styleUrl: './sushi-maze.component.scss'
})
export class SushiMazeComponent implements AfterViewInit, OnDestroy {
  @ViewChild('gameCanvas') canvasRef!: ElementRef<HTMLCanvasElement>;

  readonly tileSize = 36;
  readonly cols = BASE_MAP[0].length;
  readonly rows = BASE_MAP.length;
  readonly width = this.cols * this.tileSize;
  readonly height = this.rows * this.tileSize;

  score = 0;
  bestScore = 0;
  totalGames = 0;
  lives = 3;
  gameOver = false;
  won = false;
  paused = true;
  showInstructions = true;

  private ctx!: CanvasRenderingContext2D;
  private animId = 0;
  private map: number[][] = [];
  private pelletsRemaining = 0;

  private pacX = 9;
  private pacY = 15;
  private pacDir: Dir = 'left';
  private nextDir: Dir = 'left';
  private mouthAngle = 0.25;
  private mouthOpening = true;

  private ghosts: Ghost[] = [];
  private frightenedTimer = 0;
  private speedTimer = 0;
  private ghostCombo = 0;
  private frameCount = 0;

  constructor(
    private userData: UserDataService,
    private sfx: SoundEffectsService
  ) {
    this.showInstructions = !this.userData.shouldSkipInstructions('sushiMaze');
    this.bestScore = this.userData.getHighScore('sushiMaze');
    this.totalGames = this.userData.getStat('sushiMazeTotal');
  }

  ngAfterViewInit(): void {
    if (typeof window === 'undefined') return;
    this.ctx = this.canvasRef.nativeElement.getContext('2d')!;
    this.resetGame();
  }

  ngOnDestroy(): void {
    if (typeof window === 'undefined') return;
    cancelAnimationFrame(this.animId);
  }

  resetGame(): void {
    cancelAnimationFrame(this.animId);
    this.map = this.generateRandomMap();
    this.pelletsRemaining = 0;
    for (const row of this.map) {
      for (const cell of row) {
        if (cell === 0 || cell === 3) {
          this.pelletsRemaining++;
        }
      }
    }
    this.score = 0;
    this.lives = 3;
    this.gameOver = false;
    this.won = false;
    this.resetPositions();
    this.loop();
  }

  startLife(): void {
    this.paused = false;
  }

  @HostListener('window:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent): void {
    const keyMap: Record<string, Dir> = {
      ArrowUp: 'up', w: 'up', W: 'up',
      ArrowDown: 'down', s: 'down', S: 'down',
      ArrowLeft: 'left', a: 'left', A: 'left',
      ArrowRight: 'right', d: 'right', D: 'right'
    };
    const dir = keyMap[event.key];
    if (dir) {
      event.preventDefault();
      this.nextDir = dir;
    }
  }

  private touchStartX = 0;
  private touchStartY = 0;

  onTouchStart(e: TouchEvent): void {
    const t = e.touches[0];
    if (!t) return;
    this.touchStartX = t.clientX;
    this.touchStartY = t.clientY;
  }

  onTouchEnd(e: TouchEvent): void {
    const t = e.changedTouches[0];
    if (!t) return;
    const dx = t.clientX - this.touchStartX;
    const dy = t.clientY - this.touchStartY;
    if (Math.hypot(dx, dy) < 20) return;
    if (Math.abs(dx) > Math.abs(dy)) {
      this.setDir(dx > 0 ? 'right' : 'left');
    } else {
      this.setDir(dy > 0 ? 'down' : 'up');
    }
  }

  setDir(dir: Dir): void {
    this.nextDir = dir;
  }

  private resetPositions(): void {
    this.paused = true;
    this.pacX = 9;
    this.pacY = 15;
    this.pacDir = 'left';
    this.nextDir = 'left';
    this.frightenedTimer = 0;
    this.speedTimer = 0;
    this.ghostCombo = 0;
    this.ghosts = [
      { x: 9, y: 7, dir: 'left', color: '#ff0000', homeX: 9, homeY: 9, eaten: false },
      { x: 8, y: 9, dir: 'up', color: '#ffb8ff', homeX: 8, homeY: 9, eaten: false },
      { x: 9, y: 9, dir: 'up', color: '#00ffff', homeX: 9, homeY: 9, eaten: false },
      { x: 10, y: 9, dir: 'up', color: '#ffb852', homeX: 10, homeY: 9, eaten: false }
    ];
  }

  private loop = (): void => {
    if (!this.paused && !this.gameOver && !this.won) {
      this.update();
    }
    this.draw();
    this.animId = requestAnimationFrame(this.loop);
  };

  private update(): void {
    this.frameCount++;

    if (this.frightenedTimer > 0) {
      this.frightenedTimer--;
    }
    if (this.speedTimer > 0) {
      this.speedTimer--;
    }

    // Animate mouth / flame
    if (this.frameCount % 4 === 0) {
      if (this.mouthOpening) {
        this.mouthAngle += 0.08;
        if (this.mouthAngle >= 0.4) this.mouthOpening = false;
      } else {
        this.mouthAngle -= 0.08;
        if (this.mouthAngle <= 0.05) this.mouthOpening = true;
      }
    }

    // Move Dragon (super speed when Sake bottle active!)
    const dragonInterval = this.speedTimer > 0 ? 6 : 11;
    if (this.frameCount % dragonInterval === 0) {
      if (this.canMove(this.pacX, this.pacY, this.nextDir)) {
        this.pacDir = this.nextDir;
      }
      if (this.canMove(this.pacX, this.pacY, this.pacDir)) {
        const [nx, ny] = this.step(this.pacX, this.pacY, this.pacDir);
        this.pacX = nx;
        this.pacY = ny;
      }

      const tile = this.map[this.pacY][this.pacX];
      if (tile === 0 || tile === 3 || tile === 5) {
        this.map[this.pacY][this.pacX] = 2;
        if (tile === 0 || tile === 3) {
          this.pelletsRemaining--;
        }
        this.addScore(tile === 5 ? 100 : tile === 3 ? 50 : 10);
        if (tile === 3) {
          // Soy Sauce Bottle power-up
          this.sfx.playPowerUp();
          this.frightenedTimer = 630;
          this.ghostCombo = 0;
          this.ghosts.forEach((g) => {
            g.eaten = false;
            g.dir = this.opposite(g.dir);
          });
        } else if (tile === 5) {
          // Sake Bottle Super Speed power-up
          this.sfx.playPowerUp();
          this.speedTimer = 360;
        } else {
          this.sfx.playWaka();
        }
        if (this.pelletsRemaining === 0) {
          this.won = true;
          this.totalGames = this.userData.incrementStat('sushiMazeTotal');
          return;
        }
      }
      this.checkGhostCollisions();
    }

    // Move Ghosts (slower when frightened)
    const ghostInterval = this.frightenedTimer > 0 ? 17 : 12;
    if (this.frameCount % ghostInterval === 0) {
      for (let i = 0; i < this.ghosts.length; i++) {
        this.moveGhost(this.ghosts[i], i);
      }
      this.checkGhostCollisions();
    }
  }

  private moveGhost(ghost: Ghost, index: number): void {
    const dirs: Dir[] = ['up', 'down', 'left', 'right'];
    const opp = this.opposite(ghost.dir);
    const valid = dirs.filter(
      (d) => d !== opp && this.canMove(ghost.x, ghost.y, d, true)
    );
    const choices = valid.length > 0 ? valid : dirs.filter((d) => this.canMove(ghost.x, ghost.y, d, true));
    if (choices.length === 0) {
      return;
    }

    if (this.frightenedTimer > 0 && !ghost.eaten) {
      ghost.dir = choices[Math.floor(Math.random() * choices.length)];
    } else if (index === 0 || Math.random() < 0.65) {
      // Chase Red Dragon
      let bestDir = choices[0];
      let bestDist = Infinity;
      for (const d of choices) {
        const [nx, ny] = this.step(ghost.x, ghost.y, d);
        const dist = Math.hypot(nx - this.pacX, ny - this.pacY);
        if (dist < bestDist) {
          bestDist = dist;
          bestDir = d;
        }
      }
      ghost.dir = bestDir;
    } else {
      ghost.dir = choices[Math.floor(Math.random() * choices.length)];
    }

    const [nx, ny] = this.step(ghost.x, ghost.y, ghost.dir);
    ghost.x = nx;
    ghost.y = ny;
  }

  private checkGhostCollisions(): void {
    for (const ghost of this.ghosts) {
      if (ghost.x === this.pacX && ghost.y === this.pacY) {
        if (this.frightenedTimer > 0 && !ghost.eaten) {
          ghost.eaten = true;
          ghost.x = ghost.homeX;
          ghost.y = ghost.homeY;
          this.ghostCombo++;
          this.addScore(200 * Math.pow(2, this.ghostCombo - 1));
        } else {
          this.lives--;
          if (this.lives <= 0) {
            this.gameOver = true;
            this.sfx.playGameOver();
            this.totalGames = this.userData.incrementStat('sushiMazeTotal');
          } else {
            this.sfx.playDeath();
            this.resetPositions();
          }
          return;
        }
      }
    }
  }

  private addScore(points: number): void {
    this.score += points;
    if (this.score > this.bestScore) {
      this.bestScore = this.score;
      this.userData.setHighScore('sushiMaze', this.bestScore);
    }
  }

  private canMove(x: number, y: number, dir: Dir, allowGhostDoor = false): boolean {
    const [nx, ny] = this.step(x, y, dir);
    if (ny < 0 || ny >= this.rows) return false;
    const cell = this.map[ny][nx];
    if (cell === 1) return false;
    if (cell === 4 && !allowGhostDoor) return false;
    return true;
  }

  private step(x: number, y: number, dir: Dir): [number, number] {
    let nx = x + (dir === 'left' ? -1 : dir === 'right' ? 1 : 0);
    const ny = y + (dir === 'up' ? -1 : dir === 'down' ? 1 : 0);
    if (nx < 0) nx = this.cols - 1;
    if (nx >= this.cols) nx = 0;
    return [nx, ny];
  }

  private generateRandomMap(): number[][] {
    const grid: number[][] = Array.from({ length: this.rows }, (_, r) =>
      Array.from({ length: this.cols }, (__, c) =>
        r === 0 || r === this.rows - 1 || c === 0 || c === this.cols - 1 ? 1 : 0
      )
    );

    // Symmetric random interior wall blocks on even coordinates so corridors stay connected
    for (let r = 2; r < this.rows - 2; r += 2) {
      for (let c = 2; c <= Math.floor(this.cols / 2); c += 2) {
        if (Math.random() < 0.65) {
          grid[r][c] = 1;
          grid[r][this.cols - 1 - c] = 1;
          if (Math.random() < 0.45 && r + 1 < this.rows - 1) {
            grid[r + 1][c] = 1;
            grid[r + 1][this.cols - 1 - c] = 1;
          }
        }
      }
    }

    // Clear center sushi house & dragon spawn
    for (let r = 8; r <= 10; r++) {
      for (let c = 7; c <= 11; c++) {
        grid[r][c] = 2;
      }
    }
    grid[15][9] = 2;

    // 4 corner Soy Sauce bottles
    grid[1][1] = 3;
    grid[1][this.cols - 2] = 3;
    grid[this.rows - 2][1] = 3;
    grid[this.rows - 2][this.cols - 2] = 3;

    // 2 Sake Bottle super-speed pickups
    grid[7][4] = 5;
    grid[7][this.cols - 5] = 5;

    return grid;
  }

  private opposite(dir: Dir): Dir {
    const map: Record<Dir, Dir> = { up: 'down', down: 'up', left: 'right', right: 'left' };
    return map[dir];
  }

  private draw(): void {
    const ctx = this.ctx;
    const s = this.tileSize;
    ctx.fillStyle = '#050711';
    ctx.fillRect(0, 0, this.width, this.height);

    // Draw maze with cyberpunk flowing walls near the dragon
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        const cell = this.map[r][c];
        const x = c * s;
        const y = r * s;
        const cx = x + s / 2;
        const cy = y + s / 2;

        if (cell === 1) {
          const dist = Math.hypot(c - this.pacX, r - this.pacY);
          const prox = Math.max(0, 1 - dist / 4.8);
          const wave = Math.sin(c * 0.7 + r * 0.7 - this.frameCount * 0.14);

          if (prox > 0.02) {
            // Cyberpunk neon flow near dragon
            const hue = (185 + wave * 65 + this.frameCount * 2.5) % 360;
            ctx.fillStyle = '#0b1024';
            ctx.fillRect(x + 1, y + 1, s - 2, s - 2);

            ctx.strokeStyle = `hsla(${hue}, 100%, 60%, ${0.35 + prox * 0.65})`;
            ctx.lineWidth = 2;
            ctx.strokeRect(x + 2, y + 2, s - 4, s - 4);

            // Flowing circuit pulse inside the wall block
            const barY = y + 6 + ((wave + 1) * 0.5) * (s - 14);
            ctx.fillStyle = `hsla(${(hue + 45) % 360}, 100%, 68%, ${0.25 + prox * 0.6})`;
            ctx.fillRect(x + 6, barY, s - 12, 3);
          } else {
            ctx.fillStyle = '#0f1638';
            ctx.fillRect(x + 1, y + 1, s - 2, s - 2);
            ctx.strokeStyle = '#1e2c6d';
            ctx.lineWidth = 1.5;
            ctx.strokeRect(x + 2.5, y + 2.5, s - 5, s - 5);
          }
        } else if (cell === 4) {
          ctx.fillStyle = '#f472b6';
          ctx.fillRect(x, cy - 2, s, 4);
        } else if (cell === 0) {
          ctx.fillStyle = '#fde68a';
          ctx.beginPath();
          ctx.arc(cx, cy, 2.8, 0, Math.PI * 2);
          ctx.fill();
        } else if (cell === 3) {
          // Soy Sauce Bottle (replaces power pellet)
          const bob = Math.sin(this.frameCount * 0.1 + c) * 1.5;
          ctx.fillStyle = 'rgba(239, 68, 68, 0.22)';
          ctx.beginPath();
          ctx.arc(cx, cy, 13, 0, Math.PI * 2);
          ctx.fill();
          // Glass bottle body
          ctx.fillStyle = '#1c0f0a';
          ctx.fillRect(cx - 5, cy - 4 + bob, 10, 14);
          ctx.fillRect(cx - 2.5, cy - 9 + bob, 5, 6);
          // Iconic Red Cap
          ctx.fillStyle = '#ef4444';
          ctx.fillRect(cx - 3.5, cy - 12 + bob, 7, 4);
          // White & Red Label
          ctx.fillStyle = '#f8fafc';
          ctx.fillRect(cx - 4, cy + bob, 8, 6);
          ctx.fillStyle = '#dc2626';
          ctx.fillRect(cx - 3, cy + 2 + bob, 6, 2);
        } else if (cell === 5) {
          // Sake Bottle (Super Speed power-up)
          const bob = Math.sin(this.frameCount * 0.12 + c) * 1.8;
          ctx.fillStyle = 'rgba(34, 211, 238, 0.25)';
          ctx.beginPath();
          ctx.arc(cx, cy, 14, 0, Math.PI * 2);
          ctx.fill();
          // Emerald glass sake flask
          ctx.fillStyle = '#10b981';
          ctx.fillRect(cx - 5, cy - 3 + bob, 10, 13);
          ctx.fillRect(cx - 2.5, cy - 9 + bob, 5, 7);
          // Gold neck seal
          ctx.fillStyle = '#facc15';
          ctx.fillRect(cx - 3, cy - 12 + bob, 6, 3.5);
          // Cream label with kanji-style mark
          ctx.fillStyle = '#fef3c7';
          ctx.fillRect(cx - 4, cy + bob, 8, 7);
          ctx.fillStyle = '#0f172a';
          ctx.fillRect(cx - 1.5, cy + 1.5 + bob, 3, 4);
        }
      }
    }

    // Draw GoT / LoTR Pixel Art Dragon (Smaug / Drogon)
    this.drawPixelDragon(Math.floor(this.pacX * s), Math.floor(this.pacY * s), s);

    // Draw 4 Michelin-Star Restaurant Sushi
    this.ghosts.forEach((ghost, idx) => {
      this.drawMichelinSushi(Math.floor(ghost.x * s), Math.floor(ghost.y * s), s, idx, ghost);
    });
  }

  private drawPixelDragon(dx: number, dy: number, s: number): void {
    const ctx = this.ctx;
    const u = Math.max(2, Math.floor(s / 12)); // 3px pixel unit on 36x36 tile
    const wingFlap = Math.floor(this.frameCount / 8) % 2 === 0 ? 0 : u;

    // Super Speed Sake Aura
    if (this.speedTimer > 0) {
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.85)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(dx + s / 2, dy + s / 2, s * 0.56, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Leathery Bat Wings (left & right)
    ctx.fillStyle = '#450a0a';
    ctx.fillRect(dx, dy + 3 * u + wingFlap, 3 * u, 5 * u);
    ctx.fillRect(dx + 9 * u, dy + 3 * u + wingFlap, 3 * u, 5 * u);
    ctx.fillStyle = '#7f1d1d';
    ctx.fillRect(dx + u, dy + 4 * u + wingFlap, 2 * u, 3 * u);
    ctx.fillRect(dx + 9 * u, dy + 4 * u + wingFlap, 2 * u, 3 * u);

    // Swept Obsidian & Gold Horns
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(dx + 3 * u, dy, u, 2 * u);
    ctx.fillRect(dx + 8 * u, dy, u, 2 * u);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(dx + 2 * u, dy + u, u, u);
    ctx.fillRect(dx + 9 * u, dy + u, u, u);

    // Armored Crimson/Obsidian Scales Body & Head
    ctx.fillStyle = '#1c1917';
    ctx.fillRect(dx + 3 * u, dy + 2 * u, 6 * u, 8 * u);
    ctx.fillStyle = '#991b1b';
    ctx.fillRect(dx + 3 * u, dy + 3 * u, 6 * u, 6 * u);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(dx + 4 * u, dy + 2 * u, 4 * u, 6 * u);
    // Gold underbelly / chest scales
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(dx + 5 * u, dy + 7 * u, 2 * u, 3 * u);

    // Fierce Molten Dragon Eyes
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(dx + 4 * u, dy + 4 * u, u, u);
    ctx.fillRect(dx + 7 * u, dy + 4 * u, u, u);

    // Fire Breath in movement direction
    if (this.mouthAngle > 0.14) {
      ctx.fillStyle = '#f97316';
      if (this.pacDir === 'left') {
        ctx.fillRect(dx - 2 * u, dy + 4 * u, 3 * u, 2 * u);
        ctx.fillStyle = '#fde047';
        ctx.fillRect(dx - u, dy + 4.5 * u, 2 * u, u);
      } else if (this.pacDir === 'right') {
        ctx.fillRect(dx + 11 * u, dy + 4 * u, 3 * u, 2 * u);
        ctx.fillStyle = '#fde047';
        ctx.fillRect(dx + 11 * u, dy + 4.5 * u, 2 * u, u);
      } else if (this.pacDir === 'up') {
        ctx.fillRect(dx + 5 * u, dy - 2 * u, 2 * u, 3 * u);
        ctx.fillStyle = '#fde047';
        ctx.fillRect(dx + 5.5 * u, dy - u, u, 2 * u);
      } else {
        ctx.fillRect(dx + 5 * u, dy + 10 * u, 2 * u, 3 * u);
        ctx.fillStyle = '#fde047';
        ctx.fillRect(dx + 5.5 * u, dy + 10 * u, u, 2 * u);
      }
    }
  }

  private drawMichelinSushi(gx: number, gy: number, s: number, idx: number, ghost: Ghost): void {
    const ctx = this.ctx;
    const isFrightened = this.frightenedTimer > 0 && !ghost.eaten;
    const flashing = isFrightened && this.frightenedTimer < 120 && Math.floor(this.frightenedTimer / 15) % 2 === 0;

    // Dark Slate Omakase Geta Plate underneath
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(gx + 2, gy + s - 9, s - 4, 6);
    ctx.fillStyle = '#475569';
    ctx.fillRect(gx + 3, gy + s - 9, s - 6, 2);

    if (isFrightened) {
      // Soy-soaked frightened sushi
      ctx.fillStyle = flashing ? '#e2e8f0' : '#312e81';
      ctx.beginPath();
      ctx.roundRect(gx + 5, gy + 8, s - 10, s - 16, 5);
      ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(gx + 10, gy + 15, 4, 4);
      ctx.fillRect(gx + s - 14, gy + 15, 4, 4);
      return;
    }

    if (idx === 0) {
      // 1. Otoro / King Salmon Nigiri with Gold Leaf & Soy Glaze
      ctx.fillStyle = '#f8fafc'; // Seasoned shari rice
      ctx.beginPath();
      ctx.roundRect(gx + 6, gy + 17, s - 12, 11, 4);
      ctx.fill();
      ctx.fillStyle = '#fb7185'; // Marbled fatty fish
      ctx.beginPath();
      ctx.roundRect(gx + 4, gy + 9, s - 8, 11, 5);
      ctx.fill();
      // Fat marbling lines
      ctx.fillStyle = '#ffe4e6';
      ctx.fillRect(gx + 9, gy + 12, 6, 2);
      ctx.fillRect(gx + 19, gy + 14, 6, 2);
      // 24k Gold Leaf flake + micro herb
      ctx.fillStyle = '#facc15';
      ctx.fillRect(gx + 16, gy + 7, 4, 4);
      ctx.fillStyle = '#22c55e';
      ctx.fillRect(gx + 12, gy + 8, 3, 2);
    } else if (idx === 1) {
      // 2. Uni / Tamago Castella Nigiri with Nori Belt & Wasabi
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.roundRect(gx + 6, gy + 17, s - 12, 11, 4);
      ctx.fill();
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.roundRect(gx + 5, gy + 9, s - 10, 10, 4);
      ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.fillRect(gx + 7, gy + 10, s - 14, 4);
      // Crisp nori belt
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(gx + 15, gy + 9, 6, 19);
      // Fresh wasabi dot
      ctx.fillStyle = '#84cc16';
      ctx.fillRect(gx + 16, gy + 6, 4, 3);
    } else if (idx === 2) {
      // 3. Bluefin Tuna & Caviar Maki Roll
      ctx.fillStyle = '#0f172a'; // Roasted nori
      ctx.beginPath();
      ctx.arc(gx + s / 2, gy + s / 2 - 1, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f8fafc'; // Pearl rice ring
      ctx.beginPath();
      ctx.arc(gx + s / 2, gy + s / 2 - 1, 9.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e11d48'; // Ruby akami tuna
      ctx.beginPath();
      ctx.arc(gx + s / 2, gy + s / 2 - 1, 5, 0, Math.PI * 2);
      ctx.fill();
      // Caviar pearl & shiso leaf
      ctx.fillStyle = '#22c55e';
      ctx.fillRect(gx + 10, gy + 6, 4, 3);
      ctx.fillStyle = '#020617';
      ctx.fillRect(gx + 17, gy + 15, 3, 3);
    } else {
      // 4. Avocado, Tempura & Yuzu Aioli Roll
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(gx + s / 2, gy + s / 2 - 1, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.arc(gx + s / 2, gy + s / 2 - 1, 9.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#4ade80'; // Emerald avocado core
      ctx.beginPath();
      ctx.arc(gx + s / 2, gy + s / 2 - 1, 5.5, 0, Math.PI * 2);
      ctx.fill();
      // Yuzu aioli drizzle & sesame
      ctx.fillStyle = '#fde047';
      ctx.fillRect(gx + 13, gy + 14, 10, 2);
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(gx + 15, gy + 18, 6, 2);
    }
  }
}
