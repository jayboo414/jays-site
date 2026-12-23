import { Component } from '@angular/core';
import { GameInstructionsComponent } from '../../../../../../misc/game-instructions/game-instructions.component';
import { MuteButtonComponent } from '../../../../../../misc/mute-button/mute-button.component';
import { CasinoCardComponent } from '../casino-card/casino-card.component';
import { SoundEffectsService } from '../../../../../../services/sound-effects.service';
import { TranslatePipe } from '@ngx-translate/core';
import { UserDataService } from '../../../../../../services/user-data.service';
import { AchievementsService } from '../../../../../../services/achievements.service';

interface Card {
  rank: string;
  suit: string;
  value: number;
}

@Component({
  selector: 'app-blackjack',
  standalone: true,
  imports: [GameInstructionsComponent, MuteButtonComponent, CasinoCardComponent, TranslatePipe],
  templateUrl: './blackjack.component.html',
  styleUrl: './blackjack.component.scss'
})
export class BlackjackComponent {
  showInstructions = true;
  chips = 1000;
  bestChips = 1000;
  bet = 50;
  readonly betOptions = [10, 25, 50, 100, 250, 500];
  deck: Card[] = [];
  playerHands: Card[][] = [[]];
  handBets: number[] = [50];
  activeHandIndex = 0;
  dealerHand: Card[] = [];
  inRound = false;
  revealDealer = false;
  message = 'Choose your bet and click DEAL';

  setBet(amount: number): void {
    if (this.inRound) return;
    this.bet = amount;
    this.sfx.playScore();
  }
  gamesPlayed = 0;
  wins = 0;
  losses = 0;
  pushes = 0;

  get totalBet(): number {
    return this.inRound ? this.handBets.reduce((sum, b) => sum + b, 0) : 0;
  }

  get chipStack(): number[] {
    if (this.totalBet <= 0) return [];
    const count = Math.min(6, Math.max(1, Math.round(this.totalBet / 25)));
    return Array.from({ length: count }, (_, i) => i);
  }

  constructor(
    private userData: UserDataService,
    private sfx: SoundEffectsService,
    private achievements: AchievementsService
  ) {
    this.showInstructions = !this.userData.shouldSkipInstructions('blackjack');
    this.bestChips = Math.max(1000, this.userData.getHighScore('blackjack'));
    this.gamesPlayed = this.userData.getStat('bjPlayed');
    this.wins = this.userData.getStat('bjWins');
    this.losses = this.userData.getStat('bjLosses');
    this.pushes = this.userData.getStat('bjPushes');
  }

  get canDoubleDown(): boolean {
    const hand = this.playerHands[this.activeHandIndex];
    return this.inRound && !!hand && hand.length === 2 && this.chips >= this.handBets[this.activeHandIndex];
  }

  get canSplit(): boolean {
    const hand = this.playerHands[0];
    return (
      this.inRound &&
      this.playerHands.length === 1 &&
      hand.length === 2 &&
      hand[0].value === hand[1].value &&
      this.chips >= this.bet
    );
  }

  private buildDeck(): Card[] {
    const suits = ['♠', '♥', '♦', '♣'];
    const ranks = [
      { r: 'A', v: 11 }, { r: '2', v: 2 }, { r: '3', v: 3 }, { r: '4', v: 4 },
      { r: '5', v: 5 }, { r: '6', v: 6 }, { r: '7', v: 7 }, { r: '8', v: 8 },
      { r: '9', v: 9 }, { r: '10', v: 10 }, { r: 'J', v: 10 }, { r: 'Q', v: 10 }, { r: 'K', v: 10 }
    ];
    const d: Card[] = [];
    for (const s of suits) {
      for (const { r, v } of ranks) {
        d.push({ rank: r, suit: s, value: v });
      }
    }
    return d.sort(() => Math.random() - 0.5);
  }

