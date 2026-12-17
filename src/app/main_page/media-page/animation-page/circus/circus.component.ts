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

interface Patron {
  side: 'left' | 'right';
  tier: number;
  slot: number;
  hat: 'tophat' | 'bowler' | 'cloche' | 'bonnet';
  suitColor: string;
  phase: number;
}

interface CannonAcrobat {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  life: number;
  maxLife: number;
  smoke: boolean;
}

@Component({
  selector: 'app-circus',
  standalone: true,
  templateUrl: './circus.component.html',
  styleUrl: './circus.component.scss'
})
export class CircusComponent implements AfterViewInit, OnDestroy {
  @ViewChild('circusCanvas', { static: true }) canvasRef!: ElementRef<HTMLCanvasElement>;

  private readonly isBrowser: boolean;
  private ctx!: CanvasRenderingContext2D;
  private resizeObserver?: ResizeObserver;
  private animId = 0;

  private width = 1200;
  private height = 700;
  private time = 0;

  private patrons: Patron[] = [];
  private acrobat: CannonAcrobat = { active: false, x: 0, y: 0, vx: 0, vy: 0, rot: 0 };
  private cannonCooldown = 90;
  private cannonRecoil = 0;
  private cheerBoost = 0;
  private particles: Particle[] = [];

  constructor(@Inject(PLATFORM_ID) platformId: Object) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  ngAfterViewInit(): void {
    if (!this.isBrowser) return;
    const canvas = this.canvasRef.nativeElement;
    this.ctx = canvas.getContext('2d')!;
    this.syncSize();
    this.initPatrons();

    this.resizeObserver = new ResizeObserver(() => this.syncSize());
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

  onCanvasClick(): void {
    this.fireCannon();
  }

  private syncSize(): void {
    const canvas = this.canvasRef.nativeElement;
    const parent = canvas.parentElement;
    this.width = parent ? parent.clientWidth : window.innerWidth;
    this.height = parent ? parent.clientHeight : window.innerHeight - 144;
    if (this.width > 0 && this.height > 0) {
      canvas.width = this.width;
      canvas.height = this.height;
    }
  }

  private initPatrons(): void {
    const hats: Patron['hat'][] = ['tophat', 'bowler', 'cloche', 'bonnet'];
    const suits = ['#334155', '#7f1d1d', '#1e3a8a', '#78350f', '#4c1d95', '#064e3b'];
    this.patrons = [];

    for (const side of ['left', 'right'] as const) {
      for (let tier = 0; tier < 6; tier++) {
        for (let slot = 0; slot < 5; slot++) {
          this.patrons.push({
            side,
            tier,
            slot,
            hat: hats[(tier * 5 + slot + (side === 'right' ? 2 : 0)) % hats.length],
            suitColor: suits[(tier * 3 + slot) % suits.length],
            phase: tier * 0.6 + slot * 0.9
          });
        }
      }
    }
  }

  private fireCannon(): void {
    if (this.acrobat.active) return;
    const cannonX = this.width * 0.25;
    const cannonY = this.height * 0.78;
    this.acrobat = {
      active: true,
      x: cannonX + 36,
      y: cannonY - 36,
      vx: this.width * 0.0052,
      vy: -this.height * 0.017,
      rot: 0
    };
    this.cannonRecoil = 18;
    this.cheerBoost = 70;

    // Smoke puff & celebratory confetti
    for (let i = 0; i < 18; i++) {
      this.particles.push({
        x: cannonX + 34,
        y: cannonY - 34,
        vx: 1.5 + Math.random() * 4,
        vy: -1 - Math.random() * 4,
        color: i < 10 ? '#e2e8f0' : ['#fde047', '#f43f5e', '#38bdf8'][i % 3],
        size: i < 10 ? 10 + Math.random() * 10 : 5,
        life: 0,
        maxLife: 45 + Math.random() * 25,
        smoke: i < 10
      });
    }
  }

  private loop = (): void => {
    this.time += 0.04;
    this.update();
    this.draw();
    this.animId = requestAnimationFrame(this.loop);
  };

  private update(): void {
    this.cannonRecoil *= 0.85;
    if (this.cheerBoost > 0) this.cheerBoost--;

    this.cannonCooldown--;
    if (this.cannonCooldown <= 0 && !this.acrobat.active) {
      this.fireCannon();
      this.cannonCooldown = 190;
    }

    if (this.acrobat.active) {
      this.acrobat.x += this.acrobat.vx;
      this.acrobat.y += this.acrobat.vy;
      this.acrobat.vy += this.height * 0.00032; // gravity
      this.acrobat.rot += 0.14;

      if (this.acrobat.y > this.height * 0.84) {
        this.acrobat.active = false;
        // Landing sparkle burst
        for (let i = 0; i < 14; i++) {
          const a = (i / 14) * Math.PI * 2;
          this.particles.push({
            x: this.acrobat.x,
            y: this.height * 0.83,
            vx: Math.cos(a) * 3.5,
            vy: Math.sin(a) * 2.5 - 2,
            color: ['#fde047', '#f43f5e', '#38bdf8'][i % 3],
            size: 5,
            life: 0,
            maxLife: 36,
            smoke: false
          });
        }
      }
    }

    for (const p of this.particles) {
      p.x += p.vx;
      p.y += p.vy;
      if (!p.smoke) p.vy += 0.12;
      p.life++;
    }
    this.particles = this.particles.filter((p) => p.life < p.maxLife);
  }

  private draw(): void {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;

    // 1. Red & cream striped Big-Top tent wall
    const stripes = 16;
    const sw = w / stripes;
    for (let i = 0; i < stripes; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#991b1b' : '#fef3c7';
      ctx.fillRect(i * sw, 0, sw + 1, h);
    }

    // Warm dark ambient overlay & sweeping spotlights
    ctx.fillStyle = 'rgba(18, 8, 12, 0.36)';
    ctx.fillRect(0, 0, w, h);

    this.drawSpotlights(ctx, w, h);

    // 2. Sawdust arena floor & red-gold circus ring curb
    const floorY = h * 0.74;
    ctx.fillStyle = '#d97706';
    ctx.fillRect(0, floorY, w, h - floorY);

    ctx.fillStyle = '#fde68a';
    ctx.beginPath();
    ctx.ellipse(w * 0.5, h * 0.84, w * 0.34, h * 0.11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#b91c1c';
    ctx.lineWidth = 8;
    ctx.stroke();

    // 2b. Floating glowing lanterns rising inside the Big Top
    this.drawFloatingLanterns(ctx, w, h);

    // 3. Tall Bleachers on Left & Right with Old-Timey Patrons
    this.drawBleachersAndPatrons(ctx, w, h);

    // 3b. Flipping fairies in the upper tent air
    this.drawFlippingFairies(ctx, w, h);

    // 4. Harp Elves flanking the ring
    this.drawHarpElves(ctx, w, h);

    // 4b. Dancing Dragon in center-back ring
    this.drawDancingDragon(ctx, w * 0.50, h * 0.73);

    // 5. Strongmen (left-center & right-center)
    this.drawStrongMan(ctx, w * 0.34, h * 0.77, 0);
    this.drawStrongMan(ctx, w * 0.66, h * 0.77, 1.8);

    // 6. Dancing Lion on Pedestal
    this.drawDancingLion(ctx, w * 0.44, h * 0.8);

    // 7. Ballerinas
    this.drawBallerina(ctx, w * 0.54, h * 0.81, 0, '#f472b6');
    this.drawBallerina(ctx, w * 0.60, h * 0.79, 1.5, '#fb7185');

    // 8. 5 Cheerleaders along the front ring
    this.drawCheerleaders(ctx, w, h);

    // 9. Brass & Crimson Circus Cannon + Flying Acrobat
    this.drawCannon(ctx, w * 0.25, h * 0.81);
    if (this.acrobat.active) {
      this.drawFlyingAcrobat(ctx);
    }

    // 8. Smoke & Confetti particles
    for (const p of this.particles) {
      const alpha = 1 - p.life / p.maxLife;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 9. Scalloped Big-Top valence banner across the top
    this.drawTopValence(ctx, w);
  }

  private drawSpotlights(ctx: CanvasRenderingContext2D, w: number, h: number): void {
    const spots = [
      { x: w * 0.44, sweep: Math.sin(this.time * 0.8) * w * 0.06, color: 'rgba(253, 224, 71, 0.16)' },
      { x: w * 0.58, sweep: Math.cos(this.time * 0.7) * w * 0.06, color: 'rgba(244, 114, 182, 0.14)' }
    ];
    for (const s of spots) {
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.moveTo(w * 0.5, 0);
      ctx.lineTo(s.x + s.sweep - w * 0.1, h * 0.88);
      ctx.lineTo(s.x + s.sweep + w * 0.1, h * 0.88);
      ctx.closePath();
      ctx.fill();
    }
  }

  private drawTopValence(ctx: CanvasRenderingContext2D, w: number): void {
    const count = 14;
    const r = w / count / 2;
    for (let i = 0; i < count; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#dc2626' : '#facc15';
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(r + i * r * 2, 0, r, 0, Math.PI);
      ctx.fill();
      ctx.stroke();
    }
  }

  private drawBleachersAndPatrons(ctx: CanvasRenderingContext2D, w: number, h: number): void {
    const bleacherW = w * 0.19;
    const baseBottom = h * 0.78;
    const tierH = h * 0.088;

    for (const side of ['left', 'right'] as const) {
      const x0 = side === 'left' ? 0 : w - bleacherW;

      for (let tier = 5; tier >= 0; tier--) {
        const y = baseBottom - tier * tierH;

        // Wooden riser plank
        ctx.fillStyle = tier % 2 === 0 ? '#78350f' : '#92400e';
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 2.5;
        ctx.fillRect(x0, y, bleacherW, tierH);
        ctx.strokeRect(x0, y, bleacherW, tierH);

        // Patrons seated on this tier
        const tierPatrons = this.patrons.filter((p) => p.side === side && p.tier === tier);
        tierPatrons.forEach((p, idx) => {
          const px = x0 + ((idx + 0.5) / tierPatrons.length) * bleacherW;
          const cheerAmp = this.cheerBoost > 0 ? 7 : 2.5;
          const py = y - 2 - Math.abs(Math.sin(this.time * 2.4 + p.phase)) * cheerAmp;
          this.drawOldTimeyPatron(ctx, px, py, p);
        });
      }
    }
  }

  private drawOldTimeyPatron(ctx: CanvasRenderingContext2D, x: number, y: number, p: Patron): void {
    ctx.save();
    ctx.translate(x, y);

    // Coat / shoulders
    ctx.fillStyle = p.suitColor;
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-11, -12, 22, 16, 4);
    ctx.fill();
    ctx.stroke();

    // Head
    ctx.fillStyle = '#fde68a';
    ctx.beginPath();
    ctx.arc(0, -18, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Vintage hat
    if (p.hat === 'tophat') {
      ctx.fillStyle = '#111827';
      ctx.fillRect(-10, -25, 20, 3);
      ctx.fillRect(-6, -36, 12, 11);
    } else if (p.hat === 'bowler') {
      ctx.fillStyle = '#1f2937';
      ctx.fillRect(-10, -25, 20, 3);
      ctx.beginPath();
      ctx.arc(0, -25, 7, Math.PI, 0);
      ctx.fill();
    } else if (p.hat === 'cloche') {
      ctx.fillStyle = '#db2777';
      ctx.beginPath();
      ctx.arc(0, -22, 8.5, Math.PI, 0);
      ctx.fill();
    } else {
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.ellipse(0, -25, 11, 4, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  private drawStrongMan(ctx: CanvasRenderingContext2D, x: number, y: number, phase: number): void {
    const lift = 0.5 + 0.5 * Math.sin(this.time * 1.4 + phase);
    const barY = -58 - lift * 30;

    ctx.save();
    ctx.translate(x, y);

    // Legs
    ctx.fillStyle = '#fde68a';
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 2.5;
    ctx.fillRect(-14, -24, 9, 24);
    ctx.strokeRect(-14, -24, 9, 24);
    ctx.fillRect(5, -24, 9, 24);
    ctx.strokeRect(5, -24, 9, 24);

    // Striped vintage singlet
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.roundRect(-18, -56, 36, 36, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-16, -46, 32, 6);
    ctx.fillRect(-16, -34, 32, 6);

    // Head & Handlebar Mustache
    ctx.fillStyle = '#fde68a';
    ctx.beginPath();
    ctx.arc(0, -68, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#111827';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-10, -65);
    ctx.quadraticCurveTo(-4, -61, 0, -65);
    ctx.quadraticCurveTo(4, -61, 10, -65);
    ctx.stroke();

    // Arms holding barbell
    ctx.strokeStyle = '#fde68a';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(-16, -50);
    ctx.lineTo(-22, barY);
    ctx.moveTo(16, -50);
    ctx.lineTo(22, barY);
    ctx.stroke();

    // Heavy Iron Barbell
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-42, barY);
    ctx.lineTo(42, barY);
    ctx.stroke();

    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(-42, barY, 13, 0, Math.PI * 2);
    ctx.arc(42, barY, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }

  private drawDancingLion(ctx: CanvasRenderingContext2D, x: number, y: number): void {
    const hop = Math.abs(Math.sin(this.time * 2.5)) * 18;
    const tilt = Math.sin(this.time * 2.5) * 0.14;

    ctx.save();
    ctx.translate(x, y);

    // Striped pedestal
    ctx.fillStyle = '#dc2626';
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 3;
    ctx.fillRect(-30, -24, 60, 24);
    ctx.strokeRect(-30, -24, 60, 24);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(-28, -14, 56, 6);

    // Dancing Lion on top of pedestal
    ctx.translate(0, -24 - hop);
    ctx.rotate(tilt);

    // Tail
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-14, -18);
    ctx.quadraticCurveTo(-34, -30 + Math.sin(this.time * 5) * 8, -28, -42);
    ctx.stroke();

    // Body
    ctx.fillStyle = '#f59e0b';
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(0, -24, 18, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Paws dancing
    ctx.beginPath();
    ctx.arc(-18, -32 + Math.sin(this.time * 5) * 6, 6, 0, Math.PI * 2);
    ctx.arc(18, -32 - Math.sin(this.time * 5) * 6, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Fluffy Mane
    ctx.fillStyle = '#b45309';
    ctx.beginPath();
    ctx.arc(0, -54, 21, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Face
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.arc(0, -54, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Eyes & Smile
    ctx.fillStyle = '#000000';
    ctx.beginPath();
    ctx.arc(-5, -56, 2.2, 0, Math.PI * 2);
    ctx.arc(5, -56, 2.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  private drawBallerina(ctx: CanvasRenderingContext2D, x: number, y: number, phase: number, tutuColor: string): void {
    const leap = Math.abs(Math.sin(this.time * 2.0 + phase)) * 24;
    const spinScale = Math.cos(this.time * 3.0 + phase);

    ctx.save();
    ctx.translate(x, y - leap);

    // Legs en pointe
    ctx.strokeStyle = '#fde68a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-4, -22);
    ctx.lineTo(-4, 0);
    ctx.moveTo(4, -22);
    ctx.lineTo(12 * spinScale, -6);
    ctx.stroke();

    // Bodice
    ctx.fillStyle = tutuColor;
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-8, -46, 16, 24, 4);
    ctx.fill();
    ctx.stroke();

    // Tutu skirt
    ctx.fillStyle = '#fce7f3';
    ctx.beginPath();
    ctx.ellipse(0, -24, 24, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Graceful raised arms
    ctx.strokeStyle = '#fde68a';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(0, -52, 16, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();

    // Head & bun
    ctx.fillStyle = '#fde68a';
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, -56, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#78350f';
    ctx.beginPath();
    ctx.arc(0, -66, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }

  private drawCannon(ctx: CanvasRenderingContext2D, x: number, y: number): void {
    ctx.save();
    ctx.translate(x, y);

    // Cannon barrel angled up-right with recoil
    ctx.save();
    ctx.translate(-this.cannonRecoil * 0.7, -20 + this.cannonRecoil * 0.5);
    ctx.rotate(-0.68);

    ctx.fillStyle = '#334155';
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(-18, -14, 62, 28, 8);
    ctx.fill();
    ctx.stroke();

    // Brass trim rings
    ctx.fillStyle = '#facc15';
    ctx.fillRect(36, -16, 8, 32);
    ctx.strokeRect(36, -16, 8, 32);
    ctx.restore();

    // Wooden carriage wheel
    ctx.fillStyle = '#b91c1c';
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, -14, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(0, -14, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  private drawFlyingAcrobat(ctx: CanvasRenderingContext2D): void {
    ctx.save();
    ctx.translate(this.acrobat.x, this.acrobat.y);
    ctx.rotate(this.acrobat.rot);

    // Golden star-spangled acrobat cannonball
    ctx.fillStyle = '#facc15';
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(-9, -16, 18, 32, 7);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#fde68a';
    ctx.beginPath();
    ctx.arc(0, -22, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }

  private drawFloatingLanterns(ctx: CanvasRenderingContext2D, w: number, h: number): void {
    for (let i = 0; i < 10; i++) {
      const speed = 14 + (i % 4) * 4;
      const rawY = h * 0.78 - ((this.time * speed + i * 73) % (h * 0.72));
      const lx = w * (0.14 + (i * 0.08)) + Math.sin(this.time * 1.1 + i * 1.7) * 18;
      const ly = rawY;

      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(Math.sin(this.time * 1.5 + i) * 0.08);

      // Warm radial glow
      const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 26);
      glow.addColorStop(0, 'rgba(254, 240, 138, 0.7)');
      glow.addColorStop(0.5, 'rgba(249, 115, 22, 0.28)');
      glow.addColorStop(1, 'rgba(249, 115, 22, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, 26, 0, Math.PI * 2);
      ctx.fill();

      // Paper lantern body
      ctx.fillStyle = i % 2 === 0 ? '#f59e0b' : '#fb7185';
      ctx.strokeStyle = '#7c2d12';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(-8, -11, 16, 22, 5);
      ctx.fill();
      ctx.stroke();

      // Inner flame core
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(0, 2, 4, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }
  }

  private drawCheerleaders(ctx: CanvasRenderingContext2D, w: number, h: number): void {
    const xs = [w * 0.30, w * 0.40, w * 0.50, w * 0.60, w * 0.70];
    for (let i = 0; i < xs.length; i++) {
      const jump = Math.abs(Math.sin(this.time * 3.2 + i * 0.65)) * 12;
      const armWave = Math.sin(this.time * 6 + i * 0.8) * 0.5;
      const x = xs[i];
      const y = h * 0.91 - jump;

      ctx.save();
      ctx.translate(x, y);

      // Legs
      ctx.strokeStyle = '#fde68a';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-4, -14);
      ctx.lineTo(-6, 0);
      ctx.moveTo(4, -14);
      ctx.lineTo(6, 0);
      ctx.stroke();

      // Pleated crimson cheer skirt
      ctx.fillStyle = '#dc2626';
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-7, -24);
      ctx.lineTo(7, -24);
      ctx.lineTo(12, -12);
      ctx.lineTo(-12, -12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // White & gold sweater top
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-6, -34, 12, 11);
      ctx.strokeRect(-6, -34, 12, 11);

      // Head
      ctx.fillStyle = '#fde68a';
      ctx.beginPath();
      ctx.arc(0, -41, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Raised arms + fluffy pom-poms
      for (const side of [-1, 1] as const) {
        ctx.save();
        ctx.translate(side * 6, -32);
        ctx.rotate(side * (-0.9 + armWave));
        ctx.strokeStyle = '#fde68a';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(side * 10, -10);
        ctx.stroke();

        ctx.fillStyle = side === -1 ? '#facc15' : '#ef4444';
        ctx.beginPath();
        ctx.arc(side * 12, -12, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      ctx.restore();
    }
  }

  private drawDancingDragon(ctx: CanvasRenderingContext2D, x: number, y: number): void {
    const bounce = Math.abs(Math.sin(this.time * 3.4)) * 10;
    const sway = Math.sin(this.time * 2.4) * 8;

    ctx.save();
    ctx.translate(x + sway, y - bounce);

    // Bat-like emerald & gold wings
    const wingFlap = Math.sin(this.time * 6) * 0.35;
    for (const side of [-1, 1] as const) {
      ctx.save();
      ctx.translate(side * 8, -30);
      ctx.rotate(side * wingFlap);
      ctx.fillStyle = '#059669';
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(side * 28, -18);
      ctx.lineTo(side * 22, 6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Dragon tail & body
    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-10, -12);
    ctx.quadraticCurveTo(-28, -4 + Math.sin(this.time * 5) * 6, -34, -18);
    ctx.stroke();

    ctx.fillStyle = '#10b981';
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(0, -22, 16, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Gold belly scales
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.ellipse(0, -20, 8, 14, 0, 0, Math.PI * 2);
    ctx.fill();

    // Dragon head & horns
    ctx.fillStyle = '#059669';
    ctx.beginPath();
    ctx.arc(0, -46, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.moveTo(-6, -55); ctx.lineTo(-11, -67); ctx.lineTo(-2, -57);
    ctx.moveTo(6, -55); ctx.lineTo(11, -67); ctx.lineTo(2, -57);
    ctx.fill();

    // Eyes & little fire puff
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(-6, -49, 4, 4);
    ctx.fillRect(2, -49, 4, 4);
    if (Math.sin(this.time * 4) > 0.4) {
      ctx.fillStyle = 'rgba(249, 115, 22, 0.85)';
      ctx.beginPath();
      ctx.arc(16, -46, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(14, -46, 3, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  private drawFlippingFairies(ctx: CanvasRenderingContext2D, w: number, h: number): void {
    const colors = ['#a855f7', '#38bdf8', '#f472b6'];
    for (let i = 0; i < 3; i++) {
      const fx = w * (0.28 + i * 0.22) + Math.sin(this.time * 1.4 + i * 2) * 45;
      const fy = h * (0.26 + (i % 2) * 0.12) + Math.cos(this.time * 1.9 + i) * 24;
      const flipRot = this.time * 3.8 + i * 2.1;

      // Trailing pixie dust
      ctx.fillStyle = 'rgba(253, 224, 71, 0.75)';
      for (let d = 1; d <= 3; d++) {
        ctx.beginPath();
        ctx.arc(fx - d * 10, fy + Math.sin(this.time * 5 + d) * 4, 2.5 - d * 0.4, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.save();
      ctx.translate(fx, fy);
      ctx.rotate(flipRot);

      // Iridescent wings
      ctx.fillStyle = 'rgba(224, 242, 254, 0.75)';
      ctx.beginPath();
      ctx.ellipse(-6, -4, 10, 5, -0.4, 0, Math.PI * 2);
      ctx.ellipse(-6, 4, 9, 4, 0.4, 0, Math.PI * 2);
      ctx.fill();

      // Fairy dress & head
      ctx.fillStyle = colors[i];
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(0, -6);
      ctx.lineTo(8, 8);
      ctx.lineTo(-8, 8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#fde68a';
      ctx.beginPath();
      ctx.arc(0, -10, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.restore();
    }
  }

  private drawHarpElves(ctx: CanvasRenderingContext2D, w: number, h: number): void {
    const spots = [
      { x: w * 0.19, y: h * 0.78, dir: 1 as const },
      { x: w * 0.81, y: h * 0.78, dir: -1 as const }
    ];

    for (const s of spots) {
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.scale(s.dir, 1);

      // Elf tunic & legs
      ctx.fillStyle = '#15803d';
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 2;
      ctx.fillRect(-7, -30, 14, 18);
      ctx.strokeRect(-7, -30, 14, 18);

      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-4, -12); ctx.lineTo(-4, 0);
      ctx.moveTo(4, -12); ctx.lineTo(4, 0);
      ctx.stroke();

      // Head, pointed elf ear & green cap
      ctx.fillStyle = '#fde68a';
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, -37, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(-6, -37);
      ctx.lineTo(-12, -41);
      ctx.lineTo(-5, -34);
      ctx.fill();

      ctx.fillStyle = '#16a34a';
      ctx.beginPath();
      ctx.moveTo(-7, -40);
      ctx.lineTo(0, -52);
      ctx.lineTo(7, -40);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Ornate Golden Standing Harp
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(10, 0);
      ctx.lineTo(10, -44);
      ctx.quadraticCurveTo(26, -40, 22, -10);
      ctx.lineTo(10, 0);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
      ctx.lineWidth = 1;
      for (let st = 13; st <= 20; st += 2.5) {
        ctx.beginPath();
        ctx.moveTo(st, -38);
        ctx.lineTo(st - 1, -6);
        ctx.stroke();
      }

      // Floating musical note
      const noteY = -52 - ((this.time * 18) % 24);
      ctx.fillStyle = '#fde047';
      ctx.font = 'bold 16px sans-serif';
      ctx.fillText('♪', 14, noteY);

      ctx.restore();
    }
  }
}
