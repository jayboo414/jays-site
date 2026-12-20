import { AfterViewInit, Component, ElementRef, HostListener, OnDestroy, ViewChild } from '@angular/core';
import { UserDataService } from '../../../../../../services/user-data.service';
import { AchievementsService } from '../../../../../../services/achievements.service';
import { MuteButtonComponent } from '../../../../../../misc/mute-button/mute-button.component';
import { SoundEffectsService } from '../../../../../../services/sound-effects.service';
import { GameInstructionsComponent } from '../../../../../../misc/game-instructions/game-instructions.component';

type Dir = 'up' | 'down' | 'left' | 'right';
type SpeedMode = 'half' | 'regular' | 'fast';

const GRID = 20;
const CELL = 38;
const SPEED_MS: Record<SpeedMode, number> = {
  half: 220,
  regular: 110,
  fast: 60
};

@Component({
  selector: 'app-snake',
  standalone: true,
  imports: [GameInstructionsComponent, MuteButtonComponent],
  templateUrl: './snake.component.html',
  styleUrl: './snake.component.scss'
})
export class SnakeComponent implements AfterViewInit, OnDestroy {
  @ViewChild('gameCanvas') canvasRef!: ElementRef<HTMLCanvasElement>;

  readonly size = GRID * CELL;

  score = 0;
  bestScore = 0;
  totalGames = 0;
  gameOver = false;
  showInstructions = true;

  // Options panel state
  lethalWalls = false;
  threeApples = false;
  speedMode: SpeedMode = 'regular';
  simpleUi = false;

  private ctx!: CanvasRenderingContext2D;
  private snake: { x: number; y: number }[] = [];
  private dir: Dir = 'right';
  private nextDir: Dir = 'right';
  private foods: { x: number; y: number }[] = [{ x: 15, y: 10 }];
  private timerId: ReturnType<typeof setInterval> | null = null;
  private tongueTick = 0;

  constructor(
    private userData: UserDataService,
    private sfx: SoundEffectsService,
    private achievements: AchievementsService
  ) {
    this.showInstructions = !this.userData.shouldSkipInstructions('snake');
    this.bestScore = this.userData.getHighScore('snake');
    this.totalGames = this.userData.getStat('snakeTotal');
  }

  ngAfterViewInit(): void {
    this.ctx = this.canvasRef.nativeElement.getContext('2d')!;
    this.resetGame();
  }

  ngOnDestroy(): void {
    this.stopTimer();
  }

  resetGame(): void {
    this.stopTimer();
    this.snake = [
      { x: 10, y: 10 },
      { x: 9, y: 10 },
      { x: 8, y: 10 }
    ];
    this.dir = 'right';
    this.nextDir = 'right';
    this.score = 0;
    this.gameOver = false;
    this.foods = [];
    this.syncFoodCount();
    this.draw();
    this.startTimer();
  }

  toggleLethalWalls(): void {
    this.lethalWalls = !this.lethalWalls;
    this.draw();
  }

  toggleThreeApples(): void {
    this.threeApples = !this.threeApples;
    this.syncFoodCount();
    this.draw();
  }

  setSpeed(mode: SpeedMode): void {
    this.speedMode = mode;
    if (!this.gameOver) {
      this.stopTimer();
      this.startTimer();
    }
  }

  toggleSimpleUi(): void {
    this.simpleUi = !this.simpleUi;
    this.draw();
  }

  private startTimer(): void {
    this.timerId = setInterval(() => this.tick(), SPEED_MS[this.speedMode]);
  }

