import { AfterViewInit, Component, ElementRef, OnDestroy, ViewChild } from '@angular/core';

type VehicleKind = 'lamborghini' | 'ferrari' | 'rolls_royce' | 'semi' | 'motorcycle';

interface TrafficJam {
  carriage: 0 | 1; // 0 = westbound (lanes 0..3), 1 = eastbound (lanes 4..7)
  x: number;
  radius: number;
  timer: number;
  maxTimer: number;
}

interface CarPaint {
  base: string;
  highlight: string;
  shadow: string;
  stripe: string;
  boost: string;
}

interface Vehicle {
  lane: number; // 0..3 (westbound, moving left), 4..7 (eastbound, moving right)
  targetLane: number;
  x: number;
  y: number;
  speed: number;
  baseSpeed: number;
  w: number;
  l: number;
  kind: VehicleKind;
  paint: CarPaint;
  braking: boolean;
  blinker: -1 | 0 | 1;
  laneCooldown: number;
  hasBoost: boolean;
  hasStripe: boolean;
  honkTimer: number;
  honkCooldown: number;
  speechText: string;
}

const PAINTS: CarPaint[] = [
  { base: '#d4001c', highlight: '#ff4d5a', shadow: '#7f0011', stripe: '#facc15', boost: '#fb923c' }, // Ferrari Rosso Corsa
  { base: '#eab308', highlight: '#fef08a', shadow: '#854d0e', stripe: '#18181b', boost: '#facc15' }, // Giallo Modena / Lambo Yellow
  { base: '#f97316', highlight: '#fdba74', shadow: '#9a3412', stripe: '#0f172a', boost: '#fb923c' }, // Arancio Borealis
  { base: '#22c55e', highlight: '#86efac', shadow: '#14532d', stripe: '#0f172a', boost: '#4ade80' }, // Verde Mantis Lambo
  { base: '#1e293b', highlight: '#cbd5e1', shadow: '#090d16', stripe: '#e2e8f0', boost: '#38bdf8' }, // Rolls-Royce Obsidian & Silver
  { base: '#1e3a8a', highlight: '#93c5fd', shadow: '#0f172a', stripe: '#f8fafc', boost: '#38bdf8' }, // Royal Blue Coachwork
  { base: '#064e3b', highlight: '#6ee7b7', shadow: '#022c22', stripe: '#fde68a', boost: '#2dd4bf' }, // British Racing Emerald
  { base: '#f8fafc', highlight: '#ffffff', shadow: '#94a3b8', stripe: '#d4001c', boost: '#38bdf8' }  // Bianco Fuji Pearl
];

@Component({
  selector: 'app-highway',
  standalone: true,
  templateUrl: './highway.component.html',
  styleUrl: './highway.component.scss'
})
export class HighwayComponent implements AfterViewInit, OnDestroy {
  @ViewChild('highwayCanvas') canvasRef?: ElementRef<HTMLCanvasElement>;
  private animId = 0;
  private resizeHandler?: () => void;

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

    // Offscreen asphalt grain tile for road texture
    const grainCanvas = document.createElement('canvas');
    grainCanvas.width = 128;
    grainCanvas.height = 128;
    const gCtx = grainCanvas.getContext('2d')!;
    const imgData = gCtx.createImageData(128, 128);
    for (let i = 0; i < imgData.data.length; i += 4) {
      const n = 30 + Math.floor(Math.random() * 18);
      imgData.data[i] = n;
      imgData.data[i + 1] = n + 2;
      imgData.data[i + 2] = n + 7;
      imgData.data[i + 3] = 255;
    }
    gCtx.putImageData(imgData, 0, 0);
    const asphaltPattern = ctx.createPattern(grainCanvas, 'repeat');

    const getRoadGeometry = () => {
      const roadH = H;
      const medianH = Math.max(18, roadH * 0.042);
      const shoulderH = Math.max(14, roadH * 0.032);
      const carriageH = (roadH - medianH - shoulderH * 2) * 0.5;
      const laneH = carriageH / 4;
      const topCarriageStart = shoulderH;
      const bottomCarriageStart = H * 0.5 + medianH * 0.5;

      const laneCenter = (lane: number) => {
        if (lane < 4) {
          return topCarriageStart + laneH * (lane + 0.5);
        }
        return bottomCarriageStart + laneH * (lane - 4 + 0.5);
      };

      return {
        roadH,
        medianH,
        shoulderH,
        carriageH,
        laneH,
        topCarriageStart,
        bottomCarriageStart,
        laneCenter
      };
    };

