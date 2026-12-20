import { Component } from '@angular/core';

@Component({
  selector: 'app-loading',
  standalone: true,
  templateUrl: './loading.component.html',
  styleUrl: './loading.component.scss'
})
export class LoadingComponent {
  private randomColor(): string {
    return `hsl(${Math.floor(Math.random() * 360)}, 90%, 60%)`;
  }

  readonly cells = Array.from({ length: 64 }, (_, i) => {
    const row = Math.floor(i / 8);
    const col = i % 8;
    const isBar = (row + col) % 3 === 1;
    return {
      id: i,
      isBar,
      barVariant: (row + col) % 4,
      variant: (col + row * 3) % 8,
      rowVariant: row,
      c1: this.randomColor(),
      c2: this.randomColor(),
      dur: (0.65 + ((i * 7) % 13) * 0.12).toFixed(2) + 's',
      fillDelay: ((row + col) * 0.09).toFixed(2) + 's',
      dir: i % 2 === 0 ? 'normal' : 'reverse'
    };
  });
}
