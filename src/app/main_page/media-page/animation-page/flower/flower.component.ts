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

interface FlowerShape {
  name: string;
  petals: number;
  baseRadius: number;
  petalAmp: number;
  sharpness: number; // >1 = pointed, <1 = rounded/broad
  notch: number;     // sakura-style petal tip notch depth
  centerRatio: number;
  swayAmp: number;
}

interface ColorPalette {
  petal: [number, number, number];
  shadow: [number, number, number];
  highlight: [number, number, number];
  outline: [number, number, number];
  center: [number, number, number];
}

interface MorphingFlower {
  xFrac: number;
  yFrac: number;
  stemHeight: number;
  scale: number;
  fromShape: number;
  toShape: number;
  morphT: number;
  morphSpeed: number;
  fromColor: number;
  toColor: number;
  colorT: number;
  colorSpeed: number;
  rot: number;
  rotSpeed: number;
  swayPhase: number;
  pulsePhase: number;
  opacityPhase: number;
}

interface DriftingPetal {
  x: number;
  y: number;
  vx: number;
  vy: number;
  hue: number;
  life: number;
  maxLife: number;
  sparkle: boolean;
}

const PIXEL_SCALE = 4;

const FLOWER_SHAPES: FlowerShape[] = [
  // 0: Sakura (5 notched anime cherry-blossom petals)
  { name: 'Sakura', petals: 5, baseRadius: 0.56, petalAmp: 0.42, sharpness: 0.85, notch: 0.16, centerRatio: 0.22, swayAmp: 0.05 },
  // 1: Daisy (12 slender rounded petals)
  { name: 'Daisy', petals: 12, baseRadius: 0.44, petalAmp: 0.54, sharpness: 1.35, notch: 0.0, centerRatio: 0.28, swayAmp: 0.04 },
  // 2: Star Lily (6 pointed anime star petals)
  { name: 'Lily', petals: 6, baseRadius: 0.42, petalAmp: 0.58, sharpness: 1.9, notch: 0.0, centerRatio: 0.18, swayAmp: 0.06 },
  // 3: Clover / Hydrangea (4 plump heart-like petals)
  { name: 'Hydrangea', petals: 4, baseRadius: 0.6, petalAmp: 0.36, sharpness: 0.72, notch: 0.12, centerRatio: 0.2, swayAmp: 0.045 },
  // 4: Sunflower / Lotus (14 rich layered petals)
  { name: 'Lotus', petals: 14, baseRadius: 0.52, petalAmp: 0.46, sharpness: 1.55, notch: 0.0, centerRatio: 0.32, swayAmp: 0.035 },
  // 5: Bellflower (3 broad cupped petals)
  { name: 'Bellflower', petals: 3, baseRadius: 0.62, petalAmp: 0.35, sharpness: 0.78, notch: 0.06, centerRatio: 0.22, swayAmp: 0.055 }
];

const PALETTES: ColorPalette[] = [
  // Sakura Pink
  { petal: [255, 168, 206], shadow: [224, 108, 164], highlight: [255, 225, 240], outline: [92, 32, 68], center: [255, 232, 120] },
  // Anime Lavender
  { petal: [196, 152, 255], shadow: [142, 92, 218], highlight: [236, 218, 255], outline: [62, 30, 108], center: [255, 240, 150] },
  // Sky Cyan
  { petal: [128, 224, 255], shadow: [68, 164, 224], highlight: [215, 248, 255], outline: [28, 72, 112], center: [255, 224, 102] },
  // Coral Rose
  { petal: [255, 132, 124], shadow: [214, 72, 78], highlight: [255, 204, 196], outline: [96, 24, 34], center: [255, 242, 140] },
  // Marigold Gold
  { petal: [255, 208, 92], shadow: [232, 144, 36], highlight: [255, 244, 178], outline: [104, 54, 14], center: [164, 78, 28] },
  // Mint Blossom
  { petal: [142, 242, 198], shadow: [76, 192, 148], highlight: [222, 255, 238], outline: [24, 82, 62], center: [255, 196, 222] }
];

