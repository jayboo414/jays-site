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

type GraphicStyle = 'cartoon' | 'realistic' | 'pixel' | 'cyber' | 'sketch';

interface WatcherEye {
  kind: 'eye';
  x: number;
  y: number;
  rx: number;
  ry: number;
  style: GraphicStyle;
  irisColor: string;
  irisSecondary: string;
  lookX: number;
  lookY: number;
  blink: number;      // 0 = open, 1 = closed
  blinkTimer: number;
  blinking: boolean;
}

interface SecurityCamera {
  kind: 'camera';
  x: number;
  y: number;
  scale: number;
  style: GraphicStyle;
  bodyColor: string;
  trimColor: string;
  ledColor: string;
  angle: number;
  mountSide: 'left' | 'right' | 'top';
  phase: number;
}

type Watcher = WatcherEye | SecurityCamera;

const STYLES: GraphicStyle[] = ['cartoon', 'realistic', 'pixel', 'cyber', 'sketch'];

const IRIS_PALETTES: Array<[string, string]> = [
  ['#2563eb', '#93c5fd'], // Sapphire Blue
  ['#16a34a', '#86efac'], // Emerald Green
  ['#d97706', '#fde68a'], // Amber Hazel
  ['#9333ea', '#e9d5ff'], // Violet
  ['#dc2626', '#fca5a5'], // Crimson
  ['#0891b2', '#a5f3fc'], // Ice Cyan
  ['#db2777', '#fbcfe8'], // Rose
  ['#ca8a04', '#fef08a']  // Golden Topaz
];

const CAMERA_PALETTES: Array<{ body: string; trim: string; led: string }> = [
  { body: '#f1f5f9', trim: '#334155', led: '#ef4444' }, // Classic White
  { body: '#1e293b', trim: '#0f172a', led: '#22d3ee' }, // Stealth Black
  { body: '#94a3b8', trim: '#475569', led: '#ef4444' }, // Brushed Silver
  { body: '#dc2626', trim: '#7f1d1d', led: '#fde047' }, // Crimson
  { body: '#2563eb', trim: '#1e3a8a', led: '#4ade80' }, // Cobalt Blue
  { body: '#eab308', trim: '#713f12', led: '#ef4444' }, // Industrial Yellow
  { body: '#7c3aed', trim: '#4c1d95', led: '#f472b6' }, // Cyber Purple
  { body: '#d6d3c4', trim: '#57534e', led: '#22c55e' }  // Retro Beige
];

@Component({
  selector: 'app-eyeball',
  standalone: true,
  templateUrl: './eyeball.component.html',
  styleUrl: './eyeball.component.scss'
})
export class EyeballComponent implements AfterViewInit, OnDestroy {
  @ViewChild('eyeCanvas', { static: true }) canvasRef!: ElementRef<HTMLCanvasElement>;

  private readonly isBrowser: boolean;
  private ctx!: CanvasRenderingContext2D;
  private resizeObserver?: ResizeObserver;
  private animId = 0;
  private width = 1200;
  private height = 700;
  private time = 0;

  private pointerX = 600;
  private pointerY = 350;
  private watchers: Watcher[] = [];

  constructor(@Inject(PLATFORM_ID) platformId: Object) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  ngAfterViewInit(): void {
    if (!this.isBrowser) return;
    const canvas = this.canvasRef.nativeElement;
    this.ctx = canvas.getContext('2d')!;
    this.syncSize();
    this.populateWatchers();

    this.resizeObserver = new ResizeObserver(() => {
      this.syncSize();
      this.populateWatchers();
    });
    if (canvas.parentElement) {
      this.resizeObserver.observe(canvas.parentElement);
    }

    this.loop();
  }

  ngOnDestroy(): void {
    if (!this.isBrowser) return;
    cancelAnimationFrame(this.animId);
    this.resizeObserver?.disconnect();
  }

  onPointerMove(event: MouseEvent): void {
    const rect = this.canvasRef.nativeElement.getBoundingClientRect();
    this.pointerX = event.clientX - rect.left;
    this.pointerY = event.clientY - rect.top;
  }

