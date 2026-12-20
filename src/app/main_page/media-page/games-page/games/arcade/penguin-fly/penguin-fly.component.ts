import { AfterViewInit, Component, ElementRef, HostListener, OnDestroy, ViewChild } from '@angular/core';
import { UserDataService } from '../../../../../../services/user-data.service';
import { AchievementsService } from '../../../../../../services/achievements.service';
import { MuteButtonComponent } from '../../../../../../misc/mute-button/mute-button.component';
import { SoundEffectsService } from '../../../../../../services/sound-effects.service';
import { GameInstructionsComponent } from '../../../../../../misc/game-instructions/game-instructions.component';

interface Iceberg {
  x: number;
  gapTop: number;
  passed: boolean;
}

interface WindGust {
  x: number;
  y: number;
  len: number;
  speed: number;
  amp: number;
  alpha: number;
  curl: boolean;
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
  simpleUi = false;

  private ctx!: CanvasRenderingContext2D;
  private animId = 0;

  private penguinY = 260;
  private penguinVelocity = 0;
  private readonly penguinX = 110;
  private readonly penguinRadius = 16;
  private readonly gravity = 0.42;
  private readonly flapStrength = -7.5;

  private icebergs: Iceberg[] = [];
  private windGusts: WindGust[] = [];
  private readonly icebergWidth = 64;
  private readonly gapHeight = 155;
  private readonly icebergSpeed = 2.8;
  private frameCount = 0;

  constructor(
    private userData: UserDataService,
    private sfx: SoundEffectsService,
    private achievements: AchievementsService
  ) {
    this.showInstructions = !this.userData.shouldSkipInstructions('penguinFly');
    this.bestScore = this.userData.getHighScore('penguinFly');
    this.totalGames = this.userData.getStat('penguinFlyTotal');
    this.initWindGusts();
  }

  private initWindGusts(): void {
    this.windGusts = Array.from({ length: 14 }, () => ({
      x: Math.random() * this.width,
      y: 35 + Math.random() * (this.height - 70),
      len: 55 + Math.random() * 95,
      speed: 3.4 + Math.random() * 3.6,
      amp: 4 + Math.random() * 8,
      alpha: 0.16 + Math.random() * 0.24,
      curl: Math.random() > 0.45
    }));
  }

  toggleSimpleUi(event: MouseEvent): void {
    event.stopPropagation();
    this.simpleUi = !this.simpleUi;
    if (!this.started || this.gameOver) {
      this.draw();
    }
  }

  ngAfterViewInit(): void {
    if (typeof window === 'undefined') return;
    const canvas = this.canvasRef.nativeElement;
    this.ctx = canvas.getContext('2d')!;
    this.draw();
  }

  ngOnDestroy(): void {
    if (typeof window === 'undefined') return;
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

    for (const gust of this.windGusts) {
      gust.x -= gust.speed;
      if (gust.x + gust.len < -30) {
        gust.x = this.width + 20 + Math.random() * 80;
        gust.y = 35 + Math.random() * (this.height - 70);
        gust.len = 55 + Math.random() * 95;
        gust.speed = 3.4 + Math.random() * 3.6;
      }
    }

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
        if (this.score >= 20) this.achievements.trackEvent('flappy');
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

    if (this.simpleUi) {
      // Plain black and white simple UI
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, this.width, this.height);

      for (const berg of this.icebergs) {
        this.drawSimpleIceberg(ctx, berg.x, 0, this.icebergWidth, berg.gapTop, true);
        const bottomY = berg.gapTop + this.gapHeight;
        this.drawSimpleIceberg(ctx, berg.x, bottomY, this.icebergWidth, this.height - bottomY, false);
      }

      this.drawSimplePenguin(ctx, this.penguinX, this.penguinY);
      return;
    }

