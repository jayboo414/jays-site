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

type SeaCreatureKind =
  | 'fish'
  | 'shark'
  | 'squid'
  | 'eel'
  | 'whale'
  | 'penguin'
  | 'pufferfish'
  | 'crab'
  | 'swordfish'
  | 'crocodile'
  | 'goldfish'
  | 'rainbow_fish';
type EmoteKind = 'heart' | 'note' | 'alert' | 'question';

interface SeaCreature {
  kind: SeaCreatureKind;
  variant: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  facing: 1 | -1;
  phase: number;
  baseSpeed: number;
  boostTimer: number;
  puffTimer: number;
  emote: EmoteKind | null;
  emoteTimer: number;
  cooldown: number;
}

interface Seaweed {
  x: number;
  y: number;
  height: number;
  phase: number;
  rustle: number;
  shade: number;
  layer: 0 | 1 | 2;
}

interface Coral {
  x: number;
  y: number;
  kind: 'staghorn' | 'brain' | 'tube' | 'fan' | 'anemone';
  color: string;
  highlight: string;
  wobble: number;
  layer: 0 | 1 | 2;
}

interface Buoy {
  x: number;
  color: string;
  stripe: string;
  phase: number;
  bob: number;
}

interface Rock {
  x: number;
  y: number;
  w: number;
  h: number;
  moss: boolean;
  shake: number;
}

interface Bubble {
  x: number;
  y: number;
  vy: number;
  phase: number;
  size: number;
}

interface WaterParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  life: number;
}

interface SandDetail {
  x: number;
  y: number;
  kind: 'pebble' | 'shell' | 'starfish';
  color: string;
}

const PIXEL_SCALE = 4;

const FISH_PALETTES = [
  { body: '#ff7b3b', stripe: '#ffffff', fin: '#222222' }, // Clownfish
  { body: '#2b7fff', stripe: '#1e3a8a', fin: '#ffd84d' }, // Blue Tang
  { body: '#ffd93d', stripe: '#ffffff', fin: '#f59e0b' }, // Butterflyfish
  { body: '#ff66a3', stripe: '#ffd1e6', fin: '#a855f7' }, // Coral Damselfish
  { body: '#34d399', stripe: '#a7f3d0', fin: '#059669' }, // Emerald Wrasse
  { body: '#c084fc', stripe: '#f3e8ff', fin: '#f472b6' }, // Royal Gramma
];

const CORAL_PALETTES = [
  { color: '#ff6b8b', highlight: '#ffa8bc' },
  { color: '#ff944d', highlight: '#ffc299' },
  { color: '#b685ff', highlight: '#d9c2ff' },
  { color: '#ffd94a', highlight: '#fff0a6' },
];

@Component({
  selector: 'app-aquarium',
  standalone: true,
  templateUrl: './aquarium.component.html',
  styleUrl: './aquarium.component.scss',
})
export class AquariumComponent implements AfterViewInit, OnDestroy {
  @ViewChild('aquariumCanvas', { static: true }) canvasRef!: ElementRef<HTMLCanvasElement>;

  private ctx!: CanvasRenderingContext2D;
  private animFrameId: number | null = null;
  private lastTime = 0;
  private readonly isBrowser: boolean;

  private gridW = 320;
  private gridH = 180;
  private sandTop = 154;
  private readonly surfaceY = 16;

  private creatures: SeaCreature[] = [];
  private seaweeds: Seaweed[] = [];
  private corals: Coral[] = [];
  private rocks: Rock[] = [];
  private buoys: Buoy[] = [];
  private bubbles: Bubble[] = [];
  private particles: WaterParticle[] = [];
  private sandDetails: SandDetail[] = [];

