import { isPlatformBrowser } from '@angular/common';
import {
  AfterViewInit,
  Component,
  ElementRef,
  HostListener,
  Inject,
  OnDestroy,
  PLATFORM_ID,
  ViewChild
} from '@angular/core';
import { GameInstructionsComponent } from '../../../../../../misc/game-instructions/game-instructions.component';
import { UserDataService } from '../../../../../../services/user-data.service';

interface FlameParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  life: number;
  maxLife: number;
  dmg: number;
  hot: boolean;
}

interface SnowChunk {
  x: number;
  y: number;
  vy: number;
  r: number;
  hp: number;
  maxHp: number;
  spin: number;
}

interface WoodBarrier {
  side: 'left' | 'right';
  x: number;
  y: number;
  w: number;
  h: number;
  hp: number;
  maxHp: number;
  upgradeKind: 'spread' | 'pressure' | 'plasma';
  collected: boolean;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  life: number;
}

@Component({
  selector: 'app-flamethrower',
  standalone: true,
  imports: [GameInstructionsComponent],
  templateUrl: './flamethrower.component.html',
  styleUrl: './flamethrower.component.scss'
})
export class FlamethrowerComponent implements AfterViewInit, OnDestroy {
  @ViewChild('flameCanvas', { static: true }) canvasRef!: ElementRef<HTMLCanvasElement>;

  private readonly isBrowser: boolean;
  private ctx!: CanvasRenderingContext2D;
  private animId = 0;
  private lastTime = 0;

  readonly W = 460;
  readonly H = 680;
  private readonly wallW = 24;

  showInstructions = true;
  started = false;
  frozen = false;

  score = 0;
  bestScore = 0;
  flameLevel = 1;
  wave = 1;
  upgradeLabel = 'Standard Torch';

  // Player state
  private px = 230;
  private readonly py = 618;
  private readonly pw = 32;
  private readonly ph = 38;
  private fireCooldown = 0;

  // Entities
  private flames: FlameParticle[] = [];
  private snows: SnowChunk[] = [];
  private barriers: WoodBarrier[] = [];
  private sparks: Spark[] = [];

  private snowTimer = 0;
  private barrierTimer = 4;
  private firstUpgradeCollected = false;
  private elapsed = 0;

  private keys = { left: false, right: false, fire: false };

  constructor(
    @Inject(PLATFORM_ID) platformId: Object,
    private userData: UserDataService
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
    this.showInstructions = !this.userData.shouldSkipInstructions('flamethrower');
    this.bestScore = this.userData.getHighScore('flamethrower');
  }

  ngAfterViewInit(): void {
    if (!this.isBrowser) return;
    const canvas = this.canvasRef.nativeElement;
    this.ctx = canvas.getContext('2d')!;
    this.resetWorld();
    this.lastTime = performance.now();
    this.loop(this.lastTime);
  }

  ngOnDestroy(): void {
    if (!this.isBrowser) return;
    cancelAnimationFrame(this.animId);
  }

  @HostListener('window:keydown', ['$event'])
  onKeyDown(e: KeyboardEvent): void {
    if (e.code === 'KeyA' || e.code === 'ArrowLeft') this.keys.left = true;
    if (e.code === 'KeyD' || e.code === 'ArrowRight') this.keys.right = true;
    if (e.code === 'Space' || e.code === 'KeyW' || e.code === 'ArrowUp') {
      e.preventDefault();
      this.keys.fire = true;
      if (!this.started && !this.showInstructions) this.startGame();
    }
  }

  @HostListener('window:keyup', ['$event'])
  onKeyUp(e: KeyboardEvent): void {
    if (e.code === 'KeyA' || e.code === 'ArrowLeft') this.keys.left = false;
    if (e.code === 'KeyD' || e.code === 'ArrowRight') this.keys.right = false;
    if (e.code === 'Space' || e.code === 'KeyW' || e.code === 'ArrowUp') this.keys.fire = false;
  }