  handValue(hand: Card[]): number {
    let total = hand.reduce((sum, c) => sum + c.value, 0);
    let aces = hand.filter((c) => c.rank === 'A').length;
    while (total > 21 && aces > 0) {
      total -= 10;
      aces--;
    }
    return total;
  }

  deal(): void {
    if (this.chips < this.bet) this.chips = 1000;
    this.chips -= this.bet;
    this.deck = this.buildDeck();
    this.playerHands = [[this.deck.pop()!, this.deck.pop()!]];
    this.handBets = [this.bet];
    this.activeHandIndex = 0;
    this.dealerHand = [this.deck.pop()!, this.deck.pop()!];
    this.inRound = true;
    this.revealDealer = false;
    this.sfx.playClick();

    if (this.handValue(this.playerHands[0]) === 21) {
      this.stand();
    } else {
      this.message = 'Hit, Stand, Double Down, or Split?';
    }
  }

  hit(): void {
    if (!this.inRound) return;
    const hand = this.playerHands[this.activeHandIndex];
    hand.push(this.deck.pop()!);
    this.sfx.playClick();
    if (this.handValue(hand) > 21) {
      this.advanceOrFinish();
    }
  }

  doubleDown(): void {
    if (!this.canDoubleDown) return;
    const extra = this.handBets[this.activeHandIndex];
    this.chips -= extra;
    this.handBets[this.activeHandIndex] += extra;
    this.playerHands[this.activeHandIndex].push(this.deck.pop()!);
    this.sfx.playClick();
    this.advanceOrFinish();
  }

  split(): void {
    if (!this.canSplit) return;
    this.chips -= this.bet;
    const [c1, c2] = this.playerHands[0];
    this.playerHands = [
      [c1, this.deck.pop()!],
      [c2, this.deck.pop()!]
    ];
    this.handBets = [this.bet, this.bet];
    this.activeHandIndex = 0;
    this.sfx.playFlip();
    this.message = 'Playing Hand 1';
  }

  stand(): void {
    if (!this.inRound) return;
    this.advanceOrFinish();
  }

  private advanceOrFinish(): void {
    if (this.activeHandIndex + 1 < this.playerHands.length) {
      this.activeHandIndex++;
      this.message = `Playing Hand ${this.activeHandIndex + 1}`;
      return;
    }

    this.inRound = false;
    this.revealDealer = true;
    const anyAlive = this.playerHands.some((h) => this.handValue(h) <= 21);
    if (anyAlive) {
      while (this.handValue(this.dealerHand) < 17) {
        this.dealerHand.push(this.deck.pop()!);
      }
    }

    const d = this.handValue(this.dealerHand);
    let totalWon = 0;
    let totalBet = 0;

    this.playerHands.forEach((hand, idx) => {
      const p = this.handValue(hand);
      const b = this.handBets[idx];
      totalBet += b;
      if (p <= 21 && (d > 21 || p > d)) {
        const isNat = p === 21 && hand.length === 2 && this.playerHands.length === 1;
        totalWon += isNat ? Math.floor(b * 2.5) : b * 2;
      } else if (p <= 21 && p === d) {
        totalWon += b;
      }
    });

    this.chips += totalWon;
    if (this.chips >= 1000000) this.achievements.trackEvent('millionaire');
    if (this.chips > this.bestChips) {
      this.bestChips = this.chips;
      this.userData.setHighScore('blackjack', this.bestChips);
    }
    this.gamesPlayed = this.userData.incrementStat('bjPlayed');
    if (totalWon > totalBet) {
      this.wins = this.userData.incrementStat('bjWins');
      this.message = `You won $${totalWon - totalBet}!`;
      this.sfx.playWin();
    } else if (totalWon === totalBet) {
      this.pushes = this.userData.incrementStat('bjPushes');
      this.message = 'Push (Tie).';
    } else {
      this.losses = this.userData.incrementStat('bjLosses');
      this.message = 'Dealer wins.';
      this.sfx.playGameOver();
    }
  }
}
