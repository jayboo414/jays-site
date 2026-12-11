import { AfterViewInit, Component, ElementRef, OnDestroy, ViewChild } from '@angular/core';

@Component({
  selector: 'app-snowy-cabin',
  standalone: true,
  templateUrl: './snowy-cabin.component.html',
  styleUrl: './snowy-cabin.component.scss'
})
export class SnowyCabinComponent implements AfterViewInit, OnDestroy {
  @ViewChild('snowCanvas') canvasRef?: ElementRef<HTMLCanvasElement>;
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

    // Offscreen static background for rich pixel-by-pixel color variation
    const bgCanvas = document.createElement('canvas');
    bgCanvas.width = W;
    bgCanvas.height = H;
    const bg = bgCanvas.getContext('2d')!;
    bg.imageSmoothingEnabled = false;

    const pick = (arr: string[]) => arr[Math.floor(Math.random() * arr.length)];
    const rect = (c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, colors: string[]) => {
      for (let py = Math.floor(y); py < Math.floor(y + h); py += 2) {
        for (let px = Math.floor(x); px < Math.floor(x + w); px += 2) {
          c.fillStyle = pick(colors);
          c.fillRect(px, py, 2, 2);
        }
      }
    };

    // 1. Textured night sky
    rect(bg, 0, 0, W, 55, ['#091124', '#0b132b', '#0e1836']);
    rect(bg, 0, 55, W, 45, ['#16203a', '#1c2541', '#212c4d']);
    rect(bg, 0, 100, W, 45, ['#263652', '#2b3a55', '#314361']);

    // Textured moon
    rect(bg, 256, 22, 16, 16, ['#fefae0', '#faedcd', '#fcf6bd']);
    rect(bg, 258, 20, 12, 20, ['#fefae0', '#faedcd']);

    // 2. Distant snow-capped mountains
    const drawMountain = (cx: number, peakY: number, halfW: number, baseY: number) => {
      for (let y = peakY; y < baseY; y += 2) {
        const t = (y - peakY) / (baseY - peakY);
        const hw = Math.floor(t * halfW);
        const isCap = t < 0.28 + Math.sin(y * 0.2) * 0.04;
        for (let x = cx - hw; x < cx + hw; x += 2) {
          const leftSlope = x < cx;
          if (isCap) {
            bg.fillStyle = leftSlope ? pick(['#f8fafc', '#e2e8f0']) : pick(['#cbd5e1', '#94a3b8']);
          } else {
            bg.fillStyle = leftSlope ? pick(['#334155', '#3f4f66']) : pick(['#1e293b', '#273549']);
          }
          bg.fillRect(x, y, 2, 2);
        }
      }
    };
    drawMountain(75, 42, 85, 142);
    drawMountain(175, 32, 95, 142);
    drawMountain(265, 48, 80, 142);

    // 3. Snowy ground with pixel variation
    rect(bg, 0, 140, W, 40, ['#cbd5e1', '#dce3ec', '#bfc9d6']);
    rect(bg, 0, 140, W, 4, ['#f8fafc', '#e2e8f0']);

    // 4. Forest in background + foreground pines
    const drawTree = (tx: number, ty: number, scale: number, isBg: boolean) => {
      rect(bg, tx - 2 * scale, ty, 4 * scale, 7 * scale, ['#3b2416', '#2b190e']);
      const greens = isBg ? ['#16382b', '#1b4332', '#122e23'] : ['#1b4332', '#235340', '#143628'];
      for (let i = 0; i < 3; i++) {
        const w = (18 - i * 4) * scale;
        const h = 8 * scale;
        const y = ty - (i + 1) * 7 * scale;
        rect(bg, tx - w / 2, y, w, h, greens);
        rect(bg, tx - w / 2, y, w, 2 * scale, ['#f8fafc', '#e2e8f0']);
      }
    };

    for (let i = 0; i < 18; i++) {
      drawTree(10 + i * 18 + (i % 3) * 3, 136 - (i % 2) * 3, 0.75, true);
    }
    drawTree(34, 138, 1.4, false);
    drawTree(68, 142, 1.15, false);
    drawTree(246, 140, 1.2, false);
    drawTree(284, 137, 1.5, false);

