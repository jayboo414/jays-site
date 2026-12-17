import { Component } from '@angular/core';
import { UserDataService } from '../../../../../../services/user-data.service';
import { SoundEffectsService } from '../../../../../../services/sound-effects.service';
import { MuteButtonComponent } from '../../../../../../misc/mute-button/mute-button.component';
import { GameInstructionsComponent } from '../../../../../../misc/game-instructions/game-instructions.component';

interface PuzzlePiece {
  id: string;
  color: string;
  /** Relative [row, col] offsets from piece origin (0,0) */
  cells: [number, number][];
  /** Target [row, col] origin on the 5x5 grid where this piece is aligned */
  targetOrigin: [number, number];
}

interface PuzzleDef {
  id: string;
  name: string;
  pieces: PuzzlePiece[];
}

const PUZZLES: PuzzleDef[] = [
  {
    id: 'crossroads',
    name: 'Crossroads',
    pieces: [
      { id: 'p1', color: '#ef4444', cells: [[0, 0], [0, 1], [1, 0], [1, 1]], targetOrigin: [0, 0] },
      { id: 'p2', color: '#3b82f6', cells: [[0, 0], [0, 1], [0, 2], [1, 2]], targetOrigin: [0, 2] },
      { id: 'p3', color: '#10b981', cells: [[0, 0], [1, 0], [1, 1], [2, 0], [2, 1]], targetOrigin: [2, 0] },
      { id: 'p4', color: '#f59e0b', cells: [[0, 1], [1, 0], [1, 1], [1, 2], [2, 1]], targetOrigin: [1, 1] },
      { id: 'p5', color: '#a855f7', cells: [[0, 2], [1, 2], [2, 0], [2, 1], [2, 2], [2, 3]], targetOrigin: [2, 1] }
    ].map((p, idx) => {
      // Exact clean 25-cell partition for Crossroads:
      // 0: p1 p1 p2 p2 p2
      // 1: p1 p1 p4 p4 p2
      // 2: p3 p4 p4 p5 p5
      // 3: p3 p3 p4 p5 p5
      // 4: p3 p3 p5 p5 p5
      const clean: PuzzlePiece[] = [
        { id: 'p1', color: '#ef4444', cells: [[0, 0], [0, 1], [1, 0], [1, 1]], targetOrigin: [0, 0] },
        { id: 'p2', color: '#3b82f6', cells: [[0, 0], [0, 1], [0, 2], [1, 2]], targetOrigin: [0, 2] },
        { id: 'p3', color: '#10b981', cells: [[0, 0], [1, 0], [1, 1], [2, 0], [2, 1]], targetOrigin: [2, 0] },
        { id: 'p4', color: '#f59e0b', cells: [[0, 0], [0, 1], [1, 0], [1, 1], [2, 1]], targetOrigin: [1, 2] },
        { id: 'p5', color: '#a855f7', cells: [[0, 1], [0, 2], [1, 1], [1, 2], [2, 0], [2, 1], [2, 2]], targetOrigin: [2, 2] }
      ];
      return clean[idx];
    })
  },
  {
    id: 'staircase',
    name: 'Staircase',
    pieces: [
      { id: 's1', color: '#ec4899', cells: [[0, 0], [0, 1], [0, 2], [0, 3], [0, 4]], targetOrigin: [0, 0] },
      { id: 's2', color: '#06b6d4', cells: [[0, 0], [1, 0], [2, 0], [3, 0]], targetOrigin: [1, 0] },
      { id: 's3', color: '#84cc16', cells: [[0, 0], [0, 1], [0, 2], [0, 3], [1, 0]], targetOrigin: [1, 1] },
      { id: 's4', color: '#f97316', cells: [[0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [1, 2]], targetOrigin: [2, 2] },
      { id: 's5', color: '#8b5cf6', cells: [[0, 0], [1, 0], [1, 1], [1, 2], [1, 3]], targetOrigin: [3, 1] }
    ]
  },
  {
    id: 'pillars',
    name: 'Twin Pillars',
    pieces: [
      { id: 't1', color: '#14b8a6', cells: [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0]], targetOrigin: [0, 0] },
      { id: 't2', color: '#eab308', cells: [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0]], targetOrigin: [0, 4] },
      { id: 't3', color: '#e11d48', cells: [[0, 0], [0, 1], [0, 2], [1, 1]], targetOrigin: [0, 1] },
      { id: 't4', color: '#6366f1', cells: [[0, 0], [1, 0], [1, 1], [2, 0]], targetOrigin: [1, 1] },
      { id: 't5', color: '#22c55e', cells: [[0, 1], [1, 1], [2, 0], [2, 1]], targetOrigin: [1, 2] },
      { id: 't6', color: '#fb923c', cells: [[0, 0], [0, 1], [0, 2]], targetOrigin: [4, 1] }
    ]
  },
  {
    id: 'diamond',
    name: 'Diamond',
    pieces: [
      { id: 'd1', color: '#0ea5e9', cells: [[0, 0], [0, 1], [1, 0]], targetOrigin: [0, 0] },
      { id: 'd2', color: '#f43f5e', cells: [[0, 0], [0, 1], [1, 1]], targetOrigin: [0, 3] },
      { id: 'd3', color: '#a3e635', cells: [[0, 0], [1, 0], [1, 1]], targetOrigin: [3, 0] },
      { id: 'd4', color: '#c084fc', cells: [[0, 1], [1, 0], [1, 1]], targetOrigin: [3, 3] },
      { id: 'd5', color: '#fbbf24', cells: [[0, 1], [1, 0], [1, 1], [1, 2], [2, 1]], targetOrigin: [1, 1] },
      { id: 'd6', color: '#2dd4bf', cells: [[0, 1], [1, 0], [1, 2], [2, 1], [3, 0], [3, 1], [3, 2], [1, 3]], targetOrigin: [0, 1] }
    ].map((p, idx) => {
      // Exact 25-cell partition for Diamond:
      // 0: d1 d1 d6 d2 d2
      // 1: d1 d6 d5 d6 d2
      // 2: d6 d5 d5 d5 d6
      // 3: d3 d6 d5 d6 d4
      // 4: d3 d3 d6 d4 d4
      const clean: PuzzlePiece[] = [
        { id: 'd1', color: '#0ea5e9', cells: [[0, 0], [0, 1], [1, 0]], targetOrigin: [0, 0] },
        { id: 'd2', color: '#f43f5e', cells: [[0, 0], [0, 1], [1, 1]], targetOrigin: [0, 3] },
        { id: 'd3', color: '#a3e635', cells: [[0, 0], [1, 0], [1, 1]], targetOrigin: [3, 0] },
        { id: 'd4', color: '#c084fc', cells: [[0, 1], [1, 0], [1, 1]], targetOrigin: [3, 3] },
        { id: 'd5', color: '#fbbf24', cells: [[0, 1], [1, 0], [1, 1], [1, 2], [2, 1]], targetOrigin: [1, 1] },
        { id: 'd6', color: '#2dd4bf', cells: [[0, 2], [1, 1], [1, 3], [2, 0], [2, 4], [3, 1], [3, 3], [4, 2]], targetOrigin: [0, 0] }
      ];
      return clean[idx];
    })
  },
  {
    id: 'mosaic',
    name: 'Mosaic',
    pieces: [
      { id: 'm1', color: '#ff595e', cells: [[0, 0], [0, 1], [0, 2]], targetOrigin: [0, 0] },
      { id: 'm2', color: '#ffca3a', cells: [[0, 0], [0, 1], [1, 1], [2, 1]], targetOrigin: [0, 3] },
      { id: 'm3', color: '#8ac926', cells: [[0, 0], [1, 0], [2, 0], [2, 1]], targetOrigin: [1, 0] },
      { id: 'm4', color: '#1982c4', cells: [[0, 0], [0, 1], [0, 2], [1, 1]], targetOrigin: [1, 1] },
      { id: 'm5', color: '#6a4c93', cells: [[0, 0], [0, 1], [1, 0], [1, 1]], targetOrigin: [3, 0] },
      { id: 'm6', color: '#f15bb5', cells: [[0, 0], [1, 0], [1, 1], [1, 2]], targetOrigin: [3, 2] },
      { id: 'm7', color: '#00bbf9', cells: [[0, 1], [1, 0], [1, 1]], targetOrigin: [2, 2] }
    ]
  }
];