  setMobileControl(ctrl: 'left' | 'right' | 'fire', active: boolean): void {
    this.keys[ctrl] = active;
    if (active && !this.started && !this.showInstructions) this.startGame();
  }

  startGame(): void {
    this.resetWorld();
    this.started = true;
    this.frozen = false;
  }

  private resetWorld(): void {
    this.px = this.W * 0.5;
    this.score = 0;
    this.flameLevel = 1;
    this.wave = 1;
    this.upgradeLabel = 'Standard Torch';
    this.flames = [];
    this.snows = [];
    this.sparks = [];
    this.barriers = [];
    this.snowTimer = 0.25;
    this.barrierTimer = 999;
    this.firstUpgradeCollected = false;
    this.elapsed = 0;
    this.spawnSideBarrier(Math.random() < 0.5 ? 'left' : 'right');
  }

  private spawnSideBarrier(side: 'left' | 'right'): void {
    if (this.barriers.some((b) => b.side === side && !b.collected)) return;
    const kinds: WoodBarrier['upgradeKind'][] = ['spread', 'pressure', 'plasma'];
    const bw = 48;
    const bh = 54;
    const hp = 220 + this.flameLevel * 120;
    this.barriers.push({
      side,
      x: side === 'left' ? this.wallW : this.W - this.wallW - bw,
      y: this.py - 84,
      w: bw,
      h: bh,
      hp,
      maxHp: hp,
      upgradeKind: kinds[Math.floor(Math.random() * kinds.length)],
      collected: false
    });
  }

  private loop = (now: number): void => {
    this.animId = requestAnimationFrame(this.loop);
    const dt = Math.min(0.04, Math.max(0.001, (now - this.lastTime) / 1000));
    this.lastTime = now;
    const tSec = now / 1000;

    if (this.started && !this.frozen) {
      this.update(dt);
    }
    this.render(tSec);
  };

