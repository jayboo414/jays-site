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

type FlowerStyle = 'impasto' | 'ghibli' | 'ascii' | 'lifelike';

interface MorphingFlower {
  style: FlowerStyle;
  randomHue: number;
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
  // 0: Rose (7 lush overlapping cupped petals)
  { name: 'Rose', petals: 7, baseRadius: 0.56, petalAmp: 0.36, sharpness: 0.78, notch: 0.14, centerRatio: 0.24, swayAmp: 0.045 },
  // 1: Tulip (3 sculptural Cézanne cupped lobes)
  { name: 'Tulip', petals: 3, baseRadius: 0.60, petalAmp: 0.38, sharpness: 0.88, notch: 0.08, centerRatio: 0.20, swayAmp: 0.05 },
  // 2: Sunflower (16 radiant Van Gogh crown petals)
  { name: 'Sunflower', petals: 16, baseRadius: 0.50, petalAmp: 0.48, sharpness: 1.62, notch: 0.0, centerRatio: 0.34, swayAmp: 0.035 },
  // 3: Daisy (12 slender star-like petals)
  { name: 'Daisy', petals: 12, baseRadius: 0.44, petalAmp: 0.54, sharpness: 1.38, notch: 0.0, centerRatio: 0.28, swayAmp: 0.04 },
  // 4: Lily (6 pointed expressive star petals)
  { name: 'Lily', petals: 6, baseRadius: 0.42, petalAmp: 0.58, sharpness: 1.92, notch: 0.0, centerRatio: 0.18, swayAmp: 0.055 },
  // 5: Orchid (5 exotic sculptural notched petals)
  { name: 'Orchid', petals: 5, baseRadius: 0.48, petalAmp: 0.48, sharpness: 1.15, notch: 0.18, centerRatio: 0.22, swayAmp: 0.05 },
  // 6: Lavender (8 slender Provençal spike petals)
  { name: 'Lavender', petals: 8, baseRadius: 0.46, petalAmp: 0.50, sharpness: 1.48, notch: 0.04, centerRatio: 0.20, swayAmp: 0.06 },
  // 7: Peony (10 ruffled painterly petals)
  { name: 'Peony', petals: 10, baseRadius: 0.58, petalAmp: 0.38, sharpness: 0.76, notch: 0.14, centerRatio: 0.26, swayAmp: 0.04 },
  // 8: Hydrangea (4 plump geometric color-plane florets)
  { name: 'Hydrangea', petals: 4, baseRadius: 0.62, petalAmp: 0.35, sharpness: 0.70, notch: 0.14, centerRatio: 0.20, swayAmp: 0.045 },
  // 9: Marigold (14 dense notched saffron petals)
  { name: 'Marigold', petals: 14, baseRadius: 0.54, petalAmp: 0.44, sharpness: 1.25, notch: 0.10, centerRatio: 0.30, swayAmp: 0.038 }
];