@Component({
  selector: 'app-puzzle',
  standalone: true,
  imports: [GameInstructionsComponent, MuteButtonComponent],
  templateUrl: './puzzle.component.html',
  styleUrl: './puzzle.component.scss'
})
export class PuzzleComponent {
  readonly puzzles = PUZZLES;
  readonly gridRows = [0, 1, 2, 3, 4];
  readonly gridCols = [0, 1, 2, 3, 4];

  currentPuzzleIndex = 0;
  board: (string | null)[][] = this.emptyBoard();
  placedPieces: Record<string, [number, number]> = {};
  selectedPieceId: string | null = null;
  hoverCell: [number, number] | null = null;
  justMergedKeySet = new Set<string>();
  moves = 0;
  puzzleSolved = false;
  solvedMap: Record<string, boolean> = {};
  showInstructions = true;

  constructor(
    private userData: UserDataService,
    private sfx: SoundEffectsService
  ) {
    this.showInstructions = !this.userData.shouldSkipInstructions('puzzle');
    this.selectPuzzle(0);
  }

  get currentPuzzle(): PuzzleDef {
    return this.puzzles[this.currentPuzzleIndex];
  }

  get solvedCount(): number {
    return Object.values(this.solvedMap).filter(Boolean).length;
  }

  get allPiecesPlaced(): boolean {
    return this.currentPuzzle.pieces.every((p) => !!this.placedPieces[p.id]);
  }

