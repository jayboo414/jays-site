import { AfterViewInit, Component, ElementRef, HostListener, ViewChild } from '@angular/core';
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
export class CoinFlipComponent implements AfterViewInit {
  @ViewChild('coinsLayer') coinsLayerRef?: ElementRef<HTMLDivElement>;
  private readonly directions = ['flip-x', 'flip-y', 'flip-x-rev', 'flip-y-rev'];
  cols = 18;
  rows = 12;
  coins: string[] = Array(216).fill('flip-x');
  result: 'HEADS' | 'TAILS' | null = null;
  flipping = false;
  headsCount = 0;
  tailsCount = 0;
  showInstructions = true;
  simpleUi = false;

  constructor(
    private userData: UserDataService,
    private sfx: SoundEffectsService
  ) {
    this.showInstructions = !this.userData.shouldSkipInstructions('coinFlip');
    this.headsCount = this.userData.getStat('coinFlipHeads');
    this.tailsCount = this.userData.getStat('coinFlipTails');
  }

  ngAfterViewInit(): void {
    this.updateGridSize();
  }

  @HostListener('window:resize')
  onResize(): void {
    this.updateGridSize();
  }

  private updateGridSize(): void {
    const el = this.coinsLayerRef?.nativeElement;
    if (!el) return;
    const w = el.clientWidth;
    const h = el.clientHeight;
    if (w <= 0 || h <= 0) return;
    this.cols = Math.max(4, Math.floor(w / 54));
    this.rows = Math.max(4, Math.floor(h / 54));
    const total = this.cols * this.rows;
    if (this.coins.length !== total) {
      this.coins = Array.from({ length: total }, () => this.directions[Math.floor(Math.random() * this.directions.length)]);
    }
  }

  isLetterCoin(index: number): boolean {
    const r = Math.floor(index / this.cols);
    const c = index % this.cols;
    return (r + c) % 2 === 0;
  }

  toggleSimpleUi(event: Event): void {
    event.stopPropagation();
    this.simpleUi = !this.simpleUi;
    if (!this.simpleUi) {
      setTimeout(() => this.updateGridSize(), 0);
    }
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
    if (this.simpleUi) {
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
      }, 450);
      return;
    }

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
    }, 850);
  }
}
