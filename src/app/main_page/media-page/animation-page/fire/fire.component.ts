import { AfterViewInit, Component, ElementRef, OnDestroy, ViewChild } from '@angular/core';

@Component({
  selector: 'app-fire',
  standalone: true,
  templateUrl: './fire.component.html',
  styleUrl: './fire.component.scss'
})
export class FireComponent implements AfterViewInit, OnDestroy {
  @ViewChild('fireCanvas') canvasRef?: ElementRef<HTMLCanvasElement>;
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
    const rect = (x: number, y: number, w: number, h: number, colors: string[], step = 2) => {
      for (let py = Math.floor(y); py < Math.floor(y + h); py += step) {
        for (let px = Math.floor(x); px < Math.floor(x + w); px += step) {
          bg.fillStyle = pick(colors);
          bg.fillRect(px, py, step, step);
        }
      }
    };

    // 1. Paneled oak & mahogany wood beam background
    const panelPalettes = [
      ['#2c1610', '#331a13', '#26120d'],
      ['#381d14', '#402218', '#301811'],
      ['#321912', '#3a1e16', '#2a140e']
    ];
    for (let px = 0; px < W; px += 16) {
      rect(px, 0, 15, H, panelPalettes[(px / 16) % panelPalettes.length]);
      rect(px + 15, 0, 1, H, ['#1a0c08', '#140906'], 1);
    }
    rect(0, 0, W, 10, ['#472518', '#522c1d', '#3d1f14']);
    rect(0, 84, W, 6, ['#472518', '#522c1d', '#3d1f14']);
    rect(0, 10, W, 2, ['#24110b', '#1c0d08']);
    rect(0, 90, W, 2, ['#24110b', '#1c0d08']);

    // 2. Brick chimney breast
    rect(68, 0, 184, 158, ['#3b1d1a', '#321815', '#44221e']);
    for (let by = 4; by < 156; by += 10) {
      const offset = (Math.floor(by / 10) % 2) * 10;
      for (let bx = 70 + offset; bx < 250; bx += 20) {
        const bw = Math.min(17, 250 - bx);
        if (bw > 0) {
          rect(bx, by, bw, 7, ['#6b2d26', '#54221c', '#7a352d']);
        }
      }
    }

    // 3. Wooden mantel
    rect(58, 52, 204, 10, ['#3d2516', '#4a2d1b']);
    rect(60, 52, 200, 7, ['#5c3a21', '#694327', '#4f311b']);
    rect(60, 52, 200, 2, ['#7a4e2d', '#875733']);

    // 4. Firebox opening with non-uniform dark gray round stones
    rect(92, 68, 136, 90, ['#101214', '#14171a', '#0c0e10']);
    const stoneShades = [
      ['#1c2024', '#22272c', '#171a1e'],
      ['#24292e', '#2b3137', '#1e2227'],
      ['#2e343b', '#353c44', '#272c32']
    ];
    for (let sy = 70; sy < 154; sy += 9) {
      let sx = 94 + Math.floor(Math.random() * 5);
      while (sx < 222) {
        const w = 7 + Math.floor(Math.random() * 7);
        const h = 6 + Math.floor(Math.random() * 4);
        const ry = sy + Math.floor((Math.random() - 0.5) * 3);
        const rw = Math.min(w, 226 - sx);
        const pal = stoneShades[Math.floor(Math.random() * stoneShades.length)];
        rect(sx + 1, ry, Math.max(1, rw - 2), h, pal, 1);
        rect(sx, ry + 1, rw, Math.max(1, h - 2), pal, 1);
        rect(sx + 2, ry + 1, Math.max(1, Math.floor(rw * 0.5)), 1, ['#383e45', '#434a52'], 1);
        sx += w + 2 + Math.floor(Math.random() * 2);
      }
    }

    // 5. Stone hearth base
    rect(52, 158, 216, 22, ['#34383d', '#2c3035', '#3c4147']);
    rect(54, 158, 212, 6, ['#4a4e54', '#545960', '#41454b']);

    // 6. Left side: framed octopus painting + pixel bookshelf
    rect(14, 18, 34, 24, ['#8c5e3c', '#7a5133', '#9c6a45']);
    rect(17, 21, 28, 18, ['#1d3557', '#162944', '#23416b']);
    rect(27, 24, 8, 6, ['#e76f51', '#f4845f', '#d65f42'], 1);
    rect(25, 30, 2, 5, ['#e76f51', '#d65f42'], 1);
    rect(28, 30, 2, 6, ['#e76f51', '#f4845f'], 1);
    rect(31, 30, 2, 6, ['#e76f51', '#d65f42'], 1);
    rect(34, 30, 2, 5, ['#e76f51', '#f4845f'], 1);
    bg.fillStyle = '#000000';
    bg.fillRect(29, 26, 1, 1);
    bg.fillRect(32, 26, 1, 1);

