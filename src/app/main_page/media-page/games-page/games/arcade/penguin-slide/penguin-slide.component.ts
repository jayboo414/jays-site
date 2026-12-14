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
import { isPlatformBrowser } from '@angular/common';
import { GameInstructionsComponent } from '../../../../../../misc/game-instructions/game-instructions.component';
import { MuteButtonComponent } from '../../../../../../misc/mute-button/mute-button.component';
import { SoundEffectsService } from '../../../../../../services/sound-effects.service';
import { UserDataService } from '../../../../../../services/user-data.service';

type ObstacleKind = 'crack' | 'iceberg';

interface Obstacle {
  lane: number; // 0 = left, 1 = center, 2 = right
  z: number;    // 1.0 at horizon -> 0.0 at camera, player is at PLAYER_Z
  kind: ObstacleKind;
  passed: boolean;
}

interface FishPickup {
  lane: number;
  z: number;
  elevated: boolean; // high arc over a crack
  collected: boolean;
}

interface Snowflake {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
}

interface SprayParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
}

const PLAYER_Z = 0.12;
const HORIZON_Y = 185;
const TRACK_BOTTOM_Y = 660;

@Component({
  selector: 'app-penguin-slide',
  standalone: true,
  imports: [GameInstructionsComponent, MuteButtonComponent],
  templateUrl: './penguin-slide.component.html',
  styleUrl: './penguin-slide.component.scss'
})
export class PenguinSlideComponent implements AfterViewInit, OnDestroy {
  @ViewChild('gameCanvas') canvasRef!: ElementRef<HTMLCanvasElement>;

  readonly width = 900;
  readonly height = 660;

  score = 0;
  fishCount = 0;
  bestScore = 0;
  totalGames = 0;
  started = false;
  gameOver = false;
  crashReason = '';
  showInstructions = true;

  private ctx!: CanvasRenderingContext2D;
  private animId = 0;
  private readonly isBrowser: boolean;

  // Lane & movement state (0, 1, 2)
  private targetLane = 1;
  private currentLanePos = 1; // smoothly interpolated 0..2

  // Jump & slide physics
  private jumpY = 0; // height off ground in px (0 = grounded)
  private jumpVel = 0;
  private readonly gravity = 0.95;
  private readonly jumpImpulse = 16.5;

  private slideFrames = 0;
  private readonly slideDuration = 40;
  private fastFalling = false;

  // World scroll & spawning
  private speed = 0.0085; // z units per frame
  private scrollOffset = 0;
  private distanceAccum = 0;
  private spawnCooldown = 25;
  private frameCount = 0;

  private obstacles: Obstacle[] = [];
  private fishes: FishPickup[] = [];
  private snowflakes: Snowflake[] = [];
  private spray: SprayParticle[] = [];

  constructor(
    @Inject(PLATFORM_ID) platformId: Object,
    private userData: UserDataService,
    private sfx: SoundEffectsService
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
    this.showInstructions = !this.userData.shouldSkipInstructions('penguinSlide');
    this.bestScore = this.userData.getHighScore('penguinSlide');
    this.totalGames = this.userData.getStat('penguinSlidePlayed');
  }

  ngAfterViewInit(): void {
    if (!this.isBrowser) {
      return;
    }
    const canvas = this.canvasRef.nativeElement;
    this.ctx = canvas.getContext('2d')!;
    this.initSnow();
    this.draw();
  }

  ngOnDestroy(): void {
    if (this.isBrowser) {
      cancelAnimationFrame(this.animId);
    }
  }

  onInstructionsStart(): void {
    this.showInstructions = false;
  }

  startRun(): void {
    if (this.showInstructions || this.started || this.gameOver) {
      return;
    }
    this.started = true;
    this.totalGames = this.userData.incrementStat('penguinSlidePlayed');
    this.loop();
  }

  resetGame(): void {
    if (this.isBrowser) {
      cancelAnimationFrame(this.animId);
    }
    this.targetLane = 1;
    this.currentLanePos = 1;
    this.jumpY = 0;
    this.jumpVel = 0;
    this.slideFrames = 0;
    this.fastFalling = false;
    this.speed = 0.0085;
    this.scrollOffset = 0;
    this.distanceAccum = 0;
    this.spawnCooldown = 25;
    this.frameCount = 0;
    this.obstacles = [];
    this.fishes = [];
    this.spray = [];
    this.score = 0;
    this.fishCount = 0;
    this.crashReason = '';
    this.gameOver = false;
    this.started = true;
    this.totalGames = this.userData.incrementStat('penguinSlidePlayed');
    this.loop();
  }

