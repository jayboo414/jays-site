import { AfterViewInit, Component, ElementRef, HostListener, OnDestroy, ViewChild } from '@angular/core';
import { UserDataService } from '../../../../../../services/user-data.service';
import { AchievementsService } from '../../../../../../services/achievements.service';
import { SoundEffectsService } from '../../../../../../services/sound-effects.service';
import { MuteButtonComponent } from '../../../../../../misc/mute-button/mute-button.component';
import { GameInstructionsComponent } from '../../../../../../misc/game-instructions/game-instructions.component';

type WeaponId = 'knife' | 'bow' | 'pistol' | 'smg';

interface WeaponDef {
  id: WeaponId;
  name: string;
  unlockRound: number;
  maxAmmo: number;
  cooldown: number;
  reloadTime: number;
  damage: number;
  speed: number;
}

interface Zombie {
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  speed: number;
  radius: number;
  fast: boolean;
  fireTick: number;
  steerDir: 1 | -1;
}

interface Projectile {
  x: number;
  y: number;
  vx: number;
  vy: number;
  damage: number;
  color: string;
  radius: number;
  pierce: boolean;
  hitSet: Set<Zombie>;
}

interface SlashFx {
  x: number;
  y: number;
  angle: number;
  life: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
}

interface FirePit {
  x: number;
  y: number;
  r: number;
}

interface CarObstacle {
  x: number;
  y: number;
  w: number;
  h: number;
  color: string;
}

interface RubbleObstacle {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface PowerUp {
  x: number;
  y: number;
  kind: 'shield' | 'speed';
  r: number;
}

const WEAPONS: WeaponDef[] = [
  { id: 'knife', name: 'Knife', unlockRound: 1, maxAmmo: 0, cooldown: 0.28, reloadTime: 0, damage: 34, speed: 0 },
  { id: 'bow', name: 'Bow', unlockRound: 2, maxAmmo: 3, cooldown: 0.42, reloadTime: 1.0, damage: 55, speed: 520 },
  { id: 'pistol', name: 'Pistol', unlockRound: 3, maxAmmo: 6, cooldown: 0.24, reloadTime: 1.15, damage: 32, speed: 680 },
  { id: 'smg', name: 'SMG', unlockRound: 4, maxAmmo: 15, cooldown: 0.085, reloadTime: 1.35, damage: 18, speed: 720 },
];

@Component({
  selector: 'app-infection',
  standalone: true,
  imports: [GameInstructionsComponent, MuteButtonComponent],
  templateUrl: './infection.component.html',
  styleUrl: './infection.component.scss'
})
export class InfectionComponent implements AfterViewInit, OnDestroy {
  @ViewChild('gameCanvas', { static: true }) canvasRef!: ElementRef<HTMLCanvasElement>;

  readonly width = 960;
  readonly height = 560;
  readonly maxHp = 100;
  readonly weapons = WEAPONS;

  showInstructions = true;
  gameState: 'playing' | 'won' | 'lost' = 'playing';
  infiniteMode = false;
  playerHp = 100;
  round = 1;
  kills = 0;
  totalGames = 0;
  currentWeapon: WeaponId = 'knife';
  ammo = 0;
  maxAmmo = 0;
  reloading = false;
  remainingZombies = 0;
  shieldTimer = 0;
  speedTimer = 0;

  private ctx!: CanvasRenderingContext2D;
  private animId = 0;
  private lastTime = 0;

  // Player state
  private px = 240;
  private py = 280;
  private aimAngle = 0;
  private mouseX = 480;
  private mouseY = 280;
  private mouseDown = false;
  private fireCooldown = 0;

  // Mobile virtual joystick state
  joyX = 0;
  joyY = 0;
  joyKnobX = 0;
  joyKnobY = 0;
  private joyTouchId: number | null = null;
  private aimTouchId: number | null = null;
  private reloadTimer = 0;
  private playerFireTick = 0;
  private hurtCooldown = 0;
  private keys = new Set<string>();
  private weaponAmmo: Record<WeaponId, number> = { knife: 0, bow: 3, pistol: 6, smg: 15 };

  // Fire Pits, Cars, Rubble & Power-ups
  private firePits: FirePit[] = [];
  private cars: CarObstacle[] = [];
  private rubble: RubbleObstacle[] = [];
  private powerUps: PowerUp[] = [];
  private powerUpSpawnTimer = 16;

  // Wave & Entities
  private zombies: Zombie[] = [];
  private projectiles: Projectile[] = [];
  private slashes: SlashFx[] = [];
  private particles: Particle[] = [];
  private spawnRemaining = 0;
  private spawnTimer = 0;
  private tick = 0;

  constructor(
    private userData: UserDataService,
    private sfx: SoundEffectsService,
    private achievements: AchievementsService
  ) {
    this.showInstructions = !this.userData.shouldSkipInstructions('infection');
    this.totalGames = this.userData.getStat('infectionPlayed');
  }

  ngAfterViewInit(): void {
    if (typeof window === 'undefined') return;
    const ctx = this.canvasRef.nativeElement.getContext('2d');
    if (!ctx) return;
    this.ctx = ctx;
    this.resetGame();
    this.lastTime = performance.now();
    this.animId = requestAnimationFrame(this.loop);
  }

  ngOnDestroy(): void {
    if (typeof window === 'undefined') return;
    cancelAnimationFrame(this.animId);
  }

  @HostListener('window:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent): void {
    if (this.showInstructions || this.gameState !== 'playing') return;
    const k = event.key.toLowerCase();
    if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
      event.preventDefault();
    }
    this.keys.add(k);

