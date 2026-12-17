import { isPlatformBrowser } from '@angular/common';
import {
  AfterViewInit,
  Component,
  ElementRef,
  Inject,
  OnDestroy,
  PLATFORM_ID,
  ViewChild,
} from '@angular/core';

type SavannaAnimalKind =
  | 'elephant'
  | 'lion'
  | 'zebra'
  | 'giraffe'
  | 'ostrich'
  | 'rhino'
  | 'antelope'
  | 'jackal'
  | 'hyena'
  | 'warthog'
  | 'meerkat';
type EmoteKind = 'heart' | 'note' | 'alert' | 'question';

interface SavannaAnimal {
  kind: SavannaAnimalKind;
  variant: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  facing: 1 | -1;
  state: 'idle' | 'walk' | 'graze' | 'excited';
  stateTimer: number;
  animPhase: number;
  hopY: number;
  hopVel: number;
  emote: EmoteKind | null;
  emoteTimer: number;
  cooldown: number;
}

interface AcaciaTree {
  x: number;
  y: number;
  scale: number;
  shakeTimer: number;
}

interface Bush {
  x: number;
  y: number;
  berries: boolean;
  shakeTimer: number;
}

interface TallGrass {
  x: number;
  y: number;
  phase: number;
  rustle: number;
}

interface Puddle {
  x: number;
  y: number;
  w: number;
  h: number;
  rippleTimer: number;
}

interface PixelParticle {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  color: string;
  size: number;
  life: number;
  gravity: number;
}

interface DustMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  phase: number;
}

const PIXEL_SCALE = 4;

@Component({
  selector: 'app-savanna',
  standalone: true,
  templateUrl: './savanna.component.html',
  styleUrl: './savanna.component.scss',
})
export class SavannaComponent implements AfterViewInit, OnDestroy {
  @ViewChild('savannaCanvas', { static: true }) canvasRef!: ElementRef<HTMLCanvasElement>;

  private ctx!: CanvasRenderingContext2D;
  private animFrameId: number | null = null;
  private lastTime = 0;
  private readonly isBrowser: boolean;

  private gridW = 320;
  private gridH = 180;

  private animals: SavannaAnimal[] = [];
  private trees: AcaciaTree[] = [];
  private bushes: Bush[] = [];
  private grasses: TallGrass[] = [];
  private puddles: Puddle[] = [];
  private particles: PixelParticle[] = [];
  private motes: DustMote[] = [];

  private mouseX = -999;
  private mouseY = -999;
  private resizeObserver?: ResizeObserver;

  constructor(@Inject(PLATFORM_ID) platformId: Object) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  ngAfterViewInit(): void {
    if (!this.isBrowser) return;
    const canvas = this.canvasRef.nativeElement;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    this.ctx = ctx;

    this.resizeCanvas();
    this.resizeObserver = new ResizeObserver(() => this.resizeCanvas());
    this.resizeObserver.observe(canvas);

    this.lastTime = performance.now();
    this.loop(this.lastTime);
  }

  ngOnDestroy(): void {
    if (this.animFrameId !== null && this.isBrowser) {
      cancelAnimationFrame(this.animFrameId);
    }
    this.resizeObserver?.disconnect();
  }

