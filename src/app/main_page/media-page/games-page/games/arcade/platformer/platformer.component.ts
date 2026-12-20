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

interface Platform {
  x: number;
  y: number;
  w: number;
  h: number;
  kind: 'girder' | 'stone' | 'tunnel_ceiling' | 'bounce' | 'moving' | 'goal';
  vx?: number;
  minX?: number;
  maxX?: number;
}

interface TunnelTube {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface Coin {
  x: number;
  y: number;
  collected: boolean;
  phase: number;
}

interface LavaBubble {
  x: number;
  offsetY: number;
  r: number;
  speed: number;
  phase: number;
}

interface Ember {
  x: number;
  y: number;
  vy: number;
  vx: number;
  r: number;
  alpha: number;
  phase: number;
}

@Component({
  selector: 'app-platformer',
  standalone: true,
  imports: [GameInstructionsComponent],
  templateUrl: './platformer.component.html',
  styleUrl: './platformer.component.scss'
})
export class PlatformerComponent implements AfterViewInit, OnDestroy {
  @ViewChild('gameCanvas', { static: true }) canvasRef!: ElementRef<HTMLCanvasElement>;

  private readonly isBrowser: boolean;
  private ctx!: CanvasRenderingContext2D;
  private resizeObserver?: ResizeObserver;
  private animId = 0;
  private lastTime = 0;

  viewW = 960;
  viewH = 560;
  private levelH = 1950;
  private readonly wallW = 28;

  showInstructions = true;
  started = false;
  gameOver = false;
  level = 1;
  score = 0;
  bestScore = 0;
  heightClimbed = 0;

  // Player state (slippery physics!)
  private px = 120;
  private py = 1800;
  private vx = 0;
  private vy = 0;
  private readonly pw = 24;
  private readonly ph = 32;
  private onGround = false;
  private ridingPlat: Platform | null = null;
  private facing: 1 | -1 = 1;
  private walkAnim = 0;

  // Camera & fast-rising lava
  private camY = 1400;
  private lavaY = 1960;
  private lavaSpeed = 44;

  // Level geometry & atmosphere
  private platforms: Platform[] = [];
  private tubes: TunnelTube[] = [];
  private coins: Coin[] = [];
  private goal = { x: 380, y: 120 };
  private lavaBubbles: LavaBubble[] = [];
  private embers: Ember[] = [];

  // Input flags
  private keys = { left: false, right: false, jump: false };
  private jumpPressedLast = false;

  constructor(
    @Inject(PLATFORM_ID) platformId: Object,
    private userData: UserDataService
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
    this.showInstructions = !this.userData.shouldSkipInstructions('platformer');
    this.bestScore = this.userData.getHighScore('platformer');
  }

  ngAfterViewInit(): void {
    if (!this.isBrowser) return;
    const canvas = this.canvasRef.nativeElement;
    this.ctx = canvas.getContext('2d')!;
    this.syncSize();
    this.initAtmosphere();
    this.generateLevel(1);

    this.resizeObserver = new ResizeObserver(() => {
      const prevW = this.viewW;
      this.syncSize();
      if (Math.abs(this.viewW - prevW) > 40 && !this.started) {
        this.generateLevel(this.level);
      }
    });
    this.resizeObserver.observe(canvas.parentElement ?? canvas);

    this.lastTime = performance.now();
    this.loop(this.lastTime);
  }

  ngOnDestroy(): void {
    if (!this.isBrowser) return;
    cancelAnimationFrame(this.animId);
    this.resizeObserver?.disconnect();
  }

