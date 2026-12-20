import { Component } from '@angular/core';
import { GameInstructionsComponent } from '../../../../../../misc/game-instructions/game-instructions.component';
import { MuteButtonComponent } from '../../../../../../misc/mute-button/mute-button.component';
import { SoundEffectsService } from '../../../../../../services/sound-effects.service';
import { UserDataService } from '../../../../../../services/user-data.service';
import { AchievementsService } from '../../../../../../services/achievements.service';

type Color = 'w' | 'b';
type PieceType = 'K' | 'Q' | 'R' | 'B' | 'N' | 'P';
interface Piece {
  color: Color;
  type: PieceType;
}

const SYMBOLS: Record<Color, Record<PieceType, string>> = {
  w: { K: '♔', Q: '♕', R: '♖', B: '♗', N: '♘', P: '♙' },
  b: { K: '♚', Q: '♛', R: '♜', B: '♝', N: '♞', P: '♟' }
};

@Component({
  selector: 'app-chess',
  standalone: true,
  imports: [GameInstructionsComponent, MuteButtonComponent],
  templateUrl: './chess.component.html',
  styleUrl: './chess.component.scss'
})
export class ChessComponent {
  showInstructions = true;
  board: (Piece | null)[][] = [];
  turn: Color = 'w';
  selected: [number, number] | null = null;
  legalMoves: [number, number][] = [];
  statusText = "White's Turn";
  gameOver = false;
  pendingPromotion: { r: number; c: number; color: Color } | null = null;
  gamesPlayed = 0;
  whiteWins = 0;
  blackWins = 0;
  draws = 0;

  private enPassantTarget: [number, number] | null = null;
  private castlingRights = { wK: true, wQ: true, bK: true, bQ: true };

  constructor(
    private userData: UserDataService,
    private sfx: SoundEffectsService,
    private achievements: AchievementsService
  ) {
    this.showInstructions = !this.userData.shouldSkipInstructions('chess');
    this.gamesPlayed = this.userData.getStat('chessPlayed');
    this.whiteWins = this.userData.getStat('chessWhiteWins');
    this.blackWins = this.userData.getStat('chessBlackWins');
    this.draws = this.userData.getStat('chessDraws');
    this.resetGame();
  }

  resetGame(): void {
    const backRank: PieceType[] = ['R', 'N', 'B', 'Q', 'K', 'B', 'N', 'R'];
    this.board = Array.from({ length: 8 }, (_, r) =>
      Array.from({ length: 8 }, (_, c) => {
        if (r === 0) return { color: 'b', type: backRank[c] };
        if (r === 1) return { color: 'b', type: 'P' };
        if (r === 6) return { color: 'w', type: 'P' };
        if (r === 7) return { color: 'w', type: backRank[c] };
        return null;
      })
    );
    this.turn = 'w';
    this.selected = null;
    this.legalMoves = [];
    this.gameOver = false;
    this.pendingPromotion = null;
    this.enPassantTarget = null;
    this.castlingRights = { wK: true, wQ: true, bK: true, bQ: true };
    this.statusText = "White's Turn";
  }

  symbol(piece: Piece | null): string {
    return piece ? SYMBOLS[piece.color][piece.type] : '';
  }

  isLegalTarget(r: number, c: number): boolean {
    return this.legalMoves.some(([mr, mc]) => mr === r && mc === c);
  }

  onSquareClick(r: number, c: number): void {
    if (this.gameOver || this.pendingPromotion) return;

    if (this.selected && this.isLegalTarget(r, c)) {
      this.makeMove(this.selected[0], this.selected[1], r, c);
      return;
    }

    const piece = this.board[r][c];
    if (piece && piece.color === this.turn) {
      this.selected = [r, c];
      this.legalMoves = this.getLegalMoves(r, c);
    } else {
      this.selected = null;
      this.legalMoves = [];
    }
  }

