import { AfterViewInit, Component, ElementRef, OnDestroy, ViewChild } from '@angular/core';

interface CloudLayer {
  x: number;
  y: number;
  w: number;
  h: number;
  speed: number;
  layer: number; // 0 = far, 1 = mid, 2 = foreground rush
  seed: number;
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

    // Multi-layered Renaissance & ufotable clouds rushing upward
    const clouds: CloudLayer[] = Array.from({ length: 18 }, (_, i) => {
      const layer = i < 6 ? 0 : i < 13 ? 1 : 2;
      return {
        x: Math.random() * W,
        y: Math.random() * H,
        w: (layer === 0 ? 150 : layer === 1 ? 200 : 260) + Math.random() * 110,
        h: (layer === 0 ? 44 : layer === 1 ? 58 : 76) + Math.random() * 24,
        speed: layer === 0 ? 1.1 : layer === 1 ? 2.6 : 5.4,
        layer,
        seed: Math.random() * 100
      };
    });

    // Shedding angelic feathers & glowing golden motes rushing upward past the angel
    const feathers: Feather[] = Array.from({ length: 34 }, () => ({
      x: W * 0.5 + (Math.random() - 0.5) * W * 0.75,
      y: Math.random() * H,
      vx: (Math.random() - 0.5) * 1.4,
      vy: -(3.2 + Math.random() * 4.5),
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.14,
      scale: 0.65 + Math.random() * 0.9,
      glow: Math.random() < 0.35
    }));

    // Jujutsu Kaisen / Demon Slayer high-speed vertical sakuga wind streaks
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

    const drawSunsetAndGodRays = () => {
      // 1. Classical Renaissance dramatic sunset sky
      const skyGrad = ctx.createLinearGradient(0, 0, 0, H * 0.85);
      skyGrad.addColorStop(0.0, '#120b24'); // Deep celestial indigo
      skyGrad.addColorStop(0.24, '#341948'); // Royal twilight violet
      skyGrad.addColorStop(0.48, '#8a2b46'); // Alizarin crimson rose
      skyGrad.addColorStop(0.68, '#d95d39'); // Vermilion sunset
      skyGrad.addColorStop(0.84, '#f6a83b'); // Molten gold
      skyGrad.addColorStop(1.0, '#fde293'); // Luminous horizon haze
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, W, H);

