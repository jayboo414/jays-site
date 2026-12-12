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

type SeaCreatureKind = 'fish' | 'shark' | 'squid';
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
}

interface Coral {
  x: number;
  y: number;
  kind: 'staghorn' | 'brain' | 'tube';
  color: string;
  highlight: string;
  wobble: number;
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

  private creatures: SeaCreature[] = [];
  private seaweeds: Seaweed[] = [];
  private corals: Coral[] = [];
  private rocks: Rock[] = [];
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

    // 2. Coral clusters
    const coralKinds: Coral['kind'][] = ['staghorn', 'brain', 'tube'];
    const coralCount = Math.max(6, Math.floor(W / 42));
    for (let i = 0; i < coralCount; i++) {
      const pal = CORAL_PALETTES[i % CORAL_PALETTES.length];
      this.corals.push({
        x: 16 + Math.floor((i * (W - 32)) / Math.max(1, coralCount - 1)) + Math.floor((Math.random() - 0.5) * 12),
        y: floorY + 1 + Math.floor(Math.random() * 6),
        kind: coralKinds[i % coralKinds.length],
        color: pal.color,
        highlight: pal.highlight,
        wobble: 0,
      });
    }

    // 3. Seaweed clusters
    const weedCount = Math.max(10, Math.floor(W / 24));
    for (let i = 0; i < weedCount; i++) {
      this.seaweeds.push({
        x: 10 + Math.floor((i * (W - 20)) / Math.max(1, weedCount - 1)) + Math.floor((Math.random() - 0.5) * 8),
        y: floorY + 2 + Math.floor(Math.random() * 6),
        height: 22 + Math.floor(Math.random() * 24),
        phase: Math.random() * Math.PI * 2,
        rustle: 0,
        shade: i % 2,
      });
    }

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

    // 5. Multi-colored Fish
    const fishCount = Math.max(14, Math.floor(W / 18));
    for (let i = 0; i < fishCount; i++) {
      const dir: 1 | -1 = Math.random() < 0.5 ? 1 : -1;
      const spd = 11 + Math.random() * 9;
      this.creatures.push({
        kind: 'fish',
        variant: i % FISH_PALETTES.length,
        x: 16 + Math.random() * (W - 32),
        y: 16 + Math.random() * (floorY - 28),
        vx: dir * spd,
        vy: (Math.random() - 0.5) * 4,
        facing: dir,
        phase: Math.random() * Math.PI * 2,
        baseSpeed: spd,
        boostTimer: 0,
        emote: null,
        emoteTimer: 0,
        cooldown: 0,
      });
    }

    // 6. Sharks
    const sharkCount = Math.max(2, Math.floor(W / 140));
    for (let i = 0; i < sharkCount; i++) {
      const dir: 1 | -1 = i % 2 === 0 ? 1 : -1;
      const spd = 15 + Math.random() * 5;
      this.creatures.push({
        kind: 'shark',
        variant: i % 2,
        x: 30 + Math.random() * (W - 60),
        y: 22 + Math.random() * Math.max(20, floorY * 0.55),
        vx: dir * spd,
        vy: (Math.random() - 0.5) * 2.5,
        facing: dir,
        phase: Math.random() * Math.PI * 2,
        baseSpeed: spd,
        boostTimer: 0,
        emote: null,
        emoteTimer: 0,
        cooldown: 0,
      });
    }

    // 7. Squids
    const squidCount = Math.max(4, Math.floor(W / 75));
    for (let i = 0; i < squidCount; i++) {
      const dir: 1 | -1 = Math.random() < 0.5 ? 1 : -1;
      const spd = 7 + Math.random() * 5;
      this.creatures.push({
        kind: 'squid',
        variant: i % 3,
        x: 20 + Math.random() * (W - 40),
        y: 24 + Math.random() * (floorY - 40),
        vx: dir * spd,
        vy: (Math.random() - 0.5) * 5,
        facing: dir,
        phase: Math.random() * Math.PI * 2,
        baseSpeed: spd,
        boostTimer: 0,
        emote: null,
        emoteTimer: 0,
        cooldown: 0,
      });
    }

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