  private resizeCanvas(): void {
    const canvas = this.canvasRef.nativeElement;
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(160, Math.floor(rect.width / PIXEL_SCALE));
    const h = Math.max(100, Math.floor(rect.height / PIXEL_SCALE));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      this.gridW = w;
      this.gridH = h;
      this.ctx.imageSmoothingEnabled = false;
      this.buildWorld();
    }
  }

  private buildWorld(): void {
    const W = this.gridW;
    const H = this.gridH;

    this.animals = [];
    this.trees = [];
    this.bushes = [];
    this.grasses = [];
    this.puddles = [];
    this.particles = [];
    this.motes = [];

    // 1. Watering puddles
    this.puddles.push(
      { x: Math.floor(W * 0.34), y: Math.floor(H * 0.56), w: 34, h: 16, rippleTimer: 0 },
      { x: Math.floor(W * 0.72), y: Math.floor(H * 0.36), w: 26, h: 12, rippleTimer: 0 }
    );

    // 2. Acacia Trees
    const treeSpots = [
      { fx: 0.16, fy: 0.24, s: 1 },
      { fx: 0.52, fy: 0.2, s: 1 },
      { fx: 0.85, fy: 0.28, s: 1 },
      { fx: 0.22, fy: 0.82, s: 1 },
      { fx: 0.68, fy: 0.84, s: 1 },
    ];
    for (const ts of treeSpots) {
      this.trees.push({
        x: Math.floor(W * ts.fx),
        y: Math.floor(H * ts.fy),
        scale: ts.s,
        shakeTimer: 0,
      });
    }

    // 3. Savanna Bushes
    const bushCount = Math.max(8, Math.floor(W / 38));
    for (let i = 0; i < bushCount; i++) {
      this.bushes.push({
        x: 16 + Math.floor(Math.random() * (W - 32)),
        y: 22 + Math.floor(Math.random() * (H - 36)),
        berries: i % 2 === 0,
        shakeTimer: 0,
      });
    }

    // 4. Tall Savanna Grass patches
    const grassCount = Math.max(45, Math.floor((W * H) / 750));
    for (let i = 0; i < grassCount; i++) {
      const gx = 8 + Math.floor(Math.random() * (W - 16));
      const gy = 14 + Math.floor(Math.random() * (H - 22));
      if (this.isNearPuddle(gx, gy, 4)) continue;
      this.grasses.push({
        x: gx,
        y: gy,
        phase: Math.random() * Math.PI * 2,
        rustle: 0,
      });
    }

    // 5. Animals: Elephants, Lions, Zebras, Giraffes, Ostriches, Rhinos, Antelopes, Jackals, Hyenas, Warthogs, Meerkats
    this.spawnAnimals('elephant', 3);
    this.spawnAnimals('lion', 3);
    this.spawnAnimals('zebra', 4);
    this.spawnAnimals('giraffe', 3);
    this.spawnAnimals('ostrich', 4);
    this.spawnAnimals('rhino', 2);
    this.spawnAnimals('antelope', 4);
    this.spawnAnimals('jackal', 3);
    this.spawnAnimals('hyena', 3);
    this.spawnAnimals('warthog', 3);
    this.spawnAnimals('meerkat', 4);

    // 6. Sunlit dust motes
    for (let i = 0; i < 14; i++) {
      this.motes.push({
        x: Math.random() * W,
        y: Math.random() * H,
        vx: 3 + Math.random() * 4,
        vy: (Math.random() - 0.5) * 2,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  private isNearPuddle(x: number, y: number, pad: number): boolean {
    for (const p of this.puddles) {
      if (x >= p.x - p.w / 2 - pad && x <= p.x + p.w / 2 + pad && y >= p.y - p.h / 2 - pad && y <= p.y + p.h / 2 + pad) {
        return true;
      }
    }
    return false;
  }

  private spawnAnimals(kind: SavannaAnimalKind, count: number): void {
    for (let i = 0; i < count; i++) {
      this.animals.push({
        kind,
        variant: i % 2,
        x: 24 + Math.random() * (this.gridW - 48),
        y: 26 + Math.random() * (this.gridH - 44),
        vx: 0,
        vy: 0,
        facing: Math.random() < 0.5 ? 1 : -1,
        state: Math.random() < 0.5 ? 'idle' : 'graze',
        stateTimer: 1 + Math.random() * 2.5,
        animPhase: Math.random() * Math.PI * 2,
        hopY: 0,
        hopVel: 0,
        emote: null,
        emoteTimer: 0,
        cooldown: 0,
      });
    }
  }

  // ---------- Mouse & Click Interactions ----------

  onMouseMove(event: MouseEvent): void {
    const rect = this.canvasRef.nativeElement.getBoundingClientRect();
    this.mouseX = ((event.clientX - rect.left) / rect.width) * this.gridW;
    this.mouseY = ((event.clientY - rect.top) / rect.height) * this.gridH;

    for (const g of this.grasses) {
      const d = Math.hypot(g.x - this.mouseX, g.y - 3 - this.mouseY);
      if (d < 13) g.rustle = Math.max(g.rustle, 1 - d / 13);
    }

    for (const b of this.bushes) {
      if (Math.hypot(b.x - this.mouseX, b.y - 3 - this.mouseY) < 12) {
        b.shakeTimer = Math.max(b.shakeTimer, 0.25);
      }
    }

    for (const a of this.animals) {
      const d = Math.hypot(a.x - this.mouseX, a.y - 4 - this.mouseY);
      if (d < 28 && a.cooldown <= 0) {
        a.facing = this.mouseX >= a.x ? 1 : -1;
        if (d < 15) {
          const dx = a.x - this.mouseX;
          const dy = a.y - this.mouseY;
          const len = Math.hypot(dx, dy) || 1;
          const spd = a.kind === 'ostrich' || a.kind === 'zebra' ? 28 : 16;
          a.vx = (dx / len) * spd;
          a.vy = (dy / len) * spd * 0.7;
          a.facing = a.vx >= 0 ? 1 : -1;
          a.state = 'walk';
          a.stateTimer = 0.85;
          a.hopVel = Math.max(a.hopVel, 24);
          a.emote = 'alert';
          a.emoteTimer = 0.9;
          a.cooldown = 0.85;
        } else if (a.state !== 'excited') {
          a.emote = 'question';
          a.emoteTimer = 0.75;
          a.cooldown = 1.1;
        }
      }
    }
  }

  onMouseLeave(): void {
    this.mouseX = -999;
    this.mouseY = -999;
  }

  onClick(event: MouseEvent): void {
    const rect = this.canvasRef.nativeElement.getBoundingClientRect();
    const cx = ((event.clientX - rect.left) / rect.width) * this.gridW;
    const cy = ((event.clientY - rect.top) / rect.height) * this.gridH;

    // 1. Excite nearby animals
    for (const a of this.animals) {
      const d = Math.hypot(a.x - cx, a.y - 4 - cy);
      if (d < 44) {
        a.state = 'excited';
        a.stateTimer = 1.2;
        a.hopVel = a.kind === 'elephant' ? 32 : 44;
        a.emote = d < 22 ? 'heart' : 'note';
        a.emoteTimer = 1.6;
        a.cooldown = 0.4;

        const dx = a.x - cx;
        const dy = a.y - cy;
        const len = Math.hypot(dx, dy) || 1;
        const burst = a.kind === 'ostrich' || a.kind === 'zebra' ? 32 : 18;
        a.vx = (dx / len) * burst;
        a.vy = (dy / len) * burst * 0.7;
        a.facing = a.vx >= 0 ? 1 : -1;

        this.spawnAnimalBurst(a);
      }
    }

    // 2. Shake Acacia trees & drop leaves
    for (const tr of this.trees) {
      if (Math.hypot(tr.x - cx, tr.y - 14 - cy) < 26) {
        tr.shakeTimer = 0.6;
        for (let i = 0; i < 6; i++) {
          this.particles.push({
            x: tr.x + (Math.random() - 0.5) * 22,
            y: tr.y - 18 + (Math.random() - 0.5) * 6,
            z: 8,
            vx: (Math.random() - 0.5) * 20,
            vy: (Math.random() - 0.5) * 8,
            vz: 12,
            color: i % 2 === 0 ? '#66ab4b' : '#82c45e',
            size: 1,
            life: 0.9,
            gravity: 28,
          });
        }
      }
    }

    // 3. Shake bushes & drop berries/leaves
    for (const b of this.bushes) {
      if (Math.hypot(b.x - cx, b.y - 3 - cy) < 18) {
        b.shakeTimer = 0.5;
        for (let i = 0; i < 4; i++) {
          this.particles.push({
            x: b.x + (Math.random() - 0.5) * 8,
            y: b.y - 3,
            z: 4,
            vx: (Math.random() - 0.5) * 18,
            vy: (Math.random() - 0.5) * 8,
            vz: 18,
            color: b.berries && i === 0 ? '#e84a5f' : '#66ab4b',
            size: 1,
            life: 0.7,
            gravity: 50,
          });
        }
      }
    }

    // 4. Rustle tall grass
    for (const g of this.grasses) {
      if (Math.hypot(g.x - cx, g.y - 3 - cy) < 22) {
        g.rustle = 1.25;
      }
    }

    // 5. Splash puddles
    for (const p of this.puddles) {
      if (Math.abs(p.x - cx) <= p.w / 2 + 10 && Math.abs(p.y - cy) <= p.h / 2 + 10) {
        p.rippleTimer = 0.9;
        for (let i = 0; i < 8; i++) {
          this.particles.push({
            x: cx + (Math.random() - 0.5) * 8,
            y: cy,
            z: 2,
            vx: (Math.random() - 0.5) * 28,
            vy: (Math.random() - 0.5) * 14,
            vz: 26 + Math.random() * 14,
            color: i % 2 === 0 ? '#8cd4f5' : '#ffffff',
            size: 1,
            life: 0.65,
            gravity: 85,
          });
        }
      }
    }
  }

  private spawnAnimalBurst(a: SavannaAnimal): void {
    const isElephant = a.kind === 'elephant';
    for (let i = 0; i < 5; i++) {
      this.particles.push({
        x: a.x + (isElephant ? a.facing * 8 : (Math.random() - 0.5) * 6),
        y: a.y,
        z: isElephant ? 7 : 2,
        vx: (isElephant ? a.facing * (12 + Math.random() * 16) : (Math.random() - 0.5) * 22),
        vy: (Math.random() - 0.5) * 10,
        vz: 24 + Math.random() * 12,
        color: isElephant ? '#8cd4f5' : '#e6cc8a',
        size: 1,
        life: 0.65,
        gravity: 75,
      });
    }
  }

  // ---------- Main Loop ----------

  private loop = (now: number): void => {
    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
    this.lastTime = now;
    const tSec = now / 1000;

    this.update(dt, tSec);
    this.render(tSec);

    this.animFrameId = requestAnimationFrame(this.loop);
  };

  private update(dt: number, tSec: number): void {
    for (const a of this.animals) {
      a.animPhase += dt * (a.state === 'walk' || a.state === 'excited' ? 10 : 3);
      if (a.cooldown > 0) a.cooldown -= dt;
      if (a.emoteTimer > 0) {
        a.emoteTimer -= dt;
        if (a.emoteTimer <= 0) a.emote = null;
      }

      if (a.hopY > 0 || a.hopVel !== 0) {
        a.hopY += a.hopVel * dt;
        a.hopVel -= 140 * dt;
        if (a.hopY <= 0) {
          a.hopY = 0;
          a.hopVel = 0;
        }
      }

      a.stateTimer -= dt;
      if (a.stateTimer <= 0) {
        const roll = Math.random();
        if (roll < 0.45) {
          a.state = 'walk';
          const angle = Math.random() * Math.PI * 2;
          const spd = a.kind === 'ostrich' ? 15 : a.kind === 'zebra' ? 12 : 8;
          a.vx = Math.cos(angle) * spd;
          a.vy = Math.sin(angle) * spd * 0.65;
          a.facing = a.vx >= 0 ? 1 : -1;
          a.stateTimer = 1.4 + Math.random() * 2.2;
        } else if (roll < 0.75) {
          a.state = 'graze';
          a.vx = 0;
          a.vy = 0;
          a.stateTimer = 1.6 + Math.random() * 2.4;
        } else {
          a.state = 'idle';
          a.vx = 0;
          a.vy = 0;
          a.stateTimer = 1.2 + Math.random() * 2.0;
        }
      }

      if (a.state === 'walk' || a.state === 'excited') {
        a.x += a.vx * dt;
        a.y += a.vy * dt;
        if (a.state === 'excited') {
          a.vx *= 0.94;
          a.vy *= 0.94;
        }
      }

      const padX = 16;
      const minY = 22;
      const maxY = this.gridH - 10;
      if (a.x < padX) {
        a.x = padX;
        a.vx = Math.abs(a.vx);
        a.facing = 1;
      } else if (a.x > this.gridW - padX) {
        a.x = this.gridW - padX;
        a.vx = -Math.abs(a.vx);
        a.facing = -1;
      }
      if (a.y < minY) {
        a.y = minY;
        a.vy = Math.abs(a.vy);
      } else if (a.y > maxY) {
        a.y = maxY;
        a.vy = -Math.abs(a.vy);
      }
    }

    for (const g of this.grasses) {
      if (g.rustle > 0) g.rustle = Math.max(0, g.rustle - dt * 2.2);
    }
    for (const tr of this.trees) {
      if (tr.shakeTimer > 0) tr.shakeTimer = Math.max(0, tr.shakeTimer - dt);
    }
    for (const b of this.bushes) {
      if (b.shakeTimer > 0) b.shakeTimer = Math.max(0, b.shakeTimer - dt);
    }
    for (const p of this.puddles) {
      if (p.rippleTimer > 0) p.rippleTimer = Math.max(0, p.rippleTimer - dt);
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.life -= dt;
      if (pt.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.z += pt.vz * dt;
      pt.vz -= pt.gravity * dt;
      if (pt.z < 0) {
        pt.z = 0;
        pt.vz = -pt.vz * 0.35;
        pt.vx *= 0.6;
        pt.vy *= 0.6;
      }
    }

    for (const m of this.motes) {
      m.x += m.vx * dt;
      m.y += (m.vy + Math.sin(tSec * 2 + m.phase) * 1.5) * dt;
      if (m.x > this.gridW + 4) m.x = -3;
      if (m.y < 0) m.y = this.gridH - 1;
      if (m.y >= this.gridH) m.y = 0;
    }
  }

  // ---------- Pixel-Art Rendering ----------

  private render(tSec: number): void {
    const ctx = this.ctx;
    const W = this.gridW;
    const H = this.gridH;

    // 1. Warm golden savanna plain
    ctx.fillStyle = '#c4a64b';
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = '#b8993e';
    for (let y = 0; y < H; y += 18) {
      for (let x = ((y / 18) % 2) * 18; x < W; x += 36) {
        ctx.fillRect(x, y, 18, 9);
      }
    }

    // Cozy dusty savanna trail
    ctx.fillStyle = '#c98a55';
    ctx.fillRect(0, Math.floor(H * 0.48), W, 8);
    ctx.fillStyle = '#d69c69';
    for (let x = 4; x < W; x += 14) {
      ctx.fillRect(x, Math.floor(H * 0.48) + 2, 3, 1);
      ctx.fillRect(x + 7, Math.floor(H * 0.48) + 5, 2, 1);
    }

    // 2. Rock mountains & cascading waterfall + watering puddles
    this.drawRockMountainsAndWaterfall(ctx, tSec);
    for (const p of this.puddles) {
      this.drawPuddle(ctx, p, tSec);
    }

    // 3. Depth-sorted tall grass, bushes, animals, and acacia trees
    type DrawItem = { y: number; draw: () => void };
    const drawList: DrawItem[] = [];

    for (const g of this.grasses) {
      drawList.push({ y: g.y, draw: () => this.drawGrass(ctx, g, tSec) });
    }
    for (const b of this.bushes) {
      drawList.push({ y: b.y, draw: () => this.drawBush(ctx, b) });
    }
    for (const a of this.animals) {
      drawList.push({ y: a.y, draw: () => this.drawAnimal(ctx, a) });
    }
    for (const tr of this.trees) {
      drawList.push({ y: tr.y, draw: () => this.drawAcaciaTree(ctx, tr) });
    }

    drawList.sort((a, b) => a.y - b.y);
    for (const item of drawList) item.draw();

    // 4. Particles & sunlit dust motes
    for (const pt of this.particles) {
      ctx.fillStyle = pt.color;
      ctx.fillRect(Math.round(pt.x), Math.round(pt.y - pt.z), pt.size, pt.size);
    }
    ctx.fillStyle = 'rgba(255, 246, 196, 0.55)';
    for (const m of this.motes) {
      ctx.fillRect(Math.round(m.x), Math.round(m.y), 1, 1);
    }
  }

  private drawRockMountainsAndWaterfall(ctx: CanvasRenderingContext2D, tSec: number): void {
    const W = this.gridW;
    const H = this.gridH;
    const wfX = Math.floor(W * 0.72);
    const poolY = Math.floor(H * 0.36);

    // Stepped sandstone & granite rock mountain range along the top ridge
    const peaks = [
      { cx: Math.floor(W * 0.12), w: 56, h: 20 },
      { cx: Math.floor(W * 0.28), w: 46, h: 16 },
      { cx: Math.floor(W * 0.45), w: 62, h: 22 },
      { cx: wfX - 2, w: 68, h: Math.max(24, poolY - 6) },
      { cx: Math.floor(W * 0.91), w: 52, h: 18 },
    ];

    for (const pk of peaks) {
      const left = pk.cx - Math.floor(pk.w / 2);
      // Base shadow
      ctx.fillStyle = 'rgba(0,0,0,0.16)';
      ctx.fillRect(left + 2, pk.h, pk.w - 4, 3);

      // Dark rock cliff base
      ctx.fillStyle = '#6b4226';
      ctx.fillRect(left, 0, pk.w, pk.h);

      // Mid sandstone rock layers
      ctx.fillStyle = '#8d5632';
      ctx.fillRect(left + 4, 0, pk.w - 10, pk.h - 3);

      // Stepped sunlit ridge highlights
      ctx.fillStyle = '#b47447';
      ctx.fillRect(left + 8, 0, Math.floor(pk.w * 0.55), Math.max(4, pk.h - 8));
      ctx.fillStyle = '#d19262';
      ctx.fillRect(left + 12, 0, Math.floor(pk.w * 0.32), Math.max(3, pk.h - 12));

      // Scattered gray granite boulders at the mountain base
      ctx.fillStyle = '#78716c';
      ctx.fillRect(left + 3, pk.h - 3, 5, 3);
      ctx.fillRect(left + pk.w - 9, pk.h - 3, 5, 3);
      ctx.fillStyle = '#a8a29e';
      ctx.fillRect(left + 4, pk.h - 3, 2, 1);
      ctx.fillRect(left + pk.w - 8, pk.h - 3, 2, 1);
    }

    // Animated pixel waterfall pouring down the cliff at wfX into the upper-right watering hole
    const wfTop = 2;
    const wfBot = poolY - 1;
    const wfW = 10;
    const wfLeft = wfX - Math.floor(wfW / 2);

    // Rock channel walls
    ctx.fillStyle = '#4a2c18';
    ctx.fillRect(wfLeft - 2, wfTop, wfW + 4, wfBot - wfTop);

    // Deep blue rushing water column
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(wfLeft, wfTop, wfW, wfBot - wfTop);

    // Bright cyan inner stream
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(wfLeft + 2, wfTop, wfW - 4, wfBot - wfTop);

    // Animated falling white foam streaks
    const frame = Math.floor(tSec * 14);
    ctx.fillStyle = '#e0f2fe';
    for (let y = wfTop + (frame % 4); y < wfBot - 1; y += 4) {
      ctx.fillRect(wfLeft + 1, y, 2, 2);
      ctx.fillRect(wfLeft + 5, y + 1, 2, 2);
    }
    for (let y = wfTop + ((frame + 2) % 5); y < wfBot - 1; y += 5) {
      ctx.fillRect(wfLeft + 3, y, 1, 3);
      ctx.fillRect(wfLeft + 7, y, 1, 2);
    }

    // Bubbling splash mist at the bottom of the waterfall
    const splashShift = frame % 2;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(wfLeft - 2 + splashShift, wfBot - 2, wfW + 4, 2);
    ctx.fillStyle = '#bae6fd';
    ctx.fillRect(wfLeft - 3, wfBot - 1, 2, 2);
    ctx.fillRect(wfLeft + wfW + 1, wfBot - 1, 2, 2);
  }

  private drawPuddle(ctx: CanvasRenderingContext2D, p: Puddle, tSec: number): void {
    const x = Math.round(p.x - p.w / 2);
    const y = Math.round(p.y - p.h / 2);
    // Muddy bank
    ctx.fillStyle = '#9c7344';
    ctx.fillRect(x - 2, y - 1, p.w + 4, p.h + 2);
    // Water body
    ctx.fillStyle = '#5eb8e5';
    ctx.fillRect(x, y, p.w, p.h);
    ctx.fillStyle = '#8cd4f5';
    ctx.fillRect(x + 2, y + 2, p.w - 6, Math.max(2, p.h - 6));

    // Shimmer / click ripple
    ctx.fillStyle = '#d9f4ff';
    if (p.rippleTimer > 0) {
      const rw = Math.round((1 - p.rippleTimer) * 10);
      ctx.fillRect(p.x - rw, p.y - 1, rw * 2, 1);
      ctx.fillRect(p.x - Math.floor(rw / 2), p.y + 2, rw, 1);
    } else {
      const rx = x + 4 + Math.round(Math.sin(tSec * 2 + p.x) * 2);
      ctx.fillRect(rx, y + 3, 5, 1);
    }
  }

  private drawGrass(ctx: CanvasRenderingContext2D, g: TallGrass, tSec: number): void {
    const sway = Math.round(Math.sin(tSec * 2.5 + g.phase) * (0.7 + g.rustle * 1.8));
    const x = Math.round(g.x);
    const y = Math.round(g.y);
    ctx.fillStyle = '#9c8b32';
    ctx.fillRect(x - 1, y - 2, 1, 2);
    ctx.fillRect(x + 1, y - 2, 1, 2);
    ctx.fillStyle = '#e5c85c';
    ctx.fillRect(x - 1 + sway, y - 4, 1, 2);
    ctx.fillRect(x + 1 + sway, y - 5, 1, 3);
  }

  private drawBush(ctx: CanvasRenderingContext2D, b: Bush): void {
    const jx = b.shakeTimer > 0 ? Math.round(Math.sin(b.shakeTimer * 55) * 1.2) : 0;
    const x = Math.round(b.x) + jx;
    const y = Math.round(b.y);

    ctx.fillStyle = 'rgba(0,0,0,0.16)';
    ctx.fillRect(x - 5, y, 10, 2);

    ctx.fillStyle = '#3d7833';
    ctx.fillRect(x - 5, y - 5, 10, 5);
    ctx.fillRect(x - 3, y - 7, 6, 2);

    ctx.fillStyle = '#5c9e47';
    ctx.fillRect(x - 4, y - 6, 8, 4);

    if (b.berries) {
      ctx.fillStyle = '#e84a5f';
      ctx.fillRect(x - 2, y - 4, 1, 1);
      ctx.fillRect(x + 2, y - 5, 1, 1);
    }
  }

  private drawAcaciaTree(ctx: CanvasRenderingContext2D, tr: AcaciaTree): void {
    const jx = tr.shakeTimer > 0 ? Math.round(Math.sin(tr.shakeTimer * 55) * 1.5) : 0;
    const x = Math.round(tr.x);
    const y = Math.round(tr.y);

    // Wide savanna shade shadow
    ctx.fillStyle = 'rgba(0,0,0,0.15)';
    ctx.fillRect(x - 13, y - 1, 26, 3);

    // Tall forked acacia trunk
    ctx.fillStyle = '#734829';
    ctx.fillRect(x - 2, y - 16, 4, 16);
    ctx.fillRect(x - 6, y - 18, 4, 3);
    ctx.fillRect(x + 2, y - 18, 4, 3);

    // Flat-topped spreading acacia canopy
    const cx = x + jx;
    ctx.fillStyle = '#3d7833';
    ctx.fillRect(cx - 16, y - 22, 32, 5);
    ctx.fillRect(cx - 12, y - 25, 24, 3);

    ctx.fillStyle = '#5c9e47';
    ctx.fillRect(cx - 14, y - 23, 28, 4);
    ctx.fillRect(cx - 10, y - 26, 20, 2);

    ctx.fillStyle = '#7bbf5c';
    ctx.fillRect(cx - 10, y - 25, 16, 2);
  }

  private drawAnimal(ctx: CanvasRenderingContext2D, a: SavannaAnimal): void {
    const x = Math.round(a.x);
    const y = Math.round(a.y);
    const drawY = Math.round(y - a.hopY);
    const step = a.state === 'walk' || a.state === 'excited' ? (Math.sin(a.animPhase) > 0 ? 1 : 0) : 0;
    const headBob = a.state === 'graze' ? 1 : 0;

    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.fillRect(x - 4, y, 8, 2);

    ctx.save();
    ctx.translate(x, drawY);
    ctx.scale(a.facing, 1);

    if (a.kind === 'elephant') {
      // Legs
      ctx.fillStyle = '#7a8796';
      ctx.fillRect(-5, -3, 2, 3);
      ctx.fillRect(2, -3 - step, 2, 3);
      // Heavy body
      ctx.fillStyle = '#8f9dad';
      ctx.fillRect(-6, -10, 11, 7);
      // Ear
      ctx.fillStyle = '#6f7c8c';
      ctx.fillRect(0, -10, 3, 5);
      // Head & Trunk
      ctx.fillStyle = '#8f9dad';
      ctx.fillRect(4, -10 + headBob, 4, 5);
      ctx.fillRect(7, -8 + headBob, 2, 5);
      ctx.fillRect(8, -4 + headBob, 1, 1);
      // Ivory tusk
      ctx.fillStyle = '#fff9e6';
      ctx.fillRect(6, -6 + headBob, 2, 1);
      // Eye
      ctx.fillStyle = '#111111';
      ctx.fillRect(6, -9 + headBob, 1, 1);
    } else if (a.kind === 'lion') {
      const coat = '#e5a943';
      // Legs
      ctx.fillStyle = coat;
      ctx.fillRect(-4, -2, 2, 2);
      ctx.fillRect(2, -2 - step, 2, 2);
      // Body & tufted tail
      ctx.fillRect(-5, -6, 8, 4);
      ctx.fillRect(-6, -6, 1, 2);
      ctx.fillStyle = '#8c4a27';
      ctx.fillRect(-7, -7, 1, 1);
      // Mane (male variant 0) or lioness (variant 1)
      if (a.variant === 0) {
        ctx.fillStyle = '#8c4a27';
        ctx.fillRect(2, -9 + headBob, 5, 5);
      }
      // Face
      ctx.fillStyle = coat;
      ctx.fillRect(3, -8 + headBob, 3, 3);
      ctx.fillStyle = '#111111';
      ctx.fillRect(5, -7 + headBob, 1, 1);
    } else if (a.kind === 'zebra') {
      // Legs
      ctx.fillStyle = '#f5f5f5';
      ctx.fillRect(-4, -3, 1, 3);
      ctx.fillRect(2, -3 - step, 1, 3);
      // White body + charcoal stripes
      ctx.fillRect(-5, -7, 8, 4);
      ctx.fillStyle = '#222222';
      ctx.fillRect(-3, -7, 1, 4);
      ctx.fillRect(-1, -7, 1, 4);
      ctx.fillRect(1, -7, 1, 4);
      // Neck & head
      ctx.fillStyle = '#f5f5f5';
      ctx.fillRect(2, -10 + headBob, 3, 4);
      ctx.fillRect(4, -10 + headBob, 2, 2);
      // Mane
      ctx.fillStyle = '#222222';
      ctx.fillRect(1, -10 + headBob, 1, 3);
      ctx.fillRect(5, -9 + headBob, 1, 1);
    } else if (a.kind === 'giraffe') {
      const body = '#f2c14e';
      const spot = '#9c5a25';
      // Tall legs
      ctx.fillStyle = body;
      ctx.fillRect(-3, -5, 1, 5);
      ctx.fillRect(2, -5 - step, 1, 5);
      // Body & spots
      ctx.fillRect(-4, -9, 7, 4);
      ctx.fillStyle = spot;
      ctx.fillRect(-2, -8, 2, 2);
      ctx.fillRect(1, -8, 1, 2);
      // Long neck
      ctx.fillStyle = body;
      ctx.fillRect(2, -17 + headBob, 2, 9);
      ctx.fillStyle = spot;
      ctx.fillRect(2, -14 + headBob, 1, 2);
      // Head & ossicones
      ctx.fillStyle = body;
      ctx.fillRect(2, -18 + headBob, 4, 2);
      ctx.fillStyle = spot;
      ctx.fillRect(2, -19 + headBob, 1, 1);
      ctx.fillStyle = '#111111';
      ctx.fillRect(4, -18 + headBob, 1, 1);
    } else if (a.kind === 'ostrich') {
      // Long legs
      ctx.fillStyle = '#e89b72';
      ctx.fillRect(-1, -4, 1, 4);
      ctx.fillRect(1, -4 - step, 1, 4);
      // Fluffy dark-gray plumage & cream tail
      ctx.fillStyle = '#333842';
      ctx.fillRect(-3, -7, 5, 3);
      ctx.fillStyle = '#fff5e1';
      ctx.fillRect(-4, -7, 1, 2);
      // Long neck & head
      ctx.fillStyle = '#f2a488';
      ctx.fillRect(2, -11 + headBob, 1, 5);
      ctx.fillRect(2, -12 + headBob, 2, 2);
      // Beak & eye
      ctx.fillStyle = '#f2c14e';
      ctx.fillRect(4, -11 + headBob, 1, 1);
      ctx.fillStyle = '#111111';
      ctx.fillRect(3, -12 + headBob, 1, 1);
    } else if (a.kind === 'rhino') {
      // Thick slate-gray legs & armored body
      ctx.fillStyle = '#475569';
      ctx.fillRect(-5, -3, 2, 3);
      ctx.fillRect(2, -3 - step, 2, 3);
      ctx.fillStyle = '#64748b';
      ctx.fillRect(-6, -9, 10, 6);
      ctx.fillStyle = '#475569';
      ctx.fillRect(0, -9, 1, 5); // armor fold
      // Head & curved ivory horns
      ctx.fillStyle = '#64748b';
      ctx.fillRect(3, -8 + headBob, 4, 4);
      ctx.fillRect(3, -10 + headBob, 1, 2); // ear
      ctx.fillStyle = '#fef3c7';
      ctx.fillRect(6, -10 + headBob, 1, 3); // main horn
      ctx.fillRect(5, -9 + headBob, 1, 1); // rear horn
      ctx.fillStyle = '#111111';
      ctx.fillRect(5, -7 + headBob, 1, 1);
    } else if (a.kind === 'antelope') {
      // Slender legs & tan-ochre body with white belly
      ctx.fillStyle = '#b45309';
      ctx.fillRect(-3, -4, 1, 4);
      ctx.fillRect(2, -4 - step, 1, 4);
      ctx.fillStyle = '#d97706';
      ctx.fillRect(-4, -7, 7, 3);
      ctx.fillStyle = '#fef3c7';
      ctx.fillRect(-3, -5, 5, 1); // white belly
      // Neck, head & swept horns
      ctx.fillStyle = '#d97706';
      ctx.fillRect(2, -10 + headBob, 2, 4);
      ctx.fillRect(3, -11 + headBob, 3, 2);
      ctx.fillStyle = '#451a03';
      ctx.fillRect(1, -13 + headBob, 2, 2); // swept horns
      ctx.fillStyle = '#111111';
      ctx.fillRect(4, -10 + headBob, 1, 1);
    } else if (a.kind === 'jackal') {
      // Legs & sleek golden-rust body with dark silver saddle
      ctx.fillStyle = '#a16227';
      ctx.fillRect(-3, -2, 1, 2);
      ctx.fillRect(2, -2 - step, 1, 2);
      ctx.fillStyle = '#c27832';
      ctx.fillRect(-4, -5, 7, 3);
      ctx.fillStyle = '#475569';
      ctx.fillRect(-3, -5, 4, 1); // dark saddle
      // Bushy tail
      ctx.fillStyle = '#c27832';
      ctx.fillRect(-5, -4, 1, 2);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(-6, -3, 1, 1);
      // Pointed ears & snout
      ctx.fillStyle = '#c27832';
      ctx.fillRect(2, -7 + headBob, 3, 3);
      ctx.fillRect(5, -6 + headBob, 1, 1);
      ctx.fillRect(2, -8 + headBob, 1, 1);
      ctx.fillStyle = '#111111';
      ctx.fillRect(4, -7 + headBob, 1, 1);
    } else if (a.kind === 'hyena') {
      // Sloped tan-brown body with dark spots & mane
      ctx.fillStyle = '#8c663e';
      ctx.fillRect(-3, -2, 1, 2);
      ctx.fillRect(2, -3 - step, 1, 3);
      ctx.fillStyle = '#b48a5a';
      ctx.fillRect(-4, -5, 7, 3);
      ctx.fillRect(-3, -6, 6, 1);
      // Spots
      ctx.fillStyle = '#451a03';
      ctx.fillRect(-3, -5, 1, 1);
      ctx.fillRect(-1, -4, 1, 1);
      ctx.fillRect(1, -5, 1, 1);
      // Head, rounded ear & dark muzzle
      ctx.fillStyle = '#b48a5a';
      ctx.fillRect(2, -8 + headBob, 3, 3);
      ctx.fillRect(2, -9 + headBob, 1, 1);
      ctx.fillStyle = '#292524';
      ctx.fillRect(4, -7 + headBob, 2, 2);
    } else if (a.kind === 'warthog') {
      // Stocky brown-gray body, bristly mane & white tusks
      ctx.fillStyle = '#4e3629';
      ctx.fillRect(-3, -2, 1, 2);
      ctx.fillRect(2, -2 - step, 1, 2);
      ctx.fillStyle = '#6b4f3a';
      ctx.fillRect(-4, -6, 7, 4);
      ctx.fillStyle = '#292524';
      ctx.fillRect(-2, -7, 5, 1); // bristly mane
      // Upright tail
      ctx.fillStyle = '#6b4f3a';
      ctx.fillRect(-5, -7, 1, 3);
      // Head & curved tusks
      ctx.fillRect(2, -6 + headBob, 3, 3);
      ctx.fillStyle = '#fffbeb';
      ctx.fillRect(5, -5 + headBob, 1, 2); // tusk
      ctx.fillStyle = '#111111';
      ctx.fillRect(4, -6 + headBob, 1, 1);
    } else if (a.kind === 'meerkat') {
      // Cute upright tan meerkat standing on hind legs with dark eye mask
      ctx.fillStyle = '#b4834e';
      ctx.fillRect(-2, -2, 1, 2); // tail prop
      ctx.fillStyle = '#d6a46c';
      ctx.fillRect(-1, -6, 2, 6); // upright body
      ctx.fillStyle = '#fef3c7';
      ctx.fillRect(0, -5, 1, 3); // cream chest
      // Head & dark eye mask
      ctx.fillStyle = '#d6a46c';
      ctx.fillRect(-1, -8 + headBob, 3, 2);
      ctx.fillStyle = '#292524';
      ctx.fillRect(1, -8 + headBob, 1, 1); // eye mask
      ctx.fillRect(-1, -8 + headBob, 1, 1); // ear
    }

    ctx.restore();

    if (a.emote) {
      const ey = a.kind === 'giraffe' ? drawY - 22 : drawY - 14;
      this.drawEmote(ctx, x, ey, a.emote);
    }
  }

  private drawEmote(ctx: CanvasRenderingContext2D, x: number, y: number, emote: EmoteKind): void {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x - 3, y - 5, 7, 6);
    ctx.fillRect(x - 1, y + 1, 2, 1);

    if (emote === 'heart') {
      ctx.fillStyle = '#e83b5c';
      ctx.fillRect(x - 2, y - 4, 2, 2);
      ctx.fillRect(x + 1, y - 4, 2, 2);
      ctx.fillRect(x - 1, y - 3, 3, 2);
      ctx.fillRect(x, y - 1, 1, 1);
    } else if (emote === 'note') {
      ctx.fillStyle = '#2d82d6';
      ctx.fillRect(x - 1, y - 2, 2, 2);
      ctx.fillRect(x, y - 4, 1, 3);
      ctx.fillRect(x + 1, y - 4, 1, 1);
    } else if (emote === 'alert') {
      ctx.fillStyle = '#e83b3b';
      ctx.fillRect(x, y - 4, 1, 2);
      ctx.fillRect(x, y - 1, 1, 1);
    } else {
      ctx.fillStyle = '#d97706';
      ctx.fillRect(x - 1, y - 4, 2, 1);
      ctx.fillRect(x, y - 3, 1, 1);
      ctx.fillRect(x, y - 1, 1, 1);
    }
  }
}