  @HostListener('window:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent): void {
    if (this.showInstructions || event.ctrlKey || event.metaKey || event.altKey) {
      return;
    }

    const key = event.key.toLowerCase();
    const isLeft = key === 'a' || key === 'arrowleft';
    const isRight = key === 'd' || key === 'arrowright';
    const isUp = key === 'w' || key === 'arrowup';
    const isDown = key === 's' || key === 'arrowdown';
    const isSpaceOrEnter = key === ' ' || key === 'enter';

    if (!isLeft && !isRight && !isUp && !isDown && !isSpaceOrEnter) {
      return;
    }
    event.preventDefault();

    if (this.gameOver) {
      if (isSpaceOrEnter) {
        this.resetGame();
      }
      return;
    }

    if (!this.started) {
      this.startRun();
      if (isLeft) this.moveLane(-1);
      else if (isRight) this.moveLane(1);
      else if (isUp) this.triggerJump();
      else if (isDown) this.triggerSlide();
      return;
    }

    if (isLeft) {
      this.moveLane(-1);
    } else if (isRight) {
      this.moveLane(1);
    } else if (isUp) {
      this.triggerJump();
    } else if (isDown) {
      this.triggerSlide();
    }
  }

  private touchStartX = 0;
  private touchStartY = 0;

  onTouchStart(e: TouchEvent): void {
    const t = e.touches[0];
    if (!t) return;
    this.touchStartX = t.clientX;
    this.touchStartY = t.clientY;
  }

  onTouchEnd(e: TouchEvent): void {
    if (this.showInstructions || this.gameOver) return;
    const t = e.changedTouches[0];
    if (!t) return;
    const dx = t.clientX - this.touchStartX;
    const dy = t.clientY - this.touchStartY;
    if (!this.started) {
      this.startRun();
    }
    if (Math.hypot(dx, dy) < 20) return;
    if (Math.abs(dx) > Math.abs(dy)) {
      this.moveLane(dx > 0 ? 1 : -1);
    } else if (dy < 0) {
      this.triggerJump();
    } else {
      this.triggerSlide();
    }
  }

  moveLane(delta: number): void {
    const next = Math.max(0, Math.min(2, this.targetLane + delta));
    if (next !== this.targetLane) {
      this.targetLane = next;
      this.sfx.playMove();
    }
  }

  triggerJump(): void {
    // Allow jumping from ground or cancelling a belly slide directly into a jump
    if (this.jumpY <= 2) {
      this.slideFrames = 0;
      this.fastFalling = false;
      this.jumpY = 1;
      this.jumpVel = this.jumpImpulse;
      this.sfx.playJump();
    }
  }

  triggerSlide(): void {
    const canPlaySfx = this.slideFrames < this.slideDuration - 6;
    if (this.jumpY > 2) {
      // Subway Surfers fast-fall into slide
      this.fastFalling = true;
      this.jumpVel = Math.min(this.jumpVel, -20);
      this.slideFrames = this.slideDuration;
    } else {
      this.slideFrames = this.slideDuration;
    }
    if (canPlaySfx) {
      this.sfx.playWoosh();
    }
  }

  private loop = (): void => {
    this.update();
    this.draw();
    if (!this.gameOver) {
      this.animId = requestAnimationFrame(this.loop);
    }
  };

