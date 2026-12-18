import { AfterViewInit, Component, ElementRef, OnDestroy, ViewChild } from '@angular/core';

interface CloudLayer {
  x: number;
  y: number;
  w: number;
  h: number;
  speed: number;
  layer: number; // 0 = far, 1 = mid, 2 = foreground rush
  seed: number;
  puffs: Array<{ ox: number; oy: number; rx: number; ry: number }>;
}

interface Feather {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vRot: number;
  scale: number;
  glow: boolean;
}

interface SpeedStreak {
  x: number;
  y: number;
  len: number;
  vy: number;
  alpha: number;
  width: number;
  gold: boolean;
}

interface SkyStar {
  x: number;
  y: number;
  r: number;
  phase: number;
}

@Component({
  selector: 'app-fall',
  standalone: true,
  templateUrl: './fall.component.html',
  styleUrl: './fall.component.scss'
})
export class FallComponent implements AfterViewInit, OnDestroy {
  @ViewChild('fallCanvas') canvasRef?: ElementRef<HTMLCanvasElement>;
  private animId = 0;
  private resizeHandler?: () => void;

  ngAfterViewInit(): void {
    const canvas = this.canvasRef?.nativeElement;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let W = 960;
    let H = 540;
    const updateSize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = Math.max(360, Math.floor(rect.width));
      H = Math.max(300, Math.floor(rect.height));
      canvas.width = Math.floor(W * dpr);
      canvas.height = Math.floor(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    updateSize();
    this.resizeHandler = () => updateSize();
    window.addEventListener('resize', this.resizeHandler);

    // Subtle painterly canvas grain texture overlay
    const grainCanvas = document.createElement('canvas');
    grainCanvas.width = 96;
    grainCanvas.height = 96;
    const gCtx = grainCanvas.getContext('2d')!;
    const gImg = gCtx.createImageData(96, 96);
    for (let i = 0; i < gImg.data.length; i += 4) {
      const v = Math.random() > 0.5 ? 255 : 0;
      gImg.data[i] = v;
      gImg.data[i + 1] = v;
      gImg.data[i + 2] = v;
      gImg.data[i + 3] = Math.floor(Math.random() * 9);
    }
    gCtx.putImageData(gImg, 0, 0);
    const grainPattern = ctx.createPattern(grainCanvas, 'repeat');

    const stars: SkyStar[] = Array.from({ length: 42 }, () => ({
      x: Math.random(),
      y: Math.random() * 0.34,
      r: 0.7 + Math.random() * 1.3,
      phase: Math.random() * Math.PI * 2
    }));

    // Multi-layered volumetric clouds rushing upward
    const clouds: CloudLayer[] = Array.from({ length: 18 }, (_, i) => {
      const layer = i < 6 ? 0 : i < 13 ? 1 : 2;
      const w = (layer === 0 ? 160 : layer === 1 ? 220 : 280) + Math.random() * 110;
      const h = (layer === 0 ? 48 : layer === 1 ? 64 : 84) + Math.random() * 24;
      const puffs = Array.from({ length: 5 }, (_, p) => ({
        ox: (p - 2) * w * 0.16 + (Math.random() - 0.5) * w * 0.08,
        oy: (Math.random() - 0.5) * h * 0.24,
        rx: w * (0.2 + Math.random() * 0.14),
        ry: h * (0.26 + Math.random() * 0.16)
      }));
      return {
        x: Math.random() * W,
        y: Math.random() * H,
        w,
        h,
        speed: layer === 0 ? 1.1 : layer === 1 ? 2.6 : 5.4,
        layer,
        seed: Math.random() * 100,
        puffs
      };
    });

    // Shedding angelic feathers rushing upward
    const feathers: Feather[] = Array.from({ length: 34 }, () => ({
      x: W * 0.5 + (Math.random() - 0.5) * W * 0.75,
      y: Math.random() * H,
      vx: (Math.random() - 0.5) * 1.4,
      vy: -(3.2 + Math.random() * 4.5),
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.14,
      scale: 0.68 + Math.random() * 0.92,
      glow: Math.random() < 0.35
    }));

    // High-speed vertical wind streaks
    const streaks: SpeedStreak[] = Array.from({ length: 48 }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      len: 45 + Math.random() * 110,
      vy: -(11 + Math.random() * 14),
      alpha: 0.08 + Math.random() * 0.24,
      width: 1 + Math.random() * 2,
      gold: Math.random() < 0.32
    }));