    rect(10, 86, 40, 94, ['#4a2c18', '#3d2413', '#57341d']);
    rect(13, 92, 34, 22, ['#261409', '#1e0f07']);
    rect(13, 120, 34, 22, ['#261409', '#1e0f07']);
    rect(13, 148, 34, 22, ['#261409', '#1e0f07']);
    const bookPalettes = [
      ['#dc2f02', '#e85d04', '#b82500'],
      ['#2a9d8f', '#34b3a4', '#218276'],
      ['#e9c46a', '#f4d58d', '#d4ae52'],
      ['#457b9d', '#548eb3', '#386785'],
      ['#9b5de5', '#ad76ed', '#8346cc']
    ];
    for (let row = 0; row < 3; row++) {
      for (let b = 0; b < 6; b++) {
        const bx = 15 + b * 5;
        const by = 96 + row * 28;
        rect(bx, by, 4, 18, bookPalettes[(row * 3 + b) % bookPalettes.length], 1);
        rect(bx + 1, by + 3, 2, 6, ['#fefae0', '#faedcd'], 1);
        rect(bx + 1, by + 11, 2, 4, ['#fefae0', '#faedcd'], 1);
      }
    }

    // 7. Right side: floor lamp + potted plant at bottom
    rect(302, 58, 3, 118, ['#d4a373', '#c29161'], 1);
    rect(294, 176, 19, 4, ['#d4a373', '#b88656'], 1);
    rect(292, 38, 23, 20, ['#fefae0', '#faedcd', '#fcf6bd']);

    rect(274, 158, 18, 22, ['#b5651d', '#a15817', '#c77226']);
    rect(272, 156, 22, 4, ['#8c4a12', '#783e0d'], 1);
    rect(280, 136, 6, 20, ['#2d6a4f', '#245740', '#367d5d']);
    rect(273, 142, 8, 10, ['#2d6a4f', '#367d5d']);
    rect(285, 140, 8, 12, ['#2d6a4f', '#245740']);
    rect(278, 132, 10, 6, ['#40916c', '#52b788']);

    // 8. Knick-knacks on mantel
    rect(72, 44, 10, 8, ['#b5651d', '#9e5616'], 1);
    rect(73, 38, 8, 6, ['#52b788', '#40916c'], 1);
    rect(75, 35, 4, 3, ['#52b788', '#74c69d'], 1);
    rect(96, 38, 5, 14, ['#457b9d', '#386785'], 1);
    rect(102, 40, 5, 12, ['#e76f51', '#d65f42'], 1);
    rect(148, 34, 24, 18, ['#3d2516', '#4a2d1b']);
    rect(152, 30, 16, 4, ['#3d2516', '#4a2d1b']);
    rect(154, 36, 12, 12, ['#fefae0', '#faedcd']);
    bg.fillStyle = '#000000';
    bg.fillRect(159, 38, 2, 5);
    bg.fillRect(159, 42, 4, 2);
    rect(200, 48, 10, 4, ['#d4a373', '#c29161'], 1);
    rect(203, 39, 4, 9, ['#fefae0', '#faedcd'], 1);
    rect(204, 35, 2, 4, ['#ffba08', '#ffd166'], 1);
    rect(228, 37, 14, 15, ['#d4a373', '#c29161'], 1);
    rect(230, 39, 10, 11, ['#8ecae6', '#72b5d4'], 1);

    // 9. Cylindrical logs
    const drawCylindricalLog = (x: number, y: number, w: number, h: number) => {
      rect(x, y + h - 3, w, 3, ['#331c0e', '#261409'], 1);
      rect(x, y + 2, w, h - 5, ['#4a2c18', '#59361e', '#3d2413'], 1);
      rect(x, y, w, 2, ['#6b4226', '#7a4c2c'], 1);
      rect(x - 2, y + 1, 4, h - 2, ['#8c5e3c', '#7a5133'], 1);
      rect(x - 1, y + 2, 2, h - 4, ['#c49a6c', '#d4ab7d'], 1);
      rect(x + w - 2, y + 1, 4, h - 2, ['#8c5e3c', '#7a5133'], 1);
      rect(x + w - 1, y + 2, 2, h - 4, ['#c49a6c', '#d4ab7d'], 1);
    };
    drawCylindricalLog(116, 146, 88, 10);
    drawCylindricalLog(126, 138, 68, 9);

    const particles: { x: number; y: number; vy: number; life: number; max: number }[] = [];
    const palette = ['#fff3b0', '#ffba08', '#f48c06', '#dc2f02', '#6a040f'];

    const loop = () => {
      ctx.drawImage(bgCanvas, 0, 0);

      for (let i = 0; i < 12; i++) {
        particles.push({
          x: 160 + Math.floor((Math.random() - 0.5) * 58),
          y: 142,
          vy: 0.9 + Math.random() * 1.8,
          life: 0,
          max: 42 + Math.floor(Math.random() * 42)
        });
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.y -= p.vy;
        p.x += Math.round((Math.random() - 0.5) * 1.2);
        p.life++;
        const t = p.life / p.max;
        if (t >= 1) {
          particles.splice(i, 1);
          continue;
        }
        const colorIdx = Math.min(palette.length - 1, Math.floor(t * palette.length));
        const size = t < 0.4 ? 6 : t < 0.75 ? 4 : 3;
        ctx.fillStyle = palette[colorIdx];
        ctx.fillRect(Math.floor(p.x), Math.floor(p.y), size, size);
      }

      this.animId = requestAnimationFrame(loop);
    };
    this.animId = requestAnimationFrame(loop);
  }

  ngOnDestroy(): void {
    cancelAnimationFrame(this.animId);
  }
}