  private makeMove(r1: number, c1: number, r2: number, c2: number): void {
    const moving = this.board[r1][c1]!;
    let captured = this.board[r2][c2] !== null;

    // En passant capture
    if (
      moving.type === 'P' &&
      this.enPassantTarget &&
      r2 === this.enPassantTarget[0] &&
      c2 === this.enPassantTarget[1] &&
      c1 !== c2 &&
      !captured
    ) {
      this.board[r1][c2] = null;
      captured = true;
      this.achievements.trackEvent('forced');
    }

    // Castling rook move
    if (moving.type === 'K' && Math.abs(c2 - c1) === 2) {
      const rookFromC = c2 === 6 ? 7 : 0;
      const rookToC = c2 === 6 ? 5 : 3;
      this.board[r1][rookToC] = this.board[r1][rookFromC];
      this.board[r1][rookFromC] = null;
    }

    // Update castling rights
    if (moving.type === 'K') {
      if (moving.color === 'w') {
        this.castlingRights.wK = false;
        this.castlingRights.wQ = false;
      } else {
        this.castlingRights.bK = false;
        this.castlingRights.bQ = false;
      }
    } else if (moving.type === 'R') {
      if (r1 === 7 && c1 === 0) this.castlingRights.wQ = false;
      if (r1 === 7 && c1 === 7) this.castlingRights.wK = false;
      if (r1 === 0 && c1 === 0) this.castlingRights.bQ = false;
      if (r1 === 0 && c1 === 7) this.castlingRights.bK = false;
    }
    if (r2 === 0 && c2 === 0) this.castlingRights.bQ = false;
    if (r2 === 0 && c2 === 7) this.castlingRights.bK = false;
    if (r2 === 7 && c2 === 0) this.castlingRights.wQ = false;
    if (r2 === 7 && c2 === 7) this.castlingRights.wK = false;

    this.board[r2][c2] = moving;
    this.board[r1][c1] = null;

    // Set en passant target if pawn moved 2 squares
    this.enPassantTarget =
      moving.type === 'P' && Math.abs(r2 - r1) === 2 ? [(r1 + r2) / 2, c1] : null;

    if (captured) this.sfx.playCrunch();
    else this.sfx.playMove();

    this.selected = null;
    this.legalMoves = [];

    // Pawn promotion
    if (moving.type === 'P' && (r2 === 0 || r2 === 7)) {
      this.pendingPromotion = { r: r2, c: c2, color: moving.color };
      return;
    }

    this.finishTurn();
  }

  promote(type: 'Q' | 'R' | 'B' | 'N'): void {
    if (!this.pendingPromotion) return;
    const { r, c } = this.pendingPromotion;
    if (this.board[r][c]) {
      this.board[r][c]!.type = type;
    }
    this.pendingPromotion = null;
    this.finishTurn();
  }

  private finishTurn(): void {
    this.turn = this.turn === 'w' ? 'b' : 'w';

    const inCheck = this.isInCheck(this.board, this.turn);
    const hasAnyMove = this.hasLegalMoves(this.turn);

    if (!hasAnyMove) {
      this.gameOver = true;
      this.gamesPlayed = this.userData.incrementStat('chessPlayed');
      if (inCheck) {
        const winner = this.turn === 'w' ? 'Black' : 'White';
        if (winner === 'White') {
          this.whiteWins = this.userData.incrementStat('chessWhiteWins');
        } else {
          this.blackWins = this.userData.incrementStat('chessBlackWins');
        }
        this.statusText = `Checkmate — ${winner} Wins!`;
        this.sfx.playWin();
      } else {
        this.draws = this.userData.incrementStat('chessDraws');
        this.statusText = 'Stalemate — Draw!';
      }
    } else {
      const who = this.turn === 'w' ? 'White' : 'Black';
      this.statusText = inCheck ? `${who}'s Turn (Check!)` : `${who}'s Turn`;
    }
  }

