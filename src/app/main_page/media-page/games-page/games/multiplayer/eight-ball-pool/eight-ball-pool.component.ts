import { AfterViewInit, Component, ElementRef, OnDestroy, ViewChild } from '@angular/core';
import { GameInstructionsComponent } from '../../../../../../misc/game-instructions/game-instructions.component';
import { MuteButtonComponent } from '../../../../../../misc/mute-button/mute-button.component';
import { SoundEffectsService } from '../../../../../../services/sound-effects.service';
import { UserDataService } from '../../../../../../services/user-data.service';
import { AchievementsService } from '../../../../../../services/achievements.service';

interface Ball {
  num: number; // 0 = cue, 1-7 = solid, 8 = eight, 9-15 = stripe
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  stripe: boolean;
  pocketed: boolean;
}

@Component({
  selector: 'app-eight-ball-pool',
  standalone: true,
  imports: [GameInstructionsComponent, MuteButtonComponent],
  templateUrl: './eight-ball-pool.component.html',
  styleUrl: './eight-ball-pool.component.scss'
})
export class EightBallPoolComponent implements AfterViewInit, OnDestroy {
  @ViewChild('poolCanvas') canvasRef!: ElementRef<HTMLCanvasElement>;

  showInstructions = true;
  currentPlayer: 1 | 2 = 1;
  player1Group: 'solid' | 'stripe' | null = null;
  player2Group: 'solid' | 'stripe' | null = null;
  winner: string | null = null;
  statusText = 'Player 1 Turn — Drag to aim & shoot';
  gamesPlayed = 0;
  p1Wins = 0;
  p2Wins = 0;

  readonly W = 800;
  readonly H = 420;
  private readonly rail = 26;
  private readonly ballR = 10;
  private readonly pocketR = 18;

  private ctx!: CanvasRenderingContext2D;
  private animId = 0;
  private balls: Ball[] = [];
  private isAiming = false;
  private dragStartX = 0;
  private dragStartY = 0;
  private aimX = 0;
  private aimY = 0;
  private shotInProgress = false;
  private pocketedThisTurn: Ball[] = [];

  private readonly pockets = [
    { x: 28, y: 28 },
    { x: 400, y: 24 },
    { x: 772, y: 28 },
    { x: 28, y: 392 },
    { x: 400, y: 396 },
    { x: 772, y: 392 }
  ];

  constructor(
    private userData: UserDataService,
    private sfx: SoundEffectsService,
    private achievements: AchievementsService
  ) {
    this.showInstructions = !this.userData.shouldSkipInstructions('eightBallPool');
    this.gamesPlayed = this.userData.getStat('poolPlayed');
    this.p1Wins = this.userData.getStat('poolP1Wins');
    this.p2Wins = this.userData.getStat('poolP2Wins');
  }

  ngAfterViewInit(): void {
    if (typeof window === 'undefined') return;
    this.ctx = this.canvasRef.nativeElement.getContext('2d')!;
    this.resetGame();
    this.loop();
  }

  ngOnDestroy(): void {
    if (typeof window === 'undefined') return;
    cancelAnimationFrame(this.animId);
  }

  resetGame(): void {
    this.currentPlayer = 1;
    this.player1Group = null;
    this.player2Group = null;
    this.winner = null;
    this.shotInProgress = false;
    this.statusText = 'Player 1 Turn — Drag to aim & shoot';

    const colors = [
      '#ffffff', '#eab308', '#2563eb', '#dc2626', '#7c3aed',
      '#ea580c', '#16a34a', '#991b1b', '#000000',
      '#eab308', '#2563eb', '#dc2626', '#7c3aed', '#ea580c', '#16a34a', '#991b1b'
    ];

    this.balls = [{ num: 0, x: 210, y: this.H / 2, vx: 0, vy: 0, color: '#ffffff', stripe: false, pocketed: false }];

    // Rack 15 balls in triangle
    const order = [1, 9, 2, 10, 8, 3, 11, 4, 12, 5, 13, 6, 14, 7, 15];
    let idx = 0;
    const startX = 560;
    const startY = this.H / 2;
    for (let col = 0; col < 5; col++) {
      for (let row = 0; row <= col; row++) {
        const num = order[idx++];
        this.balls.push({
          num,
          x: startX + col * (this.ballR * 1.8),
          y: startY + (row - col / 2) * (this.ballR * 2.08),
          vx: 0,
          vy: 0,
          color: colors[num],
          stripe: num >= 9,
          pocketed: false
        });
      }
    }
  }

