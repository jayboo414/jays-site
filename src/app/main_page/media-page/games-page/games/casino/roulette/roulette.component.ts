import { Component, OnDestroy } from '@angular/core';
import { GameInstructionsComponent } from '../../../../../../misc/game-instructions/game-instructions.component';
import { MuteButtonComponent } from '../../../../../../misc/mute-button/mute-button.component';
import { SoundEffectsService } from '../../../../../../services/sound-effects.service';
import { UserDataService } from '../../../../../../services/user-data.service';
import { AchievementsService } from '../../../../../../services/achievements.service';

export type BetType =
  | { kind: 'number'; value: number; label: string }
  | { kind: 'dozen'; value: 1 | 2 | 3; label: string }
  | { kind: 'color'; value: 'red' | 'black'; label: string }
  | { kind: 'parity'; value: 'even' | 'odd'; label: string }
  | { kind: 'range'; value: 'low' | 'high'; label: string };

const RED_NUMBERS = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]);

export interface PlacedBet {
  bet: BetType;
  amount: number;
}

@Component({
  selector: 'app-roulette',
  standalone: true,
  imports: [GameInstructionsComponent, MuteButtonComponent],
  templateUrl: './roulette.component.html',
  styleUrl: './roulette.component.scss'
})
export class RouletteComponent implements OnDestroy {
  showInstructions = true;
  showMobileBets = false;
  chips = 1000;
  bestChips = 1000;
  betAmount = 50;
  readonly betOptions = [10, 25, 50, 100, 250, 500];
  readonly numbers = Array.from({ length: 36 }, (_, i) => i + 1);
  readonly wheelSlots = Array.from({ length: 37 }, (_, i) => {
    const angle = (i / 37) * Math.PI * 2 - Math.PI / 2;
    return {
      num: i,
      leftPct: 50 + 47 * Math.cos(angle),
      topPct: 50 + 45 * Math.sin(angle)
    };
  });

  placedBets: PlacedBet[] = [{ bet: { kind: 'color', value: 'red', label: 'RED' }, amount: 50 }];
  spinning = false;
  displayNumber: number | null = null;
  message = 'Place one or more bets and click SPIN WHEEL';
  gamesPlayed = 0;
  wins = 0;
  losses = 0;
  private spinTimer?: ReturnType<typeof setInterval>;

  get totalWager(): number {
    return this.placedBets.reduce((sum, b) => sum + b.amount, 0);
  }

  constructor(
    private userData: UserDataService,
    private sfx: SoundEffectsService,
    private achievements: AchievementsService
  ) {
    this.showInstructions = !this.userData.shouldSkipInstructions('roulette');
    this.bestChips = Math.max(1000, this.userData.getHighScore('roulette'));
    this.gamesPlayed = this.userData.getStat('roulettePlayed');
    this.wins = this.userData.getStat('rouletteWins');
    this.losses = this.userData.getStat('rouletteLosses');
  }

  ngOnDestroy(): void {
    if (this.spinTimer) clearInterval(this.spinTimer);
  }

  isRed(n: number): boolean {
    return n > 0 && n % 2 === 1;
  }

  getColor(n: number | null): 'green' | 'red' | 'black' {
    if (n === null || n === 0) return 'green';
    return this.isRed(n) ? 'red' : 'black';
  }

  setBetAmount(amount: number): void {
    if (this.spinning) return;
    this.betAmount = amount;
    this.sfx.playScore();
  }

  getBetAmount(kind: BetType['kind'], value: BetType['value']): number {
    return this.placedBets.find((p) => p.bet.kind === kind && p.bet.value === value)?.amount ?? 0;
  }

  selectBet(bet: BetType): void {
    if (this.spinning) return;
    const existing = this.placedBets.find((p) => p.bet.kind === bet.kind && p.bet.value === bet.value);
    if (existing) {
      existing.amount += this.betAmount;
    } else {
      this.placedBets.push({ bet, amount: this.betAmount });
    }
    this.sfx.playClick();
  }

  clearBets(): void {
    if (this.spinning) return;
    this.placedBets = [];
    this.sfx.playClick();
  }

  spinWheel(): void {
    if (this.spinning || this.totalWager <= 0) return;
    const wager = this.totalWager;
    if (this.chips < wager) this.chips = Math.max(1000, wager);
    this.chips -= wager;
    this.spinning = true;
    this.message = 'Spinning wheel...';
    this.sfx.playFlip();

    const target = Math.floor(Math.random() * 37);
    let current = this.displayNumber ?? 0;
    const totalSteps = 37 + ((target - current + 37) % 37);
    let step = 0;

    this.spinTimer = setInterval(() => {
      current = (current + 1) % 37;
      this.displayNumber = current;
      step++;
      if (step >= totalSteps) {
        clearInterval(this.spinTimer);
        this.spinning = false;
        this.evaluate(target);
      }
    }, 45);
  }

  private evaluate(n: number): void {
    let totalPayout = 0;

    for (const placed of this.placedBets) {
      const bet = placed.bet;
      let multiplier = 0;

      if (bet.kind === 'number' && n === bet.value) {
        multiplier = 36;
      } else if (bet.kind === 'dozen' && n > 0) {
        const doz = n <= 12 ? 1 : n <= 24 ? 2 : 3;
        if (doz === bet.value) multiplier = 3;
      } else if (bet.kind === 'color' && n > 0) {
        const col = this.isRed(n) ? 'red' : 'black';
        if (col === bet.value) multiplier = 2;
      } else if (bet.kind === 'parity' && n > 0) {
        const par = n % 2 === 0 ? 'even' : 'odd';
        if (par === bet.value) multiplier = 2;
      } else if (bet.kind === 'range' && n > 0) {
        const rng = n <= 18 ? 'low' : 'high';
        if (rng === bet.value) multiplier = 2;
      }

      if (multiplier > 0) {
        totalPayout += placed.amount * multiplier;
      }
    }

    this.gamesPlayed = this.userData.incrementStat('roulettePlayed');
    if (totalPayout > 0) {
      this.chips += totalPayout;
      if (this.chips >= 1000000) this.achievements.trackEvent('millionaire');
      this.wins = this.userData.incrementStat('rouletteWins');
      this.message = `Landed on ${n} (${this.getColor(n).toUpperCase()})! Won $${totalPayout}!`;
      this.sfx.playWin();
    } else {
      this.losses = this.userData.incrementStat('rouletteLosses');
      this.message = `Landed on ${n} (${this.getColor(n).toUpperCase()}). No win.`;
      this.sfx.playGameOver();
    }

    if (this.chips > this.bestChips) {
      this.bestChips = this.chips;
      this.userData.setHighScore('roulette', this.bestChips);
    }
  }
}
