import { AfterViewInit, Component, ElementRef, HostListener, OnDestroy, ViewChild } from '@angular/core';
import { UserDataService } from '../../../../../../services/user-data.service';
import { AchievementsService } from '../../../../../../services/achievements.service';
import { MuteButtonComponent } from '../../../../../../misc/mute-button/mute-button.component';
import { TranslatePipe } from '@ngx-translate/core';
import { SoundEffectsService } from '../../../../../../services/sound-effects.service';
import { GameInstructionsComponent } from '../../../../../../misc/game-instructions/game-instructions.component';

const COLS = 10;
const ROWS = 20;
const BLOCK = 40;

const SHAPES: number[][][] = [
  [[1, 1]],                               // 1. ##
  [[1, 1, 1]],                            // 2. ###
  [[1, 1], [1, 0]],                       // 3. ## / #
  [[1, 1], [1, 1]],                       // 4. ## / ##
  [[1, 1, 1], [1, 0, 1]]                  // 5. ### / # #
];

const COLORS = ['#78e03c', '#00ffff', '#ff00ff', '#ffe600', '#ff3b30', '#3b82f6', '#ffffff'];

@Component({
  selector: 'app-block-drop',
  standalone: true,
  imports: [GameInstructionsComponent, MuteButtonComponent, TranslatePipe],
  templateUrl: './block-drop.component.html',
  styleUrl: './block-drop.component.scss'
})
export class BlockDropComponent implements AfterViewInit, OnDestroy {
  @ViewChild('gameCanvas') canvasRef!: ElementRef<HTMLCanvasElement>;

  readonly width = COLS * BLOCK;
  readonly height = ROWS * BLOCK;

  score = 0;
  bestScore = 0;
  totalGames = 0;
  gameOver = false;
  started = false;
  showInstructions = true;

  private ctx!: CanvasRenderingContext2D;
  private board: (string | null)[][] = [];
  private piece: number[][] = [];
  private pieceColor = '';
  private pieceX = 0;
  private pieceY = 0;
  private timerId: ReturnType<typeof setInterval> | null = null;

  constructor(
    private userData: UserDataService,
    private sfx: SoundEffectsService,
    private achievements: AchievementsService
  ) {
    this.showInstructions = !this.userData.shouldSkipInstructions('blockDrop');
    this.bestScore = this.userData.getHighScore('blockDrop');
    this.totalGames = this.userData.getStat('blockDropTotal');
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
    this.board = Array.from({ length: ROWS }, () => Array(COLS).fill(null));
    this.score = 0;
    this.gameOver = false;
    this.started = false;
    this.spawnPiece();
    this.draw();
  }

  startGame(): void {
    if (this.started || this.gameOver) return;
    this.started = true;
    this.timerId = setInterval(() => this.tick(), 450);
  }

  @HostListener('window:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent): void {
    if (!this.started || this.gameOver) return;

    if (event.key === 'ArrowLeft' || event.key === 'a' || event.key === 'A') {
      event.preventDefault();
      this.move(-1, 0);
    } else if (event.key === 'ArrowRight' || event.key === 'd' || event.key === 'D') {
      event.preventDefault();
      this.move(1, 0);
    } else if (event.key === 'ArrowDown' || event.key === 's' || event.key === 'S') {
      event.preventDefault();
      this.move(0, 1);
    } else if (event.key === 'ArrowUp' || event.key === 'w' || event.key === 'W') {
      event.preventDefault();
      this.rotate();
    } else if (event.key === ' ') {
      event.preventDefault();
      while (this.move(0, 1)) {}
      this.lockPiece();
    }
    this.draw();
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
    if (!this.started || this.gameOver) return;
    const t = e.changedTouches[0];
    if (!t) return;
    const dx = t.clientX - this.touchStartX;
    const dy = t.clientY - this.touchStartY;
    if (Math.hypot(dx, dy) < 18) {
      this.touchAction('rotate');
      return;
    }
    if (Math.abs(dx) > Math.abs(dy)) {
      this.touchAction(dx > 0 ? 'right' : 'left');
    } else if (dy > 0) {
      this.touchAction('drop');
    } else {
      this.touchAction('rotate');
    }
  }

