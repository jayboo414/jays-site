import { AfterViewInit, Component, ElementRef, OnDestroy, ViewChild } from '@angular/core';

@Component({
  selector: 'app-galaxy',
  standalone: true,
  templateUrl: './galaxy.component.html',
  styleUrl: './galaxy.component.scss'
})
export class GalaxyComponent implements AfterViewInit, OnDestroy {
  @ViewChild('galaxyCanvas') canvasRef?: ElementRef<HTMLCanvasElement>;
  private animId = 0;

  ngAfterViewInit(): void {
    const canvas = this.canvasRef?.nativeElement;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 320;
    const H = 180;
    canvas.width = W;
    canvas.height = H;
    ctx.imageSmoothingEnabled = false;

    const palette = ['#ffffff', '#a5b4fc', '#f0abfc', '#7dd3fc', '#fde68a', '#fbcfe8'];
    const stars = Array.from({ length: 520 }, (_, i) => {
      const arm = i % 3;
      const radius = 6 + Math.random() * 82;
      const angle = (arm * Math.PI * 2) / 3 + radius * 0.045 + (Math.random() - 0.5) * 0.55;
      return {
        angle,
        radius,
        speed: 0.003 + (1 - radius / 88) * 0.008,
        size: Math.random() > 0.88 ? 3 : Math.random() > 0.65 ? 2 : 1,
        color: palette[i % palette.length]
      };
    });

    const bgStars = Array.from({ length: 260 }, (_, i) => ({
      x: Math.floor(Math.random() * W),
      y: Math.floor(Math.random() * H),
      size: Math.random() > 0.9 ? 4 : Math.random() > 0.72 ? 3 : Math.random() > 0.4 ? 2 : 1,
      phase: Math.random() * Math.PI * 2,
      speed: 0.03 + Math.random() * 0.08,
      color: palette[i % palette.length]
    }));

    // Milky Way background spiral dust motes
    const milkyWay = Array.from({ length: 320 }, (_, i) => {
      const arm = i % 2;
      const r = 15 + Math.random() * 145;
      const a = arm * Math.PI + r * 0.025 + (Math.random() - 0.5) * 0.8;
      return {
        x: Math.floor(W / 2 + Math.cos(a) * r * 1.3),
        y: Math.floor(H / 2 + Math.sin(a) * r * 0.55),
        size: Math.random() > 0.5 ? 2 : 1,
        color: i % 3 === 0 ? 'rgba(165, 180, 252, 0.16)' : i % 3 === 1 ? 'rgba(240, 171, 252, 0.13)' : 'rgba(125, 211, 252, 0.14)'
      };
    });

    const meteors = Array.from({ length: 14 }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      vx: 3.2 + Math.random() * 2.8,
      vy: 1.4 + Math.random() * 1.6,
      isAsteroid: Math.random() > 0.55
    }));

    let rocketX = -20;
    let ufoX = W + 20;
    let tick = 0;

    const drawPlanet = (x: number, y: number, r: number, color: string, ring?: string) => {
      for (let dy = -r; dy <= r; dy++) {
        const hw = Math.floor(Math.sqrt(r * r - dy * dy));
        ctx.fillStyle = color;
        ctx.fillRect(Math.floor(x - hw), Math.floor(y + dy), hw * 2, 1);
      }
      if (ring) {
        ctx.fillStyle = ring;
        ctx.fillRect(Math.floor(x - r * 1.6), Math.floor(y), Math.floor(r * 3.2), 2);
      }
    };

    const drawRocket = (x: number, y: number) => {
      const rx = Math.floor(x);
      const ry = Math.floor(y);
      ctx.fillStyle = tick % 4 < 2 ? '#ffbe0b' : '#fb5607';
      ctx.fillRect(rx - 6, ry + 1, 5, 3); // exhaust
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(rx, ry, 10, 5); // body
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(rx + 10, ry + 1, 3, 3); // nose
      ctx.fillRect(rx, ry - 2, 3, 2); // top fin
      ctx.fillRect(rx, ry + 5, 3, 2); // bottom fin
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(rx + 5, ry + 1, 2, 2); // window
    };

    const drawUfo = (x: number, y: number) => {
      const ux = Math.floor(x);
      const uy = Math.floor(y);
      ctx.fillStyle = '#7dd3fc';
      ctx.fillRect(ux + 3, uy - 3, 8, 3); // dome
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(ux, uy, 14, 4); // saucer
      ctx.fillStyle = tick % 10 < 5 ? '#4ade80' : '#facc15';
      ctx.fillRect(ux + 2, uy + 2, 2, 1);
      ctx.fillRect(ux + 6, uy + 2, 2, 1);
      ctx.fillRect(ux + 10, uy + 2, 2, 1);
    };

    const loop = () => {
      tick++;
      ctx.fillStyle = '#050510';
      ctx.fillRect(0, 0, W, H);

      // Milky Way spirals in the background
      for (const m of milkyWay) {
        ctx.fillStyle = m.color;
        ctx.fillRect(m.x, m.y, m.size, m.size);
      }

      // Twinkling background stars of varied sizes & colors
      for (const b of bgStars) {
        b.phase += b.speed;
        const bright = Math.sin(b.phase) > 0;
        ctx.fillStyle = bright ? b.color : '#334155';
        if (b.size === 4 && bright) {
          ctx.fillRect(b.x - 2, b.y, 5, 1);
          ctx.fillRect(b.x, b.y - 2, 1, 5);
          ctx.fillRect(b.x - 1, b.y - 1, 3, 3);
        } else if (b.size === 3 && bright) {
          ctx.fillRect(b.x - 1, b.y, 3, 1);
          ctx.fillRect(b.x, b.y - 1, 1, 3);
        } else {
          ctx.fillRect(b.x, b.y, b.size >= 3 ? 2 : b.size, b.size >= 3 ? 2 : b.size);
        }
      }

      // Floating planets in the back
      drawPlanet(42, 34 + Math.sin(tick * 0.02) * 2, 9, '#e07a5f', '#f4a261');
      drawPlanet(276, 42 + Math.cos(tick * 0.018) * 2, 7, '#4ea8de');
      drawPlanet(54, 142 + Math.sin(tick * 0.015) * 2, 6, '#9b5de5');

      // Base spinning galaxy (untouched)
      const cx = W / 2;
      const cy = H / 2;
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(cx - 3, cy - 2, 6, 4);

      for (const s of stars) {
        s.angle += s.speed;
        const x = Math.floor(cx + Math.cos(s.angle) * s.radius);
        const y = Math.floor(cy + Math.sin(s.angle) * s.radius * 0.62);
        ctx.fillStyle = s.color;
        ctx.fillRect(x, y, s.size, s.size);
      }

      // Fast meteors and asteroids
      for (const m of meteors) {
        m.x += m.vx;
        m.y += m.vy;
        if (m.x > W + 20 || m.y > H + 20) {
          m.x = -10 + Math.random() * 120;
          m.y = -10;
        }
        if (m.isAsteroid) {
          ctx.fillStyle = '#78716c';
          ctx.fillRect(Math.floor(m.x), Math.floor(m.y), 4, 3);
          ctx.fillStyle = '#a8a29e';
          ctx.fillRect(Math.floor(m.x), Math.floor(m.y), 2, 2);
        } else {
          ctx.fillStyle = '#fde047';
          ctx.fillRect(Math.floor(m.x), Math.floor(m.y), 2, 2);
          ctx.fillStyle = 'rgba(251, 146, 60, 0.7)';
          ctx.fillRect(Math.floor(m.x - 4), Math.floor(m.y - 2), 4, 1);
        }
      }

      // One rocket ship & one UFO
      rocketX = rocketX > W + 20 ? -24 : rocketX + 0.85;
      drawRocket(rocketX, 26 + Math.sin(tick * 0.05) * 4);

      ufoX = ufoX < -24 ? W + 24 : ufoX - 0.7;
      drawUfo(ufoX, 148 + Math.cos(tick * 0.06) * 5);

      this.animId = requestAnimationFrame(loop);
    };
    this.animId = requestAnimationFrame(loop);
  }

  ngOnDestroy(): void {
    cancelAnimationFrame(this.animId);
  }
}
