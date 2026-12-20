import { Component, HostListener } from '@angular/core';
import { GameInstructionsComponent } from '../../../../../../misc/game-instructions/game-instructions.component';
import { MuteButtonComponent } from '../../../../../../misc/mute-button/mute-button.component';
import { SoundEffectsService } from '../../../../../../services/sound-effects.service';
import { UserDataService } from '../../../../../../services/user-data.service';
import { AchievementsService } from '../../../../../../services/achievements.service';

@Component({
  selector: 'app-sudoku',
  standalone: true,
  imports: [GameInstructionsComponent, MuteButtonComponent],
  templateUrl: './sudoku.component.html',
  styleUrl: './sudoku.component.scss'
})
export class SudokuComponent {
  showInstructions = true;
  difficulty: 'easy' | 'hard' = 'easy';
  showCandidates = false;
  board: number[][] = [];
  fixed: boolean[][] = [];
  solution: number[][] = [];
  selected: [number, number] | null = null;
  keypadOpen = false;
  won = false;
  gamesPlayed = 0;
  easyWins = 0;
  hardWins = 0;
  private gameCounted = false;

  readonly digits = [1, 2, 3, 4, 5, 6, 7, 8, 9];

  constructor(
    private userData: UserDataService,
    private sfx: SoundEffectsService,
    private achievements: AchievementsService
  ) {
    this.showInstructions = !this.userData.shouldSkipInstructions('sudoku');
    this.gamesPlayed = this.userData.getStat('sudokuPlayed');
    this.easyWins = this.userData.getStat('sudokuEasyWins');
    this.hardWins = this.userData.getStat('sudokuHardWins');
    this.newGame('easy');
  }

  newGame(diff: 'easy' | 'hard' = this.difficulty): void {
    this.difficulty = diff;
    this.won = false;
    this.selected = null;
    this.gameCounted = false;

    const full = Array.from({ length: 9 }, () => Array(9).fill(0));
    this.fillBoard(full);
    this.solution = full.map((r) => [...r]);

    const puzzle = full.map((r) => [...r]);
    const removals = diff === 'easy' ? 36 : 52;
    const positions = Array.from({ length: 81 }, (_, i) => i).sort(() => Math.random() - 0.5);
    for (let i = 0; i < removals; i++) {
      const pos = positions[i];
      puzzle[Math.floor(pos / 9)][pos % 9] = 0;
    }

    this.board = puzzle;
    this.fixed = puzzle.map((row) => row.map((v) => v !== 0));
  }

  private fillBoard(grid: number[][]): boolean {
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        if (grid[r][c] === 0) {
          const nums = [...this.digits].sort(() => Math.random() - 0.5);
          for (const n of nums) {
            if (this.isValid(grid, r, c, n)) {
              grid[r][c] = n;
              if (this.fillBoard(grid)) return true;
              grid[r][c] = 0;
            }
          }
          return false;
        }
      }
    }
    return true;
  }

  private isValid(grid: number[][], r: number, c: number, n: number): boolean {
    for (let i = 0; i < 9; i++) {
      if (grid[r][i] === n || grid[i][c] === n) return false;
    }
    const br = Math.floor(r / 3) * 3;
    const bc = Math.floor(c / 3) * 3;
    for (let dr = 0; dr < 3; dr++) {
      for (let dc = 0; dc < 3; dc++) {
        if (grid[br + dr][bc + dc] === n) return false;
      }
    }
    return true;
  }

  selectCell(r: number, c: number): void {
    this.selected = [r, c];
    if (!this.fixed[r][c] && !this.won) {
      this.keypadOpen = true;
    } else {
      this.keypadOpen = false;
    }
  }

  closeKeypad(): void {
    this.keypadOpen = false;
  }

  isDigitAllowedForSelected(n: number): boolean {
    if (!this.selected) return false;
    const [r, c] = this.selected;
    if (this.fixed[r][c]) return false;
    for (let i = 0; i < 9; i++) {
      if (i !== c && this.board[r][i] === n) return false;
      if (i !== r && this.board[i][c] === n) return false;
    }
    const br = Math.floor(r / 3) * 3;
    const bc = Math.floor(c / 3) * 3;
    for (let dr = 0; dr < 3; dr++) {
      for (let dc = 0; dc < 3; dc++) {
        const rr = br + dr;
        const cc = bc + dc;
        if ((rr !== r || cc !== c) && this.board[rr][cc] === n) return false;
      }
    }
    return true;
  }

  @HostListener('window:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent): void {
    if (!this.selected || this.won) return;
    if (event.key >= '1' && event.key <= '9') {
      this.placeNumber(Number(event.key));
    } else if (event.key === 'Backspace' || event.key === 'Delete' || event.key === '0') {
      this.placeNumber(0);
    }
  }

  placeNumber(n: number): void {
    if (!this.selected || this.won) return;
    const [r, c] = this.selected;
    if (this.fixed[r][c]) return;
    if (!this.gameCounted && n !== 0) {
      this.gameCounted = true;
      this.gamesPlayed = this.userData.incrementStat('sudokuPlayed');
    }
    this.board[r][c] = n;
    this.keypadOpen = false;
    this.sfx.playMove();
    this.checkWin();
  }

  hasConflict(r: number, c: number): boolean {
    const val = this.board[r][c];
    if (val === 0) return false;
    for (let i = 0; i < 9; i++) {
      if (i !== c && this.board[r][i] === val) return true;
      if (i !== r && this.board[i][c] === val) return true;
    }
    const br = Math.floor(r / 3) * 3;
    const bc = Math.floor(c / 3) * 3;
    for (let dr = 0; dr < 3; dr++) {
      for (let dc = 0; dc < 3; dc++) {
        const rr = br + dr;
        const cc = bc + dc;
        if ((rr !== r || cc !== c) && this.board[rr][cc] === val) return true;
      }
    }
    return false;
  }

  getCandidates(r: number, c: number): number[] {
    if (this.board[r][c] !== 0) return [];
    return this.digits.filter((n) => this.isValid(this.board, r, c, n));
  }

  private checkWin(): void {
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        if (this.board[r][c] === 0 || this.hasConflict(r, c)) return;
      }
    }
    this.won = true;
    if (this.difficulty === 'easy') {
      this.easyWins = this.userData.incrementStat('sudokuEasyWins');
    } else {
      this.hardWins = this.userData.incrementStat('sudokuHardWins');
      this.achievements.trackEvent('wiz');
    }
    this.sfx.playWin();
  }
}
