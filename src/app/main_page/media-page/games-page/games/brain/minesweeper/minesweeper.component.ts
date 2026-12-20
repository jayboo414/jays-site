import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Component, Inject, OnDestroy, OnInit, PLATFORM_ID } from '@angular/core';
import { GameInstructionsComponent } from '../../../../../../misc/game-instructions/game-instructions.component';
import { MuteButtonComponent } from '../../../../../../misc/mute-button/mute-button.component';
import { SoundEffectsService } from '../../../../../../services/sound-effects.service';
import { UserDataService } from '../../../../../../services/user-data.service';
import { AchievementsService } from '../../../../../../services/achievements.service';

type Difficulty = 'easy' | 'hard';

interface MineCell {
  r: number;
  c: number;
  isMine: boolean;
  revealed: boolean;
  flagged: boolean;
  exploded: boolean;
  adjacent: number;
}

const ROWS = 12;
const COLS = 16;
const EASY_MINES = 20;
const HARD_MINES = 40; // Double bombs
const EASY_WINS_KEY = 'minesweeper_easy_wins';
const HARD_WINS_KEY = 'minesweeper_hard_wins';

@Component({
  selector: 'app-minesweeper',
  standalone: true,
  imports: [CommonModule, GameInstructionsComponent, MuteButtonComponent],
  templateUrl: './minesweeper.component.html',
  styleUrl: './minesweeper.component.scss',
})
export class MinesweeperComponent implements OnInit, OnDestroy {
  showInstructions = true;
  difficulty: Difficulty = 'easy';
  flagMode = false;
  board: MineCell[][] = [];
  status: 'ready' | 'playing' | 'won' | 'lost' = 'ready';

  elapsedSec = 0;
  gamesPlayed = 0;
  easyWins = 0;
  hardWins = 0;
  losses = 0;

  private minesTotal = EASY_MINES;
  private minesPlaced = false;
  private timerId: ReturnType<typeof setInterval> | null = null;
  private readonly isBrowser: boolean;

  constructor(
    @Inject(PLATFORM_ID) platformId: Object,
    private soundEffects: SoundEffectsService,
    private userData: UserDataService,
    private achievements: AchievementsService
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  ngOnInit(): void {
    this.showInstructions = !this.userData.shouldSkipInstructions('minesweeper');
    this.gamesPlayed = this.userData.getStat('minesweeperPlayed');
    this.easyWins = this.userData.getHighScore(EASY_WINS_KEY);
    this.hardWins = this.userData.getHighScore(HARD_WINS_KEY);
    this.losses = this.userData.getStat('minesweeperLosses');
    this.newGame('easy');
  }

  ngOnDestroy(): void {
    this.stopTimer();
  }

  onInstructionsStart(): void {
    this.showInstructions = false;
  }

  newGame(diff: Difficulty = this.difficulty): void {
    this.stopTimer();
    this.difficulty = diff;
    this.minesTotal = diff === 'hard' ? HARD_MINES : EASY_MINES;
    this.minesPlaced = false;
    this.status = 'ready';
    this.elapsedSec = 0;

    this.board = Array.from({ length: ROWS }, (_, r) =>
      Array.from({ length: COLS }, (_, c) => ({
        r,
        c,
        isMine: false,
        revealed: false,
        flagged: false,
        exploded: false,
        adjacent: 0,
      }))
    );
  }

  get minesRemaining(): number {
    let flags = 0;
    for (const row of this.board) {
      for (const cell of row) {
        if (cell.flagged) flags++;
      }
    }
    return this.minesTotal - flags;
  }

  onLeftClick(cell: MineCell): void {
    if (this.showInstructions || this.status === 'won' || this.status === 'lost') return;
    if (this.flagMode && !cell.revealed) {
      cell.flagged = !cell.flagged;
      this.soundEffects.playClick();
      return;
    }
    if (cell.flagged) return;

    if (!this.minesPlaced) {
      this.placeMines(cell.r, cell.c);
      this.minesPlaced = true;
      this.status = 'playing';
      this.gamesPlayed = this.userData.incrementStat('minesweeperPlayed');
      this.startTimer();
    }

    if (cell.revealed) {
      this.chordReveal(cell);
      return;
    }

    this.revealCell(cell);
    this.checkWin();
  }

  onRightClick(event: MouseEvent, cell: MineCell): void {
    event.preventDefault();
    if (this.showInstructions || this.status === 'won' || this.status === 'lost') return;
    if (cell.revealed) return;

    cell.flagged = !cell.flagged;
    this.soundEffects.playFlip();
  }

  private placeMines(safeR: number, safeC: number): void {
    const candidates: MineCell[] = [];
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        if (Math.abs(r - safeR) <= 1 && Math.abs(c - safeC) <= 1) continue;
        candidates.push(this.board[r][c]);
      }
    }

