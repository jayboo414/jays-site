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
import { AchievementsService } from '../../../../../../services/achievements.service';
import { UserDataService } from '../../../../../../services/user-data.service';

type ObstacleKind = 'crack' | 'iceberg' | 'log' | 'pillar' | 'snowman';

interface SectionDef {
  name: string;
  difficulty: 'Easy' | 'Medium' | 'Hard' | 'Extreme';
  minScore: number;
  baseSpeed: number;
  spacingFactor: number;
  maxObstacles: number;
  badgeColor: string;
}

const SECTIONS: SectionDef[] = [
  { name: 'Frozen Meadow', difficulty: 'Easy', minScore: 0, baseSpeed: 0.008, spacingFactor: 0.50, maxObstacles: 2, badgeColor: '#22c55e' },
  { name: 'Crystal Canyon', difficulty: 'Medium', minScore: 400, baseSpeed: 0.0094, spacingFactor: 0.46, maxObstacles: 2, badgeColor: '#eab308' },
  { name: 'Blizzard Gauntlet', difficulty: 'Hard', minScore: 1000, baseSpeed: 0.011, spacingFactor: 0.42, maxObstacles: 3, badgeColor: '#f97316' },
  { name: 'Avalanche Peak', difficulty: 'Extreme', minScore: 1800, baseSpeed: 0.0128, spacingFactor: 0.38, maxObstacles: 3, badgeColor: '#ef4444' }
];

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
  simpleStyle = false;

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
  private currentSectionIndex = 0;
  private sectionBannerFrames = 0;

  private obstacles: Obstacle[] = [];
  private fishes: FishPickup[] = [];
  private snowflakes: Snowflake[] = [];
  private spray: SprayParticle[] = [];

  constructor(
    @Inject(PLATFORM_ID) platformId: Object,
    private userData: UserDataService,
    private sfx: SoundEffectsService,
    private achievements: AchievementsService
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
    this.currentSectionIndex = 0;
    this.sectionBannerFrames = 90;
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

  get currentSection(): SectionDef {
    return SECTIONS[this.currentSectionIndex] ?? SECTIONS[0];
  }

  private update(): void {
    this.frameCount++;

    // Advance section based on score
    let nextIdx = 0;
    for (let i = SECTIONS.length - 1; i >= 0; i--) {
      if (this.score >= SECTIONS[i].minScore) {
        nextIdx = i;
        break;
      }
    }
    if (nextIdx !== this.currentSectionIndex) {
      this.currentSectionIndex = nextIdx;
      this.sectionBannerFrames = 110;
    }
    if (this.sectionBannerFrames > 0) {
      this.sectionBannerFrames--;
    }

    // Ramp speed gradually within current section
    const sec = this.currentSection;
    this.speed = Math.min(0.0165, sec.baseSpeed + this.frameCount * 0.0000005);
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
      const baseFrames = Math.round(sec.spacingFactor / this.speed);
      this.spawnCooldown = Math.max(24, baseFrames + Math.floor(Math.random() * 12));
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
            if (this.jumpY < 34) {
              this.triggerGameOver('Fell into an ice crack! Press W / ↑ to jump.');
              return;
            }
          } else if (obs.kind === 'log') {
            if (this.jumpY < 32) {
              this.triggerGameOver('Tripped on a frozen log! Press W / ↑ to jump.');
              return;
            }
          } else if (obs.kind === 'iceberg') {
            const isSlidingLow = this.slideFrames > 0 && this.jumpY < 16;
            if (!isSlidingLow) {
              this.triggerGameOver('Hit an overhanging iceberg! Press S / ↓ to slide.');
              return;
            }
          } else if (obs.kind === 'pillar') {
            this.triggerGameOver('Crashed into a crystal ice pillar! Switch lanes with A / D or ← / →.');
            return;
          } else if (obs.kind === 'snowman') {
            this.triggerGameOver('Bumped into a giant snowman! Switch lanes with A / D or ← / →.');
            return;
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
    const secIdx = this.currentSectionIndex;
    const roll = Math.random();
    let count = 1;
    if (secIdx === 0) {
      count = roll < 0.45 ? 1 : 2;
    } else if (secIdx === 1) {
      count = roll < 0.28 ? 1 : 2;
    } else if (secIdx === 2) {
      count = roll < 0.18 ? 1 : roll < 0.72 ? 2 : 3;
    } else {
      count = roll < 0.12 ? 1 : roll < 0.58 ? 2 : 3;
    }

    const lanes = [0, 1, 2].sort(() => Math.random() - 0.5);
    const chosenLanes = lanes.slice(0, count);
    const freeLanes = lanes.slice(count);

    // Pool of obstacle kinds per difficulty section
    const pool: ObstacleKind[] =
      secIdx === 0
        ? ['crack', 'iceberg', 'snowman']
        : secIdx === 1
          ? ['crack', 'iceberg', 'log', 'snowman', 'pillar']
          : ['crack', 'iceberg', 'log', 'pillar', 'snowman'];

    let solidCount = 0;
    for (const lane of chosenLanes) {
      let kind = pool[Math.floor(Math.random() * pool.length)];
      // Never block all 3 lanes with undodgeable solid obstacles ('pillar' / 'snowman')
      const isSolid = kind === 'pillar' || kind === 'snowman';
      if (isSolid && solidCount >= 2) {
        kind = Math.random() < 0.5 ? 'crack' : 'iceberg';
      }
      if (kind === 'pillar' || kind === 'snowman') {
        solidCount++;
      }

      this.obstacles.push({
        lane,
        z: 1.02,
        kind,
        passed: false
      });

      if ((kind === 'crack' || kind === 'log' || kind === 'iceberg') && Math.random() < 0.42) {
        this.fishes.push({
          lane,
          z: 1.02,
          elevated: kind === 'crack' || kind === 'log',
          collected: false
        });
      }
    }

    // Sometimes spawn a line of 3 fish along an open lane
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
    if (this.score >= 4000) this.achievements.trackEvent('cold_as_ice');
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

  toggleSimpleStyle(event?: Event): void {
    event?.stopPropagation();
    this.simpleStyle = !this.simpleStyle;
    this.draw();
  }

  // --- Rendering ---
  private draw(): void {
    const ctx = this.ctx;
    if (!ctx) {
      return;
    }

    if (this.simpleStyle) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, this.width, this.height);
    } else {
      this.drawSkyAndMountains(ctx);
      this.drawIceTrack(ctx);
    }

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
        if (this.simpleStyle) {
          this.drawSimpleObstacle(ctx, item.obs);
        } else if (item.obs.kind === 'crack') {
          this.drawIceCrack(ctx, item.obs);
        } else if (item.obs.kind === 'iceberg') {
          this.drawOverhangingIceberg(ctx, item.obs);
        } else if (item.obs.kind === 'log') {
          this.drawFrozenLog(ctx, item.obs);
        } else if (item.obs.kind === 'pillar') {
          this.drawIcePillar(ctx, item.obs);
        } else {
          this.drawSnowmanObstacle(ctx, item.obs);
        }
      } else if (item.kind === 'fish') {
        if (!this.simpleStyle) {
          this.drawFish(ctx, item.fish);
        }
      } else if (this.simpleStyle) {
        this.drawSimpleBall(ctx);
      } else {
        this.drawSpray(ctx);
        this.drawPenguinRunner(ctx);
      }
    }

    if (!this.simpleStyle) {
      this.drawSnow(ctx);
    }

    // Section transition banner
    if (this.started && this.sectionBannerFrames > 0 && !this.gameOver) {
      const sec = this.currentSection;
      const alpha = Math.min(1, this.sectionBannerFrames / 20);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      ctx.strokeStyle = sec.badgeColor;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(this.width * 0.5 - 190, 22, 380, 52, 12);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = sec.badgeColor;
      ctx.font = '900 13px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`SECTION ${this.currentSectionIndex + 1} • ${sec.difficulty.toUpperCase()}`, this.width * 0.5, 42);

      ctx.fillStyle = '#ffffff';
      ctx.font = '900 20px sans-serif';
      ctx.fillText(sec.name, this.width * 0.5, 65);
      ctx.restore();
    }
  }

  private drawSimpleObstacle(ctx: CanvasRenderingContext2D, obs: Obstacle): void {
    if (obs.z > 1 || obs.z < -0.1) return;
    const x = this.getLaneScreenX(obs.lane, obs.z);
    const y = this.getScreenY(obs.z);
    const laneW = (this.getTrackHalfWidth(obs.z) * 2) / 3;
    const scale = this.getScale(obs.z);
    const halfW = laneW * 0.45;

    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = '#000000';
    if (obs.kind === 'crack') {
      const crackH = Math.max(4, 14 * scale);
      ctx.fillRect(-halfW, -crackH * 0.6, halfW * 2, crackH);
    } else if (obs.kind === 'log') {
      const h = Math.max(6, 18 * scale);
      ctx.beginPath();
      ctx.roundRect(-halfW, -h, halfW * 2, h, 4);
      ctx.fill();
    } else if (obs.kind === 'pillar') {
      ctx.beginPath();
      ctx.moveTo(-halfW * 0.65, 0);
      ctx.lineTo(0, -110 * scale);
      ctx.lineTo(halfW * 0.65, 0);
      ctx.closePath();
      ctx.fill();
    } else if (obs.kind === 'snowman') {
      ctx.beginPath();
      ctx.arc(0, -24 * scale, 22 * scale, 0, Math.PI * 2);
      ctx.arc(0, -56 * scale, 15 * scale, 0, Math.PI * 2);
      ctx.fill();
    } else {
      const pillarW = Math.max(6, 16 * scale);
      const clearanceH = 38 * scale;
      const archTopH = 128 * scale;
      ctx.fillRect(-halfW, -archTopH * 0.85, pillarW, archTopH * 0.85);
      ctx.fillRect(halfW - pillarW, -archTopH * 0.85, pillarW, archTopH * 0.85);
      ctx.fillRect(-halfW, -archTopH, halfW * 2, archTopH - clearanceH);
    }
    ctx.restore();
  }

  private drawFrozenLog(ctx: CanvasRenderingContext2D, obs: Obstacle): void {
    if (obs.z > 1 || obs.z < -0.1) return;
    const x = this.getLaneScreenX(obs.lane, obs.z);
    const y = this.getScreenY(obs.z);
    const laneW = (this.getTrackHalfWidth(obs.z) * 2) / 3;
    const scale = this.getScale(obs.z);
    const halfW = laneW * 0.44;
    const logH = Math.max(8, 22 * scale);

    ctx.save();
    ctx.translate(x, y);

    // Shadow
    ctx.fillStyle = 'rgba(15, 35, 65, 0.25)';
    ctx.beginPath();
    ctx.ellipse(0, 3 * scale, halfW * 1.02, logH * 0.35, 0, 0, Math.PI * 2);
    ctx.fill();

    // Bark gradient
    const logGrad = ctx.createLinearGradient(0, -logH, 0, 0);
    logGrad.addColorStop(0, '#92400e');
    logGrad.addColorStop(0.5, '#78350f');
    logGrad.addColorStop(1, '#451a03');
    ctx.fillStyle = logGrad;
    ctx.strokeStyle = '#290f02';
    ctx.lineWidth = Math.max(1.2, 2 * scale);
    ctx.beginPath();
    ctx.roundRect(-halfW, -logH, halfW * 2, logH, logH * 0.45);
    ctx.fill();
    ctx.stroke();

    // Frost / snow cap on top of log
    ctx.fillStyle = '#e0f2fe';
    ctx.beginPath();
    ctx.roundRect(-halfW * 0.9, -logH, halfW * 1.8, logH * 0.38, 4);
    ctx.fill();
    ctx.restore();
  }

  private drawIcePillar(ctx: CanvasRenderingContext2D, obs: Obstacle): void {
    if (obs.z > 1 || obs.z < -0.1) return;
    const x = this.getLaneScreenX(obs.lane, obs.z);
    const y = this.getScreenY(obs.z);
    const laneW = (this.getTrackHalfWidth(obs.z) * 2) / 3;
    const scale = this.getScale(obs.z);
    const halfW = laneW * 0.38;
    const h = 115 * scale;

    ctx.save();
    ctx.translate(x, y);

    // Shadow
    ctx.fillStyle = 'rgba(15, 35, 65, 0.28)';
    ctx.beginPath();
    ctx.ellipse(0, 4 * scale, halfW * 1.1, 10 * scale, 0, 0, Math.PI * 2);
    ctx.fill();

    // Left sunlit crystal facet
    const leftGrad = ctx.createLinearGradient(-halfW, -h, 0, 0);
    leftGrad.addColorStop(0, '#e0f2fe');
    leftGrad.addColorStop(1, '#38bdf8');
    ctx.fillStyle = leftGrad;
    ctx.beginPath();
    ctx.moveTo(-halfW, 0);
    ctx.lineTo(-halfW * 0.6, -h * 0.72);
    ctx.lineTo(0, -h);
    ctx.lineTo(0, 0);
    ctx.closePath();
    ctx.fill();

    // Right shaded crystal facet
    const rightGrad = ctx.createLinearGradient(0, -h, halfW, 0);
    rightGrad.addColorStop(0, '#7dd3fc');
    rightGrad.addColorStop(1, '#0284c7');
    ctx.fillStyle = rightGrad;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -h);
    ctx.lineTo(halfW * 0.65, -h * 0.65);
    ctx.lineTo(halfW, 0);
    ctx.closePath();
    ctx.fill();

    // Crisp outline
    ctx.strokeStyle = '#0c4a6e';
    ctx.lineWidth = Math.max(1.2, 2.2 * scale);
    ctx.beginPath();
    ctx.moveTo(-halfW, 0);
    ctx.lineTo(-halfW * 0.6, -h * 0.72);
    ctx.lineTo(0, -h);
    ctx.lineTo(halfW * 0.65, -h * 0.65);
    ctx.lineTo(halfW, 0);
    ctx.closePath();
    ctx.stroke();
    ctx.restore();
  }

  private drawSnowmanObstacle(ctx: CanvasRenderingContext2D, obs: Obstacle): void {
    if (obs.z > 1 || obs.z < -0.1) return;
    const x = this.getLaneScreenX(obs.lane, obs.z);
    const y = this.getScreenY(obs.z);
    const scale = this.getScale(obs.z);

    ctx.save();
    ctx.translate(x, y);

    // Shadow
    ctx.fillStyle = 'rgba(15, 35, 65, 0.25)';
    ctx.beginPath();
    ctx.ellipse(0, 4 * scale, 32 * scale, 9 * scale, 0, 0, Math.PI * 2);
    ctx.fill();

    // Snowballs (bottom + middle + head)
    const bodyGrad = ctx.createRadialGradient(-6 * scale, -30 * scale, 3 * scale, 0, -25 * scale, 32 * scale);
    bodyGrad.addColorStop(0, '#ffffff');
    bodyGrad.addColorStop(1, '#cbd5e1');
    ctx.fillStyle = bodyGrad;
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = Math.max(1.1, 2 * scale);

    for (const [cy, r] of [[-22, 25], [-52, 18], [-76, 13]] as const) {
      ctx.beginPath();
      ctx.arc(0, cy * scale, r * scale, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Red scarf
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(-14 * scale, -64 * scale, 28 * scale, 7 * scale);

    // Carrot nose & coal eyes
    ctx.fillStyle = '#f97316';
    ctx.beginPath();
    ctx.moveTo(0, -76 * scale);
    ctx.lineTo(12 * scale, -74 * scale);
    ctx.lineTo(0, -72 * scale);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(-5 * scale, -80 * scale, 2.1 * scale, 0, Math.PI * 2);
    ctx.arc(5 * scale, -80 * scale, 2.1 * scale, 0, Math.PI * 2);
    ctx.fill();

    // Top hat
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(-14 * scale, -88 * scale, 28 * scale, 4 * scale);
    ctx.fillRect(-9 * scale, -104 * scale, 18 * scale, 16 * scale);
    ctx.restore();
  }

  private drawSimpleBall(ctx: CanvasRenderingContext2D): void {
    const groundX = this.getLaneScreenX(this.currentLanePos, PLAYER_Z);
    const groundY = this.getScreenY(PLAYER_Z);
    const isSliding = this.slideFrames > 0 && this.jumpY < 16;

    ctx.save();
    ctx.translate(groundX, groundY - this.jumpY);
    ctx.fillStyle = '#000000';
    ctx.beginPath();
    if (isSliding) {
      ctx.ellipse(0, -12, 24, 12, 0, 0, Math.PI * 2);
    } else {
      ctx.arc(0, -28, 24, 0, Math.PI * 2);
    }
    ctx.fill();
    ctx.restore();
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

    // Far misty alpine range
    ctx.fillStyle = '#193757';
    ctx.beginPath();
    ctx.moveTo(0, HORIZON_Y);
    for (const [px, py] of [
      [0, 185], [60, 118], [135, 152], [215, 76], [305, 148],
      [395, 92], [475, 150], [565, 68], [660, 145], [745, 86],
      [830, 140], [900, 102], [900, 185]
    ]) {
      ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();

    // Mid-ground shaded ridges with sunlit snow faces & cool shadowed faces
    const midPeaks: [number, number, number, number, number, number][] = [
      [95, 102, 20, 185, 175, 185],
      [285, 84, 195, 185, 375, 185],
      [485, 98, 400, 185, 570, 185],
      [685, 78, 590, 185, 785, 185],
      [840, 108, 765, 185, 900, 185]
    ];
    for (const [tx, ty, lx, ly, rx, ry] of midPeaks) {
      // Sunlit left slope
      const litGrad = ctx.createLinearGradient(lx, ty, tx, ly);
      litGrad.addColorStop(0, '#f0f9ff');
      litGrad.addColorStop(0.55, '#bae6fd');
      litGrad.addColorStop(1, '#3876a8');
      ctx.fillStyle = litGrad;
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.lineTo(lx, ly);
      ctx.lineTo(tx + 10, ly);
      ctx.closePath();
      ctx.fill();

      // Shadowed right slope
      const darkGrad = ctx.createLinearGradient(tx, ty, rx, ry);
      darkGrad.addColorStop(0, '#7dd3fc');
      darkGrad.addColorStop(0.3, '#244d73');
      darkGrad.addColorStop(1, '#122c47');
      ctx.fillStyle = darkGrad;
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.lineTo(tx + 10, ly);
      ctx.lineTo(rx, ry);
      ctx.closePath();
      ctx.fill();
    }

    // Soft glacial valley mist along the horizon
    const mist = ctx.createLinearGradient(0, HORIZON_Y - 34, 0, HORIZON_Y);
    mist.addColorStop(0, 'rgba(224, 242, 254, 0)');
    mist.addColorStop(1, 'rgba(224, 242, 254, 0.45)');
    ctx.fillStyle = mist;
    ctx.fillRect(0, HORIZON_Y - 34, this.width, 34);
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

    // Scenic Polar Bears & Seals on the snowy tundra banks (UI only)
    this.drawSidePolarBear(ctx, 84, 345, 0.72, 1);
    this.drawSideSeal(ctx, 132, 470, 0.9, 1);
    this.drawSideSeal(ctx, this.width - 122, 330, 0.75, -1);
    this.drawSidePolarBear(ctx, this.width - 82, 455, 0.92, -1);
  }

  private drawSidePolarBear(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    scale: number,
    facing: 1 | -1
  ): void {
    const bob = Math.sin(this.frameCount * 0.06 + x) * 1.8;
    ctx.save();
    ctx.translate(x, y + bob);
    ctx.scale(facing * scale, scale);

    // Snow shadow
    ctx.fillStyle = 'rgba(15, 45, 75, 0.22)';
    ctx.beginPath();
    ctx.ellipse(0, 18, 28, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    // Chunky legs
    ctx.fillStyle = '#e2e8f0';
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(-20, 4, 11, 14, 5);
    ctx.roundRect(4, 4, 11, 14, 5);
    ctx.fill();
    ctx.stroke();

    // Fluffy cream-white body
    ctx.fillStyle = '#fffdf7';
    ctx.beginPath();
    ctx.ellipse(-4, -2, 24, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Head & snout
    ctx.beginPath();
    ctx.arc(17, -11, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(27, -9, 6, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Rounded ear, dark nose & eye
    ctx.beginPath();
    ctx.arc(11, -21, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(31, -10, 2.2, 0, Math.PI * 2);
    ctx.arc(21, -13, 1.8, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  private drawSideSeal(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    scale: number,
    facing: 1 | -1
  ): void {
    const bob = Math.sin(this.frameCount * 0.08 + y) * 1.5;
    ctx.save();
    ctx.translate(x, y + bob);
    ctx.scale(facing * scale, scale);

    // Shadow
    ctx.fillStyle = 'rgba(15, 45, 75, 0.2)';
    ctx.beginPath();
    ctx.ellipse(0, 12, 24, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Tail flippers
    ctx.fillStyle = '#64748b';
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(-22, 4, 8, 4.5, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Plump silver-grey seal body
    const sealGrad = ctx.createLinearGradient(0, -14, 0, 10);
    sealGrad.addColorStop(0, '#cbd5e1');
    sealGrad.addColorStop(1, '#64748b');
    ctx.fillStyle = sealGrad;
    ctx.beginPath();
    ctx.ellipse(-2, 0, 20, 11, -0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Head propped up looking at the track
    ctx.beginPath();
    ctx.arc(14, -9, 9.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Side flipper
    ctx.fillStyle = '#94a3b8';
    ctx.beginPath();
    ctx.ellipse(4, 6, 7, 3.5, 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Glossy dark eye & nose
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(17, -11, 2.2, 0, Math.PI * 2);
    ctx.arc(23, -8, 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(16.4, -11.6, 0.8, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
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

    const halfW = laneW * 0.48;
    const pillarW = Math.max(6, 17 * scale);
    const clearanceH = 38 * scale; // Open slide tunnel underneath!
    const archTopH = 142 * scale;

    ctx.save();
    ctx.translate(x, y);

    // Shadow cast on the ice below the Great Wall gate
    ctx.fillStyle = 'rgba(10, 45, 75, 0.24)';
    ctx.beginPath();
    ctx.ellipse(0, 0, halfW * 0.94, Math.max(4, 12 * scale), 0, 0, Math.PI * 2);
    ctx.fill();

    // Translucent Game of Thrones Great Wall North style ice buttresses
    const pillarGrad = ctx.createLinearGradient(0, -archTopH, 0, 0);
    pillarGrad.addColorStop(0, 'rgba(224, 242, 254, 0.62)');
    pillarGrad.addColorStop(0.5, 'rgba(125, 211, 252, 0.48)');
    pillarGrad.addColorStop(1, 'rgba(14, 165, 233, 0.58)');
    ctx.fillStyle = pillarGrad;
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.72)';
    ctx.lineWidth = Math.max(1.4, 2.2 * scale);

    ctx.beginPath();
    ctx.rect(-halfW, -archTopH * 0.86, pillarW, archTopH * 0.86);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.rect(halfW - pillarW, -archTopH * 0.86, pillarW, archTopH * 0.86);
    ctx.fill();
    ctx.stroke();

    // Towering Translucent Great Wall Battlements & Ice Masonry over the slide tunnel
    const wallGrad = ctx.createLinearGradient(0, -archTopH, 0, -clearanceH);
    wallGrad.addColorStop(0, 'rgba(240, 249, 255, 0.72)');
    wallGrad.addColorStop(0.45, 'rgba(147, 197, 253, 0.52)');
    wallGrad.addColorStop(1, 'rgba(56, 189, 248, 0.64)');

    ctx.fillStyle = wallGrad;
    ctx.strokeStyle = 'rgba(186, 230, 253, 0.85)';
    ctx.lineWidth = Math.max(1.5, 2.4 * scale);

    const merlonW = halfW * 0.28;
    const battlementY = -archTopH;
    const parapetY = -archTopH * 0.86;

    ctx.beginPath();
    ctx.moveTo(-halfW - 4 * scale, -clearanceH);
    ctx.lineTo(-halfW, battlementY);
    ctx.lineTo(-halfW + merlonW, battlementY);
    ctx.lineTo(-halfW + merlonW, parapetY);
    ctx.lineTo(-merlonW * 0.5, parapetY);
    ctx.lineTo(-merlonW * 0.5, battlementY);
    ctx.lineTo(merlonW * 0.5, battlementY);
    ctx.lineTo(merlonW * 0.5, parapetY);
    ctx.lineTo(halfW - merlonW, parapetY);
    ctx.lineTo(halfW - merlonW, battlementY);
    ctx.lineTo(halfW, battlementY);
    ctx.lineTo(halfW + 4 * scale, -clearanceH);
    // Jagged translucent icicles hanging over the tunnel
    ctx.lineTo(halfW * 0.62, -clearanceH);
    ctx.lineTo(halfW * 0.48, -clearanceH + 11 * scale);
    ctx.lineTo(halfW * 0.3, -clearanceH);
    ctx.lineTo(0, -clearanceH + 13 * scale);
    ctx.lineTo(-halfW * 0.28, -clearanceH);
    ctx.lineTo(-halfW * 0.5, -clearanceH + 10 * scale);
    ctx.lineTo(-halfW * 0.66, -clearanceH);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Translucent ice-block masonry seams & diagonal glacial fracture veins
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.42)';
    ctx.lineWidth = Math.max(1, 1.4 * scale);
    const midWallY = (parapetY - clearanceH) * 0.5 - clearanceH * 0.1;
    ctx.beginPath();
    ctx.moveTo(-halfW * 0.9, midWallY);
    ctx.lineTo(halfW * 0.9, midWallY);
    ctx.moveTo(-halfW * 0.35, parapetY);
    ctx.lineTo(-halfW * 0.2, -clearanceH - 6 * scale);
    ctx.moveTo(halfW * 0.3, parapetY);
    ctx.lineTo(halfW * 0.15, -clearanceH - 8 * scale);
    ctx.stroke();

    // Crystalline northern light sheen
    ctx.fillStyle = 'rgba(255, 255, 255, 0.32)';
    ctx.beginPath();
    ctx.moveTo(-halfW * 0.55, parapetY);
    ctx.lineTo(-halfW * 0.05, parapetY);
    ctx.lineTo(-halfW * 0.25, -clearanceH - 6 * scale);
    ctx.lineTo(-halfW * 0.72, -clearanceH - 6 * scale);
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
      // Studio Ghibli style belly-sliding chubby penguin
      // Soft rounded tangerine feet trailing behind
      ctx.fillStyle = '#fb923c';
      ctx.strokeStyle = '#2c2420';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(-14, 2, 7.5, 9.5, -0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(14, 2, 7.5, 9.5, 0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Warm cream-ivory Ghibli belly
      ctx.fillStyle = '#fff9eb';
      ctx.beginPath();
      ctx.ellipse(0, -7, 30, 12.5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Soft painterly slate-indigo Ghibli plumage
      const ghibliBack = ctx.createRadialGradient(-6, -15, 4, 0, -11, 28);
      ghibliBack.addColorStop(0, '#64748b');
      ghibliBack.addColorStop(0.55, '#334155');
      ghibliBack.addColorStop(1, '#1e293b');
      ctx.fillStyle = ghibliBack;
      ctx.strokeStyle = '#2c2420';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(0, -11, 28, 12.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Chubby rounded Ghibli flippers
      ctx.fillStyle = '#334155';
      ctx.beginPath();
      ctx.ellipse(-28, -9, 10, 5, -0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(28, -9, 10, 5, 0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Warm honey-orange rounded beak peeking ahead
      ctx.fillStyle = '#fb923c';
      ctx.beginPath();
      ctx.moveTo(-4.5, -23);
      ctx.quadraticCurveTo(0, -32, 4.5, -23);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Plump Ghibli head
      ctx.fillStyle = '#334155';
      ctx.beginPath();
      ctx.ellipse(0, -18, 15.5, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else {
      // Upright waddling / jumping Studio Ghibli chubby penguin
      const waddle = this.started && this.jumpY === 0 ? Math.sin(this.frameCount * 0.34) : 0;
      ctx.rotate(waddle * 0.08);

      // Soft rounded tangerine feet
      const leftFootY = this.jumpY > 0 ? -4 : -2 - Math.max(0, waddle * 7);
      const rightFootY = this.jumpY > 0 ? -4 : -2 - Math.max(0, -waddle * 7);

      ctx.fillStyle = '#fb923c';
      ctx.strokeStyle = '#2c2420';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(-12, leftFootY, 9.5, 6, -0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.ellipse(12, rightFootY, 9.5, 6, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Plump rounded Ghibli flippers
      const flipperAngle = this.jumpY > 0 ? 0.85 : 0.36 + waddle * 0.14;
      ctx.fillStyle = '#334155';

      ctx.save();
      ctx.translate(-24, -38);
      ctx.rotate(flipperAngle);
      ctx.beginPath();
      ctx.ellipse(0, 10, 6.5, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      ctx.save();
      ctx.translate(24, -38);
      ctx.rotate(-flipperAngle);
      ctx.beginPath();
      ctx.ellipse(0, 10, 6.5, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Soft painterly Totoro/Ghibli pear-shaped body
      const bodyGrad = ctx.createRadialGradient(-8, -42, 6, 0, -32, 32);
      bodyGrad.addColorStop(0, '#64748b');
      bodyGrad.addColorStop(0.55, '#334155');
      bodyGrad.addColorStop(1, '#1e293b');
      ctx.fillStyle = bodyGrad;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(0, -31, 25, 29, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Warm cream-ivory Ghibli belly & fluffy chest trim
      ctx.fillStyle = '#fff9eb';
      ctx.beginPath();
      ctx.ellipse(-17, -26, 5, 15, 0.18, 0, Math.PI * 2);
      ctx.ellipse(17, -26, 5, 15, -0.18, 0, Math.PI * 2);
      ctx.fill();

      // Cute fluffy tail tuft
      ctx.fillStyle = '#334155';
      ctx.beginPath();
      ctx.moveTo(-7, -7);
      ctx.quadraticCurveTo(0, 2, 7, -7);
      ctx.closePath();
      ctx.fill();

      // Chubby Studio Ghibli Head
      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      ctx.arc(0, -62, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Rosy Ghibli blush cheeks + soulful eyes with twin catchlights
      ctx.fillStyle = 'rgba(251, 113, 133, 0.58)';
      ctx.beginPath();
      ctx.ellipse(-12, -59, 4, 2.5, 0, 0, Math.PI * 2);
      ctx.ellipse(12, -59, 4, 2.5, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#fff9eb';
      ctx.beginPath();
      ctx.arc(-9, -64, 4, 0, Math.PI * 2);
      ctx.arc(9, -64, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#2c2420';
      ctx.beginPath();
      ctx.arc(-9, -64, 2.2, 0, Math.PI * 2);
      ctx.arc(9, -64, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(-9.8, -64.8, 0.9, 0, Math.PI * 2);
      ctx.arc(8.2, -64.8, 0.9, 0, Math.PI * 2);
      ctx.fill();

      // Cozy Ghibli crimson-amber knit scarf
      const scarfGrad = ctx.createLinearGradient(-18, -49, 18, -49);
      scarfGrad.addColorStop(0, '#f43f5e');
      scarfGrad.addColorStop(1, '#fb923c');
      ctx.fillStyle = scarfGrad;
      ctx.beginPath();
      ctx.roundRect(-18, -51, 36, 8, 4);
      ctx.fill();
      ctx.stroke();

      const flutter = Math.sin(this.frameCount * 0.4) * 3.5;
      ctx.beginPath();
      ctx.moveTo(6, -45);
      ctx.lineTo(14 + flutter, -29);
      ctx.lineTo(6 + flutter, -28);
      ctx.lineTo(1, -45);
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
