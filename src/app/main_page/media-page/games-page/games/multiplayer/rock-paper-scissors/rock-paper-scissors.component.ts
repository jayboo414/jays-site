import { AfterViewInit, Component, ElementRef, HostListener, OnDestroy, ViewChild } from '@angular/core';
import { UserDataService } from '../../../../../../services/user-data.service';
import { SoundEffectsService } from '../../../../../../services/sound-effects.service';
import { AchievementsService } from '../../../../../../services/achievements.service';
import { MuteButtonComponent } from '../../../../../../misc/mute-button/mute-button.component';
import { GameInstructionsComponent } from '../../../../../../misc/game-instructions/game-instructions.component';

type Choice = 'rock' | 'paper' | 'scissors';
type GameMode = 'cpu' | 'pvp';
type Phase = 'waiting' | 'clash' | 'result';

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

@Component({
  selector: 'app-rock-paper-scissors',
  standalone: true,
  imports: [GameInstructionsComponent, MuteButtonComponent],
  templateUrl: './rock-paper-scissors.component.html',
  styleUrl: './rock-paper-scissors.component.scss'
})
export class RockPaperScissorsComponent implements AfterViewInit, OnDestroy {
  @ViewChild('arenaCanvas', { static: true }) canvasRef!: ElementRef<HTMLCanvasElement>;

  readonly canvasW = 880;
  readonly canvasH = 420;

  mode: GameMode = 'cpu';
  phase: Phase = 'waiting';
  p1Choice: Choice | null = null;
  p2Choice: Choice | null = null;
  p1Variant = 0;
  p2Variant = 0;
  winner: 'p1' | 'p2' | 'draw' | null = null;
  resultText = '';

  p1Wins = 0;
  p2Wins = 0;
  draws = 0;
  showInstructions = true;

  private ctx!: CanvasRenderingContext2D;
  private animId = 0;
  private tick = 0;
  private clashTimer = 0;
  private readonly clashDuration = 68;
  private shockwaveR = 0;
  private smashTriggered = false;
  private shakeFrames = 0;
  private tieStreak = 0;
  private sparks: Spark[] = [];

  constructor(
    private userData: UserDataService,
    private sfx: SoundEffectsService,
    private achievements: AchievementsService
  ) {
    this.showInstructions = !this.userData.shouldSkipInstructions('rockPaperScissors');
    this.p1Wins = this.userData.getStat('rpsP1Wins');
    this.p2Wins = this.userData.getStat('rpsP2Wins');
    this.draws = this.userData.getStat('rpsDraws');
  }

  ngAfterViewInit(): void {
    if (typeof window === 'undefined') return;
    const ctx = this.canvasRef.nativeElement.getContext('2d');
    if (!ctx) return;
    this.ctx = ctx;
    this.loop();
  }

  ngOnDestroy(): void {
    if (typeof window === 'undefined') return;
    cancelAnimationFrame(this.animId);
  }

  @HostListener('window:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent): void {
    if (this.showInstructions) return;

    const key = event.key;
    if (this.phase === 'result') {
      if (key === ' ' || key === 'Enter') {
        event.preventDefault();
        this.nextRound();
      }
      return;
    }

    if (this.phase !== 'waiting') return;

    // Player 1: 1 = rock, 2 = paper, 3 = scissors
    if (key === '1') this.pickP1('rock');
    else if (key === '2') this.pickP1('paper');
    else if (key === '3') this.pickP1('scissors');

    // Player 2 (2 Players mode): 8 = rock, 9 = paper, 0 = scissors
    if (this.mode === 'pvp') {
      if (key === '8') this.pickP2('rock');
      else if (key === '9') this.pickP2('paper');
      else if (key === '0') this.pickP2('scissors');
    }
  }

  setMode(mode: GameMode): void {
    this.mode = mode;
    this.nextRound();
    this.sfx.playClick();
  }

  pickP1(choice: Choice): void {
    if (this.phase !== 'waiting') return;
    (document.activeElement as HTMLElement | null)?.blur?.();
    this.p1Choice = choice;
    this.p1Variant = Math.floor(Math.random() * 3);
    this.sfx.playClick();

    if (this.mode === 'cpu') {
      const choices: Choice[] = ['rock', 'paper', 'scissors'];
      this.p2Choice = choices[Math.floor(Math.random() * choices.length)];
      this.p2Variant = Math.floor(Math.random() * 3);
    }
    this.checkBothReady();
  }

