import { AfterViewInit, Component, ElementRef, OnDestroy, ViewChild } from '@angular/core';

type KittenState = 'waddle' | 'crouch' | 'jump' | 'roll' | 'nuzzle' | 'bat' | 'drink';

interface KittenPalette {
  name: string;
  body: string;
  belly: string;
  shade: string;
  earInner: string;
  stripe?: string;
  patch?: string;
}

interface Kitten {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  z: number; // height above floor
  vz: number;
  facing: number; // 1 = right, -1 = left
  scale: number;
  chubby: number; // extra roundness multiplier
  palette: KittenPalette;
  state: KittenState;
  stateTimer: number;
  rollAngle: number;
  rollDir: number;
  walkPhase: number;
  tailPhase: number;
  blinkTimer: number;
  partnerId: number | null;
  heartTimer: number;
  targetX: number;
  targetY: number;
}

interface ToyBall {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  angle: number;
  kind: 'yarn' | 'jingle' | 'fish' | 'mouse' | 'rattle' | 'pillow';
  color: string;
  accent: string;
}

interface DanglingPom {
  anchorX: number;
  anchorY: number;
  length: number;
  angle: number;
  angVel: number;
  color: string;
  r: number;
}

interface DustMote {
  x: number;
  y: number;
  r: number;
  speed: number;
  drift: number;
  alpha: number;
}

interface FloatingHeart {
  x: number;
  y: number;
  vy: number;
  life: number;
  maxLife: number;
  scale: number;
}

const KITTEN_PALETTES: KittenPalette[] = [
  { name: 'Mochi', body: '#fff7ea', belly: '#ffffff', shade: '#e8d4bc', earInner: '#f7a8b8', patch: '#e68a5c' },
  { name: 'Totoro', body: '#9ea8b8', belly: '#f4efe6', shade: '#7c8698', earInner: '#efb0be', stripe: '#687182' },
  { name: 'Kinako', body: '#f4b266', belly: '#fff5e4', shade: '#d98f42', earInner: '#f7a8b8', stripe: '#c9782c' },
  { name: 'Goma', body: '#4a464d', belly: '#faf6f0', shade: '#353138', earInner: '#efa6b6' },
  { name: 'Sakura', body: '#f9d5c8', belly: '#fffaf5', shade: '#e3b2a1', earInner: '#f28ca6', patch: '#f2a496' },
  { name: 'Matcha', body: '#c8a98a', belly: '#fbf5ea', shade: '#a68768', earInner: '#f5a9b8', stripe: '#8e6d4e' },
  { name: 'Yuzu', body: '#ffe49e', belly: '#fffdf2', shade: '#e0b960', earInner: '#f7a8b8', patch: '#f4a261' },
  { name: 'Pebble', body: '#7c8594', belly: '#ffffff', shade: '#596170', earInner: '#efa6b6', stripe: '#484f5c' }
];

@Component({
  selector: 'app-kitten',
  standalone: true,
  templateUrl: './kitten.component.html',
  styleUrl: './kitten.component.scss'
})
export class KittenComponent implements AfterViewInit, OnDestroy {
  @ViewChild('kittenCanvas') canvasRef?: ElementRef<HTMLCanvasElement>;
  private animId = 0;
  private resizeHandler?: () => void;
  private pointerHandler?: (e: PointerEvent) => void;