  touchAction(action: 'left' | 'right' | 'rotate' | 'down' | 'drop'): void {
    if (!this.started || this.gameOver) return;
    if (action === 'left') this.move(-1, 0);
    else if (action === 'right') this.move(1, 0);
    else if (action === 'down') this.move(0, 1);
    else if (action === 'rotate') this.rotate();
    else if (action === 'drop') {
      while (this.move(0, 1)) {}
      this.lockPiece();
    }
    this.draw();
  }

  private tick(): void {
    if (this.gameOver) return;
    if (!this.move(0, 1)) {
      this.lockPiece();
    }
    this.draw();
  }

  private spawnPiece(): void {
    const idx = Math.floor(Math.random() * SHAPES.length);
    this.piece = SHAPES[idx].map((row) => [...row]);
    this.pieceColor = COLORS[idx];
    this.pieceX = Math.floor((COLS - this.piece[0].length) / 2);
    this.pieceY = 0;

    if (this.collides(this.pieceX, this.pieceY, this.piece)) {
      this.gameOver = true;
      this.sfx.playGameOver();
      this.stopTimer();
      this.totalGames = this.userData.incrementStat('blockDropTotal');
    }
  }

  private move(dx: number, dy: number): boolean {
    if (!this.collides(this.pieceX + dx, this.pieceY + dy, this.piece)) {
      this.pieceX += dx;
      this.pieceY += dy;
      return true;
    }
    return false;
  }

  private rotate(): void {
    const rotated = this.piece[0].map((_, c) =>
      this.piece.map((row) => row[c]).reverse()
    );
    if (!this.collides(this.pieceX, this.pieceY, rotated)) {
      this.piece = rotated;
    }
  }

  private collides(nx: number, ny: number, shape: number[][]): boolean {
    for (let r = 0; r < shape.length; r++) {
      for (let c = 0; c < shape[r].length; c++) {
        if (!shape[r][c]) continue;
        const x = nx + c;
        const y = ny + r;
        if (x < 0 || x >= COLS || y >= ROWS) return true;
        if (y >= 0 && this.board[y][x] !== null) return true;
      }
    }
    return false;
  }

  private lockPiece(): void {
    for (let r = 0; r < this.piece.length; r++) {
      for (let c = 0; c < this.piece[r].length; c++) {
        if (this.piece[r][c] && this.pieceY + r >= 0) {
          this.board[this.pieceY + r][this.pieceX + c] = this.pieceColor;
        }
      }
    }
    this.clearLines();
    this.spawnPiece();
  }

  private clearLines(): void {
    let cleared = 0;
    for (let r = ROWS - 1; r >= 0; r--) {
      if (this.board[r].every((cell) => cell !== null)) {
        this.board.splice(r, 1);
        this.board.unshift(Array(COLS).fill(null));
        cleared++;
        r++;
      }
    }
    if (cleared > 0) {
      this.sfx.playDigitalCheck();
      const points = [0, 100, 300, 500, 800][cleared] ?? 800;
      this.score += points;
      if (this.score >= 50000) this.achievements.trackEvent('clear');
      if (this.score > this.bestScore) {
        this.bestScore = this.score;
        this.userData.setHighScore('blockDrop', this.bestScore);
      }
    }
  }

  private draw(): void {
    const ctx = this.ctx;
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, this.width, this.height);

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        if (this.board[r][c]) {
          ctx.fillStyle = this.board[r][c]!;
          ctx.fillRect(c * BLOCK + 1, r * BLOCK + 1, BLOCK - 2, BLOCK - 2);
        }
      }
    }

    if (!this.gameOver) {
      ctx.fillStyle = this.pieceColor;
      for (let r = 0; r < this.piece.length; r++) {
        for (let c = 0; c < this.piece[r].length; c++) {
          if (this.piece[r][c]) {
            ctx.fillRect((this.pieceX + c) * BLOCK + 1, (this.pieceY + r) * BLOCK + 1, BLOCK - 2, BLOCK - 2);
          }
        }
      }
    }
  }

  private stopTimer(): void {
    if (this.timerId !== null) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
  }
}