const PALETTES: ColorPalette[] = [
  // 0: Rose — Alizarin Crimson & Vermilion
  { petal: [216, 62, 74], shadow: [138, 28, 46], highlight: [248, 152, 134], outline: [58, 16, 28], center: [242, 194, 72] },
  // 1: Tulip — Cézanne Terracotta & Cadmium Orange
  { petal: [236, 114, 52], shadow: [168, 62, 28], highlight: [252, 196, 108], outline: [72, 28, 18], center: [245, 218, 92] },
  // 2: Sunflower — Van Gogh Arles Cadmium Yellow & Burnt Umber
  { petal: [248, 198, 46], shadow: [198, 124, 24], highlight: [255, 242, 148], outline: [78, 42, 14], center: [92, 48, 22] },
  // 3: Daisy — Impasto Cream & Cobalt Shadow
  { petal: [246, 240, 220], shadow: [164, 178, 206], highlight: [255, 254, 244], outline: [46, 58, 96], center: [238, 178, 42] },
  // 4: Lily — Warm Ivory & Ochre-Rose
  { petal: [244, 206, 188], shadow: [192, 118, 114], highlight: [255, 242, 226], outline: [82, 36, 44], center: [228, 152, 44] },
  // 5: Orchid — Mauve-Violet & Ochre Lip
  { petal: [188, 112, 204], shadow: [112, 48, 138], highlight: [236, 188, 242], outline: [52, 20, 74], center: [244, 186, 68] },
  // 6: Lavender — Provençal Ultramarine-Violet
  { petal: [148, 128, 226], shadow: [86, 68, 168], highlight: [212, 198, 248], outline: [36, 28, 92], center: [232, 214, 124] },
  // 7: Peony — Coral-Blush & Rose Ochre
  { petal: [242, 146, 164], shadow: [184, 78, 108], highlight: [255, 214, 222], outline: [88, 28, 52], center: [248, 216, 104] },
  // 8: Hydrangea — Cerulean & Prussian Blue
  { petal: [96, 168, 228], shadow: [44, 96, 168], highlight: [186, 226, 252], outline: [20, 44, 94], center: [232, 224, 136] },
  // 9: Marigold — Deep Saffron & Burnt Sienna
  { petal: [244, 148, 38], shadow: [182, 74, 18], highlight: [255, 216, 98], outline: [84, 34, 12], center: [132, 54, 18] }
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
    // 36-flower garden (3x density) mixing impasto, Studio Ghibli, ASCII art, and lifelike flowers with random colors
    const styles: FlowerStyle[] = ['impasto', 'ghibli', 'ascii', 'lifelike'];
    const layout: Array<{ style: FlowerStyle; xFrac: number; yFrac: number; stemHeight: number; scale: number }> = [];
    for (let i = 0; i < 36; i++) {
      const col = i % 9;
      const row = Math.floor(i / 9);
      const xFrac = 0.06 + (col / 8) * 0.88 + (Math.random() - 0.5) * 0.05;
      const yFrac = 0.36 + (row / 3) * 0.44 + (Math.random() - 0.5) * 0.05;
      const scale = Math.max(0.5, 1.24 - row * 0.17 + (Math.random() - 0.5) * 0.18);
      const stemHeight = Math.max(0.14, 0.92 - yFrac);
      layout.push({
        style: styles[i % styles.length],
        xFrac: Math.min(0.95, Math.max(0.05, xFrac)),
        yFrac: Math.min(0.84, Math.max(0.32, yFrac)),
        stemHeight,
        scale
      });
    }

    this.flowers = layout.map((cfg, idx) => {
      const fromShape = Math.floor(Math.random() * FLOWER_SHAPES.length);
      const toShape = Math.floor(Math.random() * FLOWER_SHAPES.length);
      const fromColor = Math.floor(Math.random() * PALETTES.length);
      const toColor = Math.floor(Math.random() * PALETTES.length);
      return {
        ...cfg,
        randomHue: Math.floor(Math.random() * 360),
        fromShape,
        toShape,
        morphT: Math.random(),
        morphSpeed: 0.002 + (idx % 3) * 0.0004,
        fromColor,
        toColor,
        colorT: Math.random(),
        colorSpeed: 0.0028 + (idx % 2) * 0.0006,
        rot: Math.random() * Math.PI * 2,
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
    if (document.hidden) {
      this.animId = requestAnimationFrame(this.loop);
      return;
    }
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

    // 1. Van Gogh ultramarine/cobalt & golden-ochre swirling oil sky
    const skyShift = this.time * 0.22;
    const h1 = (224 + Math.sin(skyShift * 0.015) * 14 + 360) % 360;
    const h2 = (212 + Math.cos(skyShift * 0.012) * 18 + 360) % 360;
    const h3 = (44 + Math.sin(skyShift * 0.018) * 12 + 360) % 360;

    const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
    skyGrad.addColorStop(0, `hsl(${h1}, 68%, 16%)`);
    skyGrad.addColorStop(0.55, `hsl(${h2}, 58%, 32%)`);
    skyGrad.addColorStop(1, `hsl(${h3}, 56%, 44%)`);
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, h);

    // Van Gogh swirling impasto sky brushstrokes
    const skyLimit = Math.floor(h * 0.72);
    for (let y = 4; y < skyLimit; y += 5) {
      for (let x = 3; x < w; x += 8) {
        const swirl =
          Math.sin(x * 0.04 + y * 0.05 + this.time * 0.018) +
          Math.cos(x * 0.025 - y * 0.04 - this.time * 0.012);
        const len = 3 + Math.round(Math.abs(swirl) * 2);
        const isWarm = swirl > 0.85;
        ctx.fillStyle = isWarm
          ? `hsla(${46 + Math.round(swirl * 10)}, 86%, 72%, 0.28)`
          : `hsla(${214 + Math.round(swirl * 16)}, 72%, ${42 + Math.round(swirl * 12)}%, 0.34)`;
        ctx.fillRect(x, y + Math.round(swirl * 1.5), len, 1);
      }
    }

    // Radiant Van Gogh halo & concentric impasto rings behind the centerpiece
    const glowR = Math.round(Math.min(w, h) * 0.36);
    const gx = Math.round(w * 0.5);
    const gy = Math.round(h * 0.42);
    for (let r = glowR; r > 6; r -= 6) {
      const alpha = 0.055 * (1 - r / glowR);
      ctx.fillStyle = `hsla(46, 94%, 74%, ${alpha.toFixed(3)})`;
      ctx.fillRect(gx - r, gy - r, r * 2, r * 2);
      // Dashed impasto halo ring
      const steps = Math.max(8, Math.round(r * 0.55));
      ctx.fillStyle = `hsla(48, 96%, 80%, ${(0.18 * (1 - r / glowR)).toFixed(3)})`;
      for (let s = 0; s < steps; s += 2) {
        const ang = (s / steps) * Math.PI * 2 + this.time * 0.008 * (r % 12 === 0 ? 1 : -1);
        const rx = Math.round(gx + Math.cos(ang) * r);
        const ry = Math.round(gy + Math.sin(ang) * r);
        ctx.fillRect(rx, ry, 2, 1);
      }
    }

    // 2. Cézanne constructive color-plane hills at the bottom
    const hillTop = Math.floor(h * 0.70);
    // Distant cool viridian-blue ridge
    ctx.fillStyle = 'hsl(154, 42%, 22%)';
    for (let x = 0; x < w; x++) {
      const facet = Math.floor(x / 10) * 10;
      const wave = Math.round(Math.sin(facet * 0.04 + 0.5) * 5 + Math.cos(x * 0.02) * 2);
      ctx.fillRect(x, hillTop + wave, 1, h - (hillTop + wave));
    }
    // Midground warm ochre & olive-sage constructive planes
    for (let x = 0; x < w; x++) {
      const planeIdx = Math.floor(x / 12);
      const isOchrePlane = planeIdx % 3 === 0;
      ctx.fillStyle = isOchrePlane ? 'hsl(42, 48%, 34%)' : 'hsl(118, 38%, 27%)';
      const wave = Math.round(Math.sin(x * 0.055 + 2.1) * 3 + 7);
      ctx.fillRect(x, hillTop + wave, 1, h - (hillTop + wave));
    }
    // Foreground impasto meadow brushstrokes
    for (let y = hillTop + 10; y < h; y += 4) {
      for (let x = (y % 8); x < w; x += 7) {
        const tone = (x + y) % 3;
        ctx.fillStyle = tone === 0
          ? 'hsla(46, 66%, 46%, 0.42)'
          : tone === 1
            ? 'hsla(138, 46%, 36%, 0.45)'
            : 'hsla(24, 52%, 34%, 0.35)';
        ctx.fillRect(x, y, 3, 1);
      }
    }

    // 3. Draw back-to-front flowers
    const sorted = [...this.flowers].sort((a, b) => a.scale - b.scale);
    for (const f of sorted) {
      if (f.style === 'ghibli') {
        this.drawGhibliFlower(ctx, f);
      } else if (f.style === 'ascii') {
        this.drawAsciiFlower(ctx, f);
      } else if (f.style === 'lifelike') {
        this.drawLifelikeFlower(ctx, f);
      } else {
        this.drawMorphingFlower(ctx, f);
      }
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

        // Van Gogh directional impasto brushstroke + Cézanne sculptural color-plane shading
        const impasto = Math.sin(dist * 11 + angle * 3 + this.time * 0.02);
        const facet = ((Math.floor((dx + dy) * 3) + Math.floor(angle * 2)) % 2 === 0);

        if (dist >= targetR - 0.14) {
          ctx.fillStyle = this.rgba(outlineRgb, fadeAlpha);
        } else if (dist < targetR * 0.54 || (dy > targetR * 0.25 && impasto < -0.25)) {
          // Deep oil shadow plane
          ctx.fillStyle = this.rgba(shadowRgb, fadeAlpha);
        } else if ((dy < -targetR * 0.14 && dist > targetR * 0.62) || impasto > 0.58) {
          // Luminous impasto ridge highlight
          ctx.fillStyle = this.rgba(highlightRgb, fadeAlpha);
        } else if (facet && impasto < -0.1) {
          // Cézanne constructive mid-shadow facet
          ctx.fillStyle = this.rgba(shadowRgb, fadeAlpha * 0.9);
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

  private drawGhibliFlower(ctx: CanvasRenderingContext2D, f: MorphingFlower): void {
    const w = this.gridW;
    const h = this.gridH;
    const sway = Math.sin(this.time * 0.03 + f.swayPhase) * 2.6 * f.scale;
    const cx = Math.round(f.xFrac * w + sway);
    const cy = Math.round(f.yFrac * h + Math.cos(this.time * 0.025 + f.pulsePhase) * 1.2);
    const stemBaseX = Math.round(f.xFrac * w);
    const stemBaseY = Math.min(h - 2, Math.round((f.yFrac + f.stemHeight) * h));
    const r = Math.min(w, h) * 0.13 * f.scale;

    ctx.save();
    // Soft Ghibli watercolor stem & lush cel-shaded leaves
    ctx.strokeStyle = '#3b8c52';
    ctx.lineWidth = Math.max(1.5, 1.8 * f.scale);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(stemBaseX, stemBaseY);
    ctx.quadraticCurveTo(stemBaseX + sway * 0.25, (stemBaseY + cy) * 0.55, cx, cy);
    ctx.stroke();

    const leafY = this.lerp(stemBaseY, cy, 0.45);
    const leafX = this.lerp(stemBaseX, cx, 0.25);
    for (const side of [-1, 1] as const) {
      ctx.fillStyle = '#5fb865';
      ctx.strokeStyle = '#265c36';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.ellipse(leafX + side * 4.5 * f.scale, leafY - side * 1.5, 4.5 * f.scale, 2.1 * f.scale, side * -0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Soft glowing Ghibli bloom aura
    const aura = ctx.createRadialGradient(cx, cy, 2, cx, cy, r * 1.5);
    aura.addColorStop(0, 'rgba(255, 244, 214, 0.32)');
    aura.addColorStop(1, 'rgba(255, 224, 236, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 1.5, 0, Math.PI * 2);
    ctx.fill();

    // 5 plump Studio Ghibli cel-shaded pastel petals using each flower's randomHue
    const h0 = f.randomHue;
    const pal = {
      base: `hsl(${h0}, 82%, 82%)`,
      shade: `hsl(${h0}, 76%, 62%)`,
      rim: `hsl(${h0}, 95%, 94%)`,
      outline: `hsl(${h0}, 65%, 28%)`
    };
    const petalCount = 5;
    for (let i = 0; i < petalCount; i++) {
      const a = (i / petalCount) * Math.PI * 2 + Math.sin(this.time * 0.02 + f.swayPhase) * 0.08;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(a);

      const pGrad = ctx.createRadialGradient(0, -r * 0.35, 1, 0, -r * 0.55, r * 0.65);
      pGrad.addColorStop(0, pal.rim);
      pGrad.addColorStop(0.55, pal.base);
      pGrad.addColorStop(1, pal.shade);
      ctx.fillStyle = pGrad;
      ctx.strokeStyle = pal.outline;
      ctx.lineWidth = 0.9;

      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(-r * 0.45, -r * 0.4, -r * 0.5, -r * 0.95, 0, -r);
      ctx.bezierCurveTo(r * 0.5, -r * 0.95, r * 0.45, -r * 0.4, 0, 0);
      ctx.fill();
      ctx.stroke();

      // Sunlit anime rim highlight
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.arc(-r * 0.12, -r * 0.65, r * 0.18, Math.PI * 0.9, Math.PI * 1.6);
      ctx.stroke();
      ctx.restore();
    }

    // Warm golden Ghibli center & tiny floating pollen spirits
    ctx.fillStyle = '#fde047';
    ctx.strokeStyle = '#a16207';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.24, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(Math.round(cx - r * 0.1), Math.round(cy - r * 0.1), 1, 1);
    ctx.restore();
  }

  private drawAsciiFlower(ctx: CanvasRenderingContext2D, f: MorphingFlower): void {
    const w = this.gridW;
    const h = this.gridH;
    const sway = Math.sin(this.time * 0.03 + f.swayPhase) * 2.2 * f.scale;
    const cx = Math.round(f.xFrac * w + sway);
    const cy = Math.round(f.yFrac * h);
    const stemBaseX = Math.round(f.xFrac * w);
    const stemBaseY = Math.min(h - 2, Math.round((f.yFrac + f.stemHeight) * h));

    ctx.save();
    ctx.font = `bold ${Math.max(4, Math.round(5 * f.scale))}px monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // ASCII stem (`|` and leaves `<` / `>`)
    const steps = Math.max(4, Math.floor((stemBaseY - cy) / 5));
    ctx.fillStyle = '#4ade80';
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      const sx = Math.round(this.lerp(cx, stemBaseX, t));
      const sy = Math.round(this.lerp(cy + 4, stemBaseY, t));
      const ch = i === Math.floor(steps * 0.5) ? '<|>' : '|';
      ctx.fillText(ch, sx, sy);
    }

    // ASCII bloom lines with random hue per flower
    const c = `hsl(${f.randomHue}, 92%, 70%)`;
    const pulse = Math.floor(this.time * 0.08 + f.pulsePhase) % 2 === 0;
    const lines = pulse
      ? ['  .@.  ', ' @(O)@ ', '  `@\'  ']
      : ['  .*.  ', ' *(O)* ', '  `*\'  '];

    ctx.fillStyle = c;
    const lineH = Math.max(4, Math.round(4.6 * f.scale));
    lines.forEach((line, idx) => {
      ctx.fillText(line, cx, cy + (idx - 1) * lineH);
    });
    ctx.restore();
  }

  private drawLifelikeFlower(ctx: CanvasRenderingContext2D, f: MorphingFlower): void {
    const w = this.gridW;
    const h = this.gridH;
    const sway = Math.sin(this.time * 0.025 + f.swayPhase) * 2.0 * f.scale;
    const cx = Math.round(f.xFrac * w + sway);
    const cy = Math.round(f.yFrac * h + Math.cos(this.time * 0.02 + f.pulsePhase) * 1.0);
    const stemBaseX = Math.round(f.xFrac * w);
    const stemBaseY = Math.min(h - 2, Math.round((f.yFrac + f.stemHeight) * h));
    const r = Math.min(w, h) * 0.135 * f.scale;

    ctx.save();
    // Fibrous botanical stem with shaded edge & veined leaves
    ctx.strokeStyle = '#1e5631';
    ctx.lineWidth = Math.max(1.4, 1.7 * f.scale);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(stemBaseX, stemBaseY);
    ctx.quadraticCurveTo(stemBaseX + sway * 0.25, (stemBaseY + cy) * 0.55, cx, cy);
    ctx.stroke();

    ctx.strokeStyle = '#4c9a2a';
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(stemBaseX - 0.4, stemBaseY);
    ctx.quadraticCurveTo(stemBaseX + sway * 0.25 - 0.4, (stemBaseY + cy) * 0.55, cx - 0.4, cy);
    ctx.stroke();

    const leafY = this.lerp(stemBaseY, cy, 0.48);
    const leafX = this.lerp(stemBaseX, cx, 0.24);
    for (const side of [-1, 1] as const) {
      const lGrad = ctx.createLinearGradient(leafX, leafY, leafX + side * 8 * f.scale, leafY - 4);
      lGrad.addColorStop(0, '#1e5631');
      lGrad.addColorStop(1, '#68b644');
      ctx.fillStyle = lGrad;
      ctx.beginPath();
      ctx.moveTo(leafX, leafY);
      ctx.quadraticCurveTo(leafX + side * 4 * f.scale, leafY - 4 * f.scale, leafX + side * 8 * f.scale, leafY - 1.5 * f.scale);
      ctx.quadraticCurveTo(leafX + side * 4 * f.scale, leafY + 2 * f.scale, leafX, leafY);
      ctx.fill();
    }

    // Two layered rings of realistic veined petals with random hue per flower
    const petalCount = 8;
    const h0 = f.randomHue;
    for (let ring = 0; ring < 2; ring++) {
      const ringR = ring === 0 ? r * 1.04 : r * 0.82;
      const rotOff = ring === 0 ? 0 : Math.PI / petalCount;
      for (let i = 0; i < petalCount; i++) {
        const a = (i / petalCount) * Math.PI * 2 + rotOff + Math.sin(this.time * 0.015 + f.swayPhase) * 0.05;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(a);

        const pGrad = ctx.createLinearGradient(0, 0, 0, -ringR);
        pGrad.addColorStop(0, `hsl(${h0}, 78%, 20%)`);
        pGrad.addColorStop(0.45, `hsl(${h0}, 82%, ${ring === 0 ? 44 : 54}%)`);
        pGrad.addColorStop(1, `hsl(${h0}, 92%, 82%)`);

        ctx.fillStyle = pGrad;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(-ringR * 0.36, -ringR * 0.35, -ringR * 0.32, -ringR * 0.92, 0, -ringR);
        ctx.bezierCurveTo(ringR * 0.32, -ringR * 0.92, ringR * 0.36, -ringR * 0.35, 0, 0);
        ctx.fill();

        // Delicate botanical petal veins
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
        ctx.lineWidth = 0.5;
        ctx.beginPath();
        ctx.moveTo(0, -ringR * 0.15);
        ctx.lineTo(0, -ringR * 0.85);
        ctx.moveTo(0, -ringR * 0.3);
        ctx.lineTo(-ringR * 0.14, -ringR * 0.72);
        ctx.moveTo(0, -ringR * 0.3);
        ctx.lineTo(ringR * 0.14, -ringR * 0.72);
        ctx.stroke();

        ctx.restore();
      }
    }

    // Textured botanical stamen & pollen anther cluster
    const cGrad = ctx.createRadialGradient(cx, cy, 0.5, cx, cy, r * 0.26);
    cGrad.addColorStop(0, '#fef08a');
    cGrad.addColorStop(0.6, '#b45309');
    cGrad.addColorStop(1, '#451a03');
    ctx.fillStyle = cGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.24, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fde047';
    for (let s = 0; s < 6; s++) {
      const sa = (s / 6) * Math.PI * 2;
      ctx.fillRect(Math.round(cx + Math.cos(sa) * r * 0.16), Math.round(cy + Math.sin(sa) * r * 0.16), 1, 1);
    }

    ctx.restore();
  }
}
