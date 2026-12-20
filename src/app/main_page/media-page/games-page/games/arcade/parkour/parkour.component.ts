import { AfterViewInit, Component, ElementRef, HostListener, OnDestroy, ViewChild } from '@angular/core';
import { UserDataService } from '../../../../../../services/user-data.service';
import { AchievementsService } from '../../../../../../services/achievements.service';
import { SoundEffectsService } from '../../../../../../services/sound-effects.service';
import { MuteButtonComponent } from '../../../../../../misc/mute-button/mute-button.component';
import { GameInstructionsComponent } from '../../../../../../misc/game-instructions/game-instructions.component';

interface Building {
  x: number;
  w: number;
  topY: number;
  windows: { rx: number; ry: number; lit: boolean }[];
}

interface Obstacle {
  kind: 'vent' | 'wall' | 'box' | 'spring';
  x: number;
  y: number;
  w: number;
  h: number;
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

interface AfterImage {
  x: number;
  y: number;
  curH: number;
  rot: number;
  runPhase: number;
  climbing: boolean;
  sliding: boolean;
  onGround: boolean;
  life: number;
  maxLife: number;
}

@Component({
  selector: 'app-parkour',
  standalone: true,
  imports: [GameInstructionsComponent, MuteButtonComponent],
  templateUrl: './parkour.component.html',
  styleUrl: './parkour.component.scss'
})
export class ParkourComponent implements AfterViewInit, OnDestroy {
  @ViewChild('gameCanvas') canvasRef!: ElementRef<HTMLCanvasElement>;

  readonly width = 960;
  readonly height = 520;

  score = 0;
  bestScore = 0;
  totalGames = 0;
  stamina = 100;
  started = false;
  gameOver = false;
  showInstructions = true;

  private ctx!: CanvasRenderingContext2D;
  private animId = 0;

  // Player state
  private readonly playerX = 180;
  private playerY = 340;
  private playerVy = 0;
  private readonly standW = 24;
  private readonly standH = 52;
  private readonly slideH = 26;
  private onGround = true;
  private jumpsUsed = 0;
  private sliding = false;
  private slideTimer = 0;
  private climbing = false;
  private climbTimer = 0;
  private climbExhausted = false;
  private runPhase = 0;
  private flipAngle = 0;
  private afterImages: AfterImage[] = [];

  // World state
  private speed = 6.0;
  private distancePx = 0;
  private buildings: Building[] = [];
  private obstacles: Obstacle[] = [];
  private bgSkyline: { x: number; w: number; h: number }[] = [];
  private particles: Particle[] = [];
  private recordedGameOver = false;

  constructor(
    private userData: UserDataService,
    private sfx: SoundEffectsService,
    private achievements: AchievementsService
  ) {
    this.showInstructions = !this.userData.shouldSkipInstructions('parkour');
    this.bestScore = this.userData.getHighScore('parkour');
    this.totalGames = this.userData.getStat('parkourTotal');
  }

  ngAfterViewInit(): void {
    if (typeof window === 'undefined') return;
    const ctx = this.canvasRef.nativeElement.getContext('2d');
    if (!ctx) return;
    this.ctx = ctx;
    this.initWorld();
    this.loop();
  }

  ngOnDestroy(): void {
    if (typeof window === 'undefined') return;
    cancelAnimationFrame(this.animId);
  }

  @HostListener('window:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent): void {
    if (this.showInstructions) return;
    if (event.code === 'Space' || event.code === 'ArrowUp' || event.code === 'KeyW') {
      event.preventDefault();
      if (this.gameOver) {
        this.resetGame();
      } else {
        this.handleJump();
      }
    } else if (event.code === 'ArrowDown' || event.code === 'KeyS') {
      event.preventDefault();
      this.startSlide();
    }
  }

  @HostListener('window:keyup', ['$event'])
  onKeyUp(event: KeyboardEvent): void {
    if (event.code === 'ArrowDown' || event.code === 'KeyS') {
      this.sliding = false;
    }
  }

