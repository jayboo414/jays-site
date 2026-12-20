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
import { GameInstructionsComponent } from '../../../../../../misc/game-instructions/game-instructions.component';
import { UserDataService } from '../../../../../../services/user-data.service';

type Difficulty = 'easy' | 'hard';
type AimMode = 'free' | 'locked';

interface Target {
  x: number; // in free mode: 0..1 normalized; in locked mode: world offset px from center
  y: number;
  spawnTime: number;
  popScale: number;
}

interface HitRipple {
  x: number; // screen coords in free mode, world coords in locked mode
  y: number;
  r: number;
  alpha: number;
  color: string;
}

@Component({
  selector: 'app-aim-trainer',
  standalone: true,
  imports: [GameInstructionsComponent],
  templateUrl: './aim-trainer.component.html',
  styleUrl: './aim-trainer.component.scss'
})
export class AimTrainerComponent implements AfterViewInit, OnDestroy {
  @ViewChild('aimCanvas') canvasRef?: ElementRef<HTMLCanvasElement>;

  private readonly isBrowser: boolean;
  private ctx?: CanvasRenderingContext2D;
  private animId = 0;
  private resizeObserver?: ResizeObserver;
  private audioCtx?: AudioContext;

  showInstructions = true;
  difficulty: Difficulty = 'easy';
  mode: AimMode = 'free';
  started = false;
  roundOver = false;
  pointerLocked = false;

  hits = 0;
  shots = 0;
  bestScore = 0;
  timeLeft = 30;
  avgReactionMs = 0;

  private roundTimerId: ReturnType<typeof setInterval> | null = null;
  private width = 900;
  private height = 560;

  // Free mouse state
  private mouseX = 450;
  private mouseY = 280;
  private mouseInside = false;
  private camX = 0;
  private camY = 0;

  // Locked crosshair world-look state
  private lookX = 0;
  private lookY = 0;
  private lastDragX: number | null = null;
  private lastDragY: number | null = null;

  private recoilFlash = 0;
  private target: Target = { x: 0.5, y: 0.5, spawnTime: 0, popScale: 0 };
  private ripples: HitRipple[] = [];
  private totalReactionMs = 0;

  private pointerLockHandler = (): void => {
    const canvas = this.canvasRef?.nativeElement;
    this.pointerLocked = !!canvas && document.pointerLockElement === canvas;
  };

  constructor(
    @Inject(PLATFORM_ID) platformId: Object,
    private userData: UserDataService
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
    this.showInstructions = !this.userData.shouldSkipInstructions('aim-trainer');
    this.bestScore = this.userData.getHighScore('aim-trainer');
  }

  ngAfterViewInit(): void {
    if (!this.isBrowser) return;
    const canvas = this.canvasRef?.nativeElement;
    if (!canvas) return;
    this.ctx = canvas.getContext('2d') ?? undefined;
    this.syncSize();

    document.addEventListener('pointerlockchange', this.pointerLockHandler);
    this.resizeObserver = new ResizeObserver(() => this.syncSize());
    this.resizeObserver.observe(canvas.parentElement ?? canvas);

    this.spawnTarget();
    this.loop();
  }

  ngOnDestroy(): void {
    if (!this.isBrowser) return;
    cancelAnimationFrame(this.animId);
    document.removeEventListener('pointerlockchange', this.pointerLockHandler);
    if (document.pointerLockElement === this.canvasRef?.nativeElement) {
      document.exitPointerLock?.();
    }
    this.resizeObserver?.disconnect();
    if (this.roundTimerId) clearInterval(this.roundTimerId);
    this.audioCtx?.close().catch(() => {});
  }

  get accuracy(): number {
    return this.shots > 0 ? Math.round((this.hits / this.shots) * 100) : 100;
  }

  get targetRadius(): number {
    const base = this.difficulty === 'easy' ? 42 : 18;
    const scale = Math.min(1.15, Math.max(0.7, Math.min(this.width, this.height) / 560));
    return Math.round(base * scale);
  }

  setDifficulty(diff: Difficulty): void {
    this.difficulty = diff;
    if (this.started && !this.roundOver) {
      this.startGame();
    } else {
      this.spawnTarget();
    }
  }

  setMode(mode: AimMode): void {
    this.mode = mode;
    this.lookX = 0;
    this.lookY = 0;
    this.lastDragX = null;
    this.lastDragY = null;
    if (mode === 'free' && document.pointerLockElement === this.canvasRef?.nativeElement) {
      document.exitPointerLock?.();
    }
    if (this.started && !this.roundOver) {
      this.startGame();
    } else {
      this.spawnTarget();
    }
  }