    // Art UI: Arctic twilight sky + subtle aurora + distant snowy peaks
    const sky = ctx.createLinearGradient(0, 0, 0, this.height);
    sky.addColorStop(0, '#07111e');
    sky.addColorStop(0.45, '#122c46');
    sky.addColorStop(0.82, '#1f4e6d');
    sky.addColorStop(1, '#2b6a8a');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, this.width, this.height);

    // Subtle northern aurora ribbons
    const nowSec = performance.now() * 0.001;
    const aurora = ctx.createLinearGradient(0, 40, this.width, 220);
    aurora.addColorStop(0, 'rgba(56, 189, 248, 0.04)');
    aurora.addColorStop(0.5, 'rgba(45, 212, 191, 0.14)');
    aurora.addColorStop(1, 'rgba(129, 140, 248, 0.06)');
    ctx.fillStyle = aurora;
    ctx.beginPath();
    ctx.moveTo(0, 120);
    for (let ax = 0; ax <= this.width; ax += 80) {
      const ay = 105 + Math.sin(ax * 0.01 + nowSec * 0.7) * 26;
      ctx.lineTo(ax, ay);
    }
    ctx.lineTo(this.width, 210);
    ctx.lineTo(0, 210);
    ctx.closePath();
    ctx.fill();

    // Distant jagged snow-capped mountain range
    ctx.fillStyle = 'rgba(12, 30, 50, 0.65)';
    ctx.beginPath();
    ctx.moveTo(0, this.height);
    ctx.lineTo(0, 540);
    ctx.lineTo(110, 465);
    ctx.lineTo(220, 525);
    ctx.lineTo(350, 440);
    ctx.lineTo(480, 515);
    ctx.lineTo(620, 455);
    ctx.lineTo(740, 510);
    ctx.lineTo(this.width, 475);
    ctx.lineTo(this.width, this.height);
    ctx.closePath();
    ctx.fill();

    // Gusts of wind (Art UI only)
    this.drawWindGusts(ctx, nowSec);

    // HD Game of Thrones Ice Wall glaciers
    for (const berg of this.icebergs) {
      this.drawIceberg(ctx, berg.x, 0, this.icebergWidth, berg.gapTop, true);
      const bottomY = berg.gapTop + this.gapHeight;
      this.drawIceberg(ctx, berg.x, bottomY, this.icebergWidth, this.height - bottomY, false);
    }

    // HD Cartoon Anime Penguin
    this.drawPenguin(ctx, this.penguinX, this.penguinY);
  }

  private drawWindGusts(ctx: CanvasRenderingContext2D, nowSec: number): void {
    ctx.save();
    ctx.lineCap = 'round';
    for (let i = 0; i < this.windGusts.length; i++) {
      const g = this.windGusts[i];
      const wave = Math.sin(nowSec * 3.2 + i) * g.amp;
      const grad = ctx.createLinearGradient(g.x, g.y, g.x + g.len, g.y);
      grad.addColorStop(0, 'rgba(224, 242, 254, 0)');
      grad.addColorStop(0.35, `rgba(224, 242, 254, ${g.alpha.toFixed(2)})`);
      grad.addColorStop(0.85, `rgba(186, 230, 253, ${(g.alpha * 1.15).toFixed(2)})`);
      grad.addColorStop(1, 'rgba(255, 255, 255, 0)');

      ctx.strokeStyle = grad;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(g.x, g.y);
      ctx.bezierCurveTo(
        g.x + g.len * 0.35,
        g.y - wave,
        g.x + g.len * 0.7,
        g.y + wave,
        g.x + g.len,
        g.y - wave * 0.35
      );
      if (g.curl) {
        const endX = g.x + g.len;
        const endY = g.y - wave * 0.35;
        ctx.arc(endX - 5, endY - 6, 6, Math.PI * 0.4, Math.PI * 1.85, true);
      }
      ctx.stroke();

      // Secondary thin trailing wisp
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(g.x + 12, g.y + 6);
      ctx.quadraticCurveTo(g.x + g.len * 0.5, g.y + 6 + wave * 0.6, g.x + g.len - 8, g.y + 5);
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawSimpleIceberg(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    fromTop: boolean
  ): void {
    ctx.fillStyle = '#000000';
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
  }

  private drawSimplePenguin(ctx: CanvasRenderingContext2D, x: number, y: number): void {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = '#000000';
    ctx.beginPath();
    ctx.ellipse(0, 0, 16, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(14, -3);
    ctx.lineTo(23, 0);
    ctx.lineTo(14, 3);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(8, -4, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  private drawIceberg(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    fromTop: boolean
  ): void {
    if (h <= 0) {
      return;
    }
    ctx.save();

    // Game of Thrones "The Wall" jagged glacial silhouette
    const buildWallPath = () => {
      ctx.beginPath();
      if (fromTop) {
        ctx.moveTo(x, y);
        ctx.lineTo(x + w, y);
        ctx.lineTo(x + w - 2, y + h - 32);
        ctx.lineTo(x + w * 0.78, y + h - 10);
        ctx.lineTo(x + w * 0.62, y + h - 22);
        ctx.lineTo(x + w * 0.48, y + h);
        ctx.lineTo(x + w * 0.28, y + h - 16);
        ctx.lineTo(x + w * 0.14, y + h - 6);
        ctx.lineTo(x + 2, y + h - 26);
      } else {
        ctx.moveTo(x + 2, y + 26);
        ctx.lineTo(x + w * 0.16, y + 8);
        ctx.lineTo(x + w * 0.32, y + 20);
        ctx.lineTo(x + w * 0.52, y);
        ctx.lineTo(x + w * 0.68, y + 18);
        ctx.lineTo(x + w * 0.84, y + 6);
        ctx.lineTo(x + w - 2, y + 30);
        ctx.lineTo(x + w, y + h);
        ctx.lineTo(x, y + h);
      }
      ctx.closePath();
    };

    buildWallPath();
    const iceGrad = ctx.createLinearGradient(x, y, x + w, y + (fromTop ? h : 0));
    iceGrad.addColorStop(0, '#bae6fd');
    iceGrad.addColorStop(0.35, '#38bdf8');
    iceGrad.addColorStop(0.75, '#0369a1');
    iceGrad.addColorStop(1, '#0c4a6e');
    ctx.fillStyle = iceGrad;
    ctx.fill();

    // Clip internal chiseled ice facets & crevasses to the wall silhouette
    ctx.save();
    ctx.clip();

    // Lit left crystalline face
    ctx.fillStyle = 'rgba(240, 249, 255, 0.42)';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + w * 0.46, y);
    ctx.lineTo(x + w * 0.36, y + h);
    ctx.lineTo(x, y + h);
    ctx.closePath();
    ctx.fill();

    // Deep shadowed right face
    ctx.fillStyle = 'rgba(7, 30, 54, 0.45)';
    ctx.beginPath();
    ctx.moveTo(x + w * 0.62, y);
    ctx.lineTo(x + w, y);
    ctx.lineTo(x + w, y + h);
    ctx.lineTo(x + w * 0.54, y + h);
    ctx.closePath();
    ctx.fill();

    // Vertical glacial striations & fracture cracks
    ctx.strokeStyle = 'rgba(224, 242, 254, 0.55)';
    ctx.lineWidth = 1.5;
    for (let sx = x + 12; sx < x + w - 8; sx += 14) {
      ctx.beginPath();
      ctx.moveTo(sx, y + 6);
      ctx.lineTo(sx - 4, y + h * 0.45);
      ctx.lineTo(sx + 3, y + h - 8);
      ctx.stroke();
    }

    // Horizontal frost/ice strata bands
    ctx.strokeStyle = 'rgba(12, 74, 110, 0.35)';
    ctx.lineWidth = 2;
    for (let sy = y + 32; sy < y + h - 24; sy += 44) {
      ctx.beginPath();
      ctx.moveTo(x, sy);
      ctx.lineTo(x + w * 0.5, sy + 6);
      ctx.lineTo(x + w, sy - 3);
      ctx.stroke();
    }

    ctx.restore();

    // Crisp frost-white outer edge highlight
    buildWallPath();
    ctx.strokeStyle = '#e0f2fe';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.restore();
  }

  private drawPenguin(ctx: CanvasRenderingContext2D, x: number, y: number): void {
    ctx.save();
    ctx.translate(x, y);
    const tilt = Math.max(-0.42, Math.min(0.55, this.penguinVelocity * 0.055));
    ctx.rotate(tilt);

    const wingFlap = Math.sin(this.frameCount * 0.45) * 0.45;
    const crestWave = Math.sin(this.frameCount * 0.3) * 2;

    // Tucked orange webbed feet
    ctx.fillStyle = '#f97316';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(-11, 10, 5.5, 2.8, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Fluttering red anime scarf tail
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-4, 2);
    ctx.quadraticCurveTo(-15, -2 + crestWave, -24, 3 - crestWave);
    ctx.stroke();

    // Anime head crest feathers
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.moveTo(-3, -12);
    ctx.lineTo(-10, -21 + crestWave * 0.4);
    ctx.lineTo(1, -14);
    ctx.lineTo(-3, -20 + crestWave * 0.3);
    ctx.lineTo(5, -13);
    ctx.closePath();
    ctx.fill();

    // Chubby HD cartoon body with dark navy gradient & crisp outline
    const bodyGrad = ctx.createLinearGradient(-16, -15, 16, 15);
    bodyGrad.addColorStop(0, '#334155');
    bodyGrad.addColorStop(0.5, '#1e293b');
    bodyGrad.addColorStop(1, '#0f172a');
    ctx.fillStyle = bodyGrad;
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(0, 0, 17, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Creamy white anime belly & face patch
    const bellyGrad = ctx.createRadialGradient(4, 2, 2, 3, 2, 13);
    bellyGrad.addColorStop(0, '#ffffff');
    bellyGrad.addColorStop(1, '#e2e8f0');
    ctx.fillStyle = bellyGrad;
    ctx.beginPath();
    ctx.ellipse(3, 2, 11, 9.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Red scarf collar
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.roundRect(-8, 2, 18, 4.2, 2);
    ctx.fill();

    // Rosy anime cheek blush
    ctx.fillStyle = 'rgba(251, 113, 133, 0.72)';
    ctx.beginPath();
    ctx.ellipse(9, 1.5, 3.2, 1.8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Expressive HD anime eye with iris gradient & dual catchlights
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(8.5, -4.5, 4.8, 5.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    const irisGrad = ctx.createLinearGradient(8, -8, 10, -1);
    irisGrad.addColorStop(0, '#0284c7');
    irisGrad.addColorStop(1, '#38bdf8');
    ctx.fillStyle = irisGrad;
    ctx.beginPath();
    ctx.ellipse(9.5, -4.3, 3, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(9.8, -4.2, 1.6, 0, Math.PI * 2);
    ctx.fill();

    // Specular catchlights
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(8.5, -6.2, 1.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(10.8, -2.8, 0.7, 0, Math.PI * 2);
    ctx.fill();

    // Animated flapping wing
    ctx.save();
    ctx.translate(-3, 2);
    ctx.rotate(-0.35 + wingFlap);
    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(0, 0, 8, 4.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Shaded orange-gold beak with highlight
    const beakGrad = ctx.createLinearGradient(14, -4, 24, 3);
    beakGrad.addColorStop(0, '#fbbf24');
    beakGrad.addColorStop(1, '#ea580c');
    ctx.fillStyle = beakGrad;
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(14, -4);
    ctx.quadraticCurveTo(25, -1, 24, 1);
    ctx.quadraticCurveTo(21, 4, 14, 3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }
}