  private update(): void {
    this.frameCount++;

    // Gradually ramp speed up like Subway Surfers
    this.speed = Math.min(0.0185, 0.0085 + this.frameCount * 0.0000024);
    this.scrollOffset = (this.scrollOffset + this.speed * 10) % 1;

    // Distance points
    this.distanceAccum += this.speed * 42;
    if (this.distanceAccum >= 1) {
      const pts = Math.floor(this.distanceAccum);
      this.distanceAccum -= pts;
      this.addScore(pts);
    }

    // Smooth lane interpolation
    this.currentLanePos += (this.targetLane - this.currentLanePos) * 0.26;
    if (Math.abs(this.targetLane - this.currentLanePos) < 0.005) {
      this.currentLanePos = this.targetLane;
    }

    // Jump physics
    if (this.jumpY > 0 || this.jumpVel > 0) {
      this.jumpY += this.jumpVel;
      this.jumpVel -= this.fastFalling ? this.gravity * 2.4 : this.gravity;
      if (this.jumpY <= 0) {
        this.jumpY = 0;
        this.jumpVel = 0;
        this.fastFalling = false;
      }
    }

    // Slide timer & ice spray particles
    if (this.slideFrames > 0 && this.jumpY === 0) {
      this.slideFrames--;
      if (this.frameCount % 2 === 0) {
        const px = this.getLaneScreenX(this.currentLanePos, PLAYER_Z);
        const py = this.getScreenY(PLAYER_Z);
        this.spray.push({
          x: px + (Math.random() - 0.5) * 32,
          y: py - 4,
          vx: (Math.random() - 0.5) * 3.2,
          vy: -1.2 - Math.random() * 2.2,
          life: 16
        });
      }
    }

    // Spawn waves of obstacles & fish
    this.spawnCooldown--;
    if (this.spawnCooldown <= 0) {
      this.spawnWave();
      // Spacing tightens slightly as speed rises, keeping plenty of reaction time
      const baseFrames = Math.round(0.46 / this.speed);
      this.spawnCooldown = Math.max(30, baseFrames + Math.floor(Math.random() * 14));
    }

    // Move obstacles & check collisions
    const hitWindowHalf = 0.032;
    for (const obs of this.obstacles) {
      obs.z -= this.speed;

      if (!obs.passed && obs.z < PLAYER_Z - hitWindowHalf) {
        obs.passed = true;
        this.addScore(10);
      }

      if (Math.abs(obs.z - PLAYER_Z) <= hitWindowHalf) {
        const sameLane = Math.abs(this.currentLanePos - obs.lane) < 0.38;
        if (sameLane) {
          if (obs.kind === 'crack') {
            // Must jump over ice cracks
            if (this.jumpY < 34) {
              this.triggerGameOver('Fell into an ice crack! Press W / ↑ to jump.');
              return;
            }
          } else if (obs.kind === 'iceberg') {
            // Must slide under overhanging icebergs
            const isSlidingLow = this.slideFrames > 0 && this.jumpY < 16;
            if (!isSlidingLow) {
              this.triggerGameOver('Hit an overhanging iceberg! Press S / ↓ to slide.');
              return;
            }
          }
        }
      }
    }
    this.obstacles = this.obstacles.filter((o) => o.z > -0.15);

    // Move fish collectibles & check pickups
    for (const f of this.fishes) {
      f.z -= this.speed;
      if (!f.collected && Math.abs(f.z - PLAYER_Z) <= 0.045) {
        const sameLane = Math.abs(this.currentLanePos - f.lane) < 0.42;
        const heightOk = f.elevated ? this.jumpY >= 32 : this.jumpY < 55;
        if (sameLane && heightOk) {
          f.collected = true;
          this.fishCount++;
          this.addScore(25);
          this.sfx.playScore();
        }
      }
    }
    this.fishes = this.fishes.filter((f) => !f.collected && f.z > -0.12);

    // Update snow & spray particles
    this.updateSnow();
    for (const p of this.spray) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.18;
      p.life--;
    }
    this.spray = this.spray.filter((p) => p.life > 0);
  }

  private spawnWave(): void {
    // Choose 1, 2, or 3 lanes to populate. Even when 3 lanes have obstacles,
    // every crack can be jumped and every iceberg can be slid under, so it's always solvable!
    const roll = Math.random();
    const count = roll < 0.32 ? 1 : roll < 0.8 ? 2 : 3;

    const lanes = [0, 1, 2].sort(() => Math.random() - 0.5);
    const chosenLanes = lanes.slice(0, count);
    const freeLanes = lanes.slice(count);

    for (const lane of chosenLanes) {
      const kind: ObstacleKind = Math.random() < 0.5 ? 'crack' : 'iceberg';
      this.obstacles.push({
        lane,
        z: 1.02,
        kind,
        passed: false
      });

      // Occasionally place a bonus fish right over a crack or under an iceberg!
      if (Math.random() < 0.42) {
        this.fishes.push({
          lane,
          z: 1.02,
          elevated: kind === 'crack',
          collected: false
        });
      }
    }

    // Sometimes spawn a line of 3 fish along an open lane (Subway Surfers coin trail!)
    if (freeLanes.length > 0 && Math.random() < 0.65) {
      const fishLane = freeLanes[0];
      for (let i = 0; i < 3; i++) {
        this.fishes.push({
          lane: fishLane,
          z: 0.94 + i * 0.065,
          elevated: false,
          collected: false
        });
      }
    }
  }

  private addScore(points: number): void {
    this.score += points;
    if (this.score > this.bestScore) {
      this.bestScore = this.score;
      this.userData.setHighScore('penguinSlide', this.bestScore);
    }
  }

  private triggerGameOver(reason: string): void {
    if (!this.gameOver) {
      this.gameOver = true;
      this.crashReason = reason;
      this.sfx.playGameOver();
    }
  }

  // --- Perspective projection helpers ---
  // z = 1 is far horizon, z = 0 is bottom of canvas.
  // Non-linear depth curve makes perspective feel natural (objects accelerate visually as they approach).
  private depthFactor(z: number): number {
    const clamped = Math.max(-0.15, Math.min(1, z));
    return Math.pow(Math.max(0, 1 - clamped), 1.85);
  }

  private getScreenY(z: number): number {
    const t = this.depthFactor(z);
    return HORIZON_Y + t * (TRACK_BOTTOM_Y - HORIZON_Y);
  }

  private getTrackHalfWidth(z: number): number {
    const t = this.depthFactor(z);
    const farHalf = 52;
    const nearHalf = 365;
    return farHalf + t * (nearHalf - farHalf);
  }

  private getScale(z: number): number {
    const t = this.depthFactor(z);
    return 0.16 + t * 0.98;
  }

  // lanePos: 0 = left lane center, 1 = middle lane center, 2 = right lane center
  private getLaneScreenX(lanePos: number, z: number): number {
    const centerX = this.width / 2;
    const halfW = this.getTrackHalfWidth(z);
    const laneWidth = (halfW * 2) / 3;
    return centerX + (lanePos - 1) * laneWidth;
  }

  // --- Rendering ---
  private draw(): void {
    const ctx = this.ctx;
    if (!ctx) {
      return;
    }

    this.drawSkyAndMountains(ctx);
    this.drawIceTrack(ctx);

    // Sort world items back-to-front (largest z first) so foreground overlaps background cleanly
    type RenderItem =
      | { kind: 'obstacle'; z: number; obs: Obstacle }
      | { kind: 'fish'; z: number; fish: FishPickup }
      | { kind: 'penguin'; z: number };

    const items: RenderItem[] = [
      ...this.obstacles.map((obs) => ({ kind: 'obstacle' as const, z: obs.z, obs })),
      ...this.fishes.map((fish) => ({ kind: 'fish' as const, z: fish.z, fish })),
      { kind: 'penguin' as const, z: PLAYER_Z }
    ];

    items.sort((a, b) => b.z - a.z);

    for (const item of items) {
      if (item.kind === 'obstacle') {
        if (item.obs.kind === 'crack') {
          this.drawIceCrack(ctx, item.obs);
        } else {
          this.drawOverhangingIceberg(ctx, item.obs);
        }
      } else if (item.kind === 'fish') {
        this.drawFish(ctx, item.fish);
      } else {
        this.drawSpray(ctx);
        this.drawPenguinRunner(ctx);
      }
    }

    this.drawSnow(ctx);
  }

  private drawSkyAndMountains(ctx: CanvasRenderingContext2D): void {
    // Deep arctic twilight sky
    const sky = ctx.createLinearGradient(0, 0, 0, HORIZON_Y);
    sky.addColorStop(0, '#091526');
    sky.addColorStop(0.55, '#163554');
    sky.addColorStop(1, '#4ea3c8');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, this.width, HORIZON_Y + 2);

    // Subtle aurora borealis ribbon
    const aurora = ctx.createLinearGradient(120, 20, this.width - 120, 110);
    aurora.addColorStop(0, 'rgba(135, 31, 195, 0)');
    aurora.addColorStop(0.35, 'rgba(72, 239, 178, 0.22)');
    aurora.addColorStop(0.65, 'rgba(142, 28, 152, 0.25)');
    aurora.addColorStop(1, 'rgba(135, 31, 195, 0)');
    ctx.fillStyle = aurora;
    ctx.beginPath();
    ctx.moveTo(60, 75);
    ctx.quadraticCurveTo(this.width * 0.35, 18, this.width * 0.55, 65);
    ctx.quadraticCurveTo(this.width * 0.78, 110, this.width - 50, 45);
    ctx.lineTo(this.width - 50, 95);
    ctx.quadraticCurveTo(this.width * 0.78, 145, this.width * 0.55, 100);
    ctx.quadraticCurveTo(this.width * 0.35, 55, 60, 110);
    ctx.closePath();
    ctx.fill();

    // Distant jagged snow-capped mountains along horizon
    const peaks = [
      [0, 185], [75, 105], [150, 165], [240, 88], [335, 162],
      [415, 115], [485, 155], [575, 82], [675, 158], [765, 98],
      [845, 152], [900, 118], [900, 185]
    ];
    ctx.fillStyle = '#244d6e';
    ctx.beginPath();
    ctx.moveTo(0, HORIZON_Y);
    for (const [px, py] of peaks) {
      ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();

    // Snow caps highlight
    ctx.fillStyle = '#dff5ff';
    const snowCaps = [
      [75, 105, 52, 130, 96, 128],
      [240, 88, 208, 122, 272, 122],
      [575, 82, 540, 120, 610, 120],
      [765, 98, 738, 126, 792, 126]
    ];
    for (const [tx, ty, lx, ly, rx, ry] of snowCaps) {
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.lineTo(lx, ly);
      ctx.lineTo(tx, ly - 6);
      ctx.lineTo(rx, ry);
      ctx.closePath();
      ctx.fill();
    }
  }

  private drawIceTrack(ctx: CanvasRenderingContext2D): void {
    // Outer snowy tundra banks left & right of track
    const groundGrad = ctx.createLinearGradient(0, HORIZON_Y, 0, this.height);
    groundGrad.addColorStop(0, '#9bd7f0');
    groundGrad.addColorStop(1, '#dff6ff');
    ctx.fillStyle = groundGrad;
    ctx.fillRect(0, HORIZON_Y, this.width, this.height - HORIZON_Y);

    const cx = this.width / 2;
    const farHalf = this.getTrackHalfWidth(1);
    const nearHalf = this.getTrackHalfWidth(0);

    // Main 3-lane glacier track surface
    const trackGrad = ctx.createLinearGradient(0, HORIZON_Y, 0, TRACK_BOTTOM_Y);
    trackGrad.addColorStop(0, '#5bb7de');
    trackGrad.addColorStop(0.5, '#8ad5f5');
    trackGrad.addColorStop(1, '#bceaff');

    ctx.fillStyle = trackGrad;
    ctx.beginPath();
    ctx.moveTo(cx - farHalf, HORIZON_Y);
    ctx.lineTo(cx + farHalf, HORIZON_Y);
    ctx.lineTo(cx + nearHalf, TRACK_BOTTOM_Y);
    ctx.lineTo(cx - nearHalf, TRACK_BOTTOM_Y);
    ctx.closePath();
    ctx.fill();

    // Raised snow curb borders along left and right edges of track
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(cx - farHalf, HORIZON_Y);
    ctx.lineTo(cx - nearHalf, TRACK_BOTTOM_Y);
    ctx.moveTo(cx + farHalf, HORIZON_Y);
    ctx.lineTo(cx + nearHalf, TRACK_BOTTOM_Y);
    ctx.stroke();

    // Horizontal scrolling ice-sheet seams for forward motion cue
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.42)';
    ctx.lineWidth = 2;
    const numRows = 10;
    for (let i = 0; i < numRows; i++) {
      const z = ((i + (1 - this.scrollOffset)) / numRows);
      if (z <= 0 || z >= 1) continue;
      const y = this.getScreenY(z);
      const hw = this.getTrackHalfWidth(z);
      ctx.beginPath();
      ctx.moveTo(cx - hw, y);
      ctx.lineTo(cx + hw, y);
      ctx.stroke();
    }

    // Two lane-divider lines separating the 3 lanes
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
    ctx.lineWidth = 3;
    ctx.setLineDash([16, 14]);
    ctx.lineDashOffset = this.scrollOffset * 30;

    for (const divFrac of [-1 / 3, 1 / 3]) {
      ctx.beginPath();
      ctx.moveTo(cx + farHalf * divFrac, HORIZON_Y);
      ctx.lineTo(cx + nearHalf * divFrac, TRACK_BOTTOM_Y);
      ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.lineDashOffset = 0;
  }

  private drawIceCrack(ctx: CanvasRenderingContext2D, obs: Obstacle): void {
    if (obs.z > 1 || obs.z < -0.1) return;

    const x = this.getLaneScreenX(obs.lane, obs.z);
    const y = this.getScreenY(obs.z);
    const laneW = (this.getTrackHalfWidth(obs.z) * 2) / 3;
    const scale = this.getScale(obs.z);

    const halfW = laneW * 0.44;
    const halfH = Math.max(4, 18 * scale);

    ctx.save();
    ctx.translate(x, y);

    // Outer icy fracture rim
    ctx.fillStyle = '#e8fbff';
    ctx.beginPath();
    ctx.moveTo(-halfW - 4 * scale, 0);
    ctx.lineTo(-halfW * 0.6, -halfH * 1.15);
    ctx.lineTo(-halfW * 0.15, -halfH * 0.75);
    ctx.lineTo(halfW * 0.28, -halfH * 1.2);
    ctx.lineTo(halfW * 0.72, -halfH * 0.8);
    ctx.lineTo(halfW + 4 * scale, 0);
    ctx.lineTo(halfW * 0.65, halfH * 1.15);
    ctx.lineTo(halfW * 0.18, halfH * 0.78);
    ctx.lineTo(-halfW * 0.3, halfH * 1.22);
    ctx.lineTo(-halfW * 0.75, halfH * 0.85);
    ctx.closePath();
    ctx.fill();

    // Deep freezing water abyss inside the crack
    ctx.fillStyle = '#061a2e';
    ctx.strokeStyle = '#38c6f4';
    ctx.lineWidth = Math.max(1.5, 2.5 * scale);
    ctx.beginPath();
    ctx.moveTo(-halfW, 0);
    ctx.lineTo(-halfW * 0.58, -halfH * 0.85);
    ctx.lineTo(-halfW * 0.14, -halfH * 0.48);
    ctx.lineTo(halfW * 0.26, -halfH * 0.9);
    ctx.lineTo(halfW * 0.7, -halfH * 0.52);
    ctx.lineTo(halfW, 0);
    ctx.lineTo(halfW * 0.62, halfH * 0.85);
    ctx.lineTo(halfW * 0.16, halfH * 0.5);
    ctx.lineTo(-halfW * 0.28, halfH * 0.92);
    ctx.lineTo(-halfW * 0.72, halfH * 0.56);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }

  private drawOverhangingIceberg(ctx: CanvasRenderingContext2D, obs: Obstacle): void {
    if (obs.z > 1 || obs.z < -0.1) return;

    const x = this.getLaneScreenX(obs.lane, obs.z);
    const y = this.getScreenY(obs.z);
    const laneW = (this.getTrackHalfWidth(obs.z) * 2) / 3;
    const scale = this.getScale(obs.z);

    const halfW = laneW * 0.47;
    const pillarW = Math.max(5, 15 * scale);
    const clearanceH = 38 * scale; // Open slide tunnel underneath!
    const archTopH = 128 * scale;

    ctx.save();
    ctx.translate(x, y);

    // Shadow cast on the ice below the iceberg arch
    ctx.fillStyle = 'rgba(10, 45, 75, 0.28)';
    ctx.beginPath();
    ctx.ellipse(0, 0, halfW * 0.92, Math.max(4, 12 * scale), 0, 0, Math.PI * 2);
    ctx.fill();

    // Left & right ice support pillars
    ctx.fillStyle = '#9be0ff';
    ctx.strokeStyle = '#3b95c4';
    ctx.lineWidth = Math.max(1.5, 2.5 * scale);

    // Left pillar
    ctx.beginPath();
    ctx.rect(-halfW, -archTopH * 0.75, pillarW, archTopH * 0.75);
    ctx.fill();
    ctx.stroke();

    // Right pillar
    ctx.beginPath();
    ctx.rect(halfW - pillarW, -archTopH * 0.75, pillarW, archTopH * 0.75);
    ctx.fill();
    ctx.stroke();

    // Massive overhanging glacier block at head height (with slide gap below)
    const blockGrad = ctx.createLinearGradient(0, -archTopH, 0, -clearanceH);
    blockGrad.addColorStop(0, '#ffffff');
    blockGrad.addColorStop(0.55, '#d4f2ff');
    blockGrad.addColorStop(1, '#79c9f0');

    ctx.fillStyle = blockGrad;
    ctx.strokeStyle = '#2d82b5';
    ctx.lineWidth = Math.max(1.5, 3 * scale);

    ctx.beginPath();
    ctx.moveTo(-halfW - 4 * scale, -clearanceH);
    ctx.lineTo(-halfW, -archTopH * 0.82);
    ctx.lineTo(-halfW * 0.42, -archTopH);
    ctx.lineTo(0, -archTopH * 0.9);
    ctx.lineTo(halfW * 0.48, -archTopH * 1.04);
    ctx.lineTo(halfW, -archTopH * 0.8);
    ctx.lineTo(halfW + 4 * scale, -clearanceH);
    // Jagged icicles hanging along the underside above the slide gap
    ctx.lineTo(halfW * 0.65, -clearanceH);
    ctx.lineTo(halfW * 0.5, -clearanceH + 11 * scale);
    ctx.lineTo(halfW * 0.32, -clearanceH);
    ctx.lineTo(0, -clearanceH + 13 * scale);
    ctx.lineTo(-halfW * 0.3, -clearanceH);
    ctx.lineTo(-halfW * 0.52, -clearanceH + 10 * scale);
    ctx.lineTo(-halfW * 0.68, -clearanceH);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Crystalline facet highlight
    ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.beginPath();
    ctx.moveTo(-halfW * 0.42, -archTopH);
    ctx.lineTo(0, -archTopH * 0.9);
    ctx.lineTo(-halfW * 0.15, -clearanceH - 12 * scale);
    ctx.lineTo(-halfW * 0.65, -clearanceH - 10 * scale);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  private drawFish(ctx: CanvasRenderingContext2D, fish: FishPickup): void {
    if (fish.z > 1 || fish.z < -0.08) return;

    const x = this.getLaneScreenX(fish.lane, fish.z);
    const groundY = this.getScreenY(fish.z);
    const scale = this.getScale(fish.z);
    const bob = Math.sin(this.frameCount * 0.12 + fish.z * 12) * 4 * scale;
    const elevation = (fish.elevated ? 56 : 18) * scale;
    const y = groundY - elevation + bob;

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    // Shadow on ice
    ctx.fillStyle = 'rgba(0, 35, 65, 0.22)';
    ctx.beginPath();
    ctx.ellipse(0, (elevation - bob) / Math.max(0.15, scale), 14, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Golden-orange arctic fish collectible
    ctx.fillStyle = '#ffb703';
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 2;

    // Tail fin
    ctx.beginPath();
    ctx.moveTo(-12, 0);
    ctx.lineTo(-21, -8);
    ctx.lineTo(-21, 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Body
    ctx.beginPath();
    ctx.ellipse(2, 0, 14, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Eye
    ctx.fillStyle = '#000000';
    ctx.beginPath();
    ctx.arc(9, -2, 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  private drawPenguinRunner(ctx: CanvasRenderingContext2D): void {
    const groundX = this.getLaneScreenX(this.currentLanePos, PLAYER_Z);
    const groundY = this.getScreenY(PLAYER_Z);
    const isSliding = this.slideFrames > 0 && this.jumpY < 16;
    const laneTilt = (this.targetLane - this.currentLanePos) * 0.28;

    // Ground shadow (shrinks when jumping high)
    const shadowScale = Math.max(0.45, 1 - this.jumpY / 190);
    ctx.fillStyle = 'rgba(8, 30, 52, 0.34)';
    ctx.beginPath();
    ctx.ellipse(
      groundX,
      groundY + 4,
      (isSliding ? 34 : 28) * shadowScale,
      10 * shadowScale,
      0,
      0,
      Math.PI * 2
    );
    ctx.fill();

    ctx.save();
    ctx.translate(groundX, groundY - this.jumpY);
    ctx.rotate(laneTilt);

    if (isSliding) {
      // Belly-sliding pose: flat, low, streamlined penguin zooming on its belly!
      // Orange feet sticking out behind
      ctx.fillStyle = '#ff8c00';
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(-14, 2, 7, 10, -0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(14, 2, 7, 10, 0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // White belly peeking under
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(0, -7, 29, 12, 0, 0, Math.PI * 2);
      ctx.fill();

      // Flattened dark penguin back
      ctx.fillStyle = '#141820';
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(0, -11, 27, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Swept-back flippers
      ctx.fillStyle = '#1f2633';
      ctx.beginPath();
      ctx.ellipse(-28, -9, 10, 4.5, -0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(28, -9, 10, 4.5, 0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Head tilted forward with orange beak tip peeking ahead
      ctx.fillStyle = '#ff8c00';
      ctx.beginPath();
      ctx.moveTo(-5, -23);
      ctx.lineTo(0, -30);
      ctx.lineTo(5, -23);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#141820';
      ctx.beginPath();
      ctx.ellipse(0, -18, 15, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else {
      // Upright waddling / jumping penguin (seen from behind)
      const waddle = this.started && this.jumpY === 0 ? Math.sin(this.frameCount * 0.34) : 0;
      ctx.rotate(waddle * 0.08);

      // Waddling orange webbed feet
      const leftFootY = this.jumpY > 0 ? -4 : -2 - Math.max(0, waddle * 7);
      const rightFootY = this.jumpY > 0 ? -4 : -2 - Math.max(0, -waddle * 7);

      ctx.fillStyle = '#ff8c00';
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(-12, leftFootY, 9, 5.5, -0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.ellipse(12, rightFootY, 9, 5.5, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Flippers (raised high when jumping!)
      const flipperAngle = this.jumpY > 0 ? 0.85 : 0.38 + waddle * 0.14;
      ctx.fillStyle = '#1d2330';

      ctx.save();
      ctx.translate(-24, -38);
      ctx.rotate(flipperAngle);
      ctx.beginPath();
      ctx.ellipse(0, 10, 6, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      ctx.save();
      ctx.translate(24, -38);
      ctx.rotate(-flipperAngle);
      ctx.beginPath();
      ctx.ellipse(0, 10, 6, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Plump black penguin body
      ctx.fillStyle = '#141820';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(0, -32, 24, 28, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Subtle white side-hip trim visible from 3/4 back
      ctx.fillStyle = '#f2f7fb';
      ctx.beginPath();
      ctx.ellipse(-17, -26, 4.5, 15, 0.18, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(17, -26, 4.5, 15, -0.18, 0, Math.PI * 2);
      ctx.fill();

      // Cute tail tuft
      ctx.fillStyle = '#141820';
      ctx.beginPath();
      ctx.moveTo(-7, -8);
      ctx.lineTo(0, -1);
      ctx.lineTo(7, -8);
      ctx.closePath();
      ctx.fill();

      // Head
      ctx.fillStyle = '#141820';
      ctx.beginPath();
      ctx.arc(0, -63, 17, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Cozy site-gradient scarf around neck!
      const scarfGrad = ctx.createLinearGradient(-18, -50, 18, -50);
      scarfGrad.addColorStop(0, '#871fc3');
      scarfGrad.addColorStop(0.5, '#8e1c98');
      scarfGrad.addColorStop(1, '#ae2206');
      ctx.fillStyle = scarfGrad;
      ctx.beginPath();
      ctx.roundRect(-18, -53, 36, 8, 4);
      ctx.fill();
      ctx.stroke();

      // Trailing scarf tail fluttering behind
      const flutter = Math.sin(this.frameCount * 0.4) * 3;
      ctx.beginPath();
      ctx.moveTo(6, -47);
      ctx.lineTo(14 + flutter, -31);
      ctx.lineTo(6 + flutter, -30);
      ctx.lineTo(1, -47);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    ctx.restore();
  }

  private drawSpray(ctx: CanvasRenderingContext2D): void {
    for (const p of this.spray) {
      const alpha = Math.max(0, p.life / 16);
      ctx.fillStyle = `rgba(235, 250, 255, ${alpha})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private initSnow(): void {
    this.snowflakes = Array.from({ length: 48 }, () => ({
      x: Math.random() * this.width,
      y: Math.random() * this.height,
      r: 1.5 + Math.random() * 2.5,
      vx: -0.5 + Math.random() * 1,
      vy: 1.1 + Math.random() * 1.8
    }));
  }

  private updateSnow(): void {
    for (const s of this.snowflakes) {
      s.x += s.vx;
      s.y += s.vy;
      if (s.y > this.height) {
        s.y = -4;
        s.x = Math.random() * this.width;
      }
      if (s.x < 0) s.x = this.width;
      if (s.x > this.width) s.x = 0;
    }
  }

  private drawSnow(ctx: CanvasRenderingContext2D): void {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
    for (const s of this.snowflakes) {
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
