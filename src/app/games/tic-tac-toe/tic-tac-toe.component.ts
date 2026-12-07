import { Component } from '@angular/core';

type Cell = 'X' | 'O' | null;
type GameMode = 'pvc' | 'pvp';

@Component({
  selector: 'app-tic-tac-toe',
  standalone: true,
  imports: [],
  templateUrl: './tic-tac-toe.component.html',
  styleUrl: './tic-tac-toe.component.scss'
})
export class TicTacToeComponent {
  mode: GameMode = 'pvc';
  board: Cell[] = Array(9).fill(null);
  currentPlayer: 'X' | 'O' = 'X';
  winner: 'X' | 'O' | 'Draw' | null = null;
  private computerThinking = false;

  private readonly winLines = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6]
  ];

  setMode(mode: GameMode): void {
    this.mode = mode;
    this.resetGame();
  }

  makeMove(index: number): void {
    if (this.board[index] || this.winner || this.computerThinking) {
      return;
    }

    this.board[index] = this.currentPlayer;
    this.winner = this.checkWinner();

    if (this.winner) {
      return;
    }

    this.currentPlayer = this.currentPlayer === 'X' ? 'O' : 'X';

    if (this.mode === 'pvc' && this.currentPlayer === 'O') {
      this.computerThinking = true;
      setTimeout(() => {
        this.makeComputerMove();
        this.computerThinking = false;
      }, 250);
    }
  }

  resetGame(): void {
    this.board = Array(9).fill(null);
    this.currentPlayer = 'X';
    this.winner = null;
    this.computerThinking = false;
  }

  private makeComputerMove(): void {
    if (this.winner) {
      return;
    }

    const move =
      this.findWinningMove('O') ??
      this.findWinningMove('X') ??
      (this.board[4] === null ? 4 : null) ??
      this.pickRandomAvailable();

    if (move !== null) {
      this.board[move] = 'O';
      this.winner = this.checkWinner();
      if (!this.winner) {
        this.currentPlayer = 'X';
      }
    }
  }

  private findWinningMove(player: 'X' | 'O'): number | null {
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

  private checkWinner(): 'X' | 'O' | 'Draw' | null {
    for (const [a, b, c] of this.winLines) {
      if (this.board[a] && this.board[a] === this.board[b] && this.board[a] === this.board[c]) {
        return this.board[a];
      }
    }
    return this.board.every((cell) => cell !== null) ? 'Draw' : null;
  }
}
