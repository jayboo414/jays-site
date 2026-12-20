import { CommonModule, isPlatformBrowser } from '@angular/common';
import {
  AfterViewInit,
  Component,
  ElementRef,
  HostListener,
  Inject,
  OnDestroy,
  OnInit,
  PLATFORM_ID,
  ViewChild,
} from '@angular/core';
import { GameInstructionsComponent } from '../../../../../../misc/game-instructions/game-instructions.component';
import { MuteButtonComponent } from '../../../../../../misc/mute-button/mute-button.component';
import { SoundEffectsService } from '../../../../../../services/sound-effects.service';
import { UserDataService } from '../../../../../../services/user-data.service';
import { AchievementsService } from '../../../../../../services/achievements.service';

type RaceMode = '1v1' | 'solo';

interface TrackPoint {
  x: number;
  y: number;
  tx: number;
  ty: number;
  nx: number;
  ny: number;
}

interface Car {
  id: 1 | 2;
  name: string;
  bodyColor: string;
  stripeColor: string;
  x: number;
  y: number;
  angle: number;
  speed: number;
  lap: number;
  nextSector: number; // 1 -> 2 -> 3 -> 0
  lastNearestIdx: number;
}

interface SceneryTree {
  x: number;
  y: number;
}

interface ExhaustPuff {
  x: number;
  y: number;
  life: number;
}

const ARENA_W = 420;
const ARENA_H = 240;
const TRACK_SAMPLES = 320;
const TRACK_HALF_W = 21;
const CAR_RADIUS = 4.5;
const MAX_FWD_SPEED = 92;
const MAX_REV_SPEED = MAX_FWD_SPEED * 0.5;
const ACCEL = 150;
const FRICTION = 2.6;
const TURN_RATE = 3.4;
const TARGET_LAPS = 3;
const SOLO_BEST_KEY = 'racing_solo_best_ms';