    for (let i = candidates.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
    }

    for (let i = 0; i < this.minesTotal && i < candidates.length; i++) {
      candidates[i].isMine = true;
    }

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        if (!this.board[r][c].isMine) {
          this.board[r][c].adjacent = this.getNeighbors(r, c).filter((n) => n.isMine).length;
        }
      }
    }
  }

  private getNeighbors(r: number, c: number): MineCell[] {
    const list: MineCell[] = [];
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (dr === 0 && dc === 0) continue;
        const nr = r + dr;
        const nc = c + dc;
        if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS) {
          list.push(this.board[nr][nc]);
        }
      }
    }
    return list;
  }

  private revealCell(startCell: MineCell): void {
    if (startCell.revealed || startCell.flagged) return;

    if (startCell.isMine) {
      startCell.exploded = true;
      startCell.revealed = true;
      this.triggerLoss();
      return;
    }

    const queue: MineCell[] = [startCell];
    while (queue.length > 0) {
      const curr = queue.shift()!;
      if (curr.revealed || curr.flagged) continue;
      curr.revealed = true;

      if (curr.adjacent === 0) {
        for (const n of this.getNeighbors(curr.r, curr.c)) {
          if (!n.revealed && !n.flagged && !n.isMine) {
            queue.push(n);
          }
        }
      }
    }
  }

  private chordReveal(cell: MineCell): void {
    if (cell.adjacent === 0) return;
    const neighbors = this.getNeighbors(cell.r, cell.c);
    const flagCount = neighbors.filter((n) => n.flagged).length;
    if (flagCount !== cell.adjacent) return;

    for (const n of neighbors) {
      if (!n.revealed && !n.flagged) {
        this.revealCell(n);
        if (this.status === 'lost') return;
      }
    }
  }

  private triggerLoss(): void {
    this.status = 'lost';
    this.stopTimer();
    this.losses = this.userData.incrementStat('minesweeperLosses');
    for (const row of this.board) {
      for (const cell of row) {
        if (cell.isMine) cell.revealed = true;
      }
    }
    this.soundEffects.playDeath();
  }

  private checkWin(): void {
    if (this.status !== 'playing') return;
    for (const row of this.board) {
      for (const cell of row) {
        if (!cell.isMine && !cell.revealed) return;
      }
    }

    this.status = 'won';
    this.stopTimer();
    for (const row of this.board) {
      for (const cell of row) {
        if (cell.isMine) cell.flagged = true;
      }
    }

    if (this.difficulty === 'hard') {
      this.hardWins++;
      this.userData.setHighScore(HARD_WINS_KEY, this.hardWins);
      if (this.elapsedSec < 300) this.achievements.trackEvent('site_secured');
    } else {
      this.easyWins++;
      this.userData.setHighScore(EASY_WINS_KEY, this.easyWins);
    }
    this.soundEffects.playWin();
  }

  private startTimer(): void {
    if (!this.isBrowser || this.timerId) return;
    this.timerId = setInterval(() => {
      this.elapsedSec++;
    }, 1000);
  }

  private stopTimer(): void {
    if (this.timerId) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
  }
}