  private hasLegalMoves(color: Color): boolean {
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        if (this.board[r][c]?.color === color && this.getLegalMoves(r, c).length > 0) {
          return true;
        }
      }
    }
    return false;
  }

  private getLegalMoves(r: number, c: number): [number, number][] {
    const piece = this.board[r][c];
    if (!piece) return [];
    const pseudo = this.getPseudoMoves(this.board, r, c);
    const legal = pseudo.filter(([nr, nc]) => {
      const copy = this.board.map((row) => row.map((cell) => (cell ? { ...cell } : null)));
      if (
        piece.type === 'P' &&
        this.enPassantTarget &&
        nr === this.enPassantTarget[0] &&
        nc === this.enPassantTarget[1] &&
        c !== nc &&
        !copy[nr][nc]
      ) {
        copy[r][nc] = null;
      }
      copy[nr][nc] = copy[r][c];
      copy[r][c] = null;
      return !this.isInCheck(copy, piece.color);
    });

    // Castling (cannot castle out of check, through check, or into check)
    if (piece.type === 'K' && c === 4 && !this.isInCheck(this.board, piece.color)) {
      const homeR = piece.color === 'w' ? 7 : 0;
      const opp: Color = piece.color === 'w' ? 'b' : 'w';
      if (r === homeR) {
        const canK = piece.color === 'w' ? this.castlingRights.wK : this.castlingRights.bK;
        if (
          canK &&
          !this.board[homeR][5] &&
          !this.board[homeR][6] &&
          this.board[homeR][7]?.type === 'R' &&
          !this.isSquareAttacked(this.board, homeR, 5, opp) &&
          !this.isSquareAttacked(this.board, homeR, 6, opp)
        ) {
          legal.push([homeR, 6]);
        }
        const canQ = piece.color === 'w' ? this.castlingRights.wQ : this.castlingRights.bQ;
        if (
          canQ &&
          !this.board[homeR][1] &&
          !this.board[homeR][2] &&
          !this.board[homeR][3] &&
          this.board[homeR][0]?.type === 'R' &&
          !this.isSquareAttacked(this.board, homeR, 3, opp) &&
          !this.isSquareAttacked(this.board, homeR, 2, opp)
        ) {
          legal.push([homeR, 2]);
        }
      }
    }

    return legal;
  }

  private isSquareAttacked(b: (Piece | null)[][], tr: number, tc: number, byColor: Color): boolean {
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        if (b[r][c]?.color === byColor) {
          const moves = this.getPseudoMoves(b, r, c);
          if (moves.some(([mr, mc]) => mr === tr && mc === tc)) return true;
        }
      }
    }
    return false;
  }

  private isInCheck(b: (Piece | null)[][], color: Color): boolean {
    let kr = -1;
    let kc = -1;
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        if (b[r][c]?.color === color && b[r][c]?.type === 'K') {
          kr = r;
          kc = c;
        }
      }
    }
    if (kr === -1) return false;
    const opp: Color = color === 'w' ? 'b' : 'w';
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        if (b[r][c]?.color === opp) {
          const moves = this.getPseudoMoves(b, r, c);
          if (moves.some(([mr, mc]) => mr === kr && mc === kc)) return true;
        }
      }
    }
    return false;
  }

  private getPseudoMoves(b: (Piece | null)[][], r: number, c: number): [number, number][] {
    const p = b[r][c];
    if (!p) return [];
    const moves: [number, number][] = [];
    const inBounds = (rr: number, cc: number) => rr >= 0 && rr < 8 && cc >= 0 && cc < 8;

    const slide = (dirs: [number, number][]) => {
      for (const [dr, dc] of dirs) {
        let rr = r + dr;
        let cc = c + dc;
        while (inBounds(rr, cc)) {
          const target = b[rr][cc];
          if (!target) {
            moves.push([rr, cc]);
          } else {
            if (target.color !== p.color) moves.push([rr, cc]);
            break;
          }
          rr += dr;
          cc += dc;
        }
      }
    };

    if (p.type === 'P') {
      const dir = p.color === 'w' ? -1 : 1;
      const startRow = p.color === 'w' ? 6 : 1;
      if (inBounds(r + dir, c) && !b[r + dir][c]) {
        moves.push([r + dir, c]);
        if (r === startRow && !b[r + 2 * dir][c]) {
          moves.push([r + 2 * dir, c]);
        }
      }
      for (const dc of [-1, 1]) {
        if (inBounds(r + dir, c + dc) && b[r + dir][c + dc]?.color === (p.color === 'w' ? 'b' : 'w')) {
          moves.push([r + dir, c + dc]);
        }
        if (
          this.enPassantTarget &&
          r + dir === this.enPassantTarget[0] &&
          c + dc === this.enPassantTarget[1]
        ) {
          moves.push([r + dir, c + dc]);
        }
      }
    } else if (p.type === 'N') {
      for (const [dr, dc] of [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]]) {
        const rr = r + dr;
        const cc = c + dc;
        if (inBounds(rr, cc) && b[rr][cc]?.color !== p.color) moves.push([rr, cc]);
      }
    } else if (p.type === 'B') {
      slide([[-1, -1], [-1, 1], [1, -1], [1, 1]]);
    } else if (p.type === 'R') {
      slide([[-1, 0], [1, 0], [0, -1], [0, 1]]);
    } else if (p.type === 'Q') {
      slide([[-1, -1], [-1, 1], [1, -1], [1, 1], [-1, 0], [1, 0], [0, -1], [0, 1]]);
    } else if (p.type === 'K') {
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          if (dr === 0 && dc === 0) continue;
          const rr = r + dr;
          const cc = c + dc;
          if (inBounds(rr, cc) && b[rr][cc]?.color !== p.color) moves.push([rr, cc]);
        }
      }
    }
    return moves;
  }
}