  get previewValid(): boolean {
    if (!this.selectedPieceId || !this.hoverCell) return false;
    const piece = this.currentPuzzle.pieces.find((p) => p.id === this.selectedPieceId);
    if (!piece) return false;
    return this.canPlacePiece(piece, this.hoverCell[0], this.hoverCell[1]);
  }

  selectPuzzle(index: number): void {
    this.currentPuzzleIndex = index;
    this.resetCurrentPuzzle();
  }

  resetCurrentPuzzle(): void {
    this.board = this.emptyBoard();
    this.placedPieces = {};
    this.selectedPieceId = this.currentPuzzle.pieces[0]?.id ?? null;
    this.hoverCell = null;
    this.justMergedKeySet.clear();
    this.moves = 0;
    this.puzzleSolved = false;
  }

  selectPiece(pieceId: string): void {
    this.selectedPieceId = this.selectedPieceId === pieceId ? null : pieceId;
    this.sfx.playClick();
  }

  onCellHover(row: number, col: number): void {
    this.hoverCell = [row, col];
  }

  onCellClick(row: number, col: number): void {
    if (this.puzzleSolved) return;

    const existingId = this.board[row][col];
    if (existingId && (!this.selectedPieceId || existingId !== this.selectedPieceId)) {
      // Remove clicked piece back to tray and select it
      this.removePieceFromBoard(existingId);
      this.selectedPieceId = existingId;
      this.sfx.playClick();
      return;
    }

    if (!this.selectedPieceId) return;
    const piece = this.currentPuzzle.pieces.find((p) => p.id === this.selectedPieceId);
    if (!piece) return;

    if (!this.canPlacePiece(piece, row, col)) {
      this.sfx.playMove();
      return;
    }

    for (const [dr, dc] of piece.cells) {
      this.board[row + dr][col + dc] = piece.id;
    }
    this.placedPieces[piece.id] = [row, col];
    this.moves++;

    // Trigger merge flash if this piece is aligned with neighbors or its target
    this.triggerMergeFeedback(piece, row, col);

    // Auto-select next unplaced piece
    const nextUnplaced = this.currentPuzzle.pieces.find((p) => !this.placedPieces[p.id]);
    this.selectedPieceId = nextUnplaced?.id ?? null;

    this.checkSolved();
  }