    let time = 0;

    const skinGrad = (x1: number, y1: number, x2: number, y2: number) => {
      const g = ctx.createLinearGradient(x1, y1, x2, y2);
      g.addColorStop(0, '#ffe6d6');
      g.addColorStop(0.55, '#f2c5ad');
      g.addColorStop(1, '#c48172');
      return g;
    };

    const drawSunsetAndGodRays = () => {
      // 1. Classical Renaissance dramatic sunset sky
      const skyGrad = ctx.createLinearGradient(0, 0, 0, H * 0.85);
      skyGrad.addColorStop(0.0, '#0f081e');
      skyGrad.addColorStop(0.24, '#341948');
      skyGrad.addColorStop(0.48, '#8a2b46');
      skyGrad.addColorStop(0.68, '#d95d39');
      skyGrad.addColorStop(0.84, '#f6a83b');
      skyGrad.addColorStop(1.0, '#fde293');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, W, H);

      // Subtle twinkling high-altitude stars in upper indigo sky
      for (const st of stars) {
        const a = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(time * 0.04 + st.phase));
        ctx.fillStyle = `rgba(255, 244, 214, ${a.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(st.x * W, st.y * H, st.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Radiant setting sun orb low on the horizon
      const sunX = W * 0.5 + Math.sin(time * 0.008) * 18;
      const sunY = H * 0.71;
      const sunGlow = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, Math.min(W, H) * 0.48);
      sunGlow.addColorStop(0, 'rgba(255, 252, 232, 0.98)');
      sunGlow.addColorStop(0.16, 'rgba(255, 212, 112, 0.7)');
      sunGlow.addColorStop(0.48, 'rgba(235, 104, 58, 0.26)');
      sunGlow.addColorStop(1, 'rgba(235, 104, 58, 0)');
      ctx.fillStyle = sunGlow;
      ctx.fillRect(0, 0, W, H);

      // 2. Crepuscular god-rays fanning upward
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      for (let i = -5; i <= 5; i++) {
        const baseAngle = -Math.PI * 0.5 + i * 0.17 + Math.sin(time * 0.01 + i) * 0.025;
        const spread = 0.045 + (i % 2 === 0 ? 0.02 : 0);
        const rayLen = Math.max(W, H) * 1.1;
        const rayGrad = ctx.createLinearGradient(
          sunX,
          sunY,
          sunX + Math.cos(baseAngle) * rayLen,
          sunY + Math.sin(baseAngle) * rayLen
        );
        rayGrad.addColorStop(0, 'rgba(255, 226, 148, 0.18)');
        rayGrad.addColorStop(0.6, 'rgba(255, 168, 92, 0.06)');
        rayGrad.addColorStop(1, 'rgba(255, 168, 92, 0)');
        ctx.fillStyle = rayGrad;
        ctx.beginPath();
        ctx.moveTo(sunX, sunY);
        ctx.lineTo(
          sunX + Math.cos(baseAngle - spread) * rayLen,
          sunY + Math.sin(baseAngle - spread) * rayLen
        );
        ctx.lineTo(
          sunX + Math.cos(baseAngle + spread) * rayLen,
          sunY + Math.sin(baseAngle + spread) * rayLen
        );
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    };

    const drawGreenFieldsFarBelow = () => {
      const fieldTop = H * 0.79;
      const drift = Math.sin(time * 0.006) * 8;

      // Distant misty mountain/hill ridge
      const farHillGrad = ctx.createLinearGradient(0, fieldTop - 8, 0, fieldTop + 34);
      farHillGrad.addColorStop(0, '#96a874');
      farHillGrad.addColorStop(1, '#587c4b');
      ctx.fillStyle = farHillGrad;
      ctx.beginPath();
      ctx.moveTo(0, H);
      ctx.lineTo(0, fieldTop + 6);
      for (let x = 0; x <= W; x += 28) {
        const y = fieldTop + 4 + Math.sin(x * 0.009 + 0.4) * 10 + Math.cos(x * 0.004) * 7;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fill();

      // Rich valley meadow gradient
      const valleyGrad = ctx.createLinearGradient(0, fieldTop + 10, 0, H);
      valleyGrad.addColorStop(0, '#6a8e4e');
      valleyGrad.addColorStop(0.4, '#3e6d37');
      valleyGrad.addColorStop(1, '#1a381f');
      ctx.fillStyle = valleyGrad;
      ctx.beginPath();
      ctx.moveTo(0, H);
      ctx.lineTo(0, fieldTop + 18);
      for (let x = 0; x <= W; x += 24) {
        const y = fieldTop + 15 + Math.sin(x * 0.013 + 1.1) * 8 + Math.cos(x * 0.006) * 5;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fill();

      // Sunlit patchwork pastures with soft gradient depth
      const patches = [
        { x: 0.14, y: 0.87, rx: 0.16, ry: 0.042, c1: 'rgba(164, 198, 96, 0.45)', c2: 'rgba(84, 134, 56, 0.12)' },
        { x: 0.4, y: 0.91, rx: 0.2, ry: 0.046, c1: 'rgba(110, 166, 74, 0.46)', c2: 'rgba(42, 88, 38, 0.15)' },
        { x: 0.7, y: 0.88, rx: 0.18, ry: 0.044, c1: 'rgba(176, 198, 92, 0.42)', c2: 'rgba(72, 118, 48, 0.12)' },
        { x: 0.88, y: 0.94, rx: 0.15, ry: 0.038, c1: 'rgba(82, 136, 58, 0.45)', c2: 'rgba(26, 62, 28, 0.18)' }
      ];
      for (const p of patches) {
        const px = W * p.x + drift * 0.4;
        const py = H * p.y;
        const pg = ctx.createRadialGradient(px, py - 4, 4, px, py, W * p.rx);
        pg.addColorStop(0, p.c1);
        pg.addColorStop(1, p.c2);
        ctx.fillStyle = pg;
        ctx.beginPath();
        ctx.ellipse(px, py, W * p.rx, H * p.ry, -0.05, 0, Math.PI * 2);
        ctx.fill();
      }

      // Subtle cypress tree clusters & plowed field texture lines
      ctx.strokeStyle = 'rgba(24, 52, 24, 0.28)';
      ctx.lineWidth = 1;
      for (let r = 0; r < 5; r++) {
        const ry = fieldTop + 26 + r * ((H - fieldTop - 26) / 5);
        ctx.beginPath();
        ctx.moveTo(0, ry);
        ctx.quadraticCurveTo(W * 0.5, ry + Math.sin(r) * 6, W, ry + 3);
        ctx.stroke();
      }

      // Winding silver-gold river reflecting the sunset
      const riverGrad = ctx.createLinearGradient(0, fieldTop, 0, H);
      riverGrad.addColorStop(0, 'rgba(255, 232, 168, 0.72)');
      riverGrad.addColorStop(1, 'rgba(235, 148, 86, 0.45)');
      ctx.strokeStyle = riverGrad;
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(W * 0.54 + drift * 0.3, fieldTop + 12);
      ctx.bezierCurveTo(W * 0.42, H * 0.87, W * 0.66, H * 0.92, W * 0.48, H);
      ctx.stroke();

      // Golden horizon mist blend
      const haze = ctx.createLinearGradient(0, fieldTop - 16, 0, fieldTop + 28);
      haze.addColorStop(0, 'rgba(253, 210, 128, 0.38)');
      haze.addColorStop(1, 'rgba(253, 210, 128, 0)');
      ctx.fillStyle = haze;
      ctx.fillRect(0, fieldTop - 16, W, 44);
    };

    const drawCloud = (c: CloudLayer) => {
      ctx.save();
      ctx.translate(c.x, c.y);
      const alpha = c.layer === 0 ? 0.36 : c.layer === 1 ? 0.62 : 0.78;

      for (const puff of c.puffs) {
        const grad = ctx.createRadialGradient(
          puff.ox,
          puff.oy + puff.ry * 0.35,
          puff.rx * 0.1,
          puff.ox,
          puff.oy,
          puff.rx * 1.1
        );
        grad.addColorStop(0, `rgba(255, 214, 142, ${Math.min(0.92, alpha + 0.12)})`);
        grad.addColorStop(0.55, `rgba(176, 88, 92, ${alpha})`);
        grad.addColorStop(1, `rgba(58, 30, 68, ${(alpha * 0.75).toFixed(2)})`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(puff.ox, puff.oy, puff.rx, puff.ry, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Warm sunlit rim highlight along underside
      ctx.strokeStyle = `rgba(255, 236, 178, ${(alpha * 0.65).toFixed(2)})`;
      ctx.lineWidth = c.layer === 2 ? 2.2 : 1.3;
      ctx.beginPath();
      ctx.arc(0, c.h * 0.06, c.w * 0.34, 0.28, Math.PI - 0.28);
      ctx.stroke();
      ctx.restore();
    };

    const drawFeather = (f: Feather) => {
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.rotate(f.rot);
      ctx.scale(f.scale, f.scale);

      if (f.glow) {
        ctx.shadowColor = '#ffd166';
        ctx.shadowBlur = 10;
      }

      const fGrad = ctx.createLinearGradient(-4, -10, 4, 10);
      fGrad.addColorStop(0, f.glow ? '#fff8df' : '#ffffff');
      fGrad.addColorStop(0.65, f.glow ? '#ffe4a3' : '#f1dfd3');
      fGrad.addColorStop(1, '#c98e82');

      ctx.fillStyle = fGrad;
      ctx.strokeStyle = '#3a1e2e';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(0, -10);
      ctx.quadraticCurveTo(5.5, -2, 2.2, 9);
      ctx.lineTo(0, 11);
      ctx.lineTo(-2.2, 9);
      ctx.quadraticCurveTo(-5.5, -2, 0, -10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Quill & delicate barbules
      ctx.strokeStyle = 'rgba(164, 118, 82, 0.65)';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(0, -8);
      ctx.lineTo(0, 10);
      for (let b = -5; b <= 5; b += 3) {
        ctx.moveTo(0, b);
        ctx.lineTo(2.4, b - 2);
        ctx.moveTo(0, b);
        ctx.lineTo(-2.4, b - 2);
      }
      ctx.stroke();
      ctx.restore();
    };

    const drawFallingAngel = () => {
      const shakeX = Math.sin(time * 0.37) * 1.4;
      const shakeY = Math.cos(time * 0.43) * 1.4;
      const cx = W * 0.5 + Math.sin(time * 0.022) * 34 + shakeX;
      const cy = H * 0.42 + Math.cos(time * 0.026) * 14 + shakeY;

      const angelScale = Math.min(1.45, Math.max(1.05, Math.min(W, H) / 430));
      const flipAngle = time * 0.017 + Math.sin(time * 0.024) * 0.85;
      const turnPhase = time * 0.029;
      const turnCos = Math.cos(turnPhase); // +1 = front, -1 = back
      const turnSin = Math.sin(turnPhase);
      const isBackFacing = turnCos < 0;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(flipAngle);
      ctx.scale(angelScale, angelScale);

      // 1. Gilded 3D metallic halo behind head
      ctx.save();
      ctx.translate(turnSin * 7, -47);
      const haloRx = 26 * (0.7 + 0.3 * Math.abs(turnCos));
      const haloGrad = ctx.createLinearGradient(-haloRx, -22, haloRx, 22);
      haloGrad.addColorStop(0, '#fff7c2');
      haloGrad.addColorStop(0.45, '#ffd166');
      haloGrad.addColorStop(1, '#d97706');
      ctx.strokeStyle = haloGrad;
      ctx.shadowColor = '#ffba08';
      ctx.shadowBlur = 18;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.ellipse(0, 0, haloRx, 22, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.ellipse(0, 0, haloRx * 0.78, 17, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // 2. Massive billowing wings with multi-tier feathers & gradient depth
      const drawWing = (side: -1 | 1) => {
        const phase = time * 0.12 + (side === 1 ? 0 : 1.3);
        const shoulderFlap = Math.sin(phase) * 0.42;
        const elbowBillow = Math.sin(phase - 0.9) * 26;
        const tipWhip = Math.sin(phase - 1.8) * 34;
        const wingSpread = (0.85 + 0.28 * Math.abs(turnSin)) * side;

        ctx.save();
        ctx.translate(side * (9 + Math.abs(turnCos) * 4), -14);
        ctx.rotate(side * (-0.52 + shoulderFlap));
        ctx.scale(wingSpread, 1);

        const wingGrad = ctx.createLinearGradient(0, -52, 142, 32);
        wingGrad.addColorStop(0, '#fffcf7');
        wingGrad.addColorStop(0.48, '#f4dcc9');
        wingGrad.addColorStop(0.82, '#d89b90');
        wingGrad.addColorStop(1, '#b6696b');

        ctx.fillStyle = wingGrad;
        ctx.strokeStyle = '#241122';
        ctx.lineWidth = 2.0;
        ctx.lineJoin = 'round';

        // Primary wing silhouette
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(34, -64 + elbowBillow * 0.5, 94, -76 + elbowBillow, 142, -38 + tipWhip);
        ctx.quadraticCurveTo(118, -14 + tipWhip * 0.85, 130, -4 + tipWhip * 0.72);
        ctx.quadraticCurveTo(100, 4 + elbowBillow * 0.6, 112, 16 + elbowBillow * 0.5);
        ctx.quadraticCurveTo(78, 18 + elbowBillow * 0.4, 88, 29 + elbowBillow * 0.35);
        ctx.quadraticCurveTo(48, 25 + elbowBillow * 0.2, 18, 20);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Secondary covert feather tier
        const covGrad = ctx.createLinearGradient(4, -30, 98, 18);
        covGrad.addColorStop(0, 'rgba(255, 252, 245, 0.95)');
        covGrad.addColorStop(1, 'rgba(232, 194, 174, 0.85)');
        ctx.fillStyle = covGrad;
        ctx.beginPath();
        ctx.moveTo(4, 2);
        ctx.bezierCurveTo(28, -36 + elbowBillow * 0.35, 72, -38 + elbowBillow * 0.6, 98, -10 + tipWhip * 0.45);
        ctx.quadraticCurveTo(68, 10 + elbowBillow * 0.3, 14, 15);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Tertiary shoulder scapulars
        ctx.fillStyle = 'rgba(255, 250, 240, 0.9)';
        ctx.beginPath();
        ctx.moveTo(2, 2);
        ctx.quadraticCurveTo(24, -22 + elbowBillow * 0.2, 48, -6 + elbowBillow * 0.25);
        ctx.quadraticCurveTo(26, 8, 6, 11);
        ctx.closePath();
        ctx.fill();

        // Individual feather quill lines
        ctx.strokeStyle = 'rgba(58, 24, 42, 0.46)';
        ctx.lineWidth = 1.2;
        for (let f = 1; f <= 6; f++) {
          const flutter = Math.sin(phase - f * 0.45) * 6;
          ctx.beginPath();
          ctx.moveTo(12 + f * 14, -20 + f * 3.8);
          ctx.quadraticCurveTo(
            26 + f * 16,
            -10 + f * 5 + flutter * 0.5,
            38 + f * 17,
            -4 + f * 6.5 + flutter
          );
          ctx.stroke();
        }
        ctx.restore();
      };
      drawWing(turnSin >= 0 ? -1 : 1);

      // 3. Shaded crimson & gold-trimmed silk ribbons
      ctx.save();
      for (const rSign of [-1, 1]) {
        const wave1 = Math.sin(time * 0.16 + rSign) * 22;
        const wave2 = Math.cos(time * 0.14 - rSign) * 28;
        const ribGrad = ctx.createLinearGradient(0, 10, rSign * 44, -124);
        ribGrad.addColorStop(0, rSign === 1 ? '#dc2626' : '#991b1b');
        ribGrad.addColorStop(0.5, '#ef4444');
        ribGrad.addColorStop(1, '#7f1d1d');
        ctx.strokeStyle = ribGrad;
        ctx.lineWidth = 7.5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(rSign * 11, 10);
        ctx.bezierCurveTo(
          rSign * 36 + wave1,
          -28,
          rSign * 24 + wave2,
          -76,
          rSign * 44 - wave1 * 0.8,
          -124
        );
        ctx.stroke();

        ctx.strokeStyle = '#ffd166';
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }
      ctx.restore();

      // 4. Lifelike shaded legs (thigh, knee, calf, foot & golden sandal straps)
      const drawLeg = (side: -1 | 1) => {
        const kick = Math.sin(time * 0.14 + side * 1.5) * 0.45;
        const kneeBend = 0.22 + Math.cos(time * 0.14 + side) * 0.42;
        ctx.save();
        ctx.translate(side * (7 * Math.abs(turnCos) + 2), 23);
        ctx.rotate(side * 0.18 + kick);
        ctx.strokeStyle = '#241122';
        ctx.fillStyle = skinGrad(-6, 0, 6, 26);
        ctx.lineWidth = 1.8;

        // Anatomically tapered thigh
        ctx.beginPath();
        ctx.moveTo(-5.8, 0);
        ctx.quadraticCurveTo(-6.2, 13, -4.1, 25);
        ctx.lineTo(4.1, 25);
        ctx.quadraticCurveTo(6.2, 13, 5.8, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Knee & sculpted calf
        ctx.translate(0, 24);
        ctx.rotate(kneeBend);
        ctx.fillStyle = skinGrad(-4.8, 0, 4.8, 24);
        ctx.beginPath();
        ctx.moveTo(-4.1, 0);
        ctx.quadraticCurveTo(-5.0, 9, -2.5, 23);
        ctx.lineTo(2.5, 23);
        ctx.quadraticCurveTo(5.0, 9, 4.1, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Foot & crisscross golden sandal straps
        ctx.beginPath();
        ctx.ellipse(side * 1.5, 25, 4.6, 2.8, side * 0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = '#f4b942';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(-2.5, 19);
        ctx.lineTo(2.5, 22);
        ctx.moveTo(2.5, 19);
        ctx.lineTo(-2.5, 22);
        ctx.stroke();
        ctx.restore();
      };
      drawLeg(-1);
      drawLeg(1);

      // 5. Classical draped tunic torso with deep folds & gold trim
      const torsoW = 16 * (0.58 + 0.42 * Math.abs(turnCos));
      const robeGrad = ctx.createLinearGradient(-torsoW, -20, torsoW, 32);
      robeGrad.addColorStop(0, '#fffaf2');
      robeGrad.addColorStop(0.5, '#ecd2be');
      robeGrad.addColorStop(1, '#9d535c');

      ctx.fillStyle = robeGrad;
      ctx.strokeStyle = '#241122';
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      ctx.moveTo(-torsoW, -20);
      ctx.lineTo(torsoW, -20);
      ctx.quadraticCurveTo(torsoW * 1.48, 10, torsoW * 1.34, 32);
      ctx.quadraticCurveTo(
        turnSin * 6,
        22 + Math.sin(time * 0.18) * 6,
        -torsoW * 1.34,
        32
      );
      ctx.quadraticCurveTo(-torsoW * 1.48, 10, -torsoW, -20);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Draped cloth fold shadows
      ctx.strokeStyle = 'rgba(72, 32, 42, 0.36)';
      ctx.lineWidth = 1.3;
      for (const f of [-0.5, -0.15, 0.2, 0.5]) {
        ctx.beginPath();
        ctx.moveTo(torsoW * f, -14);
        ctx.quadraticCurveTo(torsoW * f * 1.2 + turnSin * 2, 8, torsoW * f * 1.34, 28);
        ctx.stroke();
      }

      // Metallic golden sash across chest
      const sashGrad = ctx.createLinearGradient(-torsoW, -18, torsoW, 14);
      sashGrad.addColorStop(0, '#fde047');
      sashGrad.addColorStop(0.5, '#f59e0b');
      sashGrad.addColorStop(1, '#b45309');
      ctx.strokeStyle = sashGrad;
      ctx.lineWidth = 3.6;
      ctx.beginPath();
      ctx.moveTo(-torsoW * 0.85, -18);
      ctx.lineTo(torsoW * 0.9, 14);
      ctx.stroke();

      // 6. Shaded contoured arms & expressive hands
      const drawArm = (side: -1 | 1) => {
        const flail1 = Math.sin(time * 0.16 + side * 1.7) * 0.55;
        const flail2 = Math.cos(time * 0.18 + side) * 0.48;
        ctx.save();
        ctx.translate(side * torsoW, -16);
        ctx.rotate(side * (-2.05 + flail1));
        ctx.fillStyle = skinGrad(-4, 0, 4, 21);
        ctx.strokeStyle = '#241122';
        ctx.lineWidth = 1.8;

        // Upper arm
        ctx.beginPath();
        ctx.moveTo(-4, 0);
        ctx.quadraticCurveTo(-4.6, 11, -3.2, 21);
        ctx.lineTo(3.2, 21);
        ctx.quadraticCurveTo(4.6, 11, 4, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Forearm
        ctx.translate(0, 20);
        ctx.rotate(flail2);
        ctx.fillStyle = skinGrad(-3.2, 0, 3.2, 19);
        ctx.beginPath();
        ctx.moveTo(-3.2, 0);
        ctx.quadraticCurveTo(-3.5, 10, -2.2, 19);
        ctx.lineTo(2.2, 19);
        ctx.quadraticCurveTo(3.5, 10, 3.2, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Hand with natural splayed fingers
        ctx.translate(0, 19);
        ctx.beginPath();
        ctx.ellipse(0, 2.2, 3.1, 3.6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.lineWidth = 1.3;
        for (const fa of [-0.52, -0.17, 0.18, 0.54]) {
          ctx.beginPath();
          ctx.moveTo(Math.sin(fa) * 2.1, 3.2);
          ctx.lineTo(Math.sin(fa) * 6.2, 8.2);
          ctx.stroke();
        }
        ctx.restore();
      };
      drawArm(-1);
      drawArm(1);

      // 7. Lifelike neck, sculpted head, detailed eyes & wind-whipped golden hair
      ctx.save();
      ctx.fillStyle = skinGrad(-4, -26, 4, -18);
      ctx.strokeStyle = '#241122';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(-3.6, -26, 7.2, 8.5, 2);
      ctx.fill();
      ctx.stroke();

      ctx.translate(turnSin * 3.5, -34);
      ctx.rotate(Math.sin(time * 0.08) * 0.13);

      // Flowing multi-tone golden hair curls streaming upward
      const hairGrad = ctx.createLinearGradient(-12, -38, 12, 0);
      hairGrad.addColorStop(0, '#fde047');
      hairGrad.addColorStop(0.5, '#e9b44c');
      hairGrad.addColorStop(1, '#a16207');
      ctx.fillStyle = hairGrad;
      ctx.strokeStyle = '#241122';
      ctx.lineWidth = 1.6;
      for (let c = -2.5; c <= 2.5; c += 1) {
        ctx.beginPath();
        ctx.moveTo(c * 3.6, -4);
        ctx.quadraticCurveTo(
          c * 8.5 + Math.sin(time * 0.18 + c) * 7,
          -22,
          c * 6.8 + Math.cos(time * 0.15 + c) * 9,
          -37 - Math.abs(c) * 2
        );
        ctx.quadraticCurveTo(c * 3, -16, c * 3.6 + 3, -4);
        ctx.fill();
        ctx.stroke();
      }

      // Sculpted oval head with warm skin shading
      ctx.fillStyle = isBackFacing ? hairGrad : skinGrad(-9, -11, 9, 11);
      ctx.beginPath();
      ctx.moveTo(0, -12.5);
      ctx.bezierCurveTo(10.5, -12.5, 10.5, 2, 6.2, 9.5);
      ctx.quadraticCurveTo(0, 13.5, -6.2, 9.5);
      ctx.bezierCurveTo(-10.5, 2, -10.5, -12.5, 0, -12.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      if (!isBackFacing) {
        const faceOffsetX = turnSin * 3.2;

        // Soft cheek blush & nose bridge shadow
        ctx.fillStyle = 'rgba(225, 108, 108, 0.22)';
        ctx.beginPath();
        ctx.ellipse(faceOffsetX - 5, 2.2, 2.4, 1.4, 0, 0, Math.PI * 2);
        ctx.ellipse(faceOffsetX + 5, 2.2, 2.4, 1.4, 0, 0, Math.PI * 2);
        ctx.fill();

        // Expressive eyebrows
        ctx.strokeStyle = '#3a1e18';
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.moveTo(faceOffsetX - 6.2, -4.4);
        ctx.quadraticCurveTo(faceOffsetX - 4, -5.4, faceOffsetX - 2, -3.8);
        ctx.moveTo(faceOffsetX + 2, -3.8);
        ctx.quadraticCurveTo(faceOffsetX + 4, -5.4, faceOffsetX + 6.2, -4.4);
        ctx.stroke();

        // Detailed eyes: sclera, amber-gold iris, pupil, specular catchlight & lash line
        for (const ex of [faceOffsetX - 3.8, faceOffsetX + 3.8]) {
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.ellipse(ex, -1.2, 2.3, 1.7, 0, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#b45309';
          ctx.beginPath();
          ctx.arc(ex, -1.2, 1.35, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#18181b';
          ctx.beginPath();
          ctx.arc(ex, -1.2, 0.65, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(ex - 0.45, -1.65, 0.45, 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = '#241122';
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.arc(ex, -1.0, 2.3, Math.PI + 0.25, -0.25);
          ctx.stroke();
        }

        // Delicate nose & natural shaded lips
        ctx.strokeStyle = 'rgba(130, 68, 62, 0.75)';
        ctx.lineWidth = 1.0;
        ctx.beginPath();
        ctx.moveTo(faceOffsetX, -0.2);
        ctx.lineTo(faceOffsetX + 0.7, 2.8);
        ctx.lineTo(faceOffsetX - 0.3, 3.2);
        ctx.stroke();

        ctx.fillStyle = '#b84a56';
        ctx.beginPath();
        ctx.ellipse(faceOffsetX, 5.7, 1.8, 1.05, 0, 0, Math.PI * 2);
        ctx.fill();

        // Warm rim light on cheek
        ctx.strokeStyle = 'rgba(255, 240, 190, 0.85)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(0, 0, 8.8, 0.3, 1.75);
        ctx.stroke();
      }

      ctx.restore();

      // Front wing over shoulder
      drawWing(turnSin >= 0 ? 1 : -1);

      ctx.restore();
    };

    const loop = () => {
      time++;
      ctx.clearRect(0, 0, W, H);

      drawSunsetAndGodRays();

      // Far clouds
      for (const c of clouds) {
        c.y -= c.speed;
        if (c.y < -c.h * 1.5) {
          c.y = H * 0.84 + Math.random() * 60;
          c.x = Math.random() * W;
        }
        if (c.layer === 0) drawCloud(c);
      }

      drawGreenFieldsFarBelow();

      // Midground clouds
      for (const c of clouds) {
        if (c.layer === 1) drawCloud(c);
      }

      // High-speed wind streaks
      for (const s of streaks) {
        s.y += s.vy;
        if (s.y + s.len < 0) {
          s.y = H + Math.random() * 120;
          s.x = Math.random() * W;
        }
        ctx.strokeStyle = s.gold
          ? `rgba(255, 224, 130, ${s.alpha})`
          : `rgba(255, 245, 238, ${s.alpha})`;
        ctx.lineWidth = s.width;
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(s.x, s.y + s.len);
        ctx.stroke();
      }

      drawFallingAngel();

      // Shedding feathers rushing upward
      for (const f of feathers) {
        f.x += f.vx + Math.sin(time * 0.05 + f.rot) * 0.4;
        f.y += f.vy;
        f.rot += f.vRot;
        if (f.y < -30) {
          f.y = H + 20 + Math.random() * 60;
          f.x = W * 0.5 + (Math.random() - 0.5) * W * 0.78;
        }
        drawFeather(f);
      }

      // Foreground fast-rushing clouds
      for (const c of clouds) {
        if (c.layer === 2) drawCloud(c);
      }

      // Painterly grain texture + chiaroscuro vignette
      if (grainPattern) {
        ctx.fillStyle = grainPattern;
        ctx.fillRect(0, 0, W, H);
      }

      const vig = ctx.createRadialGradient(
        W * 0.5,
        H * 0.45,
        Math.min(W, H) * 0.3,
        W * 0.5,
        H * 0.5,
        Math.max(W, H) * 0.75
      );
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(1, 'rgba(14, 6, 20, 0.42)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, W, H);

      this.animId = requestAnimationFrame(loop);
    };

    this.animId = requestAnimationFrame(loop);
  }

  ngOnDestroy(): void {
    cancelAnimationFrame(this.animId);
    if (this.resizeHandler) {
      window.removeEventListener('resize', this.resizeHandler);
    }
  }
}