  onPointerClick(event: MouseEvent): void {
    this.onPointerMove(event);
    // Blink all eyes briefly & re-randomize layout on click
    this.populateWatchers();
  }

  private syncSize(): void {
    const canvas = this.canvasRef.nativeElement;
    const parent = canvas.parentElement;
    this.width = parent ? parent.clientWidth : window.innerWidth;
    this.height = parent ? parent.clientHeight : window.innerHeight - 144;
    if (this.width > 0 && this.height > 0) {
      canvas.width = this.width;
      canvas.height = this.height;
      this.pointerX = this.width / 2;
      this.pointerY = this.height / 2;
    }
  }

  private populateWatchers(): void {
    this.watchers = [];
    const targetCount = Math.max(18, Math.min(36, Math.floor((this.width * this.height) / 28000)));
    const placed: Array<{ x: number; y: number; r: number }> = [];

    for (let attempt = 0; attempt < targetCount * 25 && placed.length < targetCount; attempt++) {
      const isCamera = Math.random() < 0.34;
      const r = isCamera ? 48 + Math.random() * 24 : 38 + Math.random() * 34;
      const pad = r + 16;
      if (this.width <= pad * 2 || this.height <= pad * 2) continue;

      const x = pad + Math.random() * (this.width - pad * 2);
      const y = pad + Math.random() * (this.height - pad * 2);

      const overlaps = placed.some((p) => Math.hypot(p.x - x, p.y - y) < p.r + r + 14);
      if (overlaps) continue;

      placed.push({ x, y, r });
      const style = STYLES[Math.floor(Math.random() * STYLES.length)];

      if (isCamera) {
        const pal = CAMERA_PALETTES[Math.floor(Math.random() * CAMERA_PALETTES.length)];
        const mountSide: 'left' | 'right' | 'top' = x < this.width * 0.25 ? 'left' : x > this.width * 0.75 ? 'right' : 'top';
        this.watchers.push({
          kind: 'camera',
          x,
          y,
          scale: r / 52,
          style,
          bodyColor: pal.body,
          trimColor: pal.trim,
          ledColor: pal.led,
          angle: Math.atan2(this.pointerY - y, this.pointerX - x),
          mountSide,
          phase: Math.random() * Math.PI * 2
        });
      } else {
        const iris = IRIS_PALETTES[Math.floor(Math.random() * IRIS_PALETTES.length)];
        this.watchers.push({
          kind: 'eye',
          x,
          y,
          rx: r * (0.95 + Math.random() * 0.25),
          ry: r * (0.68 + Math.random() * 0.22),
          style,
          irisColor: iris[0],
          irisSecondary: iris[1],
          lookX: 0,
          lookY: 0,
          blink: 0,
          blinkTimer: 60 + Math.floor(Math.random() * 240),
          blinking: false
        });
      }
    }
  }

  private loop = (): void => {
    this.time += 0.035;
    this.update();
    this.draw();
    this.animId = requestAnimationFrame(this.loop);
  };

  private update(): void {
    for (const w of this.watchers) {
      const dx = this.pointerX - w.x;
      const dy = this.pointerY - w.y;

      if (w.kind === 'eye') {
        const dist = Math.hypot(dx, dy) || 1;
        const maxOffX = w.rx * 0.36;
        const maxOffY = w.ry * 0.34;
        const factor = Math.min(1, dist / 140);
        const targetX = (dx / dist) * maxOffX * factor;
        const targetY = (dy / dist) * maxOffY * factor;

        w.lookX += (targetX - w.lookX) * 0.18;
        w.lookY += (targetY - w.lookY) * 0.18;

        w.blinkTimer--;
        if (w.blinkTimer <= 0 && !w.blinking) {
          w.blinking = true;
          w.blink = 0.05;
        }
        if (w.blinking) {
          w.blink += 0.18;
          if (w.blink >= 1.95) {
            w.blink = 0;
            w.blinking = false;
            w.blinkTimer = 110 + Math.floor(Math.random() * 260);
          }
        }
      } else {
        const targetAng = Math.atan2(dy, dx);
        const diff = Math.atan2(Math.sin(targetAng - w.angle), Math.cos(targetAng - w.angle));
        w.angle += diff * 0.14;
      }
    }
  }

