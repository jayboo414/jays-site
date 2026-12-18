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

const PIECE_COLORS = [
  '#ef4444',
  '#3b82f6',
  '#10b981',
  '#f59e0b',
  '#a855f7',
  '#ec4899',
  '#06b6d4',
  '#84cc16'
];

@Component({
  selector: 'app-puzzle',
  standalone: true,
  imports: [GameInstructionsComponent, MuteButtonComponent],
  templateUrl: './puzzle.component.html',
  styleUrl: './puzzle.component.scss'
})
export class PuzzleComponent {
  readonly gridRows = [0, 1, 2, 3, 4];
  readonly gridCols = [0, 1, 2, 3, 4];

  currentPuzzle!: PuzzleDef;
  puzzleNumber = 1;
  solvedCount = 0;
  board: (string | null)[][] = this.emptyBoard();
  placedPieces: Record<string, [number, number]> = {};
  selectedPieceId: string | null = null;
  hoverCell: [number, number] | null = null;
  justMergedKeySet = new Set<string>();
  moves = 0;
  puzzleSolved = false;
  showingSolution = false;
  showInstructions = true;
  private nextPuzzleTimer: ReturnType<typeof setTimeout> | null = null;

  // Touch drag-and-drop state
  draggingPieceId: string | null = null;
  isDragging = false;
  dragX = 0;
  dragY = 0;
  private dragStartX = 0;
  private dragStartY = 0;

  constructor(
    private userData: UserDataService,
    private sfx: SoundEffectsService
  ) {
    this.showInstructions = !this.userData.shouldSkipInstructions('puzzle');
    this.generateNewPuzzle();
  }