    const spawnVehicle = (lane: number, xPos: number): Vehicle => {
      const geo = getRoadGeometry();
      const roll = Math.random();
      const kind: VehicleKind =
        roll < 0.28
          ? 'lamborghini'
          : roll < 0.56
            ? 'ferrari'
            : roll < 0.78
              ? 'rolls_royce'
              : roll < 0.90
                ? 'motorcycle'
                : 'semi';

      const wScale = Math.min(1.18, Math.max(0.7, geo.laneH / 52));
      const w =
        (kind === 'semi'
          ? 34
          : kind === 'rolls_royce'
            ? 29
            : kind === 'motorcycle'
              ? 13
              : 27) * wScale;
      const l =
        (kind === 'semi'
          ? 122
          : kind === 'rolls_royce'
            ? 66
            : kind === 'lamborghini'
              ? 56
              : kind === 'motorcycle'
                ? 36
                : 55) * wScale;

      // Half-speed highway cruising (inner lanes 3 & 4 remain passing lanes)
      const fastLaneBonus = lane === 3 || lane === 4 ? 0.85 : lane === 2 || lane === 5 ? 0.45 : 0;
      const baseSpeed =
        (kind === 'semi'
          ? 1.65
          : kind === 'motorcycle'
            ? 3.1
            : kind === 'lamborghini' || kind === 'ferrari'
              ? 2.95
              : 2.25) +
        fastLaneBonus +
        Math.random() * 0.5;

      return {
        lane,
        targetLane: lane,
        x: xPos,
        y: geo.laneCenter(lane),
        speed: baseSpeed,
        baseSpeed,
        w,
        l,
        kind,
        paint: PAINTS[Math.floor(Math.random() * PAINTS.length)],
        braking: false,
        blinker: 0,
        laneCooldown: 55 + Math.floor(Math.random() * 130),
        hasBoost: kind === 'lamborghini' || kind === 'ferrari' || (kind === 'motorcycle' && Math.random() < 0.6),
        hasStripe: kind === 'lamborghini' || kind === 'ferrari',
        honkTimer: 0,
        honkCooldown: Math.floor(Math.random() * 160),
        speechText: 'HONK!'
      };
    };

    const HONK_PHRASES = ['HONK!', 'BEEP!', 'BEEP BEEP!', 'MOVE!', 'HEY!'];

    const vehicles: Vehicle[] = [];
    for (let lane = 0; lane < 8; lane++) {
      const count = 6;
      const slotW = Math.max(150, (W + 160) / count);
      for (let i = 0; i < count; i++) {
        const xPos = -60 + slotW * i;
        vehicles.push(spawnVehicle(lane, xPos));
      }
    }

    // Periodic traffic jam bottlenecks that slow down sections of the road
    const jams: TrafficJam[] = [
      { carriage: 0, x: W * 0.36, radius: 135, timer: 420, maxTimer: 520 },
      { carriage: 1, x: W * 0.64, radius: 145, timer: 320, maxTimer: 540 }
    ];

    this.resizeHandler = () => {
      updateSize();
      const geo = getRoadGeometry();
      for (const v of vehicles) {
        v.y = geo.laneCenter(v.lane);
      }
    };
    window.addEventListener('resize', this.resizeHandler);

    let tick = 0;

    const drawWheels = (hw: number, hl: number, tireW: number, tireL: number, yOffsets: number[]) => {
      ctx.fillStyle = '#09090b';
      for (const wy of yOffsets) {
        // Left & right protruding Hot Wheels / Rocket League tires
        ctx.beginPath();
        ctx.roundRect(-hw - tireW * 0.45, wy - tireL * 0.5, tireW, tireL, 2);
        ctx.roundRect(hw - tireW * 0.55, wy - tireL * 0.5, tireW, tireL, 2);
        ctx.fill();

        // Subtle metallic rim edge
        ctx.fillStyle = 'rgba(203, 213, 225, 0.45)';
        ctx.fillRect(-hw - tireW * 0.42, wy - tireL * 0.25, 1.2, tireL * 0.5);
        ctx.fillRect(hw + tireW * 0.42 - 1.2, wy - tireL * 0.25, 1.2, tireL * 0.5);
        ctx.fillStyle = '#09090b';
      }
    };