  private draw(): void {
    const ctx = this.ctx;
    ctx.fillStyle = '#0e0c18';
    ctx.fillRect(0, 0, this.width, this.height);

    // Subtle surveillance grid
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
    ctx.lineWidth = 1;
    for (let x = 0; x < this.width; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, this.height);
      ctx.stroke();
    }
    for (let y = 0; y < this.height; y += 64) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(this.width, y);
      ctx.stroke();
    }

    for (const w of this.watchers) {
      if (w.kind === 'eye') {
        this.drawEye(ctx, w);
      } else {
        this.drawCamera(ctx, w);
      }
    }
  }

  private drawEye(ctx: CanvasRenderingContext2D, e: WatcherEye): void {
    const blinkAmount = e.blink <= 1 ? e.blink : 2 - e.blink;
    const openScaleY = Math.max(0.06, 1 - blinkAmount);

    ctx.save();
    ctx.translate(e.x, e.y);

    // Clip to eye almond/ellipse contour
    ctx.beginPath();
    ctx.ellipse(0, 0, e.rx, e.ry * openScaleY, 0, 0, Math.PI * 2);
    ctx.save();
    ctx.clip();

    // 1. Sclera background per style
    if (e.style === 'cyber') {
      ctx.fillStyle = '#091526';
      ctx.fillRect(-e.rx, -e.ry, e.rx * 2, e.ry * 2);
    } else if (e.style === 'sketch') {
      ctx.fillStyle = '#f5f0e1';
      ctx.fillRect(-e.rx, -e.ry, e.rx * 2, e.ry * 2);
    } else {
      const sclGrad = ctx.createRadialGradient(0, 0, e.ry * 0.2, 0, 0, e.rx);
      sclGrad.addColorStop(0, '#ffffff');
      sclGrad.addColorStop(1, e.style === 'realistic' ? '#cbd5e1' : '#f1f5f9');
      ctx.fillStyle = sclGrad;
      ctx.fillRect(-e.rx, -e.ry, e.rx * 2, e.ry * 2);
    }

    // 2. Iris & Pupil shifted by (lookX, lookY)
    const ix = e.lookX;
    const iy = e.lookY * openScaleY;
    const irisR = Math.min(e.rx, e.ry) * 0.56;
    const pupilR = irisR * 0.46;

    if (e.style === 'pixel') {
      const px = 6;
      const snap = (v: number) => Math.round(v / px) * px;
      for (let dy = -irisR; dy <= irisR; dy += px) {
        for (let dx = -irisR; dx <= irisR; dx += px) {
          const d = Math.hypot(dx, dy);
          if (d <= pupilR) {
            ctx.fillStyle = '#000000';
            ctx.fillRect(snap(ix + dx), snap(iy + dy), px, px);
          } else if (d <= irisR) {
            ctx.fillStyle = d > irisR * 0.72 ? e.irisColor : e.irisSecondary;
            ctx.fillRect(snap(ix + dx), snap(iy + dy), px, px);
          }
        }
      }
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(snap(ix - irisR * 0.35), snap(iy - irisR * 0.35), px, px);
    } else if (e.style === 'cyber') {
      ctx.strokeStyle = e.irisColor;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(ix, iy, irisR, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = e.irisSecondary;
      ctx.lineWidth = 1.5;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.arc(ix, iy, irisR * 0.72, this.time, this.time + Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = e.irisColor;
      ctx.beginPath();
      ctx.arc(ix, iy, pupilR * 0.8, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Cartoon, Realistic, or Sketch iris
      const irisGrad = ctx.createRadialGradient(ix, iy, pupilR * 0.4, ix, iy, irisR);
      irisGrad.addColorStop(0, e.irisSecondary);
      irisGrad.addColorStop(0.75, e.irisColor);
      irisGrad.addColorStop(1, '#0f172a');
      ctx.fillStyle = irisGrad;
      ctx.beginPath();
      ctx.arc(ix, iy, irisR, 0, Math.PI * 2);
      ctx.fill();

      if (e.style === 'realistic') {
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
        ctx.lineWidth = 1;
        for (let i = 0; i < 16; i++) {
          const a = (i * Math.PI) / 8;
          ctx.beginPath();
          ctx.moveTo(ix + Math.cos(a) * pupilR, iy + Math.sin(a) * pupilR);
          ctx.lineTo(ix + Math.cos(a) * irisR * 0.92, iy + Math.sin(a) * irisR * 0.92);
          ctx.stroke();
        }
      }

      // Pupil
      ctx.fillStyle = '#09090b';
      ctx.beginPath();
      ctx.arc(ix, iy, pupilR, 0, Math.PI * 2);
      ctx.fill();

      // Glossy highlight
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ix - irisR * 0.28, iy - irisR * 0.28, irisR * 0.18, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore(); // end clip

    // Outer contour outline
    ctx.strokeStyle = e.style === 'cyber' ? e.irisColor : '#000000';
    ctx.lineWidth = e.style === 'cartoon' ? 5 : e.style === 'sketch' ? 2.5 : 3;
    ctx.beginPath();
    ctx.ellipse(0, 0, e.rx, e.ry * openScaleY, 0, 0, Math.PI * 2);
    ctx.stroke();

    if (e.style === 'sketch') {
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.45)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(0, 0, e.rx + 4, e.ry * openScaleY + 3, 0.05, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();
  }

  private drawCamera(ctx: CanvasRenderingContext2D, c: SecurityCamera): void {
    ctx.save();
    ctx.translate(c.x, c.y);

    // Wall/ceiling mount bracket
    ctx.strokeStyle = c.trimColor;
    ctx.lineWidth = 5 * c.scale;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    if (c.mountSide === 'top') ctx.lineTo(0, -24 * c.scale);
    else if (c.mountSide === 'left') ctx.lineTo(-24 * c.scale, 0);
    else ctx.lineTo(24 * c.scale, 0);
    ctx.stroke();

    // Rotate camera head toward mouse
    ctx.rotate(c.angle);
    ctx.scale(c.scale, c.scale);

    // Subtle scanning FOV cone
    const fovGrad = ctx.createLinearGradient(24, 0, 115, 0);
    fovGrad.addColorStop(0, c.style === 'cyber' ? 'rgba(34, 211, 238, 0.22)' : 'rgba(255, 255, 255, 0.14)');
    fovGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = fovGrad;
    ctx.beginPath();
    ctx.moveTo(26, -6);
    ctx.lineTo(118, -32);
    ctx.lineTo(118, 32);
    ctx.lineTo(26, 6);
    ctx.closePath();
    ctx.fill();

    // Camera housing body
    ctx.fillStyle = c.bodyColor;
    ctx.strokeStyle = c.style === 'cyber' ? c.ledColor : '#000000';
    ctx.lineWidth = c.style === 'cartoon' ? 4 : 2.5;
    ctx.beginPath();
    ctx.roundRect(-24, -14, 48, 28, c.style === 'pixel' ? 0 : 6);
    ctx.fill();
    ctx.stroke();

    // Lens barrel
    ctx.fillStyle = c.trimColor;
    ctx.beginPath();
    ctx.roundRect(20, -10, 12, 20, 3);
    ctx.fill();
    ctx.stroke();

    // Glowing glass lens
    ctx.fillStyle = c.style === 'cyber' ? c.ledColor : '#0ea5e9';
    ctx.beginPath();
    ctx.arc(30, 0, 5, 0, Math.PI * 2);
    ctx.fill();

    // Blinking recording LED
    const ledOn = Math.sin(this.time * 2.4 + c.phase) > 0;
    ctx.fillStyle = ledOn ? c.ledColor : '#3f3f46';
    ctx.beginPath();
    ctx.arc(-14, -7, 3.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}