  ngAfterViewInit(): void {
    if (typeof window === 'undefined') return;
    const canvas = this.canvasRef?.nativeElement;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let W = 960;
    let H = 540;
    const updateSize = () => {
      const rect = canvas.getBoundingClientRect();
      const maxDpr = window.innerWidth <= 768 ? 1.5 : 2;
      const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
      W = Math.max(360, Math.floor(rect.width));
      H = Math.max(300, Math.floor(rect.height));
      canvas.width = Math.floor(W * dpr);
      canvas.height = Math.floor(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    updateSize();
    this.resizeHandler = () => {
      updateSize();
      repositionPlayPen();
    };
    window.addEventListener('resize', this.resizeHandler);

    // Play pen bounds (relative to W, H)
    let pen = { left: 0, right: 0, top: 0, bottom: 0, cx: 0, cy: 0 };
    const poms: DanglingPom[] = [
      { anchorX: 0, anchorY: 0, length: 48, angle: 0.2, angVel: 0, color: '#f27d8b', r: 9 },
      { anchorX: 0, anchorY: 0, length: 42, angle: -0.25, angVel: 0, color: '#ffd166', r: 8 }
    ];

    const repositionPlayPen = () => {
      const marginX = Math.max(48, W * 0.11);
      pen = {
        left: marginX,
        right: W - marginX,
        top: H * 0.44,
        bottom: H * 0.86,
        cx: W * 0.5,
        cy: H * 0.65
      };
      // Anchor dangling toys to the cat tree & feather pole
      poms[0].anchorX = pen.left + (pen.right - pen.left) * 0.21;
      poms[0].anchorY = pen.top - 52;
      poms[1].anchorX = pen.right - (pen.right - pen.left) * 0.18;
      poms[1].anchorY = pen.top - 58;
    };
    repositionPlayPen();

    const getCoolerPos = () => ({
      x: pen.right - 56,
      y: pen.top + 38
    });

    // Toys inside the play pen
    const toys: ToyBall[] = [
      { x: pen.cx - 60, y: pen.cy + 18, vx: 0.6, vy: -0.3, r: 12, angle: 0, kind: 'yarn', color: '#e76f51', accent: '#f4a261' },
      { x: pen.cx + 75, y: pen.cy + 34, vx: -0.4, vy: 0.4, r: 9, angle: 0, kind: 'jingle', color: '#72b5d4', accent: '#fff3b0' },
      { x: pen.cx + 10, y: pen.cy + 58, vx: 0, vy: 0, r: 11, angle: 0.3, kind: 'fish', color: '#f28482', accent: '#f5cac3' },
      { x: pen.cx - 110, y: pen.cy + 42, vx: 0.35, vy: 0.25, r: 10, angle: 0.8, kind: 'mouse', color: '#a8a29e', accent: '#f9a8d4' },
      { x: pen.cx + 115, y: pen.cy - 8, vx: -0.3, vy: 0.2, r: 10, angle: -0.4, kind: 'rattle', color: '#a78bfa', accent: '#fde047' },
      { x: pen.cx - 15, y: pen.cy - 18, vx: 0.25, vy: -0.25, r: 11, angle: 0.5, kind: 'pillow', color: '#86efac', accent: '#166534' },
      { x: pen.cx + 42, y: pen.cy + 4, vx: -0.5, vy: -0.2, r: 10, angle: 1.1, kind: 'yarn', color: '#fbbf24', accent: '#fef08a' }
    ];

    // 6 extra-chubby Ghibli kittens + 2 extra-small kittens
    const kittens: Kitten[] = KITTEN_PALETTES.map((palette, i) => {
      const angle = (i / KITTEN_PALETTES.length) * Math.PI * 2;
      const rx = (pen.right - pen.left) * 0.28;
      const ry = (pen.bottom - pen.top) * 0.26;
      const isExtraSmall = i >= 6;
      return {
        id: i,
        x: pen.cx + Math.cos(angle) * rx,
        y: pen.cy + Math.sin(angle) * ry,
        vx: (Math.random() - 0.5) * 1.2,
        vy: (Math.random() - 0.5) * 0.8,
        z: 0,
        vz: 0,
        facing: i % 2 === 0 ? 1 : -1,
        scale: isExtraSmall ? 0.62 + (i - 6) * 0.05 : 0.92 + (i % 3) * 0.08,
        chubby: isExtraSmall ? 1.28 : 1.18 + (i % 2) * 0.1,
        palette,
        state: i % 3 === 0 ? 'roll' : 'waddle',
        stateTimer: 60 + Math.floor(Math.random() * 120),
        rollAngle: 0,
        rollDir: i % 2 === 0 ? 1 : -1,
        walkPhase: Math.random() * Math.PI * 2,
        tailPhase: Math.random() * Math.PI * 2,
        blinkTimer: 80 + Math.floor(Math.random() * 160),
        partnerId: null,
        heartTimer: 0,
        targetX: pen.cx,
        targetY: pen.cy
      };
    });

    const motes: DustMote[] = Array.from({ length: 28 }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      r: 1.2 + Math.random() * 2.2,
      speed: 0.15 + Math.random() * 0.3,
      drift: Math.random() * Math.PI * 2,
      alpha: 0.2 + Math.random() * 0.35
    }));

    const hearts: FloatingHeart[] = [];
    let tick = 0;

    const pickTarget = (k: Kitten) => {
      const pad = 42;
      k.targetX = pen.left + pad + Math.random() * Math.max(40, pen.right - pen.left - pad * 2);
      k.targetY = pen.top + 28 + Math.random() * Math.max(30, pen.bottom - pen.top - 48);
    };
    kittens.forEach(pickTarget);

    const drawGhibliRoom = () => {
      const floorY = H * 0.42;

      // 1. Warm textured plaster wall + vertical sage-cream wainscoting
      const wallGrad = ctx.createLinearGradient(0, 0, 0, floorY);
      wallGrad.addColorStop(0, '#f8ebd2');
      wallGrad.addColorStop(0.65, '#f0d8b4');
      wallGrad.addColorStop(1, '#e3c499');
      ctx.fillStyle = wallGrad;
      ctx.fillRect(0, 0, W, floorY);

      // Subtle vertical wallpaper stripes & plaster texture
      ctx.fillStyle = 'rgba(184, 138, 86, 0.055)';
      for (let wx = 0; wx < W; wx += 28) {
        ctx.fillRect(wx, 0, 12, floorY);
      }

      // Lower wooden wainscoting paneling + chair rail & baseboard
      const wainscotY = floorY * 0.62;
      const wainscotGrad = ctx.createLinearGradient(0, wainscotY, 0, floorY);
      wainscotGrad.addColorStop(0, '#e5d4b7');
      wainscotGrad.addColorStop(1, '#cfb896');
      ctx.fillStyle = wainscotGrad;
      ctx.fillRect(0, wainscotY, W, floorY - wainscotY);

      // Wainscoting recessed panels
      ctx.strokeStyle = 'rgba(128, 96, 62, 0.28)';
      ctx.lineWidth = 1.5;
      for (let px = 18; px < W - 40; px += 64) {
        ctx.strokeRect(px, wainscotY + 10, 48, floorY - wainscotY - 22);
      }

      // Chair rail & baseboard trim
      ctx.fillStyle = '#b98d5e';
      ctx.fillRect(0, wainscotY - 4, W, 6);
      ctx.fillStyle = '#9c7146';
      ctx.fillRect(0, floorY - 10, W, 10);

      // 2. Honey-oak floorboards with staggered planks & wood grain outside pen
      const floorGrad = ctx.createLinearGradient(0, floorY, 0, H);
      floorGrad.addColorStop(0, '#daa976');
      floorGrad.addColorStop(0.5, '#c6905c');
      floorGrad.addColorStop(1, '#a67040');
      ctx.fillStyle = floorGrad;
      ctx.fillRect(0, floorY, W, H - floorY);

      ctx.strokeStyle = 'rgba(98, 56, 28, 0.25)';
      ctx.lineWidth = 1.5;
      let rowIdx = 0;
      for (let y = floorY + 20; y < H; y += 26) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(W, y);
        ctx.stroke();
        const stagger = (rowIdx % 2) * 70;
        for (let sx = stagger; sx < W; sx += 140) {
          ctx.beginPath();
          ctx.moveTo(sx, y - 26);
          ctx.lineTo(sx, y);
          ctx.stroke();
        }
        rowIdx++;
      }

      // 3. Sunlit garden window in the background
      const winW = Math.min(220, W * 0.28);
      const winH = Math.min(145, H * 0.28);
      const winX = W * 0.5 - winW * 0.5;
      const winY = H * 0.07;

      // Sky & Ghibli puffy cloud outside window
      const skyGrad = ctx.createLinearGradient(winX, winY, winX, winY + winH);
      skyGrad.addColorStop(0, '#88c9e8');
      skyGrad.addColorStop(1, '#d8f0f8');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(winX, winY, winW, winH);

      ctx.fillStyle = '#fffdf7';
      ctx.beginPath();
      ctx.arc(winX + winW * 0.35, winY + winH * 0.45, 22, 0, Math.PI * 2);
      ctx.arc(winX + winW * 0.48, winY + winH * 0.38, 28, 0, Math.PI * 2);
      ctx.arc(winX + winW * 0.62, winY + winH * 0.46, 20, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#7bb661';
      ctx.beginPath();
      ctx.arc(winX + winW * 0.2, winY + winH * 0.92, 34, 0, Math.PI * 2);
      ctx.arc(winX + winW * 0.55, winY + winH * 0.95, 38, 0, Math.PI * 2);
      ctx.arc(winX + winW * 0.85, winY + winH * 0.9, 32, 0, Math.PI * 2);
      ctx.fill();

      // Window frame & sill
      ctx.strokeStyle = '#6c4932';
      ctx.lineWidth = 6;
      ctx.strokeRect(winX, winY, winW, winH);
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(winX + winW * 0.5, winY);
      ctx.lineTo(winX + winW * 0.5, winY + winH);
      ctx.moveTo(winX, winY + winH * 0.52);
      ctx.lineTo(winX + winW, winY + winH * 0.52);
      ctx.stroke();

      // Soft linen curtains flanking the window
      for (const side of [-1, 1]) {
        const cx = side === -1 ? winX - 24 : winX + winW - 4;
        const cGrad = ctx.createLinearGradient(cx, winY, cx + 28, winY);
        cGrad.addColorStop(0, '#f4d5c6');
        cGrad.addColorStop(0.5, '#fff5ed');
        cGrad.addColorStop(1, '#dfb5a2');
        ctx.fillStyle = cGrad;
        ctx.strokeStyle = '#8b5e46';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.roundRect(cx, winY - 4, 28, winH + 14, 5);
        ctx.fill();
        ctx.stroke();
      }

      // Framed botanical & cat wall art prints on left & right of window
      const drawWallFrame = (fx: number, fy: number, fw: number, fh: number, motif: 'cat' | 'leaf') => {
        ctx.fillStyle = '#6c4932';
        ctx.fillRect(fx - 4, fy - 4, fw + 8, fh + 8);
        ctx.fillStyle = '#fffaf0';
        ctx.fillRect(fx, fy, fw, fh);
        if (motif === 'cat') {
          ctx.fillStyle = '#e68a5c';
          ctx.beginPath();
          ctx.arc(fx + fw * 0.5, fy + fh * 0.58, fw * 0.24, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(fx + fw * 0.3, fy + fh * 0.44);
          ctx.lineTo(fx + fw * 0.36, fy + fh * 0.25);
          ctx.lineTo(fx + fw * 0.46, fy + fh * 0.4);
          ctx.moveTo(fx + fw * 0.7, fy + fh * 0.44);
          ctx.lineTo(fx + fw * 0.64, fy + fh * 0.25);
          ctx.lineTo(fx + fw * 0.54, fy + fh * 0.4);
          ctx.fill();
        } else {
          ctx.strokeStyle = '#4d7c4f';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(fx + fw * 0.5, fy + fh * 0.8);
          ctx.quadraticCurveTo(fx + fw * 0.55, fy + fh * 0.45, fx + fw * 0.5, fy + fh * 0.22);
          ctx.stroke();
          ctx.fillStyle = '#6fa86b';
          ctx.beginPath();
          ctx.ellipse(fx + fw * 0.38, fy + fh * 0.48, 7, 3.5, -0.5, 0, Math.PI * 2);
          ctx.ellipse(fx + fw * 0.62, fy + fh * 0.42, 7, 3.5, 0.5, 0, Math.PI * 2);
          ctx.fill();
        }
      };
      if (winX > 110) {
        drawWallFrame(winX * 0.42 - 22, H * 0.12, 44, 54, 'cat');
        drawWallFrame(W - winX * 0.42 - 22, H * 0.12, 44, 54, 'leaf');

        // Analog wall clock on the left wall
        const clkX = winX * 0.74;
        const clkY = H * 0.18;
        ctx.fillStyle = '#6c4932';
        ctx.beginPath();
        ctx.arc(clkX, clkY, 17, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fffaf0';
        ctx.beginPath();
        ctx.arc(clkX, clkY, 13.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#3d281c';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(clkX, clkY);
        ctx.lineTo(clkX + Math.cos(tick * 0.008) * 7, clkY + Math.sin(tick * 0.008) * 7);
        ctx.moveTo(clkX, clkY);
        ctx.lineTo(clkX + Math.cos(tick * 0.04) * 10, clkY + Math.sin(tick * 0.04) * 10);
        ctx.stroke();

        // Cozy wooden bookshelf on right wall
        const shX = W - winX * 0.76 - 28;
        const shY = H * 0.24;
        ctx.fillStyle = '#8b5e3c';
        ctx.strokeStyle = '#4a3020';
        ctx.lineWidth = 2;
        ctx.fillRect(shX, shY, 56, 48);
        ctx.strokeRect(shX, shY, 56, 48);
        ctx.fillRect(shX, shY + 23, 56, 4);
        const bookColors = ['#e76f51', '#2a9d8f', '#e9c46a', '#6d597a', '#457b9d'];
        for (let b = 0; b < 5; b++) {
          ctx.fillStyle = bookColors[b];
          ctx.fillRect(shX + 6 + b * 8, shY + 6, 7, 17);
        }
        // Small potted succulent on lower shelf
        ctx.fillStyle = '#c86d4b';
        ctx.fillRect(shX + 34, shY + 36, 12, 9);
        ctx.fillStyle = '#5b9454';
        ctx.beginPath();
        ctx.arc(shX + 40, shY + 34, 6, 0, Math.PI * 2);
        ctx.fill();
      }

      // Festive pastel bunting flags draped above the window
      const flagColors = ['#f28482', '#f6bd60', '#84a59d', '#a78bfa', '#f5cac3'];
      ctx.strokeStyle = '#8b5e46';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(winX - 36, winY - 10);
      ctx.quadraticCurveTo(W * 0.5, winY + 12, winX + winW + 36, winY - 10);
      ctx.stroke();
      for (let f = 0; f < 9; f++) {
        const ft = (f + 0.5) / 9;
        const fx = (winX - 36) + ft * (winW + 72);
        const fy = winY - 10 + Math.sin(ft * Math.PI) * 11;
        ctx.fillStyle = flagColors[f % flagColors.length];
        ctx.beginPath();
        ctx.moveTo(fx - 6, fy);
        ctx.lineTo(fx + 6, fy);
        ctx.lineTo(fx, fy + 11);
        ctx.closePath();
        ctx.fill();
      }

      // Warm braided rug & floor lamp outside the pen
      ctx.fillStyle = 'rgba(229, 184, 132, 0.55)';
      ctx.strokeStyle = '#b98d5e';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(W * 0.5, H * 0.92, W * 0.24, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // 4. Cozy props outside the play pen (potted plant on left, yarn basket & books on right)
      if (pen.left > 44) {
        const plantX = pen.left * 0.5;
        const plantY = H * 0.76;
        // Terracotta pot
        ctx.fillStyle = '#c86d4b';
        ctx.strokeStyle = '#5a3626';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(plantX - 18, plantY - 22);
        ctx.lineTo(plantX + 18, plantY - 22);
        ctx.lineTo(plantX + 13, plantY + 8);
        ctx.lineTo(plantX - 13, plantY + 8);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Lush leafy fronds
        ctx.fillStyle = '#5b9454';
        for (const [lx, ly, rot] of [[-14, -36, -0.5], [0, -44, 0], [14, -36, 0.5], [-8, -28, -0.8], [9, -28, 0.8]]) {
          ctx.save();
          ctx.translate(plantX + lx, plantY + ly);
          ctx.rotate(rot);
          ctx.beginPath();
          ctx.ellipse(0, 0, 8, 16, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }

        // Right outside pen: woven basket with yarn + stacked books
        const bx = pen.right + (W - pen.right) * 0.5;
        const by = H * 0.78;
        ctx.fillStyle = '#d4a373';
        ctx.strokeStyle = '#5a3d2b';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(bx, by, 22, 12, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#e76f51';
        ctx.beginPath();
        ctx.arc(bx - 6, by - 6, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#72b5d4';
        ctx.beginPath();
        ctx.arc(bx + 7, by - 5, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      // Diagonal Ghibli sunbeams
      ctx.save();
      const beamGrad = ctx.createLinearGradient(winX, winY, winX + winW * 1.4, H * 0.88);
      beamGrad.addColorStop(0, 'rgba(255, 248, 214, 0.28)');
      beamGrad.addColorStop(1, 'rgba(255, 248, 214, 0.0)');
      ctx.fillStyle = beamGrad;
      ctx.beginPath();
      ctx.moveTo(winX, winY + winH);
      ctx.lineTo(winX + winW, winY + winH);
      ctx.lineTo(winX + winW * 1.45, H * 0.9);
      ctx.lineTo(winX + winW * 0.2, H * 0.9);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    const drawPlayPenBack = () => {
      const pw = pen.right - pen.left;
      const ph = pen.bottom - pen.top;

      // Soft cream-sage Ghibli play mat inside the pen
      ctx.save();
      ctx.fillStyle = '#f6efe2';
      ctx.strokeStyle = '#8fa882';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(pen.left + 8, pen.top + 8, pw - 16, ph - 16, 22);
      ctx.fill();
      ctx.stroke();

      // Subtle quilted mat pattern
      ctx.fillStyle = '#e7eedc';
      ctx.beginPath();
      ctx.roundRect(pen.left + 22, pen.top + 20, pw - 44, ph - 40, 16);
      ctx.fill();
      ctx.restore();

      // Back wooden fence rails of the play pen
      ctx.strokeStyle = '#5a3d2b';
      ctx.lineWidth = 2;
      ctx.fillStyle = '#c89b6e';
      ctx.fillRect(pen.left, pen.top - 22, pw, 7);
      ctx.strokeRect(pen.left, pen.top - 22, pw, 7);

      const posts = 7;
      for (let i = 0; i <= posts; i++) {
        const px = pen.left + (pw * i) / posts;
        ctx.fillStyle = '#b48354';
        ctx.fillRect(px - 4, pen.top - 28, 8, 34);
        ctx.strokeRect(px - 4, pen.top - 28, 8, 34);
        // Rounded birch post cap
        ctx.fillStyle = '#dfba8f';
        ctx.beginPath();
        ctx.arc(px, pen.top - 28, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      // Left side: Sisal scratching pole & plush perch with dangling pom-pom
      const treeX = pen.left + pw * 0.14;
      const treeY = pen.top + 14;
      // Base pad
      ctx.fillStyle = '#9db58d';
      ctx.strokeStyle = '#4b362b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(treeX - 28, treeY - 6, 56, 14, 6);
      ctx.fill();
      ctx.stroke();

      // Sisal pole
      ctx.fillStyle = '#dfc396';
      ctx.fillRect(treeX - 7, treeY - 76, 14, 72);
      ctx.strokeRect(treeX - 7, treeY - 76, 14, 72);
      // Sisal rope texture lines
      ctx.strokeStyle = 'rgba(120, 88, 48, 0.45)';
      for (let sy = treeY - 70; sy < treeY - 8; sy += 6) {
        ctx.beginPath();
        ctx.moveTo(treeX - 7, sy);
        ctx.lineTo(treeX + 7, sy + 2);
        ctx.stroke();
      }

      // Plush perch platform & overhanging arm for pom-pom
      ctx.strokeStyle = '#4b362b';
      ctx.fillStyle = '#e7b5a8';
      ctx.beginPath();
      ctx.roundRect(treeX - 26, treeY - 84, 62, 13, 6);
      ctx.fill();
      ctx.stroke();

      // Curved spring pole arm holding poms[0]
      ctx.beginPath();
      ctx.moveTo(treeX + 26, treeY - 78);
      ctx.quadraticCurveTo(treeX + 52, treeY - 98, poms[0].anchorX, poms[0].anchorY);
      ctx.lineWidth = 3;
      ctx.stroke();

      // Right side: Tall teaser pole & cushion bed
      const rightPoleX = pen.right - pw * 0.14;
      const rightPoleY = pen.top + 16;
      // Cozy round Ghibli cushion
      ctx.fillStyle = '#f2c6a0';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(rightPoleX - 22, rightPoleY + 12, 28, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Tall wooden play pole
      ctx.fillStyle = '#c89b6e';
      ctx.fillRect(rightPoleX - 5, rightPoleY - 82, 10, 82);
      ctx.strokeRect(rightPoleX - 5, rightPoleY - 82, 10, 82);
      // Curved teaser arm to poms[1]
      ctx.beginPath();
      ctx.moveTo(rightPoleX, rightPoleY - 82);
      ctx.quadraticCurveTo(rightPoleX - 22, rightPoleY - 98, poms[1].anchorX, poms[1].anchorY);
      ctx.lineWidth = 3;
      ctx.stroke();

      // Center-back inside pen: cozy cardboard cat tunnel & ceramic water/food bowls
      const tunnelX = pen.cx;
      const tunnelY = pen.top + 26;
      ctx.fillStyle = '#c89b6e';
      ctx.strokeStyle = '#5a3d2b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(tunnelX - 30, tunnelY - 16, 60, 26, 12);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#4a3224';
      ctx.beginPath();
      ctx.ellipse(tunnelX + 24, tunnelY - 3, 7, 11, 0, 0, Math.PI * 2);
      ctx.fill();

      // Food & water bowls
      for (const [bx, col] of [[pen.left + pw * 0.34, '#7dd3fc'], [pen.left + pw * 0.39, '#fca5a5']] as const) {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.ellipse(bx, pen.top + 24, 10, 5.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.ellipse(bx, pen.top + 23.5, 7, 3.2, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const drawPlayPenFront = () => {
      const pw = pen.right - pen.left;
      ctx.strokeStyle = '#5a3d2b';
      ctx.lineWidth = 2;
      // Front low wooden rail so kittens stay framed inside
      ctx.fillStyle = '#d3a679';
      ctx.fillRect(pen.left, pen.bottom - 6, pw, 8);
      ctx.strokeRect(pen.left, pen.bottom - 6, pw, 8);

      const posts = 7;
      for (let i = 0; i <= posts; i++) {
        const px = pen.left + (pw * i) / posts;
        ctx.fillStyle = '#bd8b5c';
        ctx.fillRect(px - 4, pen.bottom - 16, 8, 22);
        ctx.strokeRect(px - 4, pen.bottom - 16, 8, 22);
        ctx.fillStyle = '#e5c299';
        ctx.beginPath();
        ctx.arc(px, pen.bottom - 16, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    };

    const drawPom = (pom: DanglingPom) => {
      const bx = pom.anchorX + Math.sin(pom.angle) * pom.length;
      const by = pom.anchorY + Math.cos(pom.angle) * pom.length;
      ctx.strokeStyle = '#5a3d2b';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(pom.anchorX, pom.anchorY);
      ctx.lineTo(bx, by);
      ctx.stroke();

      // Fluffy pom-pom
      ctx.fillStyle = pom.color;
      ctx.beginPath();
      ctx.arc(bx, by, pom.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.beginPath();
      ctx.arc(bx - 2.5, by - 2.5, pom.r * 0.35, 0, Math.PI * 2);
      ctx.fill();
    };

    const drawToy = (toy: ToyBall) => {
      ctx.save();
      ctx.translate(toy.x, toy.y);
      // Soft shadow
      ctx.fillStyle = 'rgba(75, 54, 43, 0.16)';
      ctx.beginPath();
      ctx.ellipse(0, toy.r * 0.75, toy.r * 0.9, toy.r * 0.38, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.rotate(toy.angle);
      ctx.strokeStyle = '#4b362b';
      ctx.lineWidth = 1.8;

      if (toy.kind === 'yarn') {
        ctx.fillStyle = toy.color;
        ctx.beginPath();
        ctx.arc(0, 0, toy.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = toy.accent;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(-2, -2, toy.r * 0.65, 0.2, 2.5);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(2, 2, toy.r * 0.55, 3.2, 5.6);
        ctx.stroke();
      } else if (toy.kind === 'jingle') {
        ctx.fillStyle = toy.color;
        ctx.beginPath();
        ctx.arc(0, 0, toy.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = toy.accent;
        ctx.fillRect(-toy.r + 1, -2, toy.r * 2 - 2, 4);
      } else if (toy.kind === 'mouse') {
        // Cute wind-up mouse plushie
        ctx.fillStyle = toy.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, toy.r * 1.05, toy.r * 0.65, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = toy.accent;
        ctx.beginPath();
        ctx.arc(toy.r * 0.45, -toy.r * 0.45, 3.5, 0, Math.PI * 2);
        ctx.arc(toy.r * 0.45, toy.r * 0.45, 3.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-toy.r, 0);
        ctx.quadraticCurveTo(-toy.r * 1.6, -6, -toy.r * 1.9, 2);
        ctx.stroke();
      } else if (toy.kind === 'rattle') {
        // Rolling bell cylinder
        ctx.fillStyle = toy.color;
        ctx.beginPath();
        ctx.roundRect(-toy.r, -toy.r * 0.6, toy.r * 2, toy.r * 1.2, 5);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = toy.accent;
        ctx.beginPath();
        ctx.arc(0, 0, 3.5, 0, Math.PI * 2);
        ctx.fill();
      } else if (toy.kind === 'pillow') {
        // Catnip leaf pillow
        ctx.fillStyle = toy.color;
        ctx.beginPath();
        ctx.roundRect(-toy.r * 1.05, -toy.r * 0.65, toy.r * 2.1, toy.r * 1.3, 5);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = toy.accent;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(-toy.r * 0.6, 0);
        ctx.lineTo(toy.r * 0.6, 0);
        ctx.stroke();
      } else {
        // Cute fish plushie
        ctx.fillStyle = toy.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, toy.r * 1.15, toy.r * 0.68, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-toy.r * 1.0, 0);
        ctx.lineTo(-toy.r * 1.65, -toy.r * 0.5);
        ctx.lineTo(-toy.r * 1.65, toy.r * 0.5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#4b362b';
        ctx.beginPath();
        ctx.arc(toy.r * 0.55, -1.5, 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };

    const drawChubbyKitten = (k: Kitten) => {
      const s = k.scale;
      const drawY = k.y - k.z;

      // Ground shadow (shrinks as kitten jumps higher)
      const shadowScale = Math.max(0.45, 1 - k.z / 110);
      ctx.fillStyle = `rgba(75, 54, 43, ${0.22 * shadowScale})`;
      ctx.beginPath();
      ctx.ellipse(k.x, k.y + 14 * s, 24 * s * k.chubby * shadowScale, 8 * s * shadowScale, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.translate(k.x, drawY);

      // Squash & stretch
      let sx = k.facing * s;
      let sy = s;
      if (k.state === 'crouch') {
        sx *= 1.16;
        sy *= 0.82;
      } else if (k.state === 'jump') {
        sx *= 0.92;
        sy *= 1.1;
      } else if (k.state === 'waddle') {
        const bounce = Math.abs(Math.sin(k.walkPhase));
        sx *= 1 + (1 - bounce) * 0.05;
        sy *= 1 - (1 - bounce) * 0.04;
      }

      if (k.state === 'roll') {
        ctx.rotate(k.rollAngle);
      }
      ctx.scale(sx, sy);

      const line = '#4b362b';
      ctx.strokeStyle = line;
      ctx.lineWidth = 2.2;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';

      // Fluffy swishing tail
      const tailWag = Math.sin(k.tailPhase) * 0.45;
      ctx.save();
      ctx.translate(-20 * k.chubby, 4);
      ctx.rotate(tailWag);
      ctx.fillStyle = k.palette.body;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(-14, -16, -24, -6, -15, 6);
      ctx.bezierCurveTo(-10, 10, -2, 8, 0, 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Extra-chubby round mochi body
      const rx = 25 * k.chubby;
      const ry = 22;
      ctx.fillStyle = k.palette.body;
      ctx.beginPath();
      ctx.ellipse(0, 2, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();

      // Soft lower shading
      ctx.fillStyle = k.palette.shade;
      ctx.beginPath();
      ctx.ellipse(0, 12, rx * 0.88, ry * 0.46, 0, 0, Math.PI);
      ctx.fill();

      // Cream/white chubby belly patch
      ctx.fillStyle = k.palette.belly;
      ctx.beginPath();
      ctx.ellipse(4, 7, rx * 0.56, ry * 0.62, 0, 0, Math.PI * 2);
      ctx.fill();

      // Calico/apricot patch or tabby stripes
      if (k.palette.patch) {
        ctx.fillStyle = k.palette.patch;
        ctx.beginPath();
        ctx.ellipse(-11, -4, 9, 8, -0.3, 0, Math.PI * 2);
        ctx.fill();
      }
      if (k.palette.stripe) {
        ctx.strokeStyle = k.palette.stripe;
        ctx.lineWidth = 2.6;
        for (let i = -1; i <= 1; i++) {
          ctx.beginPath();
          ctx.moveTo(-10 + i * 7, -16);
          ctx.lineTo(-8 + i * 7, -9);
          ctx.stroke();
        }
      }

      // Body outline
      ctx.strokeStyle = line;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(0, 2, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Round chubby Ghibli head (tucked adorably into the chonk!)
      const headX = 5;
      const headY = -12;
      // Left & right rounded ears
      const drawEar = (ex: number, ey: number, tilt: number) => {
        ctx.save();
        ctx.translate(ex, ey);
        ctx.rotate(tilt);
        ctx.fillStyle = k.palette.body;
        ctx.beginPath();
        ctx.moveTo(-7, 4);
        ctx.quadraticCurveTo(0, -13, 7, 4);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = k.palette.earInner;
        ctx.beginPath();
        ctx.moveTo(-3.5, 2);
        ctx.quadraticCurveTo(0, -7, 3.5, 2);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      };
      drawEar(headX - 11, headY - 12, -0.25);
      drawEar(headX + 11, headY - 12, 0.25);

      // Chubby cheeks / face
      ctx.fillStyle = k.palette.body;
      ctx.beginPath();
      ctx.ellipse(headX, headY, 19, 15, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Forehead tabby M / patch
      if (k.palette.stripe) {
        ctx.strokeStyle = k.palette.stripe;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(headX - 4, headY - 12);
        ctx.lineTo(headX - 3, headY - 8);
        ctx.moveTo(headX, headY - 13);
        ctx.lineTo(headX, headY - 7);
        ctx.moveTo(headX + 4, headY - 12);
        ctx.lineTo(headX + 3, headY - 8);
        ctx.stroke();
      } else if (k.palette.patch) {
        ctx.fillStyle = k.palette.patch;
        ctx.beginPath();
        ctx.arc(headX - 9, headY - 6, 5.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Rosy Ghibli blush cheeks
      ctx.fillStyle = 'rgba(247, 140, 148, 0.65)';
      ctx.beginPath();
      ctx.ellipse(headX - 10, headY + 3, 4, 2.5, 0, 0, Math.PI * 2);
      ctx.ellipse(headX + 12, headY + 3, 4, 2.5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Cute collar & golden jingle bell
      const collarColors = ['#e76f51', '#3b82f6', '#ec4899', '#10b981', '#8b5cf6'];
      ctx.strokeStyle = collarColors[k.id % collarColors.length];
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(headX, headY + 4, 13, 0.45, Math.PI - 0.45);
      ctx.stroke();
      ctx.fillStyle = '#fde047';
      ctx.strokeStyle = line;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(headX + 1, headY + 17, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Delicate whiskers on both cheeks
      ctx.strokeStyle = 'rgba(60, 40, 30, 0.65)';
      ctx.lineWidth = 1.1;
      for (const wy of [-1, 2, 5]) {
        ctx.beginPath();
        ctx.moveTo(headX - 11, headY + wy);
        ctx.lineTo(headX - 22, headY + wy - 1.5);
        ctx.moveTo(headX + 13, headY + wy);
        ctx.lineTo(headX + 24, headY + wy - 1.5);
        ctx.stroke();
      }

      // Expressive eyes (squint when rolling/nuzzling or blinking)
      const isHappySquint = k.state === 'roll' || k.state === 'nuzzle' || k.blinkTimer < 8;
      ctx.strokeStyle = line;
      ctx.fillStyle = '#2d211b';
      if (isHappySquint) {
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(headX - 6, headY - 1, 3, Math.PI, 0);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(headX + 8, headY - 1, 3, Math.PI, 0);
        ctx.stroke();
      } else {
        for (const ex of [headX - 6, headX + 8]) {
          ctx.beginPath();
          ctx.arc(ex, headY - 1, 3.3, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(ex - 1, headY - 2.1, 1.3, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.arc(ex + 1, headY + 0.5, 0.6, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#2d211b';
        }
      }

      // Tiny pink nose, ":3" Ghibli mouth & lapping tongue when drinking
      ctx.fillStyle = '#f28ca6';
      ctx.beginPath();
      ctx.arc(headX + 1, headY + 2.5, 1.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = line;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(headX - 1, headY + 4.5, 2, 0, Math.PI);
      ctx.arc(headX + 3, headY + 4.5, 2, 0, Math.PI);
      ctx.stroke();

      if (k.state === 'drink') {
        const lap = Math.max(0, Math.sin(tick * 0.42 + k.id)) * 4;
        ctx.fillStyle = '#fb7185';
        ctx.beginPath();
        ctx.ellipse(headX + 1, headY + 7 + lap * 0.4, 2.2, 2.6 + lap * 0.3, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Tiny stubby paws with pink toe-bean pads when rolling
      const step = k.state === 'waddle' ? Math.sin(k.walkPhase) * 3 : 0;
      const pawY = k.state === 'roll' ? 14 : 18;
      ctx.fillStyle = k.palette.belly;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(-10 + step, pawY, 5.5, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(12 - step, pawY, 5.5, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      if (k.state === 'roll') {
        ctx.fillStyle = '#f7a8b8';
        ctx.beginPath();
        ctx.arc(-10 + step, pawY, 1.8, 0, Math.PI * 2);
        ctx.arc(12 - step, pawY, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    };

    const drawWaterCooler = () => {
      const c = getCoolerPos();
      ctx.save();
      ctx.translate(c.x, c.y);

      // Floor shadow
      ctx.fillStyle = 'rgba(72, 48, 30, 0.2)';
      ctx.beginPath();
      ctx.ellipse(0, 8, 22, 7, 0, 0, Math.PI * 2);
      ctx.fill();

      // Pastel mint-cream dispenser cabinet
      ctx.fillStyle = '#e6f4ea';
      ctx.strokeStyle = '#3e2d25';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-13, -34, 26, 40, 5);
      ctx.fill();
      ctx.stroke();

      // Water basin & spigot taps
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(-10, -24, 20, 12);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(-6, -26, 4, 4);
      ctx.fillStyle = '#3b82f6';
      ctx.fillRect(2, -26, 4, 4);

      // Sparkling water bowl at base for kittens to lap from
      ctx.fillStyle = '#fffaf0';
      ctx.beginPath();
      ctx.ellipse(0, 6, 15, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#7dd3fc';
      ctx.beginPath();
      ctx.ellipse(0, 5.5, 11, 3.2, 0, 0, Math.PI * 2);
      ctx.fill();

      // Translucent blue water jug on top with rising bubbles
      const jugGrad = ctx.createLinearGradient(-11, -66, 11, -34);
      jugGrad.addColorStop(0, 'rgba(186, 230, 253, 0.85)');
      jugGrad.addColorStop(1, 'rgba(56, 189, 248, 0.72)');
      ctx.fillStyle = jugGrad;
      ctx.beginPath();
      ctx.roundRect(-11, -64, 22, 30, 7);
      ctx.fill();
      ctx.stroke();

      // Rising bubbles inside jug
      ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
      for (let b = 0; b < 3; b++) {
        const by = -38 - ((tick * 0.4 + b * 9) % 22);
        const bx = Math.sin(tick * 0.08 + b * 2) * 4;
        ctx.beginPath();
        ctx.arc(bx, by, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    };

    const drawHeart = (h: FloatingHeart) => {
      const alpha = Math.max(0, 1 - h.life / h.maxLife);
      ctx.save();
      ctx.translate(h.x, h.y);
      ctx.scale(h.scale, h.scale);
      ctx.fillStyle = `rgba(242, 110, 132, ${alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.moveTo(0, 3);
      ctx.bezierCurveTo(-5, -3, -9, 3, 0, 9);
      ctx.bezierCurveTo(9, 3, 5, -3, 0, 3);
      ctx.fill();
      ctx.restore();
    };

    const loop = () => {
      if (document.hidden) {
        this.animId = requestAnimationFrame(loop);
        return;
      }
      tick++;
      ctx.clearRect(0, 0, W, H);
      drawGhibliRoom();
      drawPlayPenBack();

      // Update & draw dangling pom-poms
      for (const pom of poms) {
        const accel = -0.025 * Math.sin(pom.angle);
        pom.angVel = (pom.angVel + accel) * 0.985;
        pom.angle += pom.angVel;
        drawPom(pom);
      }

      // Update toys
      for (const toy of toys) {
        toy.x += toy.vx;
        toy.y += toy.vy;
        toy.vx *= 0.97;
        toy.vy *= 0.97;
        toy.angle += (toy.vx + toy.vy) * 0.06;

        if (toy.x < pen.left + 26) { toy.x = pen.left + 26; toy.vx *= -0.7; }
        if (toy.x > pen.right - 26) { toy.x = pen.right - 26; toy.vx *= -0.7; }
        if (toy.y < pen.top + 20) { toy.y = pen.top + 20; toy.vy *= -0.7; }
        if (toy.y > pen.bottom - 20) { toy.y = pen.bottom - 20; toy.vy *= -0.7; }
      }

      // Update kittens
      for (const k of kittens) {
        k.tailPhase += 0.09;
        k.blinkTimer--;
        if (k.blinkTimer <= 0) {
          k.blinkTimer = 110 + Math.floor(Math.random() * 170);
        }
        if (k.heartTimer > 0) k.heartTimer--;

        k.stateTimer--;

        if (k.state === 'waddle') {
          const cooler = getCoolerPos();
          const nearCooler = Math.hypot(k.x - cooler.x, k.y - (cooler.y + 10)) < 26;
          if (nearCooler && Math.random() < 0.03) {
            k.state = 'drink';
            k.stateTimer = 85;
            k.facing = cooler.x >= k.x ? 1 : -1;
          } else {
            const dx = k.targetX - k.x;
            const dy = k.targetY - k.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 16 || k.stateTimer <= 0) {
              if (Math.random() < 0.22) {
                k.targetX = cooler.x + (Math.random() < 0.5 ? -18 : 18);
                k.targetY = cooler.y + 10;
              } else {
                pickTarget(k);
              }
              const roll = Math.random();
              if (roll < 0.24) {
                k.state = 'crouch';
                k.stateTimer = 16;
              } else if (roll < 0.48) {
                k.state = 'roll';
                k.stateTimer = 75 + Math.floor(Math.random() * 55);
                k.rollDir = Math.random() < 0.5 ? 1 : -1;
                k.vx = k.rollDir * (1.1 + Math.random() * 0.7);
                k.vy = (Math.random() - 0.5) * 0.6;
              } else {
                k.stateTimer = 90 + Math.floor(Math.random() * 90);
              }
            } else {
              const speed = 1.05;
              k.vx = (dx / dist) * speed;
              k.vy = (dy / dist) * speed * 0.75;
              k.x += k.vx;
              k.y += k.vy;
              if (Math.abs(k.vx) > 0.1) k.facing = k.vx >= 0 ? 1 : -1;
              k.walkPhase += 0.18;
            }
          }
        } else if (k.state === 'drink') {
          if (k.stateTimer <= 0) {
            k.state = 'waddle';
            k.stateTimer = 90;
            pickTarget(k);
          }
        } else if (k.state === 'crouch') {
          if (k.stateTimer <= 0) {
            k.state = 'jump';
            k.vz = 5.4 + Math.random() * 2.2;
            k.vx = k.facing * (1.4 + Math.random() * 1.1);
            k.vy = (Math.random() - 0.5) * 1.2;
            k.stateTimer = 50;
          }
        } else if (k.state === 'jump') {
          k.x += k.vx;
          k.y += k.vy;
          k.z += k.vz;
          k.vz -= 0.34;
          // Swat dangling pom-poms if jumping near them
          for (const pom of poms) {
            const bx = pom.anchorX + Math.sin(pom.angle) * pom.length;
            const by = pom.anchorY + Math.cos(pom.angle) * pom.length;
            if (Math.hypot(k.x - bx, k.y - k.z - by) < 38) {
              pom.angVel += k.facing * 0.14;
            }
          }
          if (k.z <= 0) {
            k.z = 0;
            k.vz = 0;
            k.state = 'waddle';
            k.stateTimer = 70 + Math.floor(Math.random() * 80);
            pickTarget(k);
          }
        } else if (k.state === 'roll') {
          k.x += k.vx;
          k.y += k.vy;
          k.rollAngle += k.rollDir * 0.14;
          if (k.stateTimer <= 0) {
            k.rollAngle = 0;
            k.state = 'waddle';
            k.stateTimer = 80 + Math.floor(Math.random() * 80);
            pickTarget(k);
          }
        } else if (k.state === 'nuzzle') {
          if (k.stateTimer <= 0) {
            k.state = 'waddle';
            k.partnerId = null;
            k.stateTimer = 90;
            pickTarget(k);
          }
        }

        // Keep kittens inside play pen bounds
        const padX = 34;
        const padY = 24;
        if (k.x < pen.left + padX) { k.x = pen.left + padX; k.vx = Math.abs(k.vx); k.facing = 1; }
        if (k.x > pen.right - padX) { k.x = pen.right - padX; k.vx = -Math.abs(k.vx); k.facing = -1; }
        if (k.y < pen.top + padY) { k.y = pen.top + padY; k.vy = Math.abs(k.vy); }
        if (k.y > pen.bottom - padY) { k.y = pen.bottom - padY; k.vy = -Math.abs(k.vy); }

        // Bat toys when close
        for (const toy of toys) {
          if (k.z < 12 && Math.hypot(k.x - toy.x, k.y - toy.y) < 30) {
            const angle = Math.atan2(toy.y - k.y, toy.x - k.x);
            toy.vx = Math.cos(angle) * 2.8;
            toy.vy = Math.sin(angle) * 2.2;
          }
        }
      }

      // Kitten-to-kitten interactions (nuzzle, bounce, or playful hop)
      for (let i = 0; i < kittens.length; i++) {
        for (let j = i + 1; j < kittens.length; j++) {
          const a = kittens[i];
          const b = kittens[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 44 && a.z < 8 && b.z < 8) {
            // Soft squishy bounce apart
            const nx = dx / (dist || 1);
            const ny = dy / (dist || 1);
            const push = (44 - dist) * 0.25;
            a.x -= nx * push;
            a.y -= ny * push;
            b.x += nx * push;
            b.y += ny * push;

            if (a.heartTimer === 0 && b.heartTimer === 0 && Math.random() < 0.08) {
              a.facing = dx >= 0 ? 1 : -1;
              b.facing = dx >= 0 ? -1 : 1;
              a.state = 'nuzzle';
              b.state = Math.random() < 0.4 ? 'crouch' : 'nuzzle';
              a.stateTimer = 42;
              b.stateTimer = b.state === 'crouch' ? 14 : 42;
              a.heartTimer = 140;
              b.heartTimer = 140;
              hearts.push({
                x: (a.x + b.x) * 0.5,
                y: Math.min(a.y, b.y) - 34,
                vy: -0.65,
                life: 0,
                maxLife: 58,
                scale: 1.15
              });
            }
          }
        }
      }

      // Depth-sort toys, water cooler, and kittens by y-coordinate
      const cooler = getCoolerPos();
      const renderQueue: { y: number; draw: () => void }[] = [
        { y: cooler.y, draw: drawWaterCooler },
        ...toys.map((t) => ({ y: t.y, draw: () => drawToy(t) })),
        ...kittens.map((k) => ({ y: k.y, draw: () => drawChubbyKitten(k) }))
      ];
      renderQueue.sort((a, b) => a.y - b.y);
      for (const item of renderQueue) {
        item.draw();
      }

      drawPlayPenFront();

      // Floating hearts
      for (let i = hearts.length - 1; i >= 0; i--) {
        const h = hearts[i];
        h.y += h.vy;
        h.life++;
        if (h.life >= h.maxLife) {
          hearts.splice(i, 1);
          continue;
        }
        drawHeart(h);
      }

      // Sunlit Ghibli dust motes
      for (const m of motes) {
        m.y -= m.speed;
        m.x += Math.sin(tick * 0.02 + m.drift) * 0.25;
        if (m.y < 0) {
          m.y = H;
          m.x = Math.random() * W;
        }
        ctx.fillStyle = `rgba(255, 250, 224, ${m.alpha})`;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fill();
      }

      this.animId = requestAnimationFrame(loop);
    };

    this.animId = requestAnimationFrame(loop);

    this.pointerHandler = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;

      for (const toy of toys) {
        const d = Math.hypot(toy.x - px, toy.y - py);
        if (d < 85) {
          const ang = Math.atan2(toy.y - py, toy.x - px);
          toy.vx += Math.cos(ang) * 3.8;
          toy.vy += Math.sin(ang) * 3.2;
        }
      }
      for (const pom of poms) {
        const bx = pom.anchorX + Math.sin(pom.angle) * pom.length;
        const by = pom.anchorY + Math.cos(pom.angle) * pom.length;
        if (Math.hypot(bx - px, by - py) < 60) {
          pom.angVel += (px < bx ? 0.18 : -0.18);
        }
      }
      for (const k of kittens) {
        if (Math.hypot(k.x - px, k.y - py) < 75 && k.z <= 1) {
          k.state = 'jump';
          k.vz = 5.6;
          k.stateTimer = 45;
          hearts.push({ x: k.x, y: k.y - 34, vy: -0.7, life: 0, maxLife: 52, scale: 1.05 });
        }
      }
    };
    canvas.addEventListener('pointerdown', this.pointerHandler);
  }

  ngOnDestroy(): void {
    if (typeof window === 'undefined') return;
    cancelAnimationFrame(this.animId);
    if (this.resizeHandler) {
      window.removeEventListener('resize', this.resizeHandler);
    }
    const canvas = this.canvasRef?.nativeElement;
    if (canvas && this.pointerHandler) {
      canvas.removeEventListener('pointerdown', this.pointerHandler);
    }
  }
}