    if (k === '1') this.selectWeapon('knife');
    else if (k === '2') this.selectWeapon('bow');
    else if (k === '3') this.selectWeapon('pistol');
    else if (k === '4') this.selectWeapon('smg');
    else if (k === 'r') this.startReload();
  }

  @HostListener('window:keyup', ['$event'])
  onKeyUp(event: KeyboardEvent): void {
    this.keys.delete(event.key.toLowerCase());
  }

  onMouseMove(event: MouseEvent): void {
    const rect = this.canvasRef.nativeElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    this.mouseX = ((event.clientX - rect.left) / rect.width) * this.width;
    this.mouseY = ((event.clientY - rect.top) / rect.height) * this.height;
  }

  onMouseDown(event: MouseEvent): void {
    if (this.showInstructions || this.gameState !== 'playing') return;
    if (event.button === 0) {
      this.mouseDown = true;
      this.tryAttack();
    } else if (event.button === 2) {
      event.preventDefault();
      this.startReload();
    }
  }

  onMouseUp(event: MouseEvent): void {
    if (event.button === 0) {
      this.mouseDown = false;
    }
  }

  onJoystickTouchStart(event: TouchEvent): void {
    event.preventDefault();
    event.stopPropagation();
    if (this.showInstructions || this.gameState !== 'playing') return;
    const touch = event.changedTouches[0];
    if (!touch) return;
    this.joyTouchId = touch.identifier;
    this.updateJoystickFromTouch(touch, event.currentTarget as HTMLElement);
  }

  onJoystickTouchMove(event: TouchEvent): void {
    event.preventDefault();
    event.stopPropagation();
    if (this.joyTouchId === null) return;
    for (let i = 0; i < event.changedTouches.length; i++) {
      const t = event.changedTouches[i];
      if (t.identifier === this.joyTouchId) {
        this.updateJoystickFromTouch(t, event.currentTarget as HTMLElement);
        break;
      }
    }
  }

  onJoystickTouchEnd(event: TouchEvent): void {
    event.preventDefault();
    event.stopPropagation();
    for (let i = 0; i < event.changedTouches.length; i++) {
      if (event.changedTouches[i].identifier === this.joyTouchId) {
        this.joyTouchId = null;
        this.joyX = 0;
        this.joyY = 0;
        this.joyKnobX = 0;
        this.joyKnobY = 0;
        break;
      }
    }
  }

  private updateJoystickFromTouch(touch: Touch, el: HTMLElement): void {
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxR = rect.width * 0.36;
    const dx = touch.clientX - cx;
    const dy = touch.clientY - cy;
    const dist = Math.hypot(dx, dy);
    const clamped = Math.min(dist, maxR);
    const angle = Math.atan2(dy, dx);
    this.joyKnobX = Math.cos(angle) * clamped;
    this.joyKnobY = Math.sin(angle) * clamped;
    if (dist > 6) {
      this.joyX = (Math.cos(angle) * clamped) / maxR;
      this.joyY = (Math.sin(angle) * clamped) / maxR;
    } else {
      this.joyX = 0;
      this.joyY = 0;
    }
  }

  onCanvasTouchStart(event: TouchEvent): void {
    event.preventDefault();
    if (this.showInstructions || this.gameState !== 'playing') return;
    const touch = event.changedTouches[0];
    if (!touch) return;
    this.aimTouchId = touch.identifier;
    this.updateAimFromClient(touch.clientX, touch.clientY);
    this.mouseDown = true;
    this.tryAttack();
  }

  onCanvasTouchMove(event: TouchEvent): void {
    event.preventDefault();
    if (this.aimTouchId === null) return;
    for (let i = 0; i < event.changedTouches.length; i++) {
      const t = event.changedTouches[i];
      if (t.identifier === this.aimTouchId) {
        this.updateAimFromClient(t.clientX, t.clientY);
        break;
      }
    }
  }

  onCanvasTouchEnd(event: TouchEvent): void {
    event.preventDefault();
    for (let i = 0; i < event.changedTouches.length; i++) {
      if (event.changedTouches[i].identifier === this.aimTouchId) {
        this.aimTouchId = null;
        this.mouseDown = false;
        break;
      }
    }
  }

  private updateAimFromClient(clientX: number, clientY: number): void {
    const rect = this.canvasRef.nativeElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    this.mouseX = ((clientX - rect.left) / rect.width) * this.width;
    this.mouseY = ((clientY - rect.top) / rect.height) * this.height;
    this.aimAngle = Math.atan2(this.mouseY - this.py, this.mouseX - this.px);
  }

  selectWeapon(id: WeaponId): void {
    const def = WEAPONS.find((w) => w.id === id);
    if (!def || this.round < def.unlockRound) return;
    this.currentWeapon = id;
    this.reloading = false;
    this.reloadTimer = 0;
    this.ammo = this.weaponAmmo[id];
    this.maxAmmo = def.maxAmmo;
  }

  toggleInfiniteMode(): void {
    this.infiniteMode = !this.infiniteMode;
    this.resetGame();
  }

  resetGame(): void {
    this.gameState = 'playing';
    this.playerHp = this.maxHp;
    this.round = 1;
    this.kills = 0;
    this.px = 240;
    this.py = 280;
    this.shieldTimer = 0;
    this.speedTimer = 0;
    this.powerUpSpawnTimer = 16;
    this.zombies = [];
    this.projectiles = [];
    this.slashes = [];
    this.particles = [];
    this.powerUps = [];
    this.weaponAmmo = { knife: 0, bow: 3, pistol: 6, smg: 15 };
    this.generateObstacles();
    this.selectWeapon('knife');
    this.startRound(1);
  }