  startGame(): void {
    if (this.roundTimerId) clearInterval(this.roundTimerId);
    this.started = true;
    this.roundOver = false;
    this.hits = 0;
    this.shots = 0;
    this.totalReactionMs = 0;
    this.avgReactionMs = 0;
    this.timeLeft = 30;
    this.lookX = 0;
    this.lookY = 0;
    this.lastDragX = null;
    this.lastDragY = null;
    this.ripples = [];
    this.spawnTarget();

    if (this.mode === 'locked') {
      this.requestLock();
    }

    this.roundTimerId = setInterval(() => {
      this.timeLeft--;
      if (this.timeLeft <= 0) {
        this.timeLeft = 0;
        this.finishRound();
      }
    }, 1000);
  }

  private requestLock(): void {
    const canvas = this.canvasRef?.nativeElement;
    if (canvas && canvas.requestPointerLock && document.pointerLockElement !== canvas) {
      try {
        const res = canvas.requestPointerLock() as unknown as Promise<void> | undefined;
        res?.catch?.(() => {});
      } catch {
        // Fallback to relative mouse movement without pointer lock
      }
    }
  }

  private finishRound(): void {
    if (this.roundTimerId) {
      clearInterval(this.roundTimerId);
      this.roundTimerId = null;
    }
    this.roundOver = true;
    if (document.pointerLockElement === this.canvasRef?.nativeElement) {
      document.exitPointerLock?.();
    }
    this.userData.incrementStat('aimTrainerTotal');
    if (this.hits > this.bestScore) {
      this.bestScore = this.hits;
      this.userData.setHighScore('aim-trainer', this.hits);
    }
  }

  onPointerMove(event: PointerEvent): void {
    const canvas = this.canvasRef?.nativeElement;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();

    if (this.mode === 'locked') {
      let dx = 0;
      let dy = 0;
      if (document.pointerLockElement === canvas) {
        dx = event.movementX;
        dy = event.movementY;
      } else {
        if (this.lastDragX !== null && this.lastDragY !== null) {
          dx = event.clientX - this.lastDragX;
          dy = event.clientY - this.lastDragY;
        }
        this.lastDragX = event.clientX;
        this.lastDragY = event.clientY;
      }

      const maxPanX = Math.max(260, this.width * 0.48);
      const maxPanY = Math.max(180, this.height * 0.45);
      this.lookX = Math.max(-maxPanX, Math.min(maxPanX, this.lookX + dx * 1.15));
      this.lookY = Math.max(-maxPanY, Math.min(maxPanY, this.lookY + dy * 1.15));
      this.mouseInside = true;
      return;
    }

    this.mouseX = event.clientX - rect.left;
    this.mouseY = event.clientY - rect.top;
    this.mouseInside = true;
  }

  onPointerLeave(): void {
    if (this.mode === 'free') {
      this.mouseInside = false;
    }
    this.lastDragX = null;
    this.lastDragY = null;
  }

  onPointerDown(event: PointerEvent): void {
    if (!this.started || this.roundOver) return;

    if (this.mode === 'locked' && !this.pointerLocked) {
      this.requestLock();
    }

    this.recoilFlash = 1;
    this.shots++;

    const aimX =
      this.mode === 'locked'
        ? this.width * 0.5
        : event.clientX - this.canvasRef!.nativeElement.getBoundingClientRect().left;
    const aimY =
      this.mode === 'locked'
        ? this.height * 0.5
        : event.clientY - this.canvasRef!.nativeElement.getBoundingClientRect().top;
    if (this.mode === 'free') {
      this.mouseX = aimX;
      this.mouseY = aimY;
      this.mouseInside = true;
    }

    const { tx, ty } = this.getTargetScreenPos();
    const dist = Math.hypot(aimX - tx, aimY - ty);
    const r = this.targetRadius;

    if (dist <= r) {
      const bullseye = dist <= r * 0.38;
      this.hits++;
      const react = Math.max(40, Math.round(performance.now() - this.target.spawnTime));
      this.totalReactionMs += react;
      this.avgReactionMs = Math.round(this.totalReactionMs / this.hits);

      this.playClickSound(true, bullseye);
      this.ripples.push({
        x: this.mode === 'locked' ? this.target.x : tx,
        y: this.mode === 'locked' ? this.target.y : ty,
        r: r * 0.5,
        alpha: 0.95,
        color: bullseye ? '#fde047' : '#38bdf8'
      });
      this.spawnTarget();
    } else {
      this.playClickSound(false, false);
      this.ripples.push({
        x: this.mode === 'locked' ? this.lookX : aimX,
        y: this.mode === 'locked' ? this.lookY : aimY,
        r: 6,
        alpha: 0.65,
        color: '#ef4444'
      });
    }
  }

