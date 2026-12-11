import { Component } from '@angular/core';
import { MuteButtonComponent } from '../../../../../../misc/mute-button/mute-button.component';
import { SoundEffectsService } from '../../../../../../services/sound-effects.service';
import { UserDataService } from '../../../../../../services/user-data.service';
import { GameInstructionsComponent } from '../../../../../../misc/game-instructions/game-instructions.component';

type Player = 1 | 2;
type Cell = Player | null;
type GameMode = 'pvc' | 'pvp';

@Component({
  selector: 'app-tic-tac-toe',
  standalone: true,
  imports: [GameInstructionsComponent, MuteButtonComponent],
  templateUrl: './tic-tac-toe.component.html',
  styleUrl: './tic-tac-toe.component.scss'
})
export class TicTacToeComponent {
  mode: GameMode = 'pvc';
  board: Cell[] = Array(9).fill(null);
  currentPlayer: Player = 1;
  winner: Player | 'Draw' | null = null;
  player1Symbol = 'X';
  player2Symbol = 'O';
  player1Color = '#000000';
  player2Color = '#000000';
  wins = 0;
  draws = 0;
  losses = 0;
  showInstructions = true;
  private computerThinking = false;

  private readonly winLines = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6]
  ];

  constructor(
    private userData: UserDataService,
    private sfx: SoundEffectsService
  ) {
    this.showInstructions = !this.userData.shouldSkipInstructions('ticTacToe');
    this.wins = this.userData.getStat('tttWins');
    this.draws = this.userData.getStat('tttDraws');
    this.losses = this.userData.getStat('tttLosses');
    this.randomizeTeams();
  }

  get totalGames(): number {
    return this.wins + this.draws + this.losses;
  }

  pct(count: number): string {
    return this.totalGames === 0 ? '0%' : `${Math.round((count / this.totalGames) * 100)}%`;
  }

  setMode(mode: GameMode): void {
    this.mode = mode;
    this.resetGame();
  }

  makeMove(index: number): void {
    if (this.board[index] || this.winner || this.computerThinking) {
      return;
    }

    this.board[index] = this.currentPlayer;
    this.sfx.playCrunch();
    this.winner = this.checkWinner();

    if (this.winner) {
      this.recordPvcResult();
      return;
    }

    this.currentPlayer = this.currentPlayer === 1 ? 2 : 1;

    if (this.mode === 'pvc' && this.currentPlayer === 2) {
      this.computerThinking = true;
      setTimeout(() => {
        this.makeComputerMove();
        this.computerThinking = false;
      }, 250);
    }
  }

  resetGame(): void {
    this.board = Array(9).fill(null);
    this.currentPlayer = 1;
    this.winner = null;
    this.computerThinking = false;
    this.randomizeTeams();
  }

  private randomizeTeams(): void {
    const code1 = 33 + Math.floor(Math.random() * 94);
    let code2 = 33 + Math.floor(Math.random() * 94);
    while (code2 === code1) {
      code2 = 33 + Math.floor(Math.random() * 94);
    }
    this.player1Symbol = String.fromCharCode(code1);
    this.player2Symbol = String.fromCharCode(code2);
    this.player1Color = `hsl(${Math.floor(Math.random() * 360)}, 80%, 40%)`;
    this.player2Color = `hsl(${Math.floor(Math.random() * 360)}, 80%, 40%)`;
  }

  private makeComputerMove(): void {
    if (this.winner) {
      return;
    }

    const move =
      this.findWinningMove(2) ??
      this.findWinningMove(1) ??
      (this.board[4] === null ? 4 : null) ??
      this.pickRandomAvailable();

    if (move !== null) {
      this.board[move] = 2;
      this.winner = this.checkWinner();
      if (this.winner) {
        this.recordPvcResult();
      } else {
        this.currentPlayer = 1;
      }
    }
  }

  private recordPvcResult(): void {
    if (!this.winner) {
      return;
    }
    if (this.mode === 'pvp') {
      if (this.winner === 1 || this.winner === 2) {
        this.sfx.playWin();
      }
      return;
    }
    if (this.winner === 1) {
      this.sfx.playWin();
      this.wins = this.userData.incrementStat('tttWins');
    } else if (this.winner === 2) {
      this.sfx.playGameOver();
      this.losses = this.userData.incrementStat('tttLosses');
    } else {
      this.draws = this.userData.incrementStat('tttDraws');
    }
  }

  private findWinningMove(player: Player): number | null {
    for (const [a, b, c] of this.winLines) {
      const cells = [this.board[a], this.board[b], this.board[c]];
      if (cells.filter((cell) => cell === player).length === 2 && cells.includes(null)) {
        return [a, b, c][cells.indexOf(null)];
      }
    }
    return null;
  }

  private pickRandomAvailable(): number | null {
    const available = this.board
      .map((cell, idx) => (cell === null ? idx : -1))
      .filter((idx) => idx !== -1);
    if (available.length === 0) {
      return null;
    }
    return available[Math.floor(Math.random() * available.length)];
  }

  private checkWinner(): Player | 'Draw' | null {
    for (const [a, b, c] of this.winLines) {
      if (this.board[a] && this.board[a] === this.board[b] && this.board[a] === this.board[c]) {
        return this.board[a];
      }
    }
    return this.board.every((cell) => cell !== null) ? 'Draw' : null;
  }
}
