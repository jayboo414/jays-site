import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-casino-card',
  standalone: true,
  templateUrl: './casino-card.component.html',
  styleUrl: './casino-card.component.scss'
})
export class CasinoCardComponent {
  @Input() rank = 'A';
  @Input() suit = '♠';
  @Input() faceDown = false;
  @Input() selected = false;
  @Input() compact = false;

  get isRed(): boolean {
    return this.suit === '♥' || this.suit === '♦';
  }

  get isCourt(): boolean {
    return this.rank === 'J' || this.rank === 'Q' || this.rank === 'K' || this.rank === 'A';
  }
}