  private mouseX = -999;
  private mouseY = -999;
  private mouseActive = false;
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
      this.sandTop = Math.floor(h * 0.84);
      this.ctx.imageSmoothingEnabled = false;
      this.buildWorld();
    }
  }

  private buildWorld(): void {
    const W = this.gridW;
    const H = this.gridH;
    const floorY = this.sandTop;

    this.creatures = [];
    this.seaweeds = [];
    this.corals = [];
    this.rocks = [];
    this.buoys = [];
    this.bubbles = [];
    this.particles = [];
    this.sandDetails = [];

    // 1. Rocks across the seafloor
    const rockCount = Math.max(4, Math.floor(W / 65));
    for (let i = 0; i < rockCount; i++) {
      const rx = 20 + Math.floor((i * (W - 40)) / Math.max(1, rockCount - 1)) + Math.floor((Math.random() - 0.5) * 16);
      const ry = floorY + 2 + Math.floor(Math.random() * 8);
      this.rocks.push({
        x: rx,
        y: ry,
        w: 14 + Math.floor(Math.random() * 10),
        h: 8 + Math.floor(Math.random() * 5),
        moss: i % 2 === 0,
        shake: 0,
      });
    }

    // 2. Multi-layer coral clusters extending down across the entire bottom
    const coralKinds: Coral['kind'][] = ['staghorn', 'brain', 'tube', 'fan', 'anemone'];
    const coralLayers: { layer: 0 | 1 | 2; count: number; yMin: number; yMax: number }[] = [
      { layer: 0, count: Math.max(10, Math.floor(W / 26)), yMin: floorY, yMax: floorY + 4 },
      { layer: 1, count: Math.max(12, Math.floor(W / 24)), yMin: floorY + 6, yMax: Math.max(floorY + 10, H - 8) },
      { layer: 2, count: Math.max(14, Math.floor(W / 20)), yMin: Math.max(floorY + 12, H - 6), yMax: H - 1 },
    ];
    for (const cfg of coralLayers) {
      for (let i = 0; i < cfg.count; i++) {
        const pal = CORAL_PALETTES[(i + cfg.layer * 2) % CORAL_PALETTES.length];
        const ySpan = Math.max(1, cfg.yMax - cfg.yMin);
        this.corals.push({
          x: 10 + Math.floor((i * (W - 20)) / Math.max(1, cfg.count - 1)) + Math.floor((Math.random() - 0.5) * 10),
          y: cfg.yMin + Math.floor(Math.random() * (ySpan + 1)),
          kind: coralKinds[(i + cfg.layer) % coralKinds.length],
          color: pal.color,
          highlight: pal.highlight,
          wobble: 0,
          layer: cfg.layer,
        });
      }
    }

    // 3. Multi-layer seaweed extending down onto the entire bottom
    const weedLayers: { layer: 0 | 1 | 2; count: number; yMin: number; yMax: number; hScale: number }[] = [
      { layer: 0, count: Math.max(18, Math.floor(W / 16)), yMin: floorY + 1, yMax: floorY + 5, hScale: 1.0 },
      { layer: 1, count: Math.max(18, Math.floor(W / 16)), yMin: floorY + 6, yMax: Math.max(floorY + 11, H - 7), hScale: 0.85 },
      { layer: 2, count: Math.max(16, Math.floor(W / 18)), yMin: Math.max(floorY + 12, H - 5), yMax: H - 1, hScale: 0.65 },
    ];
    for (const cfg of weedLayers) {
      const ySpan = Math.max(1, cfg.yMax - cfg.yMin);
      for (let i = 0; i < cfg.count; i++) {
        const baseH = 22 + Math.floor(Math.random() * Math.max(24, floorY * 0.42));
        this.seaweeds.push({
          x: 6 + Math.floor((i * (W - 12)) / Math.max(1, cfg.count - 1)) + Math.floor((Math.random() - 0.5) * 8),
          y: cfg.yMin + Math.floor(Math.random() * (ySpan + 1)),
          height: Math.max(14, Math.round(baseH * cfg.hScale)),
          phase: Math.random() * Math.PI * 2,
          rustle: 0,
          shade: (i + cfg.layer) % 2,
          layer: cfg.layer,
        });
      }
    }

    // 3b. Floating surface buoys
    const buoyColors = [
      { color: '#e63946', stripe: '#f8fafc' },
      { color: '#f59e0b', stripe: '#1e293b' },
      { color: '#e63946', stripe: '#f8fafc' },
    ];
    const buoyFractions = [0.2, 0.52, 0.82];
    buoyFractions.forEach((frac, idx) => {
      const pal = buoyColors[idx % buoyColors.length];
      this.buoys.push({
        x: Math.round(W * frac),
        color: pal.color,
        stripe: pal.stripe,
        phase: idx * 1.9,
        bob: 0,
      });
    });

    // 4. Sand details (shells, pebbles, starfish)
    for (let i = 0; i < Math.floor(W / 12); i++) {
      const roll = i % 5;
      this.sandDetails.push({
        x: 6 + Math.floor(Math.random() * (W - 12)),
        y: floorY + 3 + Math.floor(Math.random() * Math.max(4, H - floorY - 6)),
        kind: roll === 0 ? 'starfish' : roll === 1 ? 'shell' : 'pebble',
        color: roll === 0 ? '#ff7675' : roll === 1 ? '#fff3d6' : '#b59247',
      });
    }

    const addCreature = (
      kind: SeaCreatureKind,
      count: number,
      minSpeed: number,
      speedSpread: number,
      yMin: number,
      yMax: number,
      variants = 3
    ) => {
      for (let i = 0; i < count; i++) {
        const dir: 1 | -1 = Math.random() < 0.5 ? 1 : -1;
        const spd = minSpeed + Math.random() * speedSpread;
        this.creatures.push({
          kind,
          variant: i % variants,
          x: 20 + Math.random() * (W - 40),
          y: yMin + Math.random() * Math.max(4, yMax - yMin),
          vx: dir * spd,
          vy: kind === 'crab' ? 0 : (Math.random() - 0.5) * 4,
          facing: dir,
          phase: Math.random() * Math.PI * 2,
          baseSpeed: spd,
          boostTimer: 0,
          puffTimer: kind === 'pufferfish' ? Math.random() * 3 : 0,
          emote: null,
          emoteTimer: 0,
          cooldown: 0,
        });
      }
    };

    const topMin = this.surfaceY + 8;
    addCreature('fish', Math.max(12, Math.floor(W / 20)), 11, 9, topMin + 4, floorY - 12, FISH_PALETTES.length);
    addCreature('goldfish', Math.max(4, Math.floor(W / 68)), 10, 7, topMin + 4, floorY - 14, 2);
    addCreature('rainbow_fish', Math.max(4, Math.floor(W / 68)), 12, 8, topMin + 4, floorY - 14, 3);
    addCreature('crocodile', 2, 9, 5, this.surfaceY + 5, Math.max(this.surfaceY + 16, floorY * 0.42), 2);
    addCreature('shark', Math.max(2, Math.floor(W / 140)), 15, 5, topMin + 8, Math.max(36, floorY * 0.65), 2);
    addCreature('squid', Math.max(4, Math.floor(W / 75)), 7, 5, topMin + 8, floorY - 16, 3);
    addCreature('eel', 3, 12, 5, Math.max(36, floorY * 0.45), floorY - 10, 2);
    addCreature('whale', 2, 7, 3, topMin + 10, Math.max(40, floorY * 0.52), 2);
    addCreature('penguin', 2, 16, 6, this.surfaceY + 5, Math.max(32, floorY * 0.55), 2);
    addCreature('pufferfish', 3, 8, 4, topMin + 6, floorY - 14, 2);
    addCreature('crab', 3, 6, 4, floorY + 2, floorY + 5, 2);
    addCreature('swordfish', 2, 22, 8, topMin + 6, Math.max(36, floorY * 0.72), 2);

    // 8. Ambient rising bubbles
    for (let i = 0; i < 18; i++) {
      this.bubbles.push({
        x: Math.random() * W,
        y: Math.random() * floorY,
        vy: 10 + Math.random() * 10,
        phase: Math.random() * Math.PI * 2,
        size: i % 4 === 0 ? 2 : 1,
      });
    }
  }

  // ---------- Mouse & Click Interactions ----------

  onMouseMove(event: MouseEvent): void {
    const rect = this.canvasRef.nativeElement.getBoundingClientRect();
    this.mouseX = ((event.clientX - rect.left) / rect.width) * this.gridW;
    this.mouseY = ((event.clientY - rect.top) / rect.height) * this.gridH;
    this.mouseActive = true;

    // Sway seaweed on cursor hover
    for (const sw of this.seaweeds) {
      const d = Math.abs(sw.x - this.mouseX);
      if (d < 14 && this.mouseY >= sw.y - sw.height - 6 && this.mouseY <= sw.y + 4) {
        sw.rustle = Math.max(sw.rustle, 1 - d / 14);
      }
    }

    // Subtle coral wobble on hover
    for (const c of this.corals) {
      if (Math.hypot(c.x - this.mouseX, c.y - 4 - this.mouseY) < 12) {
        c.wobble = Math.max(c.wobble, 0.35);
      }
    }

    // Sea creature proximity response
    for (const cr of this.creatures) {
      const d = Math.hypot(cr.x - this.mouseX, cr.y - this.mouseY);
      if (d < 28 && cr.cooldown <= 0) {
        if (d < 15) {
          // Dart away from cursor
          const dx = cr.x - this.mouseX;
          const dy = cr.y - this.mouseY;
          const len = Math.hypot(dx, dy) || 1;
          const burst = cr.kind === 'shark' ? 32 : cr.kind === 'squid' ? 26 : 30;
          cr.vx = (dx / len) * burst;
          cr.vy = (dy / len) * (burst * 0.65);
          cr.facing = cr.vx >= 0 ? 1 : -1;
          cr.boostTimer = 0.7;
          cr.emote = cr.kind === 'shark' ? 'alert' : 'question';
          cr.emoteTimer = 0.9;
          cr.cooldown = 0.7;
          this.spawnBubbleBurst(cr.x, cr.y, 2);
        } else {
          cr.facing = this.mouseX >= cr.x ? 1 : -1;
          cr.emote = 'question';
          cr.emoteTimer = 0.7;
          cr.cooldown = 1.1;
        }
      }
    }
  }

  onMouseLeave(): void {
    this.mouseActive = false;
  }

  onClick(event: MouseEvent): void {
    const rect = this.canvasRef.nativeElement.getBoundingClientRect();
    const cx = ((event.clientX - rect.left) / rect.width) * this.gridW;
    const cy = ((event.clientY - rect.top) / rect.height) * this.gridH;

    // 1. Bubble burst & fish food flakes at click point
    this.spawnBubbleBurst(cx, cy, 6);
    for (let i = 0; i < 4; i++) {
      this.particles.push({
        x: cx + (Math.random() - 0.5) * 8,
        y: cy + (Math.random() - 0.5) * 4,
        vx: (Math.random() - 0.5) * 6,
        vy: 5 + Math.random() * 4,
        color: '#ffe082',
        size: 1,
        life: 2.2,
      });
    }

    // 2. Excite nearby creatures (fish, sharks, squids)
    for (const cr of this.creatures) {
      const d = Math.hypot(cr.x - cx, cr.y - cy);
      if (d < 52) {
        const dx = cr.x - cx;
        const dy = cr.y - cy;
        const len = Math.hypot(dx, dy) || 1;
        if (d < 22) {
          // Direct click: happy hop/jet & heart/note!
          const burst = cr.kind === 'shark' ? 36 : cr.kind === 'squid' ? 30 : 34;
          cr.vx = (dx / len) * burst;
          cr.vy = cr.kind === 'squid' ? -22 : (dy / len) * (burst * 0.6);
          cr.facing = cr.vx >= 0 ? 1 : -1;
          cr.boostTimer = 1.0;
          cr.emote = 'heart';
          cr.emoteTimer = 1.5;
          this.spawnBubbleBurst(cr.x, cr.y, 4);
        } else {
          // Nearby fish turn curiously toward the food/bubbles
          cr.vx = (-dx / len) * (cr.baseSpeed * 1.25);
          cr.vy = (-dy / len) * (cr.baseSpeed * 0.7);
          cr.facing = cr.vx >= 0 ? 1 : -1;
          cr.boostTimer = 0.8;
          cr.emote = 'note';
          cr.emoteTimer = 1.2;
        }
        cr.cooldown = 0.35;
      }
    }

    // 3. Rustle seaweed & bob buoys
    for (const b of this.buoys) {
      if (Math.hypot(b.x - cx, this.surfaceY - cy) < 18) {
        b.bob = 1.0;
        this.spawnBubbleBurst(b.x, this.surfaceY + 4, 4);
      }
    }
    for (const sw of this.seaweeds) {
      if (Math.hypot(sw.x - cx, sw.y - sw.height * 0.5 - cy) < 26) {
        sw.rustle = 1.3;
        this.spawnBubbleBurst(sw.x, sw.y - Math.floor(sw.height * 0.6), 3);
      }
    }

    // 4. Wobble coral & emit colorful sparkles/bubbles
    for (const c of this.corals) {
      if (Math.hypot(c.x - cx, c.y - 4 - cy) < 20) {
        c.wobble = 0.7;
        this.spawnBubbleBurst(c.x, c.y - 6, 5);
        for (let i = 0; i < 3; i++) {
          this.particles.push({
            x: c.x + (Math.random() - 0.5) * 6,
            y: c.y - 6,
            vx: (Math.random() - 0.5) * 14,
            vy: -12 - Math.random() * 10,
            color: c.highlight,
            size: 1,
            life: 0.9,
          });
        }
      }
    }

    // 5. Shake rocks & kick up sand/bubbles
    for (const rk of this.rocks) {
      if (Math.hypot(rk.x - cx, rk.y - cy) < 22) {
        rk.shake = 0.5;
        this.spawnBubbleBurst(rk.x, rk.y - 4, 4);
        for (let i = 0; i < 4; i++) {
          this.particles.push({
            x: rk.x + (Math.random() - 0.5) * rk.w,
            y: rk.y,
            vx: (Math.random() - 0.5) * 16,
            vy: -14 - Math.random() * 8,
            color: '#e2c275',
            size: 1,
            life: 0.7,
          });
        }
      }
    }
  }

  private spawnBubbleBurst(x: number, y: number, count: number): void {
    for (let i = 0; i < count; i++) {
      this.bubbles.push({
        x: x + (Math.random() - 0.5) * 8,
        y: Math.min(this.sandTop, y + (Math.random() - 0.5) * 6),
        vy: 14 + Math.random() * 14,
        phase: Math.random() * Math.PI * 2,
        size: i % 3 === 0 ? 2 : 1,
      });
    }
    if (this.bubbles.length > 85) {
      this.bubbles.splice(0, this.bubbles.length - 85);
    }
  }

  // ---------- Main Loop ----------

  private loop = (now: number): void => {
    if (document.hidden) {
      this.lastTime = now;
      this.animFrameId = requestAnimationFrame(this.loop);
      return;
    }
    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
    this.lastTime = now;
    const tSec = now / 1000;

    this.update(dt, tSec);
    this.render(tSec);

    this.animFrameId = requestAnimationFrame(this.loop);
  };

  private update(dt: number, tSec: number): void {
    const W = this.gridW;
    const maxSwimY = this.sandTop - 10;

    // Creatures
    for (const cr of this.creatures) {
      cr.phase += dt * (cr.boostTimer > 0 ? 14 : cr.kind === 'squid' ? 4.5 : 8);
      if (cr.cooldown > 0) cr.cooldown -= dt;
      if (cr.emoteTimer > 0) {
        cr.emoteTimer -= dt;
        if (cr.emoteTimer <= 0) cr.emote = null;
      }

      if (cr.boostTimer > 0) {
        cr.boostTimer -= dt;
        cr.vx *= 0.97;
        cr.vy *= 0.97;
      } else {
        // Gentle wandering cruise
        const targetVx = cr.facing * cr.baseSpeed;
        cr.vx += (targetVx - cr.vx) * dt * 1.6;
        if (cr.kind === 'crab') {
          cr.vy = 0;
        } else if (cr.kind === 'squid') {
          cr.vy += (Math.sin(tSec * 2 + cr.phase) * 6 - cr.vy) * dt * 2.0;
        } else {
          cr.vy += (Math.sin(tSec * 1.4 + cr.phase) * 2.5 - cr.vy) * dt * 1.5;
        }
      }

      if (cr.kind === 'pufferfish') {
        if (cr.puffTimer > 0) {
          cr.puffTimer = Math.max(0, cr.puffTimer - dt);
        } else if (cr.boostTimer > 0 || Math.random() < dt * 0.22) {
          cr.puffTimer = 2.6;
        }
      }

      cr.x += cr.vx * dt;
      cr.y += cr.vy * dt;

      const padX =
        cr.kind === 'whale'
          ? 22
          : cr.kind === 'shark' || cr.kind === 'swordfish' || cr.kind === 'crocodile'
            ? 16
            : 8;
      const minY =
        cr.kind === 'crab'
          ? this.sandTop + 2
          : cr.kind === 'crocodile' || cr.kind === 'penguin'
            ? this.surfaceY + 5
            : cr.kind === 'whale' || cr.kind === 'shark'
              ? this.surfaceY + 11
              : this.surfaceY + 7;
      const localMaxY = cr.kind === 'crab' ? this.sandTop + 6 : maxSwimY;

      if (cr.x < padX) {
        cr.x = padX;
        cr.vx = Math.abs(cr.vx);
        cr.facing = 1;
      } else if (cr.x > W - padX) {
        cr.x = W - padX;
        cr.vx = -Math.abs(cr.vx);
        cr.facing = -1;
      }
      if (cr.y < minY) {
        cr.y = minY;
        cr.vy = Math.abs(cr.vy);
      } else if (cr.y > localMaxY) {
        cr.y = localMaxY;
        cr.vy = -Math.abs(cr.vy);
      }
    }

    // Seaweed, coral, rocks
    for (const sw of this.seaweeds) {
      if (sw.rustle > 0) sw.rustle = Math.max(0, sw.rustle - dt * 2.0);
    }
    for (const c of this.corals) {
      if (c.wobble > 0) c.wobble = Math.max(0, c.wobble - dt);
    }
    for (const rk of this.rocks) {
      if (rk.shake > 0) rk.shake = Math.max(0, rk.shake - dt);
    }

    // Buoys bobbing decay
    for (const b of this.buoys) {
      b.bob = Math.max(0, b.bob - dt * 1.8);
    }

    // Bubbles
    for (let i = this.bubbles.length - 1; i >= 0; i--) {
      const b = this.bubbles[i];
      b.y -= b.vy * dt;
      b.x += Math.sin(tSec * 4 + b.phase) * 4 * dt;
      if (b.y < this.getWaveY(b.x, tSec) + 1) {
        if (this.bubbles.length > 18) {
          this.bubbles.splice(i, 1);
        } else {
          b.y = this.sandTop - 2;
          b.x = Math.random() * W;
        }
      }
    }

    // Particles (food flakes, coral sparkles, sand)
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.y > this.sandTop + 4) {
        p.y = this.sandTop + 4;
        p.vy = 0;
        p.vx = 0;
      }
    }
  }

  private getWaveY(x: number, tSec: number): number {
    return (
      this.surfaceY +
      Math.sin(x * 0.08 + tSec * 2.4) * 2.0 +
      Math.cos(x * 0.045 - tSec * 1.5) * 1.2
    );
  }

  // ---------- Pixel-Art Rendering ----------

  private render(tSec: number): void {
    const ctx = this.ctx;
    const W = this.gridW;
    const H = this.gridH;
    const floorY = this.sandTop;

    // 0. Open sky above the water surface
    ctx.fillStyle = '#9dd9f3';
    ctx.fillRect(0, 0, W, this.surfaceY + 4);
    ctx.fillStyle = '#cbeeff';
    ctx.fillRect(0, Math.floor(this.surfaceY * 0.55), W, this.surfaceY);

    // Subtle drifting pixel clouds
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 4; i++) {
      const cx = Math.floor(((i * 95 + tSec * 2.5) % (W + 40)) - 20);
      const cy = 2 + (i % 2) * 3;
      ctx.fillRect(cx, cy + 2, 16, 3);
      ctx.fillRect(cx + 3, cy, 10, 2);
    }

    // 1. Layered ocean depth bands below the surface wave line
    const bands = ['#2e86b5', '#2774a0', '#20638c', '#1a5277'];
    const waterH = Math.max(1, floorY - this.surfaceY);
    const bandH = Math.ceil(waterH / bands.length);
    for (let x = 0; x < W; x++) {
      const wy = Math.round(this.getWaveY(x, tSec));
      for (let i = 0; i < bands.length; i++) {
        const yStart = Math.max(wy, this.surfaceY + i * bandH);
        const yEnd = Math.min(floorY + 2, this.surfaceY + (i + 1) * bandH + 1);
        if (yEnd > yStart) {
          ctx.fillStyle = bands[i];
          ctx.fillRect(x, yStart, 1, yEnd - yStart);
        }
      }
      // Crisp wave crest foam & bright surface highlight
      ctx.fillStyle = '#e0f7ff';
      ctx.fillRect(x, wy, 1, 1);
      ctx.fillStyle = '#6fd3ff';
      ctx.fillRect(x, wy + 1, 1, 1);
    }

    // 2. Soft sunbeams starting below the wave line
    ctx.fillStyle = 'rgba(155, 226, 255, 0.08)';
    for (let i = 0; i < 4; i++) {
      const bx = Math.floor(((i + 0.4) * W) / 4 + Math.sin(tSec * 0.5 + i) * 6);
      for (let y = this.surfaceY + 4; y < floorY; y += 4) {
        ctx.fillRect(bx + Math.floor(y * 0.18), y, 12 + Math.floor(y * 0.08), 4);
      }
    }

    // 3. Sandy seafloor
    ctx.fillStyle = '#e2c275';
    ctx.fillRect(0, floorY, W, H - floorY);
    ctx.fillStyle = '#edd18c';
    ctx.fillRect(0, floorY, W, 2);
    ctx.fillStyle = '#cca958';
    ctx.fillRect(0, floorY + 8, W, H - floorY - 8);

    for (const sd of this.sandDetails) {
      ctx.fillStyle = sd.color;
      if (sd.kind === 'pebble') {
        ctx.fillRect(sd.x, sd.y, 2, 1);
      } else if (sd.kind === 'shell') {
        ctx.fillRect(sd.x, sd.y, 3, 2);
        ctx.fillStyle = '#f5d0a9';
        ctx.fillRect(sd.x + 1, sd.y, 1, 1);
      } else {
        // Tiny pixel starfish
        ctx.fillRect(sd.x, sd.y - 1, 1, 3);
        ctx.fillRect(sd.x - 1, sd.y, 3, 1);
      }
    }

    // 4. Back layer (layer 0) coral & seaweed, rocks, then mid layer (layer 1)
    for (const sw of this.seaweeds) if (sw.layer === 0) this.drawSeaweed(ctx, sw, tSec);
    for (const c of this.corals) if (c.layer === 0) this.drawCoral(ctx, c);
    for (const rk of this.rocks) this.drawRock(ctx, rk);
    for (const sw of this.seaweeds) if (sw.layer === 1) this.drawSeaweed(ctx, sw, tSec);
    for (const c of this.corals) if (c.layer === 1) this.drawCoral(ctx, c);

    // 4b. Floating surface buoys & anchor chains
    for (const b of this.buoys) this.drawBuoy(ctx, b, tSec);

    // 5. Sea Creatures
    for (const cr of this.creatures) {
      if (cr.kind === 'fish') this.drawFish(ctx, cr);
      else if (cr.kind === 'goldfish') this.drawGoldfish(ctx, cr, tSec);
      else if (cr.kind === 'rainbow_fish') this.drawRainbowFish(ctx, cr, tSec);
      else if (cr.kind === 'crocodile') this.drawCrocodile(ctx, cr, tSec);
      else if (cr.kind === 'shark') this.drawShark(ctx, cr);
      else if (cr.kind === 'squid') this.drawSquid(ctx, cr);
      else if (cr.kind === 'eel') this.drawEel(ctx, cr);
      else if (cr.kind === 'whale') this.drawWhale(ctx, cr);
      else if (cr.kind === 'penguin') this.drawPenguin(ctx, cr);
      else if (cr.kind === 'pufferfish') this.drawPufferfish(ctx, cr);
      else if (cr.kind === 'crab') this.drawCrab(ctx, cr);
      else this.drawSwordfish(ctx, cr);
    }

    // 6. Bubbles & interactive particles
    for (const b of this.bubbles) {
      ctx.fillStyle = '#c9f1ff';
      ctx.fillRect(Math.round(b.x), Math.round(b.y), b.size, b.size);
      if (b.size > 1) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(Math.round(b.x), Math.round(b.y), 1, 1);
      }
    }
    for (const p of this.particles) {
      ctx.fillStyle = p.color;
      ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
    }

    // 7. Foreground bottom layer (layer 2) coral & seaweed extending to the screen edge
    for (const sw of this.seaweeds) if (sw.layer === 2) this.drawSeaweed(ctx, sw, tSec);
    for (const c of this.corals) if (c.layer === 2) this.drawCoral(ctx, c);
  }

  private drawRock(ctx: CanvasRenderingContext2D, rk: Rock): void {
    const jx = rk.shake > 0 ? Math.round(Math.sin(rk.shake * 60) * 1.5) : 0;
    const x = Math.round(rk.x - rk.w / 2) + jx;
    const y = Math.round(rk.y - rk.h);

    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    ctx.fillRect(x + 1, rk.y, rk.w, 2);

    ctx.fillStyle = '#5a6373';
    ctx.fillRect(x + 2, y, rk.w - 4, rk.h);
    ctx.fillRect(x, y + 2, rk.w, rk.h - 2);

    ctx.fillStyle = '#7c8799';
    ctx.fillRect(x + 3, y + 1, rk.w - 6, Math.max(2, rk.h - 4));

    if (rk.moss) {
      ctx.fillStyle = '#4ea345';
      ctx.fillRect(x + 3, y, Math.max(4, Math.floor(rk.w * 0.5)), 2);
      ctx.fillStyle = '#6ec458';
      ctx.fillRect(x + 4, y, 3, 1);
    }
  }

  private drawCoral(ctx: CanvasRenderingContext2D, c: Coral): void {
    const jx = c.wobble > 0 ? Math.round(Math.sin(c.wobble * 55) * 1.2) : 0;
    const x = Math.round(c.x) + jx;
    const y = Math.round(c.y);

    if (c.kind === 'staghorn') {
      ctx.fillStyle = c.color;
      ctx.fillRect(x - 1, y - 8, 2, 8);
      ctx.fillRect(x - 5, y - 6, 4, 2);
      ctx.fillRect(x - 5, y - 10, 2, 4);
      ctx.fillRect(x + 1, y - 5, 4, 2);
      ctx.fillRect(x + 3, y - 9, 2, 4);
      ctx.fillStyle = c.highlight;
      ctx.fillRect(x - 5, y - 10, 2, 1);
      ctx.fillRect(x - 1, y - 8, 2, 1);
      ctx.fillRect(x + 3, y - 9, 2, 1);
    } else if (c.kind === 'brain') {
      ctx.fillStyle = c.color;
      ctx.fillRect(x - 5, y - 5, 10, 5);
      ctx.fillRect(x - 3, y - 7, 6, 2);
      ctx.fillStyle = c.highlight;
      ctx.fillRect(x - 3, y - 6, 2, 1);
      ctx.fillRect(x + 1, y - 4, 2, 1);
      ctx.fillRect(x - 2, y - 3, 3, 1);
    } else if (c.kind === 'tube') {
      // Tube coral
      ctx.fillStyle = c.color;
      ctx.fillRect(x - 4, y - 7, 2, 7);
      ctx.fillRect(x - 1, y - 10, 2, 10);
      ctx.fillRect(x + 2, y - 6, 2, 6);
      ctx.fillStyle = c.highlight;
      ctx.fillRect(x - 4, y - 7, 2, 1);
      ctx.fillRect(x - 1, y - 10, 2, 1);
      ctx.fillRect(x + 2, y - 6, 2, 1);
    } else if (c.kind === 'fan') {
      // Lacy sea-fan coral
      ctx.fillStyle = c.color;
      ctx.fillRect(x - 1, y - 3, 2, 3);
      ctx.fillRect(x - 5, y - 9, 10, 6);
      ctx.fillRect(x - 3, y - 11, 6, 2);
      ctx.fillStyle = '#1d5e85';
      ctx.fillRect(x - 3, y - 7, 2, 2);
      ctx.fillRect(x + 1, y - 8, 2, 2);
      ctx.fillStyle = c.highlight;
      ctx.fillRect(x - 4, y - 10, 2, 1);
      ctx.fillRect(x + 1, y - 11, 2, 1);
      ctx.fillRect(x + 3, y - 8, 2, 1);
    } else {
      // Sea anemone coral with bright polyp tips
      ctx.fillStyle = c.color;
      ctx.fillRect(x - 4, y - 4, 8, 4);
      ctx.fillRect(x - 5, y - 8, 2, 4);
      ctx.fillRect(x - 2, y - 9, 2, 5);
      ctx.fillRect(x + 1, y - 8, 2, 4);
      ctx.fillRect(x + 3, y - 7, 2, 3);
      ctx.fillStyle = c.highlight;
      ctx.fillRect(x - 5, y - 9, 2, 1);
      ctx.fillRect(x - 2, y - 10, 2, 1);
      ctx.fillRect(x + 1, y - 9, 2, 1);
      ctx.fillRect(x + 3, y - 8, 2, 1);
    }
  }

  private drawSeaweed(ctx: CanvasRenderingContext2D, sw: Seaweed, tSec: number): void {
    const baseCol = sw.shade === 0 ? '#1f7a4c' : '#2e8b57';
    const hiCol = sw.shade === 0 ? '#4ade80' : '#66d18a';

    // Thick multi-blade kelp cluster
    for (let h = 0; h < sw.height; h += 2) {
      const frac = h / sw.height;
      const sway = Math.round(Math.sin(tSec * 2.2 + sw.phase + h * 0.16) * (1.5 + sw.rustle * 3.0) * frac);
      ctx.fillStyle = h % 4 === 0 ? hiCol : baseCol;
      ctx.fillRect(Math.round(sw.x) + sway, Math.round(sw.y - h), 3, 2);
      if (h < sw.height * 0.78) {
        const sway2 = Math.round(Math.sin(tSec * 2.2 + sw.phase + 1.1 + h * 0.18) * (1.3 + sw.rustle * 2.6) * frac);
        ctx.fillStyle = h % 6 === 0 ? hiCol : '#166534';
        ctx.fillRect(Math.round(sw.x - 3) + sway2, Math.round(sw.y - h), 2, 2);
      }
    }
  }

  private drawFish(ctx: CanvasRenderingContext2D, cr: SeaCreature): void {
    const pal = FISH_PALETTES[cr.variant % FISH_PALETTES.length];
    const x = Math.round(cr.x);
    const y = Math.round(cr.y);
    const tailWag = Math.sin(cr.phase) > 0 ? 1 : 0;

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(cr.facing, 1);

    // Body
    ctx.fillStyle = pal.body;
    ctx.fillRect(-3, -2, 6, 4);
    ctx.fillRect(-2, -3, 4, 6);
    // Stripe
    ctx.fillStyle = pal.stripe;
    ctx.fillRect(-1, -2, 1, 4);
    // Tail & dorsal fin
    ctx.fillStyle = pal.fin;
    ctx.fillRect(-5, -2 + tailWag, 2, 3);
    ctx.fillRect(-1, -4, 2, 1);
    // Eye
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(1, -1, 1, 1);
    ctx.fillStyle = '#111111';
    ctx.fillRect(2, -1, 1, 1);

    ctx.restore();

    if (cr.emote) this.drawEmote(ctx, x, y - 7, cr.emote);
  }

  private drawShark(ctx: CanvasRenderingContext2D, cr: SeaCreature): void {
    const x = Math.round(cr.x);
    const y = Math.round(cr.y);
    const tailWag = Math.sin(cr.phase) > 0 ? 1 : -1;
    const topCol = cr.variant === 0 ? '#64748b' : '#52657a';

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(cr.facing, 1);

    // Sleek shark body
    ctx.fillStyle = topCol;
    ctx.fillRect(-8, -3, 15, 4);
    ctx.fillRect(-5, -4, 10, 2);
    // Nose
    ctx.fillRect(7, -2, 2, 2);
    // Pale belly
    ctx.fillStyle = '#dbe4ee';
    ctx.fillRect(-6, 1, 12, 2);
    // Dorsal fin
    ctx.fillStyle = topCol;
    ctx.fillRect(-2, -7, 3, 3);
    ctx.fillRect(-1, -8, 1, 1);
    // Swishing tail fin
    ctx.fillRect(-11, -4 + tailWag, 3, 5);
    ctx.fillRect(-12, -5 + tailWag, 1, 2);
    // Gill slits & eye
    ctx.fillStyle = '#334155';
    ctx.fillRect(2, -1, 1, 2);
    ctx.fillRect(4, -1, 1, 2);
    ctx.fillStyle = '#111111';
    ctx.fillRect(6, -2, 1, 1);

    ctx.restore();

    if (cr.emote) this.drawEmote(ctx, x, y - 11, cr.emote);
  }

  private drawSquid(ctx: CanvasRenderingContext2D, cr: SeaCreature): void {
    const x = Math.round(cr.x);
    const y = Math.round(cr.y);
    const pulse = Math.round(Math.sin(cr.phase) * 1.2);
    const bodyCol = cr.variant === 0 ? '#ff8fa3' : cr.variant === 1 ? '#a5b4fc' : '#fca5a5';
    const shadeCol = cr.variant === 0 ? '#e05772' : cr.variant === 1 ? '#7c8ce0' : '#e06c6c';

    // Rounded pixel squid mantle
    ctx.fillStyle = bodyCol;
    ctx.fillRect(x - 3, y - 6 + pulse, 6, 6);
    ctx.fillRect(x - 2, y - 8 + pulse, 4, 2);
    // Side fins
    ctx.fillStyle = shadeCol;
    ctx.fillRect(x - 4, y - 7 + pulse, 1, 2);
    ctx.fillRect(x + 3, y - 7 + pulse, 1, 2);
    // Big cute eyes
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x - 2, y - 3 + pulse, 2, 2);
    ctx.fillRect(x + 1, y - 3 + pulse, 2, 2);
    ctx.fillStyle = '#111111';
    ctx.fillRect(x - 1, y - 3 + pulse, 1, 1);
    ctx.fillRect(x + 1, y - 3 + pulse, 1, 1);
    // Trailing tentacles
    ctx.fillStyle = shadeCol;
    ctx.fillRect(x - 3, y + pulse, 1, 4 - pulse);
    ctx.fillRect(x - 1, y + pulse, 1, 5 - pulse);
    ctx.fillRect(x + 1, y + pulse, 1, 4 - pulse);
    ctx.fillRect(x + 3, y + pulse, 1, 3 - pulse);

    if (cr.emote) this.drawEmote(ctx, x, y - 12 + pulse, cr.emote);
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

  private drawEel(ctx: CanvasRenderingContext2D, cr: SeaCreature): void {
    const x = Math.round(cr.x);
    const y = Math.round(cr.y);
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(cr.facing, 1);

    // Sinuous undulating ribbon eel body
    for (let seg = 0; seg < 7; seg++) {
      const dy = Math.round(Math.sin(cr.phase * 1.4 - seg * 0.7) * 1.5);
      const sx = 3 - seg * 2;
      ctx.fillStyle = seg === 0 ? '#22c55e' : '#15803d';
      ctx.fillRect(sx, dy - 1, 2, 2);
      if (seg > 0 && seg < 6) {
        ctx.fillStyle = '#86efac';
        ctx.fillRect(sx, dy - 2, 2, 1); // dorsal fin
      }
    }
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(4, -1, 1, 1); // eye
    ctx.restore();
    if (cr.emote) this.drawEmote(ctx, x, y - 7, cr.emote);
  }

  private drawWhale(ctx: CanvasRenderingContext2D, cr: SeaCreature): void {
    const x = Math.round(cr.x);
    const y = Math.round(cr.y);
    const tail = Math.sin(cr.phase * 0.8) > 0 ? 1 : -1;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(cr.facing, 1);

    // Large ocean-blue body + grooved pale belly
    ctx.fillStyle = '#1d4ed8';
    ctx.fillRect(-10, -5, 20, 8);
    ctx.fillRect(-7, -7, 15, 2);
    ctx.fillStyle = '#3b82f6';
    ctx.fillRect(-6, -6, 13, 3);
    ctx.fillStyle = '#dbeafe';
    ctx.fillRect(-6, 1, 14, 2);
    // Tail fluke
    ctx.fillStyle = '#1e40af';
    ctx.fillRect(-14, -3 + tail, 4, 3);
    ctx.fillRect(-16, -5 + tail, 2, 2);
    ctx.fillRect(-16, 1 + tail, 2, 2);
    // Pectoral fin & eye
    ctx.fillStyle = '#1e3a8a';
    ctx.fillRect(0, 2, 4, 2);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(7, -2, 1, 1);
    ctx.restore();
    if (cr.emote) this.drawEmote(ctx, x, y - 12, cr.emote);
  }

  private drawPenguin(ctx: CanvasRenderingContext2D, cr: SeaCreature): void {
    const x = Math.round(cr.x);
    const y = Math.round(cr.y);
    const flap = Math.sin(cr.phase * 1.6) > 0 ? -1 : 1;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(cr.facing, 1);

    // Sleek swimming penguin
    ctx.fillStyle = '#18181b';
    ctx.fillRect(-4, -3, 8, 4);
    ctx.fillRect(3, -4, 3, 3); // head
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-2, -1, 5, 2); // white belly
    ctx.fillRect(4, -3, 1, 1); // face patch
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(6, -3, 2, 1); // beak
    ctx.fillRect(-6, -1, 2, 1); // feet
    ctx.fillStyle = '#334155';
    ctx.fillRect(0, flap > 0 ? 0 : -4, 3, 2); // flipper
    ctx.restore();
    if (cr.emote) this.drawEmote(ctx, x, y - 8, cr.emote);
  }

  private drawPufferfish(ctx: CanvasRenderingContext2D, cr: SeaCreature): void {
    const x = Math.round(cr.x);
    const y = Math.round(cr.y);
    const puffed = cr.puffTimer > 0;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(cr.facing, 1);

    if (puffed) {
      // Inflated spiky pufferfish!
      ctx.fillStyle = '#eab308';
      ctx.fillRect(-5, -5, 10, 10);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(-4, 0, 8, 4);
      // Spikes sticking out all around
      ctx.fillStyle = '#fde047';
      ctx.fillRect(-1, -7, 2, 2);
      ctx.fillRect(-1, 5, 2, 2);
      ctx.fillRect(-7, -1, 2, 2);
      ctx.fillRect(5, -1, 2, 2);
      ctx.fillRect(-5, -6, 1, 1);
      ctx.fillRect(4, -6, 1, 1);
      ctx.fillRect(-5, 5, 1, 1);
      ctx.fillRect(4, 5, 1, 1);
      // Wide-eyed startled look
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(2, -3, 2, 2);
      ctx.fillStyle = '#18181b';
      ctx.fillRect(3, -2, 1, 1);
    } else {
      // Normal relaxed pufferfish
      const fin = Math.sin(cr.phase) > 0 ? 1 : 0;
      ctx.fillStyle = '#eab308';
      ctx.fillRect(-3, -3, 6, 5);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(-2, 0, 4, 2);
      ctx.fillStyle = '#ca8a04';
      ctx.fillRect(-5, -2 + fin, 2, 3); // tail
      ctx.fillStyle = '#18181b';
      ctx.fillRect(1, -2, 1, 1); // eye
    }
    ctx.restore();
    if (cr.emote) this.drawEmote(ctx, x, y - (puffed ? 10 : 7), cr.emote);
  }

  private drawCrab(ctx: CanvasRenderingContext2D, cr: SeaCreature): void {
    const x = Math.round(cr.x);
    const y = Math.round(cr.y);
    const scuttle = Math.sin(cr.phase * 2) > 0 ? 1 : 0;

    // Legs
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(x - 4, y - 1 + scuttle, 1, 2);
    ctx.fillRect(x - 2, y - 1 - scuttle, 1, 2);
    ctx.fillRect(x + 2, y - 1 + scuttle, 1, 2);
    ctx.fillRect(x + 4, y - 1 - scuttle, 1, 2);
    // Shell
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(x - 3, y - 4, 7, 3);
    ctx.fillStyle = '#f97316';
    ctx.fillRect(x - 2, y - 4, 5, 1);
    // Raised claws
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(x - 5, y - 6 + scuttle, 2, 2);
    ctx.fillRect(x + 4, y - 6 - scuttle, 2, 2);
    // Eyestalks
    ctx.fillStyle = '#18181b';
    ctx.fillRect(x - 1, y - 5, 1, 1);
    ctx.fillRect(x + 1, y - 5, 1, 1);
    if (cr.emote) this.drawEmote(ctx, x, y - 10, cr.emote);
  }

  private drawSwordfish(ctx: CanvasRenderingContext2D, cr: SeaCreature): void {
    const x = Math.round(cr.x);
    const y = Math.round(cr.y);
    const tail = Math.sin(cr.phase * 1.5) > 0 ? 1 : -1;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(cr.facing, 1);

    // Sleek silver-blue body
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(-6, -3, 12, 4);
    ctx.fillStyle = '#bae6fd';
    ctx.fillRect(-5, 0, 10, 1); // belly
    // Tall crescent dorsal fin
    ctx.fillStyle = '#0369a1';
    ctx.fillRect(-1, -7, 2, 4);
    ctx.fillRect(1, -6, 1, 3);
    // Long pointed sword bill
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(6, -2, 6, 1);
    // Forked tail
    ctx.fillStyle = '#0369a1';
    ctx.fillRect(-9, -4 + tail, 3, 2);
    ctx.fillRect(-9, 1 + tail, 3, 2);
    // Eye
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(4, -2, 1, 1);
    ctx.restore();
    if (cr.emote) this.drawEmote(ctx, x, y - 10, cr.emote);
  }

  private drawBuoy(ctx: CanvasRenderingContext2D, b: Buoy, tSec: number): void {
    const waveY = this.getWaveY(b.x, tSec);
    const bobOffset = b.bob > 0 ? Math.sin(b.bob * 24) * 2.5 : 0;
    const x = Math.round(b.x);
    const y = Math.round(waveY + bobOffset);

    // Anchor chain down to the sandy floor
    ctx.fillStyle = '#475569';
    for (let cy = y + 4; cy < this.sandTop + 2; cy += 4) {
      const sway = Math.round(Math.sin(tSec * 1.4 + cy * 0.08 + b.phase) * 0.8);
      ctx.fillRect(x + sway, cy, 1, 2);
    }

    // Waterline shadow/foam ring
    ctx.fillStyle = '#e0f7ff';
    ctx.fillRect(x - 5, y, 10, 1);

    // Buoy floating hull
    ctx.fillStyle = b.color;
    ctx.fillRect(x - 4, y - 3, 8, 4);
    ctx.fillStyle = b.stripe;
    ctx.fillRect(x - 3, y - 2, 6, 1);
    ctx.fillStyle = b.color;
    ctx.fillRect(x - 2, y - 5, 4, 2);

    // Mast & blinking beacon light
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(x, y - 9, 1, 4);
    const blinkOn = Math.sin(tSec * 3.5 + b.phase) > 0.2;
    ctx.fillStyle = blinkOn ? '#fef08a' : '#f59e0b';
    ctx.fillRect(x - 1, y - 11, 3, 2);
    if (blinkOn) {
      ctx.fillStyle = 'rgba(254, 240, 138, 0.35)';
      ctx.fillRect(x - 2, y - 12, 5, 4);
    }
  }

  private drawGoldfish(ctx: CanvasRenderingContext2D, cr: SeaCreature, tSec: number): void {
    const x = Math.round(cr.x);
    const y = Math.round(cr.y);
    const wag = Math.round(Math.sin(tSec * 7 + cr.phase) * 1.2);

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(cr.facing, 1);

    // Flowing twin veil tail
    ctx.fillStyle = '#fb923c';
    ctx.fillRect(-8, -3 + wag, 4, 3);
    ctx.fillRect(-9, 1 - wag, 5, 3);
    ctx.fillStyle = '#fed7aa';
    ctx.fillRect(-9, -2 + wag, 2, 2);
    ctx.fillRect(-10, 2 - wag, 2, 2);

    // Plump orange-gold body
    ctx.fillStyle = '#f97316';
    ctx.fillRect(-4, -3, 8, 6);
    ctx.fillRect(4, -2, 2, 4);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(-2, 1, 5, 2);

    // Dorsal & pectoral fins
    ctx.fillStyle = '#fdba74';
    ctx.fillRect(-2, -5, 4, 2);
    ctx.fillRect(0, 2, 2, 2);

    // Eye
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(3, -2, 2, 2);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(4, -2, 1, 1);

    ctx.restore();
    if (cr.emote) this.drawEmote(ctx, x, y - 9, cr.emote);
  }

  private drawRainbowFish(ctx: CanvasRenderingContext2D, cr: SeaCreature, tSec: number): void {
    const x = Math.round(cr.x);
    const y = Math.round(cr.y);
    const wag = Math.round(Math.sin(tSec * 7 + cr.phase) * 1.1);
    const rainbow = ['#ff595e', '#ffca3a', '#8ac926', '#1982c4', '#6a4c93'];
    const shift = Math.floor(tSec * 4 + cr.variant) % rainbow.length;

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(cr.facing, 1);

    // Shimmering tail
    ctx.fillStyle = rainbow[(shift + 3) % rainbow.length];
    ctx.fillRect(-7, -2 + wag, 3, 4);
    ctx.fillStyle = rainbow[(shift + 4) % rainbow.length];
    ctx.fillRect(-8, -3 + wag, 2, 2);
    ctx.fillRect(-8, 1 + wag, 2, 2);

    // Multi-stripe iridescent body
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = rainbow[(shift + i) % rainbow.length];
      ctx.fillRect(-4 + i * 2, -3, 2, 6);
    }
    ctx.fillStyle = rainbow[shift % rainbow.length];
    ctx.fillRect(5, -2, 2, 4);

    // Dorsal crest
    ctx.fillStyle = rainbow[(shift + 1) % rainbow.length];
    ctx.fillRect(-2, -5, 4, 2);

    // Eye
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(3, -2, 2, 2);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(4, -2, 1, 1);

    ctx.restore();
    if (cr.emote) this.drawEmote(ctx, x, y - 9, cr.emote);
  }

  private drawCrocodile(ctx: CanvasRenderingContext2D, cr: SeaCreature, tSec: number): void {
    const x = Math.round(cr.x);
    const y = Math.round(cr.y);
    const wag = Math.round(Math.sin(tSec * 5 + cr.phase) * 1.4);
    const pad = Math.round(Math.sin(tSec * 5 + cr.phase));

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(cr.facing, 1);

    // Swishing ridged tail
    ctx.fillStyle = '#2d6a3e';
    ctx.fillRect(-16, -1 + wag, 7, 3);
    ctx.fillRect(-20, 0 + wag, 4, 2);
    ctx.fillStyle = '#1b4332';
    ctx.fillRect(-15, -2 + wag, 2, 1);
    ctx.fillRect(-12, -2 + wag, 2, 1);

    // Main scaly green body & pale belly
    ctx.fillStyle = '#387d48';
    ctx.fillRect(-9, -3, 15, 5);
    ctx.fillStyle = '#95d5b2';
    ctx.fillRect(-7, 1, 12, 2);

    // Dorsal scutes
    ctx.fillStyle = '#1b4332';
    for (let sx = -8; sx <= 2; sx += 3) {
      ctx.fillRect(sx, -4, 2, 1);
    }

    // Paddling legs
    ctx.fillStyle = '#2d6a3e';
    ctx.fillRect(-6, 2, 3, 2 + pad);
    ctx.fillRect(2, 2, 3, 2 - pad);

    // Long snout, jaw & white teeth
    ctx.fillStyle = '#387d48';
    ctx.fillRect(6, -3, 9, 4);
    ctx.fillStyle = '#95d5b2';
    ctx.fillRect(6, 1, 8, 1);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(8, 1, 1, 1);
    ctx.fillRect(11, 1, 1, 1);
    ctx.fillRect(13, 1, 1, 1);

    // Raised eye ridge
    ctx.fillStyle = '#2d6a3e';
    ctx.fillRect(6, -5, 3, 2);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(7, -4, 2, 2);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(8, -4, 1, 1);

    ctx.restore();
    if (cr.emote) this.drawEmote(ctx, x, y - 10, cr.emote);
  }
}