  private syncSize(): void {
    const canvas = this.canvasRef.nativeElement;
    const parent = canvas.parentElement;
    const w = parent ? parent.clientWidth : window.innerWidth;
    const h = parent ? parent.clientHeight : window.innerHeight - 144;
    if (w > 0 && h > 0) {
      this.viewW = Math.max(480, Math.floor(w));
      this.viewH = Math.max(320, Math.floor(h));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(this.viewW * dpr);
      canvas.height = Math.floor(this.viewH * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  }

  @HostListener('window:keydown', ['$event'])
  onKeyDown(e: KeyboardEvent): void {
    const code = e.code;
    if (code === 'KeyA' || code === 'ArrowLeft') this.keys.left = true;
    if (code === 'KeyD' || code === 'ArrowRight') this.keys.right = true;
    if (code === 'Space' || code === 'KeyW' || code === 'ArrowUp') {
      if (code === 'Space' || code === 'ArrowUp') e.preventDefault();
      this.keys.jump = true;
      if (!this.started && !this.showInstructions) {
        this.startNewRun();
      }
    }
  }

  @HostListener('window:keyup', ['$event'])
  onKeyUp(e: KeyboardEvent): void {
    const code = e.code;
    if (code === 'KeyA' || code === 'ArrowLeft') this.keys.left = false;
    if (code === 'KeyD' || code === 'ArrowRight') this.keys.right = false;
    if (code === 'Space' || code === 'KeyW' || code === 'ArrowUp') this.keys.jump = false;
  }

  setMobileControl(ctrl: 'left' | 'right' | 'jump', active: boolean): void {
    this.keys[ctrl] = active;
    if (active && !this.started && !this.showInstructions) {
      this.startNewRun();
    }
  }

  startNewRun(): void {
    this.level = 1;
    this.score = 0;
    this.gameOver = false;
    this.started = true;
    this.generateLevel(1);
  }

  private initAtmosphere(): void {
    this.lavaBubbles = Array.from({ length: 34 }, () => ({
      x: this.wallW + Math.random() * Math.max(200, this.viewW - this.wallW * 2),
      offsetY: Math.random() * 44,
      r: 3 + Math.random() * 6,
      speed: 18 + Math.random() * 24,
      phase: Math.random() * Math.PI * 2
    }));

    this.embers = Array.from({ length: 42 }, () => ({
      x: Math.random() * this.viewW,
      y: Math.random() * this.viewH,
      vy: 28 + Math.random() * 45,
      vx: (Math.random() - 0.5) * 16,
      r: 1.2 + Math.random() * 2.2,
      alpha: 0.3 + Math.random() * 0.55,
      phase: Math.random() * Math.PI * 2
    }));
  }

  private generateLevel(lvl: number): void {
    this.platforms = [];
    this.tubes = [];
    this.coins = [];

    const sectionCount = 12 + Math.min(6, lvl - 1);
    const avgStepY = 112;
    this.levelH = sectionCount * avgStepY + 320;
    const baseY = this.levelH - 70;

    // Starting floor girder
    this.platforms.push({
      x: this.wallW,
      y: baseY,
      w: this.viewW - this.wallW * 2,
      h: 22,
      kind: 'girder'
    });

    // Start anchor directly at the player's spawn position so the first section is always reachable
    const spawnX = 84;
    let curX = spawnX;
    let curY = baseY;
    let lastPattern = -1;

    const clampX = (x: number, w: number) =>
      Math.max(this.wallW + 6, Math.min(this.viewW - this.wallW - 6 - w, x));

    for (let s = 0; s < sectionCount; s++) {
      let pattern = Math.floor(Math.random() * 6);
      if (pattern === lastPattern) {
        pattern = (pattern + 1 + Math.floor(Math.random() * 4)) % 6;
      }
      lastPattern = pattern;

      const dir: 1 | -1 = curX < this.viewW * 0.5 ? 1 : -1;

      if (pattern === 0) {
        // Low-ceiling stone tunnel with a mid-tunnel pit trap
        const tunY = curY - (68 + Math.floor(Math.random() * 14));
        const tunW = Math.min(this.viewW - 120, 340 + Math.floor(Math.random() * 140));
        const startX = clampX(dir === 1 ? curX - 48 : curX - tunW + 48, tunW);
        const split = Math.floor(tunW * (0.42 + Math.random() * 0.14));
        const pitW = 48 + Math.floor(Math.random() * 20);

        this.platforms.push({ x: startX, y: tunY, w: split, h: 16, kind: 'stone' });
        this.platforms.push({
          x: startX + split + pitW,
          y: tunY,
          w: Math.max(85, tunW - split - pitW),
          h: 16,
          kind: 'stone'
        });

        const ceilY = tunY - 56;
        this.platforms.push({ x: startX + 24, y: ceilY, w: tunW - 48, h: 16, kind: 'tunnel_ceiling' });
        this.tubes.push({ x: startX + 10, y: ceilY, w: 22, h: 56 });
        this.tubes.push({ x: startX + tunW - 32, y: ceilY, w: 22, h: 56 });

        this.coins.push({ x: startX + split + pitW * 0.5, y: tunY - 26, collected: false, phase: s });
        curX = dir === 1 ? startX + tunW - 40 : startX + 40;
        curY = tunY;
      } else if (pattern === 1) {
        // Staggered small floating islands zigzagging upward with guaranteed reachable gaps
        const islands = 3 + Math.floor(Math.random() * 2);
        let ix = curX;
        let iy = curY;
        let stepDir = dir;
        for (let i = 0; i < islands; i++) {
          iy -= 64 + Math.floor(Math.random() * 16);
          const iw = 82 + Math.floor(Math.random() * 32);
          const jumpDist = 85 + Math.floor(Math.random() * 45);
          const nextX = clampX(ix + stepDir * jumpDist - iw * 0.5, iw);
          this.platforms.push({ x: nextX, y: iy, w: iw, h: 14, kind: 'girder' });
          if (i % 2 === 1) {
            this.coins.push({ x: nextX + iw * 0.5, y: iy - 22, collected: false, phase: i + s });
          }
          ix = nextX + iw * 0.5;
          if (ix < 140) stepDir = 1;
          else if (ix > this.viewW - 140) stepDir = -1;
          else if (Math.random() < 0.45) stepDir = stepDir === 1 ? -1 : 1;
        }
        curX = ix;
        curY = iy;
      } else if (pattern === 2) {
        // Moving steel shuttle girders over an open drop
        const mY1 = curY - 72;
        const mY2 = mY1 - 72;
        const w1 = 112;
        const w2 = 104;
        this.platforms.push({
          x: clampX(curX - w1 * 0.5, w1),
          y: mY1,
          w: w1,
          h: 15,
          kind: 'moving',
          vx: (dir === 1 ? 1 : -1) * (84 + lvl * 7),
          minX: this.wallW + 16,
          maxX: this.viewW - this.wallW - 16 - w1
        });
        const x2 = clampX(curX + dir * 80 - w2 * 0.5, w2);
        this.platforms.push({
          x: x2,
          y: mY2,
          w: w2,
          h: 15,
          kind: 'moving',
          vx: (dir === 1 ? -1 : 1) * (92 + lvl * 7),
          minX: this.wallW + 16,
          maxX: this.viewW - this.wallW - 16 - w2
        });
        this.coins.push({ x: x2 + w2 * 0.5, y: mY2 - 26, collected: false, phase: s });
        curX = x2 + w2 * 0.5;
        curY = mY2;
      } else if (pattern === 3) {
        // Switchback chimney: tight alternating ledges
        const cx = clampX(curX - 95, 190);
        let cy = curY;
        let lastX = cx;
        for (let step = 0; step < 3; step++) {
          cy -= 68;
          const lw = 82 + Math.floor(Math.random() * 18);
          const lx = step % 2 === 0 ? cx : cx + 190 - lw;
          this.platforms.push({ x: lx, y: cy, w: lw, h: 14, kind: 'stone' });
          this.coins.push({ x: lx + lw * 0.5, y: cy - 22, collected: false, phase: step });
          lastX = lx + lw * 0.5;
        }
        curX = lastX;
        curY = cy;
      } else if (pattern === 4) {
        // Bounce pad launch
        const padW = 86;
        const padX = clampX(curX - padW * 0.5, padW);
        const padY = curY - 68;
        this.platforms.push({ x: padX, y: padY, w: padW, h: 14, kind: 'bounce' });

        const landW = 136 + Math.floor(Math.random() * 44);
        const landX = clampX(padX + dir * (95 + Math.random() * 65), landW);
        const landY = padY - 125;
        this.platforms.push({ x: landX, y: landY, w: landW, h: 16, kind: 'girder' });
        this.coins.push({ x: (padX + landX) * 0.5 + 30, y: padY - 72, collected: false, phase: s });

        curX = landX + landW * 0.5;
        curY = landY;
      } else {
        // Dual split path
        const splitY = curY - 70;
        const bridgeW = 200 + Math.floor(Math.random() * 80);
        const bx = clampX(curX + dir * 45 - bridgeW * 0.5, bridgeW);
        this.platforms.push({ x: bx, y: splitY, w: bridgeW * 0.44, h: 14, kind: 'girder' });
        this.platforms.push({ x: bx + bridgeW * 0.56, y: splitY, w: bridgeW * 0.44, h: 14, kind: 'girder' });

        const upperY = splitY - 66;
        const ux = clampX(bx + bridgeW * 0.25, 120);
        this.platforms.push({ x: ux, y: upperY, w: 120, h: 14, kind: 'stone' });
        this.coins.push({ x: ux + 38, y: upperY - 22, collected: false, phase: s });
        this.coins.push({ x: ux + 82, y: upperY - 22, collected: false, phase: s + 1 });

        curX = ux + 60;
        curY = upperY;
      }
    }

    // Top goal platform & exit flagpole (always within one easy jump from curX, curY)
    const goalY = curY - 72;
    const goalW = 240;
    const goalX = clampX(curX - goalW * 0.5, goalW);
    this.platforms.push({
      x: goalX,
      y: goalY,
      w: goalW,
      h: 20,
      kind: 'goal'
    });
    this.goal = { x: goalX + goalW * 0.5, y: goalY };

    // Normalize vertical coordinates so the top goal & flagpole always sit safely inside [110 .. levelH]
    const topMostY = Math.min(goalY - 90, ...this.platforms.map((p) => p.y));
    const shiftY = 110 - topMostY;
    for (const p of this.platforms) p.y += shiftY;
    for (const t of this.tubes) t.y += shiftY;
    for (const c of this.coins) c.y += shiftY;
    this.goal.y += shiftY;
    const shiftedBaseY = baseY + shiftY;
    this.levelH = shiftedBaseY + 70;

    // Spawn player directly beneath the first section
    this.px = spawnX - this.pw * 0.5;
    this.py = shiftedBaseY - this.ph;
    this.vx = 0;
    this.vy = 0;
    this.onGround = true;
    this.ridingPlat = null;
    this.facing = 1;
    this.camY = Math.max(0, this.levelH - this.viewH);
    this.lavaY = this.levelH + 24;
    this.lavaSpeed = 44 + (lvl - 1) * 8;
  }

  private loop = (now: number): void => {
    this.animId = requestAnimationFrame(this.loop);
    const dt = Math.min(0.04, Math.max(0.001, (now - this.lastTime) / 1000));
    this.lastTime = now;
    const tSec = now / 1000;

    if (this.started && !this.gameOver) {
      this.update(dt, tSec);
    }
    this.render(tSec);
  };

  private update(dt: number, tSec: number): void {
    // 0. Update moving shuttle platforms
    for (const plat of this.platforms) {
      if (plat.kind === 'moving' && plat.vx !== undefined && plat.minX !== undefined && plat.maxX !== undefined) {
        const dx = plat.vx * dt;
        plat.x += dx;
        if (plat.x < plat.minX) {
          plat.x = plat.minX;
          plat.vx = Math.abs(plat.vx);
        } else if (plat.x > plat.maxX) {
          plat.x = plat.maxX;
          plat.vx = -Math.abs(plat.vx);
        }
        if (this.ridingPlat === plat) {
          this.px += dx;
        }
      }
    }

    // 1. Slippery horizontal movement (low accel + low friction slide!)
    const accel = 760;
    const maxVx = 285;
    if (this.keys.left) {
      this.vx -= accel * dt;
      this.facing = -1;
    }
    if (this.keys.right) {
      this.vx += accel * dt;
      this.facing = 1;
    }

    if (!this.keys.left && !this.keys.right) {
      const slipFactor = this.onGround ? Math.pow(0.964, dt * 60) : Math.pow(0.992, dt * 60);
      this.vx *= slipFactor;
      if (Math.abs(this.vx) < 4) this.vx = 0;
    }
    this.vx = Math.max(-maxVx, Math.min(maxVx, this.vx));

    const jumpTrigger = this.keys.jump && !this.jumpPressedLast;
    this.jumpPressedLast = this.keys.jump;
    if (jumpTrigger && this.onGround) {
      this.vy = -525;
      this.onGround = false;
      this.ridingPlat = null;
    }

    this.vy += 1180 * dt;
    this.vy = Math.min(680, this.vy);

    this.px += this.vx * dt;
    if (this.px < this.wallW) {
      this.px = this.wallW;
      this.vx = Math.max(0, -this.vx * 0.25);
    } else if (this.px + this.pw > this.viewW - this.wallW) {
      this.px = this.viewW - this.wallW - this.pw;
      this.vx = Math.min(0, -this.vx * 0.25);
    }

    const prevY = this.py;
    this.py += this.vy * dt;
    this.onGround = false;
    this.ridingPlat = null;

    for (const plat of this.platforms) {
      const overlapsX = this.px + this.pw > plat.x + 3 && this.px < plat.x + plat.w - 3;
      if (!overlapsX) continue;

      if (this.vy >= 0 && prevY + this.ph <= plat.y + 10 && this.py + this.ph >= plat.y) {
        this.py = plat.y - this.ph;
        if (plat.kind === 'bounce') {
          this.vy = -685;
          this.onGround = false;
        } else {
          this.vy = 0;
          this.onGround = true;
          this.ridingPlat = plat;
        }
      } else if (
        plat.kind === 'tunnel_ceiling' &&
        this.vy < 0 &&
        prevY >= plat.y + plat.h - 4 &&
        this.py <= plat.y + plat.h
      ) {
        this.py = plat.y + plat.h;
        this.vy = 40;
      }
    }

    if (this.onGround && Math.abs(this.vx) > 20) {
      this.walkAnim += dt * 14;
    }

    for (const c of this.coins) {
      if (c.collected) continue;
      if (Math.hypot(this.px + this.pw * 0.5 - c.x, this.py + this.ph * 0.5 - c.y) < 22) {
        c.collected = true;
        this.score += 50;
      }
    }

    const climbed = Math.max(0, Math.floor((this.levelH - 70 - (this.py + this.ph)) / 10));
    if (climbed > this.heightClimbed) {
      this.score += climbed - this.heightClimbed;
      this.heightClimbed = climbed;
    }

    if (Math.hypot(this.px + this.pw * 0.5 - this.goal.x, this.py + this.ph - this.goal.y) < 38) {
      this.score += 300;
      this.level++;
      this.heightClimbed = 0;
      this.generateLevel(this.level);
      return;
    }

    this.lavaY -= this.lavaSpeed * dt;
    for (const b of this.lavaBubbles) {
      b.offsetY += b.speed * dt;
      if (b.offsetY > 44) b.offsetY = 0;
    }
    for (const em of this.embers) {
      em.y -= em.vy * dt;
      em.x += em.vx * dt + Math.sin(tSec * 2 + em.phase) * 0.3;
      if (em.y < -10) {
        em.y = this.viewH + 10;
        em.x = this.wallW + Math.random() * Math.max(100, this.viewW - this.wallW * 2);
      }
    }

    if (this.py + this.ph >= this.lavaY + 4) {
      this.triggerGameOver();
    }

    const targetCamY = Math.max(0, Math.min(this.levelH - this.viewH, this.py - this.viewH * 0.56));
    this.camY += (targetCamY - this.camY) * 0.12;
  }

  private triggerGameOver(): void {
    this.gameOver = true;
    this.userData.incrementStat('platformerTotal');
    if (this.score > this.bestScore) {
      this.bestScore = this.score;
      this.userData.setHighScore('platformer', this.score);
    }
  }

  private render(tSec: number): void {
    const ctx = this.ctx;
    if (!ctx) return;

    // 1. Deep volcanic cavern gradient with warm magma underglow
    const bgGrad = ctx.createLinearGradient(0, 0, 0, this.viewH);
    bgGrad.addColorStop(0, '#070612');
    bgGrad.addColorStop(0.55, '#130b1c');
    bgGrad.addColorStop(1, '#2c0d14');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, this.viewW, this.viewH);

    // Distant parallax cavern pillars & glowing magma fissures
    const farOff = Math.floor(this.camY * 0.22);
    ctx.fillStyle = 'rgba(20, 14, 34, 0.72)';
    for (let px = 60; px < this.viewW - 60; px += 150) {
      ctx.fillRect(px, 0, 34, this.viewH);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.03)';
      ctx.fillRect(px + 2, 0, 4, this.viewH);
      ctx.fillStyle = 'rgba(20, 14, 34, 0.72)';
    }

    // Parallax horizontal masonry ribs
    ctx.fillStyle = 'rgba(255, 140, 80, 0.04)';
    for (let y = -(farOff % 64); y < this.viewH; y += 64) {
      ctx.fillRect(this.wallW, y, this.viewW - this.wallW * 2, 2);
    }

    // Ambient rising ember sparks
    for (const em of this.embers) {
      ctx.fillStyle = `rgba(251, 146, 60, ${em.alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(em.x, em.y, em.r, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.save();
    ctx.translate(0, -Math.round(this.camY));

    // 2. Textured brick shaft walls with 3D bevels & inner shadow
    const wallGradL = ctx.createLinearGradient(0, 0, this.wallW, 0);
    wallGradL.addColorStop(0, '#431407');
    wallGradL.addColorStop(0.65, '#9a3412');
    wallGradL.addColorStop(1, '#c2410c');
    const wallGradR = ctx.createLinearGradient(this.viewW - this.wallW, 0, this.viewW, 0);
    wallGradR.addColorStop(0, '#c2410c');
    wallGradR.addColorStop(0.35, '#9a3412');
    wallGradR.addColorStop(1, '#431407');

    ctx.fillStyle = wallGradL;
    ctx.fillRect(0, 0, this.wallW, this.levelH);
    ctx.fillStyle = wallGradR;
    ctx.fillRect(this.viewW - this.wallW, 0, this.wallW, this.levelH);

    // Brick mortar & bevel lines on walls
    for (let wy = 0; wy < this.levelH; wy += 20) {
      ctx.fillStyle = 'rgba(253, 186, 116, 0.2)';
      ctx.fillRect(2, wy + 1, this.wallW - 4, 2);
      ctx.fillRect(this.viewW - this.wallW + 2, wy + 1, this.wallW - 4, 2);
      ctx.fillStyle = '#2a0c04';
      ctx.fillRect(0, wy + 18, this.wallW, 2);
      ctx.fillRect(this.viewW - this.wallW, wy + 18, this.wallW, 2);
    }

    // Soft wall cast shadow onto shaft
    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.fillRect(this.wallW, 0, 10, this.levelH);
    ctx.fillRect(this.viewW - this.wallW - 10, 0, 10, this.levelH);

    // 3. Platforms with 3D drop shadows, metallic bevels, rivets & stone texture
    for (const p of this.platforms) {
      if (p.y + p.h < this.camY - 40 || p.y > this.camY + this.viewH + 40) continue;

      // Soft drop shadow underneath platform
      ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
      ctx.fillRect(p.x + 2, p.y + p.h, p.w - 2, 6);

      if (p.kind === 'girder' || p.kind === 'goal' || p.kind === 'moving') {
        const rimHi = p.kind === 'goal' ? '#fef08a' : p.kind === 'moving' ? '#7dd3fc' : '#f87171';
        const rim = p.kind === 'goal' ? '#eab308' : p.kind === 'moving' ? '#0284c7' : '#dc2626';
        const body = p.kind === 'goal' ? '#713f12' : p.kind === 'moving' ? '#075985' : '#7f1d1d';
        const truss = p.kind === 'goal' ? '#fde047' : p.kind === 'moving' ? '#38bdf8' : '#fca5a5';

        ctx.fillStyle = rim;
        ctx.fillRect(p.x, p.y, p.w, 4);
        ctx.fillRect(p.x, p.y + p.h - 4, p.w, 4);
        ctx.fillStyle = rimHi;
        ctx.fillRect(p.x, p.y, p.w, 1.5);
        ctx.fillStyle = body;
        ctx.fillRect(p.x, p.y + 4, p.w, p.h - 8);

        ctx.strokeStyle = truss;
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let gx = p.x; gx < p.x + p.w - 14; gx += 16) {
          ctx.moveTo(gx, p.y + 4);
          ctx.lineTo(gx + 8, p.y + p.h - 4);
          ctx.lineTo(gx + 16, p.y + 4);
        }
        ctx.stroke();

        // Metallic rivets along girder flange
        ctx.fillStyle = '#e2e8f0';
        for (let rx = p.x + 8; rx < p.x + p.w - 6; rx += 24) {
          ctx.fillRect(rx, p.y + 1, 2, 2);
        }
      } else if (p.kind === 'bounce') {
        ctx.fillStyle = '#92400e';
        ctx.fillRect(p.x, p.y + 5, p.w, p.h - 5);
        ctx.fillStyle = '#fde047';
        ctx.fillRect(p.x + 2, p.y, p.w - 4, 6);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(p.x + 4, p.y + 1, p.w - 8, 2);
      } else {
        // Textured stone tunnel blocks with bevel highlight & mortar grooves
        const stGrad = ctx.createLinearGradient(0, p.y, 0, p.y + p.h);
        stGrad.addColorStop(0, '#d97706');
        stGrad.addColorStop(0.5, '#b45309');
        stGrad.addColorStop(1, '#78350f');
        ctx.fillStyle = stGrad;
        ctx.fillRect(p.x, p.y, p.w, p.h);

        ctx.fillStyle = '#fcd34d';
        ctx.fillRect(p.x, p.y, p.w, 2);
        ctx.fillStyle = '#451a03';
        for (let bx = p.x; bx < p.x + p.w; bx += 22) {
          ctx.fillRect(bx, p.y, 2, p.h);
        }
        ctx.fillRect(p.x, p.y + Math.floor(p.h * 0.5), p.w, 2);
      }
    }

    // 4. Cylindrical 3D-shaded Green Tunnel Tubes
    for (const tube of this.tubes) {
      if (tube.y + tube.h < this.camY - 40 || tube.y > this.camY + this.viewH + 40) continue;
      const tGrad = ctx.createLinearGradient(tube.x, 0, tube.x + tube.w, 0);
      tGrad.addColorStop(0, '#14532d');
      tGrad.addColorStop(0.35, '#4ade80');
      tGrad.addColorStop(0.7, '#16a34a');
      tGrad.addColorStop(1, '#052e16');
      ctx.fillStyle = tGrad;
      ctx.fillRect(tube.x + 2, tube.y, tube.w - 4, tube.h);
      ctx.fillRect(tube.x, tube.y, tube.w, 8);
      ctx.fillRect(tube.x, tube.y + tube.h - 8, tube.w, 8);
      ctx.strokeStyle = '#052e16';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(tube.x, tube.y, tube.w, 8);
      ctx.strokeRect(tube.x, tube.y + tube.h - 8, tube.w, 8);
    }

    // 5. Goal Flagpole at the top
    const gx = this.goal.x;
    const gy = this.goal.y;
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(gx - 2, gy - 76, 4, 76);
    ctx.fillStyle = '#fde047';
    ctx.shadowColor = '#fde047';
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(gx, gy - 78, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    const flagWave = Math.sin(tSec * 6) * 3;
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.moveTo(gx + 2, gy - 72);
    ctx.lineTo(gx + 38, gy - 61 + flagWave);
    ctx.lineTo(gx + 2, gy - 48);
    ctx.closePath();
    ctx.fill();

    // 6. Spinning Gold Coins with glow
    for (const c of this.coins) {
      if (c.collected) continue;
      if (c.y < this.camY - 20 || c.y > this.camY + this.viewH + 20) continue;
      const cw = Math.max(3, Math.abs(Math.cos(tSec * 4 + c.phase)) * 11);
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.ellipse(c.x, c.y, cw * 0.5, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#a16207';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    // 7. Retro Pixel Climber
    this.drawClimber(ctx);

    // 8. Glowing Fast-Rising Lava with heat aura, waves & bubbles
    const lavaTop = Math.round(this.lavaY);
    const lavaH = this.levelH + 200 - lavaTop;

    // Heat glow above lava surface
    const heatGrad = ctx.createLinearGradient(0, lavaTop - 75, 0, lavaTop);
    heatGrad.addColorStop(0, 'rgba(234, 88, 12, 0)');
    heatGrad.addColorStop(1, 'rgba(249, 115, 22, 0.36)');
    ctx.fillStyle = heatGrad;
    ctx.fillRect(0, lavaTop - 75, this.viewW, 75);

    const lGrad = ctx.createLinearGradient(0, lavaTop, 0, lavaTop + 100);
    lGrad.addColorStop(0, '#fde047');
    lGrad.addColorStop(0.22, '#f97316');
    lGrad.addColorStop(0.65, '#dc2626');
    lGrad.addColorStop(1, '#7f1d1d');
    ctx.fillStyle = lGrad;
    ctx.fillRect(0, lavaTop, this.viewW, Math.max(40, lavaH));

    ctx.fillStyle = '#fef08a';
    for (let lx = 0; lx < this.viewW; lx += 8) {
      const ly = lavaTop + Math.sin(lx * 0.06 + tSec * 6) * 3;
      ctx.fillRect(lx, ly, 8, 4);
    }

    for (const b of this.lavaBubbles) {
      const by = lavaTop + 14 - b.offsetY;
      ctx.fillStyle = 'rgba(254, 240, 138, 0.78)';
      ctx.beginPath();
      ctx.arc(b.x + Math.sin(tSec * 3 + b.phase) * 4, by, b.r * 0.5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  private drawClimber(ctx: CanvasRenderingContext2D): void {
    const x = Math.round(this.px + this.pw * 0.5);
    const y = Math.round(this.py + this.ph);
    const step = this.onGround ? Math.round(Math.sin(this.walkAnim) * 3) : 2;

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(this.facing, 1);

    // Boots with sole highlight
    ctx.fillStyle = '#78350f';
    ctx.fillRect(-8 + step, -6, 7, 6);
    ctx.fillRect(2 - step, -6, 7, 6);
    ctx.fillStyle = '#451a03';
    ctx.fillRect(-8 + step, -2, 7, 2);
    ctx.fillRect(2 - step, -2, 7, 2);

    // Blue overalls & gold buttons
    ctx.fillStyle = '#2563eb';
    ctx.fillRect(-8, -16, 16, 10);
    ctx.fillStyle = '#1d4ed8';
    ctx.fillRect(-8, -16, 4, 10);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(-5, -14, 2, 2);
    ctx.fillRect(3, -14, 2, 2);

    // Red tunic & white gloves
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(-9, -22, 18, 7);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-11, -18, 4, 4);
    ctx.fillRect(7, -18, 4, 4);

    // Face & eye
    ctx.fillStyle = '#fed7aa';
    ctx.fillRect(-7, -28, 14, 7);
    ctx.fillStyle = '#18181b';
    ctx.fillRect(2, -26, 2, 2);

    // Red cap & visor brim
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(-8, -33, 16, 5);
    ctx.fillRect(-5, -30, 14, 3);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-2, -32, 4, 3);

    ctx.restore();
  }
}
