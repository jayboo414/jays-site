import { AfterViewInit, Component, ElementRef, OnDestroy, ViewChild } from '@angular/core';

type VehicleKind = 'supercar' | 'sedan' | 'suv' | 'semi' | 'motorcycle';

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
}

const PAINTS: CarPaint[] = [
  { base: '#e11d48', highlight: '#fb7185', shadow: '#881337', stripe: '#f8fafc', boost: '#38bdf8' }, // Hot Wheels Crimson
  { base: '#2563eb', highlight: '#60a5fa', shadow: '#1e3a8a', stripe: '#fde047', boost: '#38bdf8' }, // Rocket Cobalt
  { base: '#f97316', highlight: '#fdba74', shadow: '#9a3412', stripe: '#0f172a', boost: '#fb923c' }, // Nitro Orange
  { base: '#10b981', highlight: '#6ee7b7', shadow: '#065f46', stripe: '#f8fafc', boost: '#2dd4bf' }, // Cyber Emerald
  { base: '#eab308', highlight: '#fef08a', shadow: '#854d0e', stripe: '#18181b', boost: '#facc15' }, // Hyper Yellow
  { base: '#9333ea', highlight: '#d8b4fe', shadow: '#581c87', stripe: '#38bdf8', boost: '#e879f9' }, // Plasma Violet
  { base: '#f1f5f9', highlight: '#ffffff', shadow: '#94a3b8', stripe: '#ef4444', boost: '#38bdf8' }, // Pearl GT
  { base: '#18181b', highlight: '#52525b', shadow: '#09090b', stripe: '#f97316', boost: '#fb7185' }  // Obsidian Carbon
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
        roll < 0.24
          ? 'supercar'
          : roll < 0.42
            ? 'motorcycle'
            : roll < 0.68
              ? 'sedan'
              : roll < 0.88
                ? 'suv'
                : 'semi';

      const wScale = Math.min(1.18, Math.max(0.7, geo.laneH / 52));
      const w =
        (kind === 'semi'
          ? 34
          : kind === 'suv'
            ? 30
            : kind === 'motorcycle'
              ? 13
              : 27) * wScale;
      const l =
        (kind === 'semi'
          ? 122
          : kind === 'suv'
            ? 60
            : kind === 'sedan'
              ? 55
              : kind === 'motorcycle'
                ? 36
                : 53) * wScale;

      // Inner lanes (3 & 4) are passing/fast lanes
      const fastLaneBonus = lane === 3 || lane === 4 ? 1.7 : lane === 2 || lane === 5 ? 0.9 : 0;
      const baseSpeed =
        (kind === 'semi'
          ? 3.3
          : kind === 'motorcycle'
            ? 6.2
            : kind === 'supercar'
              ? 5.9
              : 4.5) +
        fastLaneBonus +
        Math.random() * 1.0;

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
        hasBoost: kind === 'supercar' || (kind === 'motorcycle' && Math.random() < 0.65),
        hasStripe: kind === 'supercar' || kind === 'sedan' || Math.random() < 0.5
      };
    };

    const vehicles: Vehicle[] = [];
    for (let lane = 0; lane < 8; lane++) {
      const count = 4;
      for (let i = 0; i < count; i++) {
        const xPos = (W / count) * i + Math.random() * 110;
        vehicles.push(spawnVehicle(lane, xPos));
      }
    }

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

      // 3. Exposed chunky Hot Wheels / Rocket League tires
      if (v.kind === 'semi') {
        drawWheels(hw, hl, 4.5, 10, [-hl * 0.76, -hl * 0.56, hl * 0.45, hl * 0.82]);
      } else if (v.kind === 'suv') {
        drawWheels(hw, hl, 4.8, 10.5, [-hl * 0.62, hl * 0.62]);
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
      } else {
        // Aggressive front splitter & rear diffuser
        ctx.fillStyle = '#09090b';
        ctx.beginPath();
        ctx.roundRect(-hw * 0.92, hl - 2.5, v.w * 0.92, 4, 2);
        ctx.roundRect(-hw * 0.88, -hl - 1.5, v.w * 0.88, 3.5, 2);
        ctx.fill();

        // Side mirrors
        ctx.fillStyle = v.paint.shadow;
        ctx.fillRect(-hw - 2.5, hl * 0.16, 3, 4.5);
        ctx.fillRect(hw - 0.5, hl * 0.16, 3, 4.5);

        // Main sculpted chassis
        ctx.fillStyle = bodyGrad;
        ctx.strokeStyle = '#09090b';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.roundRect(-hw, -hl, v.w, v.l, v.kind === 'supercar' ? 8 : 6);
        ctx.fill();
        ctx.stroke();

        // Hot Wheels twin racing stripes
        if (v.hasStripe) {
          ctx.fillStyle = v.paint.stripe;
          const sw = Math.max(2.2, v.w * 0.11);
          ctx.fillRect(-sw - 1.2, -hl + 1.5, sw, v.l - 3);
          ctx.fillRect(1.2, -hl + 1.5, sw, v.l - 3);
        }

        // Hood scoop / intake vents
        ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
        if (v.kind === 'supercar') {
          ctx.beginPath();
          ctx.roundRect(-hw * 0.32, hl * 0.42, v.w * 0.32, hl * 0.24, 2);
          ctx.fill();
        } else if (v.kind === 'suv') {
          // Off-road hood bulge
          ctx.fillRect(-hw * 0.25, hl * 0.35, v.w * 0.25, hl * 0.28);
        }

        // Panoramic glass cabin + windshield glint
        const glassGrad = ctx.createLinearGradient(-hw, -hl * 0.4, hw, hl * 0.4);
        glassGrad.addColorStop(0, '#090d16');
        glassGrad.addColorStop(0.42, '#1e293b');
        glassGrad.addColorStop(0.55, '#60a5fa'); // Crisp sky reflection glint
        glassGrad.addColorStop(1, '#0f172a');
        ctx.fillStyle = glassGrad;

        ctx.beginPath();
        ctx.roundRect(-hw * 0.76, -hl * 0.5, v.w * 0.76, v.l * 0.48, 4);
        ctx.fill();

        // Roof panel (carbon fiber on supercar, roof rack on SUV)
        ctx.fillStyle = v.kind === 'supercar' ? '#18181b' : v.paint.base;
        ctx.beginPath();
        ctx.roundRect(-hw * 0.62, -hl * 0.30, v.w * 0.62, v.l * 0.22, 3);
        ctx.fill();

        if (v.kind === 'suv') {
          // Roof rack rails & lightbar
          ctx.strokeStyle = '#cbd5e1';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(-hw * 0.55, -hl * 0.42);
          ctx.lineTo(-hw * 0.55, hl * 0.04);
          ctx.moveTo(hw * 0.55, -hl * 0.42);
          ctx.lineTo(hw * 0.55, hl * 0.04);
          ctx.stroke();
        }

        // Supercar wide carbon GT wing & glowing engine bay
        if (v.kind === 'supercar') {
          ctx.fillStyle = '#09090b';
          ctx.strokeStyle = v.paint.highlight;
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.roundRect(-hw * 1.04, -hl - 1, v.w * 1.04, 4.5, 1.5);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = 'rgba(255, 180, 70, 0.32)';
          ctx.fillRect(-hw * 0.36, -hl * 0.68, v.w * 0.36, hl * 0.14);
        }
      }

      // 5. Crisp LED Headlights & Taillights
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(-hw * 0.78, hl - 2.8, hw * 0.44, 2.2);
      ctx.fillRect(hw * 0.34, hl - 2.8, hw * 0.44, 2.2);

      ctx.fillStyle = v.braking ? '#ff2a3c' : '#e11d48';
      if (v.kind === 'sedan' || v.kind === 'supercar') {
        ctx.fillRect(-hw * 0.82, -hl + 0.6, v.w * 0.82, 2.4);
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

      // 4. Update & draw vehicles (left-to-right traffic simulation)
      for (const v of vehicles) {
        // Lanes 0..3 move left (-1), Lanes 4..7 move right (+1)
        const dir: 1 | -1 = v.lane < 4 ? -1 : 1;
        v.braking = false;
        if (v.laneCooldown > 0) v.laneCooldown--;

        // Nearest vehicle ahead in current lane
        let minGap = 9999;
        for (const other of vehicles) {
          if (other === v || other.lane !== v.lane) continue;
          const gap = dir === 1 ? other.x - v.x : v.x - other.x;
          if (gap > 0 && gap < minGap) {
            minGap = gap;
          }
        }

        const safeDist = v.l + 52;
        if (minGap < safeDist) {
          v.speed = Math.max(2.2, v.speed * 0.94);
          v.braking = true;

          // Attempt overtake into adjacent lane if clear
          if (v.lane === v.targetLane && v.laneCooldown === 0) {
            const minL = dir === -1 ? 0 : 4;
            const maxL = dir === -1 ? 3 : 7;
            const step = dir === -1 ? (v.lane < maxL ? 1 : -1) : (v.lane > minL ? -1 : 1);
            const candidate = v.lane + step;
            if (candidate >= minL && candidate <= maxL) {
              const clear = vehicles.every(
                (o) => o.lane !== candidate || Math.abs(o.x - v.x) > v.l + 60
              );
              if (clear) {
                v.targetLane = candidate;
                v.blinker = candidate > v.lane ? 1 : -1;
                v.laneCooldown = 110;
              }
            }
          }
        } else {
          v.speed += (v.baseSpeed - v.speed) * 0.04;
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

        // Wrap around left/right edges of screen
        if (dir === 1 && v.x - v.l > W + 90) {
          v.x = -v.l - 60 - Math.random() * 90;
        } else if (dir === -1 && v.x + v.l < -90) {
          v.x = W + v.l + 60 + Math.random() * 90;
        }

        drawVehicle(v, dir);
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
    cancelAnimationFrame(this.animId);
    if (this.resizeHandler) {
      window.removeEventListener('resize', this.resizeHandler);
    }
  }
}
