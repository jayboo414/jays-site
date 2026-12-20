import { isPlatformBrowser } from '@angular/common';
import {
  AfterViewInit,
  Component,
  ElementRef,
  Inject,
  OnDestroy,
  PLATFORM_ID,
  ViewChild
} from '@angular/core';

interface Star {
  x: number;
  y: number;
  phase: number;
  color: string;
}

interface BumperCar {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  trim: string;
  hatColor: string;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  life: number;
  maxLife: number;
}

interface Firework {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  life: number;
  maxLife: number;
}

interface Visitor {
  x: number;
  y: number;
  dir: number;
  speed: number;
  shirt: string;
  pants: string;
  hair: string;
  treat: 'balloon' | 'candy' | 'hotdog' | 'none';
  treatColor: string;
  phase: number;
}

@Component({
  selector: 'app-carnival',
  standalone: true,
  templateUrl: './carnival.component.html',
  styleUrl: './carnival.component.scss'
})
export class CarnivalComponent implements AfterViewInit, OnDestroy {
  @ViewChild('carnivalCanvas', { static: true }) canvasRef!: ElementRef<HTMLCanvasElement>;

  private readonly isBrowser: boolean;
  private screenCtx!: CanvasRenderingContext2D;
  private bufCanvas!: HTMLCanvasElement;
  private ctx!: CanvasRenderingContext2D;
  private resizeObserver?: ResizeObserver;
  private intersectionObserver?: IntersectionObserver;
  private animId = 0;

  private vw = 426;
  private readonly vh = 240;
  private time = 0;
  private isVisible = true;
  private isTabActive = true;

  private stars: Star[] = [];
  private bumperCars: BumperCar[] = [];
  private sparks: Spark[] = [];
  private fireworks: Firework[] = [];
  private visitors: Visitor[] = [];
  private fireworkCooldown = 90;

  private readonly neonPalette = ['#ff2a85', '#00f5ff', '#ffe600', '#39ff14', '#ff7b00', '#b84dff'];

  private readonly onVisibilityChange = (): void => {
    this.isTabActive = !document.hidden;
  };

  constructor(@Inject(PLATFORM_ID) platformId: Object) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  ngAfterViewInit(): void {
    if (!this.isBrowser) return;

    const screen = this.canvasRef.nativeElement;
    this.screenCtx = screen.getContext('2d')!;
    this.bufCanvas = document.createElement('canvas');
    this.ctx = this.bufCanvas.getContext('2d')!;

    this.syncSize();
    this.initScene();

    this.resizeObserver = new ResizeObserver(() => this.syncSize());
    if (screen.parentElement) {
      this.resizeObserver.observe(screen.parentElement);
    }

    this.intersectionObserver = new IntersectionObserver(
      (entries) => {
        this.isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    this.intersectionObserver.observe(screen);
    document.addEventListener('visibilitychange', this.onVisibilityChange);

    this.loop();
  }

  ngOnDestroy(): void {
    if (!this.isBrowser) return;
    cancelAnimationFrame(this.animId);
    this.resizeObserver?.disconnect();
    this.intersectionObserver?.disconnect();
    document.removeEventListener('visibilitychange', this.onVisibilityChange);
  }

  onCanvasClick(event: MouseEvent): void {
    if (!this.isBrowser) return;
    const rect = this.canvasRef.nativeElement.getBoundingClientRect();
    const px = Math.round(((event.clientX - rect.left) / Math.max(1, rect.width)) * this.vw);
    const py = Math.round(((event.clientY - rect.top) / Math.max(1, rect.height)) * this.vh);
    this.spawnFirework(px, Math.min(py, 115));
  }

  private syncSize(): void {
    const screen = this.canvasRef.nativeElement;
    const parent = screen.parentElement;
    const w = parent ? parent.clientWidth : window.innerWidth;
    const h = parent ? parent.clientHeight : window.innerHeight;
    screen.width = Math.max(320, w);
    screen.height = Math.max(240, h);

    const aspect = screen.width / screen.height;
    this.vw = Math.max(320, Math.min(540, Math.round(this.vh * aspect)));
    this.bufCanvas.width = this.vw;
    this.bufCanvas.height = this.vh;
    this.ctx.imageSmoothingEnabled = false;
    this.screenCtx.imageSmoothingEnabled = false;
  }

  private initScene(): void {
    const starColors = ['#ffffff', '#ffe600', '#00f5ff', '#ff77cc', '#c4b5fd'];
    this.stars = Array.from({ length: 115 }, (_, i) => ({
      x: (i * 47 + 13) % 540,
      y: 3 + ((i * 31 + 7) % 118),
      phase: i * 0.55,
      color: starColors[i % starColors.length]
    }));

    this.bumperCars = [
      { x: 14, y: 3, vx: 0.45, vy: 0.24, color: '#ff2a55', trim: '#ffe600', hatColor: '#00f5ff' },
      { x: 46, y: 7, vx: -0.38, vy: 0.26, color: '#00e5ff', trim: '#ffffff', hatColor: '#ff2a85' },
      { x: 28, y: 8, vx: 0.42, vy: -0.25, color: '#39ff14', trim: '#111827', hatColor: '#ffe600' },
      { x: 58, y: 4, vx: -0.44, vy: -0.22, color: '#ffb700', trim: '#ff2a85', hatColor: '#ffffff' }
    ];

    const shirts = ['#ff2a85', '#00e5ff', '#ffe600', '#39ff14', '#b84dff', '#ff7b00'];
    const hairs = ['#3b2416', '#facc15', '#7c2d12', '#1e293b', '#ec4899'];
    const treats: Visitor['treat'][] = ['balloon', 'candy', 'hotdog', 'none'];
    this.visitors = Array.from({ length: 12 }, (_, i) => ({
      x: 20 + i * 34,
      y: 190 + (i % 3) * 4,
      dir: i % 2 === 0 ? 1 : -1,
      speed: 0.16 + (i % 3) * 0.05,
      shirt: shirts[i % shirts.length],
      pants: i % 2 === 0 ? '#1e3a8a' : '#312e81',
      hair: hairs[i % hairs.length],
      treat: treats[i % treats.length],
      treatColor: this.neonPalette[(i * 2) % this.neonPalette.length],
      phase: i * 1.3
    }));
  }

  private loop = (): void => {
    this.animId = requestAnimationFrame(this.loop);
    if (!this.isVisible || !this.isTabActive) return;

    this.time += 1;
    this.updateParticles();
    this.render();
  };

  private updateParticles(): void {
    this.fireworkCooldown -= 1;
    if (this.fireworkCooldown <= 0) {
      this.fireworkCooldown = 110 + (this.time % 60);
      this.spawnFirework(40 + ((this.time * 37) % Math.max(80, this.vw - 80)), 22 + (this.time % 55));
    }

    for (let i = this.fireworks.length - 1; i >= 0; i--) {
      const f = this.fireworks[i];
      f.x += f.vx;
      f.y += f.vy;
      f.vy += 0.03;
      f.life -= 1;
      if (f.life <= 0) this.fireworks.splice(i, 1);
    }

    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.x += s.vx;
      s.y += s.vy;
      s.vy += 0.04;
      s.life -= 1;
      if (s.life <= 0) this.sparks.splice(i, 1);
    }
  }

  private spawnFirework(x: number, y: number): void {
    const color = this.neonPalette[(this.time + x) % this.neonPalette.length];
    const count = 18;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count;
      const spd = 0.65 + (i % 3) * 0.35;
      this.fireworks.push({
        x,
        y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd,
        color: i % 2 === 0 ? color : '#ffffff',
        life: 26 + (i % 10),
        maxLife: 36
      });
    }
  }