  private getCanvasPos(event: MouseEvent): { x: number; y: number } {
    const rect = this.canvasRef.nativeElement.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * this.W,
      y: ((event.clientY - rect.top) / rect.height) * this.H
    };
  }

  onMouseDown(event: MouseEvent): void {
    if (this.winner || this.shotInProgress) return;
    const pos = this.getCanvasPos(event);
    this.isAiming = true;
    this.dragStartX = pos.x;
    this.dragStartY = pos.y;
    this.aimX = pos.x;
    this.aimY = pos.y;
  }

  onMouseMove(event: MouseEvent): void {
    if (!this.isAiming) return;
    const pos = this.getCanvasPos(event);
    this.aimX = pos.x;
    this.aimY = pos.y;
  }

  onMouseUp(): void {
    if (!this.isAiming) return;
    this.isAiming = false;
    const cue = this.balls[0];
    if (cue.pocketed) return;

    const dx = this.dragStartX - this.aimX;
    const dy = this.dragStartY - this.aimY;
    const dist = Math.hypot(dx, dy);
    if (dist < 6) return;

    const power = Math.min(18, dist * 0.14);
    cue.vx = (dx / dist) * power;
    cue.vy = (dy / dist) * power;
    this.shotInProgress = true;
    this.pocketedThisTurn = [];
    this.sfx.playClick();
  }

  private loop = (): void => {
    this.updatePhysics();
    this.draw();
    this.animId = requestAnimationFrame(this.loop);
  };

  private updatePhysics(): void {
    if (!this.shotInProgress) return;

    let moving = false;
    for (const b of this.balls) {
      if (b.pocketed) continue;
      b.x += b.vx;
      b.y += b.vy;
      b.vx *= 0.985;
      b.vy *= 0.985;
      if (Math.hypot(b.vx, b.vy) < 0.08) {
        b.vx = 0;
        b.vy = 0;
      } else {
        moving = true;
      }

      // Cushion bounce
      if (b.x - this.ballR < this.rail) {
        b.x = this.rail + this.ballR;
        b.vx = Math.abs(b.vx) * 0.85;
      } else if (b.x + this.ballR > this.W - this.rail) {
        b.x = this.W - this.rail - this.ballR;
        b.vx = -Math.abs(b.vx) * 0.85;
      }
      if (b.y - this.ballR < this.rail) {
        b.y = this.rail + this.ballR;
        b.vy = Math.abs(b.vy) * 0.85;
      } else if (b.y + this.ballR > this.H - this.rail) {
        b.y = this.H - this.rail - this.ballR;
        b.vy = -Math.abs(b.vy) * 0.85;
      }

      // Pocket check
      for (const p of this.pockets) {
        if (Math.hypot(b.x - p.x, b.y - p.y) < this.pocketR) {
          b.pocketed = true;
          b.vx = 0;
          b.vy = 0;
          this.pocketedThisTurn.push(b);
          this.sfx.playScore();
          break;
        }
      }
    }

    // Ball-to-ball collisions
    for (let i = 0; i < this.balls.length; i++) {
      const a = this.balls[i];
      if (a.pocketed) continue;
      for (let j = i + 1; j < this.balls.length; j++) {
        const b = this.balls[j];
        if (b.pocketed) continue;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dist = Math.hypot(dx, dy);
        const minDist = this.ballR * 2;
        if (dist > 0 && dist < minDist) {
          const nx = dx / dist;
          const ny = dy / dist;
          const overlap = (minDist - dist) / 2;
          a.x -= nx * overlap;
          a.y -= ny * overlap;
          b.x += nx * overlap;
          b.y += ny * overlap;

          const dvx = a.vx - b.vx;
          const dvy = a.vy - b.vy;
          const dot = dvx * nx + dvy * ny;
          if (dot > 0) {
            a.vx -= dot * nx * 0.95;
            a.vy -= dot * ny * 0.95;
            b.vx += dot * nx * 0.95;
            b.vy += dot * ny * 0.95;
          }
        }
      }
    }

    if (!moving) {
      this.shotInProgress = false;
      this.resolveTurn();
    }
  }

  private resolveTurn(): void {
    const cue = this.balls[0];
    const scratched = cue.pocketed;
    if (scratched) {
      cue.pocketed = false;
      cue.x = 210;
      cue.y = this.H / 2;
      cue.vx = 0;
      cue.vy = 0;
    }

    const eightPocketed = this.pocketedThisTurn.some((b) => b.num === 8);
    const myGroup = this.currentPlayer === 1 ? this.player1Group : this.player2Group;
    const remainingMine = myGroup
      ? this.balls.filter((b) => !b.pocketed && b.num !== 0 && b.num !== 8 && (myGroup === 'stripe' ? b.stripe : !b.stripe)).length
      : 7;

    if (eightPocketed) {
      this.gamesPlayed = this.userData.incrementStat('poolPlayed');
      let winningPlayer: 1 | 2;
      if (scratched || remainingMine > 0) {
        if (remainingMine > 0) this.achievements.trackEvent('whoops');
        const other: 1 | 2 = this.currentPlayer === 1 ? 2 : 1;
        winningPlayer = other;
        this.winner = `Player ${other} Wins! (8-ball foul)`;
        this.sfx.playGameOver();
      } else {
        winningPlayer = this.currentPlayer;
        this.winner = `Player ${this.currentPlayer} Wins!`;
        this.sfx.playWin();
      }
      if (winningPlayer === 1) {
        this.p1Wins = this.userData.incrementStat('poolP1Wins');
      } else {
        this.p2Wins = this.userData.incrementStat('poolP2Wins');
      }
      this.statusText = this.winner;
      return;
    }

    const objectPocketed = this.pocketedThisTurn.filter((b) => b.num !== 0 && b.num !== 8);
    if (!this.player1Group && objectPocketed.length > 0) {
      const firstGroup = objectPocketed[0].stripe ? 'stripe' : 'solid';
      if (this.currentPlayer === 1) {
        this.player1Group = firstGroup;
        this.player2Group = firstGroup === 'solid' ? 'stripe' : 'solid';
      } else {
        this.player2Group = firstGroup;
        this.player1Group = firstGroup === 'solid' ? 'stripe' : 'solid';
      }
    }

    const keepTurn =
      !scratched &&
      objectPocketed.some((b) => !myGroup || (myGroup === 'stripe' ? b.stripe : !b.stripe));

    if (!keepTurn) {
      this.currentPlayer = this.currentPlayer === 1 ? 2 : 1;
    }
    const g = this.currentPlayer === 1 ? this.player1Group : this.player2Group;
    const groupLabel = g ? ` (${g}s)` : '';
    this.statusText = `Player ${this.currentPlayer}${groupLabel} Turn — Drag to aim & shoot`;
  }

  private draw(): void {
    const ctx = this.ctx;

    // 1. Textured Mahogany Wood Pool Table Rails
    const woodGrad = ctx.createLinearGradient(0, 0, this.W, this.H);
    woodGrad.addColorStop(0, '#6b2f1b');
    woodGrad.addColorStop(0.5, '#4a1e10');
    woodGrad.addColorStop(1, '#2e1108');
    ctx.fillStyle = woodGrad;
    ctx.fillRect(0, 0, this.W, this.H);

    // Subtle mahogany wood grain lines
    ctx.fillStyle = 'rgba(0, 0, 0, 0.14)';
    for (let gy = 4; gy < this.H; gy += 7) {
      ctx.fillRect(0, gy, this.W, 1.5);
    }
    ctx.fillStyle = 'rgba(255, 215, 170, 0.05)';
    for (let gy = 7; gy < this.H; gy += 11) {
      ctx.fillRect(0, gy, this.W, 1);
    }

    // Outer & inner beveled rail trim
    ctx.strokeStyle = '#1f0b05';
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, this.W - 4, this.H - 4);
    ctx.strokeStyle = '#854d0e';
    ctx.lineWidth = 2;
    ctx.strokeRect(this.rail - 2, this.rail - 2, this.W - (this.rail - 2) * 2, this.H - (this.rail - 2) * 2);

    // Brass diamond sights along top & bottom mahogany rails
    ctx.fillStyle = '#facc15';
    for (let i = 1; i <= 7; i++) {
      if (i === 4) continue;
      const dx = this.rail + ((this.W - this.rail * 2) * i) / 8;
      for (const dy of [this.rail * 0.5, this.H - this.rail * 0.5]) {
        ctx.beginPath();
        ctx.moveTo(dx, dy - 3);
        ctx.lineTo(dx + 3, dy);
        ctx.lineTo(dx, dy + 3);
        ctx.lineTo(dx - 3, dy);
        ctx.closePath();
        ctx.fill();
      }
    }

    // 2. High-Quality Tournament Emerald Felt + Cushion Shadow
    const feltGrad = ctx.createRadialGradient(
      this.W * 0.5,
      this.H * 0.48,
      20,
      this.W * 0.5,
      this.H * 0.5,
      this.W * 0.55
    );
    feltGrad.addColorStop(0, '#1a7a42');
    feltGrad.addColorStop(0.65, '#14532d');
    feltGrad.addColorStop(1, '#0c3b20');
    ctx.fillStyle = feltGrad;
    ctx.fillRect(this.rail, this.rail, this.W - this.rail * 2, this.H - this.rail * 2);

    // Felt inner rail shadow
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.38)';
    ctx.lineWidth = 6;
    ctx.strokeRect(this.rail + 3, this.rail + 3, this.W - (this.rail + 3) * 2, this.H - (this.rail + 3) * 2);

    // Baulk / Head-string line & foot spot
    const headX = this.rail + (this.W - this.rail * 2) * 0.25;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(headX, this.rail + 4);
    ctx.lineTo(headX, this.H - this.rail - 4);
    ctx.stroke();

    // 3. Ornate Brass-Rimmed Pockets
    for (const p of this.pockets) {
      ctx.fillStyle = '#ca8a04';
      ctx.beginPath();
      ctx.arc(p.x, p.y, this.pocketR + 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#050507';
      ctx.beginPath();
      ctx.arc(p.x, p.y, this.pocketR, 0, Math.PI * 2);
      ctx.fill();
    }

    // 4. Aim Line & Sleek Cue Stick
    const cue = this.balls[0];
    if (this.isAiming && !cue.pocketed) {
      const dx = this.dragStartX - this.aimX;
      const dy = this.dragStartY - this.aimY;
      const pull = Math.min(90, Math.hypot(dx, dy));
      const ang = Math.atan2(dy, dx);

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.lineWidth = 1.8;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(cue.x, cue.y);
      ctx.lineTo(cue.x + dx, cue.y + dy);
      ctx.stroke();
      ctx.setLineDash([]);

      // Draw cue stick behind cue ball
      ctx.save();
      ctx.translate(cue.x, cue.y);
      ctx.rotate(ang + Math.PI);
      const offset = this.ballR + 6 + pull * 0.45;
      ctx.fillStyle = '#fef3c7';
      ctx.fillRect(offset, -2, 65, 4);
      ctx.fillStyle = '#78350f';
      ctx.fillRect(offset + 65, -3, 95, 6);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(offset - 3, -2, 3, 4);
      ctx.restore();
    }

    // 5. Clear Glossy 3D Pool Balls
    for (const b of this.balls) {
      if (b.pocketed) continue;

      // Ground shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
      ctx.beginPath();
      ctx.arc(b.x + 2, b.y + 3, this.ballR, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.beginPath();
      ctx.arc(b.x, b.y, this.ballR, 0, Math.PI * 2);
      ctx.clip();

      ctx.fillStyle = b.stripe ? '#f8fafc' : b.color;
      ctx.fillRect(b.x - this.ballR, b.y - this.ballR, this.ballR * 2, this.ballR * 2);

      if (b.stripe) {
        ctx.fillStyle = b.color;
        ctx.fillRect(b.x - this.ballR, b.y - this.ballR * 0.48, this.ballR * 2, this.ballR * 0.96);
      }

      if (b.num > 0) {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(b.x, b.y, 6.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#000000';
        ctx.font = 'bold 9px Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(b.num), b.x, b.y + 0.5);
      }

      // Subtle 3D edge shading (no lens flare)
      const shade = ctx.createRadialGradient(b.x, b.y, this.ballR * 0.45, b.x, b.y, this.ballR);
      shade.addColorStop(0, 'rgba(0, 0, 0, 0)');
      shade.addColorStop(1, 'rgba(0, 0, 0, 0.32)');
      ctx.fillStyle = shade;
      ctx.fillRect(b.x - this.ballR, b.y - this.ballR, this.ballR * 2, this.ballR * 2);

      ctx.restore();
    }
  }
}