  getCellColor(row: number, col: number): string {
    const id = this.board[row][col];
    if (id) {
      return this.currentPuzzle.pieces.find((p) => p.id === id)?.color ?? '#141724';
    }
    if (this.isPreviewCell(row, col) && this.selectedPieceId) {
      return this.currentPuzzle.pieces.find((p) => p.id === this.selectedPieceId)?.color ?? '#141724';
    }
    return '#141724';
  }

  isPreviewCell(row: number, col: number): boolean {
    if (!this.selectedPieceId || !this.hoverCell) return false;
    const piece = this.currentPuzzle.pieces.find((p) => p.id === this.selectedPieceId);
    if (!piece) return false;
    const [hr, hc] = this.hoverCell;
    return piece.cells.some(([dr, dc]) => hr + dr === row && hc + dc === col);
  }

  shouldMergeEdge(row: number, col: number, dr: number, dc: number): boolean {
    const id = this.board[row][col];
    if (!id) return false;
    const nr = row + dr;
    const nc = col + dc;
    if (nr < 0 || nr >= 5 || nc < 0 || nc >= 5) return false;
    const neighborId = this.board[nr][nc];
    if (!neighborId) return false;

    // Same piece always merges internally
    if (neighborId === id) return true;

    // Distinct pieces merge together when both are aligned in their solved positions!
    return this.isPieceAligned(id) && this.isPieceAligned(neighborId);
  }

  isJustMerged(row: number, col: number): boolean {
    return this.justMergedKeySet.has(`${row},${col}`);
  }

  getPieceBounds(piece: PuzzlePiece): { rows: number; cols: number } {
    let maxR = 0;
    let maxC = 0;
    for (const [r, c] of piece.cells) {
      if (r > maxR) maxR = r;
      if (c > maxC) maxC = c;
    }
    return { rows: maxR + 1, cols: maxC + 1 };
  }

  getPieceMiniCells(piece: PuzzlePiece): boolean[] {
    const { rows, cols } = this.getPieceBounds(piece);
    const out: boolean[] = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        out.push(piece.cells.some(([pr, pc]) => pr === r && pc === c));
      }
    }
    return out;
  }

  private emptyBoard(): (string | null)[][] {
    return Array.from({ length: 5 }, () => Array<string | null>(5).fill(null));
  }

  private canPlacePiece(piece: PuzzlePiece, originR: number, originC: number): boolean {
    for (const [dr, dc] of piece.cells) {
      const r = originR + dr;
      const c = originC + dc;
      if (r < 0 || r >= 5 || c < 0 || c >= 5) return false;
      if (this.board[r][c] !== null) return false;
    }
    return true;
  }

  private removePieceFromBoard(pieceId: string): void {
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 5; c++) {
        if (this.board[r][c] === pieceId) {
          this.board[r][c] = null;
        }
      }
    }
    delete this.placedPieces[pieceId];
  }

  private isPieceAligned(pieceId: string): boolean {
    const placed = this.placedPieces[pieceId];
    const piece = this.currentPuzzle.pieces.find((p) => p.id === pieceId);
    if (!placed || !piece) return false;
    return placed[0] === piece.targetOrigin[0] && placed[1] === piece.targetOrigin[1];
  }

  private triggerMergeFeedback(piece: PuzzlePiece, originR: number, originC: number): void {
    const aligned = originR === piece.targetOrigin[0] && originC === piece.targetOrigin[1];
    if (aligned) {
      this.sfx.playMerge(8);
      const keys = piece.cells.map(([dr, dc]) => `${originR + dr},${originC + dc}`);
      for (const k of keys) this.justMergedKeySet.add(k);
      setTimeout(() => {
        for (const k of keys) this.justMergedKeySet.delete(k);
      }, 460);
    } else {
      this.sfx.playClick();
    }
  }

  private checkSolved(): void {
    const full = this.board.every((row) => row.every((cell) => cell !== null));
    if (full) {
      this.puzzleSolved = true;
      this.solvedMap[this.currentPuzzle.id] = true;
      this.sfx.playWin();
      this.userData.incrementStat('puzzleTotal');
    }
  }
}