    // 5. Detailed multi-layered log cabin with framing, beams, columns & boards
    rect(bg, 184, 78, 8, 22, ['#5c3a21', '#4a2e19']); // chimney
    // Main roof with snow cap & overhanging eaves
    for (let row = 0; row < 26; row += 2) {
      const w = 14 + row * 3.4;
      rect(bg, 160 - w / 2, 82 + row, w, 2, row < 6 ? ['#f8fafc', '#e2e8f0'] : ['#3d2516', '#4a2d1b']);
    }
    // Main walls with horizontal board planks
    rect(bg, 118, 108, 84, 34, ['#6f4518', '#5e3a14', '#7d4f1d']);
    for (let by = 112; by < 142; by += 4) {
      bg.fillStyle = '#3d2516';
      bg.fillRect(118, by, 84, 1);
    }
    // Stone foundation
    rect(bg, 116, 140, 88, 6, ['#475569', '#64748b', '#334155']);
    // Corner & porch timber columns + top beam
    rect(bg, 118, 108, 4, 34, ['#3d2516', '#2e1b10']);
    rect(bg, 198, 108, 4, 34, ['#3d2516', '#2e1b10']);
    rect(bg, 146, 114, 4, 28, ['#3d2516', '#2e1b10']);
    rect(bg, 170, 114, 4, 28, ['#3d2516', '#2e1b10']);
    rect(bg, 116, 108, 88, 3, ['#2e1b10', '#3d2516']);
    // Porch gable & railing
    for (let row = 0; row < 10; row += 2) {
      const pw = 10 + row * 2.6;
      rect(bg, 160 - pw / 2, 104 + row, pw, 2, row < 4 ? ['#f8fafc', '#e2e8f0'] : ['#4a2d1b', '#3d2516']);
    }
    // Framed door
    rect(bg, 154, 120, 12, 22, ['#2e1b10', '#3d2516']);
    rect(bg, 156, 122, 8, 18, ['#5c3a21', '#4a2e19']);
    bg.fillStyle = '#fbbf24';
    bg.fillRect(162, 130, 2, 2);
    // Framed windows with mullions
    const drawWindow = (wx: number, wy: number) => {
      rect(bg, wx - 2, wy - 2, 16, 16, ['#2e1b10', '#3d2516']);
      rect(bg, wx, wy, 12, 12, ['#ffbe0b', '#ffd166']);
      bg.fillStyle = '#3d2516';
      bg.fillRect(wx + 5, wy, 2, 12);
      bg.fillRect(wx, wy + 5, 12, 2);
    };
    drawWindow(127, 118);
    drawWindow(181, 118);

    // 5b. Christmas tree on the right side with ornaments & presents
    const xmasX = 264;
    const xmasY = 148;
    rect(bg, xmasX - 3, xmasY - 8, 6, 8, ['#4a2e19', '#3b2416']); // trunk
    for (let i = 0; i < 4; i++) {
      const w = 34 - i * 7;
      const y = xmasY - 14 - i * 10;
      rect(bg, xmasX - w / 2, y, w, 10, ['#14532d', '#166534', '#15803d']);
    }
    // Star on top
    bg.fillStyle = '#fde047';
    bg.fillRect(xmasX - 1, xmasY - 51, 3, 5);
    bg.fillRect(xmasX - 2, xmasY - 49, 5, 2);
    // Round colorful ornaments
    const ornaments = [
      [xmasX - 8, xmasY - 16, '#ef4444'],
      [xmasX + 6, xmasY - 18, '#3b82f6'],
      [xmasX - 2, xmasY - 24, '#fbbf24'],
      [xmasX + 5, xmasY - 28, '#ec4899'],
      [xmasX - 6, xmasY - 33, '#a855f7'],
      [xmasX + 2, xmasY - 38, '#ef4444']
    ] as const;
    for (const [ox, oy, oc] of ornaments) {
      bg.fillStyle = oc;
      bg.fillRect(ox, oy, 3, 3);
    }
    // Presents underneath
    const presents = [
      [xmasX - 16, xmasY - 6, 10, 7, '#ef4444', '#fde047'],
      [xmasX - 4, xmasY - 5, 9, 6, '#3b82f6', '#ffffff'],
      [xmasX + 7, xmasY - 7, 11, 8, '#22c55e', '#ef4444']
    ] as const;
    for (const [px, py, pw, ph, boxC, ribC] of presents) {
      bg.fillStyle = boxC;
      bg.fillRect(px, py, pw, ph);
      bg.fillStyle = ribC;
      bg.fillRect(px + Math.floor(pw / 2), py, 1, ph);
      bg.fillRect(px, py + Math.floor(ph / 2), pw, 1);
    }