  handleJump(event?: Event): void {
    event?.preventDefault();
    if (this.showInstructions || this.gameOver) return;
    if (!this.started) {
      this.started = true;
    }
    this.sliding = false;
    this.slideTimer = 0;

    if (this.climbing) {
      // Wall-kick / mantle upward onto roof
      this.climbing = false;
      this.playerVy = -11.5;
      this.jumpsUsed = 1;
      this.sfx.playJump();
      this.spawnSparks(this.playerX + 12, this.playerY, '#ff4d6d', 8);
      return;
    }

    if (this.onGround || this.jumpsUsed < 2) {
      this.playerVy = this.jumpsUsed === 0 ? -12.6 : -11.2;
      this.onGround = false;
      this.jumpsUsed++;
      this.sfx.playJump();
      this.spawnSparks(this.playerX, this.playerY, '#ffffff', 6);
    }
  }

  handleSlideStart(event: Event): void {
    event.preventDefault();
    if (this.showInstructions || this.gameOver) return;
    if (!this.started) this.started = true;
    this.startSlide();
  }

  handleSlideEnd(): void {
    this.sliding = false;
  }

  private startSlide(): void {
    if (!this.started) this.started = true;
    if (this.onGround) {
      this.sliding = true;
      this.slideTimer = 34;
      this.sfx.playWoosh();
    } else {
      // Fast-fall slam into slide
      this.playerVy = Math.max(this.playerVy, 12);
      this.sliding = true;
      this.slideTimer = 34;
    }
  }

  resetGame(): void {
    this.score = 0;
    this.distancePx = 0;
    this.speed = 6.0;
    this.started = true;
    this.gameOver = false;
    this.recordedGameOver = false;
    this.initWorld();
  }

  private initWorld(): void {
    this.buildings = [];
    this.obstacles = [];
    this.particles = [];
    this.afterImages = [];
    this.stamina = 100;
    this.climbExhausted = false;
    this.playerVy = 0;
    this.onGround = true;
    this.jumpsUsed = 0;
    this.sliding = false;
    this.climbing = false;
    this.flipAngle = 0;

    // Distant parallax skyline
    this.bgSkyline = [];
    let sx = 0;
    while (sx < this.width + 240) {
      const w = 55 + Math.random() * 85;
      const h = 110 + Math.random() * 190;
      this.bgSkyline.push({ x: sx, w, h });
      sx += w + 8;
    }

    // Starting safe rooftop
    const startY = 360;
    this.buildings.push(this.createBuilding(0, 620, startY));
    this.playerY = startY;

    while (this.lastBuildingRight() < this.width + 500) {
      this.spawnNextBuilding();
    }
  }

  private lastBuildingRight(): number {
    const last = this.buildings[this.buildings.length - 1];
    return last ? last.x + last.w : 0;
  }

  private createBuilding(x: number, w: number, topY: number): Building {
    const windows: { rx: number; ry: number; lit: boolean }[] = [];
    for (let wy = 22; wy < this.height - topY - 12; wy += 26) {
      for (let wx = 16; wx < w - 18; wx += 24) {
        windows.push({ rx: wx, ry: wy, lit: Math.random() < 0.25 });
      }
    }
    return { x, w, topY, windows };
  }

  private spawnNextBuilding(): void {
    const prev = this.buildings[this.buildings.length - 1];
    const gap = 85 + Math.random() * Math.min(130, 65 + this.speed * 6);
    const nextX = prev.x + prev.w + gap;
    const w = 260 + Math.random() * 340;
    // Allow stepping up (climbable building face) or dropping down
    const deltaY = (Math.random() - 0.48) * 115;
    const topY = Math.max(200, Math.min(420, prev.topY + deltaY));

    this.buildings.push(this.createBuilding(nextX, w, topY));

    // Populate rooftop with parkour obstacles (vents, climbable walls, vault boxes, springs)
    if (w > 280) {
      const slotX = nextX + 100 + Math.random() * (w - 200);
      const roll = Math.random();
      if (roll < 0.36) {
        // Overhead HVAC vent — slide underneath!
        this.obstacles.push({
          kind: 'vent',
          x: slotX,
          y: topY - 82,
          w: 68,
          h: 50
        });
      } else if (roll < 0.64) {
        // Tall climbable rooftop wall
        this.obstacles.push({
          kind: 'wall',
          x: slotX,
          y: topY - 88,
          w: 28,
          h: 88
        });
      } else if (roll < 0.86) {
        // Vault box / AC unit
        this.obstacles.push({
          kind: 'box',
          x: slotX,
          y: topY - 34,
          w: 36,
          h: 34
        });
      } else {
        // Spring launch pad
        this.obstacles.push({
          kind: 'spring',
          x: slotX,
          y: topY - 12,
          w: 34,
          h: 12
        });
      }
    }
  }

