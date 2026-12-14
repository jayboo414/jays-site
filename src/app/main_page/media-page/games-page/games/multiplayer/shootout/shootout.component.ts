import { CommonModule, isPlatformBrowser } from '@angular/common';
import {
  AfterViewInit,
  Component,
  ElementRef,
  HostListener,
  Inject,
  NgZone,
  OnDestroy,
  OnInit,
  PLATFORM_ID,
  ViewChild,
} from '@angular/core';
import { GameInstructionsComponent } from '../../../../../../misc/game-instructions/game-instructions.component';
import { MuteButtonComponent } from '../../../../../../misc/mute-button/mute-button.component';
import { SoundEffectsService } from '../../../../../../services/sound-effects.service';
import { UserDataService } from '../../../../../../services/user-data.service';

interface Platform {
  x: number;
  y: number;
  w: number;
}

interface Fighter {
  id: 1 | 2;
  name: string;
  x: number;
  y: number; // feet Y
  vx: number;
  vy: number;
  facing: 1 | -1;
  onGround: boolean;
  dropThroughTimer: number;
  lives: number;
  ammo: number;
  reloadTimer: number;
  shootCooldown: number;
  invulnTimer: number;
  walkPhase: number;
}

interface Bullet {
  ownerId: 1 | 2;
  x: number;
  y: number;
  vx: number;
  color: string;
}

interface DustParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  life: number;
}

interface Cactus {
  x: number;
  h: number;
}

interface Mesa {
  x: number;
  w: number;
  h: number;
}

const ARENA_W = 400;
const ARENA_H = 225;
const GROUND_Y = 196;
const GRAVITY = 460;
const MOVE_SPEED = 115;
const JUMP_VEL = -215;
const BULLET_SPEED = 155; // slow-moving projectile
const MAX_AMMO = 6;
const RELOAD_SEC = 1.35;
const SHOOT_COOLDOWN_SEC = 0.22;
const PLAYER_HALF_W = 6;
const PLAYER_H = 18;