  private update(dt: number): void {
    this.elapsed += dt;

    // 1. Player side-to-side movement
    const speed = 290;
    if (this.keys.left) this.px -= speed * dt;
    if (this.keys.right) this.px += speed * dt;
    this.px = Math.max(this.wallW + 18, Math.min(this.W - this.wallW - 18, this.px));

    // 2. Shoot flames upward
    this.fireCooldown -= dt;
    if (this.keys.fire && this.fireCooldown <= 0) {
      const rate = Math.max(0.038, 0.056 - this.flameLevel * 0.004);
      this.fireCooldown = rate;
      const streams = this.flameLevel >= 3 ? 3 : this.flameLevel >= 2 ? 2 : 1;
      for (let s = 0; s < streams; s++) {
        const spread = (s - (streams - 1) / 2) * 34 + (Math.random() - 0.5) * 24;
        this.flames.push({
          x: this.px + (Math.random() - 0.5) * 6,
          y: this.py - 22,
          vx: spread,
          vy: -(540 + this.flameLevel * 28 + Math.random() * 55),
          r: 7 + Math.min(5, this.flameLevel * 1.1),
          life: 0,
          maxLife: 1.45 + Math.min(0.35, this.flameLevel * 0.07),
          dmg: 0.75 + (this.flameLevel - 1) * 0.24,
          hot: this.flameLevel >= 3
        });
      }
    }

    // 3. Steeply ramping snowstorm in late game
    this.wave = 1 + Math.floor(this.elapsed / 15);
    this.snowTimer -= dt;
    if (this.snowTimer <= 0) {
      const interval = Math.max(0.10, 1.25 - this.elapsed * 0.017);
      this.snowTimer = interval;
      const doubleChance = this.elapsed > 25 ? Math.min(0.65, (this.elapsed - 25) * 0.012) : 0;
      const tripleChance = this.elapsed > 50 ? Math.min(0.4, (this.elapsed - 50) * 0.01) : 0;
      const count = Math.random() < tripleChance ? 3 : Math.random() < doubleChance ? 2 : 1;
      for (let c = 0; c < count; c++) {
        const bigChance = Math.min(0.65, 0.1 + this.elapsed * 0.008);
        const big = Math.random() < bigChance;
        const glacial = big && this.wave >= 4 && Math.random() < 0.35;
        const r = glacial ? 26 + Math.random() * 5 : big ? 20 + Math.random() * 7 : 11 + Math.random() * 5;
        const lateBonus = Math.floor(Math.max(0, this.elapsed - 40) / 8);
        const hp = glacial
          ? 14 + lateBonus * 3
          : big
            ? 4 + Math.floor(this.elapsed / 10) + lateBonus * 2
            : 1.5 + Math.floor(this.elapsed / 14) + Math.floor(lateBonus * 0.7);
        this.snows.push({
          x: this.wallW + 58 + Math.random() * (this.W - (this.wallW + 58) * 2),
          y: -r - c * 18,
          vy: (glacial ? 72 : big ? 76 : 100) + Math.min(280, this.elapsed * 3.1),
          r,
          hp,
          maxHp: hp,
          spin: Math.random() * Math.PI * 2
        });
      }
    }

    // Respawn a single wood barrel only after the previous one is cleared
    if (this.barriers.length === 0) {
      this.barrierTimer -= dt;
      if (this.barrierTimer <= 0) {
        this.barrierTimer = 10;
        this.spawnSideBarrier(Math.random() < 0.5 ? 'left' : 'right');
      }
    }

    // 4. Update flames & check collisions with snow + wood barriers
    for (let i = this.flames.length - 1; i >= 0; i--) {
      const f = this.flames[i];
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      f.r += 9 * dt;
      f.life += dt;
      if (f.life >= f.maxLife || f.y < -30) {
        this.flames.splice(i, 1);
        continue;
      }

      // Burn wood barriers on the sides
      let consumed = false;
      for (const b of this.barriers) {
        if (b.collected || b.hp <= 0) continue;
        if (f.x + f.r > b.x && f.x - f.r < b.x + b.w && f.y - f.r < b.y + b.h && f.y + f.r > b.y) {
          b.hp = Math.max(0, b.hp - f.dmg);
          this.sparks.push({
            x: f.x,
            y: b.y + b.h,
            vx: (Math.random() - 0.5) * 80,
            vy: 30 + Math.random() * 60,
            color: b.hp <= 0 ? '#fde047' : '#d97706',
            life: 0.35
          });
          consumed = true;
          break;
        }
      }
      if (consumed) {
        this.flames.splice(i, 1);
        continue;
      }

      // Melt falling snow
      for (let j = this.snows.length - 1; j >= 0; j--) {
        const s = this.snows[j];
        if (Math.hypot(f.x - s.x, f.y - s.y) < f.r + s.r) {
          s.hp -= f.dmg;
          this.sparks.push({
            x: s.x + (Math.random() - 0.5) * 10,
            y: s.y,
            vx: (Math.random() - 0.5) * 60,
            vy: 40 + Math.random() * 40,
            color: '#bae6fd',
            life: 0.3
          });
          this.flames.splice(i, 1);
          if (s.hp <= 0) {
            this.score += Math.round(10 * s.maxHp);
            this.snows.splice(j, 1);
          }
          break;
        }
      }
    }

    // 5. Collect unlocked upgrades when player moves under/near broken barrier
    for (let i = this.barriers.length - 1; i >= 0; i--) {
      const b = this.barriers[i];
      if (b.hp <= 0 && !b.collected) {
        const cx = b.x + b.w * 0.5;
        if (Math.abs(this.px - cx) < 38) {
          b.collected = true;
          this.flameLevel = Math.min(5, this.flameLevel + 1);
          this.score += 100;
          this.upgradeLabel =
            b.upgradeKind === 'plasma'
              ? 'Blue Plasma Torch!'
              : b.upgradeKind === 'spread'
                ? 'Wide Spread Nozzle!'
                : 'High-Pressure Tank!';
          for (let k = 0; k < 12; k++) {
            this.sparks.push({
              x: cx,
              y: b.y + b.h * 0.5,
              vx: (Math.random() - 0.5) * 130,
              vy: (Math.random() - 0.5) * 130,
              color: '#fde047',
              life: 0.5
            });
          }
          this.barriers.splice(i, 1);

          // Spawn 2 more wood upgrade boxes (left & right) right after getting the first!
          if (!this.firstUpgradeCollected) {
            this.firstUpgradeCollected = true;
            this.spawnSideBarrier('left');
            this.spawnSideBarrier('right');
          }
        }
      }
    }

    // 6. Update falling snow -> freeze player if snow reaches player/bottom!
    for (const s of this.snows) {
      s.y += s.vy * dt;
      s.spin += 1.5 * dt;
      const hitPlayer = Math.hypot(s.x - this.px, s.y - this.py) < s.r + 16;
      if (hitPlayer || s.y + s.r >= this.H - 12) {
        this.triggerFreeze();
        break;
      }
    }

    // 7. Sparks
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const sp = this.sparks[i];
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      sp.life -= dt;
      if (sp.life <= 0) this.sparks.splice(i, 1);
    }
  }

  private triggerFreeze(): void {
    this.frozen = true;
    this.userData.incrementStat('flamethrowerTotal');
    if (this.score > this.bestScore) {
      this.bestScore = this.score;
      this.userData.setHighScore('flamethrower', this.score);
    }
  }

  private render(tSec: number): void {
    const ctx = this.ctx;
    if (!ctx) return;

    // 1. Icy vertical column backdrop
    const bg = ctx.createLinearGradient(0, 0, 0, this.H);
    bg.addColorStop(0, '#0c1b2e');
    bg.addColorStop(0.6, '#10243d');
    bg.addColorStop(1, '#1b1424');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, this.W, this.H);

    // Side stone walls
    ctx.fillStyle = '#334155';
    ctx.fillRect(0, 0, this.wallW, this.H);
    ctx.fillRect(this.W - this.wallW, 0, this.wallW, this.H);
    ctx.fillStyle = '#1e293b';
    for (let y = 0; y < this.H; y += 24) {
      ctx.fillRect(0, y, this.wallW, 2);
      ctx.fillRect(this.W - this.wallW, y, this.wallW, 2);
    }

    // 2. Wood barriers & upgrade crates on sides
    for (const b of this.barriers) {
      if (b.collected) continue;
      if (b.hp > 0) {
        // Heavy oak wood barrel with iron hoops
        ctx.fillStyle = '#78350f';
        ctx.beginPath();
        ctx.roundRect(b.x + 2, b.y, b.w - 4, b.h, 12);
        ctx.fill();
        ctx.fillStyle = '#92400e';
        ctx.fillRect(b.x + 8, b.y + 3, b.w - 16, b.h - 6);
        ctx.fillStyle = '#334155';
        ctx.fillRect(b.x + 2, b.y + 10, b.w - 4, 5);
        ctx.fillRect(b.x + 2, b.y + b.h - 15, b.w - 4, 5);
        ctx.strokeStyle = '#451a03';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(b.x + 2, b.y, b.w - 4, b.h, 12);
        ctx.stroke();

        // HP bar
        ctx.fillStyle = '#18181b';
        ctx.fillRect(b.x + 4, b.y - 8, b.w - 8, 4);
        ctx.fillStyle = '#f59e0b';
        ctx.fillRect(b.x + 4, b.y - 8, ((b.w - 8) * b.hp) / b.maxHp, 4);
      } else {
        // Glowing Upgrade Crate ready to pick up!
        const bob = Math.sin(tSec * 5) * 3;
        const cx = b.x + b.w * 0.5;
        const cy = this.py - 6 + bob;
        ctx.fillStyle = '#facc15';
        ctx.fillRect(cx - 12, cy - 12, 24, 24);
        ctx.strokeStyle = '#854d0e';
        ctx.lineWidth = 2;
        ctx.strokeRect(cx - 12, cy - 12, 24, 24);
        ctx.fillStyle = '#dc2626';
        ctx.font = 'bold 12px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('UP', cx, cy + 4);
      }
    }

    // 3. Textured 3D-shaded falling snow chunks with depth & ice facets
    for (const s of this.snows) {
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(s.spin);

      // Subtle icy outer frost halo
      ctx.shadowColor = 'rgba(125, 211, 252, 0.45)';
      ctx.shadowBlur = 10;

      const sGrad = ctx.createRadialGradient(-s.r * 0.32, -s.r * 0.32, s.r * 0.1, 0, 0, s.r);
      sGrad.addColorStop(0, '#ffffff');
      sGrad.addColorStop(0.55, '#bae6fd');
      sGrad.addColorStop(0.88, '#38bdf8');
      sGrad.addColorStop(1, '#0369a1');
      ctx.fillStyle = sGrad;
      ctx.beginPath();
      ctx.arc(0, 0, s.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      // Crystalline ice facets & snow surface craters for depth
      ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.beginPath();
      ctx.arc(-s.r * 0.28, -s.r * 0.28, s.r * 0.32, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(7, 89, 133, 0.28)';
      ctx.beginPath();
      ctx.arc(s.r * 0.28, s.r * 0.22, s.r * 0.22, 0, Math.PI * 2);
      ctx.arc(-s.r * 0.12, s.r * 0.36, s.r * 0.16, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(224, 242, 254, 0.65)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(0, 0, s.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 4. Rising flames
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const f of this.flames) {
      const t = f.life / f.maxLife;
      const alpha = Math.max(0, 1 - t);
      ctx.fillStyle = f.hot
        ? `rgba(56, 189, 248, ${(alpha * 0.85).toFixed(2)})`
        : t < 0.35
          ? `rgba(254, 240, 138, ${(alpha * 0.9).toFixed(2)})`
          : `rgba(249, 115, 22, ${(alpha * 0.8).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 5. Sparks & steam
    for (const sp of this.sparks) {
      ctx.fillStyle = sp.color;
      ctx.fillRect(Math.round(sp.x), Math.round(sp.y), 3, 3);
    }

    // 6. Modern Tactical Operator & Hi-Tech Flamethrower (or Frozen Ice Cube)
    ctx.save();
    ctx.translate(Math.round(this.px), this.py);

    // Dual pressurized fuel tanks on back with glowing level strips
    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.roundRect(-16, -12, 8, 22, 3);
    ctx.roundRect(8, -12, 8, 22, 3);
    ctx.fill();
    ctx.fillStyle = this.flameLevel >= 3 ? '#38bdf8' : '#f97316';
    ctx.fillRect(-13, -7, 2, 12);
    ctx.fillRect(11, -7, 2, 12);

    // Armored tactical suit torso & shoulder pads
    const suitGrad = ctx.createLinearGradient(-12, -16, 12, 10);
    suitGrad.addColorStop(0, '#475569');
    suitGrad.addColorStop(1, '#1e293b');
    ctx.fillStyle = suitGrad;
    ctx.beginPath();
    ctx.roundRect(-11, -16, 22, 26, 5);
    ctx.fill();
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Modern twin-rail flamethrower barrel with heat-vent slits & pilot light
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.roundRect(-5, -38, 10, 22, 2);
    ctx.fill();
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(-3, -36, 2, 16);
    ctx.fillRect(1, -36, 2, 16);
    // Glowing muzzle igniter ring
    ctx.fillStyle = this.keys.fire ? '#fde047' : '#f97316';
    ctx.fillRect(-4, -40, 8, 3);

    // Sleek armored helmet & glowing tactical visor
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(0, -18, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = this.flameLevel >= 3 ? '#22d3ee' : '#fb923c';
    ctx.beginPath();
    ctx.roundRect(-6, -22, 12, 5, 2);
    ctx.fill();

    if (this.frozen) {
      ctx.fillStyle = 'rgba(125, 211, 252, 0.72)';
      ctx.strokeStyle = '#e0f2fe';
      ctx.lineWidth = 3;
      ctx.fillRect(-22, -44, 44, 58);
      ctx.strokeRect(-22, -44, 44, 58);
    }
    ctx.restore();
  }
}