  private generateObstacles(): void {
    // Central fire pit + 2 additional random fire pits
    this.firePits = [{ x: 480, y: 280, r: 44 }];
    for (let i = 0; i < 2; i++) {
      for (let attempt = 0; attempt < 20; attempt++) {
        const fx = 140 + Math.random() * (this.width - 280);
        const fy = 110 + Math.random() * (this.height - 220);
        const nearPlayer = Math.hypot(fx - 240, fy - 280) < 110;
        const nearPit = this.firePits.some((p) => Math.hypot(fx - p.x, fy - p.y) < 150);
        if (!nearPlayer && !nearPit) {
          this.firePits.push({ x: fx, y: fy, r: 36 });
          break;
        }
      }
    }

    // Random cars on the street that block player, zombies, and bullets
    const carColors = ['#dc2626', '#2563eb', '#eab308', '#64748b', '#10b981', '#f97316', '#8b5cf6'];
    this.cars = [];
    const carCount = 12;
    for (let i = 0; i < carCount; i++) {
      const horiz = Math.random() < 0.5;
      const w = horiz ? 66 : 36;
      const h = horiz ? 36 : 66;
      for (let attempt = 0; attempt < 35; attempt++) {
        const cx = 65 + Math.random() * (this.width - 130 - w);
        const cy = 50 + Math.random() * (this.height - 100 - h);
        const nearPlayer = Math.hypot(cx + w * 0.5 - 240, cy + h * 0.5 - 280) < 85;
        const nearPit = this.firePits.some(
          (p) => Math.hypot(cx + w * 0.5 - p.x, cy + h * 0.5 - p.y) < p.r + 52
        );
        const minGap = 36;
        const nearCar = this.cars.some(
          (c) => cx < c.x + c.w + minGap && cx + w + minGap > c.x && cy < c.y + c.h + minGap && cy + h + minGap > c.y
        );
        if (!nearPlayer && !nearPit && !nearCar) {
          this.cars.push({ x: cx, y: cy, w, h, color: carColors[i % carColors.length] });
          break;
        }
      }
    }

    // Random rubble piles at the same rate as cars (always >= 36px apart so zombies fit through)
    this.rubble = [];
    const rubbleCount = 12;
    for (let i = 0; i < rubbleCount; i++) {
      const rw = 32 + Math.floor(Math.random() * 14);
      const rh = 28 + Math.floor(Math.random() * 14);
      for (let attempt = 0; attempt < 45; attempt++) {
        const rx = 65 + Math.random() * (this.width - 130 - rw);
        const ry = 50 + Math.random() * (this.height - 100 - rh);
        const nearPlayer = Math.hypot(rx + rw * 0.5 - 240, ry + rh * 0.5 - 280) < 80;
        const nearPit = this.firePits.some(
          (p) => Math.hypot(rx + rw * 0.5 - p.x, ry + rh * 0.5 - p.y) < p.r + 48
        );
        const minGap = 36;
        const nearCar = this.cars.some(
          (c) => rx < c.x + c.w + minGap && rx + rw + minGap > c.x && ry < c.y + c.h + minGap && ry + rh + minGap > c.y
        );
        const nearRubble = this.rubble.some(
          (rb) => rx < rb.x + rb.w + minGap && rx + rw + minGap > rb.x && ry < rb.y + rb.h + minGap && ry + rh + minGap > rb.y
        );
        if (!nearPlayer && !nearPit && !nearCar && !nearRubble) {
          this.rubble.push({ x: rx, y: ry, w: rw, h: rh });
          break;
        }
      }
    }
  }

  private resolveCarCollision(x: number, y: number, r: number): { x: number; y: number; hit: boolean } {
    let nx = x;
    let ny = y;
    let hit = false;
    const solids: { x: number; y: number; w: number; h: number }[] = [...this.cars, ...this.rubble];
    for (const box of solids) {
      const closestX = Math.max(box.x, Math.min(nx, box.x + box.w));
      const closestY = Math.max(box.y, Math.min(ny, box.y + box.h));
      const dx = nx - closestX;
      const dy = ny - closestY;
      const dist = Math.hypot(dx, dy);
      if (dist < r) {
        hit = true;
        if (dist > 0.001) {
          const push = r - dist;
          nx += (dx / dist) * push;
          ny += (dy / dist) * push;
        } else {
          ny -= r;
        }
      }
    }
    return { x: nx, y: ny, hit };
  }

  private startRound(r: number): void {
    this.round = r;
    // Auto-equip newly unlocked weapon at start of round
    const unlocked = WEAPONS.find((w) => w.unlockRound === r);
    if (unlocked) {
      this.selectWeapon(unlocked.id);
    }
    this.spawnRemaining = 7 + r * 5;
    this.spawnTimer = 0.4;
    this.remainingZombies = this.spawnRemaining + this.zombies.length;
  }

  startReload(): void {
    const def = WEAPONS.find((w) => w.id === this.currentWeapon)!;
    if (def.maxAmmo === 0 || this.reloading || this.weaponAmmo[def.id] >= def.maxAmmo) return;
    this.reloading = true;
    this.reloadTimer = def.reloadTime;
    this.sfx.playClick();
  }