  pickP2(choice: Choice): void {
    if (this.phase !== 'waiting' || this.mode !== 'pvp') return;
    (document.activeElement as HTMLElement | null)?.blur?.();
    this.p2Choice = choice;
    this.p2Variant = Math.floor(Math.random() * 3);
    this.sfx.playClick();
    this.checkBothReady();
  }

  nextRound(): void {
    this.phase = 'waiting';
    this.p1Choice = null;
    this.p2Choice = null;
    this.winner = null;
    this.resultText = '';
    this.clashTimer = 0;
    this.shockwaveR = 0;
    this.smashTriggered = false;
    this.shakeFrames = 0;
  }

  private checkBothReady(): void {
    if (this.p1Choice && this.p2Choice) {
      this.phase = 'clash';
      this.clashTimer = 0;
      this.shockwaveR = 0;
      this.smashTriggered = false;
      this.sfx.playWoosh();
    }
  }

  private resolveRound(): void {
    if (!this.p1Choice || !this.p2Choice) return;
    this.phase = 'result';

    if (this.p1Choice === this.p2Choice) {
      this.winner = 'draw';
      this.resultText = 'DRAW! Equal Force!';
      this.draws = this.userData.incrementStat('rpsDraws');
      this.tieStreak++;
      if (this.tieStreak >= 4) this.achievements.trackEvent('huh');
      this.sfx.playMove();
    } else if (
      (this.p1Choice === 'rock' && this.p2Choice === 'scissors') ||
      (this.p1Choice === 'paper' && this.p2Choice === 'rock') ||
      (this.p1Choice === 'scissors' && this.p2Choice === 'paper')
    ) {
      this.tieStreak = 0;
      this.winner = 'p1';
      this.resultText = 'PLAYER 1 WINS!';
      this.p1Wins = this.userData.incrementStat('rpsP1Wins');
      this.sfx.playWin();
    } else {
      this.tieStreak = 0;
      this.winner = 'p2';
      this.resultText = this.mode === 'cpu' ? 'COMPUTER WINS!' : 'PLAYER 2 WINS!';
      this.p2Wins = this.userData.incrementStat('rpsP2Wins');
      this.sfx.playWin();
    }

    this.userData.incrementStat('rpsPlayed');
    this.spawnBurst(this.canvasW * 0.5, this.canvasH * 0.5, 42);
  }

