import { AfterViewInit, Component, ElementRef, HostListener, OnDestroy, ViewChild } from '@angular/core';
import { UserDataService } from '../../../../services/user-data.service';
import { MuteButtonComponent } from '../../../../misc/mute-button/mute-button.component';
import { SoundEffectsService } from '../../../../services/sound-effects.service';
import { GameInstructionsComponent } from '../../../../misc/game-instructions/game-instructions.component';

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
  selector: 'app-pac-man',
  standalone: true,
  imports: [GameInstructionsComponent, MuteButtonComponent],
  templateUrl: './pac-man.component.html',
  styleUrl: './pac-man.component.scss'
})
export class PacManComponent implements AfterViewInit, OnDestroy {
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
  private ghostCombo = 0;
  private frameCount = 0;

  constructor(
    private userData: UserDataService,
    private sfx: SoundEffectsService
  ) {
    this.showInstructions = !this.userData.shouldSkipInstructions('pacMan');
    this.bestScore = this.userData.getHighScore('pacMan');
    this.totalGames = this.userData.getStat('pacManTotal');
  }

  ngAfterViewInit(): void {
    this.ctx = this.canvasRef.nativeElement.getContext('2d')!;
    this.resetGame();
  }

  ngOnDestroy(): void {
    cancelAnimationFrame(this.animId);
  }

  resetGame(): void {
    cancelAnimationFrame(this.animId);
    this.map = BASE_MAP.map((row) => [...row]);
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

  private resetPositions(): void {
    this.paused = true;
    this.pacX = 9;
    this.pacY = 15;
    this.pacDir = 'left';
    this.nextDir = 'left';
    this.frightenedTimer = 0;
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

    // Animate mouth
    if (this.frameCount % 4 === 0) {
      if (this.mouthOpening) {
        this.mouthAngle += 0.08;
        if (this.mouthAngle >= 0.4) this.mouthOpening = false;
      } else {
        this.mouthAngle -= 0.08;
        if (this.mouthAngle <= 0.05) this.mouthOpening = true;
      }
    }

    // Move Pac-Man (every 11 frames)
    if (this.frameCount % 11 === 0) {
      if (this.canMove(this.pacX, this.pacY, this.nextDir)) {
        this.pacDir = this.nextDir;
      }
      if (this.canMove(this.pacX, this.pacY, this.pacDir)) {
        const [nx, ny] = this.step(this.pacX, this.pacY, this.pacDir);
        this.pacX = nx;
        this.pacY = ny;
      }

      const tile = this.map[this.pacY][this.pacX];
      if (tile === 0 || tile === 3) {
        this.map[this.pacY][this.pacX] = 2;
        this.pelletsRemaining--;
        this.addScore(tile === 3 ? 50 : 10);
        if (tile === 3) {
          this.sfx.playPowerUp();
          this.frightenedTimer = 630; // ~7 seconds at 2/3 speed
          this.ghostCombo = 0;
          this.ghosts.forEach((g) => {
            g.eaten = false;
            g.dir = this.opposite(g.dir);
          });
        } else {
          this.sfx.playWaka();
        }
        if (this.pelletsRemaining === 0) {
          this.won = true;
          this.totalGames = this.userData.incrementStat('pacManTotal');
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
      // Chase Pac-Man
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
            this.totalGames = this.userData.incrementStat('pacManTotal');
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
      this.userData.setHighScore('pacMan', this.bestScore);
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

  private opposite(dir: Dir): Dir {
    const map: Record<Dir, Dir> = { up: 'down', down: 'up', left: 'right', right: 'left' };
    return map[dir];
  }

  private draw(): void {
    const ctx = this.ctx;
    const s = this.tileSize;
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, this.width, this.height);

    // Draw maze
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        const cell = this.map[r][c];
        const cx = c * s + s / 2;
        const cy = r * s + s / 2;

        if (cell === 1) {
          ctx.fillStyle = '#1919a6';
          ctx.fillRect(c * s + 1, r * s + 1, s - 2, s - 2);
        } else if (cell === 4) {
          ctx.fillStyle = '#ffb8ff';
          ctx.fillRect(c * s, cy - 2, s, 4);
        } else if (cell === 0) {
          ctx.fillStyle = '#ffb897';
          ctx.beginPath();
          ctx.arc(cx, cy, 3, 0, Math.PI * 2);
          ctx.fill();
        } else if (cell === 3) {
          ctx.fillStyle = '#ffb897';
          ctx.beginPath();
          ctx.arc(cx, cy, 6.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // Draw Pac-Man
    const px = this.pacX * s + s / 2;
    const py = this.pacY * s + s / 2;
    const dirAngles: Record<Dir, number> = {
      right: 0,
      down: Math.PI / 2,
      left: Math.PI,
      up: (3 * Math.PI) / 2
    };
    const baseAngle = dirAngles[this.pacDir];
    ctx.fillStyle = '#ffff00';
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.arc(px, py, s * 0.42, baseAngle + this.mouthAngle * Math.PI, baseAngle + (2 - this.mouthAngle) * Math.PI);
    ctx.closePath();
    ctx.fill();

    // Draw Ghosts
    for (const ghost of this.ghosts) {
      const gx = ghost.x * s + s / 2;
      const gy = ghost.y * s + s / 2;
      const isFrightened = this.frightenedTimer > 0 && !ghost.eaten;
      const flashing = isFrightened && this.frightenedTimer < 120 && Math.floor(this.frightenedTimer / 15) % 2 === 0;
      ctx.fillStyle = isFrightened ? (flashing ? '#ffffff' : '#2121ff') : ghost.color;

      ctx.beginPath();
      ctx.arc(gx, gy - 2, s * 0.38, Math.PI, 0);
      ctx.lineTo(gx + s * 0.38, gy + s * 0.38);
      ctx.lineTo(gx - s * 0.38, gy + s * 0.38);
      ctx.closePath();
      ctx.fill();

      // Eyes
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(gx - 4, gy - 3, 3, 0, Math.PI * 2);
      ctx.arc(gx + 4, gy - 3, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
