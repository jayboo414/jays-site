import { Component } from '@angular/core';
import { GameInstructionsComponent } from '../../../../../../misc/game-instructions/game-instructions.component';
import { MuteButtonComponent } from '../../../../../../misc/mute-button/mute-button.component';
import { CasinoCardComponent } from '../casino-card/casino-card.component';
import { SoundEffectsService } from '../../../../../../services/sound-effects.service';
import { UserDataService } from '../../../../../../services/user-data.service';

type Suit = '♠' | '♥' | '♦' | '♣';

interface Card {
  suit: Suit;
  rank: number; // 1 = A .. 13 = K
  faceUp: boolean;
  red: boolean;
}

interface Selection {
  source: 'waste' | 'tableau' | 'foundation';
  pileIndex: number; // tableau col 0..6 or foundation 0..3
  cardIndex: number; // index within tableau col (or last index)
}

interface Snapshot {
  stock: Card[];
  waste: Card[];
  foundations: Card[][];
  tableau: Card[][];
  moves: number;
}

const SUITS: Suit[] = ['♠', '♥', '♦', '♣'];
const RANK_LABELS: Record<number, string> = {
  1: 'A',
  11: 'J',
  12: 'Q',
  13: 'K'
};

@Component({
  selector: 'app-solitaire',
  standalone: true,
  imports: [GameInstructionsComponent, MuteButtonComponent, CasinoCardComponent],
  templateUrl: './solitaire.component.html',
  styleUrl: './solitaire.component.scss'
})
export class SolitaireComponent {
  showInstructions = true;

  stock: Card[] = [];
  waste: Card[] = [];
  foundations: Card[][] = [[], [], [], []];
  tableau: Card[][] = [[], [], [], [], [], [], []];

  selection: Selection | null = null;
  moves = 0;
  won = false;
  wins = 0;
  gamesPlayed = 0;

  private dealCounted = false;
  private history: Snapshot[] = [];

  constructor(
    private userData: UserDataService,
    private sfx: SoundEffectsService
  ) {
    this.showInstructions = !this.userData.shouldSkipInstructions('solitaire');
    this.wins = this.userData.getStat('solitaireWins');
    this.gamesPlayed = this.userData.getStat('solitairePlayed');
    this.newGame();
  }

  onInstructionsStart(): void {
    this.showInstructions = false;
  }

  newGame(): void {
    const deck = this.createShuffledDeck();
    this.tableau = [[], [], [], [], [], [], []];
    let idx = 0;
    for (let col = 0; col < 7; col++) {
      for (let row = 0; row <= col; row++) {
        const card = deck[idx++];
        card.faceUp = row === col;
        this.tableau[col].push(card);
      }
    }

    this.stock = deck.slice(idx).map((c) => ({ ...c, faceUp: false }));
    this.waste = [];
    this.foundations = [[], [], [], []];
    this.selection = null;
    this.moves = 0;
    this.won = false;
    this.dealCounted = false;
    this.history = [];
  }

  get canUndo(): boolean {
    return this.history.length > 0 && !this.won;
  }

  get canAutoComplete(): boolean {
    if (this.won || this.stock.length > 0 || this.waste.length > 0) return false;
    return this.tableau.every((col) => col.every((c) => c.faceUp));
  }

  rankLabel(rank: number): string {
    return RANK_LABELS[rank] ?? String(rank);
  }

  suitLabel(index: number): Suit {
    return SUITS[index];
  }

  isSelected(source: 'waste' | 'tableau' | 'foundation', pileIndex: number, cardIndex = 0): boolean {
    if (!this.selection || this.selection.source !== source || this.selection.pileIndex !== pileIndex) {
      return false;
    }
    if (source === 'tableau') {
      return cardIndex >= this.selection.cardIndex;
    }
    return true;
  }

  drawFromStock(): void {
    if (this.showInstructions || this.won) return;
    this.selection = null;

    if (this.stock.length === 0 && this.waste.length === 0) return;

    this.pushHistory();
    this.ensureDealCounted();

    if (this.stock.length > 0) {
      const card = this.stock.pop()!;
      card.faceUp = true;
      this.waste.push(card);
    } else {
      // Recycle waste back into stock
      this.stock = this.waste.reverse().map((c) => ({ ...c, faceUp: false }));
      this.waste = [];
    }

    this.moves++;
    this.sfx.playFlip();
  }