      // Radiant setting sun orb low on the horizon
      const sunX = W * 0.5 + Math.sin(time * 0.008) * 18;
      const sunY = H * 0.71;
      const sunGlow = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, Math.min(W, H) * 0.45);
      sunGlow.addColorStop(0, 'rgba(255, 250, 224, 0.95)');
      sunGlow.addColorStop(0.18, 'rgba(255, 212, 112, 0.65)');
      sunGlow.addColorStop(0.5, 'rgba(235, 104, 58, 0.24)');
      sunGlow.addColorStop(1, 'rgba(235, 104, 58, 0)');
      ctx.fillStyle = sunGlow;
      ctx.fillRect(0, 0, W, H);

      // 2. Renaissance crepuscular god-rays fanning upward from the sun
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
        rayGrad.addColorStop(0, 'rgba(255, 226, 148, 0.16)');
        rayGrad.addColorStop(0.6, 'rgba(255, 168, 92, 0.05)');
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
      const fieldTop = H * 0.80;
      // Atmospheric sunset mist over the distant valley
      const valleyGrad = ctx.createLinearGradient(0, fieldTop, 0, H);
      valleyGrad.addColorStop(0, '#7c9a5e'); // Distant sunlit sage
      valleyGrad.addColorStop(0.35, '#4c7a43'); // Pastoral green meadow
      valleyGrad.addColorStop(1, '#234427'); // Deep Renaissance emerald
      ctx.fillStyle = valleyGrad;
      ctx.fillRect(0, fieldTop, W, H - fieldTop);

      // Gentle rolling Tuscan/Renaissance hills far below
      const drift = Math.sin(time * 0.006) * 8;
      ctx.fillStyle = '#3b6836';
      ctx.beginPath();
      ctx.moveTo(0, H);
      ctx.lineTo(0, fieldTop + 14);
      for (let x = 0; x <= W; x += 32) {
        const y = fieldTop + 10 + Math.sin(x * 0.012 + 0.8) * 9 + Math.cos(x * 0.005) * 6;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fill();

      // Sunlit patchwork pastures
      const patches = [
        { x: 0.12, y: 0.87, rx: 0.16, ry: 0.04, col: 'rgba(138, 178, 86, 0.38)' },
        { x: 0.38, y: 0.91, rx: 0.2, ry: 0.045, col: 'rgba(92, 146, 68, 0.45)' },
        { x: 0.68, y: 0.88, rx: 0.18, ry: 0.042, col: 'rgba(156, 186, 88, 0.36)' },
        { x: 0.88, y: 0.94, rx: 0.15, ry: 0.038, col: 'rgba(64, 114, 54, 0.5)' }
      ];
      for (const p of patches) {
        ctx.fillStyle = p.col;
        ctx.beginPath();
        ctx.ellipse(W * p.x + drift * 0.4, H * p.y, W * p.rx, H * p.ry, -0.05, 0, Math.PI * 2);
        ctx.fill();
      }

      // Winding silver-gold river reflecting the sunset far below
      ctx.strokeStyle = 'rgba(255, 214, 140, 0.55)';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(W * 0.54 + drift * 0.3, fieldTop + 6);
      ctx.bezierCurveTo(
        W * 0.42,
        H * 0.87,
        W * 0.66,
        H * 0.92,
        W * 0.48,
        H
      );
      ctx.stroke();

      // Golden horizon haze blend
      const haze = ctx.createLinearGradient(0, fieldTop - 16, 0, fieldTop + 26);
      haze.addColorStop(0, 'rgba(253, 210, 128, 0.35)');
      haze.addColorStop(1, 'rgba(253, 210, 128, 0)');
      ctx.fillStyle = haze;
      ctx.fillRect(0, fieldTop - 16, W, 42);
    };

    const drawCloud = (c: CloudLayer) => {
      ctx.save();
      ctx.translate(c.x, c.y);
      const alpha = c.layer === 0 ? 0.36 : c.layer === 1 ? 0.62 : 0.78;

      // Chiaroscuro cloud body (deep rose-violet shadow + gilded gold rim)
      const grad = ctx.createLinearGradient(0, -c.h * 0.6, 0, c.h * 0.6);
      grad.addColorStop(0, `rgba(68, 38, 76, ${alpha})`);
      grad.addColorStop(0.65, `rgba(176, 88, 92, ${alpha})`);
      grad.addColorStop(1, `rgba(255, 206, 128, ${Math.min(0.92, alpha + 0.14)})`);

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(0, 0, c.w * 0.42, c.h * 0.42, 0, 0, Math.PI * 2);
      ctx.ellipse(-c.w * 0.24, c.h * 0.08, c.w * 0.28, c.h * 0.34, 0, 0, Math.PI * 2);
      ctx.ellipse(c.w * 0.25, c.h * 0.06, c.w * 0.3, c.h * 0.35, 0, 0, Math.PI * 2);
      ctx.fill();

      // Anime ufotable rim highlight on bottom sunlit edge
      ctx.strokeStyle = `rgba(255, 232, 168, ${(alpha * 0.65).toFixed(2)})`;
      ctx.lineWidth = c.layer === 2 ? 2.2 : 1.3;
      ctx.beginPath();
      ctx.arc(0, c.h * 0.05, c.w * 0.36, 0.25, Math.PI - 0.25);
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

      ctx.fillStyle = f.glow ? '#fff3d1' : '#f7ede2';
      ctx.strokeStyle = '#3a1e2e';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(0, -10);
      ctx.quadraticCurveTo(5, -2, 2, 9);
      ctx.lineTo(0, 11);
      ctx.lineTo(-2, 9);
      ctx.quadraticCurveTo(-5, -2, 0, -10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Quill line
      ctx.strokeStyle = 'rgba(184, 140, 92, 0.6)';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(0, -8);
      ctx.lineTo(0, 10);
      ctx.stroke();
      ctx.restore();
    };

    const drawFallingAngel = () => {
      // Subtle sakuga camera shake + sweeping freefall drift
      const shakeX = Math.sin(time * 0.37) * 1.6;
      const shakeY = Math.cos(time * 0.43) * 1.6;
      const cx = W * 0.5 + Math.sin(time * 0.022) * 38 + shakeX;
      const cy = H * 0.42 + Math.cos(time * 0.026) * 16 + shakeY;

      // Full upside-down somersaults + continuous 3D axial turning
      const flipAngle = time * 0.017 + Math.sin(time * 0.024) * 0.85;
      const turnPhase = time * 0.029;
      const turnCos = Math.cos(turnPhase); // +1 = front, -1 = back
      const turnSin = Math.sin(turnPhase); // horizontal 3D turn offset
      const isBackFacing = turnCos < 0;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(flipAngle);

      // 1. Gilded Renaissance halo behind head (foreshortens with 3D turn)
      ctx.save();
      ctx.translate(turnSin * 7, -46);
      ctx.strokeStyle = '#ffd166';
      ctx.shadowColor = '#ffba08';
      ctx.shadowBlur = 18;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.ellipse(0, 0, 26 * (0.7 + 0.3 * Math.abs(turnCos)), 22, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(0, 0, 20 * (0.7 + 0.3 * Math.abs(turnCos)), 17, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // 2. Massive billowing wings with multi-joint flex & rippling feather tips
      const drawWing = (side: -1 | 1) => {
        const phase = time * 0.12 + (side === 1 ? 0 : 1.3);
        const shoulderFlap = Math.sin(phase) * 0.42;
        const elbowBillow = Math.sin(phase - 0.9) * 26;
        const tipWhip = Math.sin(phase - 1.8) * 34;
        const wingSpread = (0.82 + 0.28 * Math.abs(turnSin)) * side;

        ctx.save();
        ctx.translate(side * (9 + Math.abs(turnCos) * 4), -14);
        ctx.rotate(side * (-0.52 + shoulderFlap));
        ctx.scale(wingSpread, 1);

        const wingGrad = ctx.createLinearGradient(0, -50, 138, 30);
        wingGrad.addColorStop(0, '#fffaf2');
        wingGrad.addColorStop(0.5, '#f2d9c6');
        wingGrad.addColorStop(1, '#c97b78');

        ctx.fillStyle = wingGrad;
        ctx.strokeStyle = '#241122';
        ctx.lineWidth = 2.1;
        ctx.lineJoin = 'round';

        // Outer billowing primary wing silhouette
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(
          34, -64 + elbowBillow * 0.5,
          94, -76 + elbowBillow,
          140, -38 + tipWhip
        );
        // Individual scalloped primary feather tips rippling in the updraft
        ctx.quadraticCurveTo(118, -14 + tipWhip * 0.85, 128, -4 + tipWhip * 0.72);
        ctx.quadraticCurveTo(100, 4 + elbowBillow * 0.6, 110, 16 + elbowBillow * 0.5);
        ctx.quadraticCurveTo(78, 18 + elbowBillow * 0.4, 86, 29 + elbowBillow * 0.35);
        ctx.quadraticCurveTo(48, 25 + elbowBillow * 0.2, 18, 20);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Secondary covert feather tier (billowing independently)
        ctx.fillStyle = 'rgba(255, 246, 232, 0.82)';
        ctx.beginPath();
        ctx.moveTo(4, 2);
        ctx.bezierCurveTo(28, -36 + elbowBillow * 0.35, 72, -38 + elbowBillow * 0.6, 98, -10 + tipWhip * 0.45);
        ctx.quadraticCurveTo(68, 10 + elbowBillow * 0.3, 14, 15);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Layered primary feather quill strokes
        ctx.strokeStyle = 'rgba(58, 24, 42, 0.5)';
        ctx.lineWidth = 1.3;
        for (let f = 1; f <= 5; f++) {
          const flutter = Math.sin(phase - f * 0.45) * 6;
          ctx.beginPath();
          ctx.moveTo(14 + f * 15, -20 + f * 4);
          ctx.quadraticCurveTo(
            28 + f * 17, -10 + f * 5 + flutter * 0.5,
            40 + f * 18, -4 + f * 7 + flutter
          );
          ctx.stroke();
        }
        ctx.restore();
      };
      drawWing(turnSin >= 0 ? -1 : 1);

      // 3. Billowing crimson & gold-trimmed Renaissance silk ribbons
      ctx.save();
      for (const rSign of [-1, 1]) {
        const wave1 = Math.sin(time * 0.16 + rSign) * 22;
        const wave2 = Math.cos(time * 0.14 - rSign) * 28;
        ctx.strokeStyle = rSign === 1 ? '#b5172e' : '#8a1228';
        ctx.lineWidth = 7;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(rSign * 11, 10);
        ctx.bezierCurveTo(
          rSign * 36 + wave1, -28,
          rSign * 24 + wave2, -76,
          rSign * 44 - wave1 * 0.8, -124
        );
        ctx.stroke();
        ctx.strokeStyle = '#ffd166';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
      ctx.restore();

      // 4. Lifelike contoured legs (thigh, calf, ankle, sandal straps)
      const drawLeg = (side: -1 | 1) => {
        const kick = Math.sin(time * 0.14 + side * 1.5) * 0.48;
        const kneeBend = 0.22 + Math.cos(time * 0.14 + side) * 0.44;
        ctx.save();
        ctx.translate(side * (7 * Math.abs(turnCos) + 2), 23);
        ctx.rotate(side * 0.2 + kick);
        ctx.strokeStyle = '#241122';
        ctx.fillStyle = '#f5d2be';
        ctx.lineWidth = 2;

        // Tapered thigh
        ctx.beginPath();
        ctx.moveTo(-5.5, 0);
        ctx.quadraticCurveTo(-6, 14, -4, 26);
        ctx.lineTo(4, 26);
        ctx.quadraticCurveTo(6, 14, 5.5, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Calf & foot
        ctx.translate(0, 24);
        ctx.rotate(kneeBend);
        ctx.beginPath();
        ctx.moveTo(-4, 0);
        ctx.quadraticCurveTo(-4.8, 11, -2.6, 23);
        ctx.lineTo(2.6, 23);
        ctx.quadraticCurveTo(4.8, 11, 4, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Foot + golden sandal strap
        ctx.beginPath();
        ctx.ellipse(side * 1.5, 25, 4.5, 2.8, side * 0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = '#e9b44c';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(-2.5, 20);
        ctx.lineTo(2.5, 22);
        ctx.stroke();
        ctx.restore();
      };
      drawLeg(-1);
      drawLeg(1);

      // 5. Classical draped tunic torso (foreshortens & twists realistically)
      const torsoW = 16 * (0.58 + 0.42 * Math.abs(turnCos));
      const robeGrad = ctx.createLinearGradient(-torsoW, -20, torsoW, 32);
      robeGrad.addColorStop(0, '#fff7ea');
      robeGrad.addColorStop(0.55, '#e8cbb8');
      robeGrad.addColorStop(1, '#9e5058');

      ctx.fillStyle = robeGrad;
      ctx.strokeStyle = '#241122';
      ctx.lineWidth = 2.3;
      ctx.beginPath();
      ctx.moveTo(-torsoW, -20);
      ctx.lineTo(torsoW, -20);
      ctx.quadraticCurveTo(torsoW * 1.5, 10, torsoW * 1.35, 32);
      ctx.quadraticCurveTo(
        turnSin * 6,
        22 + Math.sin(time * 0.18) * 6,
        -torsoW * 1.35,
        32
      );
      ctx.quadraticCurveTo(-torsoW * 1.5, 10, -torsoW, -20);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Draped cloth fold lines
      ctx.strokeStyle = 'rgba(72, 32, 42, 0.35)';
      ctx.lineWidth = 1.3;
      for (const f of [-0.45, 0, 0.45]) {
        ctx.beginPath();
        ctx.moveTo(torsoW * f, -14);
        ctx.quadraticCurveTo(torsoW * f * 1.2 + turnSin * 2, 8, torsoW * f * 1.35, 28);
        ctx.stroke();
      }

      // Golden sash across chest
      ctx.strokeStyle = '#f4b942';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(-torsoW * 0.85, -18);
      ctx.lineTo(torsoW * 0.9, 14);
      ctx.stroke();

      // 6. Lifelike contoured arms & splayed fingers reaching against the wind
      const drawArm = (side: -1 | 1) => {
        const flail1 = Math.sin(time * 0.16 + side * 1.7) * 0.58;
        const flail2 = Math.cos(time * 0.18 + side) * 0.52;
        ctx.save();
        ctx.translate(side * torsoW, -16);
        ctx.rotate(side * (-2.05 + flail1));
        ctx.fillStyle = '#f5d2be';
        ctx.strokeStyle = '#241122';
        ctx.lineWidth = 2;

        // Contoured upper arm
        ctx.beginPath();
        ctx.moveTo(-4, 0);
        ctx.quadraticCurveTo(-4.5, 11, -3.2, 21);
        ctx.lineTo(3.2, 21);
        ctx.quadraticCurveTo(4.5, 11, 4, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Forearm
        ctx.translate(0, 20);
        ctx.rotate(flail2);
        ctx.beginPath();
        ctx.moveTo(-3.2, 0);
        ctx.quadraticCurveTo(-3.5, 10, -2.2, 19);
        ctx.lineTo(2.2, 19);
        ctx.quadraticCurveTo(3.5, 10, 3.2, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Expressive open hand with splayed fingers
        ctx.translate(0, 19);
        ctx.beginPath();
        ctx.arc(0, 2, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.lineWidth = 1.4;
        for (const fa of [-0.5, -0.15, 0.2, 0.55]) {
          ctx.beginPath();
          ctx.moveTo(Math.sin(fa) * 2, 3);
          ctx.lineTo(Math.sin(fa) * 6, 8);
          ctx.stroke();
        }
        ctx.restore();
      };
      drawArm(-1);
      drawArm(1);

      // 7. Lifelike neck, head, facial expression & wind-whipped golden hair
      ctx.save();
      ctx.fillStyle = '#f2cbb4';
      ctx.strokeStyle = '#241122';
      ctx.lineWidth = 1.8;
      ctx.fillRect(-3.5, -26, 7, 8);
      ctx.strokeRect(-3.5, -26, 7, 8);

      ctx.translate(turnSin * 3.5, -34);
      ctx.rotate(Math.sin(time * 0.08) * 0.14);

      // Flowing golden curls streaming away in the wind
      ctx.fillStyle = '#e9b44c';
      ctx.strokeStyle = '#241122';
      ctx.lineWidth = 1.9;
      for (let c = -2; c <= 2; c++) {
        ctx.beginPath();
        ctx.moveTo(c * 4, -4);
        ctx.quadraticCurveTo(
          c * 9 + Math.sin(time * 0.18 + c) * 7,
          -22,
          c * 7 + Math.cos(time * 0.15 + c) * 9,
          -36 - Math.abs(c) * 2
        );
        ctx.quadraticCurveTo(c * 3, -16, c * 4 + 3, -4);
        ctx.fill();
        ctx.stroke();
      }

      // Head silhouette
      ctx.fillStyle = isBackFacing ? '#e9b44c' : '#f7d9c4';
      ctx.beginPath();
      ctx.ellipse(0, 0, 10, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      if (!isBackFacing) {
        // Expressive anime/Renaissance eyes, brows, nose & parted lips
        const faceOffsetX = turnSin * 3.2;
        ctx.strokeStyle = '#241122';
        ctx.lineWidth = 1.3;

        // Eyebrows (furrowed in awe/freefall)
        ctx.beginPath();
        ctx.moveTo(faceOffsetX - 6, -4.5);
        ctx.lineTo(faceOffsetX - 2, -3.5);
        ctx.moveTo(faceOffsetX + 2, -3.5);
        ctx.lineTo(faceOffsetX + 6, -4.5);
        ctx.stroke();

        // Luminous eyes
        for (const ex of [faceOffsetX - 3.8, faceOffsetX + 3.8]) {
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.ellipse(ex, -1.2, 2.1, 1.8, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#c97a2b';
          ctx.beginPath();
          ctx.arc(ex, -1.2, 1.2, 0, Math.PI * 2);
          ctx.fill();
        }

        // Delicate nose & parted lips
        ctx.beginPath();
        ctx.moveTo(faceOffsetX, 0.5);
        ctx.lineTo(faceOffsetX + 0.6, 2.8);
        ctx.stroke();

        ctx.fillStyle = '#b84a56';
        ctx.beginPath();
        ctx.ellipse(faceOffsetX, 5.6, 1.6, 1.1, 0, 0, Math.PI * 2);
        ctx.fill();

        // Golden rim light on cheek
        ctx.strokeStyle = 'rgba(255, 240, 190, 0.8)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(0, 0, 8.6, 0.3, 1.8);
        ctx.stroke();
      }

      ctx.restore();

      // Front wing drawn over shoulder based on turn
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

      // Green fields always far below
      drawGreenFieldsFarBelow();

      // Midground clouds
      for (const c of clouds) {
        if (c.layer === 1) drawCloud(c);
      }

      // JJK / Demon Slayer high-speed wind streaks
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

      // Central twisting & flailing angel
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

      // Subtle classical oil-painting chiaroscuro vignette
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
