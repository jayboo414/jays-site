import { AfterViewInit, Component, ElementRef, HostListener, OnDestroy, ViewChild } from '@angular/core';
import { UserDataService } from '../../../../../../services/user-data.service';
import { MuteButtonComponent } from '../../../../../../misc/mute-button/mute-button.component';
import { SoundEffectsService } from '../../../../../../services/sound-effects.service';
import { GameInstructionsComponent } from '../../../../../../misc/game-instructions/game-instructions.component';

type Dir = 'up' | 'down' | 'left' | 'right';

const GRID = 20;
const CELL = 38;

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

  private ctx!: CanvasRenderingContext2D;
  private snake: { x: number; y: number }[] = [];
  private dir: Dir = 'right';
  private nextDir: Dir = 'right';
  private food = { x: 15, y: 10 };
  private timerId: ReturnType<typeof setInterval> | null = null;

  constructor(
    private userData: UserDataService,
    private sfx: SoundEffectsService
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
    this.spawnFood();
    this.draw();
    this.timerId = setInterval(() => this.tick(), 110);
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
    this.dir = this.nextDir;

    const head = { ...this.snake[0] };
    if (this.dir === 'up') head.y--;
    else if (this.dir === 'down') head.y++;
    else if (this.dir === 'left') head.x--;
    else head.x++;

    if (head.x < 0) head.x = GRID - 1;
    else if (head.x >= GRID) head.x = 0;
    if (head.y < 0) head.y = GRID - 1;
    else if (head.y >= GRID) head.y = 0;

    if (this.snake.some((seg) => seg.x === head.x && seg.y === head.y)) {
      this.gameOver = true;
      this.sfx.playGameOver();
      this.stopTimer();
      this.totalGames = this.userData.incrementStat('snakeTotal');
      this.draw();
      return;
    }

    this.snake.unshift(head);

    if (head.x === this.food.x && head.y === this.food.y) {
      this.sfx.playCrunch();
      this.score += 10;
      if (this.score > this.bestScore) {
        this.bestScore = this.score;
        this.userData.setHighScore('snake', this.bestScore);
      }
      this.spawnFood();
    } else {
      this.snake.pop();
    }

    this.draw();
  }

  private spawnFood(): void {
    let fx = 0;
    let fy = 0;
    do {
      fx = Math.floor(Math.random() * GRID);
      fy = Math.floor(Math.random() * GRID);
    } while (this.snake.some((seg) => seg.x === fx && seg.y === fy));
    this.food = { x: fx, y: fy };
  }

  private draw(): void {
    const ctx = this.ctx;
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, this.size, this.size);

    ctx.fillStyle = '#ff3b30';
    ctx.fillRect(this.food.x * CELL + 2, this.food.y * CELL + 2, CELL - 4, CELL - 4);

    const gradColors = ['#871fc3', '#8e1c98', '#ae2206'];
    this.snake.forEach((seg, i) => {
      const t = this.snake.length > 1 ? i / (this.snake.length - 1) : 0;
      ctx.fillStyle = t < 0.5 ? gradColors[0] : t < 0.8 ? gradColors[1] : gradColors[2];
      ctx.fillRect(seg.x * CELL + 1, seg.y * CELL + 1, CELL - 2, CELL - 2);
    });
  }

  private stopTimer(): void {
    if (this.timerId !== null) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
  }
}
