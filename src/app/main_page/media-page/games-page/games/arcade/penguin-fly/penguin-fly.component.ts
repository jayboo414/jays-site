import { AfterViewInit, Component, ElementRef, HostListener, OnDestroy, ViewChild } from '@angular/core';
import { UserDataService } from '../../../../../../services/user-data.service';
import { MuteButtonComponent } from '../../../../../../misc/mute-button/mute-button.component';
import { SoundEffectsService } from '../../../../../../services/sound-effects.service';
import { GameInstructionsComponent } from '../../../../../../misc/game-instructions/game-instructions.component';

interface Iceberg {
  x: number;
  gapTop: number;
  passed: boolean;
}

@Component({
  selector: 'app-penguin-fly',
  standalone: true,
  imports: [GameInstructionsComponent, MuteButtonComponent],
  templateUrl: './penguin-fly.component.html',
  styleUrl: './penguin-fly.component.scss'
})
export class PenguinFlyComponent implements AfterViewInit, OnDestroy {
  @ViewChild('gameCanvas') canvasRef!: ElementRef<HTMLCanvasElement>;

  readonly width = 800;
  readonly height = 700;

  score = 0;
  bestScore = 0;
  totalGames = 0;
  started = false;
  gameOver = false;
  showInstructions = true;

  private ctx!: CanvasRenderingContext2D;
  private animId = 0;

  private penguinY = 260;
  private penguinVelocity = 0;
  private readonly penguinX = 110;
  private readonly penguinRadius = 16;
  private readonly gravity = 0.42;
  private readonly flapStrength = -7.5;

  private icebergs: Iceberg[] = [];
  private readonly icebergWidth = 64;
  private readonly gapHeight = 155;
  private readonly icebergSpeed = 2.8;
  private frameCount = 0;

  constructor(
    private userData: UserDataService,
    private sfx: SoundEffectsService
  ) {
    this.showInstructions = !this.userData.shouldSkipInstructions('penguinFly');
    this.bestScore = this.userData.getHighScore('penguinFly');
    this.totalGames = this.userData.getStat('penguinFlyTotal');
  }

  ngAfterViewInit(): void {
    const canvas = this.canvasRef.nativeElement;
    this.ctx = canvas.getContext('2d')!;
    this.draw();
  }

  ngOnDestroy(): void {
    cancelAnimationFrame(this.animId);
  }

  @HostListener('window:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent): void {
    if (event.ctrlKey || event.metaKey || event.altKey) {
      return;
    }
    event.preventDefault();
    this.flap();
  }

  flap(): void {
    if (this.gameOver) {
      return;
    }
    if (!this.started) {
      this.started = true;
      this.loop();
    }
    this.penguinVelocity = this.flapStrength;
    this.sfx.playWoosh();
  }

  resetGame(): void {
    cancelAnimationFrame(this.animId);
    this.penguinY = 260;
    this.penguinVelocity = 0;
    this.icebergs = [];
    this.score = 0;
    this.frameCount = 0;
    this.started = false;
    this.gameOver = false;
    this.draw();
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
    this.penguinVelocity += this.gravity;
    this.penguinY += this.penguinVelocity;

    if (this.frameCount % 95 === 0) {
      const minGapTop = 70;
      const maxGapTop = this.height - this.gapHeight - 70;
      const gapTop = minGapTop + Math.random() * (maxGapTop - minGapTop);
      this.icebergs.push({ x: this.width, gapTop, passed: false });
    }

    for (const berg of this.icebergs) {
      berg.x -= this.icebergSpeed;

      if (!berg.passed && berg.x + this.icebergWidth < this.penguinX) {
        berg.passed = true;
        this.score++;
        if (this.score > this.bestScore) {
          this.bestScore = this.score;
          this.userData.setHighScore('penguinFly', this.bestScore);
        }
      }

      // Collision check
      const withinX =
        this.penguinX + this.penguinRadius > berg.x &&
        this.penguinX - this.penguinRadius < berg.x + this.icebergWidth;
      if (withinX) {
        if (
          this.penguinY - this.penguinRadius < berg.gapTop ||
          this.penguinY + this.penguinRadius > berg.gapTop + this.gapHeight
        ) {
          this.endGame();
        }
      }
    }

    this.icebergs = this.icebergs.filter((b) => b.x + this.icebergWidth > -10);

    if (this.penguinY - this.penguinRadius < 0 || this.penguinY + this.penguinRadius > this.height) {
      this.endGame();
    }
  }

  private endGame(): void {
    if (!this.gameOver) {
      this.gameOver = true;
      this.sfx.playGameOver();
      this.totalGames = this.userData.incrementStat('penguinFlyTotal');
    }
  }

  private draw(): void {
    const ctx = this.ctx;
    // Arctic sky background
    const sky = ctx.createLinearGradient(0, 0, 0, this.height);
    sky.addColorStop(0, '#0f2027');
    sky.addColorStop(0.5, '#203a43');
    sky.addColorStop(1, '#2c5364');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, this.width, this.height);

    // Icebergs
    for (const berg of this.icebergs) {
      this.drawIceberg(ctx, berg.x, 0, this.icebergWidth, berg.gapTop, true);
      const bottomY = berg.gapTop + this.gapHeight;
      this.drawIceberg(ctx, berg.x, bottomY, this.icebergWidth, this.height - bottomY, false);
    }

    // Penguin
    this.drawPenguin(ctx, this.penguinX, this.penguinY);
  }

  private drawIceberg(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    fromTop: boolean
  ): void {
    ctx.fillStyle = '#d8f3ff';
    ctx.strokeStyle = '#6ec1e4';
    ctx.lineWidth = 3;

    ctx.beginPath();
    if (fromTop) {
      ctx.moveTo(x, y);
      ctx.lineTo(x + w, y);
      ctx.lineTo(x + w - 6, y + h - 18);
      ctx.lineTo(x + w / 2, y + h);
      ctx.lineTo(x + 6, y + h - 18);
    } else {
      ctx.moveTo(x + 6, y + 18);
      ctx.lineTo(x + w / 2, y);
      ctx.lineTo(x + w - 6, y + 18);
      ctx.lineTo(x + w, y + h);
      ctx.lineTo(x, y + h);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  private drawPenguin(ctx: CanvasRenderingContext2D, x: number, y: number): void {
    ctx.save();
    ctx.translate(x, y);

    // Body
    ctx.fillStyle = '#111111';
    ctx.beginPath();
    ctx.ellipse(0, 0, 16, 13, 0, 0, Math.PI * 2);
    ctx.fill();

    // White belly
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(2, 2, 10, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Wing
    ctx.fillStyle = '#222222';
    ctx.beginPath();
    ctx.ellipse(-3, 2, 7, 4, -0.3, 0, Math.PI * 2);
    ctx.fill();

    // Eye
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(8, -5, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#000000';
    ctx.beginPath();
    ctx.arc(9, -5, 1.8, 0, Math.PI * 2);
    ctx.fill();

    // Beak
    ctx.fillStyle = '#ff8c00';
    ctx.beginPath();
    ctx.moveTo(14, -3);
    ctx.lineTo(23, 0);
    ctx.lineTo(14, 3);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }
}