    // 3. Rustle seaweed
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
        if (cr.kind === 'squid') {
          cr.vy += (Math.sin(tSec * 2 + cr.phase) * 6 - cr.vy) * dt * 2.0;
        } else {
          cr.vy += (Math.sin(tSec * 1.4 + cr.phase) * 2.5 - cr.vy) * dt * 1.5;
        }
      }

      cr.x += cr.vx * dt;
      cr.y += cr.vy * dt;

      const padX = cr.kind === 'shark' ? 16 : 8;
      const minY = cr.kind === 'shark' ? 14 : 10;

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
      } else if (cr.y > maxSwimY) {
        cr.y = maxSwimY;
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

    // Bubbles
    for (let i = this.bubbles.length - 1; i >= 0; i--) {
      const b = this.bubbles[i];
      b.y -= b.vy * dt;
      b.x += Math.sin(tSec * 4 + b.phase) * 4 * dt;
      if (b.y < 4) {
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

  // ---------- Pixel-Art Rendering ----------

  private render(tSec: number): void {
    const ctx = this.ctx;
    const W = this.gridW;
    const H = this.gridH;
    const floorY = this.sandTop;

    // 1. Layered ocean depth bands (Stardew / Animal Crossing cozy water)
    const bands = ['#2e86b5', '#2774a0', '#20638c', '#1a5277'];
    const bandH = Math.ceil(floorY / bands.length);
    for (let i = 0; i < bands.length; i++) {
      ctx.fillStyle = bands[i];
      ctx.fillRect(0, i * bandH, W, bandH + 1);
    }

    // 2. Shimmering surface ripples & soft sunbeams
    ctx.fillStyle = '#48a4d4';
    for (let x = 0; x < W; x += 12) {
      const rx = x + Math.round(Math.sin(tSec * 1.5 + x * 0.1) * 2);
      ctx.fillRect(rx, 2, 6, 1);
    }

    ctx.fillStyle = 'rgba(155, 226, 255, 0.08)';
    for (let i = 0; i < 4; i++) {
      const bx = Math.floor(((i + 0.4) * W) / 4 + Math.sin(tSec * 0.5 + i) * 6);
      for (let y = 0; y < floorY; y += 4) {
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

    // 4. Rocks, Coral, and Seaweed
    for (const rk of this.rocks) this.drawRock(ctx, rk);
    for (const sw of this.seaweeds) this.drawSeaweed(ctx, sw, tSec);
    for (const c of this.corals) this.drawCoral(ctx, c);

    // 5. Sea Creatures (fish, sharks, squids)
    for (const cr of this.creatures) {
      if (cr.kind === 'fish') this.drawFish(ctx, cr);
      else if (cr.kind === 'shark') this.drawShark(ctx, cr);
      else this.drawSquid(ctx, cr);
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
    } else {
      // Tube coral
      ctx.fillStyle = c.color;
      ctx.fillRect(x - 4, y - 7, 2, 7);
      ctx.fillRect(x - 1, y - 10, 2, 10);
      ctx.fillRect(x + 2, y - 6, 2, 6);
      ctx.fillStyle = c.highlight;
      ctx.fillRect(x - 4, y - 7, 2, 1);
      ctx.fillRect(x - 1, y - 10, 2, 1);
      ctx.fillRect(x + 2, y - 6, 2, 1);
    }
  }

  private drawSeaweed(ctx: CanvasRenderingContext2D, sw: Seaweed, tSec: number): void {
    const baseCol = sw.shade === 0 ? '#2e8b57' : '#3a9c63';
    const hiCol = sw.shade === 0 ? '#52bf7a' : '#66d18a';

    for (let h = 0; h < sw.height; h += 2) {
      const frac = h / sw.height;
      const sway = Math.round(Math.sin(tSec * 2.4 + sw.phase + h * 0.2) * (1.2 + sw.rustle * 3.0) * frac);
      ctx.fillStyle = h % 4 === 0 ? hiCol : baseCol;
      ctx.fillRect(Math.round(sw.x) + sway, Math.round(sw.y - h), 2, 2);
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
}
