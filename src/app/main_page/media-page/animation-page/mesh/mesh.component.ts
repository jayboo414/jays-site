import { AfterViewInit, Component, ElementRef, OnDestroy, ViewChild } from '@angular/core';

interface MeshNode {
  ox: number;
  oy: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
}

interface Ripple {
  x: number;
  y: number;
  r: number;
  alpha: number;
}

@Component({
  selector: 'app-mesh',
  standalone: true,
  templateUrl: './mesh.component.html',
  styleUrl: './mesh.component.scss'
})
export class MeshComponent implements AfterViewInit, OnDestroy {
  @ViewChild('meshCanvas') canvasRef?: ElementRef<HTMLCanvasElement>;
  showHint = true;
  private animId = 0;
  private mouseX = -9999;
  private mouseY = -9999;
  private ripples: Ripple[] = [];

  ngAfterViewInit(): void {
    if (typeof window === 'undefined') return;
    const canvas = this.canvasRef?.nativeElement;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = (canvas.width = canvas.clientWidth || window.innerWidth);
    const H = (canvas.height = canvas.clientHeight || window.innerHeight);

    const spacing = 36;
    const cols = Math.ceil(W / spacing) + 1;
    const rows = Math.ceil(H / spacing) + 1;
    const nodes: MeshNode[] = [];

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const ox = c * spacing;
        const oy = r * spacing;
        nodes.push({ ox, oy, x: ox, y: oy, vx: 0, vy: 0 });
      }
    }

    const grad = ctx.createLinearGradient(0, 0, W, 0);
    grad.addColorStop(0, '#871fc3');
    grad.addColorStop(0.5, '#8e1c98');
    grad.addColorStop(1, '#ae2206');

    const loop = () => {
      if (document.hidden) {
        this.animId = requestAnimationFrame(loop);
        return;
      }
      ctx.fillStyle = '#090612';
      ctx.fillRect(0, 0, W, H);

      // Update ripples
      for (let i = this.ripples.length - 1; i >= 0; i--) {
        const rp = this.ripples[i];
        rp.r += 7;
        rp.alpha -= 0.018;
        if (rp.alpha <= 0) {
          this.ripples.splice(i, 1);
          continue;
        }
        ctx.strokeStyle = `rgba(255, 255, 255, ${rp.alpha * 0.7})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Physics: spring back + mouse distortion + ripple wave push
      for (const n of nodes) {
        n.vx += (n.ox - n.x) * 0.03;
        n.vy += (n.oy - n.y) * 0.03;

        const mdx = n.x - this.mouseX;
        const mdy = n.y - this.mouseY;
        const mDist = Math.hypot(mdx, mdy);
        if (mDist > 0 && mDist < 140) {
          const force = ((140 - mDist) / 140) * 3.5;
          n.vx += (mdx / mDist) * force;
          n.vy += (mdy / mDist) * force;
        }

        for (const rp of this.ripples) {
          const rdx = n.x - rp.x;
          const rdy = n.y - rp.y;
          const rDist = Math.hypot(rdx, rdy);
          if (Math.abs(rDist - rp.r) < 28 && rDist > 0) {
            const waveForce = rp.alpha * 4.5;
            n.vx += (rdx / rDist) * waveForce;
            n.vy += (rdy / rDist) * waveForce;
          }
        }

        n.vx *= 0.84;
        n.vy *= 0.84;
        n.x += n.vx;
        n.y += n.vy;
      }

      // Draw mesh edges with site gradient
      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const idx = r * cols + c;
          const n = nodes[idx];
          if (c + 1 < cols) {
            const right = nodes[idx + 1];
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(right.x, right.y);
          }
          if (r + 1 < rows) {
            const down = nodes[idx + cols];
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(down.x, down.y);
          }
          if (c + 1 < cols && r + 1 < rows) {
            const diag = nodes[idx + cols + 1];
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(diag.x, diag.y);
          }
        }
      }
      ctx.stroke();

      // Draw nodes
      ctx.fillStyle = '#ffffff';
      for (const n of nodes) {
        ctx.fillRect(n.x - 1.5, n.y - 1.5, 3, 3);
      }

      this.animId = requestAnimationFrame(loop);
    };
    this.animId = requestAnimationFrame(loop);
  }

  onMouseMove(event: MouseEvent): void {
    const canvas = this.canvasRef?.nativeElement;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    this.mouseX = event.clientX - rect.left;
    this.mouseY = event.clientY - rect.top;
  }

  onMouseLeave(): void {
    this.mouseX = -9999;
    this.mouseY = -9999;
  }

  onClick(event: MouseEvent): void {
    this.showHint = false;
    const canvas = this.canvasRef?.nativeElement;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    this.ripples.push({
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
      r: 4,
      alpha: 1
    });
  }

  ngOnDestroy(): void {
    if (typeof window === 'undefined') return;
    cancelAnimationFrame(this.animId);
  }
}
