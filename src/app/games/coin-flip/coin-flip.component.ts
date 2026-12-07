import { Component, HostListener } from '@angular/core';

@Component({
  selector: 'app-coin-flip',
  standalone: true,
  imports: [],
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
    this.coins = this.coins.map(
      () => this.directions[Math.floor(Math.random() * this.directions.length)]
    );
    this.flipping = true;
    setTimeout(() => {
      const isHeads = Math.random() < 0.5;
      this.result = isHeads ? 'HEADS' : 'TAILS';
      if (isHeads) {
        this.headsCount++;
      } else {
        this.tailsCount++;
      }
      this.flipping = false;
    }, 600);
  }
}