  private playClickSound(hit: boolean, bullseye: boolean): void {
    if (!this.isBrowser) return;
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      if (!this.audioCtx) {
        this.audioCtx = new AudioCtx();
      }
      if (this.audioCtx.state === 'suspended') {
        this.audioCtx.resume().catch(() => {});
      }

      const now = this.audioCtx.currentTime;
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();

      if (hit) {
        osc.type = 'triangle';
        const startFreq = bullseye ? 960 : 760;
        const endFreq = bullseye ? 1480 : 1140;
        osc.frequency.setValueAtTime(startFreq, now);
        osc.frequency.exponentialRampToValueAtTime(endFreq, now + 0.055);
        gain.gain.setValueAtTime(0.24, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.095);
        osc.connect(gain);
        gain.connect(this.audioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.1);

        const snap = this.audioCtx.createOscillator();
        const snapGain = this.audioCtx.createGain();
        snap.type = 'sine';
        snap.frequency.setValueAtTime(220, now);
        snap.frequency.exponentialRampToValueAtTime(70, now + 0.035);
        snapGain.gain.setValueAtTime(0.22, now);
        snapGain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
        snap.connect(snapGain);
        snapGain.connect(this.audioCtx.destination);
        snap.start(now);
        snap.stop(now + 0.045);
      } else {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(190, now);
        osc.frequency.exponentialRampToValueAtTime(110, now + 0.05);
        gain.gain.setValueAtTime(0.09, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
        osc.connect(gain);
        gain.connect(this.audioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.06);
      }
    } catch {
      // Ignore audio restrictions
    }
  }

  private spawnTarget(): void {
    if (this.mode === 'locked') {
      const rangeX = Math.max(180, this.width * 0.42);
      const rangeY = Math.max(120, this.height * 0.36);
      let wx = (Math.random() * 2 - 1) * rangeX;
      let wy = (Math.random() * 2 - 1) * rangeY;
      for (let attempt = 0; attempt < 8; attempt++) {
        if (Math.hypot(wx - this.target.x, wy - this.target.y) > 120) break;
        wx = (Math.random() * 2 - 1) * rangeX;
        wy = (Math.random() * 2 - 1) * rangeY;
      }
      this.target = {
        x: wx,
        y: wy,
        spawnTime: performance.now(),
        popScale: 0.25
      };
      return;
    }

    let nx = 0.14 + Math.random() * 0.72;
    let ny = 0.16 + Math.random() * 0.68;
    for (let attempt = 0; attempt < 8; attempt++) {
      if (Math.hypot(nx - this.target.x, ny - this.target.y) > 0.18) break;
      nx = 0.14 + Math.random() * 0.72;
      ny = 0.16 + Math.random() * 0.68;
    }
    this.target = {
      x: nx,
      y: ny,
      spawnTime: performance.now(),
      popScale: 0.25
    };
  }

  private getTargetScreenPos(): { tx: number; ty: number } {
    if (this.mode === 'locked') {
      return {
        tx: this.width * 0.5 + this.target.x - this.lookX,
        ty: this.height * 0.5 + this.target.y - this.lookY
      };
    }

    const pad = this.targetRadius + 24;
    const usableW = Math.max(80, this.width - pad * 2);
    const usableH = Math.max(80, this.height - pad * 2);
    return {
      tx: pad + this.target.x * usableW - this.camX * 0.45,
      ty: pad + this.target.y * usableH - this.camY * 0.45
    };
  }