@Component({
  selector: 'app-flower',
  standalone: true,
  imports: [],
  templateUrl: './flower.component.html',
  styleUrl: './flower.component.scss'
})
export class FlowerComponent implements AfterViewInit, OnDestroy {
  @ViewChild('flowerCanvas') canvasRef!: ElementRef<HTMLCanvasElement>;

  private ctx!: CanvasRenderingContext2D;
  private animId = 0;
  private gridW = 240;
  private gridH = 160;
  private time = 0;
  private readonly isBrowser: boolean;

  private flowers: MorphingFlower[] = [];
  private petals: DriftingPetal[] = [];
  private pointerX = -1;
  private pointerY = -1;

  constructor(@Inject(PLATFORM_ID) platformId: Object) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  ngAfterViewInit(): void {
    if (!this.isBrowser) {
      return;
    }
    const canvas = this.canvasRef.nativeElement;
    this.ctx = canvas.getContext('2d')!;
    this.resizeCanvas();
    this.initScene();
    window.addEventListener('resize', this.onResize);
    this.loop();
  }

  ngOnDestroy(): void {
    if (!this.isBrowser) {
      return;
    }
    cancelAnimationFrame(this.animId);
    window.removeEventListener('resize', this.onResize);
  }

  onPointerMove(event: MouseEvent): void {
    const rect = this.canvasRef.nativeElement.getBoundingClientRect();
    this.pointerX = ((event.clientX - rect.left) / rect.width) * this.gridW;
    this.pointerY = ((event.clientY - rect.top) / rect.height) * this.gridH;
  }

  onPointerClick(event: MouseEvent): void {
    this.onPointerMove(event);
    for (let i = 0; i < 16; i++) {
      const angle = (Math.PI * 2 * i) / 16 + Math.random() * 0.3;
      const spd = 0.4 + Math.random() * 0.9;
      this.petals.push({
        x: this.pointerX,
        y: this.pointerY,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd - 0.3,
        hue: Math.random() * 360,
        life: 0,
        maxLife: 70 + Math.random() * 50,
        sparkle: i % 3 === 0
      });
    }
  }

  private onResize = (): void => {
    this.resizeCanvas();
  };

  private resizeCanvas(): void {
    const canvas = this.canvasRef.nativeElement;
    const rect = canvas.parentElement?.getBoundingClientRect();
    const w = rect ? rect.width : window.innerWidth;
    const h = rect ? rect.height : window.innerHeight - 144;
    this.gridW = Math.max(160, Math.floor(w / PIXEL_SCALE));
    this.gridH = Math.max(110, Math.floor(h / PIXEL_SCALE));
    canvas.width = this.gridW;
    canvas.height = this.gridH;
  }

  private initScene(): void {
    // Hero centerpiece flower + surrounding garden of morphing anime pixel flowers
    const layout = [
      { xFrac: 0.50, yFrac: 0.46, stemHeight: 0.42, scale: 1.38 },
      { xFrac: 0.22, yFrac: 0.54, stemHeight: 0.34, scale: 0.98 },
      { xFrac: 0.78, yFrac: 0.53, stemHeight: 0.35, scale: 1.02 },
      { xFrac: 0.35, yFrac: 0.66, stemHeight: 0.26, scale: 0.80 },
      { xFrac: 0.66, yFrac: 0.67, stemHeight: 0.25, scale: 0.82 },
      { xFrac: 0.11, yFrac: 0.68, stemHeight: 0.24, scale: 0.68 },
      { xFrac: 0.89, yFrac: 0.68, stemHeight: 0.24, scale: 0.70 }
    ];

    this.flowers = layout.map((cfg, idx) => {
      const fromShape = idx % FLOWER_SHAPES.length;
      const toShape = (idx + 2) % FLOWER_SHAPES.length;
      const fromColor = idx % PALETTES.length;
      const toColor = (idx + 1) % PALETTES.length;
      return {
        ...cfg,
        fromShape,
        toShape,
        morphT: (idx * 0.17) % 1,
        morphSpeed: 0.0022 + (idx % 3) * 0.0004,
        fromColor,
        toColor,
        colorT: (idx * 0.23) % 1,
        colorSpeed: 0.003 + (idx % 2) * 0.0006,
        rot: idx * 0.7,
        rotSpeed: (idx % 2 === 0 ? 1 : -1) * (0.0025 + idx * 0.0003),
        swayPhase: idx * 1.1,
        pulsePhase: idx * 0.9,
        opacityPhase: idx * 1.4
      };
    });

    this.petals = Array.from({ length: 34 }, () => this.spawnDriftingPetal(true));
  }