    const drawMotorcycle = (v: Vehicle) => {
      const hw = v.w * 0.5;
      const hl = v.l * 0.5;

      // Drop shadow
      ctx.fillStyle = 'rgba(6, 8, 12, 0.55)';
      ctx.beginPath();
      ctx.ellipse(3, 3, hw + 2, hl + 2, 0, 0, Math.PI * 2);
      ctx.fill();

      // Single crisp LED headlight cone (+Y forward)
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const beamGrad = ctx.createLinearGradient(0, hl, 0, hl + 74);
      beamGrad.addColorStop(0, 'rgba(235, 248, 255, 0.42)');
      beamGrad.addColorStop(0.5, 'rgba(186, 230, 253, 0.14)');
      beamGrad.addColorStop(1, 'rgba(186, 230, 253, 0)');
      ctx.fillStyle = beamGrad;
      ctx.beginPath();
      ctx.moveTo(-2.5, hl - 1);
      ctx.lineTo(2.5, hl - 1);
      ctx.lineTo(15, hl + 74);
      ctx.lineTo(-15, hl + 74);
      ctx.closePath();
      ctx.fill();

      // Rocket-style exhaust flame when boosting
      if (v.hasBoost && !v.braking) {
        const flicker = 8 + Math.sin(tick * 0.8 + v.x) * 4;
        const boostGrad = ctx.createLinearGradient(0, -hl, 0, -hl - flicker);
        boostGrad.addColorStop(0, '#ffffff');
        boostGrad.addColorStop(0.45, v.paint.boost);
        boostGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = boostGrad;
        ctx.beginPath();
        ctx.moveTo(-2.5, -hl);
        ctx.lineTo(2.5, -hl);
        ctx.lineTo(0, -hl - flicker);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // Exposed front & rear fat sport tires
      ctx.fillStyle = '#09090b';
      ctx.beginPath();
      ctx.roundRect(-2.6, hl - 7, 5.2, 9, 2);
      ctx.roundRect(-3.2, -hl - 1, 6.4, 10, 2);
      ctx.fill();

      // Handlebars
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-hw * 1.15, hl * 0.36);
      ctx.lineTo(hw * 1.15, hl * 0.36);
      ctx.stroke();

      // Sculpted bike fairing & fuel tank
      const bodyGrad = ctx.createLinearGradient(-hw, -hl, hw, hl);
      bodyGrad.addColorStop(0, v.paint.shadow);
      bodyGrad.addColorStop(0.4, v.paint.base);
      bodyGrad.addColorStop(0.7, v.paint.highlight);
      bodyGrad.addColorStop(1, v.paint.base);
      ctx.fillStyle = bodyGrad;
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, hl * 0.72);
      ctx.quadraticCurveTo(hw * 0.95, hl * 0.35, hw * 0.78, -hl * 0.25);
      ctx.lineTo(hw * 0.45, -hl * 0.78);
      ctx.lineTo(-hw * 0.45, -hl * 0.78);
      ctx.lineTo(-hw * 0.78, -hl * 0.25);
      ctx.quadraticCurveTo(-hw * 0.95, hl * 0.35, 0, hl * 0.72);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Rider torso + helmet
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.ellipse(0, -hl * 0.08, hw * 0.72, hl * 0.24, 0, 0, Math.PI * 2);
      ctx.fill();