  private tryAttack(): void {
    if (this.reloading || this.fireCooldown > 0) return;
    const def = WEAPONS.find((w) => w.id === this.currentWeapon)!;

    if (def.id === 'knife') {
      this.fireCooldown = def.cooldown;
      this.slashes.push({ x: this.px, y: this.py, angle: this.aimAngle, life: 0.16 });
      this.sfx.playWoosh();
      for (const z of this.zombies) {
        const dx = z.x - this.px;
        const dy = z.y - this.py;
        const dist = Math.hypot(dx, dy);
        if (dist <= 45) {
          const diff = Math.abs(Math.atan2(Math.sin(Math.atan2(dy, dx) - this.aimAngle), Math.cos(Math.atan2(dy, dx) - this.aimAngle)));
          if (diff <= 0.95) {
            z.hp -= def.damage;
            this.spawnParticles(z.x, z.y, '#ef4444', 5);
          }
        }
      }
      return;
    }

    if (this.weaponAmmo[def.id] <= 0) {
      this.startReload();
      return;
    }

    this.weaponAmmo[def.id]--;
    this.ammo = this.weaponAmmo[def.id];
    this.fireCooldown = def.cooldown;
    this.sfx.playFlip();

    const spread = def.id === 'smg' ? (Math.random() - 0.5) * 0.12 : 0;
    const ang = this.aimAngle + spread;
    this.projectiles.push({
      x: this.px + Math.cos(ang) * 16,
      y: this.py + Math.sin(ang) * 16,
      vx: Math.cos(ang) * def.speed,
      vy: Math.sin(ang) * def.speed,
      damage: def.damage,
      color: def.id === 'bow' ? '#a3e635' : def.id === 'pistol' ? '#facc15' : '#38bdf8',
      radius: def.id === 'bow' ? 4 : 3.5,
      pierce: def.id === 'bow',
      hitSet: new Set()
    });
  }

  private spawnZombie(): void {
    const side = Math.floor(Math.random() * 4);
    let x = this.width * 0.5;
    let y = 0;
    if (side === 0) { x = 320 + Math.random() * 320; y = -16; }
    else if (side === 1) { x = 320 + Math.random() * 320; y = this.height + 16; }
    else if (side === 2) { x = -16; y = 160 + Math.random() * 240; }
    else { x = this.width + 16; y = 160 + Math.random() * 240; }

    const fastChance = this.round === 1 ? 0 : this.round === 2 ? 0.3 : this.round === 3 ? 0.5 : 0.72;
    const fast = Math.random() < fastChance;
    const baseSpeed = 52 + (this.round - 1) * 16;
    const speed = fast ? baseSpeed * 1.48 : baseSpeed;
    const hp = Math.round((45 + (this.round - 1) * 20) * (fast ? 0.85 : 1.15));

    this.zombies.push({
      x,
      y,
      hp,
      maxHp: hp,
      speed,
      radius: fast ? 11 : 13,
      fast,
      fireTick: 0,
      steerDir: Math.random() < 0.5 ? 1 : -1
    });
  }