  private spawnSparks(x: number, y: number, color: string, count: number): void {
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x,
        y,
        vx: -Math.random() * 4 - 1,
        vy: (Math.random() - 0.5) * 4 - 1,
        life: 0,
        maxLife: 16 + Math.random() * 14,
        color
      });
    }
  }

  private update(): void {
    if (!this.started || this.gameOver) return;

    this.speed = Math.min(12.2, 6.0 + this.distancePx / 3200);
    const moveDx = this.climbing ? this.speed * 0.25 : this.speed;
    this.distancePx += moveDx;
    this.score = Math.floor(this.distancePx / 18);

    // Scroll world left so runner moves infinitely right
    for (const b of this.buildings) b.x -= moveDx;
    for (const o of this.obstacles) o.x -= moveDx;
    for (const s of this.bgSkyline) {
      s.x -= moveDx * 0.2;
    }
    if (this.bgSkyline.length && this.bgSkyline[0].x + this.bgSkyline[0].w < -20) {
      const first = this.bgSkyline.shift()!;
      const last = this.bgSkyline[this.bgSkyline.length - 1];
      first.x = last.x + last.w + 8;
      this.bgSkyline.push(first);
    }

    while (this.buildings.length && this.buildings[0].x + this.buildings[0].w < -80) {
      this.buildings.shift();
    }
    while (this.obstacles.length && this.obstacles[0].x + this.obstacles[0].w < -80) {
      this.obstacles.shift();
    }
    while (this.lastBuildingRight() < this.width + 500) {
      this.spawnNextBuilding();
    }

    // Slide timer
    if (this.sliding) {
      this.slideTimer--;
      if (this.slideTimer <= 0) {
        this.sliding = false;
      } else if (this.onGround && Math.random() < 0.45) {
        this.spawnSparks(this.playerX - 10, this.playerY - 2, '#ae2206', 1);
      }
    }

    const curH = this.sliding ? this.slideH : this.standH;
    const pLeft = this.playerX - this.standW * 0.5;
    const pRight = this.playerX + this.standW * 0.5;

    // Check building floor & climbable building edges
    const prevY = this.playerY;
    if (this.climbing) {
      this.playerY -= 4.2;
      this.climbTimer--;
      if (Math.random() < 0.3) {
        this.spawnSparks(pRight, this.playerY - 22, '#871fc3', 1);
      }
      if (this.climbTimer <= 0) {
        this.climbing = false;
      }
    } else {
      this.playerVy += 0.65;
      this.playerY += this.playerVy;
    }

    this.onGround = false;
    for (const b of this.buildings) {
      const overlapsX = pRight > b.x + 2 && pLeft < b.x + b.w - 2;
      // Landing on rooftop
      if (overlapsX && this.playerVy >= 0 && prevY <= b.topY + 10 && this.playerY >= b.topY) {
        this.playerY = b.topY;
        this.playerVy = 0;
        this.onGround = true;
        this.climbing = false;
        this.climbExhausted = false;
        this.jumpsUsed = 0;
        this.flipAngle = 0;
      } else if (
        // Hitting the vertical front wall of a taller building -> Wall Climb!
        !this.climbExhausted &&
        pRight >= b.x &&
        pLeft < b.x + 14 &&
        this.playerY > b.topY + 8 &&
        this.playerY - curH < this.height
      ) {
        if (!this.climbing) {
          if (this.stamina < 10) {
            // Too exhausted to climb -> lose grip and fall!
            this.climbExhausted = true;
            this.climbing = false;
            this.sfx.playMove();
            continue;
          }
          this.stamina = Math.max(0, this.stamina - 100 / 3);
        }
        this.climbing = true;
        this.climbTimer = 36;
        this.playerVy = 0;
        this.jumpsUsed = 0;
        // Mantle cleanly onto roof once head reaches topY
        if (this.playerY <= b.topY + 14) {
          this.playerY = b.topY;
          this.climbing = false;
          this.onGround = true;
        }
      }
    }

    // Check rooftop obstacles
    const pTop = this.playerY - curH;
    for (const o of this.obstacles) {
      const hitX = pRight > o.x + 3 && pLeft < o.x + o.w - 3;
      const hitY = this.playerY > o.y + 3 && pTop < o.y + o.h - 3;
      if (!hitX || !hitY) continue;

      if (o.kind === 'spring') {
        this.playerVy = -16.2;
        this.onGround = false;
        this.jumpsUsed = 1;
        this.sfx.playPowerUp();
        this.spawnSparks(o.x + o.w * 0.5, o.y, '#871fc3', 12);
      } else if (o.kind === 'wall') {
        // Climb up and over climbable rooftop walls (uses 1/3 stamina per climb)
        if (this.playerY > o.y + 10) {
          if (this.climbExhausted) continue;
          if (!this.climbing) {
            if (this.stamina < 10) {
              this.climbExhausted = true;
              this.climbing = false;
              this.triggerGameOver();
              return;
            }
            this.stamina = Math.max(0, this.stamina - 100 / 3);
          }
          this.climbing = true;
          this.climbTimer = 28;
          this.playerVy = 0;
          this.jumpsUsed = 0;
        } else {
          this.playerY = o.y;
          this.playerVy = 0;
          this.onGround = true;
          this.climbing = false;
        }
      } else if (o.kind === 'vent' || o.kind === 'box') {
        // Standing on top of a box/vent is safe; running into its face is a wipeout
        if (this.playerVy >= 0 && prevY <= o.y + 10) {
          this.playerY = o.y;
          this.playerVy = 0;
          this.onGround = true;
          this.jumpsUsed = 0;
        } else {
          this.triggerGameOver();
          return;
        }
      }
    }

    // Regenerate stamina slowly while running on rooftops
    if (this.onGround && !this.climbing) {
      this.stamina = Math.min(100, this.stamina + 0.14);
    }

    // Fall into abyss between buildings
    if (this.playerY - curH > this.height + 20) {
      this.triggerGameOver();
      return;
    }

    // Animate running / flipping & Star Platinum after-image trail
    if (this.onGround && !this.sliding) {
      this.runPhase += 0.28 * (this.speed / 6);
    } else if (!this.onGround && this.jumpsUsed >= 2) {
      this.flipAngle += 0.26;
    }

    const rot = !this.onGround && this.jumpsUsed >= 2 ? this.flipAngle : this.sliding ? -0.95 : 0;
    this.afterImages.unshift({
      x: this.playerX,
      y: this.playerY - curH * 0.5,
      curH,
      rot,
      runPhase: this.runPhase,
      climbing: this.climbing,
      sliding: this.sliding,
      onGround: this.onGround,
      life: 0,
      maxLife: 14
    });
    for (let i = this.afterImages.length - 1; i >= 0; i--) {
      const img = this.afterImages[i];
      img.x -= moveDx;
      img.life++;
      if (img.life >= img.maxLife) {
        this.afterImages.splice(i, 1);
      }
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.life++;
      if (p.life >= p.maxLife) this.particles.splice(i, 1);
    }
  }

  private triggerGameOver(): void {
    this.gameOver = true;
    this.sfx.playGameOver();
    if (!this.recordedGameOver) {
      this.recordedGameOver = true;
      this.userData.incrementStat('parkourTotal');
      this.totalGames = this.userData.getStat('parkourTotal');
      if (this.score >= 1500) this.achievements.trackEvent('tuck_and_roll');
      if (this.score > this.bestScore) {
        this.userData.setHighScore('parkour', this.score);
        this.bestScore = this.score;
      }
    }
  }

  private draw(): void {
    const ctx = this.ctx;
    if (!ctx) return;

    // 1. Site color gradient sky
    const skyGrad = ctx.createLinearGradient(0, 0, this.width, 0);
    skyGrad.addColorStop(0, '#871fc3');
    skyGrad.addColorStop(0.5, '#8e1c98');
    skyGrad.addColorStop(1, '#ae2206');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, this.width, this.height);

    // 2. Multi-layered distant city skylines (far dense metropolis + mid-ground towers)
    const nowSec = performance.now() * 0.001;
    // Far dense skyline with spires and subtle lit window grids
    for (let i = 0; i < this.bgSkyline.length; i++) {
      const s = this.bgSkyline[i];
      const farW = Math.max(26, s.w * 0.85);
      const farH = s.h * 1.28;
      const farX = (s.x * 0.65 + (i * 53) % 140) % (this.width + 120) - 60;
      const farTop = this.height - farH;
      ctx.fillStyle = 'rgba(10, 4, 24, 0.28)';
      ctx.fillRect(farX, farTop, farW, farH);

      // Stepped crown or spire on taller far towers
      if (i % 2 === 0) {
        ctx.fillRect(farX + farW * 0.2, farTop - 12, farW * 0.6, 12);
        ctx.fillRect(farX + farW * 0.48, farTop - 32, 2, 20);
      }
      // Faint distant window speckles
      ctx.fillStyle = 'rgba(255, 220, 180, 0.14)';
      for (let wy = farTop + 10; wy < this.height - 20; wy += 14) {
        for (let wx = farX + 5; wx < farX + farW - 6; wx += 9) {
          if (((wx + wy + i) * 17) % 5 === 0) {
            ctx.fillRect(wx, wy, 4, 6);
          }
        }
      }
    }

    // Mid-ground dark silhouette skyline with rooftop antennas & glowing beacons
    for (let i = 0; i < this.bgSkyline.length; i++) {
      const s = this.bgSkyline[i];
      const topY = this.height - s.h;
      ctx.fillStyle = 'rgba(8, 3, 18, 0.48)';
      ctx.fillRect(s.x, topY, s.w, s.h);

      // Rooftop rim highlight
      ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.fillRect(s.x, topY, s.w, 2);

      // Antenna + blinking red aviation beacon on every 3rd building
      if (i % 3 === 0) {
        const ax = s.x + s.w * 0.5;
        ctx.fillStyle = 'rgba(8, 3, 18, 0.55)';
        ctx.fillRect(ax - 1, topY - 22, 2, 22);
        const blink = 0.4 + 0.6 * Math.abs(Math.sin(nowSec * 2.5 + i));
        ctx.fillStyle = `rgba(248, 113, 113, ${blink.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(ax, topY - 23, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Mid-ground lit window bands
      for (let wy = topY + 12; wy < this.height - 24; wy += 16) {
        for (let wx = s.x + 6; wx < s.x + s.w - 8; wx += 11) {
          const hash = ((Math.floor(wx) * 31 + Math.floor(wy) * 17 + i) % 7);
          if (hash < 2) {
            ctx.fillStyle = hash === 0 ? 'rgba(253, 224, 71, 0.22)' : 'rgba(125, 211, 252, 0.16)';
            ctx.fillRect(wx, wy, 5, 7);
          }
        }
      }
    }

    // 3. Jet-black foreground buildings with gradient roof trim & rooftop details
    for (let bi = 0; bi < this.buildings.length; bi++) {
      const b = this.buildings[bi];
      ctx.fillStyle = '#000000';
      ctx.fillRect(b.x, b.topY, b.w, this.height - b.topY);

      // Rooftop antenna or water tower silhouette on wider buildings
      const roofSeed = Math.floor(b.w) % 3;
      if (roofSeed === 0 && b.w > 120) {
        const tx = b.x + b.w - 46;
        ctx.fillStyle = '#000000';
        ctx.fillRect(tx + 4, b.topY - 14, 2, 14);
        ctx.fillRect(tx + 18, b.topY - 14, 2, 14);
        ctx.fillRect(tx, b.topY - 30, 24, 16);
        ctx.beginPath();
        ctx.moveTo(tx - 2, b.topY - 30);
        ctx.lineTo(tx + 12, b.topY - 40);
        ctx.lineTo(tx + 26, b.topY - 30);
        ctx.closePath();
        ctx.fill();
      } else if (roofSeed === 1) {
        const ax = b.x + 24;
        ctx.fillStyle = '#000000';
        ctx.fillRect(ax, b.topY - 28, 2, 28);
        ctx.fillRect(ax - 5, b.topY - 20, 12, 2);
      }

      // Crisp rooftop edge highlight
      ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
      ctx.fillRect(b.x, b.topY, b.w, 3);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.fillRect(b.x, b.topY + 3, b.w, 4);

      // Detailed windows with warm/cool glow
      for (const win of b.windows) {
        ctx.fillStyle = win.lit ? 'rgba(253, 224, 71, 0.26)' : 'rgba(255, 255, 255, 0.05)';
        ctx.fillRect(b.x + win.rx, b.topY + win.ry, 10, 14);
        if (win.lit) {
          ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
          ctx.fillRect(b.x + win.rx + 1, b.topY + win.ry + 1, 8, 3);
        }
      }
    }

    // 4. Detailed obstacles (vents with spinning fan, climbable walls, coiled springs, varied rooftop units)
    for (const o of this.obstacles) {
      if (o.kind === 'vent') {
        // Overhead hanging duct supports
        ctx.fillStyle = '#09090b';
        ctx.fillRect(o.x + 12, 0, 5, o.y);
        ctx.fillRect(o.x + o.w - 17, 0, 5, o.y);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
        ctx.fillRect(o.x + 12, 0, 1.5, o.y);
        ctx.fillRect(o.x + o.w - 17, 0, 1.5, o.y);

        // Duct body + metallic trim
        ctx.fillStyle = '#0a0a0f';
        ctx.fillRect(o.x, o.y, o.w, o.h);
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.55)';
        ctx.lineWidth = 2;
        ctx.strokeRect(o.x, o.y, o.w, o.h);

        // Hazard warning stripe along bottom edge
        ctx.fillStyle = 'rgba(250, 204, 21, 0.75)';
        for (let sx = o.x + 4; sx < o.x + o.w - 8; sx += 12) {
          ctx.fillRect(sx, o.y + o.h - 4, 6, 3);
        }

        // Louver slats + spinning exhaust fan on right side
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
        ctx.lineWidth = 1.5;
        for (let vy = o.y + 8; vy < o.y + o.h - 8; vy += 8) {
          ctx.beginPath();
          ctx.moveTo(o.x + 8, vy);
          ctx.lineTo(o.x + o.w - 26, vy);
          ctx.stroke();
        }
        const fanCx = o.x + o.w - 14;
        const fanCy = o.y + o.h * 0.48;
        const fanR = Math.min(10, o.h * 0.34);
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.65)';
        ctx.beginPath();
        ctx.arc(fanCx, fanCy, fanR, 0, Math.PI * 2);
        ctx.stroke();
        for (let bIdx = 0; bIdx < 3; bIdx++) {
          const ang = nowSec * 8 + (bIdx * Math.PI * 2) / 3;
          ctx.beginPath();
          ctx.moveTo(fanCx, fanCy);
          ctx.lineTo(fanCx + Math.cos(ang) * (fanR - 1.5), fanCy + Math.sin(ang) * (fanR - 1.5));
          ctx.stroke();
        }
      } else if (o.kind === 'wall') {
        // Textured climbable wall with glowing cyan grip rungs & top cap
        ctx.fillStyle = '#07070c';
        ctx.fillRect(o.x, o.y, o.w, o.h);
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 2;
        ctx.strokeRect(o.x, o.y, o.w, o.h);

        // Subtle brick/panel seams
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
        ctx.lineWidth = 1;
        for (let py = o.y + 18; py < o.y + o.h - 6; py += 18) {
          ctx.beginPath();
          ctx.moveTo(o.x + 2, py);
          ctx.lineTo(o.x + o.w - 2, py);
          ctx.stroke();
        }

        // Illuminated climb rungs on left climbing face
        for (let ry = o.y + 12; ry < o.y + o.h - 4; ry += 14) {
          ctx.fillStyle = '#38bdf8';
          ctx.fillRect(o.x - 3, ry, 7, 3.5);
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(o.x - 2, ry + 0.5, 4, 1.5);
        }
      } else if (o.kind === 'spring') {
        // Coiled launch spring + glowing bounce pad
        ctx.fillStyle = '#0a0a0f';
        ctx.fillRect(o.x + 3, o.y + o.h - 4, o.w - 6, 4);
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 2;
        ctx.beginPath();
        const zigSteps = 4;
        const stepH = Math.max(2, (o.h - 6) / zigSteps);
        ctx.moveTo(o.x + 5, o.y + o.h - 4);
        for (let z = 1; z <= zigSteps; z++) {
          const zx = z % 2 === 1 ? o.x + o.w - 5 : o.x + 5;
          ctx.lineTo(zx, o.y + o.h - 4 - z * stepH);
        }
        ctx.stroke();
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(o.x, o.y, o.w, 5);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(o.x + 2, o.y + 1, o.w - 4, 1.5);
      } else {
        // Varied rooftop obstacles: HVAC unit, industrial crate, or skylight/transformer
        const variant = (Math.floor(o.w) + Math.floor(o.h)) % 3;
        ctx.fillStyle = '#08080c';
        ctx.fillRect(o.x, o.y, o.w, o.h);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.38)';
        ctx.lineWidth = 2;
        ctx.strokeRect(o.x, o.y, o.w, o.h);

        if (variant === 0) {
          // HVAC unit with circular fan grille & side vents
          const cx = o.x + o.w * 0.36;
          const cy = o.y + o.h * 0.5;
          const r = Math.min(o.w, o.h) * 0.32;
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, Math.PI * 2);
          ctx.stroke();
          for (let bIdx = 0; bIdx < 3; bIdx++) {
            const ang = nowSec * 5 + (bIdx * Math.PI * 2) / 3;
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.lineTo(cx + Math.cos(ang) * r, cy + Math.sin(ang) * r);
            ctx.stroke();
          }
          ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
          for (let sy = o.y + 6; sy < o.y + o.h - 6; sy += 6) {
            ctx.fillRect(o.x + o.w * 0.68, sy, o.w * 0.22, 2);
          }
        } else if (variant === 1) {
          // Industrial cargo crate with X-bracing & corner bolts
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(o.x + 4, o.y + 4);
          ctx.lineTo(o.x + o.w - 4, o.y + o.h - 4);
          ctx.moveTo(o.x + o.w - 4, o.y + 4);
          ctx.lineTo(o.x + 4, o.y + o.h - 4);
          ctx.stroke();
          ctx.fillStyle = 'rgba(250, 204, 21, 0.65)';
          ctx.fillRect(o.x + 2, o.y + 2, o.w - 4, 3);
        } else {
          // Rooftop transformer / skylight with glowing status LED
          ctx.fillStyle = 'rgba(56, 189, 248, 0.2)';
          ctx.fillRect(o.x + 4, o.y + 4, o.w - 8, 5);
          ctx.fillStyle = '#22c55e';
          ctx.fillRect(o.x + o.w - 9, o.y + 12, 4, 4);
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(o.x + 5, o.y + 12, Math.max(4, o.w - 18), Math.max(4, o.h - 17));
        }
      }
    }

    // 5. JoJo Star Platinum After-Image Trail
    for (let i = this.afterImages.length - 1; i >= 1; i--) {
      const img = this.afterImages[i];
      const alpha = (1 - img.life / img.maxLife) * 0.55;
      const standColor = i % 2 === 0 ? '#7c3aed' : '#38bdf8';
      this.drawAnimeStickFigure(ctx, img, standColor, '#e879f9', alpha, true);
    }

    // 6. Modern Anime Stick-Figure Runner
    const curH = this.sliding ? this.slideH : this.standH;
    const rot = !this.onGround && this.jumpsUsed >= 2 ? this.flipAngle : this.sliding ? -0.95 : 0;
    this.drawAnimeStickFigure(
      ctx,
      {
        x: this.playerX,
        y: this.playerY - curH * 0.5,
        curH,
        rot,
        runPhase: this.runPhase,
        climbing: this.climbing,
        sliding: this.sliding,
        onGround: this.onGround,
        life: 0,
        maxLife: 1
      },
      '#000000',
      '#a855f7',
      1,
      false
    );

    // 7. Sparks & dust particles
    for (const p of this.particles) {
      ctx.globalAlpha = Math.max(0, 1 - p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x, p.y, 4, 4);
    }
    ctx.globalAlpha = 1;
  }

  private drawAnimeStickFigure(
    ctx: CanvasRenderingContext2D,
    pose: AfterImage,
    bodyColor: string,
    auraColor: string,
    alpha: number,
    isAfterImage: boolean
  ): void {
    ctx.save();
    ctx.globalAlpha = alpha;
    const strideBob = pose.onGround && !pose.sliding ? Math.abs(Math.sin(pose.runPhase)) * -2.2 : 0;
    ctx.translate(pose.x, pose.y + strideBob);
    ctx.rotate(pose.rot);

    if (isAfterImage) {
      ctx.shadowColor = auraColor;
      ctx.shadowBlur = 14;
    }

    ctx.fillStyle = bodyColor;
    ctx.strokeStyle = bodyColor;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const stride = pose.onGround && !pose.sliding ? Math.sin(pose.runPhase) : 0.75;
    const armPhase = pose.climbing ? Math.sin(pose.runPhase * 2) : -stride;
    const flutter = Math.sin(pose.runPhase * 2.2) * 3.5;

    // Flowing anime scarf / headband tails trailing behind
    const scarfColor = isAfterImage ? auraColor : '#f43f5e';
    ctx.strokeStyle = scarfColor;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(1, -11);
    ctx.quadraticCurveTo(-10, -14 + flutter * 0.5, -20, -10 - flutter);
    ctx.stroke();
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(1, -10);
    ctx.quadraticCurveTo(-8, -8 - flutter * 0.4, -16, -4 + flutter * 0.8);
    ctx.stroke();

    // Back arm (slightly dimmer for depth)
    ctx.strokeStyle = bodyColor;
    ctx.lineWidth = 4;
    {
      const a = armPhase * -1;
      const elbowX = 2 + a * 8;
      const elbowY = -1;
      const handX = elbowX + 6 + a * 4;
      const handY = pose.climbing ? -9 : -5;
      ctx.beginPath();
      ctx.moveTo(2, -9);
      ctx.lineTo(elbowX, elbowY);
      ctx.lineTo(handX, handY);
      ctx.stroke();
      if (!isAfterImage) {
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(handX, handY, 2.3, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Back & front two-segment articulated legs with sneakers
    for (const side of [-1, 1]) {
      const s = stride * side;
      const kneeX = -2 + s * 9.5;
      const kneeY = 14 + Math.abs(s) * 2.2;
      const footX = kneeX - Math.max(0, -s) * 6 + s * 6.5;
      const footY = 24;
      ctx.strokeStyle = bodyColor;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(-2, 6);
      ctx.lineTo(kneeX, kneeY);
      ctx.lineTo(footX, footY);
      ctx.stroke();

      if (!isAfterImage) {
        // Stylized parkour sneaker
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(footX - 2, footY - 2.5, 7, 3.5);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(footX - 2, footY + 0.5, 7, 1.5);
      }
    }

    // Athletic tapered anime jacket/torso
    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    ctx.moveTo(-1, -12);
    ctx.lineTo(6.5, -10.5);
    ctx.lineTo(1.5, 6.5);
    ctx.lineTo(-5, 5.5);
    ctx.closePath();
    ctx.fill();

    // Accent chest stripe on main runner
    if (!isAfterImage) {
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(4, -9);
      ctx.lineTo(0, 3);
      ctx.stroke();
    }

    // Head + spiky anime hair silhouette
    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    ctx.arc(4, -18, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(1, -24);
    ctx.lineTo(-7, -29 + flutter * 0.25);
    ctx.lineTo(-2, -21);
    ctx.lineTo(-11, -21 - flutter * 0.2);
    ctx.lineTo(-2, -16);
    ctx.lineTo(6, -26);
    ctx.lineTo(4, -22);
    ctx.closePath();
    ctx.fill();

    // Glowing anime visor / eye-slit on main runner
    if (!isAfterImage) {
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(5.5, -19.5, 5, 2.5);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(7.5, -19, 2, 1.2);
    }

    // Front arm with wrist tape/glove
    ctx.strokeStyle = bodyColor;
    ctx.lineWidth = 4.2;
    {
      const a = armPhase;
      const elbowX = 2 + a * 8;
      const elbowY = -1;
      const handX = elbowX + 6 + a * 4;
      const handY = pose.climbing ? -9 : -5;
      ctx.beginPath();
      ctx.moveTo(2, -9);
      ctx.lineTo(elbowX, elbowY);
      ctx.lineTo(handX, handY);
      ctx.stroke();
      if (!isAfterImage) {
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(handX, handY, 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();
  }

  private loop = (): void => {
    this.update();
    this.draw();
    this.animId = requestAnimationFrame(this.loop);
  };
}