      // Glossy helmet with visor glint
      ctx.fillStyle = v.paint.stripe;
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(0, hl * 0.06, hw * 0.56, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(0, hl * 0.14, hw * 0.42, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.fill();

      // Headlight & taillight
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(-2, hl - 2.5, 4, 2);
      ctx.fillStyle = v.braking ? '#ff2a3c' : '#e11d48';
      ctx.fillRect(-2.5, -hl + 0.5, 5, 2);
    };

    const drawVehicle = (v: Vehicle, dir: 1 | -1) => {
      ctx.save();
      ctx.translate(v.x, v.y);
      // Local +Y is forward; rotate -90deg for eastbound (+X), +90deg for westbound (-X)
      ctx.rotate(dir === 1 ? -Math.PI / 2 : Math.PI / 2);

      if (v.kind === 'motorcycle') {
        drawMotorcycle(v);
        ctx.restore();
        return;
      }

      const hw = v.w * 0.5;
      const hl = v.l * 0.5;

      // 1. Directional drop shadow (cast toward bottom-right in screen space)
      ctx.fillStyle = 'rgba(6, 8, 12, 0.56)';
      ctx.beginPath();
      ctx.roundRect(-hw + 4, -hl + 5, v.w + 3, v.l + 3, 7);
      ctx.fill();

      // 2. Volumetric LED Headlight cones & Rocket League boost flames
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      for (const lx of [-hw * 0.62, hw * 0.62]) {
        const beamGrad = ctx.createLinearGradient(lx, hl, lx, hl + 84);
        beamGrad.addColorStop(0, 'rgba(235, 248, 255, 0.34)');
        beamGrad.addColorStop(0.5, 'rgba(215, 238, 255, 0.1)');
        beamGrad.addColorStop(1, 'rgba(215, 238, 255, 0)');
        ctx.fillStyle = beamGrad;
        ctx.beginPath();
        ctx.moveTo(lx - 3, hl - 2);
        ctx.lineTo(lx + 3, hl - 2);
        ctx.lineTo(lx + 19, hl + 84);
        ctx.lineTo(lx - 19, hl + 84);
        ctx.closePath();
        ctx.fill();
      }

      // Twin Rocket League boost flames on supercars when cruising fast
      if (v.hasBoost && !v.braking) {
        const flameLen = 12 + Math.sin(tick * 0.75 + v.x * 0.1) * 5;
        for (const px of [-hw * 0.36, hw * 0.36]) {
          const boostGrad = ctx.createLinearGradient(px, -hl, px, -hl - flameLen);
          boostGrad.addColorStop(0, '#ffffff');
          boostGrad.addColorStop(0.4, v.paint.boost);
          boostGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
          ctx.fillStyle = boostGrad;
          ctx.beginPath();
          ctx.moveTo(px - 3.2, -hl);
          ctx.lineTo(px + 3.2, -hl);
          ctx.lineTo(px, -hl - flameLen);
          ctx.closePath();
          ctx.fill();
        }
      }

      // Crimson LED Taillight bloom
      const tailAlpha = v.braking ? 0.62 : 0.28;
      const tailGrad = ctx.createRadialGradient(0, -hl - 4, 2, 0, -hl - 4, v.w * 0.95);
      tailGrad.addColorStop(0, `rgba(255, 36, 54, ${tailAlpha})`);
      tailGrad.addColorStop(1, 'rgba(255, 36, 54, 0)');
      ctx.fillStyle = tailGrad;
      ctx.beginPath();
      ctx.arc(0, -hl - 4, v.w * 0.95, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // 3. Exposed chunky tires
      if (v.kind === 'semi') {
        drawWheels(hw, hl, 4.5, 10, [-hl * 0.76, -hl * 0.56, hl * 0.45, hl * 0.82]);
      } else {
        drawWheels(hw, hl, 4.2, 9.5, [-hl * 0.62, hl * 0.64]);
      }

      // 4. Metallic clear-coat body gradient
      const bodyGrad = ctx.createLinearGradient(-hw, -hl, hw, hl);
      bodyGrad.addColorStop(0, v.paint.shadow);
      bodyGrad.addColorStop(0.32, v.paint.base);
      bodyGrad.addColorStop(0.62, v.paint.highlight);
      bodyGrad.addColorStop(1, v.paint.base);

      if (v.kind === 'semi') {
        // Hot Wheels rig trailer with metallic sheen & racing stripe
        const trailerGrad = ctx.createLinearGradient(-hw, 0, hw, 0);
        trailerGrad.addColorStop(0, '#94a3b8');
        trailerGrad.addColorStop(0.35, '#f1f5f9');
        trailerGrad.addColorStop(0.65, '#ffffff');
        trailerGrad.addColorStop(1, '#cbd5e1');
        ctx.fillStyle = trailerGrad;
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.roundRect(-hw, -hl, v.w, v.l * 0.72, 4);
        ctx.fill();
        ctx.stroke();

        // Bold livery racing stripe down trailer center
        ctx.fillStyle = v.paint.base;
        ctx.fillRect(-hw * 0.22, -hl + 2, v.w * 0.22, v.l * 0.70 - 2);

        // Trailer roof ribs
        ctx.strokeStyle = 'rgba(71, 85, 105, 0.35)';
        ctx.lineWidth = 0.9;
        for (let ry = -hl + 8; ry < -hl + v.l * 0.70; ry += 10) {
          ctx.beginPath();
          ctx.moveTo(-hw + 2, ry);
          ctx.lineTo(hw - 2, ry);
          ctx.stroke();
        }

        // Chrome exhaust stacks behind cab
        ctx.fillStyle = '#e2e8f0';
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 0.8;
        ctx.fillRect(-hw * 0.85, -hl + v.l * 0.72, 3.2, 5);
        ctx.fillRect(hw * 0.85 - 3.2, -hl + v.l * 0.72, 3.2, 5);

        // Muscular aero cab
        ctx.fillStyle = bodyGrad;
        ctx.strokeStyle = '#09090b';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.roundRect(-hw * 0.94, -hl + v.l * 0.74, v.w * 0.94, v.l * 0.26, 5);
        ctx.fill();
        ctx.stroke();

        // Chrome grille + windshield
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(-hw * 0.55, hl - 2.5, v.w * 0.55, 2.5);
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.roundRect(-hw * 0.76, hl - v.l * 0.12, v.w * 0.76, v.l * 0.065, 2);
        ctx.fill();
      } else if (v.kind === 'rolls_royce') {
        // Rolls-Royce luxury coachwork: stately proportions, two-tone hood, Pantheon grille & Spirit of Ecstasy
        ctx.fillStyle = '#09090b';
        ctx.beginPath();
        ctx.roundRect(-hw * 0.9, -hl - 1, v.w * 0.9, 3, 1.5);
        ctx.fill();

        // Side mirrors
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(-hw - 2.2, hl * 0.16, 2.8, 4.2);
        ctx.fillRect(hw - 0.6, hl * 0.16, 2.8, 4.2);

        // Stately body shell
        ctx.fillStyle = bodyGrad;
        ctx.strokeStyle = '#09090b';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.roundRect(-hw, -hl, v.w, v.l, 5);
        ctx.fill();
        ctx.stroke();

        // Signature silver/brushed-metal two-tone hood & roof accent
        ctx.fillStyle = '#e2e8f0';
        ctx.beginPath();
        ctx.roundRect(-hw * 0.78, hl * 0.18, v.w * 0.78, hl * 0.78, 3);
        ctx.fill();

        // Iconic chrome Pantheon vertical grille + Spirit of Ecstasy ornament
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(-hw * 0.44, hl - 3.2, v.w * 0.44, 3.2);
        ctx.fillStyle = '#64748b';
        for (let gx = -hw * 0.36; gx <= hw * 0.36; gx += 2.2) {
          ctx.fillRect(gx, hl - 3, 1, 2.8);
        }
        ctx.fillStyle = '#fde047';
        ctx.fillRect(-1, hl - 4.2, 2, 2);

        // Panoramic tinted glass cabin & stately roof
        const glassGrad = ctx.createLinearGradient(-hw, -hl * 0.4, hw, hl * 0.4);
        glassGrad.addColorStop(0, '#090d16');
        glassGrad.addColorStop(0.5, '#334155');
        glassGrad.addColorStop(1, '#0f172a');
        ctx.fillStyle = glassGrad;
        ctx.beginPath();
        ctx.roundRect(-hw * 0.78, -hl * 0.62, v.w * 0.78, v.l * 0.48, 3);
        ctx.fill();

        ctx.fillStyle = v.paint.base;
        ctx.beginPath();
        ctx.roundRect(-hw * 0.66, -hl * 0.46, v.w * 0.66, v.l * 0.28, 2);
        ctx.fill();
      } else if (v.kind === 'lamborghini') {
        // Lamborghini angular wedge supercar: hexagonal nose, side intakes, V12 louvers & carbon wing
        ctx.fillStyle = '#09090b';
        ctx.beginPath();
        ctx.roundRect(-hw * 0.94, hl - 2.5, v.w * 0.94, 4, 1);
        ctx.roundRect(-hw * 0.92, -hl - 1.5, v.w * 0.92, 3.5, 1);
        ctx.fill();

        // Sharp angular wedge chassis
        ctx.fillStyle = bodyGrad;
        ctx.strokeStyle = '#09090b';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(-hw * 0.72, hl);
        ctx.lineTo(hw * 0.72, hl);
        ctx.lineTo(hw, hl * 0.42);
        ctx.lineTo(hw, -hl * 0.78);
        ctx.lineTo(hw * 0.86, -hl);
        ctx.lineTo(-hw * 0.86, -hl);
        ctx.lineTo(-hw, -hl * 0.78);
        ctx.lineTo(-hw, hl * 0.42);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Side intake scoops & center livery stripe
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(-hw + 1, -hl * 0.25, 3, hl * 0.38);
        ctx.fillRect(hw - 4, -hl * 0.25, 3, hl * 0.38);
        ctx.fillStyle = v.paint.stripe;
        ctx.fillRect(-1.5, -hl + 2, 3, v.l - 4);

        // Angular stealth glass canopy + V12 rear engine louvers
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.moveTo(-hw * 0.56, hl * 0.28);
        ctx.lineTo(hw * 0.56, hl * 0.28);
        ctx.lineTo(hw * 0.72, -hl * 0.22);
        ctx.lineTo(hw * 0.52, -hl * 0.56);
        ctx.lineTo(-hw * 0.52, -hl * 0.56);
        ctx.lineTo(-hw * 0.72, -hl * 0.22);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 1.2;
        for (let ly = -hl * 0.64; ly >= -hl * 0.84; ly -= 3.5) {
          ctx.beginPath();
          ctx.moveTo(-hw * 0.42, ly);
          ctx.lineTo(hw * 0.42, ly);
          ctx.stroke();
        }

        // Wide carbon GT wing
        ctx.fillStyle = '#09090b';
        ctx.fillRect(-hw * 1.04, -hl - 1, v.w * 1.04, 4);
      } else {
        // Ferrari: sculpted aerodynamic curves, side Scuderia intakes, glass engine bay & gold crest
        ctx.fillStyle = '#09090b';
        ctx.beginPath();
        ctx.roundRect(-hw * 0.9, hl - 2.5, v.w * 0.9, 3.8, 2);
        ctx.roundRect(-hw * 0.86, -hl - 1.5, v.w * 0.86, 3.2, 2);
        ctx.fill();

        ctx.fillStyle = v.paint.shadow;
        ctx.fillRect(-hw - 2.4, hl * 0.16, 2.8, 4.2);
        ctx.fillRect(hw - 0.4, hl * 0.16, 2.8, 4.2);

        ctx.fillStyle = bodyGrad;
        ctx.strokeStyle = '#09090b';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.roundRect(-hw, -hl, v.w, v.l, 9);
        ctx.fill();
        ctx.stroke();

        // Twin racing stripe & gold Ferrari nose crest
        ctx.fillStyle = v.paint.stripe;
        ctx.fillRect(-2.6, -hl + 2, 1.8, v.l - 4);
        ctx.fillRect(0.8, -hl + 2, 1.8, v.l - 4);
        ctx.fillStyle = '#facc15';
        ctx.fillRect(-1.2, hl - 5.5, 2.4, 2.6);

        // Tear-drop panoramic cockpit + visible red-head V8 engine bay under rear glass
        const glassGrad = ctx.createLinearGradient(-hw, -hl * 0.4, hw, hl * 0.4);
        glassGrad.addColorStop(0, '#090d16');
        glassGrad.addColorStop(0.5, '#3b82f6');
        glassGrad.addColorStop(1, '#0f172a');
        ctx.fillStyle = glassGrad;
        ctx.beginPath();
        ctx.roundRect(-hw * 0.72, -hl * 0.56, v.w * 0.72, v.l * 0.48, 6);
        ctx.fill();

        ctx.fillStyle = '#dc2626';
        ctx.fillRect(-hw * 0.3, -hl * 0.74, hw * 0.22, hl * 0.16);
        ctx.fillRect(hw * 0.08, -hl * 0.74, hw * 0.22, hl * 0.16);
      }

      // 5. Crisp LED Headlights & Taillights
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(-hw * 0.78, hl - 2.8, hw * 0.44, 2.2);
      ctx.fillRect(hw * 0.34, hl - 2.8, hw * 0.44, 2.2);

      ctx.fillStyle = v.braking ? '#ff2a3c' : '#e11d48';
      if (v.kind === 'ferrari') {
        // Signature twin round Ferrari taillights
        ctx.beginPath();
        ctx.arc(-hw * 0.58, -hl + 2, 2.2, 0, Math.PI * 2);
        ctx.arc(hw * 0.58, -hl + 2, 2.2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillRect(-hw * 0.82, -hl + 0.6, hw * 0.45, 2.4);
        ctx.fillRect(hw * 0.37, -hl + 0.6, hw * 0.45, 2.4);
      }

      // Amber turn signal blink when changing lanes
      if (v.blinker !== 0 && Math.floor(tick / 10) % 2 === 0) {
        ctx.fillStyle = '#ffbe0b';
        const bx = v.blinker < 0 ? -hw : hw - 3;
        ctx.fillRect(bx, -hl + 1, 3, 3.8);
        ctx.fillRect(bx, hl - 4.8, 3, 3.8);
      }

      ctx.restore();
    };

    const loop = () => {
      if (document.hidden) {
        this.animId = requestAnimationFrame(loop);
        return;
      }
      tick++;
      const geo = getRoadGeometry();

      // 1. Full-screen Asphalt Highway Base (no grass border)
      ctx.fillStyle = asphaltPattern || '#22252d';
      ctx.fillRect(0, 0, W, H);

      // Subtle golden-hour specular sheen across road height
      const roadSheen = ctx.createLinearGradient(0, 0, 0, H);
      roadSheen.addColorStop(0, 'rgba(12, 16, 24, 0.38)');
      roadSheen.addColorStop(0.5, 'rgba(255, 210, 140, 0.06)');
      roadSheen.addColorStop(1, 'rgba(12, 16, 24, 0.38)');
      ctx.fillStyle = roadSheen;
      ctx.fillRect(0, 0, W, H);

      // Horizontal tire-wear tracks in each lane
      for (let lane = 0; lane < 8; lane++) {
        const ly = geo.laneCenter(lane);
        ctx.fillStyle = 'rgba(10, 12, 16, 0.25)';
        ctx.fillRect(0, ly - 10, W, 5);
        ctx.fillRect(0, ly + 5, W, 5);
      }

      // 2. Horizontal Highway Lane Markings
      // Outer white shoulder lines
      ctx.fillStyle = 'rgba(241, 245, 249, 0.85)';
      ctx.fillRect(0, geo.topCarriageStart - 2.5, W, 2.5);
      ctx.fillRect(0, geo.bottomCarriageStart + geo.carriageH, W, 2.5);

      // Inner yellow median lines
      ctx.fillStyle = 'rgba(250, 204, 21, 0.9)';
      ctx.fillRect(0, geo.topCarriageStart + geo.carriageH, W, 2.5);
      ctx.fillRect(0, geo.bottomCarriageStart - 2.5, W, 2.5);

      // Dashed white lane dividers (left to right)
      ctx.fillStyle = 'rgba(241, 245, 249, 0.78)';
      const dashPeriod = 58;
      const dashLen = 24;
      for (let i = 1; i <= 3; i++) {
        const ly1 = geo.topCarriageStart + geo.laneH * i;
        const ly2 = geo.bottomCarriageStart + geo.laneH * i;
        for (let x = -dashPeriod; x < W + dashPeriod; x += dashPeriod) {
          ctx.fillRect(x, ly1 - 1, dashLen, 2);
          ctx.fillRect(x, ly2 - 1, dashLen, 2);
        }
      }

      // 3. Horizontal Concrete Jersey Median Barrier
      const medY = H * 0.5 - geo.medianH * 0.5;
      ctx.fillStyle = 'rgba(8, 10, 14, 0.45)';
      ctx.fillRect(0, medY + 4, W, geo.medianH);
      const medGrad = ctx.createLinearGradient(0, medY, 0, medY + geo.medianH);
      medGrad.addColorStop(0, '#64748b');
      medGrad.addColorStop(0.5, '#cbd5e1');
      medGrad.addColorStop(1, '#475569');
      ctx.fillStyle = medGrad;
      ctx.fillRect(0, medY, W, geo.medianH);

      // Reflective amber median studs
      for (let x = 24; x < W; x += 72) {
        ctx.fillStyle = '#fbbf24';
        ctx.fillRect(x, H * 0.5 - 1.5, 5, 3);
      }

      // Update periodic traffic jams
      for (const jam of jams) {
        jam.timer--;
        if (jam.timer <= 0) {
          jam.x = W * (0.2 + Math.random() * 0.6);
          jam.radius = 120 + Math.random() * 70;
          jam.maxTimer = 420 + Math.floor(Math.random() * 240);
          jam.timer = jam.maxTimer;
        }
      }

      // 4. Update & draw vehicles (left-to-right traffic simulation, zero overlap)
      for (const v of vehicles) {
        // Lanes 0..3 move left (-1), Lanes 4..7 move right (+1)
        const dir: 1 | -1 = v.lane < 4 ? -1 : 1;
        const carriage: 0 | 1 = v.lane < 4 ? 0 : 1;
        v.braking = false;
        if (v.laneCooldown > 0) v.laneCooldown--;
        if (v.honkTimer > 0) v.honkTimer--;
        if (v.honkCooldown > 0) v.honkCooldown--;

        // Check if vehicle is inside an active traffic jam bottleneck
        const inJam = jams.some((j) => j.carriage === carriage && Math.abs(v.x - j.x) < j.radius);

        // Nearest vehicle ahead in current or target lane
        let minGap = 9999;
        let aheadVeh: Vehicle | null = null;
        for (const other of vehicles) {
          if (other === v) continue;
          const samePath =
            other.lane === v.lane ||
            other.targetLane === v.lane ||
            other.lane === v.targetLane;
          if (!samePath) continue;
          const gap = dir === 1 ? other.x - v.x : v.x - other.x;
          if (gap > 0 && gap < minGap) {
            minGap = gap;
            aheadVeh = other;
          }
        }

        const minSafeCenterDist = aheadVeh ? (v.l + aheadVeh.l) * 0.5 + 14 : v.l + 14;
        const brakeDist = minSafeCenterDist + 36;
        if (inJam || minGap < brakeDist) {
          const targetCrawl = inJam ? 0.38 : 0.65;
          v.speed = Math.max(targetCrawl, v.speed * 0.91);
          if (aheadVeh && minGap < minSafeCenterDist + 14) {
            v.speed = Math.min(v.speed, aheadVeh.speed);
          }
          v.braking = true;

          // Trigger pixel-art honk & speech bubble when stuck behind traffic
          if (v.honkTimer === 0 && v.honkCooldown === 0 && Math.random() < 0.018) {
            v.honkTimer = 72;
            v.honkCooldown = 200 + Math.floor(Math.random() * 200);
            v.speechText = HONK_PHRASES[Math.floor(Math.random() * HONK_PHRASES.length)];
          }

          // Attempt overtake into adjacent lane if completely clear
          if (!inJam && v.lane === v.targetLane && v.laneCooldown === 0) {
            const minL = dir === -1 ? 0 : 4;
            const maxL = dir === -1 ? 3 : 7;
            const step = dir === -1 ? (v.lane < maxL ? 1 : -1) : (v.lane > minL ? -1 : 1);
            const candidate = v.lane + step;
            if (candidate >= minL && candidate <= maxL) {
              const clear = vehicles.every(
                (o) =>
                  (o.lane !== candidate && o.targetLane !== candidate) ||
                  Math.abs(o.x - v.x) > (v.l + o.l) * 0.5 + 36
              );
              if (clear) {
                v.targetLane = candidate;
                v.blinker = candidate > v.lane ? 1 : -1;
                v.laneCooldown = 120;
              }
            }
          }
        } else {
          v.speed += (v.baseSpeed - v.speed) * 0.035;
        }

        // Smooth lateral lane transition along Y
        const targetY = geo.laneCenter(v.targetLane);
        const dy = targetY - v.y;
        if (Math.abs(dy) > 0.6) {
          v.y += dy * 0.09;
        } else {
          v.y = targetY;
          v.lane = v.targetLane;
          v.blinker = 0;
        }

        v.x += dir * v.speed;

        // Hard non-overlap clamp against the vehicle ahead
        if (aheadVeh) {
          const requiredGap = (v.l + aheadVeh.l) * 0.5 + 10;
          const actualGap = dir === 1 ? aheadVeh.x - v.x : v.x - aheadVeh.x;
          if (actualGap < requiredGap) {
            v.x = dir === 1 ? aheadVeh.x - requiredGap : aheadVeh.x + requiredGap;
            v.speed = Math.min(v.speed, aheadVeh.speed);
            v.braking = true;
          }
        }

        // Wrap around left/right edges safely behind the trailing vehicle in that lane
        if (dir === 1 && v.x - v.l > W + 90) {
          let minX = -v.l - 60;
          for (const o of vehicles) {
            if (o !== v && (o.lane === v.lane || o.targetLane === v.lane)) {
              minX = Math.min(minX, o.x - (v.l + o.l) * 0.5 - 32);
            }
          }
          v.x = minX;
        } else if (dir === -1 && v.x + v.l < -90) {
          let maxX = W + v.l + 60;
          for (const o of vehicles) {
            if (o !== v && (o.lane === v.lane || o.targetLane === v.lane)) {
              maxX = Math.max(maxX, o.x + (v.l + o.l) * 0.5 + 32);
            }
          }
          v.x = maxX;
        }

        drawVehicle(v, dir);
      }

      // 4b. Pixel-art honk waves & speech bubbles over vehicles
      for (const v of vehicles) {
        if (v.honkTimer <= 0) continue;
        const dir: 1 | -1 = v.lane < 4 ? -1 : 1;
        const frontX = Math.round(v.x + dir * (v.l * 0.5 + 4));
        const pulse = Math.floor((72 - v.honkTimer) / 6) % 3;

        // Pixel-art honk soundwaves radiating from the front bumper
        ctx.save();
        for (let wIdx = 0; wIdx <= pulse; wIdx++) {
          const offset = 4 + wIdx * 5;
          const arcH = 4 + wIdx * 3;
          ctx.fillStyle = wIdx % 2 === 0 ? '#fde047' : '#fb923c';
          const wx = Math.round(frontX + dir * offset);
          const wy = Math.round(v.y);
          ctx.fillRect(wx, wy - arcH, 2, 2);
          ctx.fillRect(wx + dir * 2, wy - Math.floor(arcH * 0.4), 2, Math.max(2, Math.floor(arcH * 0.8)));
          ctx.fillRect(wx, wy + arcH - 2, 2, 2);
        }

        // Pixel-art speech bubble above the car
        ctx.font = 'bold 10px monospace';
        const textW = Math.ceil(ctx.measureText(v.speechText).width);
        const bw = Math.max(38, textW + 12);
        const bh = 16;
        const bx = Math.round(Math.max(6, Math.min(W - bw - 6, v.x - bw * 0.5)));
        const by = Math.round(Math.max(6, v.y - v.w * 0.5 - bh - 10));

        // Blocky pixel border + white fill
        ctx.fillStyle = '#09090b';
        ctx.fillRect(bx - 2, by, bw + 4, bh);
        ctx.fillRect(bx, by - 2, bw, bh + 4);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(bx, by, bw, bh);

        // Pixel speech pointer tail
        const tx = Math.round(v.x);
        ctx.fillStyle = '#09090b';
        ctx.fillRect(tx - 2, by + bh, 6, 4);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(tx, by + bh, 2, 2);

        // Pixel text
        ctx.fillStyle = '#dc2626';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(v.speechText, bx + bw * 0.5, by + bh * 0.5 + 1);
        ctx.restore();
      }

      // 5. Overhead Steel Highway Gantries spanning vertically across the road
      for (const gx of [W * 0.26, W * 0.74]) {
        ctx.fillStyle = 'rgba(8, 10, 14, 0.28)';
        ctx.fillRect(gx + 14, 0, 10, H);

        const trussGrad = ctx.createLinearGradient(gx - 5, 0, gx + 5, 0);
        trussGrad.addColorStop(0, '#94a3b8');
        trussGrad.addColorStop(1, '#334155');
        ctx.fillStyle = trussGrad;
        ctx.fillRect(gx - 4, 0, 8, H);

        // Highway green signboards mounted on gantry
        ctx.fillStyle = '#065f46';
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 1.2;
        ctx.fillRect(gx - 7, geo.topCarriageStart + 18, 14, 72);
        ctx.strokeRect(gx - 7, geo.topCarriageStart + 18, 14, 72);
        ctx.fillRect(gx - 7, geo.bottomCarriageStart + geo.carriageH - 90, 14, 72);
        ctx.strokeRect(gx - 7, geo.bottomCarriageStart + geo.carriageH - 90, 14, 72);
      }

      // Subtle atmospheric vignette
      const vig = ctx.createRadialGradient(
        W * 0.5,
        H * 0.5,
        Math.min(W, H) * 0.35,
        W * 0.5,
        H * 0.5,
        Math.max(W, H) * 0.8
      );
      vig.addColorStop(0, 'rgba(255, 200, 120, 0.04)');
      vig.addColorStop(1, 'rgba(8, 12, 20, 0.34)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, W, H);

      this.animId = requestAnimationFrame(loop);
    };

    this.animId = requestAnimationFrame(loop);
  }

  ngOnDestroy(): void {
    if (typeof window === 'undefined') return;
    cancelAnimationFrame(this.animId);
    if (this.resizeHandler) {
      window.removeEventListener('resize', this.resizeHandler);
    }
  }
}