@Component({
  selector: 'app-shootout',
  standalone: true,
  imports: [CommonModule, GameInstructionsComponent, MuteButtonComponent],
  templateUrl: './shootout.component.html',
  styleUrl: './shootout.component.scss',
})
export class ShootoutComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('shootoutCanvas', { static: true }) canvasRef!: ElementRef<HTMLCanvasElement>;

  readonly canvasW = ARENA_W;
  readonly canvasH = ARENA_H;
  readonly maxAmmo = MAX_AMMO;

  showInstructions = true;
  winnerText = '';

  p1Lives = 3;
  p2Lives = 3;
  p1Ammo = MAX_AMMO;
  p2Ammo = MAX_AMMO;
  p1Reloading = false;
  p2Reloading = false;
  gamesPlayed = 0;
  cowboyWins = 0;
  cowgirlWins = 0;

  private ctx?: CanvasRenderingContext2D;
  private platforms: Platform[] = [];
  private cacti: Cactus[] = [];
  private mesas: Mesa[] = [];
  private fighters: Fighter[] = [];
  private bullets: Bullet[] = [];
  private particles: DustParticle[] = [];
  private keys = new Set<string>();

  private animFrameId: number | null = null;
  private lastTime = 0;
  private readonly isBrowser: boolean;

  constructor(
    @Inject(PLATFORM_ID) platformId: Object,
    private soundEffects: SoundEffectsService,
    private userData: UserDataService,
    private ngZone: NgZone
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  ngOnInit(): void {
    this.showInstructions = !this.userData.shouldSkipInstructions('shootout');
    this.gamesPlayed = this.userData.getStat('shootoutPlayed');
    this.cowboyWins = this.userData.getStat('shootoutCowboyWins');
    this.cowgirlWins = this.userData.getStat('shootoutCowgirlWins');
    this.newMatch();
  }

  ngAfterViewInit(): void {
    if (!this.isBrowser) return;
    const canvas = this.canvasRef.nativeElement;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    this.ctx = ctx;
    this.ctx.imageSmoothingEnabled = false;
    this.startLoop();
  }

  private startLoop(): void {
    if (!this.isBrowser || !this.ctx) return;
    if (this.animFrameId !== null) {
      cancelAnimationFrame(this.animFrameId);
      this.animFrameId = null;
    }
    this.lastTime = performance.now();
    this.ngZone.runOutsideAngular(() => {
      this.animFrameId = requestAnimationFrame(this.loop);
    });
  }

  ngOnDestroy(): void {
    if (this.animFrameId !== null && this.isBrowser) {
      cancelAnimationFrame(this.animFrameId);
    }
  }

  onInstructionsStart(): void {
    this.showInstructions = false;
  }

  newMatch(): void {
    this.winnerText = '';
    this.bullets = [];
    this.particles = [];
    this.keys.clear();
    if (this.isBrowser) {
      this.lastTime = performance.now();
      (document.activeElement as HTMLElement | null)?.blur?.();
    }

    this.generateRandomMap();

    this.fighters = [
      {
        id: 1,
        name: 'COWBOY',
        x: 56,
        y: GROUND_Y,
        vx: 0,
        vy: 0,
        facing: 1,
        onGround: true,
        dropThroughTimer: 0,
        lives: 3,
        ammo: MAX_AMMO,
        reloadTimer: 0,
        shootCooldown: 0,
        invulnTimer: 0,
        walkPhase: 0,
      },
      {
        id: 2,
        name: 'COWGIRL',
        x: ARENA_W - 56,
        y: GROUND_Y,
        vx: 0,
        vy: 0,
        facing: -1,
        onGround: true,
        dropThroughTimer: 0,
        lives: 3,
        ammo: MAX_AMMO,
        reloadTimer: 0,
        shootCooldown: 0,
        invulnTimer: 0,
        walkPhase: 0,
      },
    ];
    this.syncHud();
    if (this.ctx) {
      this.startLoop();
    }
  }

  private generateRandomMap(): void {
    this.platforms = [];
    const tiers = [156, 122, 86];
    const count = 3 + Math.floor(Math.random() * 4); // 3 to 6 platforms

    for (let i = 0; i < count; i++) {
      const baseY = tiers[i % tiers.length];
      const y = baseY + Math.floor(Math.random() * 18) - 9;
      const w = 52 + Math.floor(Math.random() * 58); // 52..109

      // Try up to 12 times to place without overlapping another platform
      for (let attempt = 0; attempt < 12; attempt++) {
        const x = 22 + Math.floor(Math.random() * (ARENA_W - 44 - w));
        const overlaps = this.platforms.some(
          (p) => Math.abs(p.y - y) < 22 && x < p.x + p.w + 14 && x + w + 14 > p.x
        );
        if (!overlaps) {
          this.platforms.push({ x, y, w });
          break;
        }
      }
    }

    // Randomized background mesas
    this.mesas = [];
    const mesaCount = 2 + Math.floor(Math.random() * 3);
    for (let i = 0; i < mesaCount; i++) {
      this.mesas.push({
        x: Math.floor((i * ARENA_W) / mesaCount + Math.random() * 45),
        w: 55 + Math.floor(Math.random() * 55),
        h: 28 + Math.floor(Math.random() * 36),
      });
    }

    // Randomized background saguaro cacti
    this.cacti = [];
    const cactusCount = 4 + Math.floor(Math.random() * 4);
    for (let i = 0; i < cactusCount; i++) {
      this.cacti.push({
        x: 20 + Math.floor(Math.random() * (ARENA_W - 40)),
        h: 14 + Math.floor(Math.random() * 18),
      });
    }
  }

  // ---------- Keyboard Controls ----------

  @HostListener('window:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent): void {
    if (this.showInstructions || this.winnerText) return;
    const k = event.key.toLowerCase();

    if (['w', 'a', 's', 'd', 'q', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', '/'].includes(k)) {
      event.preventDefault();
    }

    // Jump & Drop-through triggers
    if (k === 'w' && !this.keys.has('w')) {
      this.tryJump(this.fighters[0]);
    }
    if (k === 's') {
      this.fighters[0].dropThroughTimer = 0.22;
    }
    if (k === 'q' && !this.keys.has('q')) {
      this.tryShoot(this.fighters[0]);
    }

    if (k === 'arrowup' && !this.keys.has('arrowup')) {
      this.tryJump(this.fighters[1]);
    }
    if (k === 'arrowdown') {
      this.fighters[1].dropThroughTimer = 0.22;
    }
    if (k === '/' && !this.keys.has('/')) {
      this.tryShoot(this.fighters[1]);
    }

    this.keys.add(k);
  }

  @HostListener('window:keyup', ['$event'])
  onKeyUp(event: KeyboardEvent): void {
    this.keys.delete(event.key.toLowerCase());
  }

  setTouchKey(k: string, pressed: boolean): void {
    if (this.showInstructions || this.winnerText) return;
    if (pressed) {
      if (k === 'w') this.tryJump(this.fighters[0]);
      else if (k === 's') this.fighters[0].dropThroughTimer = 0.22;
      else if (k === 'q') this.tryShoot(this.fighters[0]);
      else if (k === 'arrowup') this.tryJump(this.fighters[1]);
      else if (k === 'arrowdown') this.fighters[1].dropThroughTimer = 0.22;
      else if (k === '/') this.tryShoot(this.fighters[1]);
      this.keys.add(k);
    } else {
      this.keys.delete(k);
    }
  }

  private tryJump(f: Fighter): void {
    if (f.onGround) {
      f.vy = JUMP_VEL;
      f.onGround = false;
      this.spawnDust(f.x, f.y, '#e2b170', 4);
    }
  }

  private tryShoot(f: Fighter): void {
    if (f.reloadTimer > 0 || f.shootCooldown > 0 || f.ammo <= 0) return;

    f.ammo--;
    f.shootCooldown = SHOOT_COOLDOWN_SEC;
    if (f.ammo === 0) {
      f.reloadTimer = RELOAD_SEC;
    }

    this.bullets.push({
      ownerId: f.id,
      x: f.x + f.facing * 9,
      y: f.y - 9,
      vx: f.facing * BULLET_SPEED,
      color: f.id === 1 ? '#fde047' : '#67e8f9',
    });

    this.spawnDust(f.x + f.facing * 10, f.y - 9, '#fef08a', 3);
    this.soundEffects.playFlip();
    this.syncHud();
  }

  // ---------- Main Update Loop ----------

  private loop = (now: number): void => {
    this.animFrameId = requestAnimationFrame(this.loop);

    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
    this.lastTime = now;

    if (!this.showInstructions && !this.winnerText) {
      this.update(dt);
    }

    this.render();
  };

  private update(dt: number): void {
    // 1. Update fighters
    for (const f of this.fighters) {
      if (f.shootCooldown > 0) f.shootCooldown -= dt;
      if (f.invulnTimer > 0) f.invulnTimer -= dt;
      if (f.dropThroughTimer > 0) f.dropThroughTimer -= dt;

      if (f.reloadTimer > 0) {
        f.reloadTimer -= dt;
        if (f.reloadTimer <= 0) {
          f.reloadTimer = 0;
          f.ammo = MAX_AMMO;
          this.soundEffects.playPowerUp();
        }
      }

      const moveLeft = f.id === 1 ? this.keys.has('a') : this.keys.has('arrowleft');
      const moveRight = f.id === 1 ? this.keys.has('d') : this.keys.has('arrowright');

      f.vx = 0;
      if (moveLeft) {
        f.vx = -MOVE_SPEED;
        f.facing = -1;
      } else if (moveRight) {
        f.vx = MOVE_SPEED;
        f.facing = 1;
      }

      if (f.vx !== 0 && f.onGround) {
        f.walkPhase += dt * 14;
      }

      const prevY = f.y;
      f.vy += GRAVITY * dt;
      f.x += f.vx * dt;
      f.y += f.vy * dt;

      // Arena horizontal clamp
      f.x = Math.max(PLAYER_HALF_W + 4, Math.min(ARENA_W - PLAYER_HALF_W - 4, f.x));

      // Ground & one-way platform collision
      f.onGround = false;
      if (f.y >= GROUND_Y) {
        f.y = GROUND_Y;
        f.vy = 0;
        f.onGround = true;
      } else if (f.vy >= 0 && f.dropThroughTimer <= 0) {
        for (const p of this.platforms) {
          if (f.x + PLAYER_HALF_W > p.x && f.x - PLAYER_HALF_W < p.x + p.w) {
            if (prevY <= p.y + 2 && f.y >= p.y) {
              f.y = p.y;
              f.vy = 0;
              f.onGround = true;
              break;
            }
          }
        }
      }
    }

    // 2. Update bullets & hit detection
    for (let i = this.bullets.length - 1; i >= 0; i--) {
      const b = this.bullets[i];
      b.x += b.vx * dt;

      if (b.x < -8 || b.x > ARENA_W + 8) {
        this.bullets.splice(i, 1);
        continue;
      }

      const target = this.fighters.find((f) => f.id !== b.ownerId);
      if (
        target &&
        target.invulnTimer <= 0 &&
        Math.abs(b.x - target.x) <= PLAYER_HALF_W + 2 &&
        b.y >= target.y - PLAYER_H &&
        b.y <= target.y
      ) {
        target.lives = Math.max(0, target.lives - 1);
        target.invulnTimer = 0.8;
        this.bullets.splice(i, 1);
        this.spawnDust(target.x, target.y - 9, '#ef4444', 8);
        this.soundEffects.playDeath();

        if (target.lives <= 0) {
          const winner = this.fighters.find((f) => f.id === b.ownerId)!;
          this.ngZone.run(() => {
            this.gamesPlayed = this.userData.incrementStat('shootoutPlayed');
            if (winner.id === 1) {
              this.cowboyWins = this.userData.incrementStat('shootoutCowboyWins');
            } else {
              this.cowgirlWins = this.userData.incrementStat('shootoutCowgirlWins');
            }
            this.winnerText = `${winner.name} WINS!`;
          });
          this.soundEffects.playWin();
          break;
        }
      }
    }

    // 3. Dust particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.life -= dt;
      if (pt.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 120 * dt;
    }

    this.syncHud();
  }

  private syncHud(): void {
    const p1 = this.fighters[0];
    const p2 = this.fighters[1];
    if (!p1 || !p2) return;
    const p1Rel = p1.reloadTimer > 0;
    const p2Rel = p2.reloadTimer > 0;
    if (
      this.p1Lives === p1.lives &&
      this.p2Lives === p2.lives &&
      this.p1Ammo === p1.ammo &&
      this.p2Ammo === p2.ammo &&
      this.p1Reloading === p1Rel &&
      this.p2Reloading === p2Rel
    ) {
      return;
    }
    this.ngZone.run(() => {
      this.p1Lives = p1.lives;
      this.p2Lives = p2.lives;
      this.p1Ammo = p1.ammo;
      this.p2Ammo = p2.ammo;
      this.p1Reloading = p1Rel;
      this.p2Reloading = p2Rel;
    });
  }

  private spawnDust(x: number, y: number, color: string, count: number): void {
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 65,
        vy: -20 - Math.random() * 45,
        color,
        life: 0.35 + Math.random() * 0.2,
      });
    }
  }

  // ---------- Western Pixel-Art Rendering ----------

  private render(): void {
    const ctx = this.ctx;
    if (!ctx) return;

    // 1. Sunset Western Sky Bands
    const sky = ['#4a2545', '#7b334f', '#b34b48', '#d97843', '#f2aa52', '#fbd37a'];
    const bandH = Math.ceil(GROUND_Y / sky.length);
    for (let i = 0; i < sky.length; i++) {
      ctx.fillStyle = sky[i];
      ctx.fillRect(0, i * bandH, ARENA_W, bandH + 1);
    }

    // Setting desert sun
    ctx.fillStyle = '#fff3b0';
    ctx.beginPath();
    ctx.arc(ARENA_W / 2, GROUND_Y - 46, 26, 0, Math.PI * 2);
    ctx.fill();

    // Distant red-rock mesas
    for (let i = 0; i < this.mesas.length; i++) {
      const m = this.mesas[i];
      ctx.fillStyle = i % 2 === 0 ? '#7c3f34' : '#99503d';
      ctx.fillRect(m.x, GROUND_Y - m.h, m.w, m.h);
      ctx.fillRect(m.x + 12, GROUND_Y - m.h - 10, Math.max(20, m.w - 24), 10);
    }

    // Background saguaro cacti
    for (const c of this.cacti) {
      ctx.fillStyle = '#386641';
      ctx.fillRect(c.x - 1, GROUND_Y - c.h, 3, c.h);
      ctx.fillRect(c.x - 5, GROUND_Y - Math.floor(c.h * 0.65), 4, 2);
      ctx.fillRect(c.x - 5, GROUND_Y - Math.floor(c.h * 0.85), 2, Math.floor(c.h * 0.22));
      ctx.fillRect(c.x + 2, GROUND_Y - Math.floor(c.h * 0.52), 4, 2);
      ctx.fillRect(c.x + 4, GROUND_Y - Math.floor(c.h * 0.78), 2, Math.floor(c.h * 0.28));
    }

    // 2. Flat sandy desert ground
    ctx.fillStyle = '#d99b52';
    ctx.fillRect(0, GROUND_Y, ARENA_W, ARENA_H - GROUND_Y);
    ctx.fillStyle = '#e6b26a';
    ctx.fillRect(0, GROUND_Y, ARENA_W, 3);
    ctx.fillStyle = '#b87838';
    ctx.fillRect(0, GROUND_Y + 12, ARENA_W, ARENA_H - GROUND_Y - 12);

    // 3. One-way wooden saloon platforms
    for (const p of this.platforms) {
      ctx.fillStyle = '#6b3e26';
      ctx.fillRect(p.x, p.y, p.w, 6);
      ctx.fillStyle = '#9c5a34';
      ctx.fillRect(p.x, p.y, p.w, 2);
      // Plank ticks
      ctx.fillStyle = '#4a2917';
      for (let px = p.x + 10; px < p.x + p.w - 4; px += 14) {
        ctx.fillRect(px, p.y, 1, 6);
      }
    }

    // 4. Cowboy & Cowgirl
    for (const f of this.fighters) {
      this.drawFighter(ctx, f);
    }

    // 5. Slow-moving pixel projectiles
    for (const b of this.bullets) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(Math.round(b.x) - 2, Math.round(b.y) - 1, 5, 3);
      ctx.fillStyle = b.color;
      ctx.fillRect(Math.round(b.x) - 1, Math.round(b.y) - 1, 3, 2);
    }

    // 6. Dust & hit particles
    for (const pt of this.particles) {
      ctx.fillStyle = pt.color;
      ctx.fillRect(Math.round(pt.x), Math.round(pt.y), 2, 2);
    }
  }

  private drawFighter(ctx: CanvasRenderingContext2D, f: Fighter): void {
    if (f.invulnTimer > 0 && Math.floor(f.invulnTimer * 16) % 2 === 0) {
      return; // hit blink
    }

    const x = Math.round(f.x);
    const y = Math.round(f.y);
    const step = f.vx !== 0 && f.onGround ? Math.round(Math.sin(f.walkPhase) * 1.5) : 0;

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(f.facing, 1);

    if (f.id === 1) {
      // COWBOY
      // Boots & legs
      ctx.fillStyle = '#3b2416';
      ctx.fillRect(-3 - step, -4, 2, 4);
      ctx.fillRect(1 + step, -4, 2, 4);
      // Denim pants
      ctx.fillStyle = '#2b4c7e';
      ctx.fillRect(-3, -8, 6, 4);
      // Brown leather vest & shirt
      ctx.fillStyle = '#8c4a27';
      ctx.fillRect(-4, -13, 8, 5);
      // Red bandana
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(-2, -13, 5, 2);
      // Face
      ctx.fillStyle = '#f3c6a5';
      ctx.fillRect(-2, -16, 5, 3);
      ctx.fillStyle = '#111827';
      ctx.fillRect(1, -15, 1, 1);
      // Cowboy Stetson hat
      ctx.fillStyle = '#5c3317';
      ctx.fillRect(-6, -17, 12, 2);
      ctx.fillRect(-3, -20, 7, 3);
      // Revolver
      ctx.fillStyle = '#374151';
      ctx.fillRect(4, -10, 5, 2);
      ctx.fillStyle = '#9ca3af';
      ctx.fillRect(6, -11, 4, 1);
    } else {
      // COWGIRL
      // Boots & legs
      ctx.fillStyle = '#5c3317';
      ctx.fillRect(-3 - step, -4, 2, 4);
      ctx.fillRect(1 + step, -4, 2, 4);
      // Skirt / jeans
      ctx.fillStyle = '#0f766e';
      ctx.fillRect(-4, -8, 8, 4);
      // Turquoise vest
      ctx.fillStyle = '#14b8a6';
      ctx.fillRect(-4, -13, 8, 5);
      // Braided hair
      ctx.fillStyle = '#7c2d12';
      ctx.fillRect(-4, -15, 2, 6);
      // Face
      ctx.fillStyle = '#f6cfb0';
      ctx.fillRect(-2, -16, 5, 3);
      ctx.fillStyle = '#111827';
      ctx.fillRect(1, -15, 1, 1);
      // Cowgirl hat with ribbon
      ctx.fillStyle = '#d9b382';
      ctx.fillRect(-6, -17, 12, 2);
      ctx.fillRect(-3, -20, 7, 3);
      ctx.fillStyle = '#ec4899';
      ctx.fillRect(-3, -18, 7, 1);
      // Revolver
      ctx.fillStyle = '#374151';
      ctx.fillRect(4, -10, 5, 2);
      ctx.fillStyle = '#e5e7eb';
      ctx.fillRect(6, -11, 4, 1);
    }

    ctx.restore();

    // Reload progress bar over character when reloading
    if (f.reloadTimer > 0) {
      const pct = 1 - f.reloadTimer / RELOAD_SEC;
      ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
      ctx.fillRect(x - 10, y - 25, 20, 3);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(x - 10, y - 25, Math.round(20 * pct), 3);
    }
  }
}