  private spawnDriftingPetal(randomY: boolean): DriftingPetal {
    return {
      x: Math.random() * this.gridW,
      y: randomY ? Math.random() * this.gridH : -4,
      vx: 0.12 + Math.random() * 0.22,
      vy: 0.16 + Math.random() * 0.26,
      hue: Math.random() * 360,
      life: 0,
      maxLife: 180 + Math.random() * 140,
      sparkle: Math.random() < 0.35
    };
  }

  private loop = (): void => {
    this.time++;
    this.update();
    this.draw();
    this.animId = requestAnimationFrame(this.loop);
  };

  private update(): void {
    for (const f of this.flowers) {
      f.morphT += f.morphSpeed;
      if (f.morphT >= 1) {
        f.morphT -= 1;
        f.fromShape = f.toShape;
        f.toShape = (f.toShape + 1 + Math.floor(Math.random() * (FLOWER_SHAPES.length - 1))) % FLOWER_SHAPES.length;
      }

      f.colorT += f.colorSpeed;
      if (f.colorT >= 1) {
        f.colorT -= 1;
        f.fromColor = f.toColor;
        f.toColor = (f.toColor + 1 + Math.floor(Math.random() * (PALETTES.length - 1))) % PALETTES.length;
      }

      f.rot += f.rotSpeed;
    }

    for (let i = 0; i < this.petals.length; i++) {
      const p = this.petals[i];
      p.x += p.vx + Math.sin(this.time * 0.04 + i) * 0.12;
      p.y += p.vy;
      p.hue = (p.hue + 0.6) % 360;
      p.life++;

      if (p.y > this.gridH + 6 || p.x > this.gridW + 6 || p.life >= p.maxLife) {
        this.petals[i] = this.spawnDriftingPetal(false);
      }
    }
  }

  private draw(): void {
    const ctx = this.ctx;
    const w = this.gridW;
    const h = this.gridH;

    // 1. Slowly shifting anime twilight/pastel sky backdrop
    const skyShift = this.time * 0.25;
    const h1 = (280 + Math.sin(skyShift * 0.015) * 45 + 360) % 360;
    const h2 = (335 + Math.cos(skyShift * 0.012) * 40 + 360) % 360;
    const h3 = (210 + Math.sin(skyShift * 0.018) * 35 + 360) % 360;

    const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
    skyGrad.addColorStop(0, `hsl(${h1}, 58%, 22%)`);
    skyGrad.addColorStop(0.55, `hsl(${h2}, 62%, 38%)`);
    skyGrad.addColorStop(1, `hsl(${h3}, 55%, 30%)`);
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, h);

    // Soft pixel dithered anime sun/moon glow behind the center flower
    const glowR = Math.round(Math.min(w, h) * 0.34);
    const gx = Math.round(w * 0.5);
    const gy = Math.round(h * 0.44);
    for (let r = glowR; r > 4; r -= 5) {
      const alpha = 0.035 * (1 - r / glowR);
      ctx.fillStyle = `hsla(${(h2 + 30) % 360}, 90%, 82%, ${alpha.toFixed(3)})`;
      ctx.fillRect(gx - r, gy - r, r * 2, r * 2);
    }

    // 2. Rolling pixel meadow hills at the bottom
    const hillTop = Math.floor(h * 0.72);
    const grassHue = (128 + Math.sin(this.time * 0.008) * 18 + 360) % 360;
    ctx.fillStyle = `hsl(${grassHue}, 44%, 24%)`;
    for (let x = 0; x < w; x++) {
      const wave = Math.round(Math.sin(x * 0.045 + 0.5) * 4 + Math.cos(x * 0.02) * 3);
      ctx.fillRect(x, hillTop + wave, 1, h - (hillTop + wave));
    }
    ctx.fillStyle = `hsl(${(grassHue + 12) % 360}, 48%, 32%)`;
    for (let x = 0; x < w; x++) {
      const wave = Math.round(Math.sin(x * 0.06 + 2.2) * 3 + 7);
      ctx.fillRect(x, hillTop + wave, 1, h - (hillTop + wave));
    }