  @HostListener('window:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent): void {
    if (this.gameOver) return;
    const keyMap: Record<string, Dir> = {
      ArrowUp: 'up', w: 'up', W: 'up',
      ArrowDown: 'down', s: 'down', S: 'down',
      ArrowLeft: 'left', a: 'left', A: 'left',
      ArrowRight: 'right', d: 'right', D: 'right'
    };
    const next = keyMap[event.key];
    if (!next) return;
    event.preventDefault();
    this.setDir(next);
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

  setDir(next: Dir): void {
    if (this.gameOver) return;
    const opp: Record<Dir, Dir> = { up: 'down', down: 'up', left: 'right', right: 'left' };
    if (next !== opp[this.dir]) {
      this.nextDir = next;
    }
  }

  private tick(): void {
    if (this.gameOver) return;
    this.tongueTick++;
    this.dir = this.nextDir;

    const head = { ...this.snake[0] };
    if (this.dir === 'up') head.y--;
    else if (this.dir === 'down') head.y++;
    else if (this.dir === 'left') head.x--;
    else head.x++;

    if (this.lethalWalls) {
      if (head.x < 0 || head.x >= GRID || head.y < 0 || head.y >= GRID) {
        this.triggerGameOver();
        return;
      }
    } else {
      if (head.x < 0) head.x = GRID - 1;
      else if (head.x >= GRID) head.x = 0;
      if (head.y < 0) head.y = GRID - 1;
      else if (head.y >= GRID) head.y = 0;
    }

    if (this.snake.some((seg) => seg.x === head.x && seg.y === head.y)) {
      this.triggerGameOver();
      return;
    }

    this.snake.unshift(head);

    const eatenIdx = this.foods.findIndex((f) => f.x === head.x && f.y === head.y);
    if (eatenIdx !== -1) {
      this.sfx.playCrunch();
      this.score += 10;
      if (this.score >= 1000) this.achievements.trackEvent('ssss');
      if (this.score > this.bestScore) {
        this.bestScore = this.score;
        this.userData.setHighScore('snake', this.bestScore);
      }
      this.foods.splice(eatenIdx, 1);
      this.syncFoodCount();
    } else {
      this.snake.pop();
    }

    this.draw();
  }

  private triggerGameOver(): void {
    this.gameOver = true;
    this.sfx.playGameOver();
    this.stopTimer();
    this.totalGames = this.userData.incrementStat('snakeTotal');
    this.draw();
  }

  private syncFoodCount(): void {
    const target = this.threeApples ? 3 : 1;
    while (this.foods.length > target) {
      this.foods.pop();
    }
    while (this.foods.length < target) {
      this.foods.push(this.spawnSingleFood());
    }
  }

  private spawnSingleFood(): { x: number; y: number } {
    let fx = 0;
    let fy = 0;
    let guard = 0;
    do {
      fx = Math.floor(Math.random() * GRID);
      fy = Math.floor(Math.random() * GRID);
      guard++;
    } while (
      guard < 500 &&
      (this.snake.some((seg) => seg.x === fx && seg.y === fy) ||
        this.foods.some((f) => f.x === fx && f.y === fy))
    );
    return { x: fx, y: fy };
  }

  private draw(): void {
    const ctx = this.ctx;
    if (!ctx) return;

    if (this.simpleUi) {
      // Previous Simple UI
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, this.size, this.size);

      ctx.fillStyle = '#ff3b30';
      for (const f of this.foods) {
        ctx.fillRect(f.x * CELL + 2, f.y * CELL + 2, CELL - 4, CELL - 4);
      }

      const gradColors = ['#871fc3', '#8e1c98', '#ae2206'];
      this.snake.forEach((seg, i) => {
        const t = this.snake.length > 1 ? i / (this.snake.length - 1) : 0;
        ctx.fillStyle = t < 0.5 ? gradColors[0] : t < 0.8 ? gradColors[1] : gradColors[2];
        ctx.fillRect(seg.x * CELL + 1, seg.y * CELL + 1, CELL - 2, CELL - 2);
      });

      if (this.lethalWalls) {
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 4;
        ctx.strokeRect(2, 2, this.size - 4, this.size - 4);
      }
      return;
    }

    // Upgraded LoTR / GoT Dark Stone Arena
    ctx.fillStyle = '#0b0e14';
    ctx.fillRect(0, 0, this.size, this.size);
    for (let r = 0; r < GRID; r++) {
      for (let c = 0; c < GRID; c++) {
        if ((r + c) % 2 === 0) {
          ctx.fillStyle = 'rgba(255, 255, 255, 0.03)';
          ctx.fillRect(c * CELL, r * CELL, CELL, CELL);
        }
      }
    }

    if (this.lethalWalls) {
      ctx.strokeStyle = '#dc2626';
      ctx.lineWidth = 6;
      ctx.strokeRect(3, 3, this.size - 6, this.size - 6);
    }

    // Cartoon Style Apples
    for (const f of this.foods) {
      this.drawCartoonApple(ctx, f.x * CELL, f.y * CELL);
    }

    // Scaly LoTR / GoT Dragon-Serpent
    for (let i = this.snake.length - 1; i >= 0; i--) {
      const seg = this.snake[i];
      if (i === 0) {
        this.drawDragonHead(ctx, seg.x * CELL, seg.y * CELL);
      } else {
        this.drawDragonScaleSegment(ctx, seg.x * CELL, seg.y * CELL, i);
      }
    }
  }

  private drawCartoonApple(ctx: CanvasRenderingContext2D, x: number, y: number): void {
    const cx = x + CELL / 2;
    const cy = y + CELL / 2 + 2;
    const r = CELL * 0.36;

    ctx.save();
    // Soft shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.beginPath();
    ctx.ellipse(cx, cy + r * 0.9, r * 0.85, r * 0.25, 0, 0, Math.PI * 2);
    ctx.fill();

    // Stem
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx, cy - r * 0.72);
    ctx.quadraticCurveTo(cx + 2, cy - r * 1.25, cx + 5, cy - r * 1.3);
    ctx.stroke();

