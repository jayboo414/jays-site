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

interface EyeVein {
  angle: number;
  lengthFrac: number;
  curve: number;
  branchOffset: number;
  branchAngle: number;
}

interface WatcherEye {
  kind: 'eye';
  x: number;
  y: number;
  rx: number;
  ry: number;
  style: GraphicStyle;
  irisColor: string;
  irisSecondary: string;
  innerIrisColor: string;
  veins: EyeVein[];
  lookX: number;
  lookY: number;
  blink: number;      // 0 = open, 1 = closed
  blinkTimer: number;
  blinking: boolean;
}

interface MistWisp {
  x: number;
  y: number;
  rx: number;
  ry: number;
  vx: number;
  alpha: number;
  hue: string;
  phase: number;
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

interface TentacleNode {
  x: number;
  y: number;
}

interface Tentacle {
  anchorX: number;
  anchorY: number;
  nodes: TentacleNode[];
  segLen: number;
  baseWidth: number;
  color: string;
  suckerColor: string;
  phase: number;
}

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
  private tentacles: Tentacle[] = [];
  private mistWisps: MistWisp[] = [];
  private terminalLines: string[] = [];
  private terminalTick = 0;

  constructor(@Inject(PLATFORM_ID) platformId: Object) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  ngAfterViewInit(): void {
    if (!this.isBrowser) return;
    const canvas = this.canvasRef.nativeElement;
    this.ctx = canvas.getContext('2d')!;
    this.syncSize();
    this.populateWatchers();
    this.initTentacles();
    this.initMist();
    this.initTerminal();

    this.resizeObserver = new ResizeObserver(() => {
      this.syncSize();
      this.populateWatchers();
      this.initTentacles();
      this.initMist();
      this.initTerminal();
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
    this.initTentacles();
    this.initMist();
    this.initTerminal();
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
        const innerIris = IRIS_PALETTES[Math.floor(Math.random() * IRIS_PALETTES.length)];
        const veinCount = 8 + Math.floor(Math.random() * 6);
        const veins: EyeVein[] = Array.from({ length: veinCount }, (_, vi) => {
          const baseA = (vi / veinCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.35;
          return {
            angle: baseA,
            lengthFrac: 0.38 + Math.random() * 0.34,
            curve: (Math.random() - 0.5) * 0.35,
            branchOffset: 0.45 + Math.random() * 0.3,
            branchAngle: (Math.random() > 0.5 ? 1 : -1) * (0.35 + Math.random() * 0.35)
          };
        });
        this.watchers.push({
          kind: 'eye',
          x,
          y,
          rx: r * (0.95 + Math.random() * 0.25),
          ry: r * (0.68 + Math.random() * 0.22),
          style,
          irisColor: iris[0],
          irisSecondary: iris[1],
          innerIrisColor: innerIris[0],
          veins,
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
    if (document.hidden) {
      this.animId = requestAnimationFrame(this.loop);
      return;
    }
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

    this.updateTentacles();
    this.updateMist();
    this.updateTerminal();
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

    this.drawTerminalOverlay(ctx);
    this.drawMist(ctx, 0.75);

    for (const w of this.watchers) {
      if (w.kind === 'eye') {
        this.drawEye(ctx, w);
      } else {
        this.drawCamera(ctx, w);
      }
    }

    this.drawTentacles(ctx);
    this.drawMist(ctx, 0.45);
    this.drawRecursiveViewport(ctx);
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

    // 1b. Branching sclera veins & capillaries
    ctx.save();
    ctx.lineCap = 'round';
    for (const v of e.veins) {
      const startX = Math.cos(v.angle) * e.rx * 1.02;
      const startY = Math.sin(v.angle) * e.ry * openScaleY * 1.02;
      const endX = Math.cos(v.angle + v.curve) * e.rx * (1 - v.lengthFrac);
      const endY = Math.sin(v.angle + v.curve) * e.ry * openScaleY * (1 - v.lengthFrac);
      const midX = (startX + endX) * 0.5 + Math.sin(v.angle) * 4;
      const midY = (startY + endY) * 0.5 - Math.cos(v.angle) * 4;

      ctx.strokeStyle =
        e.style === 'cyber'
          ? 'rgba(34, 211, 238, 0.4)'
          : e.style === 'sketch'
            ? 'rgba(120, 53, 15, 0.35)'
            : 'rgba(220, 38, 38, 0.48)';
      ctx.lineWidth = e.style === 'cartoon' ? 1.6 : 1.1;
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.quadraticCurveTo(midX, midY, endX, endY);
      ctx.stroke();

      // Secondary capillary fork
      const bx = startX + (endX - startX) * v.branchOffset;
      const by = startY + (endY - startY) * v.branchOffset;
      const bLen = e.rx * v.lengthFrac * 0.45;
      ctx.lineWidth = 0.75;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(
        bx - Math.cos(v.angle + v.branchAngle) * bLen,
        by - Math.sin(v.angle + v.branchAngle) * bLen * openScaleY
      );
      ctx.stroke();
    }
    ctx.restore();

    // 2. Iris & Pupil shifted by (lookX, lookY)
    const ix = e.lookX;
    const iy = e.lookY * openScaleY;
    const irisR = Math.min(e.rx, e.ry) * 0.56;
    const pupilR = irisR * 0.48;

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
      ctx.arc(ix, iy, pupilR * 0.85, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Cartoon, Realistic, or Sketch iris with detailed radial fibers & limbal ring
      const irisGrad = ctx.createRadialGradient(ix, iy, pupilR * 0.4, ix, iy, irisR);
      irisGrad.addColorStop(0, e.irisSecondary);
      irisGrad.addColorStop(0.75, e.irisColor);
      irisGrad.addColorStop(1, '#0f172a');
      ctx.fillStyle = irisGrad;
      ctx.beginPath();
      ctx.arc(ix, iy, irisR, 0, Math.PI * 2);
      ctx.fill();

      // Detailed iris striations & collarette ring
      ctx.strokeStyle = e.style === 'realistic' ? 'rgba(255, 255, 255, 0.28)' : 'rgba(255, 255, 255, 0.16)';
      ctx.lineWidth = 1;
      for (let i = 0; i < 20; i++) {
        const a = (i * Math.PI) / 10;
        ctx.beginPath();
        ctx.moveTo(ix + Math.cos(a) * pupilR * 1.05, iy + Math.sin(a) * pupilR * 1.05);
        ctx.lineTo(ix + Math.cos(a) * irisR * 0.92, iy + Math.sin(a) * irisR * 0.92);
        ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.45)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(ix, iy, irisR * 0.96, 0, Math.PI * 2);
      ctx.stroke();

      // Pupil
      ctx.fillStyle = '#09090b';
      ctx.beginPath();
      ctx.arc(ix, iy, pupilR, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2b. Eyes inside eyes (nested miniature eye inside the pupil + tiny iris satellites)
    const innerRx = pupilR * 0.88;
    const innerRy = pupilR * 0.62 * openScaleY;
    if (innerRx > 4) {
      ctx.fillStyle = e.style === 'cyber' ? '#0f172a' : '#f8fafc';
      ctx.beginPath();
      ctx.ellipse(ix, iy, innerRx, innerRy, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 1;
      ctx.stroke();

      const lookNormX = (e.lookX / Math.max(1, e.rx * 0.36)) * innerRx * 0.25;
      const lookNormY = (e.lookY / Math.max(1, e.ry * 0.34)) * innerRy * 0.25;
      const miniIrisR = Math.min(innerRx, innerRy) * 0.58;
      ctx.fillStyle = e.innerIrisColor;
      ctx.beginPath();
      ctx.arc(ix + lookNormX, iy + lookNormY, miniIrisR, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#09090b';
      ctx.beginPath();
      ctx.arc(ix + lookNormX, iy + lookNormY, miniIrisR * 0.48, 0, Math.PI * 2);
      ctx.fill();
    }

    // Glossy corneal highlights (primary + micro glint)
    if (e.style !== 'pixel') {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
      ctx.beginPath();
      ctx.arc(ix - irisR * 0.28, iy - irisR * 0.28, Math.max(1.5, irisR * 0.16), 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.beginPath();
      ctx.arc(ix + irisR * 0.24, iy + irisR * 0.22, Math.max(1, irisR * 0.08), 0, Math.PI * 2);
      ctx.fill();
    }

    // Subtle upper eyelid cast shadow across sclera
    const lidShadow = ctx.createLinearGradient(0, -e.ry * openScaleY, 0, -e.ry * openScaleY * 0.15);
    lidShadow.addColorStop(0, 'rgba(9, 9, 11, 0.38)');
    lidShadow.addColorStop(1, 'rgba(9, 9, 11, 0)');
    ctx.fillStyle = lidShadow;
    ctx.fillRect(-e.rx, -e.ry * openScaleY, e.rx * 2, e.ry * openScaleY);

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

  private initTentacles(): void {
    const W = this.width;
    const H = this.height;
    const configs = [
      { ax: 0, ay: H * 0.28, color: '#4c1d95', sucker: '#c084fc' },
      { ax: W, ay: H * 0.34, color: '#134e4a', sucker: '#2dd4bf' },
      { ax: W * 0.22, ay: H, color: '#7f1d1d', sucker: '#f87171' },
      { ax: W * 0.78, ay: H, color: '#312e81', sucker: '#818cf8' },
      { ax: W * 0.52, ay: 0, color: '#581c87', sucker: '#e879f9' }
    ];

    const segCount = 22;
    const segLen = Math.max(14, Math.min(26, Math.hypot(W, H) / 48));

    this.tentacles = configs.map((cfg, idx) => {
      const nodes: TentacleNode[] = [];
      for (let i = 0; i < segCount; i++) {
        nodes.push({ x: cfg.ax, y: cfg.ay });
      }
      return {
        anchorX: cfg.ax,
        anchorY: cfg.ay,
        nodes,
        segLen,
        baseWidth: 16,
        color: cfg.color,
        suckerColor: cfg.sucker,
        phase: idx * 1.4
      };
    });
  }

  private updateTentacles(): void {
    for (const t of this.tentacles) {
      const nodes = t.nodes;
      const tipIdx = nodes.length - 1;

      // Steer tip toward mouse with organic slithering wave
      const tip = nodes[tipIdx];
      const dx = this.pointerX - tip.x;
      const dy = this.pointerY - tip.y;
      const dist = Math.hypot(dx, dy) || 1;
      const waveX = Math.cos(this.time * 2.2 + t.phase) * 18;
      const waveY = Math.sin(this.time * 2.6 + t.phase) * 18;
      const chaseSpeed = Math.min(9, dist * 0.08);
      tip.x += (dx / dist) * chaseSpeed + waveX * 0.08;
      tip.y += (dy / dist) * chaseSpeed + waveY * 0.08;

      // Backward FABRIK pass from tip to anchor
      for (let i = tipIdx - 1; i >= 0; i--) {
        const next = nodes[i + 1];
        const curr = nodes[i];
        const vx = curr.x - next.x;
        const vy = curr.y - next.y;
        const d = Math.hypot(vx, vy) || 1;
        const slither = Math.sin(this.time * 3.1 - i * 0.45 + t.phase) * 1.8;
        const nx = -vy / d;
        const ny = vx / d;
        curr.x = next.x + (vx / d) * t.segLen + nx * slither;
        curr.y = next.y + (vy / d) * t.segLen + ny * slither;
      }

      // Forward FABRIK pass pinning base at anchor
      nodes[0].x = t.anchorX;
      nodes[0].y = t.anchorY;
      for (let i = 1; i < nodes.length; i++) {
        const prev = nodes[i - 1];
        const curr = nodes[i];
        const vx = curr.x - prev.x;
        const vy = curr.y - prev.y;
        const d = Math.hypot(vx, vy) || 1;
        curr.x = prev.x + (vx / d) * t.segLen;
        curr.y = prev.y + (vy / d) * t.segLen;
      }
    }
  }

  private drawTentacles(ctx: CanvasRenderingContext2D): void {
    for (const t of this.tentacles) {
      const nodes = t.nodes;
      for (let i = 0; i < nodes.length - 1; i++) {
        const a = nodes[i];
        const b = nodes[i + 1];
        const frac = 1 - i / nodes.length;
        const w = Math.max(2.5, t.baseWidth * frac);

        ctx.strokeStyle = t.color;
        ctx.lineWidth = w;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();

        // Glowing sucker dots along the tentacle
        if (i % 2 === 1 && i < nodes.length - 2) {
          ctx.fillStyle = t.suckerColor;
          ctx.beginPath();
          ctx.arc(a.x, a.y, Math.max(1.5, w * 0.24), 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  }

  private initTerminal(): void {
    this.terminalLines = [];
    for (let i = 0; i < 18; i++) {
      this.terminalLines.push(this.randomTerminalLine());
    }
  }

  private randomTerminalLine(): string {
    const px = Math.round(this.pointerX);
    const py = Math.round(this.pointerY);
    const hex = () => Math.floor(Math.random() * 0xffff).toString(16).padStart(4, '0').toUpperCase();
    const templates = [
      `[CAM_${String(1 + Math.floor(Math.random() * 9)).padStart(2, '0')}] LOCK TARGET -> (${px}, ${py})`,
      `0x${hex()}${hex()} :: IRIS_VECTOR_SYNC OK`,
      `KERNEL::TRACE 10.0.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)} [ACTIVE]`,
      `NEURAL_FEED >> PUPIL_DILATION=${(0.4 + Math.random() * 0.55).toFixed(2)}`,
      `TENTACLE_IK::SOLVE ITER=${Math.floor(10 + Math.random() * 89)} CONVERGED`,
      `MEM_ADDR 0x${hex()} -> RETINA_BUFFER_FLUSH`,
      `STREAM_PORT_${8000 + Math.floor(Math.random() * 999)} :: REC_RECURSIVE`
    ];
    return templates[Math.floor(Math.random() * templates.length)];
  }

  private updateTerminal(): void {
    this.terminalTick++;
    if (this.terminalTick % 9 === 0) {
      this.terminalLines.push(this.randomTerminalLine());
      const maxLines = Math.max(12, Math.floor(this.height / 20));
      if (this.terminalLines.length > maxLines) {
        this.terminalLines.shift();
      }
    }
  }

  private drawTerminalOverlay(ctx: CanvasRenderingContext2D): void {
    ctx.save();
    ctx.font = '13px "Courier New", monospace';
    ctx.fillStyle = 'rgba(34, 197, 94, 0.28)';
    const x = 18;
    let y = 26;
    for (let i = 0; i < this.terminalLines.length; i++) {
      const cursor = i === this.terminalLines.length - 1 && Math.floor(this.time * 4) % 2 === 0 ? ' ▌' : '';
      ctx.fillText(this.terminalLines[i] + cursor, x, y);
      y += 18;
    }
    ctx.restore();
  }

  private drawRecursiveViewport(ctx: CanvasRenderingContext2D): void {
    const canvas = this.canvasRef.nativeElement;
    const vw = Math.max(170, Math.min(270, Math.floor(this.width * 0.24)));
    const vh = Math.floor((vw * this.height) / Math.max(1, this.width));
    const vx = this.width - vw - 18;
    const vy = this.height - vh - 18;
    if (vx < 10 || vy < 10) return;

    ctx.save();

    // Monitor bezel
    ctx.fillStyle = '#09090b';
    ctx.strokeStyle = '#22c55e';
    ctx.lineWidth = 2;
    ctx.fillRect(vx - 6, vy - 22, vw + 12, vh + 28);
    ctx.strokeRect(vx - 6, vy - 22, vw + 12, vh + 28);

    // Draw nested recursive snapshots of the live canvas inside the viewport
    let rx = vx;
    let ry = vy;
    let rw = vw;
    let rh = vh;
    for (let depth = 0; depth < 4; depth++) {
      ctx.drawImage(canvas, 0, 0, this.width, this.height, rx, ry, rw, rh);
      ctx.strokeStyle = 'rgba(34, 197, 94, 0.45)';
      ctx.lineWidth = 1;
      ctx.strokeRect(rx, ry, rw, rh);
      const scale = 0.24;
      const nextW = rw * scale;
      const nextH = rh * scale;
      rx = rx + rw - nextW - 4;
      ry = ry + rh - nextH - 4;
      rw = nextW;
      rh = nextH;
    }

    // Subtle CRT scanlines over viewport
    ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
    for (let sy = vy; sy < vy + vh; sy += 4) {
      ctx.fillRect(vx, sy, vw, 1);
    }

    // Header bar: REC dot + label
    ctx.fillStyle = '#22c55e';
    ctx.font = 'bold 11px "Courier New", monospace';
    ctx.fillText('CAM_FEED :: RECURSIVE', vx + 4, vy - 7);

    if (Math.sin(this.time * 3) > 0) {
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(vx + vw - 10, vy - 11, 4, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  private initMist(): void {
    const hues = ['148, 163, 184', '139, 92, 246', '56, 189, 248'];
    this.mistWisps = Array.from({ length: 14 }, (_, i) => ({
      x: Math.random() * this.width,
      y: Math.random() * this.height,
      rx: 130 + Math.random() * 190,
      ry: 45 + Math.random() * 65,
      vx: (i % 2 === 0 ? 1 : -1) * (0.18 + Math.random() * 0.24),
      alpha: 0.035 + Math.random() * 0.035,
      hue: hues[i % hues.length],
      phase: Math.random() * Math.PI * 2
    }));
  }

  private updateMist(): void {
    for (const m of this.mistWisps) {
      m.x += m.vx;
      if (m.vx > 0 && m.x - m.rx > this.width) m.x = -m.rx;
      if (m.vx < 0 && m.x + m.rx < 0) m.x = this.width + m.rx;
    }
  }

  private drawMist(ctx: CanvasRenderingContext2D, intensity: number): void {
    ctx.save();
    for (const m of this.mistWisps) {
      const my = m.y + Math.sin(this.time * 0.4 + m.phase) * 10;
      const grad = ctx.createRadialGradient(m.x, my, 0, m.x, my, m.rx);
      grad.addColorStop(0, `rgba(${m.hue}, ${(m.alpha * intensity).toFixed(3)})`);
      grad.addColorStop(1, `rgba(${m.hue}, 0)`);
      ctx.fillStyle = grad;
      ctx.save();
      ctx.translate(m.x, my);
      ctx.scale(1, m.ry / m.rx);
      ctx.beginPath();
      ctx.arc(0, 0, m.rx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }
}