  private spawnParticles(x: number, y: number, color: string, count: number): void {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 25 + Math.random() * 75;
      this.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 0,
        maxLife: 0.3 + Math.random() * 0.25,
        color
      });
    }
  }

  private update(dt: number): void {
    this.tick++;
    if (this.fireCooldown > 0) this.fireCooldown -= dt;
    if (this.hurtCooldown > 0) this.hurtCooldown -= dt;

    if (this.reloading) {
      this.reloadTimer -= dt;
      if (this.reloadTimer <= 0) {
        this.reloading = false;
        const def = WEAPONS.find((w) => w.id === this.currentWeapon)!;
        this.weaponAmmo[def.id] = def.maxAmmo;
        this.ammo = def.maxAmmo;
        this.sfx.playPowerUp();
      }
    }

    // Hold-to-fire for SMG
    if (this.mouseDown && this.currentWeapon === 'smg') {
      this.tryAttack();
    }

    // Player movement (WASD or Arrow keys) + Speed Boost + Car collision
    if (this.shieldTimer > 0) this.shieldTimer = Math.max(0, this.shieldTimer - dt);
    if (this.speedTimer > 0) this.speedTimer = Math.max(0, this.speedTimer - dt);

    let mx = this.joyX;
    let my = this.joyY;
    if (this.keys.has('w') || this.keys.has('arrowup')) my -= 1;
    if (this.keys.has('s') || this.keys.has('arrowdown')) my += 1;
    if (this.keys.has('a') || this.keys.has('arrowleft')) mx -= 1;
    if (this.keys.has('d') || this.keys.has('arrowright')) mx += 1;
    if (mx !== 0 || my !== 0) {
      const len = Math.max(1, Math.hypot(mx, my));
      const pSpeed = this.speedTimer > 0 ? 285 : 185;
      const nextX = Math.max(24, Math.min(this.width - 24, this.px + (mx / len) * pSpeed * dt));
      const nextY = Math.max(24, Math.min(this.height - 24, this.py + (my / len) * pSpeed * dt));
      const resolved = this.resolveCarCollision(nextX, nextY, 13);
      this.px = resolved.x;
      this.py = resolved.y;
    }
    this.aimAngle = Math.atan2(this.mouseY - this.py, this.mouseX - this.px);

    // Power-up spawning & pickup (infrequent)
    this.powerUpSpawnTimer -= dt;
    if (this.powerUpSpawnTimer <= 0 && this.powerUps.length < 1) {
      this.powerUpSpawnTimer = 22;
      this.powerUps.push({
        x: 130 + Math.random() * (this.width - 260),
        y: 100 + Math.random() * (this.height - 200),
        kind: Math.random() < 0.5 ? 'shield' : 'speed',
        r: 13
      });
    }
    for (let i = this.powerUps.length - 1; i >= 0; i--) {
      const pu = this.powerUps[i];
      if (Math.hypot(this.px - pu.x, this.py - pu.y) <= pu.r + 14) {
        if (pu.kind === 'shield') {
          this.shieldTimer = 7.0;
          this.spawnParticles(pu.x, pu.y, '#38bdf8', 10);
        } else {
          this.speedTimer = 7.0;
          this.spawnParticles(pu.x, pu.y, '#facc15', 10);
        }
        this.sfx.playPowerUp();
        this.powerUps.splice(i, 1);
      }
    }

    // Fire pits DOT on player (blocked by Shield)
    const inFire = this.firePits.some((fp) => Math.hypot(this.px - fp.x, this.py - fp.y) < fp.r);
    if (inFire && this.shieldTimer <= 0) {
      this.playerFireTick += dt;
      if (this.playerFireTick >= 0.35) {
        this.playerFireTick = 0;
        this.playerHp = Math.max(0, this.playerHp - 6);
        this.spawnParticles(this.px, this.py, '#f97316', 4);
        if (this.playerHp <= 0) {
          this.endGame('lost');
          return;
        }
      }
    } else {
      this.playerFireTick = 0;
    }

    // Spawn zombies
    if (this.spawnRemaining > 0) {
      this.spawnTimer -= dt;
      if (this.spawnTimer <= 0) {
        this.spawnZombie();
        this.spawnRemaining--;
        this.spawnTimer = Math.max(0.32, 1.05 - this.round * 0.16);
      }
    }

    // Update projectiles
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.x < -20 || p.x > this.width + 20 || p.y < -20 || p.y > this.height + 20) {
        this.projectiles.splice(i, 1);
        continue;
      }
      const hitCar = this.cars.some(
        (c) => p.x >= c.x && p.x <= c.x + c.w && p.y >= c.y && p.y <= c.y + c.h
      ) || this.rubble.some(
        (rb) => p.x >= rb.x && p.x <= rb.x + rb.w && p.y >= rb.y && p.y <= rb.y + rb.h
      );
      if (hitCar) {
        this.spawnParticles(p.x, p.y, '#cbd5e1', 3);
        this.projectiles.splice(i, 1);
        continue;
      }
      let removed = false;
      for (const z of this.zombies) {
        if (p.hitSet.has(z)) continue;
        if (Math.hypot(p.x - z.x, p.y - z.y) <= z.radius + p.radius) {
          z.hp -= p.damage;
          p.hitSet.add(z);
          this.spawnParticles(z.x, z.y, '#4ade80', 4);
          if (!p.pierce) {
            this.projectiles.splice(i, 1);
            removed = true;
            break;
          }
        }
      }
      if (removed) continue;
    }

    // Update zombies & fire pit DOT
    for (let i = this.zombies.length - 1; i >= 0; i--) {
      const z = this.zombies[i];
      if (z.hp <= 0) {
        this.kills++;
        this.zombies.splice(i, 1);
        continue;
      }

      const ang = Math.atan2(this.py - z.y, this.px - z.x);
      let nextZx = z.x + Math.cos(ang) * z.speed * dt;
      let nextZy = z.y + Math.sin(ang) * z.speed * dt;
      let resolvedZ = this.resolveCarCollision(nextZx, nextZy, z.radius);
      if (resolvedZ.hit) {
        // Steer tangentially around blocking cars/rubble so zombies never stall
        const tangent = ang + z.steerDir * (Math.PI * 0.48);
        nextZx = resolvedZ.x + Math.cos(tangent) * z.speed * dt;
        nextZy = resolvedZ.y + Math.sin(tangent) * z.speed * dt;
        resolvedZ = this.resolveCarCollision(nextZx, nextZy, z.radius);
      }
      z.x = resolvedZ.x;
      z.y = resolvedZ.y;

      if (this.firePits.some((fp) => Math.hypot(z.x - fp.x, z.y - fp.y) < fp.r)) {
        z.fireTick += dt;
        if (z.fireTick >= 0.35) {
          z.fireTick = 0;
          z.hp -= 10;
          this.spawnParticles(z.x, z.y, '#f97316', 3);
        }
      }

      if (this.hurtCooldown <= 0 && Math.hypot(z.x - this.px, z.y - this.py) < z.radius + 12) {
        this.hurtCooldown = 0.55;
        if (this.shieldTimer <= 0) {
          this.playerHp = Math.max(0, this.playerHp - 10);
          this.sfx.playDeath();
          this.spawnParticles(this.px, this.py, '#ef4444', 7);
          if (this.playerHp <= 0) {
            this.endGame('lost');
            return;
          }
        }
      }
    }

    // Round progression
    this.remainingZombies = this.spawnRemaining + this.zombies.length;
    if (this.spawnRemaining === 0 && this.zombies.length === 0) {
      if (!this.infiniteMode && this.round >= 4) {
        this.endGame('won');
        return;
      }
      this.sfx.playPowerUp();
      this.startRound(this.round + 1);
    }

    for (let i = this.slashes.length - 1; i >= 0; i--) {
      this.slashes[i].life -= dt;
      if (this.slashes[i].life <= 0) this.slashes.splice(i, 1);
    }
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life += dt;
      if (p.life >= p.maxLife) this.particles.splice(i, 1);
    }
  }

  private endGame(outcome: 'won' | 'lost'): void {
    this.gameState = outcome;
    this.mouseDown = false;
    this.totalGames = this.userData.incrementStat('infectionPlayed');
    if (outcome === 'won') {
      this.sfx.playWin();
      this.achievements.trackEvent('survivor');
    } else this.sfx.playGameOver();
  }

  private draw(): void {
    const ctx = this.ctx;
    if (!ctx) return;

    // 1. Call of Duty Zombies / Battlefront War-Torn Intersection Map
    ctx.fillStyle = '#1b1f26';
    ctx.fillRect(0, 0, this.width, this.height);

    // Subtle asphalt grit & battle-scarred patches
    ctx.fillStyle = 'rgba(255, 255, 255, 0.025)';
    for (let gx = 24; gx < this.width; gx += 64) {
      for (let gy = 24; gy < this.height; gy += 64) {
        if ((gx + gy) % 128 === 0) {
          ctx.fillRect(gx, gy, 28, 18);
        }
      }
    }

    // Crosswalks around intersection
    ctx.fillStyle = 'rgba(226, 232, 240, 0.22)';
    for (let i = 0; i < 5; i++) {
      ctx.fillRect(298, 165 + i * 48, 22, 28);
      ctx.fillRect(640, 165 + i * 48, 22, 28);
      ctx.fillRect(325 + i * 64, 152, 34, 18);
      ctx.fillRect(325 + i * 64, 390, 34, 18);
    }

    // Corner city sidewalks, curbs & ruined building rooftops
    const corners = [
      [0, 0, 290, 145],
      [670, 0, 290, 145],
      [0, 415, 290, 145],
      [670, 415, 290, 145],
    ];
    for (const [cx, cy, cw, ch] of corners) {
      // Concrete sidewalk with curb edge
      ctx.fillStyle = '#333b48';
      ctx.fillRect(cx, cy, cw, ch);
      ctx.strokeStyle = '#525e70';
      ctx.lineWidth = 3;
      ctx.strokeRect(cx + 1.5, cy + 1.5, cw - 3, ch - 3);
      // Sidewalk expansion joints
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.45)';
      ctx.lineWidth = 1.5;
      for (let sx = cx + 48; sx < cx + cw; sx += 48) {
        ctx.beginPath();
        ctx.moveTo(sx, cy);
        ctx.lineTo(sx, cy + ch);
        ctx.stroke();
      }
      // Ruined building roof slab
      ctx.fillStyle = '#11161f';
      ctx.fillRect(cx + 18, cy + 18, cw - 36, ch - 36);
      ctx.strokeStyle = '#283244';
      ctx.lineWidth = 2;
      ctx.strokeRect(cx + 18, cy + 18, cw - 36, ch - 36);
    }

    // Weathered yellow street center lines
    ctx.fillStyle = 'rgba(234, 179, 8, 0.65)';
    for (let x = 20; x < this.width; x += 48) {
      if (x > 315 && x < 645) continue;
      ctx.fillRect(x, this.height * 0.5 - 4, 24, 3);
      ctx.fillRect(x, this.height * 0.5 + 2, 24, 3);
    }
    for (let y = 20; y < this.height; y += 48) {
      if (y > 170 && y < 390) continue;
      ctx.fillRect(this.width * 0.5 - 4, y, 3, 24);
      ctx.fillRect(this.width * 0.5 + 2, y, 3, 24);
    }

    // 2. Realistic Fire Pits (warm ground light + charred ember bed + layered flames)
    for (const fp of this.firePits) {
      const flicker = Math.sin(this.tick * 0.22 + fp.x) * 4;
      // Ambient firelight pool on street
      const glow = ctx.createRadialGradient(fp.x, fp.y, fp.r * 0.3, fp.x, fp.y, fp.r * 2.8 + flicker);
      glow.addColorStop(0, 'rgba(251, 146, 60, 0.38)');
      glow.addColorStop(0.5, 'rgba(220, 38, 38, 0.14)');
      glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(fp.x, fp.y, fp.r * 2.8 + flicker, 0, Math.PI * 2);
      ctx.fill();

      // Scorched crater ring & charred stones
      ctx.fillStyle = '#0c0a09';
      ctx.beginPath();
      ctx.arc(fp.x, fp.y, fp.r + 7, 0, Math.PI * 2);
      ctx.fill();
      for (let s = 0; s < 10; s++) {
        const sa = (s / 10) * Math.PI * 2;
        ctx.fillStyle = s % 2 === 0 ? '#44403c' : '#292524';
        ctx.beginPath();
        ctx.arc(fp.x + Math.cos(sa) * (fp.r + 3), fp.y + Math.sin(sa) * (fp.r + 3), 5.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Glowing coal/ember bed
      const ember = ctx.createRadialGradient(fp.x, fp.y, 2, fp.x, fp.y, fp.r);
      ember.addColorStop(0, '#f97316');
      ember.addColorStop(0.55, '#991b1b');
      ember.addColorStop(1, '#1c1917');
      ctx.fillStyle = ember;
      ctx.beginPath();
      ctx.arc(fp.x, fp.y, fp.r, 0, Math.PI * 2);
      ctx.fill();

      // Multi-layered organic flickering flames + rising sparks
      for (let f = 0; f < 10; f++) {
        const ang = (f / 10) * Math.PI * 2 + this.tick * 0.035;
        const dist = (f % 3) * (fp.r * 0.24) + Math.sin(this.tick * 0.15 + f) * 2;
        const fx = fp.x + Math.cos(ang) * dist;
        const fy = fp.y + Math.sin(ang) * dist - Math.abs(Math.sin(this.tick * 0.2 + f)) * 4;
        const r = 7 + Math.sin(this.tick * 0.28 + f * 1.7) * 3;
        ctx.fillStyle = 'rgba(234, 88, 12, 0.72)';
        ctx.beginPath();
        ctx.arc(fx, fy, r + 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = f % 2 === 0 ? 'rgba(250, 204, 21, 0.85)' : 'rgba(254, 240, 138, 0.9)';
        ctx.beginPath();
        ctx.arc(fx, fy - 1.5, r * 0.55, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 2b. Improved Detailed Street Cars
    for (const car of this.cars) {
      const horiz = car.w >= car.h;
      // Ground shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
      ctx.beginPath();
      ctx.roundRect(car.x + 3, car.y + 4, car.w, car.h, 8);
      ctx.fill();

      // 4 Tires
      ctx.fillStyle = '#09090b';
      if (horiz) {
        ctx.fillRect(car.x + 8, car.y - 3, 12, 4);
        ctx.fillRect(car.x + car.w - 20, car.y - 3, 12, 4);
        ctx.fillRect(car.x + 8, car.y + car.h - 1, 12, 4);
        ctx.fillRect(car.x + car.w - 20, car.y + car.h - 1, 12, 4);
      } else {
        ctx.fillRect(car.x - 3, car.y + 8, 4, 12);
        ctx.fillRect(car.x - 3, car.y + car.h - 20, 4, 12);
        ctx.fillRect(car.x + car.w - 1, car.y + 8, 4, 12);
        ctx.fillRect(car.x + car.w - 1, car.y + car.h - 20, 4, 12);
      }

      // Metallic body with outline & shading
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.roundRect(car.x - 1.5, car.y - 1.5, car.w + 3, car.h + 3, 8);
      ctx.fill();

      const bodyGrad = ctx.createLinearGradient(car.x, car.y, car.x + car.w, car.y + car.h);
      bodyGrad.addColorStop(0, car.color);
      bodyGrad.addColorStop(1, '#1e293b');
      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      ctx.roundRect(car.x, car.y, car.w, car.h, 7);
      ctx.fill();

      // Hood lines & cabin glass
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.roundRect(car.x + car.w * 0.2, car.y + car.h * 0.16, car.w * 0.6, car.h * 0.68, 5);
      ctx.fill();

      // Tinted windshield reflection
      ctx.fillStyle = '#334155';
      ctx.beginPath();
      ctx.roundRect(car.x + car.w * 0.28, car.y + car.h * 0.24, car.w * 0.44, car.h * 0.52, 4);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
      ctx.fillRect(car.x + car.w * 0.24, car.y + car.h * 0.2, car.w * 0.14, car.h * 0.6);

      // Headlights & taillights
      if (horiz) {
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(car.x + car.w - 3, car.y + 5, 3, 6);
        ctx.fillRect(car.x + car.w - 3, car.y + car.h - 11, 3, 6);
        ctx.fillStyle = '#dc2626';
        ctx.fillRect(car.x, car.y + 5, 3, 6);
        ctx.fillRect(car.x, car.y + car.h - 11, 3, 6);
      } else {
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(car.x + 5, car.y, 6, 3);
        ctx.fillRect(car.x + car.w - 11, car.y, 6, 3);
        ctx.fillStyle = '#dc2626';
        ctx.fillRect(car.x + 5, car.y + car.h - 3, 6, 3);
        ctx.fillRect(car.x + car.w - 11, car.y + car.h - 3, 6, 3);
      }
    }

    // 2b2. Life-like Concrete Rubble, Broken Slabs & Exposed Rebar
    for (const rb of this.rubble) {
      // Shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.48)';
      ctx.beginPath();
      ctx.ellipse(rb.x + rb.w * 0.52, rb.y + rb.h * 0.58, rb.w * 0.52, rb.h * 0.46, 0, 0, Math.PI * 2);
      ctx.fill();

      // Exposed rusted rebar rods
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(rb.x - 3, rb.y + rb.h * 0.35);
      ctx.lineTo(rb.x + rb.w + 4, rb.y + rb.h * 0.62);
      ctx.moveTo(rb.x + rb.w * 0.25, rb.y - 2);
      ctx.lineTo(rb.x + rb.w * 0.72, rb.y + rb.h + 2);
      ctx.stroke();

      // Jagged concrete slabs
      ctx.fillStyle = '#334155';
      ctx.beginPath();
      ctx.moveTo(rb.x + 4, rb.y + 2);
      ctx.lineTo(rb.x + rb.w * 0.62, rb.y);
      ctx.lineTo(rb.x + rb.w, rb.y + rb.h * 0.42);
      ctx.lineTo(rb.x + rb.w * 0.78, rb.y + rb.h);
      ctx.lineTo(rb.x + rb.w * 0.14, rb.y + rb.h * 0.88);
      ctx.closePath();
      ctx.fill();

      // Lighter fractured top chunks
      ctx.fillStyle = '#64748b';
      ctx.beginPath();
      ctx.moveTo(rb.x + 6, rb.y + 5);
      ctx.lineTo(rb.x + rb.w * 0.55, rb.y + 4);
      ctx.lineTo(rb.x + rb.w * 0.45, rb.y + rb.h * 0.52);
      ctx.lineTo(rb.x + 5, rb.y + rb.h * 0.48);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#94a3b8';
      ctx.beginPath();
      ctx.moveTo(rb.x + rb.w * 0.44, rb.y + rb.h * 0.36);
      ctx.lineTo(rb.x + rb.w * 0.88, rb.y + rb.h * 0.4);
      ctx.lineTo(rb.x + rb.w * 0.72, rb.y + rb.h * 0.84);
      ctx.lineTo(rb.x + rb.w * 0.38, rb.y + rb.h * 0.72);
      ctx.closePath();
      ctx.fill();
    }

    // 2c. Shield & Speed Boost Power-ups
    for (const pu of this.powerUps) {
      const pulse = 1 + Math.sin(this.tick * 0.12) * 0.1;
      ctx.save();
      ctx.translate(pu.x, pu.y);
      ctx.scale(pulse, pulse);
      ctx.fillStyle = pu.kind === 'shield' ? 'rgba(56, 189, 248, 0.25)' : 'rgba(250, 204, 21, 0.25)';
      ctx.beginPath();
      ctx.arc(0, 0, pu.r + 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(0, 0, pu.r + 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = pu.kind === 'shield' ? '#38bdf8' : '#facc15';
      ctx.beginPath();
      ctx.arc(0, 0, pu.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(pu.kind === 'shield' ? 'S' : '⚡', 0, 1);
      ctx.restore();
    }

    // 3. Knife slashes
    for (const s of this.slashes) {
      ctx.save();
      ctx.strokeStyle = `rgba(248, 250, 252, ${s.life / 0.16})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(s.x, s.y, 35, s.angle - 0.85, s.angle + 0.85);
      ctx.stroke();
      ctx.restore();
    }

    // 4. Projectiles (tracer rounds)
    for (const p of this.projectiles) {
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();
    }

    // 5. Realistic CoD-Style Zombies (rotated toward player, clawing arms, tattered gear, glowing eyes)
    for (const z of this.zombies) {
      const zAng = Math.atan2(this.py - z.y, this.px - z.x);
      const sway = Math.sin(this.tick * (z.fast ? 0.28 : 0.14) + z.x * 0.05) * 2.5;
      ctx.save();
      ctx.translate(z.x, z.y);
      ctx.rotate(zAng);

      // Ground shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
      ctx.beginPath();
      ctx.arc(2, 3, z.radius + 1, 0, Math.PI * 2);
      ctx.fill();

      // Outstretched zombie arms
      const skin = z.fast ? '#849b76' : '#6b7d65';
      ctx.fillStyle = skin;
      ctx.fillRect(2, -z.radius - 2 + sway, z.radius + 5, 4.5);
      ctx.fillRect(2, z.radius - 2.5 - sway, z.radius + 5, 4.5);

      // Tattered blood-stained torso/shoulders
      ctx.fillStyle = z.fast ? '#3f2e2e' : '#334155';
      ctx.beginPath();
      ctx.ellipse(-1, 0, z.radius * 0.82, z.radius, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(153, 27, 27, 0.7)';
      ctx.fillRect(-4, -5, 6, 5);

      // Necrotic head
      ctx.fillStyle = '#09090b';
      ctx.beginPath();
      ctx.arc(2, 0, z.radius * 0.68 + 1.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = skin;
      ctx.beginPath();
      ctx.arc(2, 0, z.radius * 0.68, 0, Math.PI * 2);
      ctx.fill();

      // Eerie CoD Zombies glowing eyes
      ctx.fillStyle = z.fast ? '#fbbf24' : '#ef4444';
      ctx.fillRect(5, -4, 3, 2.2);
      ctx.fillRect(5, 1.8, 3, 2.2);
      ctx.restore();
    }

    // 6. Well-Equipped Tactical Soldier (+ Shield / Speed aura)
    if (this.shieldTimer > 0) {
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.85)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(this.px, this.py, 21, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (this.speedTimer > 0) {
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.75)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(this.px, this.py, 18, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.save();
    ctx.translate(this.px, this.py);
    ctx.rotate(this.aimAngle);

    // Shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.48)';
    ctx.beginPath();
    ctx.arc(2, 3, 14, 0, Math.PI * 2);
    ctx.fill();

    // Tactical backpack & plate carrier shoulders
    ctx.fillStyle = '#1f2937';
    ctx.beginPath();
    ctx.roundRect(-13, -10, 8, 20, 3);
    ctx.fill();
    ctx.fillStyle = '#3f4d36'; // Olive drab armor vest
    ctx.beginPath();
    ctx.ellipse(0, 0, 11, 13.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.8;
    ctx.stroke();

    // Gloved tactical arms holding weapon
    ctx.fillStyle = '#2d3728';
    ctx.fillRect(3, -9, 9, 4.5);
    ctx.fillRect(3, 4.5, 9, 4.5);

    // Active Weapon Model
    if (this.currentWeapon === 'knife') {
      ctx.fillStyle = '#94a3b8';
      ctx.beginPath();
      ctx.moveTo(10, -1.5);
      ctx.lineTo(22, 0);
      ctx.lineTo(10, 2);
      ctx.closePath();
      ctx.fill();
    } else if (this.currentWeapon === 'bow') {
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(8, 0, 10, -1.1, 1.1);
      ctx.stroke();
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(8, -1, 13, 2);
    } else if (this.currentWeapon === 'pistol') {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(9, -2.5, 11, 5);
      ctx.fillStyle = '#475569';
      ctx.fillRect(11, -1.5, 8, 3);
    } else {
      // SMG with suppressor & extended barrel
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(7, -3, 18, 6);
      ctx.fillStyle = '#475569';
      ctx.fillRect(9, -2, 9, 4);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(18, -2, 7, 4);
    }

    // Combat Helmet + NVG/Visor Mount
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(0, 0, 8.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#4b5842';
    ctx.beginPath();
    ctx.arc(0, 0, 7.2, 0, Math.PI * 2);
    ctx.fill();
    // NVG / Tactical Goggles on front of helmet
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(5, -4, 3, 3);
    ctx.fillRect(5, 1, 3, 3);
    ctx.restore();

    // 7. Particles
    for (const p of this.particles) {
      ctx.globalAlpha = Math.max(0, 1 - p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x, p.y, 4, 4);
    }
    ctx.globalAlpha = 1;
  }

  private loop = (now: number): void => {
    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
    this.lastTime = now;
    if (!this.showInstructions && this.gameState === 'playing') {
      this.update(dt);
    }
    this.draw();
    this.animId = requestAnimationFrame(this.loop);
  };
}