  get draggedPiece(): PuzzlePiece | null {
    if (!this.draggingPieceId || !this.isDragging) return null;
    return this.currentPuzzle.pieces.find((p) => p.id === this.draggingPieceId) ?? null;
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

  generateNewPuzzle(): void {
    if (this.nextPuzzleTimer !== null) {
      clearTimeout(this.nextPuzzleTimer);
      this.nextPuzzleTimer = null;
    }
    this.currentPuzzle = this.buildRandomSolvablePuzzle(this.puzzleNumber);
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
    this.showingSolution = false;
  }

  showSolution(): void {
    if (this.nextPuzzleTimer !== null) {
      clearTimeout(this.nextPuzzleTimer);
      this.nextPuzzleTimer = null;
    }
    this.board = this.emptyBoard();
    this.placedPieces = {};
    this.selectedPieceId = null;
    this.hoverCell = null;
    this.justMergedKeySet.clear();

    for (const piece of this.currentPuzzle.pieces) {
      const [tr, tc] = piece.targetOrigin;
      for (const [dr, dc] of piece.cells) {
        this.board[tr + dr][tc + dc] = piece.id;
      }
      this.placedPieces[piece.id] = [tr, tc];
    }
    this.showingSolution = true;
    this.puzzleSolved = false;
  }

  /**
   * Generates a random 5x5 polyomino partition so every puzzle is guaranteed
   * to have an exact 25-cell solution with zero overlap or gaps.
   */
  private buildRandomSolvablePuzzle(num: number): PuzzleDef {
    const dirs: [number, number][] = [
      [-1, 0],
      [1, 0],
      [0, -1],
      [0, 1]
    ];

    for (let attempt = 0; attempt < 40; attempt++) {
      const grid = Array.from({ length: 5 }, () => Array<number>(5).fill(-1));
      const groups: [number, number][][] = [];

      const findUnassigned = (): [number, number] | null => {
        const candidates: [number, number][] = [];
        for (let r = 0; r < 5; r++) {
          for (let c = 0; c < 5; c++) {
            if (grid[r][c] === -1) candidates.push([r, c]);
          }
        }
        if (candidates.length === 0) return null;
        return candidates[Math.floor(Math.random() * candidates.length)];
      };

      while (true) {
        const start = findUnassigned();
        if (!start) break;

        const id = groups.length;
        const targetSize = 3 + Math.floor(Math.random() * 4);
        const cells: [number, number][] = [start];
        grid[start[0]][start[1]] = id;

        while (cells.length < targetSize) {
          const frontier: [number, number][] = [];
          for (const [r, c] of cells) {
            for (const [dr, dc] of dirs) {
              const nr = r + dr;
              const nc = c + dc;
              if (
                nr >= 0 &&
                nr < 5 &&
                nc >= 0 &&
                nc < 5 &&
                grid[nr][nc] === -1 &&
                !frontier.some(([fr, fc]) => fr === nr && fc === nc)
              ) {
                frontier.push([nr, nc]);
              }
            }
          }
          if (frontier.length === 0) break;
          const pick = frontier[Math.floor(Math.random() * frontier.length)];
          grid[pick[0]][pick[1]] = id;
          cells.push(pick);
        }

        groups.push(cells);
      }

      for (let g = groups.length - 1; g >= 0; g--) {
        if (groups[g].length >= 3) continue;
        let merged = false;
        for (const [r, c] of groups[g]) {
          for (const [dr, dc] of dirs) {
            const nr = r + dr;
            const nc = c + dc;
            if (nr >= 0 && nr < 5 && nc >= 0 && nc < 5) {
              const neighborId = grid[nr][nc];
              if (neighborId !== g && neighborId !== -1 && groups[neighborId].length <= 6) {
                for (const [cr, cc] of groups[g]) {
                  grid[cr][cc] = neighborId;
                  groups[neighborId].push([cr, cc]);
                }
                groups[g] = [];
                merged = true;
                break;
              }
            }
          }
          if (merged) break;
        }
      }

      const validGroups = groups.filter((g) => g.length > 0);
      const allGoodSizes = validGroups.every((g) => g.length >= 2 && g.length <= 7);
      if (validGroups.length >= 4 && validGroups.length <= 8 && allGoodSizes) {
        const shuffledColors = [...PIECE_COLORS].sort(() => Math.random() - 0.5);
        const pieces: PuzzlePiece[] = validGroups
          .map((cells, idx) => {
            const minR = Math.min(...cells.map(([r]) => r));
            const minC = Math.min(...cells.map(([, c]) => c));
            return {
              id: `p${idx + 1}`,
              color: shuffledColors[idx % shuffledColors.length],
              cells: cells.map(([r, c]) => [r - minR, c - minC] as [number, number]),
              targetOrigin: [minR, minC] as [number, number]
            };
          })
          .sort(() => Math.random() - 0.5);

        return {
          id: `rand-${num}-${Date.now()}`,
          name: `Puzzle #${num}`,
          pieces
        };
      }
    }

    return {
      id: `fallback-${num}`,
      name: `Puzzle #${num}`,
      pieces: [
        { id: 'p1', color: '#ef4444', cells: [[0, 0], [0, 1], [1, 0], [1, 1]], targetOrigin: [0, 0] },
        { id: 'p2', color: '#3b82f6', cells: [[0, 0], [0, 1], [0, 2], [1, 2]], targetOrigin: [0, 2] },
        { id: 'p3', color: '#10b981', cells: [[0, 0], [1, 0], [1, 1], [2, 0], [2, 1]], targetOrigin: [2, 0] },
        { id: 'p4', color: '#f59e0b', cells: [[0, 0], [0, 1], [1, 0], [1, 1], [2, 1]], targetOrigin: [1, 2] },
        { id: 'p5', color: '#a855f7', cells: [[0, 1], [0, 2], [1, 1], [1, 2], [2, 0], [2, 1], [2, 2]], targetOrigin: [2, 2] }
      ]
    };
  }

  selectPiece(pieceId: string): void {
    this.selectedPieceId = this.selectedPieceId === pieceId ? null : pieceId;
    this.sfx.playClick();
  }

  onPieceTouchStart(event: TouchEvent, pieceId: string): void {
    if (this.puzzleSolved) return;
    const touch = event.touches[0];
    if (!touch) return;
    this.draggingPieceId = pieceId;
    this.isDragging = false;
    this.dragStartX = touch.clientX;
    this.dragStartY = touch.clientY;
    this.dragX = touch.clientX;
    this.dragY = touch.clientY;
  }

  onPieceTouchMove(event: TouchEvent): void {
    if (!this.draggingPieceId) return;
    const touch = event.touches[0];
    if (!touch) return;

    const dist = Math.hypot(touch.clientX - this.dragStartX, touch.clientY - this.dragStartY);
    if (dist > 8) {
      this.isDragging = true;
      this.selectedPieceId = this.draggingPieceId;
    }

    if (this.isDragging) {
      event.preventDefault();
      this.dragX = touch.clientX;
      this.dragY = touch.clientY;
      this.updateHoverFromPoint(touch.clientX, touch.clientY);
    }
  }

  onPieceTouchEnd(event: TouchEvent): void {
    if (!this.draggingPieceId) return;
    if (this.isDragging) {
      event.preventDefault();
      const touch = event.changedTouches[0];
      if (touch) {
        this.updateHoverFromPoint(touch.clientX, touch.clientY);
      }
      if (this.hoverCell) {
        const [r, c] = this.hoverCell;
        const piece = this.currentPuzzle.pieces.find((p) => p.id === this.selectedPieceId);
        if (piece && this.canPlacePiece(piece, r, c)) {
          this.onCellClick(r, c);
        } else {
          this.sfx.playMove();
        }
      }
    }
    this.onPieceTouchCancel();
  }

  onPieceTouchCancel(): void {
    this.draggingPieceId = null;
    this.isDragging = false;
    this.hoverCell = null;
  }

  private updateHoverFromPoint(clientX: number, clientY: number): void {
    const el = document.elementFromPoint(clientX, clientY) as HTMLElement | null;
    const cellEl = el?.closest('[data-row][data-col]') as HTMLElement | null;
    if (!cellEl) {
      this.hoverCell = null;
      return;
    }
    const r = Number(cellEl.dataset['row']);
    const c = Number(cellEl.dataset['col']);
    if (!Number.isNaN(r) && !Number.isNaN(c)) {
      this.hoverCell = [r, c];
    } else {
      this.hoverCell = null;
    }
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
      this.solvedCount++;
      this.sfx.playWin();
      this.userData.incrementStat('puzzleTotal');
      this.nextPuzzleTimer = setTimeout(() => {
        this.puzzleNumber++;
        this.generateNewPuzzle();
      }, 950);
    }
  }
}