@Component({
  selector: 'app-racing',
  standalone: true,
  imports: [CommonModule, GameInstructionsComponent, MuteButtonComponent],
  templateUrl: './racing.component.html',
  styleUrl: './racing.component.scss',
})
export class RacingComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('raceCanvas', { static: true }) canvasRef!: ElementRef<HTMLCanvasElement>;

  showInstructions = true;
  mode: RaceMode = '1v1';
  winnerText = '';
  elapsedMs = 0;
  bestSoloMs = 0;
  gamesPlayed = 0;
  p1Wins = 0;
  p2Wins = 0;

  p1Lap = 1;
  p2Lap = 1;
  readonly targetLaps = TARGET_LAPS;

  private ctx?: CanvasRenderingContext2D;
  private track: TrackPoint[] = [];
  private trees: SceneryTree[] = [];
  private puffs: ExhaustPuff[] = [];
  private cars: Car[] = [];
  private keys = new Set<string>();
  private raceStartMs = 0;
  private raceStarted = false;
  private isFinished = false;
  private animFrameId: number | null = null;
  private lastTime = 0;
  private readonly isBrowser: boolean;

  constructor(
    @Inject(PLATFORM_ID) platformId: Object,
    private soundEffects: SoundEffectsService,
    private userData: UserDataService,
    private achievements: AchievementsService
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  ngOnInit(): void {
    this.showInstructions = !this.userData.shouldSkipInstructions('racing');
    this.bestSoloMs = this.userData.getHighScore(SOLO_BEST_KEY);
    this.gamesPlayed = this.userData.getStat('racingPlayed');
    this.p1Wins = this.userData.getStat('racingP1Wins');
    this.p2Wins = this.userData.getStat('racingP2Wins');
    this.newRace(this.mode);
  }

  ngAfterViewInit(): void {
    if (!this.isBrowser) return;
    const canvas = this.canvasRef.nativeElement;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    this.ctx = ctx;
    this.ctx.imageSmoothingEnabled = false;
    this.lastTime = performance.now();
    this.loop(this.lastTime);
  }

  ngOnDestroy(): void {
    if (this.animFrameId !== null && this.isBrowser) {
      cancelAnimationFrame(this.animFrameId);
    }
  }

  onInstructionsStart(): void {
    this.showInstructions = false;
  }

  setMode(nextMode: RaceMode): void {
    if (this.mode === nextMode && !this.isFinished) return;
    this.newRace(nextMode);
  }

  newRace(mode: RaceMode = this.mode): void {
    this.mode = mode;
    this.winnerText = '';
    this.isFinished = false;
    this.raceStarted = false;
    this.elapsedMs = 0;
    this.puffs = [];
    this.keys.clear();

    this.generateRandomLoop();
    this.spawnCars();
    this.spawnTrees();
  }

  // ---------- Random Closed-Loop Track Generator ----------

  private generateRandomLoop(): void {
    const numCtrl = 18;
    const cx = ARENA_W / 2;
    const cy = ARENA_H / 2;
    const rxBase = ARENA_W * 0.43;
    const ryBase = ARENA_H * 0.41;
    const padX = TRACK_HALF_W + 10;
    const padY = TRACK_HALF_W + 10;

    const ctrl: { x: number; y: number }[] = [];
    const rotOffset = Math.random() * Math.PI * 2;
    for (let i = 0; i < numCtrl; i++) {
      const theta = rotOffset + (i / numCtrl) * Math.PI * 2;
      // Alternate inward chicanes and outward sweeps to create more turns across the full screen
      const radialScale =
        i % 2 === 0
          ? 0.56 + Math.random() * 0.24
          : 0.88 + Math.random() * 0.24;
      const px = Math.max(padX, Math.min(ARENA_W - padX, cx + Math.cos(theta) * rxBase * radialScale));
      const py = Math.max(padY, Math.min(ARENA_H - padY, cy + Math.sin(theta) * ryBase * radialScale));
      ctrl.push({ x: px, y: py });
    }

    const raw: { x: number; y: number }[] = [];
    for (let s = 0; s < TRACK_SAMPLES; s++) {
      const tGlobal = (s / TRACK_SAMPLES) * numCtrl;
      const idx = Math.floor(tGlobal);
      const t = tGlobal - idx;
      const p0 = ctrl[(idx - 1 + numCtrl) % numCtrl];
      const p1 = ctrl[idx % numCtrl];
      const p2 = ctrl[(idx + 1) % numCtrl];
      const p3 = ctrl[(idx + 2) % numCtrl];
      raw.push({
        x: this.catmullRom(p0.x, p1.x, p2.x, p3.x, t),
        y: this.catmullRom(p0.y, p1.y, p2.y, p3.y, t),
      });
    }

    this.track = raw.map((pt, i) => {
      const prev = raw[(i - 1 + TRACK_SAMPLES) % TRACK_SAMPLES];
      const next = raw[(i + 1) % TRACK_SAMPLES];
      const dx = next.x - prev.x;
      const dy = next.y - prev.y;
      const len = Math.hypot(dx, dy) || 1;
      const tx = dx / len;
      const ty = dy / len;
      return { x: pt.x, y: pt.y, tx, ty, nx: -ty, ny: tx };
    });
  }

  private catmullRom(p0: number, p1: number, p2: number, p3: number, t: number): number {
    const t2 = t * t;
    const t3 = t2 * t;
    return (
      0.5 *
      (2 * p1 +
        (-p0 + p2) * t +
        (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 +
        (-p0 + 3 * p1 - 3 * p2 + p3) * t3)
    );
  }

  private spawnCars(): void {
    const startPt = this.track[0];
    const startAngle = Math.atan2(startPt.ty, startPt.tx);
    const backX = startPt.x - startPt.tx * 8;
    const backY = startPt.y - startPt.ty * 8;

    this.cars = [
      {
        id: 1,
        name: 'PLAYER 1',
        bodyColor: '#ef4444',
        stripeColor: '#ffffff',
        x: backX + startPt.nx * (this.mode === '1v1' ? -7 : 0),
        y: backY + startPt.ny * (this.mode === '1v1' ? -7 : 0),
        angle: startAngle,
        speed: 0,
        lap: 1,
        nextSector: 1,
        lastNearestIdx: 0,
      },
    ];

    if (this.mode === '1v1') {
      this.cars.push({
        id: 2,
        name: 'PLAYER 2',
        bodyColor: '#3b82f6',
        stripeColor: '#fde047',
        x: backX + startPt.nx * 7,
        y: backY + startPt.ny * 7,
        angle: startAngle,
        speed: 0,
        lap: 1,
        nextSector: 1,
        lastNearestIdx: 0,
      });
    }

    this.p1Lap = 1;
    this.p2Lap = 1;
  }

  private spawnTrees(): void {
    this.trees = [];
    for (let i = 0; i < 45; i++) {
      const tx = 10 + Math.random() * (ARENA_W - 20);
      const ty = 10 + Math.random() * (ARENA_H - 20);
      const { dist } = this.findNearestTrackPoint(tx, ty);
      if (dist > TRACK_HALF_W + 12) {
        this.trees.push({ x: Math.round(tx), y: Math.round(ty) });
      }
    }
  }

  // ---------- Keyboard Controls ----------

  @HostListener('window:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent): void {
    if (this.showInstructions) return;
    const k = event.key.toLowerCase();
    if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
      event.preventDefault();
      if (!this.raceStarted && !this.isFinished) {
        this.raceStarted = true;
        this.raceStartMs = performance.now();
      }
      this.keys.add(k);
    }
  }

  @HostListener('window:keyup', ['$event'])
  onKeyUp(event: KeyboardEvent): void {
    this.keys.delete(event.key.toLowerCase());
  }

  setTouchKey(k: string, pressed: boolean): void {
    if (this.showInstructions) return;
    if (pressed) {
      if (!this.raceStarted && !this.isFinished) {
        this.raceStarted = true;
        this.raceStartMs = performance.now();
      }
      this.keys.add(k);
    } else {
      this.keys.delete(k);
    }
  }

  // ---------- Physics & Lap Logic ----------

  private loop = (now: number): void => {
    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
    this.lastTime = now;

    if (!this.showInstructions && !this.isFinished) {
      if (this.raceStarted) {
        this.elapsedMs = Math.round(now - this.raceStartMs);
      }
      this.updatePhysics(dt);
    }

    this.render();
    this.animFrameId = requestAnimationFrame(this.loop);
  };

  private updatePhysics(dt: number): void {
    // Determine 2nd-place car in 1v1 for 10% catch-up speed boost
    let secondPlaceId: 1 | 2 | null = null;
    if (this.mode === '1v1' && this.cars.length === 2) {
      const getProg = (c: Car) => {
        const sectorDone = c.nextSector === 0 ? 3 : c.nextSector - 1;
        return (c.lap - 1) * 4 + sectorDone + (c.lastNearestIdx / TRACK_SAMPLES);
      };
      const p1 = getProg(this.cars[0]);
      const p2 = getProg(this.cars[1]);
      if (Math.abs(p1 - p2) > 0.02) {
        secondPlaceId = p1 < p2 ? 1 : 2;
      }
    }

    for (const car of this.cars) {
      let fwd = false;
      let rev = false;
      let left = false;
      let right = false;

      if (this.mode === 'solo') {
        fwd = this.keys.has('w') || this.keys.has('arrowup');
        rev = this.keys.has('s') || this.keys.has('arrowdown');
        left = this.keys.has('a') || this.keys.has('arrowleft');
        right = this.keys.has('d') || this.keys.has('arrowright');
      } else if (car.id === 1) {
        fwd = this.keys.has('w');
        rev = this.keys.has('s');
        left = this.keys.has('a');
        right = this.keys.has('d');
      } else {
        fwd = this.keys.has('arrowup');
        rev = this.keys.has('arrowdown');
        left = this.keys.has('arrowleft');
        right = this.keys.has('arrowright');
      }

      const boostMult = car.id === secondPlaceId ? 1.1 : 1.0;
      const maxFwd = MAX_FWD_SPEED * boostMult;
      const accel = ACCEL * boostMult;

      if (fwd) {
        car.speed = Math.min(maxFwd, car.speed + accel * dt);
      } else if (rev) {
        car.speed = Math.max(-MAX_REV_SPEED, car.speed - accel * 0.8 * dt);
      } else {
        car.speed *= Math.max(0, 1 - FRICTION * dt);
        if (Math.abs(car.speed) < 1) car.speed = 0;
      }

      const steerFactor = Math.min(1, Math.abs(car.speed) / 25 + 0.35);
      const steerDir = car.speed >= -2 ? 1 : -1;
      if (left) car.angle -= TURN_RATE * steerFactor * steerDir * dt;
      if (right) car.angle += TURN_RATE * steerFactor * steerDir * dt;

      car.x += Math.cos(car.angle) * car.speed * dt;
      car.y += Math.sin(car.angle) * car.speed * dt;

      // Exhaust puffs
      if (Math.abs(car.speed) > 25 && Math.random() < 0.25) {
        this.puffs.push({
          x: car.x - Math.cos(car.angle) * 6,
          y: car.y - Math.sin(car.angle) * 6,
          life: 0.35,
        });
      }

      // Enforce railing boundaries (cars cannot leave the course)
      const { idx, dist } = this.findNearestTrackPoint(car.x, car.y);
      const maxOffset = TRACK_HALF_W - CAR_RADIUS;
      if (dist > maxOffset) {
        const pt = this.track[idx];
        const dx = car.x - pt.x;
        const dy = car.y - pt.y;
        const nx = dx / dist;
        const ny = dy / dist;
        car.x = pt.x + nx * maxOffset;
        car.y = pt.y + ny * maxOffset;
        car.speed *= 0.82;
      }

      // Sector checkpoint lap counting (4 sectors: 0, 1, 2, 3)
      const sector = Math.floor((idx / TRACK_SAMPLES) * 4) % 4;
      if (sector === car.nextSector) {
        if (sector === 0) {
          // Completed a full forward lap!
          if (car.lap >= TARGET_LAPS) {
            this.finishRace(car);
            return;
          }
          car.lap++;
          if (car.id === 1) this.p1Lap = car.lap;
          else this.p2Lap = car.lap;
          this.soundEffects.playFlip();
          car.nextSector = 1;
        } else {
          car.nextSector = (sector + 1) % 4;
        }
      }
      car.lastNearestIdx = idx;
    }

    // Car-to-car bump in 1v1
    if (this.cars.length === 2) {
      const c1 = this.cars[0];
      const c2 = this.cars[1];
      const dx = c2.x - c1.x;
      const dy = c2.y - c1.y;
      const d = Math.hypot(dx, dy);
      const minDist = CAR_RADIUS * 2;
      if (d > 0.01 && d < minDist) {
        const overlap = (minDist - d) * 0.5;
        const ux = dx / d;
        const uy = dy / d;
        c1.x -= ux * overlap;
        c1.y -= uy * overlap;
        c2.x += ux * overlap;
        c2.y += uy * overlap;
      }
    }

    // Update exhaust puffs
    for (let i = this.puffs.length - 1; i >= 0; i--) {
      this.puffs[i].life -= dt;
      if (this.puffs[i].life <= 0) this.puffs.splice(i, 1);
    }
  }

  private finishRace(winner: Car): void {
    this.isFinished = true;
    if (this.elapsedMs < 25000) {
      this.achievements.trackEvent('speed_racer');
    }
    this.gamesPlayed = this.userData.incrementStat('racingPlayed');
    this.soundEffects.playWin();
    if (this.mode === 'solo') {
      this.winnerText = `FINISH! ${this.formatTime(this.elapsedMs)}`;
      if (this.bestSoloMs === 0 || this.elapsedMs < this.bestSoloMs) {
        this.bestSoloMs = this.elapsedMs;
        this.userData.setHighScore(SOLO_BEST_KEY, this.bestSoloMs);
      }
    } else {
      if (winner.id === 1) {
        this.p1Wins = this.userData.incrementStat('racingP1Wins');
      } else {
        this.p2Wins = this.userData.incrementStat('racingP2Wins');
      }
      this.winnerText = `${winner.name} WINS!`;
    }
  }

  private findNearestTrackPoint(x: number, y: number): { idx: number; dist: number } {
    let bestIdx = 0;
    let bestD2 = 1e12;
    for (let i = 0; i < this.track.length; i++) {
      const dx = x - this.track[i].x;
      const dy = y - this.track[i].y;
      const d2 = dx * dx + dy * dy;
      if (d2 < bestD2) {
        bestD2 = d2;
        bestIdx = i;
      }
    }
    return { idx: bestIdx, dist: Math.sqrt(bestD2) };
  }

  formatTime(ms: number): string {
    const totalSec = ms / 1000;
    const mins = Math.floor(totalSec / 60);
    const secs = (totalSec % 60).toFixed(2).padStart(5, '0');
    return `${mins}:${secs}`;
  }

  // ---------- Pixel-Cartoon Rendering ----------

  private render(): void {
    const ctx = this.ctx;
    if (!ctx) return;

    // 1. Cartoon pixel meadow grass
    ctx.fillStyle = '#5fb347';
    ctx.fillRect(0, 0, ARENA_W, ARENA_H);
    ctx.fillStyle = '#53a13d';
    for (let y = 0; y < ARENA_H; y += 16) {
      for (let x = ((y / 16) % 2) * 16; x < ARENA_W; x += 32) {
        ctx.fillRect(x, y, 16, 8);
      }
    }

    // 2. Track outer railings (red & white alternating segments)
    this.strokeTrackRibbon(ctx, TRACK_HALF_W * 2 + 6, '#e11d48', '#ffffff', true);

    // 3. Asphalt roadbed & dashed center line
    this.strokeTrackSolid(ctx, TRACK_HALF_W * 2, '#3b4252');
    this.strokeTrackDashedCenter(ctx);

    // 4. Start / Finish checkered line
    this.drawFinishLine(ctx);

    // 5. Pixel cartoon trees outside the track
    for (const tr of this.trees) {
      ctx.fillStyle = 'rgba(0,0,0,0.18)';
      ctx.fillRect(tr.x - 4, tr.y + 1, 8, 2);
      ctx.fillStyle = '#784b2a';
      ctx.fillRect(tr.x - 1, tr.y - 3, 2, 4);
      ctx.fillStyle = '#2d7a36';
      ctx.fillRect(tr.x - 5, tr.y - 10, 10, 7);
      ctx.fillRect(tr.x - 3, tr.y - 12, 6, 2);
      ctx.fillStyle = '#48a84f';
      ctx.fillRect(tr.x - 4, tr.y - 10, 7, 4);
    }

    // 6. Exhaust puffs
    for (const pf of this.puffs) {
      ctx.fillStyle = 'rgba(240, 244, 248, 0.75)';
      ctx.fillRect(Math.round(pf.x) - 1, Math.round(pf.y) - 1, 2, 2);
    }

    // 7. Pixel-cartoon race cars
    for (const car of this.cars) {
      this.drawCar(ctx, car);
    }
  }

  private strokeTrackSolid(ctx: CanvasRenderingContext2D, width: number, color: string): void {
    ctx.beginPath();
    for (let i = 0; i < this.track.length; i++) {
      const p = this.track[i];
      if (i === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    }
    ctx.closePath();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.lineWidth = width;
    ctx.strokeStyle = color;
    ctx.stroke();
  }

  private strokeTrackRibbon(
    ctx: CanvasRenderingContext2D,
    width: number,
    colA: string,
    colB: string,
    alternating: boolean
  ): void {
    this.strokeTrackSolid(ctx, width, colB);
    if (!alternating) return;
    ctx.save();
    ctx.setLineDash([8, 8]);
    this.strokeTrackSolid(ctx, width, colA);
    ctx.restore();
  }

  private strokeTrackDashedCenter(ctx: CanvasRenderingContext2D): void {
    ctx.save();
    ctx.setLineDash([5, 7]);
    this.strokeTrackSolid(ctx, 1.5, '#cbd5e1');
    ctx.restore();
  }

  private drawFinishLine(ctx: CanvasRenderingContext2D): void {
    const p = this.track[0];
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(Math.atan2(p.ty, p.tx));
    const cols = 2;
    const rows = 10;
    const cell = (TRACK_HALF_W * 2) / rows;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? '#ffffff' : '#111827';
        ctx.fillRect(-cell + c * cell, -TRACK_HALF_W + r * cell, cell, cell);
      }
    }
    ctx.restore();
  }

  private drawCar(ctx: CanvasRenderingContext2D, car: Car): void {
    ctx.save();
    ctx.translate(Math.round(car.x), Math.round(car.y));
    ctx.rotate(car.angle);

    // Drop shadow
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillRect(-6, -4, 13, 9);

    // 4 tires
    ctx.fillStyle = '#111827';
    ctx.fillRect(-5, -5, 3, 2);
    ctx.fillRect(2, -5, 3, 2);
    ctx.fillRect(-5, 3, 3, 2);
    ctx.fillRect(2, 3, 3, 2);

    if (car.id === 1) {
      // RED: Classic Vintage Muscle / Roadster
      // Rounded crimson body + chrome bumpers
      ctx.fillStyle = '#b91c1c';
      ctx.fillRect(-6, -4, 12, 8);
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(-5, -3, 10, 6);
      // Chrome front & rear bumpers
      ctx.fillStyle = '#e5e7eb';
      ctx.fillRect(6, -3, 1, 6);
      ctx.fillRect(-7, -3, 1, 6);
      // Twin classic white racing stripes
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-5, -2, 10, 1);
      ctx.fillRect(-5, 1, 10, 1);
      // Classic tan roof / cabin + round headlights
      ctx.fillStyle = '#fef3c7';
      ctx.fillRect(-2, -2, 4, 4);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(5, -3, 1, 1);
      ctx.fillRect(5, 2, 1, 1);
    } else {
      // BLUE: Modern Futuristic Hypercar
      // Sleek wedge chassis + carbon front splitter
      ctx.fillStyle = '#1d4ed8';
      ctx.fillRect(-6, -4, 11, 8);
      ctx.fillStyle = '#2563eb';
      ctx.fillRect(-4, -3, 10, 6);
      // Sharp aero nose
      ctx.fillRect(5, -2, 3, 4);
      // Carbon-fiber rear GT wing
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-7, -5, 2, 10);
      // Panoramic dark glass canopy
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-2, -2, 5, 4);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(1, -2, 2, 4);
      // Cyan LED light-bar headlights
      ctx.fillStyle = '#67e8f9';
      ctx.fillRect(7, -2, 1, 4);
    }

    ctx.restore();
  }
}
