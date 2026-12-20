import { AfterViewInit, Component, ElementRef, OnDestroy, ViewChild } from '@angular/core';

@Component({
  selector: 'app-conway',
  standalone: true,
  templateUrl: './conway.component.html',
  styleUrl: './conway.component.scss'
})
export class ConwayComponent implements AfterViewInit, OnDestroy {
  @ViewChild('conwayCanvas') canvasRef?: ElementRef<HTMLCanvasElement>;
  private animId = 0;

  ngAfterViewInit(): void {
    if (typeof window === 'undefined') return;
    const canvas = this.canvasRef?.nativeElement;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = (canvas.width = canvas.clientWidth || window.innerWidth);
    const H = (canvas.height = canvas.clientHeight || window.innerHeight);
    const cell = 8;
    const cols = Math.floor(W / cell);
    const rows = Math.floor(H / cell);

    // Half-density initial board (~27.5% alive)
    let grid = Array.from({ length: rows }, () =>
      Array.from({ length: cols }, () => (Math.random() < 0.2 ? 1 : 0))
    );
    let next = Array.from({ length: rows }, () => Array(cols).fill(0));

    const grad = ctx.createLinearGradient(0, 0, W, 0);
    grad.addColorStop(0, '#871fc3');
    grad.addColorStop(0.5, '#8e1c98');
    grad.addColorStop(1, '#ae2206');

    let tick = 0;

    const step = () => {
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          let neighbors = 0;
          for (let dr = -1; dr <= 1; dr++) {
            for (let dc = -1; dc <= 1; dc++) {
              if (dr === 0 && dc === 0) continue;
              const nr = (r + dr + rows) % rows;
              const nc = (c + dc + cols) % cols;
              neighbors += grid[nr][nc];
            }
          }
          const alive = grid[r][c] === 1;
          next[r][c] = alive ? (neighbors === 2 || neighbors === 3 ? 1 : 0) : neighbors === 3 ? 1 : 0;
        }
      }
      const tmp = grid;
      grid = next;
      next = tmp;
    };

    const loop = () => {
      if (document.hidden) {
        this.animId = requestAnimationFrame(loop);
        return;
      }
      tick++;
      if (tick % 9 === 0) {
        step();
      }

      ctx.fillStyle = '#0b0914';
      ctx.fillRect(0, 0, W, H);

      ctx.fillStyle = grad;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (grid[r][c]) {
            ctx.fillRect(c * cell, r * cell, cell - 1, cell - 1);
          }
        }
      }

      this.animId = requestAnimationFrame(loop);
    };
    this.animId = requestAnimationFrame(loop);
  }

  ngOnDestroy(): void {
    if (typeof window === 'undefined') return;
    cancelAnimationFrame(this.animId);
  }
}
