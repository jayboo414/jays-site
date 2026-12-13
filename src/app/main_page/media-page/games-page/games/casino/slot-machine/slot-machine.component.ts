import { Component, OnDestroy } from '@angular/core';
import { GameInstructionsComponent } from '../../../../../../misc/game-instructions/game-instructions.component';
import { MuteButtonComponent } from '../../../../../../misc/mute-button/mute-button.component';
import { SoundEffectsService } from '../../../../../../services/sound-effects.service';
import { UserDataService } from '../../../../../../services/user-data.service';

@Component({
  selector: 'app-slot-machine',
  standalone: true,
  imports: [GameInstructionsComponent, MuteButtonComponent],
  templateUrl: './slot-machine.component.html',
  styleUrl: './slot-machine.component.scss'
})
export class SlotMachineComponent implements OnDestroy {
  showInstructions = true;
  readonly symbols = ['🍒', '🍋', '🔔', '🍀', '💎', '7️⃣'];
  reels = ['🍒', '💎', '7️⃣'];
  chips = 1000;
  bestChips = 1000;
  readonly spinCost = 25;
  spinning = false;
  message = 'Pull SPIN to play ($25)';
  gamesPlayed = 0;
  wins = 0;
  losses = 0;
  private spinTimer?: ReturnType<typeof setInterval>;

  constructor(
    private userData: UserDataService,
    private sfx: SoundEffectsService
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

  spin(): void {
    if (this.spinning) return;
    if (this.chips < this.spinCost) this.chips = 1000;
    this.chips -= this.spinCost;
    this.spinning = true;
    this.message = 'Spinning...';
    this.sfx.playFlip();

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
      const mult = a === '7️⃣' ? 20 : 10;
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
    if (this.chips > this.bestChips) {
      this.bestChips = this.chips;
      this.userData.setHighScore('slotMachine', this.bestChips);
    }
  }
}