  private syncSize(): void {
    const canvas = this.canvasRef?.nativeElement;
    if (!canvas) return;
    const parent = canvas.parentElement;
    const w = parent ? parent.clientWidth : window.innerWidth;
    const h = parent ? parent.clientHeight : window.innerHeight - 180;
    if (w > 0 && h > 0) {
      this.width = w;
      this.height = h;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      this.ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  }

  private loop = (): void => {
    this.animId = requestAnimationFrame(this.loop);
    this.update();
    this.render();
  };

  private update(): void {
    if (this.mode === 'free') {
      const normX = this.mouseInside ? (this.mouseX / Math.max(1, this.width) - 0.5) * 2 : 0;
      const normY = this.mouseInside ? (this.mouseY / Math.max(1, this.height) - 0.5) * 2 : 0;
      this.camX += (normX * 38 - this.camX) * 0.12;
      this.camY += (normY * 26 - this.camY) * 0.12;
    }

    if (this.target.popScale < 1) {
      this.target.popScale = Math.min(1, this.target.popScale + 0.16);
    }
    this.recoilFlash = Math.max(0, this.recoilFlash - 0.14);

    for (let i = this.ripples.length - 1; i >= 0; i--) {
      const rp = this.ripples[i];
      rp.r += 2.2;
      rp.alpha -= 0.045;
      if (rp.alpha <= 0) {
        this.ripples.splice(i, 1);
      }
    }
  }

  private render(): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const W = this.width;
    const H = this.height;
    const worldShiftX = this.mode === 'locked' ? this.lookX : this.camX;
    const worldShiftY = this.mode === 'locked' ? this.lookY : this.camY;

    // 1. Dark tactical shooting-range backdrop
    const bg = ctx.createRadialGradient(
      W * 0.5 - worldShiftX * 0.6,
      H * 0.5 - worldShiftY * 0.6,
      20,
      W * 0.5,
      H * 0.5,
      Math.max(W, H) * 0.85
    );
    bg.addColorStop(0, '#162033');
    bg.addColorStop(1, '#090d16');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // 2. Parallax world grid lines moving relative to look direction
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.1)';
    ctx.lineWidth = 1;
    const gridStep = 56;
    const offX = ((-worldShiftX) % gridStep + gridStep) % gridStep;
    const offY = ((-worldShiftY) % gridStep + gridStep) % gridStep;
    for (let x = offX; x < W; x += gridStep) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }
    for (let y = offY; y < H; y += gridStep) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }

    // World center range ring & horizon markers
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.15)';
    ctx.beginPath();
    ctx.arc(W * 0.5 - worldShiftX, H * 0.5 - worldShiftY, Math.min(W, H) * 0.34, 0, Math.PI * 2);
    ctx.stroke();

    // 3. Round bullseye target
    if (this.started && !this.roundOver) {
      const { tx, ty } = this.getTargetScreenPos();
      const r = this.targetRadius * this.target.popScale;

      ctx.save();
      ctx.translate(tx, ty);
      ctx.shadowColor = 'rgba(239, 68, 68, 0.45)';
      ctx.shadowBlur = 16;

      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.68, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.38, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(255, 255, 255, 0.32)';
      ctx.beginPath();
      ctx.arc(-r * 0.28, -r * 0.28, r * 0.18, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }

    // 4. Hit & miss ripple rings
    for (const rp of this.ripples) {
      const rx = this.mode === 'locked' ? W * 0.5 + rp.x - this.lookX : rp.x;
      const ry = this.mode === 'locked' ? H * 0.5 + rp.y - this.lookY : rp.y;
      ctx.save();
      ctx.globalAlpha = Math.max(0, rp.alpha);
      ctx.strokeStyle = rp.color;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(rx, ry, rp.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 5. Crosshair: locked in center in 'locked' mode, or following mouse in 'free' mode
    if (this.mode === 'locked' || this.mouseInside) {
      const cx = this.mode === 'locked' ? W * 0.5 : this.mouseX;
      const cy = this.mode === 'locked' ? H * 0.5 : this.mouseY;
      const gap = 6 + this.recoilFlash * 6;
      const len = 10;

      ctx.save();
      ctx.strokeStyle = this.recoilFlash > 0.3 ? '#fde047' : '#22d3ee';
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';

      ctx.globalAlpha = 0.45;
      ctx.beginPath();
      ctx.arc(cx, cy, gap + 5, 0, Math.PI * 2);
      ctx.stroke();

      ctx.globalAlpha = 0.95;
      ctx.beginPath();
      ctx.moveTo(cx - gap - len, cy);
      ctx.lineTo(cx - gap, cy);
      ctx.moveTo(cx + gap, cy);
      ctx.lineTo(cx + gap + len, cy);
      ctx.moveTo(cx, cy - gap - len);
      ctx.lineTo(cx, cy - gap);
      ctx.moveTo(cx, cy + gap);
      ctx.lineTo(cx, cy + gap + len);
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(cx, cy, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
}