  private px(x: number, y: number, w: number, h: number, color: string): void {
    this.ctx.fillStyle = color;
    this.ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  private bulb(x: number, y: number, color: string, lit: boolean): void {
    const rx = Math.round(x);
    const ry = Math.round(y);
    if (lit) {
      this.ctx.globalAlpha = 0.28;
      this.px(rx - 2, ry - 2, 5, 5, color);
      this.ctx.globalAlpha = 0.55;
      this.px(rx - 1, ry - 1, 3, 3, color);
      this.ctx.globalAlpha = 1;
      this.px(rx, ry, 2, 2, '#ffffff');
      this.px(rx, ry, 1, 1, color);
    } else {
      this.px(rx, ry, 1, 1, '#3b2458');
    }
  }

  private render(): void {
    this.drawSkyAndStars();
    this.drawFireworks();
    this.drawRollerCoaster();
    this.drawFerrisWheel();
    this.drawFluffyGrassBackground();
    this.drawBuntingBanner();
    this.drawBumperCars();
    this.drawHotDogStand();
    this.drawTeaCups();
    this.drawCottonCandyStand();
    this.drawSkeeBall();
    this.drawClawMachine();
    this.drawDirtPathAndVisitors();
    this.drawForegroundFluffyGrass();

    this.screenCtx.imageSmoothingEnabled = false;
    this.screenCtx.drawImage(
      this.bufCanvas,
      0,
      0,
      this.vw,
      this.vh,
      0,
      0,
      this.canvasRef.nativeElement.width,
      this.canvasRef.nativeElement.height
    );
  }

  private drawSkyAndStars(): void {
    const bands = [
      { y: 0, h: 24, c1: '#070317', c2: '#110730' },
      { y: 24, h: 26, c1: '#110730', c2: '#1c0b49' },
      { y: 50, h: 28, c1: '#1c0b49', c2: '#2d1166' },
      { y: 78, h: 28, c1: '#2d1166', c2: '#48177f' },
      { y: 106, h: 26, c1: '#48177f', c2: '#7a2086' },
      { y: 132, h: 16, c1: '#7a2086', c2: '#a82a7a' }
    ];

    for (const b of bands) {
      this.px(0, b.y, this.vw, b.h, b.c1);
      // Multi-row pixel dither transition for smooth hand-shaded sky
      for (let x = 0; x < this.vw; x += 2) {
        this.px(x, b.y + b.h - 6, 1, 1, b.c2);
        this.px(x + 1, b.y + b.h - 4, 1, 1, b.c2);
        this.px(x, b.y + b.h - 3, 1, 1, b.c2);
        this.px(x + 1, b.y + b.h - 2, 1, 2, b.c2);
        this.px(x, b.y + b.h - 1, 2, 1, b.c2);
      }
    }

    // Diagonal pixel Milky Way / nebula glow band
    for (let x = 18; x < this.vw - 18; x += 3) {
      const ny = Math.round(18 + (x / this.vw) * 58 + Math.sin(x * 0.08) * 6);
      this.ctx.globalAlpha = 0.22;
      this.px(x, ny, 5, 4, '#7c3aed');
      this.px(x + 1, ny - 2, 3, 3, '#c026d3');
      if (x % 6 === 0) {
        this.px(x + 2, ny + 1, 2, 2, '#38bdf8');
      }
    }
    this.ctx.globalAlpha = 1;

    // Subtle drifting night clouds tinted by neon horizon glow
    const cloudDrift = Math.round(this.time * 0.06);
    for (let i = 0; i < 4; i++) {
      const cx = ((i * 130 + cloudDrift) % (this.vw + 70)) - 50;
      const cy = 28 + (i % 2) * 26;
      this.ctx.globalAlpha = 0.35;
      this.px(cx, cy, 34, 5, '#3b1c6e');
      this.px(cx + 6, cy - 3, 20, 4, '#4c1d95');
      this.px(cx + 4, cy + 4, 26, 2, '#86198f');
      this.ctx.globalAlpha = 1;
    }

    // Shaded crescent pixel moon with glow & craters
    const mx = Math.round(this.vw * 0.52);
    const my = 18;
    this.ctx.globalAlpha = 0.16;
    this.px(mx - 3, my - 3, 16, 16, '#fef08a');
    this.ctx.globalAlpha = 1;
    this.px(mx, my, 10, 10, '#fef08a');
    this.px(mx + 1, my - 1, 8, 12, '#fef08a');
    this.px(mx + 2, my + 2, 2, 2, '#eab308');
    this.px(mx + 1, my + 6, 2, 1, '#eab308');
    this.px(mx + 4, my + 1, 7, 8, '#070317');

    // Layered twinkling stars (cross sparkles, medium stars, faint dust)
    for (let i = 0; i < this.stars.length; i++) {
      const s = this.stars[i];
      const sx = s.x % this.vw;
      const blink = Math.sin(this.time * 0.08 + s.phase);
      if (i % 7 === 0 && blink > 0.35) {
        this.px(sx - 2, s.y, 5, 1, s.color);
        this.px(sx, s.y - 2, 1, 5, s.color);
        this.px(sx, s.y, 1, 1, '#ffffff');
      } else if (blink > 0.45) {
        this.px(sx - 1, s.y, 3, 1, '#ffffff');
        this.px(sx, s.y - 1, 1, 3, '#ffffff');
        this.px(sx, s.y, 1, 1, s.color);
      } else if (blink > -0.35) {
        this.px(sx, s.y, 1, 1, s.color);
      } else {
        this.ctx.globalAlpha = 0.4;
        this.px(sx, s.y, 1, 1, s.color);
        this.ctx.globalAlpha = 1;
      }
    }
  }

  private drawFireworks(): void {
    for (const f of this.fireworks) {
      this.ctx.globalAlpha = Math.max(0.2, f.life / f.maxLife);
      this.px(f.x, f.y, 2, 2, f.color);
    }
    this.ctx.globalAlpha = 1;
  }

  private coasterY(x: number, span: number): number {
    const t = x / span;
    if (t < 0.28) {
      return 118 - Math.sin((t / 0.28) * Math.PI * 0.5) * 66;
    }
    if (t < 0.52) {
      const u = (t - 0.28) / 0.24;
      return 52 + Math.sin(u * Math.PI) * 32 - u * 8;
    }
    if (t < 0.78) {
      const u = (t - 0.52) / 0.26;
      return 44 + Math.sin(u * Math.PI * 0.5) * 58;
    }
    const u = (t - 0.78) / 0.22;
    return 102 - Math.sin(u * Math.PI) * 26 + u * 18;
  }

  private drawRollerCoaster(): void {
    const startX = 6;
    const span = Math.round(this.vw * 0.62);

    // Pixel truss pillars & X cross-bracing
    for (let x = startX + 8; x < startX + span; x += 14) {
      const ty = Math.round(this.coasterY(x - startX, span));
      const baseH = 148 - ty;
      if (baseH > 2) {
        this.px(x, ty + 3, 2, baseH, '#4b2a78');
        this.px(x + 1, ty + 3, 1, baseH, '#6d3ba8');
        for (let cy = ty + 8; cy < 144; cy += 10) {
          this.px(x - 3, cy, 8, 1, '#58308c');
          this.px(x - 2, cy + 2, 2, 1, '#7e3af2');
          this.px(x + 2, cy + 4, 2, 1, '#7e3af2');
        }
      }
    }

    // Coaster boarding station platform
    this.px(startX, 118, 22, 26, '#3b1c63');
    this.px(startX - 2, 114, 26, 4, '#ff2a85');
    this.bulb(startX + 2, 115, '#ffe600', true);
    this.bulb(startX + 20, 115, '#00f5ff', true);

    // Track loop ring in the center-left
    const loopCx = Math.round(startX + span * 0.42);
    const loopCy = 66;
    const loopR = 20;
    for (let a = 0; a < 48; a++) {
      const ang = (Math.PI * 2 * a) / 48;
      const lx = Math.round(loopCx + Math.cos(ang) * loopR);
      const ly = Math.round(loopCy + Math.sin(ang) * loopR);
      this.px(lx - 1, ly - 1, 3, 3, '#ff2a85');
      this.px(lx, ly, 1, 1, a % 4 === (Math.floor(this.time / 5) % 4) ? '#ffe600' : '#00f5ff');
    }

    // Track rails with neon ties
    for (let x = 0; x < span; x += 2) {
      const y = Math.round(this.coasterY(x, span));
      this.px(startX + x, y, 2, 2, '#00f5ff');
      this.px(startX + x, y + 2, 2, 1, '#ff2a85');
      if (x % 6 === 0) {
        this.px(startX + x, y - 1, 1, 4, '#ffe600');
      }
    }

    // Animated 4-car pixel coaster train with wheels & lap bars
    const headProgress = ((this.time * 0.95) % (span + 45)) - 15;
    const carColors = ['#ffe600', '#ff2a85', '#00f5ff', '#39ff14'];
    for (let c = 0; c < 4; c++) {
      const cx = headProgress - c * 10;
      if (cx < 0 || cx >= span) continue;
      const cy = Math.round(this.coasterY(cx, span)) - 5;
      // Car body with pixel highlight, shadow & wheels
      this.px(startX + cx - 4, cy, 8, 5, carColors[c]);
      this.px(startX + cx - 4, cy, 8, 1, '#ffffff');
      this.px(startX + cx - 4, cy + 4, 8, 1, '#1f1235');
      this.px(startX + cx - 3, cy + 5, 2, 2, '#e2e8f0');
      this.px(startX + cx + 1, cy + 5, 2, 2, '#e2e8f0');
      // Tiny passenger with raised hands
      this.px(startX + cx - 1, cy - 3, 2, 3, '#ffd2a6');
      const wave = (Math.floor(this.time / 6) + c) % 2;
      this.px(startX + cx - 2, cy - 3 - wave, 1, 2, '#ff2a85');
      this.px(startX + cx + 1, cy - 3 - (1 - wave), 1, 2, '#00f5ff');
      if (c === 0) {
        this.ctx.globalAlpha = 0.45;
        this.px(startX + cx + 4, cy + 1, 6, 3, '#fff7a8');
        this.ctx.globalAlpha = 1;
      }
    }
  }

  private drawFerrisWheel(): void {
    const cx = Math.round(this.vw * 0.82);
    const cy = 78;
    const r = 52;
    const angleOffset = this.time * 0.012;

    // A-frame pixel legs
    for (let i = 0; i <= 70; i++) {
      const lx = Math.round(cx - (i * 28) / 70);
      const rx = Math.round(cx + (i * 28) / 70);
      const ly = cy + i;
      this.px(lx - 1, ly, 3, 1, '#2a1b4e');
      this.px(lx, ly, 1, 1, '#7c5cff');
      this.px(rx - 1, ly, 3, 1, '#2a1b4e');
      this.px(rx, ly, 1, 1, '#7c5cff');
    }

    // 12 spokes + neon chasing rim bulbs
    const spokes = 12;
    for (let i = 0; i < spokes; i++) {
      const a = angleOffset + (Math.PI * 2 * i) / spokes;
      const ex = cx + Math.cos(a) * r;
      const ey = cy + Math.sin(a) * r;
      const steps = 18;
      for (let s = 1; s <= steps; s++) {
        const sx = Math.round(cx + ((ex - cx) * s) / steps);
        const sy = Math.round(cy + ((ey - cy) * s) / steps);
        this.px(sx, sy, 1, 1, s % 5 === 0 ? '#00f5ff' : '#d946ef');
      }
    }

    // Outer & inner pixel rings with chasing bulbs
    for (let a = 0; a < 64; a++) {
      const ang = angleOffset + (Math.PI * 2 * a) / 64;
      const ox = Math.round(cx + Math.cos(ang) * r);
      const oy = Math.round(cy + Math.sin(ang) * r);
      this.px(ox, oy, 2, 2, '#ff2a85');

      const ix = Math.round(cx + Math.cos(ang) * (r * 0.62));
      const iy = Math.round(cy + Math.sin(ang) * (r * 0.62));
      this.px(ix, iy, 1, 1, '#00f5ff');

      if (a % 4 === 0) {
        const col = this.neonPalette[(a + Math.floor(this.time / 5)) % this.neonPalette.length];
        this.bulb(ox, oy, col, (a + Math.floor(this.time / 4)) % 2 === 0);
      }
    }

    // 10 swinging upright gondolas
    const gondolas = 10;
    for (let i = 0; i < gondolas; i++) {
      const a = angleOffset + (Math.PI * 2 * i) / gondolas;
      const gx = Math.round(cx + Math.cos(a) * r);
      const gy = Math.round(cy + Math.sin(a) * r);
      const col = this.neonPalette[i % this.neonPalette.length];
      // Hanger
      this.px(gx, gy, 1, 4, '#ffffff');
      // Canopy
      this.px(gx - 5, gy + 4, 10, 2, col);
      // Basket with shading
      this.px(gx - 4, gy + 6, 8, 5, '#1e1b4b');
      this.px(gx - 3, gy + 7, 6, 3, col);
      this.px(gx - 2, gy + 5, 2, 2, '#ffd2a6');
      this.px(gx + 1, gy + 5, 2, 2, '#ffd2a6');
    }

    // Center neon hub
    this.px(cx - 5, cy - 5, 10, 10, '#ffe600');
    this.px(cx - 3, cy - 3, 6, 6, '#ff2a85');
    this.px(cx - 1, cy - 1, 2, 2, '#ffffff');
  }

  private drawFluffyGrassBackground(): void {
    // Rolling lush hills behind the midway with flowers
    for (let x = 0; x < this.vw; x++) {
      const hillY = Math.round(132 + Math.sin(x * 0.03) * 5 + Math.cos(x * 0.07) * 2);
      this.px(x, hillY, 1, 26, '#15803d');
      this.px(x, hillY, 1, 4, '#22c55e');
      if (x % 3 === 0) {
        this.px(x, hillY - 1, 2, 2, '#4ade80');
      }
      if (x % 7 === 0) {
        this.px(x, hillY + 5, 2, 2, '#166534');
      }
    }
    // Base grass field
    this.px(0, 144, this.vw, 96, '#15803d');
    // Fluffy pixel grass tufts and small wildflowers across the field
    for (let x = 2; x < this.vw; x += 5) {
      const sway = Math.round(Math.sin(this.time * 0.06 + x * 0.2));
      this.px(x, 148, 4, 3, '#22c55e');
      this.px(x + 1 + sway, 147, 2, 2, '#86efac');
      this.px(x + 2, 166 + (x % 7), 3, 2, '#22c55e');
      if (x % 15 === 2) {
        const fc = this.neonPalette[(x / 15) % this.neonPalette.length];
        this.px(x, 149 + (x % 5), 2, 2, fc);
        this.px(x, 149 + (x % 5), 1, 1, '#ffffff');
      }
    }
  }

  private drawBuntingBanner(): void {
    // Bright neon "CARNIVAL" sign on an arch between coaster and ferris wheel
    const sx = Math.round(this.vw * 0.45);
    const sy = 104;
    this.px(sx - 34, sy, 68, 16, '#14082b');
    this.px(sx - 33, sy + 1, 66, 14, '#240b4c');

    for (let bx = sx - 32; bx <= sx + 32; bx += 6) {
      const col = this.neonPalette[(Math.floor((bx + this.time * 0.4) / 6)) % this.neonPalette.length];
      this.bulb(bx, sy + 1, col, true);
      this.bulb(bx, sy + 14, col, true);
    }

    // Pixel letters: C A R N I V A L
    const wordColor = (Math.floor(this.time / 12) % 2 === 0) ? '#00f5ff' : '#ffe600';
    this.drawPixelText('CARNIVAL', sx - 23, sy + 5, wordColor);
  }

  private drawBumperCars(): void {
    const bx = Math.round(this.vw * 0.015);
    const by = 132;
    const bw = 84;

    // Back wall & checkered arena floor
    this.px(bx + 4, by + 12, bw - 8, 28, '#1e1b4b');
    for (let fy = 0; fy < 16; fy += 4) {
      for (let fx = 0; fx < bw - 8; fx += 4) {
        const alt = ((fx + fy) / 4) % 2 === 0;
        this.px(bx + 4 + fx, by + 24 + fy, 4, 4, alt ? '#312e81' : '#4338ca');
      }
    }

    // Neon bumper rail (bottom boundary at by + 38)
    this.px(bx + 2, by + 38, bw - 4, 4, '#ff2a85');
    this.px(bx + 2, by + 38, bw - 4, 1, '#ffe600');

    // Update and draw 4 bumper cars strictly clamped inside the arena
    const minX = 2;
    const maxX = bw - 20;
    const minY = 2;
    const maxY = 10;
    for (let i = 0; i < this.bumperCars.length; i++) {
      const car = this.bumperCars[i];
      car.x += car.vx;
      car.y += car.vy;
      if (car.x < minX) {
        car.x = minX;
        car.vx = Math.abs(car.vx);
      } else if (car.x > maxX) {
        car.x = maxX;
        car.vx = -Math.abs(car.vx);
      }
      if (car.y < minY) {
        car.y = minY;
        car.vy = Math.abs(car.vy);
      } else if (car.y > maxY) {
        car.y = maxY;
        car.vy = -Math.abs(car.vy);
      }

      for (let j = i + 1; j < this.bumperCars.length; j++) {
        const other = this.bumperCars[j];
        if (Math.abs(car.x - other.x) < 11 && Math.abs(car.y - other.y) < 6) {
          car.vx *= -1;
          other.vx *= -1;
          car.vy *= -1;
          other.vy *= -1;
          this.sparks.push({
            x: bx + 8 + (car.x + other.x) * 0.5,
            y: by + 22 + (car.y + other.y) * 0.5,
            vx: (Math.random() - 0.5) * 1.6,
            vy: -0.8 - Math.random() * 0.8,
            color: '#ffe600',
            life: 14,
            maxLife: 14
          });
        }
      }

      const cx = Math.round(bx + 6 + car.x);
      const cy = Math.round(by + 20 + car.y);
      // Pole to ceiling spark grid
      this.px(cx + 5, by + 12, 1, cy - (by + 12), '#94a3b8');
      // Rubber bumper ring + headlight
      this.px(cx - 1, cy + 4, 12, 4, '#111827');
      this.px(cx + (car.vx >= 0 ? 10 : -1), cy + 5, 1, 2, '#fff7a8');
      // Car body with stripe
      this.px(cx, cy + 1, 10, 4, car.color);
      this.px(cx + 1, cy + 2, 8, 1, car.trim);
      this.px(cx + 1, cy, 8, 2, car.trim);
      // Driver
      this.px(cx + 3, cy - 3, 4, 3, '#ffd2a6');
      this.px(cx + 3, cy - 4, 4, 1, car.hatColor);
    }

    // Sparks
    for (const s of this.sparks) {
      this.px(s.x, s.y, 2, 2, s.color);
    }

    // Striped pixel awning + neon marquee
    for (let x = 0; x < bw; x += 6) {
      this.px(bx + x, by, 6, 10, (x / 6) % 2 === 0 ? '#ff2a85' : '#ffe600');
      this.px(bx + x, by + 10, 6, 2, '#991b1b');
      const lit = (Math.floor(this.time / 5) + x / 6) % 2 === 0;
      this.bulb(bx + x + 2, by + 11, '#00f5ff', lit);
    }
    this.px(bx + 14, by + 2, 56, 7, '#0f172a');
    this.drawPixelText('BUMPER', bx + 25, by + 3, '#00f5ff');

    // Support pillars
    this.px(bx + 3, by + 12, 3, 30, '#e2e8f0');
    this.px(bx + bw - 6, by + 12, 3, 30, '#e2e8f0');
  }

  private drawHotDogStand(): void {
    const hx = Math.round(this.vw * 0.225);
    const hy = 138;
    const hw = 44;

    // 3D booth body with side shadow & checkered front panel
    this.px(hx + 2, hy + 10, hw - 4, 32, '#991b1b');
    this.px(hx + hw - 6, hy + 10, 4, 32, '#691010');
    for (let cx = 4; cx < hw - 8; cx += 4) {
      this.px(hx + cx, hy + 30, 4, 4, ((cx / 4) % 2 === 0) ? '#fef3c7' : '#dc2626');
      this.px(hx + cx, hy + 34, 4, 4, ((cx / 4) % 2 === 0) ? '#dc2626' : '#fef3c7');
    }
    // Service window + menu board inside
    this.px(hx + 4, hy + 11, hw - 10, 14, '#171033');
    this.px(hx + 6, hy + 12, 10, 6, '#334155');
    this.px(hx + 7, hy + 13, 8, 1, '#fde047');
    this.px(hx + 7, hy + 15, 6, 1, '#ffffff');

    // Counter ledge with bevel highlight + sizzling roller grill
    this.px(hx + 1, hy + 25, hw - 2, 4, '#f59e0b');
    this.px(hx + 1, hy + 25, hw - 2, 1, '#fef08a');
    this.px(hx + 6, hy + 21, 3, 4, '#facc15'); // mustard
    this.px(hx + 10, hy + 21, 3, 4, '#ef4444'); // ketchup
    this.px(hx + 30, hy + 22, 9, 3, '#475569'); // grill
    this.px(hx + 31, hy + 21, 3, 2, '#b91c1c');
    this.px(hx + 35, hy + 21, 3, 2, '#b91c1c');

    // Vendor in apron & paper hat
    this.px(hx + 19, hy + 18, 7, 7, '#ffffff');
    this.px(hx + 20, hy + 14, 5, 4, '#ffd2a6');
    this.px(hx + 21, hy + 15, 1, 1, '#111827');
    this.px(hx + 20, hy + 11, 5, 3, '#ffffff');

    // Animated rising steam puffs
    const s1 = Math.floor(this.time / 8) % 5;
    const s2 = (s1 + 2) % 5;
    this.px(hx + 32, hy + 19 - s1, 2, 2, '#f1f5f9');
    this.px(hx + 36, hy + 18 - s2, 2, 2, '#cbd5e1');

    // Scalloped striped awning
    for (let x = 0; x < hw; x += 4) {
      const stripe = (x / 4) % 2 === 0 ? '#ef4444' : '#ffffff';
      this.px(hx + x, hy + 3, 4, 7, stripe);
      this.px(hx + x, hy + 10, 3, 2, stripe);
    }
    // Neon DOGS marquee + shaded giant hot dog sign
    this.px(hx + 8, hy - 6, 28, 8, '#14082b');
    this.px(hx + 9, hy - 5, 26, 6, '#2e1065');
    this.drawPixelText('DOGS', hx + 12, hy - 4, '#ffe600');
    // Bun + sausage + squiggly mustard
    this.px(hx + 13, hy - 13, 18, 6, '#d97706');
    this.px(hx + 14, hy - 14, 16, 2, '#fbbf24');
    this.px(hx + 12, hy - 11, 20, 3, '#b91c1c');
    this.px(hx + 14, hy - 10, 4, 1, '#fde047');
    this.px(hx + 19, hy - 11, 4, 1, '#fde047');
    this.px(hx + 24, hy - 10, 4, 1, '#fde047');
    this.bulb(hx + 2, hy + 9, '#ffe600', (this.time % 12) < 6);
    this.bulb(hx + hw - 3, hy + 9, '#ff2a85', (this.time % 12) >= 6);
  }

  private drawTeaCups(): void {
    const cx = Math.round(this.vw * 0.43);
    const cy = 162;

    // Turntable base
    this.px(cx - 38, cy + 6, 76, 10, '#6d28d9');
    this.px(cx - 36, cy + 4, 72, 4, '#c084fc');
    for (let bx = cx - 34; bx <= cx + 34; bx += 8) {
      this.bulb(bx, cy + 12, this.neonPalette[(bx + Math.floor(this.time / 4)) % this.neonPalette.length], true);
    }

    // Center canopy pole + scalloped striped umbrella top
    this.px(cx - 2, cy - 26, 4, 32, '#fde047');
    for (let x = -28; x < 28; x += 7) {
      const col = (Math.abs(x / 7) % 2 === 0) ? '#00f5ff' : '#ff2a85';
      this.px(cx + x, cy - 32 + Math.floor(Math.abs(x) * 0.15), 7, 7, col);
    }
    this.bulb(cx, cy - 34, '#ffe600', true);

    // 4 spinning teacups with floral pixel dots & 2 riders
    const cupColors = [
      { body: '#ff4da6', rim: '#fff0f6', rider: '#00f5ff' },
      { body: '#00e5ff', rim: '#e0f7fa', rider: '#ffe600' },
      { body: '#ffe600', rim: '#fefce8', rider: '#ff2a85' },
      { body: '#a855f7', rim: '#f3e8ff', rider: '#39ff14' }
    ];
    for (let i = 0; i < 4; i++) {
      const ang = this.time * 0.03 + (Math.PI * 2 * i) / 4;
      const tx = Math.round(cx + Math.cos(ang) * 24);
      const ty = Math.round(cy + Math.sin(ang) * 5);
      const cup = cupColors[i];

      this.px(tx - 8, ty + 4, 16, 3, cup.rim);
      this.px(tx - 6, ty - 2, 12, 6, cup.body);
      this.px(tx - 3, ty, 2, 2, '#ffffff');
      this.px(tx + 2, ty + 1, 2, 2, '#ffffff');
      this.px(tx - 5, ty + 3, 10, 2, '#3b0764');
      this.px(tx - 6, ty - 3, 12, 2, cup.rim);
      const handleSide = Math.cos(this.time * 0.14 + i) > 0 ? 6 : -8;
      this.px(tx + handleSide, ty - 1, 2, 4, cup.rim);
      // Two riders bobbing
      this.px(tx - 4, ty - 6, 3, 3, '#ffd2a6');
      this.px(tx + 1, ty - 6, 3, 3, '#ffd2a6');
      this.px(tx - 4, ty - 7, 3, 1, cup.rider);
      this.px(tx + 1, ty - 7, 3, 1, '#ffffff');
    }
  }

  private drawCottonCandyStand(): void {
    const cx = Math.round(this.vw * 0.545);
    const cy = 142;
    const cw = 40;

    // Cart poles
    this.px(cx + 3, cy + 4, 2, 14, '#fde047');
    this.px(cx + cw - 5, cy + 4, 2, 14, '#fde047');

    // Shaded pastel cart body with trim & sugar jars
    this.px(cx + 2, cy + 16, cw - 4, 19, '#f472b6');
    this.px(cx + 2, cy + 16, cw - 4, 2, '#fbcfe8');
    this.px(cx + 4, cy + 19, cw - 8, 13, '#db2777');
    this.px(cx + 6, cy + 21, 5, 5, '#67e8f9');
    this.px(cx + 12, cy + 21, 5, 5, '#fde047');
    this.px(cx + 18, cy + 21, 5, 5, '#c084fc');

    // Spoked cart wheels with rims
    for (const wx of [cx + 5, cx + cw - 12]) {
      this.px(wx, cy + 33, 7, 7, '#f8fafc');
      this.px(wx + 1, cy + 34, 5, 5, '#475569');
      this.px(wx + 3, cy + 34, 1, 5, '#f8fafc');
      this.px(wx + 1, cy + 36, 5, 1, '#f8fafc');
      this.px(wx + 3, cy + 36, 1, 1, '#fde047');
    }

    // Spinning glass dome machine with highlight & animated floss
    this.px(cx + 6, cy + 11, 13, 5, '#38bdf8');
    this.px(cx + 7, cy + 10, 11, 2, '#e0f2fe');
    const swirl = Math.floor(this.time / 4) % 3;
    this.px(cx + 8, cy + 5, 9, 6, swirl === 0 ? '#fbcfe8' : swirl === 1 ? '#a5f3fc' : '#f9a8d4');
    this.px(cx + 9, cy + 4, 7, 2, '#ffffff');

    // Fluffy shaded cotton candy cones on display rack
    const cones = [
      { x: cx + 22, body: '#f9a8d4', hi: '#fdf2f8' },
      { x: cx + 28, body: '#67e8f9', hi: '#ecfeff' },
      { x: cx + 34, body: '#d8b4fe', hi: '#faf5ff' }
    ];
    for (const cone of cones) {
      this.px(cone.x, cy + 6, 5, 6, cone.body);
      this.px(cone.x + 1, cy + 5, 3, 2, cone.hi);
      this.px(cone.x + 2, cy + 12, 1, 4, '#ffffff');
    }

    // Scalloped pastel canopy + glowing CANDY sign
    for (let x = 0; x < cw; x += 4) {
      const col = (x / 4) % 2 === 0 ? '#f472b6' : '#67e8f9';
      this.px(cx + x, cy - 2, 4, 6, col);
      this.px(cx + x, cy + 4, 3, 2, col);
    }
    this.px(cx + 3, cy - 10, 34, 8, '#14082b');
    this.px(cx + 4, cy - 9, 32, 6, '#2e1065');
    this.drawPixelText('CANDY', cx + 7, cy - 8, '#f9a8d4');
    this.bulb(cx + 2, cy + 2, '#00f5ff', (this.time % 10) < 5);
    this.bulb(cx + cw - 3, cy + 2, '#ffe600', (this.time % 10) >= 5);
  }

  private drawSkeeBall(): void {
    const sx = Math.round(this.vw * 0.655);
    const sy = 138;
    const sw = 52;

    // 3D booth frame with bevel shading
    this.px(sx, sy, sw, 42, '#9a3412');
    this.px(sx + sw - 3, sy, 3, 42, '#5c1d0a');
    this.px(sx + 2, sy + 2, sw - 5, 38, '#171033');

    // Striped canopy + neon SKEE sign + prize shelf
    for (let x = 0; x < sw; x += 4) {
      const col = (x / 4) % 2 === 0 ? '#ffe600' : '#ff2a85';
      this.px(sx + x, sy - 6, 4, 6, col);
      this.px(sx + x, sy, 3, 2, col);
    }
    this.px(sx + 9, sy - 11, 34, 7, '#0f172a');
    this.drawPixelText('SKEE', sx + 16, sy - 10, '#ffe600');

    // Target rings board with concentric 100 / 50 / 20 rings
    this.px(sx + 7, sy + 4, 38, 18, '#d97706');
    this.px(sx + 9, sy + 5, 34, 16, '#0f172a');
    const flash = Math.floor(this.time / 8) % 2 === 0;
    this.px(sx + 17, sy + 11, 18, 8, '#1d4ed8');
    this.px(sx + 20, sy + 9, 12, 8, '#39ff14');
    this.px(sx + 23, sy + 6, 6, 5, flash ? '#ff2a85' : '#00f5ff');
    this.px(sx + 25, sy + 7, 2, 2, '#ffffff');

    // Wooden perspective ramp + ball return rail
    for (let r = 0; r < 18; r++) {
      const w = 34 - Math.floor(r * 0.45);
      const rx = sx + 9 + Math.floor(r * 0.22);
      this.px(rx, sy + 22 + r, w, 1, r % 2 === 0 ? '#d97706' : '#b45309');
      this.px(rx, sy + 22 + r, 2, 1, '#fef08a');
      this.px(rx + w - 2, sy + 22 + r, 2, 1, '#78350f');
    }
    this.px(sx + 4, sy + 22, 3, 18, '#475569');

    // Animated rolling ball + score pop!
    const cycle = this.time % 54;
    if (cycle < 34) {
      const by = sy + 38 - Math.round((cycle / 34) * 28);
      this.px(sx + 25, by, 3, 3, '#ffffff');
      this.px(sx + 26, by + 1, 1, 1, '#ff2a85');
    } else {
      this.drawPixelText('+100', sx + 15, sy + 1, '#39ff14');
      this.bulb(sx + 5, sy + 8, '#ffe600', true);
      this.bulb(sx + sw - 6, sy + 8, '#00f5ff', true);
    }
  }

  private drawClawMachine(): void {
    const cx = Math.round(this.vw * 0.80);
    const cy = 136;
    const cw = 46;

    // 3D cabinet body with neon edge trim
    this.px(cx, cy, cw, 46, '#be185d');
    this.px(cx + cw - 3, cy, 3, 46, '#831843');
    this.px(cx + 2, cy + 2, cw - 5, 42, '#00f5ff');
    // Top marquee
    this.px(cx + 2, cy + 1, cw - 5, 8, '#171033');
    this.drawPixelText('CLAW', cx + 11, cy + 3, '#ffe600');

    // Glass window + overhead gantry rail
    this.px(cx + 4, cy + 10, cw - 9, 22, '#090d1f');
    this.px(cx + 5, cy + 10, cw - 11, 2, '#64748b');
    // Diagonal glass reflection
    for (let i = 0; i < 8; i++) {
      this.px(cx + 7 + i, cy + 13 + i * 2, 2, 2, '#38bdf8');
    }

    // Detailed pixel plushies (bear, duck, frog, star, cat)
    const plushSpecs = [
      { x: cx + 6, y: cy + 26, body: '#f43f5e', ear: '#fb7185' },
      { x: cx + 13, y: cy + 27, body: '#facc15', ear: '#f59e0b' },
      { x: cx + 20, y: cy + 26, body: '#22c55e', ear: '#86efac' },
      { x: cx + 27, y: cy + 27, body: '#a855f7', ear: '#e9d5ff' },
      { x: cx + 34, y: cy + 26, body: '#fb923c', ear: '#fed7aa' }
    ];
    for (const p of plushSpecs) {
      this.px(p.x, p.y, 6, 5, p.body);
      this.px(p.x + 1, p.y - 1, 2, 2, p.ear);
      this.px(p.x + 3, p.y - 1, 2, 2, p.ear);
      this.px(p.x + 2, p.y + 1, 1, 1, '#000000');
      this.px(p.x + 4, p.y + 1, 1, 1, '#000000');
      this.px(p.x + 2, p.y + 3, 2, 1, '#ffffff');
    }

    // Animated claw gantry cycle
    const t = this.time % 96;
    let clawX = cx + 12;
    let clawDrop = 4;
    let carrying = false;
    if (t < 32) {
      clawX = cx + 10 + Math.round((t / 32) * 20);
    } else if (t < 52) {
      clawX = cx + 30;
      clawDrop = 4 + Math.round(((t - 32) / 20) * 12);
    } else if (t < 72) {
      clawX = cx + 30;
      clawDrop = 16 - Math.round(((t - 52) / 20) * 12);
      carrying = true;
    } else {
      clawX = cx + 30 - Math.round(((t - 72) / 24) * 20);
      carrying = t < 90;
    }

    this.px(clawX - 2, cy + 10, 5, 2, '#94a3b8');
    this.px(clawX, cy + 12, 1, clawDrop, '#e2e8f0');
    this.px(clawX - 2, cy + 12 + clawDrop, 5, 2, '#ffe600');
    this.px(clawX - 3, cy + 14 + clawDrop, 1, 3, '#cbd5e1');
    this.px(clawX + 3, cy + 14 + clawDrop, 1, 3, '#cbd5e1');
    if (carrying) {
      this.px(clawX - 2, cy + 14 + clawDrop, 5, 4, '#ff2a85');
      this.px(clawX - 1, cy + 15 + clawDrop, 1, 1, '#ffffff');
    }

    // Lower cabinet + prize chute + coin slot + joystick + button
    this.px(cx + 4, cy + 33, cw - 9, 10, '#701a75');
    this.px(cx + 6, cy + 35, 10, 6, '#09090b');
    this.px(cx + 7, cy + 36, 8, 1, '#334155');
    this.px(cx + 19, cy + 36, 2, 4, '#94a3b8'); // coin slot
    this.px(cx + 25, cy + 34, 2, 3, '#ffe600'); // joystick shaft
    this.px(cx + 24, cy + 32, 4, 2, '#ff2a85'); // joystick knob
    this.px(cx + 32, cy + 35, 3, 2, '#39ff14'); // start button
    this.bulb(cx + 2, cy + 10, '#ffe600', this.time % 10 < 5);
    this.bulb(cx + cw - 4, cy + 10, '#00f5ff', this.time % 10 >= 5);
  }

  private drawDirtPathAndVisitors(): void {
    // Textured pixel dirt path (no road!)
    this.px(0, 182, this.vw, 28, '#855830');
    this.px(0, 182, this.vw, 2, '#5c3b1e');
    this.px(0, 208, this.vw, 2, '#5c3b1e');

    // Dirt pebbles & warm footprint speckles
    for (let x = 4; x < this.vw; x += 9) {
      this.px(x, 186 + (x % 15), 3, 2, '#a16c3c');
      this.px(x + 4, 192 + ((x * 3) % 13), 2, 1, '#6b4423');
      if (x % 18 === 4) {
        this.px(x + 2, 184, 2, 2, '#4ade80');
      }
    }

    // Strolling pixel carnival visitors with detailed outfits & treats
    for (const v of this.visitors) {
      v.x += v.dir * v.speed;
      if (v.x < 10 || v.x > this.vw - 14) {
        v.dir *= -1;
      }

      const vx = Math.round(v.x);
      const vy = Math.round(v.y + Math.abs(Math.sin(this.time * 0.14 + v.phase)) * -1);

      // Shadow on dirt
      this.px(vx - 2, vy + 9, 6, 2, '#5c3b1e');
      // Legs
      const step = Math.floor(this.time * 0.15 + v.phase) % 2;
      this.px(vx - 1, vy + 6, 2, 3 + step, v.pants);
      this.px(vx + 1, vy + 6, 2, 3 + (1 - step), v.pants);
      // Shirt + stripe detail
      this.px(vx - 2, vy + 2, 6, 4, v.shirt);
      this.px(vx - 1, vy + 3, 4, 1, '#ffffff');
      // Head + eyes + hair
      this.px(vx - 1, vy - 2, 4, 4, '#ffd2a6');
      this.px(vx + (v.dir > 0 ? 1 : 0), vy - 1, 1, 1, '#111827');
      this.px(vx - 1, vy - 3, 4, 2, v.hair);

      if (v.treat === 'balloon') {
        const bx = vx + 4;
        const by = vy - 10 + Math.round(Math.sin(this.time * 0.09 + v.phase) * 1.5);
        this.px(vx + 3, by + 4, 1, 7, '#e2e8f0');
        this.px(bx - 2, by, 5, 5, v.treatColor);
        this.px(bx - 1, by + 1, 1, 1, '#ffffff');
      } else if (v.treat === 'candy') {
        this.px(vx + 4, vy + 1, 1, 3, '#ffffff');
        this.px(vx + 3, vy - 3, 4, 4, '#f9a8d4');
      } else if (v.treat === 'hotdog') {
        this.px(vx + 3, vy + 2, 4, 2, '#f59e0b');
        this.px(vx + 3, vy + 2, 4, 1, '#dc2626');
      }
    }
  }

  private drawForegroundFluffyGrass(): void {
    const base = 210;
    this.px(0, base, this.vw, this.vh - base, '#14532d');

    // Layered fluffy grass mounds
    for (let x = -4; x < this.vw + 4; x += 9) {
      const puffH = 5 + ((x * 7) % 4);
      this.px(x, base - 2, 10, puffH + 12, '#15803d');
      this.px(x + 1, base - 4, 8, 5, '#22c55e');
      this.px(x + 2, base - 6, 5, 2, '#4ade80');
    }

    // Swaying pixel grass blades & many small flowers
    for (let x = 2; x < this.vw; x += 4) {
      const sway = Math.round(Math.sin(this.time * 0.07 + x * 0.25));
      this.px(x + sway, base - 8, 1, 4, '#86efac');
      this.px(x + 2, base + 4 + (x % 9), 2, 3, '#22c55e');

      if (x % 12 === 2) {
        const flowerColor = this.neonPalette[(x / 12) % this.neonPalette.length];
        const fy = base + 4 + (x % 11);
        this.px(x + 1, fy + 2, 1, 3, '#4ade80');
        this.px(x, fy, 3, 2, flowerColor);
        this.px(x + 1, fy - 1, 1, 4, flowerColor);
        this.px(x + 1, fy, 1, 1, '#ffffff');
      }
    }
  }

  private drawPixelText(text: string, startX: number, startY: number, color: string): void {
    const glyphs: Record<string, string[]> = {
      A: ['010', '101', '111', '101', '101'],
      B: ['110', '101', '110', '101', '110'],
      C: ['011', '100', '100', '100', '011'],
      D: ['110', '101', '101', '101', '110'],
      E: ['111', '100', '110', '100', '111'],
      G: ['011', '100', '101', '101', '011'],
      I: ['111', '010', '010', '010', '111'],
      K: ['101', '101', '110', '101', '101'],
      L: ['100', '100', '100', '100', '111'],
      M: ['101', '111', '101', '101', '101'],
      N: ['101', '111', '111', '101', '101'],
      O: ['111', '101', '101', '101', '111'],
      P: ['110', '101', '110', '100', '100'],
      R: ['110', '101', '110', '101', '101'],
      S: ['011', '100', '010', '001', '110'],
      U: ['101', '101', '101', '101', '111'],
      V: ['101', '101', '101', '101', '010'],
      W: ['101', '101', '101', '111', '101'],
      Y: ['101', '101', '010', '010', '010'],
      '+': ['000', '010', '111', '010', '000'],
      '0': ['111', '101', '101', '101', '111'],
      '1': ['010', '110', '010', '010', '111']
    };

    let cursor = startX;
    for (const ch of text) {
      const g = glyphs[ch];
      if (!g) {
        cursor += 4;
        continue;
      }
      for (let r = 0; r < g.length; r++) {
        for (let c = 0; c < g[r].length; c++) {
          if (g[r][c] === '1') {
            this.px(cursor + c, startY + r, 1, 1, color);
          }
        }
      }
      cursor += g[0].length + 2;
    }
  }
}
