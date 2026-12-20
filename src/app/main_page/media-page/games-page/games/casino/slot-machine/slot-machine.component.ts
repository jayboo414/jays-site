import { Component, OnDestroy } from '@angular/core';
import { GameInstructionsComponent } from '../../../../../../misc/game-instructions/game-instructions.component';
import { MuteButtonComponent } from '../../../../../../misc/mute-button/mute-button.component';
import { SoundEffectsService } from '../../../../../../services/sound-effects.service';
import { UserDataService } from '../../../../../../services/user-data.service';
import { AchievementsService } from '../../../../../../services/achievements.service';

export type SlotSymbol = 'cherry' | 'lemon' | 'bell' | 'clover' | 'diamond' | 'seven';

@Component({
  selector: 'app-slot-machine',
  standalone: true,
  imports: [GameInstructionsComponent, MuteButtonComponent],
  templateUrl: './slot-machine.component.html',
  styleUrl: './slot-machine.component.scss'
})
export class SlotMachineComponent implements OnDestroy {
  showInstructions = true;
  readonly symbols: SlotSymbol[] = ['cherry', 'lemon', 'bell', 'clover', 'diamond', 'seven'];
  reels: SlotSymbol[] = ['cherry', 'diamond', 'seven'];
  chips = 1000;
  bestChips = 1000;
  readonly spinCost = 25;
  cashInserted = false;
  spinning = false;
  leverPulled = false;
  message = 'Insert Cash ($25), then pull the lever!';
  gamesPlayed = 0;
  wins = 0;
  losses = 0;
  private spinTimer?: ReturnType<typeof setInterval>;

  constructor(
    private userData: UserDataService,
    private sfx: SoundEffectsService,
    private achievements: AchievementsService
  ) {
    this.showInstructions = !this.userData.shouldSkipInstructions('slotMachine');
    this.bestChips = Math.max(1000, this.userData.getHighScore('slotMachine'));
    this.gamesPlayed = this.userData.getStat('slotPlayed');
    this.wins = this.userData.getStat('slotWins');
    this.losses = this.userData.getStat('slotLosses');
  }

  ngOnDestroy(): void {
    if (this.spinTimer) clearInterval(this.spinTimer);
  }

  insertCash(): void {
    if (this.spinning || this.cashInserted) return;
    if (this.chips < this.spinCost) this.chips = 1000;
    this.chips -= this.spinCost;
    this.cashInserted = true;
    this.message = 'Cash inserted! Pull the lever on the right!';
    this.sfx.playScore();
  }

  pullLever(): void {
    if (this.spinning || !this.cashInserted) return;
    this.cashInserted = false;
    this.spinning = true;
    this.leverPulled = true;
    this.message = 'Spinning...';
    this.sfx.playFlip();

    setTimeout(() => {
      this.leverPulled = false;
    }, 340);

    let ticks = 0;
    this.spinTimer = setInterval(() => {
      this.reels = this.reels.map(
        () => this.symbols[Math.floor(Math.random() * this.symbols.length)]
      );
      ticks++;
      if (ticks >= 14) {
        clearInterval(this.spinTimer);
        this.spinning = false;
        this.evaluate();
      }
    }, 65);
  }

  private evaluate(): void {
    const [a, b, c] = this.reels;
    this.gamesPlayed = this.userData.incrementStat('slotPlayed');
    if (a === b && b === c) {
      const mult = a === 'seven' ? 20 : 10;
      const win = this.spinCost * mult;
      this.chips += win;
      this.wins = this.userData.incrementStat('slotWins');
      this.message = `JACKPOT! Won $${win}!`;
      this.sfx.playWin();
    } else if (a === b || b === c || a === c) {
      const win = this.spinCost * 2;
      this.chips += win;
      this.wins = this.userData.incrementStat('slotWins');
      this.message = `Pair! Won $${win}!`;
      this.sfx.playScore();
    } else {
      this.losses = this.userData.incrementStat('slotLosses');
      this.message = 'No match — try again!';
      this.sfx.playGameOver();
    }
    if (this.chips >= 1000000) this.achievements.trackEvent('millionaire');
    if (this.chips > this.bestChips) {
      this.bestChips = this.chips;
      this.userData.setHighScore('slotMachine', this.bestChips);
    }
  }
}