    // Green leaf
    ctx.fillStyle = '#22c55e';
    ctx.strokeStyle = '#14532d';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(cx + 7, cy - r * 1.05, 6, 3.2, -0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Plump cartoon apple body (twin-lobed top)
    const grad = ctx.createRadialGradient(cx - 4, cy - 5, 2, cx, cy, r * 1.15);
    grad.addColorStop(0, '#ff8a8a');
    grad.addColorStop(0.45, '#ef4444');
    grad.addColorStop(1, '#991b1b');
    ctx.fillStyle = grad;
    ctx.strokeStyle = '#450a0a';
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.moveTo(cx, cy - r * 0.65);
    ctx.bezierCurveTo(cx + r * 0.85, cy - r * 1.15, cx + r * 1.2, cy - r * 0.1, cx + r * 0.7, cy + r * 0.78);
    ctx.bezierCurveTo(cx + r * 0.35, cy + r * 1.05, cx + r * 0.1, cy + r * 0.85, cx, cy + r * 0.82);
    ctx.bezierCurveTo(cx - r * 0.1, cy + r * 0.85, cx - r * 0.35, cy + r * 1.05, cx - r * 0.7, cy + r * 0.78);
    ctx.bezierCurveTo(cx - r * 1.2, cy - r * 0.1, cx - r * 0.85, cy - r * 1.15, cx, cy - r * 0.65);
    ctx.fill();
    ctx.stroke();

    // Glossy cartoon shine
    ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
    ctx.beginPath();
    ctx.ellipse(cx - r * 0.42, cy - r * 0.25, 3, 5.5, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  private drawDragonScaleSegment(ctx: CanvasRenderingContext2D, x: number, y: number, idx: number): void {
    const t = this.snake.length > 1 ? idx / (this.snake.length - 1) : 0;
    const baseColor = t < 0.4 ? '#3f1d2b' : t < 0.75 ? '#581c2c' : '#292524';
    const rimColor = t < 0.4 ? '#b91c1c' : t < 0.75 ? '#991b1b' : '#78350f';

    ctx.save();
    ctx.fillStyle = baseColor;
    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(x + 1.5, y + 1.5, CELL - 3, CELL - 3, 7);
    ctx.fill();
    ctx.stroke();

    // Overlapping armored dragon scales (3x3 diamond lattice)
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 3; col++) {
        const sx = x + 6 + col * 10 + (row % 2 === 1 ? 3 : 0);
        const sy = y + 6 + row * 10;
        if (sx > x + CELL - 7) continue;
        ctx.fillStyle = rimColor;
        ctx.beginPath();
        ctx.moveTo(sx, sy - 4);
        ctx.lineTo(sx + 4.5, sy);
        ctx.lineTo(sx, sy + 4.5);
        ctx.lineTo(sx - 4.5, sy);
        ctx.closePath();
        ctx.fill();

        // Metallic specular ridge on each scale
        ctx.fillStyle = 'rgba(251, 191, 36, 0.32)';
        ctx.beginPath();
        ctx.moveTo(sx, sy - 3);
        ctx.lineTo(sx + 2.5, sy - 0.5);
        ctx.lineTo(sx, sy);
        ctx.closePath();
        ctx.fill();
      }
    }

    // Dark obsidian dorsal spine ridge
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(x + CELL / 2 - 2, y + 4, 4, CELL - 8);
    ctx.restore();
  }

  private drawDragonHead(ctx: CanvasRenderingContext2D, x: number, y: number): void {
    const cx = x + CELL / 2;
    const cy = y + CELL / 2;
    const angle =
      this.dir === 'right' ? 0 : this.dir === 'down' ? Math.PI / 2 : this.dir === 'left' ? Math.PI : -Math.PI / 2;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);

    // Forked tongue flick
    if (this.tongueTick % 4 < 2) {
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(CELL * 0.42, 0);
      ctx.lineTo(CELL * 0.62, 0);
      ctx.lineTo(CELL * 0.72, -3.5);
      ctx.moveTo(CELL * 0.62, 0);
      ctx.lineTo(CELL * 0.72, 3.5);
      ctx.stroke();
    }

    // Swept obsidian/gold dragon horns
    ctx.fillStyle = '#d97706';
    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-6, -11);
    ctx.lineTo(-18, -17);
    ctx.lineTo(-11, -6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-6, 11);
    ctx.lineTo(-18, 17);
    ctx.lineTo(-11, 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Armored dragon skull
    const skullGrad = ctx.createLinearGradient(-14, 0, 16, 0);
    skullGrad.addColorStop(0, '#450a0a');
    skullGrad.addColorStop(0.6, '#991b1b');
    skullGrad.addColorStop(1, '#dc2626');
    ctx.fillStyle = skullGrad;
    ctx.beginPath();
    ctx.moveTo(-14, -13);
    ctx.lineTo(6, -11);
    ctx.lineTo(17, -5);
    ctx.lineTo(17, 5);
    ctx.lineTo(6, 11);
    ctx.lineTo(-14, 13);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glowing molten-gold slit eyes
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.ellipse(4, -7, 3.6, 2.2, 0.25, 0, Math.PI * 2);
    ctx.ellipse(4, 7, 3.6, 2.2, -0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#000000';
    ctx.fillRect(4.2, -8.5, 1.4, 3);
    ctx.fillRect(4.2, 5.5, 1.4, 3);

    ctx.restore();
  }

  private stopTimer(): void {
    if (this.timerId !== null) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
  }
}