    // 6. Non-uniform round stone path from the door
    let pathY = 146;
    while (pathY < H - 2) {
      const centerX = 160 + Math.sin((pathY - 146) * 0.14) * 14;
      const count = 2 + (pathY % 2);
      for (let i = 0; i < count; i++) {
        const sx = Math.floor(centerX + (i - (count - 1) / 2) * 9 + (Math.random() - 0.5) * 4);
        const sw = 5 + Math.floor(Math.random() * 5);
        const sh = 4 + Math.floor(Math.random() * 3);
        const shade = pick(['#475569', '#64748b', '#334155']);
        bg.fillStyle = shade;
        bg.fillRect(sx + 1, pathY, sw - 2, sh);
        bg.fillRect(sx, pathY + 1, sw, sh - 2);
        bg.fillStyle = '#94a3b8';
        bg.fillRect(sx + 1, pathY + 1, Math.max(1, Math.floor(sw * 0.45)), 1);
      }
      pathY += 6 + Math.floor(Math.random() * 3);
    }

    const shapes = ['dot', 'plus', 'star'] as const;
    const flakes = Array.from({ length: 500 }, (_, i) => ({
      x: Math.floor(Math.random() * W),
      y: Math.floor(Math.random() * H),
      speed: 0.6 + Math.random() * 1.6,
      drift: (Math.random() - 0.35) * 1.4,
      phase: Math.random() * Math.PI * 2,
      shape: shapes[i % shapes.length]
    }));
    let tick = 0;

    const smoke = Array.from({ length: 18 }, (_, i) => ({
      x: 186,
      y: 82 - i * 4,
      life: i * 4
    }));

    const loop = () => {
      tick++;
      ctx.drawImage(bgCanvas, 0, 0);
      const gust = Math.sin(tick * 0.03) * 1.4 + Math.cos(tick * 0.07) * 0.7;

      // Smoke
      for (const s of smoke) {
        s.y -= 0.35;
        s.x += Math.sin(s.life * 0.1) * 0.25;
        s.life++;
        if (s.y < 20) {
          s.y = 82;
          s.x = 186;
          s.life = 0;
        }
        ctx.fillStyle = 'rgba(226, 232, 240, 0.5)';
        ctx.fillRect(Math.floor(s.x), Math.floor(s.y), 4, 4);
      }

      // Different snow shapes
      ctx.fillStyle = '#ffffff';
      for (const f of flakes) {
        const fx = Math.floor(f.x);
        const fy = Math.floor(f.y);
        if (f.shape === 'plus') {
          ctx.fillRect(fx - 1, fy, 3, 1);
          ctx.fillRect(fx, fy - 1, 1, 3);
        } else if (f.shape === 'star') {
          ctx.fillRect(fx - 2, fy, 5, 1);
          ctx.fillRect(fx, fy - 2, 1, 5);
          ctx.fillRect(fx - 1, fy - 1, 3, 3);
        } else {
          ctx.fillRect(fx, fy, 2, 2);
        }
        f.y += f.speed + Math.abs(gust) * 0.25;
        f.x += f.drift + gust + Math.sin(tick * 0.1 + f.phase) * 0.6;
        if (f.y >= H) {
          f.y = 0;
          f.x = Math.floor(Math.random() * W);
        }
        if (f.x < 0) f.x = W - 1;
        if (f.x >= W) f.x = 0;
      }

      this.animId = requestAnimationFrame(loop);
    };
    this.animId = requestAnimationFrame(loop);
  }

  ngOnDestroy(): void {
    cancelAnimationFrame(this.animId);
  }
}
