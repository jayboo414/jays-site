import { AfterViewInit, Component, ElementRef, HostListener, OnDestroy, ViewChild } from '@angular/core';
import { UserDataService } from '../../../../services/user-data.service';
import { MuteButtonComponent } from '../../../../misc/mute-button/mute-button.component';
import { SoundEffectsService } from '../../../../services/sound-effects.service';
import { GameInstructionsComponent } from '../../../../misc/game-instructions/game-instructions.component';

const COLS = 10;
const ROWS = 20;
const BLOCK = 40;

const SHAPES: number[][][] = [
  [[1, 1, 1, 1]],                         // I
  [[1, 1], [1, 1]],                       // O
  [[0, 1, 0], [1, 1, 1]],                 // T
  [[0, 1, 1], [1, 1, 0]],                 // S
  [[1, 1, 0], [0, 1, 1]],                 // Z
  [[1, 0, 0], [1, 1, 1]],                 // J
  [[0, 0, 1], [1, 1, 1]]                  // L
];

const COLORS = ['#78e03c', '#00ffff', '#ff00ff', '#ffe600', '#ff3b30', '#3b82f6', '#ffffff'];

@Component({
  selector: 'app-tetris',
  standalone: true,
  imports: [GameInstructionsComponent, MuteButtonComponent],
  templateUrl: './tetris.component.html',
  styleUrl: './tetris.component.scss'
})
export class TetrisComponent implements AfterViewInit, OnDestroy {
  @ViewChild('gameCanvas') canvasRef!: ElementRef<HTMLCanvasElement>;

  readonly width = COLS * BLOCK;
  readonly height = ROWS * BLOCK;

  score = 0;
  bestScore = 0;
  totalGames = 0;
  gameOver = false;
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
    private sfx: SoundEffectsService
  ) {
    this.showInstructions = !this.userData.shouldSkipInstructions('tetris');
    this.bestScore = this.userData.getHighScore('tetris');
    this.totalGames = this.userData.getStat('tetrisTotal');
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
    this.spawnPiece();
    this.draw();
    this.timerId = setInterval(() => this.tick(), 450);
  }

  @HostListener('window:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent): void {
    if (this.gameOver) return;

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
      this.totalGames = this.userData.incrementStat('tetrisTotal');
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
      if (this.score > this.bestScore) {
        this.bestScore = this.score;
        this.userData.setHighScore('tetris', this.bestScore);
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
