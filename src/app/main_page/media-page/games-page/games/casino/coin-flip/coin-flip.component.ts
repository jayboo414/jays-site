import { Component, HostListener } from '@angular/core';
import { UserDataService } from '../../../../../../services/user-data.service';
import { MuteButtonComponent } from '../../../../../../misc/mute-button/mute-button.component';
import { SoundEffectsService } from '../../../../../../services/sound-effects.service';
import { GameInstructionsComponent } from '../../../../../../misc/game-instructions/game-instructions.component';

@Component({
  selector: 'app-coin-flip',
  standalone: true,
  imports: [GameInstructionsComponent, MuteButtonComponent],
  templateUrl: './coin-flip.component.html',
  styleUrl: './coin-flip.component.scss'
})
export class CoinFlipComponent {
  private readonly directions = ['flip-x', 'flip-y', 'flip-x-rev', 'flip-y-rev'];
  coins: string[] = Array(330).fill('flip-x');
  result: 'HEADS' | 'TAILS' | null = null;
  flipping = false;
  headsCount = 0;
  tailsCount = 0;
  showInstructions = true;

  constructor(
    private userData: UserDataService,
    private sfx: SoundEffectsService
  ) {
    this.showInstructions = !this.userData.shouldSkipInstructions('coinFlip');
    this.headsCount = this.userData.getStat('coinFlipHeads');
    this.tailsCount = this.userData.getStat('coinFlipTails');
  }

  pct(count: number): string {
    const total = this.headsCount + this.tailsCount;
    return total === 0 ? '0%' : `${Math.round((count / total) * 100)}%`;
  }

  @HostListener('window:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent): void {
    if (event.ctrlKey || event.metaKey || event.altKey) {
      return;
    }
    event.preventDefault();
    this.flip();
  }

  flip(): void {
    if (this.flipping) {
      return;
    }
    this.sfx.playFlip();
    this.coins = this.coins.map(
      () => this.directions[Math.floor(Math.random() * this.directions.length)]
    );
    this.flipping = true;
    setTimeout(() => {
      const isHeads = Math.random() < 0.5;
      this.result = isHeads ? 'HEADS' : 'TAILS';
      if (isHeads) {
        this.headsCount = this.userData.incrementStat('coinFlipHeads');
      } else {
        this.tailsCount = this.userData.incrementStat('coinFlipTails');
      }
      this.flipping = false;
    }, 600);
  }
}