    // 3. Draw back-to-front flowers
    const sorted = [...this.flowers].sort((a, b) => a.scale - b.scale);
    for (const f of sorted) {
      this.drawMorphingFlower(ctx, f);
    }

    // 4. Drifting pixel petals & anime sparkles
    for (const p of this.petals) {
      const fade = Math.sin((p.life / p.maxLife) * Math.PI);
      const px = Math.round(p.x);
      const py = Math.round(p.y);
      if (p.sparkle) {
        const twinkle = 0.45 + 0.55 * Math.abs(Math.sin(this.time * 0.14 + px));
        ctx.fillStyle = `hsla(${p.hue}, 95%, 88%, ${(fade * twinkle).toFixed(2)})`;
        ctx.fillRect(px, py, 1, 1);
        if (twinkle > 0.72) {
          ctx.fillRect(px - 1, py, 3, 1);
          ctx.fillRect(px, py - 1, 1, 3);
        }
      } else {
        ctx.fillStyle = `hsla(${p.hue}, 85%, 78%, ${(fade * 0.88).toFixed(2)})`;
        ctx.fillRect(px, py, 2, 1);
        ctx.fillRect(px + 1, py + 1, 1, 1);
      }
    }
  }

  private drawMorphingFlower(ctx: CanvasRenderingContext2D, f: MorphingFlower): void {
    const w = this.gridW;
    const h = this.gridH;
    const sway = Math.sin(this.time * 0.028 + f.swayPhase) * 2.4 * f.scale;
    const cx = Math.round(f.xFrac * w + sway);
    const cy = Math.round(f.yFrac * h + Math.cos(this.time * 0.022 + f.pulsePhase) * 1.2);
    const stemBaseX = Math.round(f.xFrac * w);
    const stemBaseY = Math.min(h - 2, Math.round((f.yFrac + f.stemHeight) * h));

    const easeMorph = this.easeInOutCubic(f.morphT);
    const easeColor = this.easeInOutCubic(f.colorT);

    // Subtle fading/blooming opacity pulse as colors shift
    const fadeAlpha = 0.72 + 0.28 * (0.5 + 0.5 * Math.sin(this.time * 0.024 + f.opacityPhase));

    // Draw pixel-art curved stem + anime leaves
    this.drawPixelStem(ctx, stemBaseX, stemBaseY, cx, cy, f.scale, fadeAlpha);

    // Interpolate color palette
    const cA = PALETTES[f.fromColor];
    const cB = PALETTES[f.toColor];
    const petalRgb = this.lerpRgb(cA.petal, cB.petal, easeColor);
    const shadowRgb = this.lerpRgb(cA.shadow, cB.shadow, easeColor);
    const highlightRgb = this.lerpRgb(cA.highlight, cB.highlight, easeColor);
    const outlineRgb = this.lerpRgb(cA.outline, cB.outline, easeColor);
    const centerRgb = this.lerpRgb(cA.center, cB.center, easeColor);

    const shapeA = FLOWER_SHAPES[f.fromShape];
    const shapeB = FLOWER_SHAPES[f.toShape];

    const baseSize = Math.min(w, h) * 0.145 * f.scale;
    const maxR = Math.ceil(baseSize * 1.15);
    const centerR = this.lerp(shapeA.centerRatio, shapeB.centerRatio, easeMorph) * baseSize;

    // Rasterize pixel-by-pixel inside the bounding box for crisp cartoon anime pixel outlines + cel shading!
    for (let dy = -maxR; dy <= maxR; dy++) {
      for (let dx = -maxR; dx <= maxR; dx++) {
        const dist = Math.hypot(dx, dy);
        if (dist > maxR) continue;

        const angle = Math.atan2(dy, dx) - f.rot;
        const rA = this.evalShapeRadius(shapeA, angle) * baseSize;
        const rB = this.evalShapeRadius(shapeB, angle) * baseSize;
        const targetR = this.lerp(rA, rB, easeMorph);

        if (dist > targetR + 1.35) continue;

        const px = cx + dx;
        const py = cy + dy;

        if (dist <= centerR + 1.1) {
          // Flower center with anime outline & cute highlight dot
          if (dist >= centerR - 0.1) {
            ctx.fillStyle = this.rgba(outlineRgb, fadeAlpha);
          } else if (dx < -centerR * 0.25 && dy < -centerR * 0.25) {
            ctx.fillStyle = `rgba(255, 255, 255, ${(fadeAlpha * 0.95).toFixed(2)})`;
          } else {
            ctx.fillStyle = this.rgba(centerRgb, fadeAlpha);
          }
          ctx.fillRect(px, py, 1, 1);
          continue;
        }

        // Outer crisp anime pixel outline
        if (dist >= targetR - 0.15) {
          ctx.fillStyle = this.rgba(outlineRgb, fadeAlpha);
        } else if (dist < targetR * 0.56) {
          // Inner shadow band near center
          ctx.fillStyle = this.rgba(shadowRgb, fadeAlpha);
        } else if (dy < -targetR * 0.18 && dist > targetR * 0.68) {
          // Top cel-shaded anime highlight rim
          ctx.fillStyle = this.rgba(highlightRgb, fadeAlpha);
        } else {
          ctx.fillStyle = this.rgba(petalRgb, fadeAlpha);
        }

        ctx.fillRect(px, py, 1, 1);
      }
    }
  }

  private evalShapeRadius(shape: FlowerShape, angle: number): number {
    const wave = Math.abs(Math.cos((shape.petals * angle) / 2));
    const lobe = Math.pow(wave, shape.sharpness);
    let r = shape.baseRadius + shape.petalAmp * lobe;

    if (shape.notch > 0) {
      // Subtle sakura-style notch at the tip of each petal
      const tipProximity = Math.pow(Math.max(0, Math.cos(shape.petals * angle)), 6);
      r -= shape.notch * tipProximity;
    }
    return r;
  }

  private drawPixelStem(
    ctx: CanvasRenderingContext2D,
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    scale: number,
    alpha: number
  ): void {
    const steps = Math.max(8, Math.abs(y0 - y1));
    const thickness = scale > 1.1 ? 2 : 1;

    ctx.fillStyle = `rgba(42, 138, 72, ${alpha.toFixed(2)})`;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const sx = Math.round(this.lerp(x0, x1, t * t));
      const sy = Math.round(this.lerp(y0, y1, t));
      ctx.fillRect(sx, sy, thickness, 1);
    }

    // Two cute pixel leaves along the stem
    const midY = Math.round(this.lerp(y0, y1, 0.45));
    const midX = Math.round(this.lerp(x0, x1, 0.2));
    const leafLen = Math.max(4, Math.round(7 * scale));

    ctx.fillStyle = `rgba(68, 178, 96, ${alpha.toFixed(2)})`;
    for (let lx = 1; lx <= leafLen; lx++) {
      const h = Math.max(1, Math.round((1 - lx / (leafLen + 1)) * 2.5));
      ctx.fillRect(midX - lx, midY - Math.floor(lx * 0.4), 1, h);
      ctx.fillRect(midX + lx, midY + 2 - Math.floor(lx * 0.4), 1, h);
    }
  }

  private lerp(a: number, b: number, t: number): number {
    return a + (b - a) * t;
  }

  private lerpRgb(a: [number, number, number], b: [number, number, number], t: number): [number, number, number] {
    return [
      Math.round(this.lerp(a[0], b[0], t)),
      Math.round(this.lerp(a[1], b[1], t)),
      Math.round(this.lerp(a[2], b[2], t))
    ];
  }

  private rgba(rgb: [number, number, number], alpha: number): string {
    return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha.toFixed(2)})`;
  }

  private easeInOutCubic(t: number): number {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }
}