  private spawnBurst(x: number, y: number, count: number): void {
    const colors = ['#38bdf8', '#fb7185', '#facc15', '#c084fc', '#ffffff'];
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 2.5 + Math.random() * 7.5;
      this.sparks.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 0,
        maxLife: 28 + Math.random() * 24,
        color: colors[i % colors.length],
        size: 3 + Math.random() * 4
      });
    }
  }

  private drawEmblem(
    x: number,
    y: number,
    choice: Choice | null,
    variant: number,
    color: string,
    scale: number,
    flipX: boolean
  ): void {
    const ctx = this.ctx;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(flipX ? -scale : scale, scale);

    ctx.shadowColor = color;
    ctx.shadowBlur = 22;
    ctx.strokeStyle = color;
    ctx.fillStyle = '#0f172a';
    ctx.lineWidth = 4;

    // Outer energy medallion
    ctx.beginPath();
    ctx.arc(0, 0, 58, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.shadowBlur = 0;
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (!choice) {
      ctx.font = 'bold 44px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.scale(flipX ? -1 : 1, 1);
      ctx.fillText('?', 0, 2);
    } else if (choice === 'rock') {
      if (variant === 0) {
        // Variant 1: Faceted Granite Boulder
        ctx.fillStyle = '#94a3b8';
        ctx.beginPath();
        ctx.moveTo(-26, 16);
        ctx.lineTo(-30, -6);
        ctx.lineTo(-14, -26);
        ctx.lineTo(14, -26);
        ctx.lineTo(30, -6);
        ctx.lineTo(24, 18);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-14, -26);
        ctx.lineTo(-4, -4);
        ctx.lineTo(16, -8);
        ctx.stroke();
      } else if (variant === 1) {
        // Variant 2: Volcanic Magma Stone
        ctx.fillStyle = '#334155';
        ctx.beginPath();
        ctx.moveTo(-28, 18);
        ctx.lineTo(-24, -18);
        ctx.lineTo(0, -28);
        ctx.lineTo(26, -12);
        ctx.lineTo(22, 20);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = '#f97316';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-10, -18);
        ctx.lineTo(2, -2);
        ctx.lineTo(-8, 12);
        ctx.moveTo(2, -2);
        ctx.lineTo(16, 4);
        ctx.stroke();
      } else {
        // Variant 3: Crystal Geode Rock
        ctx.fillStyle = '#64748b';
        ctx.beginPath();
        ctx.arc(0, 8, 24, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#c084fc';
        ctx.beginPath();
        ctx.moveTo(-14, -4);
        ctx.lineTo(-8, -30);
        ctx.lineTo(0, -6);
        ctx.lineTo(8, -32);
        ctx.lineTo(16, -4);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    } else if (choice === 'paper') {
      if (variant === 0) {
        // Variant 1: Ancient Rolled Parchment Scroll
        ctx.fillStyle = '#fef3c7';
        ctx.strokeStyle = '#b45309';
        ctx.beginPath();
        ctx.roundRect(-22, -28, 44, 56, 6);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#d97706';
        ctx.fillRect(-26, -30, 52, 8);
        ctx.fillRect(-26, 22, 52, 8);
        ctx.fillStyle = '#dc2626';
        ctx.beginPath();
        ctx.arc(0, 4, 7, 0, Math.PI * 2);
        ctx.fill();
      } else if (variant === 1) {
        // Variant 2: Crisp Origami Paper Plane
        ctx.fillStyle = '#e0f2fe';
        ctx.strokeStyle = '#0284c7';
        ctx.beginPath();
        ctx.moveTo(-26, -10);
        ctx.lineTo(28, -18);
        ctx.lineTo(-6, 26);
        ctx.lineTo(-8, 6);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-8, 6);
        ctx.lineTo(28, -18);
        ctx.stroke();
      } else {
        // Variant 3: Neon Spell Page / Blueprint
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.roundRect(-24, -30, 48, 60, 6);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-14, -14);
        ctx.lineTo(14, -14);
        ctx.moveTo(-14, 0);
        ctx.lineTo(14, 0);
        ctx.moveTo(-14, 14);
        ctx.lineTo(8, 14);
        ctx.stroke();
      }
    } else {
      if (variant === 0) {
        // Variant 1: Classic Tailor Shears
        ctx.beginPath();
        ctx.moveTo(-24, -26);
        ctx.lineTo(22, 16);
        ctx.moveTo(24, -26);
        ctx.lineTo(-22, 16);
        ctx.stroke();
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(-18, 22, 9, 0, Math.PI * 2);
        ctx.arc(18, 22, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (variant === 1) {
        // Variant 2: Dual Katana Battle Shears
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(-20, 14);
        ctx.quadraticCurveTo(-8, -12, 24, -28);
        ctx.moveTo(20, 14);
        ctx.quadraticCurveTo(8, -12, -24, -28);
        ctx.stroke();
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.arc(0, -4, 5, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Variant 3: Cyber-Plasma Cutters
        ctx.strokeStyle = '#22d3ee';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(-26, -24);
        ctx.lineTo(0, 4);
        ctx.lineTo(26, -24);
        ctx.stroke();
        ctx.fillStyle = '#0ea5e9';
        ctx.beginPath();
        ctx.roundRect(-14, 8, 10, 18, 4);
        ctx.roundRect(4, 8, 10, 18, 4);
        ctx.fill();
        ctx.stroke();
      }
    }

    ctx.restore();
  }

  private loop = (): void => {
    this.tick++;
    const ctx = this.ctx;
    const W = this.canvasW;
    const H = this.canvasH;

    ctx.save();
    if (this.shakeFrames > 0) {
      this.shakeFrames--;
      const mag = this.shakeFrames * 1.1;
      ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
    }

    // 1. Cyber-dojo dark arena backdrop
    const bgGrad = ctx.createLinearGradient(0, 0, W, H);
    bgGrad.addColorStop(0, '#0b1024');
    bgGrad.addColorStop(0.5, '#190b28');
    bgGrad.addColorStop(1, '#220916');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // Center energy clash ring
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(W * 0.5, H * 0.5, 130 + Math.sin(this.tick * 0.05) * 6, 0, Math.PI * 2);
    ctx.stroke();

    // Update smash / clash animation
    let p1X = W * 0.25;
    let p2X = W * 0.75;
    let p1Y = H * 0.5;
    let p2Y = H * 0.5;
    let showChoices = false;
    let p1Scale = 1;
    let p2Scale = 1;

    if (this.phase === 'waiting') {
      p1Y += Math.sin(this.tick * 0.07) * 6;
      p2Y += Math.cos(this.tick * 0.07) * 6;
      if (this.p1Choice) p1Scale = 1.08 + Math.sin(this.tick * 0.18) * 0.04;
      if (this.p2Choice) p2Scale = 1.08 + Math.sin(this.tick * 0.18) * 0.04;
    } else if (this.phase === 'clash') {
      this.clashTimer++;
      const progress = this.clashTimer / this.clashDuration;
      if (progress < 0.58) {
        const bounce = Math.abs(Math.sin((progress / 0.58) * Math.PI * 3)) * 34;
        p1Y -= bounce;
        p2Y -= bounce;
        const wordIdx = Math.min(2, Math.floor((progress / 0.58) * 3));
        const words = ['ROCK...', 'PAPER...', 'SCISSORS...'];
        ctx.fillStyle = '#ffffff';
        ctx.font = '900 34px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(words[wordIdx], W * 0.5, H * 0.22);
      } else if (progress < 0.8) {
        // High-speed SMASH into center!
        const slam = (progress - 0.58) / 0.22;
        p1X = W * (0.25 + slam * 0.19);
        p2X = W * (0.75 - slam * 0.19);
        p1Scale = 1 + slam * 0.35;
        p2Scale = 1 + slam * 0.35;
        showChoices = true;
      } else {
        // Impact shockwave + smash recoil!
        if (!this.smashTriggered) {
          this.smashTriggered = true;
          this.shakeFrames = 14;
          this.spawnBurst(W * 0.5, H * 0.5, 55);
        }
        const recoil = (progress - 0.8) / 0.2;
        p1X = W * (0.44 - recoil * 0.08);
        p2X = W * (0.56 + recoil * 0.08);
        p1Scale = 1.35 - recoil * 0.25;
        p2Scale = 1.35 - recoil * 0.25;
        showChoices = true;

        // Starburst smash flash at center
        ctx.fillStyle = `rgba(255, 255, 255, ${(1 - recoil) * 0.75})`;
        ctx.beginPath();
        ctx.arc(W * 0.5, H * 0.5, 45 + recoil * 95, 0, Math.PI * 2);
        ctx.fill();
      }
      if (this.clashTimer >= this.clashDuration) {
        this.resolveRound();
      }
    } else if (this.phase === 'result') {
      showChoices = true;
      p1X = W * 0.36;
      p2X = W * 0.64;
      if (this.winner === 'p1') p1Scale = 1.24;
      if (this.winner === 'p2') p2Scale = 1.24;
      if (this.shockwaveR < 260) {
        this.shockwaveR += 10;
        ctx.strokeStyle = `rgba(255, 255, 255, ${(1 - this.shockwaveR / 260) * 0.7})`;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(W * 0.5, H * 0.5, this.shockwaveR, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    // Draw P1 & P2 emblems (choices hidden until clash reveal!)
    this.drawEmblem(p1X, p1Y, showChoices ? this.p1Choice : null, this.p1Variant, '#38bdf8', p1Scale, false);
    this.drawEmblem(p2X, p2Y, showChoices ? this.p2Choice : null, this.p2Variant, '#fb7185', p2Scale, true);

    // Waiting status labels
    if (this.phase === 'waiting') {
      ctx.font = '700 18px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = this.p1Choice ? '#4ade80' : '#94a3b8';
      ctx.fillText(this.p1Choice ? 'P1 READY ✓' : 'P1: Press 1, 2, or 3', W * 0.25, H * 0.76);

      ctx.fillStyle = this.p2Choice ? '#4ade80' : '#94a3b8';
      ctx.fillText(
        this.mode === 'cpu'
          ? 'CPU Waiting...'
          : this.p2Choice
            ? 'P2 READY ✓'
            : 'P2: Press 8, 9, or 0',
        W * 0.75,
        H * 0.76
      );
    }

    // Spark particles
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.x += s.vx;
      s.y += s.vy;
      s.life++;
      if (s.life >= s.maxLife) {
        this.sparks.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = 1 - s.life / s.maxLife;
      ctx.fillStyle = s.color;
      ctx.fillRect(s.x, s.y, s.size, s.size);
    }
    ctx.globalAlpha = 1;
    ctx.restore();

    this.animId = requestAnimationFrame(this.loop);
  };
}