  onWasteClick(): void {
    if (this.showInstructions || this.won || this.waste.length === 0) return;
    if (this.selection?.source === 'waste') {
      // Second click tries auto-move to foundation
      this.tryAutoMoveToFoundation('waste', 0);
      return;
    }
    this.selection = { source: 'waste', pileIndex: 0, cardIndex: this.waste.length - 1 };
    this.sfx.playClick();
  }

  onWasteDoubleClick(): void {
    if (this.showInstructions || this.won || this.waste.length === 0) return;
    this.tryAutoMoveToFoundation('waste', 0);
  }

  onFoundationClick(fIdx: number): void {
    if (this.showInstructions || this.won) return;

    if (this.selection) {
      if (this.selection.source === 'foundation' && this.selection.pileIndex === fIdx) {
        this.selection = null;
        return;
      }
      if (this.tryMoveSelectionToFoundation(fIdx)) {
        return;
      }
    }

    const pile = this.foundations[fIdx];
    if (pile.length > 0) {
      this.selection = { source: 'foundation', pileIndex: fIdx, cardIndex: pile.length - 1 };
      this.sfx.playClick();
    }
  }

  onTableauCardClick(col: number, cardIdx: number): void {
    if (this.showInstructions || this.won) return;
    const column = this.tableau[col];
    const card = column[cardIdx];
    if (!card) return;

    if (!card.faceUp) {
      // Flip top face-down card if somehow unflipped
      if (cardIdx === column.length - 1) {
        this.pushHistory();
        card.faceUp = true;
        this.sfx.playFlip();
      }
      return;
    }

    if (this.selection) {
      if (this.selection.source === 'tableau' && this.selection.pileIndex === col) {
        if (cardIdx === column.length - 1 && this.selection.cardIndex === cardIdx) {
          // Clicking the same top card again attempts auto-move to foundation
          this.tryAutoMoveToFoundation('tableau', col);
          return;
        }
        this.selection = null;
        return;
      }
      if (this.tryMoveSelectionToTableau(col)) {
        return;
      }
    }

    this.selection = { source: 'tableau', pileIndex: col, cardIndex: cardIdx };
    this.sfx.playClick();
  }

  onTableauDoubleClick(col: number, cardIdx: number): void {
    if (this.showInstructions || this.won) return;
    const column = this.tableau[col];
    if (cardIdx !== column.length - 1 || !column[cardIdx]?.faceUp) return;
    this.tryAutoMoveToFoundation('tableau', col);
  }

  onEmptyTableauClick(col: number): void {
    if (this.showInstructions || this.won || !this.selection) return;
    if (this.tableau[col].length !== 0) return;
    this.tryMoveSelectionToTableau(col);
  }

  undo(): void {
    if (!this.canUndo) return;
    const prev = this.history.pop()!;
    this.stock = prev.stock;
    this.waste = prev.waste;
    this.foundations = prev.foundations;
    this.tableau = prev.tableau;
    this.moves = prev.moves;
    this.selection = null;
    this.sfx.playFlip();
  }

  autoComplete(): void {
    if (!this.canAutoComplete) return;
    this.pushHistory();
    this.ensureDealCounted();

    let moved = true;
    while (moved) {
      moved = false;
      for (let col = 0; col < 7; col++) {
        const pile = this.tableau[col];
        if (pile.length === 0) continue;
        const card = pile[pile.length - 1];
        const fIdx = this.findValidFoundation(card);
        if (fIdx !== -1) {
          pile.pop();
          this.foundations[fIdx].push(card);
          this.moves++;
          moved = true;
        }
      }
    }

    this.selection = null;
    this.checkWin();
  }

  private tryMoveSelectionToFoundation(fIdx: number): boolean {
    if (!this.selection) return false;

    let card: Card | undefined;
    if (this.selection.source === 'waste') {
      card = this.waste[this.waste.length - 1];
    } else if (this.selection.source === 'tableau') {
      const col = this.tableau[this.selection.pileIndex];
      if (this.selection.cardIndex !== col.length - 1) {
        return false; // Only single top card can go to foundation
      }
      card = col[col.length - 1];
    } else if (this.selection.source === 'foundation') {
      const pile = this.foundations[this.selection.pileIndex];
      card = pile[pile.length - 1];
    }

    if (!card || !this.canPlaceOnFoundation(card, fIdx)) {
      return false;
    }

    this.pushHistory();
    this.ensureDealCounted();

    if (this.selection.source === 'waste') {
      this.waste.pop();
    } else if (this.selection.source === 'tableau') {
      const col = this.tableau[this.selection.pileIndex];
      col.pop();
      if (col.length > 0 && !col[col.length - 1].faceUp) {
        col[col.length - 1].faceUp = true;
      }
    } else {
      this.foundations[this.selection.pileIndex].pop();
    }

    this.foundations[fIdx].push(card);
    this.selection = null;
    this.moves++;
    this.sfx.playScore();
    this.checkWin();
    return true;
  }

