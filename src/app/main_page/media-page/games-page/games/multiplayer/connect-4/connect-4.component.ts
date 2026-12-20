import { Component } from '@angular/core';
import { GameInstructionsComponent } from '../../../../../../misc/game-instructions/game-instructions.component';
import { MuteButtonComponent } from '../../../../../../misc/mute-button/mute-button.component';
import { SoundEffectsService } from '../../../../../../services/sound-effects.service';
import { UserDataService } from '../../../../../../services/user-data.service';
import { AchievementsService } from '../../../../../../services/achievements.service';

@Component({
  selector: 'app-connect-4',
  standalone: true,
  imports: [GameInstructionsComponent, MuteButtonComponent],
  templateUrl: './connect-4.component.html',
  styleUrl: './connect-4.component.scss'
})
export class Connect4Component {
  readonly rows = 6;
  readonly cols = 7;

  showInstructions = true;
  mode: 'pvc' | 'pvp' = 'pvc';
  board: (0 | 1 | 2)[][] = [];
  currentPlayer: 1 | 2 = 1;
  winner: 0 | 1 | 2 | 'draw' = 0;
  computerThinking = false;
  p1Color = '#ef4444';
  p2Color = '#facc15';
  wins = 0;
  losses = 0;
  draws = 0;

  constructor(
    private userData: UserDataService,
    private sfx: SoundEffectsService,
    private achievements: AchievementsService
  ) {
    this.showInstructions = !this.userData.shouldSkipInstructions('connect4');
    this.wins = this.userData.getStat('c4Wins');
    this.losses = this.userData.getStat('c4Losses');
    this.draws = this.userData.getStat('c4Draws');
    this.resetGame();
  }

  setMode(mode: 'pvc' | 'pvp'): void {
    this.mode = mode;
    this.resetGame();
  }

  resetGame(): void {
    this.board = Array.from({ length: this.rows }, () => Array(this.cols).fill(0));
    this.currentPlayer = 1;
    this.winner = 0;
    this.computerThinking = false;

    const h1 = Math.floor(Math.random() * 360);
    const h2 = (h1 + 120 + Math.floor(Math.random() * 120)) % 360;
    this.p1Color = `hsl(${h1}, 85%, 55%)`;
    this.p2Color = `hsl(${h2}, 85%, 55%)`;
  }

  dropToken(col: number): void {
    if (this.winner || this.computerThinking) return;
    const row = this.getAvailableRow(col);
    if (row === -1) return;

    this.board[row][col] = this.currentPlayer;
    this.sfx.playMove();

    if (this.checkWin(this.currentPlayer)) {
      this.winner = this.currentPlayer;
      if (this.mode === 'pvc') {
        if (this.winner === 1) {
          this.wins = this.userData.incrementStat('c4Wins');
          this.sfx.playWin();
        } else {
          this.losses = this.userData.incrementStat('c4Losses');
          this.sfx.playGameOver();
        }
      } else {
        this.sfx.playWin();
      }
      return;
    }

    if (this.board[0].every((cell) => cell !== 0)) {
      this.winner = 'draw';
      if (this.mode === 'pvc') {
        this.draws = this.userData.incrementStat('c4Draws');
      }
      return;
    }

    this.currentPlayer = this.currentPlayer === 1 ? 2 : 1;

    if (this.mode === 'pvc' && this.currentPlayer === 2) {
      this.computerThinking = true;
      setTimeout(() => this.computerMove(), 350);
    }
  }

  private computerMove(): void {
    this.computerThinking = false;
    if (this.winner) return;

    const col = this.pickBestColumn();
    if (col !== -1) {
      this.dropToken(col);
    }
  }

  private pickBestColumn(): number {
    const valid = Array.from({ length: this.cols }, (_, c) => c).filter(
      (c) => this.getAvailableRow(c) !== -1
    );
    if (valid.length === 0) return -1;

    // 1. Win if possible
    for (const c of valid) {
      const r = this.getAvailableRow(c);
      this.board[r][c] = 2;
      const wins = this.checkWin(2);
      this.board[r][c] = 0;
      if (wins) return c;
    }

    // 2. Block player 1
    for (const c of valid) {
      const r = this.getAvailableRow(c);
      this.board[r][c] = 1;
      const blocks = this.checkWin(1);
      this.board[r][c] = 0;
      if (blocks) return c;
    }

    // 3. Prefer center
    const centerOrder = [3, 2, 4, 1, 5, 0, 6];
    for (const c of centerOrder) {
      if (valid.includes(c)) return c;
    }
    return valid[0];
  }

  private getAvailableRow(col: number): number {
    for (let r = this.rows - 1; r >= 0; r--) {
      if (this.board[r][col] === 0) return r;
    }
    return -1;
  }

  private checkWin(player: 1 | 2): boolean {
    const dirs = [
      [0, 1],
      [1, 0],
      [1, 1],
      [1, -1]
    ];
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        if (this.board[r][c] !== player) continue;
        for (const [dr, dc] of dirs) {
          let count = 1;
          for (let k = 1; k < 4; k++) {
            const nr = r + dr * k;
            const nc = c + dc * k;
            if (nr >= 0 && nr < this.rows && nc >= 0 && nc < this.cols && this.board[nr][nc] === player) {
              count++;
            } else {
              break;
            }
          }
          if (count === 4) {
            const nr5 = r + dr * 4;
            const nc5 = c + dc * 4;
            if (nr5 >= 0 && nr5 < this.rows && nc5 >= 0 && nc5 < this.cols && this.board[nr5][nc5] === player) {
              this.achievements.trackEvent('high_five');
            }
            return true;
          }
        }
      }
    }
    return false;
  }

  get statusText(): string {
    if (this.winner === 'draw') return "It's a Draw!";
    if (this.winner === 1) return 'Player 1 Wins!';
    if (this.winner === 2) return this.mode === 'pvc' ? 'Computer Wins!' : 'Player 2 Wins!';
    if (this.mode === 'pvc' && this.currentPlayer === 2) return 'Computer Thinking...';
    return `Player ${this.currentPlayer}'s Turn`;
  }
}