  private tryAutoMoveToFoundation(source: 'waste' | 'tableau', pileIndex: number): void {
    const card =
      source === 'waste'
        ? this.waste[this.waste.length - 1]
        : this.tableau[pileIndex][this.tableau[pileIndex].length - 1];

    if (!card) return;
    const fIdx = this.findValidFoundation(card);
    if (fIdx === -1) {
      this.selection = null;
      return;
    }

    this.selection = {
      source,
      pileIndex,
      cardIndex: source === 'waste' ? this.waste.length - 1 : this.tableau[pileIndex].length - 1
    };
    this.tryMoveSelectionToFoundation(fIdx);
  }

  private tryMoveSelectionToTableau(destCol: number): boolean {
    if (!this.selection) return false;

    let movingCards: Card[] = [];
    if (this.selection.source === 'waste') {
      const top = this.waste[this.waste.length - 1];
      if (top) movingCards = [top];
    } else if (this.selection.source === 'foundation') {
      const pile = this.foundations[this.selection.pileIndex];
      const top = pile[pile.length - 1];
      if (top) movingCards = [top];
    } else if (this.selection.source === 'tableau') {
      movingCards = this.tableau[this.selection.pileIndex].slice(this.selection.cardIndex);
    }

    if (movingCards.length === 0 || !this.canPlaceOnTableau(movingCards[0], destCol)) {
      return false;
    }

    this.pushHistory();
    this.ensureDealCounted();

    if (this.selection.source === 'waste') {
      this.waste.pop();
    } else if (this.selection.source === 'foundation') {
      this.foundations[this.selection.pileIndex].pop();
    } else {
      const srcCol = this.tableau[this.selection.pileIndex];
      srcCol.splice(this.selection.cardIndex);
      if (srcCol.length > 0 && !srcCol[srcCol.length - 1].faceUp) {
        srcCol[srcCol.length - 1].faceUp = true;
      }
    }

    this.tableau[destCol].push(...movingCards);
    this.selection = null;
    this.moves++;
    this.sfx.playMove();
    return true;
  }

  private findValidFoundation(card: Card): number {
    for (let i = 0; i < 4; i++) {
      if (this.canPlaceOnFoundation(card, i)) {
        return i;
      }
    }
    return -1;
  }

  private canPlaceOnFoundation(card: Card, fIdx: number): boolean {
    const pile = this.foundations[fIdx];
    if (pile.length === 0) {
      return card.rank === 1 && card.suit === SUITS[fIdx];
    }
    const top = pile[pile.length - 1];
    return card.suit === top.suit && card.rank === top.rank + 1;
  }

  private canPlaceOnTableau(card: Card, colIdx: number): boolean {
    const col = this.tableau[colIdx];
    if (col.length === 0) {
      return card.rank === 13; // Kings only on empty columns
    }
    const top = col[col.length - 1];
    return top.faceUp && top.red !== card.red && card.rank === top.rank - 1;
  }

  private checkWin(): void {
    if (this.foundations.every((f) => f.length === 13)) {
      this.won = true;
      this.wins = this.userData.incrementStat('solitaireWins');
      this.sfx.playWin();
    }
  }

  private ensureDealCounted(): void {
    if (!this.dealCounted) {
      this.dealCounted = true;
      this.gamesPlayed = this.userData.incrementStat('solitairePlayed');
    }
  }

  private pushHistory(): void {
    this.history.push({
      stock: this.stock.map((c) => ({ ...c })),
      waste: this.waste.map((c) => ({ ...c })),
      foundations: this.foundations.map((f) => f.map((c) => ({ ...c }))),
      tableau: this.tableau.map((col) => col.map((c) => ({ ...c }))),
      moves: this.moves
    });
    if (this.history.length > 60) {
      this.history.shift();
    }
  }

  private createShuffledDeck(): Card[] {
    const deck: Card[] = [];
    for (const suit of SUITS) {
      const red = suit === '♥' || suit === '♦';
      for (let rank = 1; rank <= 13; rank++) {
        deck.push({ suit, rank, faceUp: false, red });
      }
    }
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    return deck;
  }
}
