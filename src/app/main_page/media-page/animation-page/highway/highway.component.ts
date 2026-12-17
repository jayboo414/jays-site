import { AfterViewInit, Component, ElementRef, OnDestroy, ViewChild } from '@angular/core';

type VehicleKind = 'supercar' | 'sedan' | 'suv' | 'semi';

interface CarPaint {
  base: string;
  highlight: string;
  shadow: string;
}

interface Vehicle {
  lane: number; // 0..3 (southbound, moving down), 4..7 (northbound, moving up)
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
}

interface PalmTree {
  side: -1 | 1;
  offsetX: number;
  y: number;
  r: number;
  rot: number;
  fronds: number;
}

const PAINTS: CarPaint[] = [
  { base: '#d92638', highlight: '#ff6b78', shadow: '#780e1a' }, // Rosso Corsa
  { base: '#1e5eff', highlight: '#6ea2ff', shadow: '#0c2b82' }, // Cobalt Metallic
  { base: '#f0f3f7', highlight: '#ffffff', shadow: '#a9b4c2' }, // Pearl White
  { base: '#1e2229', highlight: '#4a5260', shadow: '#0a0c10' }, // Obsidian Carbon
  { base: '#ff7a18', highlight: '#ffb26b', shadow: '#9c3f04' }, // Vice Sunset Orange
  { base: '#14b8a6', highlight: '#5eead4', shadow: '#0d5e56' }, // Miami Teal
  { base: '#eab308', highlight: '#fde047', shadow: '#854d0e' }, // Giallo Modena
  { base: '#8b95a5', highlight: '#cbd5e1', shadow: '#475569' }  // Titanium Silver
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

    // Offscreen asphalt grain tile for photorealistic road texture
    const grainCanvas = document.createElement('canvas');
    grainCanvas.width = 128;
    grainCanvas.height = 128;
    const gCtx = grainCanvas.getContext('2d')!;
    const imgData = gCtx.createImageData(128, 128);
    for (let i = 0; i < imgData.data.length; i += 4) {
      const n = 34 + Math.floor(Math.random() * 18);
      imgData.data[i] = n;
      imgData.data[i + 1] = n + 2;
      imgData.data[i + 2] = n + 6;
      imgData.data[i + 3] = 255;
    }
    gCtx.putImageData(imgData, 0, 0);
    const asphaltPattern = ctx.createPattern(grainCanvas, 'repeat');

    const getRoadGeometry = () => {
      const roadW = Math.min(W * 0.72, 620);
      const medianW = Math.max(18, roadW * 0.045);
      const shoulderW = Math.max(16, roadW * 0.04);
      const carriageW = (roadW - medianW - shoulderW * 2) * 0.5;
      const laneW = carriageW / 4;
      const leftEdge = W * 0.5 - roadW * 0.5;
      const rightEdge = W * 0.5 + roadW * 0.5;
      const leftCarriageStart = leftEdge + shoulderW;
      const rightCarriageStart = W * 0.5 + medianW * 0.5;

      const laneCenter = (lane: number) => {
        if (lane < 4) {
          return leftCarriageStart + laneW * (lane + 0.5);
        }
        return rightCarriageStart + laneW * (lane - 4 + 0.5);
      };

      return {
        roadW,
        medianW,
        shoulderW,
        carriageW,
        laneW,
        leftEdge,
        rightEdge,
        leftCarriageStart,
        rightCarriageStart,
        laneCenter
      };
    };

    const spawnVehicle = (lane: number, yPos: number): Vehicle => {
      const geo = getRoadGeometry();
      const roll = Math.random();
      const kind: VehicleKind =
        roll < 0.24 ? 'supercar' : roll < 0.60 ? 'sedan' : roll < 0.88 ? 'suv' : 'semi';
      const wScale = Math.min(1, geo.laneW / 54);
      const w = (kind === 'semi' ? 30 : kind === 'suv' ? 27 : 25) * wScale;
      const l = (kind === 'semi' ? 112 : kind === 'suv' ? 56 : kind === 'sedan' ? 52 : 48) * wScale;
      const fastLaneBonus = lane === 3 || lane === 4 ? 1.5 : lane === 2 || lane === 5 ? 0.8 : 0;
      const baseSpeed =
        (kind === 'semi' ? 3.2 : kind === 'supercar' ? 5.6 : 4.3) + fastLaneBonus + Math.random() * 0.9;

      return {
        lane,
        targetLane: lane,
        x: geo.laneCenter(lane),
        y: yPos,
        speed: baseSpeed,
        baseSpeed,
        w,
        l,
        kind,
        paint: PAINTS[Math.floor(Math.random() * PAINTS.length)],
        braking: false,
        blinker: 0,
        laneCooldown: 60 + Math.floor(Math.random() * 140)
      };
    };

    const vehicles: Vehicle[] = [];
    for (let lane = 0; lane < 8; lane++) {
      const count = 3;
      for (let i = 0; i < count; i++) {
        const yPos = (H / count) * i + Math.random() * 90;
        vehicles.push(spawnVehicle(lane, yPos));
      }
    }

    const palms: PalmTree[] = Array.from({ length: 18 }, (_, i) => ({
      side: i % 2 === 0 ? -1 : 1,
      offsetX: 34 + Math.random() * 110,
      y: Math.random() * H,
      r: 22 + Math.random() * 14,
      rot: Math.random() * Math.PI * 2,
      fronds: 7 + (i % 3)
    }));

    this.resizeHandler = () => {
      updateSize();
      const geo = getRoadGeometry();
      for (const v of vehicles) {
        v.x = geo.laneCenter(v.lane);
      }
    };
    window.addEventListener('resize', this.resizeHandler);

    let tick = 0;

    const drawCar = (v: Vehicle, dir: 1 | -1) => {
      ctx.save();
      ctx.translate(v.x, v.y);
      if (dir === -1) {
        ctx.rotate(Math.PI);
      }

      const hw = v.w * 0.5;
      const hl = v.l * 0.5;

      // 1. Golden-hour directional drop shadow (cast toward bottom-right)
      ctx.fillStyle = 'rgba(8, 10, 14, 0.52)';
      ctx.beginPath();
      ctx.roundRect(-hw + 5, -hl + 5, v.w + 2, v.l + 2, 7);
      ctx.fill();

      // 2. Volumetric LED Headlight cones fanning forward (+Y in local rotated space)
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      for (const lx of [-hw * 0.62, hw * 0.62]) {
        const beamGrad = ctx.createLinearGradient(lx, hl, lx, hl + 78);
        beamGrad.addColorStop(0, 'rgba(235, 248, 255, 0.32)');
        beamGrad.addColorStop(0.5, 'rgba(215, 238, 255, 0.09)');
        beamGrad.addColorStop(1, 'rgba(215, 238, 255, 0)');
        ctx.fillStyle = beamGrad;
        ctx.beginPath();
        ctx.moveTo(lx - 3, hl - 2);
        ctx.lineTo(lx + 3, hl - 2);
        ctx.lineTo(lx + 18, hl + 78);
        ctx.lineTo(lx - 18, hl + 78);
        ctx.closePath();
        ctx.fill();
      }

      // 3. Crimson LED Taillight bloom (-Y in local space)
      const tailAlpha = v.braking ? 0.55 : 0.25;
      const tailGrad = ctx.createRadialGradient(0, -hl - 4, 2, 0, -hl - 4, v.w * 0.95);
      tailGrad.addColorStop(0, `rgba(255, 36, 54, ${tailAlpha})`);
      tailGrad.addColorStop(1, 'rgba(255, 36, 54, 0)');
      ctx.fillStyle = tailGrad;
      ctx.beginPath();
      ctx.arc(0, -hl - 4, v.w * 0.95, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // 4. Car body with metallic clear-coat gradient
      const bodyGrad = ctx.createLinearGradient(-hw, -hl, hw, hl);
      bodyGrad.addColorStop(0, v.paint.shadow);
      bodyGrad.addColorStop(0.35, v.paint.base);
      bodyGrad.addColorStop(0.65, v.paint.highlight);
      bodyGrad.addColorStop(1, v.paint.base);

      if (v.kind === 'semi') {
        // Long ribbed cargo trailer
        ctx.fillStyle = '#e2e8f0';
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.roundRect(-hw, -hl, v.w, v.l * 0.72, 3);
        ctx.fill();
        ctx.stroke();

        // Trailer roof ribs & specular sheen
        ctx.strokeStyle = 'rgba(100, 116, 139, 0.35)';
        for (let ry = -hl + 8; ry < -hl + v.l * 0.70; ry += 10) {
          ctx.beginPath();
          ctx.moveTo(-hw + 2, ry);
          ctx.lineTo(hw - 2, ry);
          ctx.stroke();
        }

        // Modern aero cab
        ctx.fillStyle = bodyGrad;
        ctx.beginPath();
        ctx.roundRect(-hw * 0.92, -hl + v.l * 0.74, v.w * 0.92, v.l * 0.26, 5);
        ctx.fill();

        // Cab windshield
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.roundRect(-hw * 0.76, hl - v.l * 0.11, v.w * 0.76, v.l * 0.06, 2);
        ctx.fill();
      } else {
        // Side mirrors
        ctx.fillStyle = v.paint.shadow;
        ctx.fillRect(-hw - 2.5, hl * 0.18, 3, 4);
        ctx.fillRect(hw - 0.5, hl * 0.18, 3, 4);

        // Main chassis
        ctx.fillStyle = bodyGrad;
        ctx.strokeStyle = 'rgba(10, 12, 16, 0.75)';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.roundRect(-hw, -hl, v.w, v.l, v.kind === 'supercar' ? 7 : 6);
        ctx.fill();
        ctx.stroke();

        // Hood contour lines
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(-hw * 0.55, hl * 0.32);
        ctx.lineTo(-hw * 0.42, hl * 0.86);
        ctx.moveTo(hw * 0.55, hl * 0.32);
        ctx.lineTo(hw * 0.42, hl * 0.86);
        ctx.stroke();

        // Panoramic glass cabin + windshield + rear glass
        const glassGrad = ctx.createLinearGradient(-hw, -hl * 0.4, hw, hl * 0.4);
        glassGrad.addColorStop(0, '#0b101b');
        glassGrad.addColorStop(0.45, '#1e293b');
        glassGrad.addColorStop(0.55, '#3b526b'); // Glossy sky reflection glint
        glassGrad.addColorStop(1, '#0f172a');
        ctx.fillStyle = glassGrad;

        ctx.beginPath();
        ctx.roundRect(-hw * 0.74, -hl * 0.52, v.w * 0.74, v.l * 0.48, 4);
        ctx.fill();

        // Roof panel (carbon fiber on supercar, body-color or panoramic on others)
        ctx.fillStyle = v.kind === 'supercar' ? '#18181b' : v.paint.base;
        ctx.beginPath();
        ctx.roundRect(-hw * 0.62, -hl * 0.30, v.w * 0.62, v.l * 0.22, 3);
        ctx.fill();

        // Supercar rear wing & glass engine cover
        if (v.kind === 'supercar') {
          ctx.fillStyle = '#09090b';
          ctx.fillRect(-hw * 0.92, -hl + 1, v.w * 0.92, 3.5);
          ctx.fillStyle = 'rgba(255, 190, 90, 0.25)';
          ctx.fillRect(-hw * 0.36, -hl * 0.68, v.w * 0.36, hl * 0.14);
        }
      }

      // 5. Crisp LED Headlights & Taillights
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(-hw * 0.75, hl - 2.5, hw * 0.42, 2);
      ctx.fillRect(hw * 0.33, hl - 2.5, hw * 0.42, 2);

      // Sleek full-width or twin LED taillight bar
      ctx.fillStyle = v.braking ? '#ff2a3c' : '#d90429';
      if (v.kind === 'sedan' || v.kind === 'supercar') {
        ctx.fillRect(-hw * 0.8, -hl + 0.8, v.w * 0.8, 2.2);
      } else {
        ctx.fillRect(-hw * 0.8, -hl + 0.8, hw * 0.45, 2.2);
        ctx.fillRect(hw * 0.35, -hl + 0.8, hw * 0.45, 2.2);
      }

      // Amber turn signal blink when changing lanes
      if (v.blinker !== 0 && Math.floor(tick / 10) % 2 === 0) {
        ctx.fillStyle = '#ffbe0b';
        const bx = v.blinker < 0 ? -hw : hw - 3;
        ctx.fillRect(bx, -hl + 1, 3, 3.5);
        ctx.fillRect(bx, hl - 4.5, 3, 3.5);
      }

      ctx.restore();
    };

    const drawPalm = (p: PalmTree, leftEdge: number, rightEdge: number) => {
      const x = p.side === -1 ? Math.max(12, leftEdge - p.offsetX) : Math.min(W - 12, rightEdge + p.offsetX);
      // Long golden-hour palm shadow
      ctx.save();
      ctx.translate(x + 14, p.y + 12);
      ctx.rotate(p.rot);
      ctx.fillStyle = 'rgba(10, 18, 12, 0.34)';
      for (let f = 0; f < p.fronds; f++) {
        ctx.rotate((Math.PI * 2) / p.fronds);
        ctx.beginPath();
        ctx.ellipse(p.r * 0.5, 0, p.r * 0.55, 4, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Lush tropical palm canopy
      ctx.save();
      ctx.translate(x, p.y);
      ctx.rotate(p.rot);
      for (let f = 0; f < p.fronds; f++) {
        ctx.rotate((Math.PI * 2) / p.fronds);
        const frondGrad = ctx.createLinearGradient(0, 0, p.r, 0);
        frondGrad.addColorStop(0, '#1f4d2e');
        frondGrad.addColorStop(1, '#529947');
        ctx.fillStyle = frondGrad;
        ctx.beginPath();
        ctx.ellipse(p.r * 0.52, 0, p.r * 0.56, 4.5, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };

    const loop = () => {
      tick++;
      const geo = getRoadGeometry();

      // 1. Flanking sunlit Vice/Forza coastal greenery shoulders
      const grassGrad = ctx.createLinearGradient(0, 0, W, 0);
      grassGrad.addColorStop(0, '#1b3622');
      grassGrad.addColorStop(0.5, '#294d2e');
      grassGrad.addColorStop(1, '#1b3622');
      ctx.fillStyle = grassGrad;
      ctx.fillRect(0, 0, W, H);

      // 2. Asphalt Highway Base
      ctx.fillStyle = asphaltPattern || '#252830';
      ctx.fillRect(geo.leftEdge, 0, geo.roadW, H);

      // Subtle tire-wear tracks & golden-hour specular sheen across road
      const roadSheen = ctx.createLinearGradient(geo.leftEdge, 0, geo.rightEdge, 0);
      roadSheen.addColorStop(0, 'rgba(15, 20, 28, 0.35)');
      roadSheen.addColorStop(0.5, 'rgba(255, 210, 140, 0.06)');
      roadSheen.addColorStop(1, 'rgba(15, 20, 28, 0.35)');
      ctx.fillStyle = roadSheen;
      ctx.fillRect(geo.leftEdge, 0, geo.roadW, H);

      for (let lane = 0; lane < 8; lane++) {
        const lx = geo.laneCenter(lane);
        ctx.fillStyle = 'rgba(12, 14, 18, 0.24)';
        ctx.fillRect(lx - 9, 0, 5, H);
        ctx.fillRect(lx + 4, 0, 5, H);
      }

      // 3. Highway Lane Markings
      // Outer white shoulder lines
      ctx.fillStyle = 'rgba(241, 245, 249, 0.85)';
      ctx.fillRect(geo.leftCarriageStart - 2, 0, 2.5, H);
      ctx.fillRect(geo.rightCarriageStart + geo.carriageW, 0, 2.5, H);

      // Inner yellow median lines
      ctx.fillStyle = 'rgba(250, 204, 21, 0.88)';
      ctx.fillRect(geo.leftCarriageStart + geo.carriageW, 0, 2.5, H);
      ctx.fillRect(geo.rightCarriageStart - 2.5, 0, 2.5, H);

      // Dashed white lane dividers
      ctx.fillStyle = 'rgba(241, 245, 249, 0.78)';
      const dashPeriod = 54;
      const dashLen = 22;
      for (let i = 1; i <= 3; i++) {
        const lx1 = geo.leftCarriageStart + geo.laneW * i;
        const lx2 = geo.rightCarriageStart + geo.laneW * i;
        for (let y = -dashPeriod; y < H + dashPeriod; y += dashPeriod) {
          ctx.fillRect(lx1 - 1, y, 2, dashLen);
          ctx.fillRect(lx2 - 1, y, 2, dashLen);
        }
      }

      // 4. Concrete Jersey Median Barrier
      const medX = W * 0.5 - geo.medianW * 0.5;
      ctx.fillStyle = 'rgba(8, 10, 14, 0.45)';
      ctx.fillRect(medX + 4, 0, geo.medianW, H);
      const medGrad = ctx.createLinearGradient(medX, 0, medX + geo.medianW, 0);
      medGrad.addColorStop(0, '#64748b');
      medGrad.addColorStop(0.5, '#cbd5e1');
      medGrad.addColorStop(1, '#475569');
      ctx.fillStyle = medGrad;
      ctx.fillRect(medX, 0, geo.medianW, H);

      // Reflective amber median studs
      for (let y = 20; y < H; y += 70) {
        ctx.fillStyle = '#fbbf24';
        ctx.fillRect(W * 0.5 - 1.5, y, 3, 5);
      }

      // 5. Update & draw vehicles (with lane-changing & braking AI)
      for (const v of vehicles) {
        const dir: 1 | -1 = v.lane < 4 ? 1 : -1;
        v.braking = false;
        if (v.laneCooldown > 0) v.laneCooldown--;

        // Check nearest vehicle ahead in current lane
        let minGap = 9999;
        for (const other of vehicles) {
          if (other === v || other.lane !== v.lane) continue;
          const gap = dir === 1 ? other.y - v.y : v.y - other.y;
          if (gap > 0 && gap < minGap) {
            minGap = gap;
          }
        }

        const safeDist = v.l + 48;
        if (minGap < safeDist) {
          v.speed = Math.max(2.1, v.speed * 0.94);
          v.braking = true;

          // Attempt overtake into adjacent lane if clear
          if (v.lane === v.targetLane && v.laneCooldown === 0) {
            const minL = dir === 1 ? 0 : 4;
            const maxL = dir === 1 ? 3 : 7;
            const candidate = v.lane + (v.lane < maxL ? 1 : -1);
            if (candidate >= minL && candidate <= maxL) {
              const clear = vehicles.every(
                (o) => o.lane !== candidate || Math.abs(o.y - v.y) > v.l + 55
              );
              if (clear) {
                v.targetLane = candidate;
                v.blinker = candidate > v.lane ? 1 : -1;
                v.laneCooldown = 120;
              }
            }
          }
        } else {
          v.speed += (v.baseSpeed - v.speed) * 0.04;
        }

        // Smooth lateral lane transition
        const targetX = geo.laneCenter(v.targetLane);
        const dx = targetX - v.x;
        if (Math.abs(dx) > 0.6) {
          v.x += dx * 0.09;
        } else {
          v.x = targetX;
          v.lane = v.targetLane;
          v.blinker = 0;
        }

        v.y += dir * v.speed;

        // Wrap around top/bottom of highway
        if (dir === 1 && v.y - v.l > H + 80) {
          v.y = -v.l - 60 - Math.random() * 80;
        } else if (dir === -1 && v.y + v.l < -80) {
          v.y = H + v.l + 60 + Math.random() * 80;
        }

        drawCar(v, dir);
      }

      // 6. Overhead Steel Highway Gantries & Streetlights
      for (const gy of [H * 0.24, H * 0.74]) {
        // Long golden-hour gantry shadow cast across the lanes
        ctx.fillStyle = 'rgba(8, 10, 14, 0.28)';
        ctx.fillRect(geo.leftEdge, gy + 18, geo.roadW, 10);

        // Overhead steel truss beam
        const trussGrad = ctx.createLinearGradient(0, gy - 5, 0, gy + 5);
        trussGrad.addColorStop(0, '#94a3b8');
        trussGrad.addColorStop(1, '#334155');
        ctx.fillStyle = trussGrad;
        ctx.fillRect(geo.leftEdge - 6, gy - 4, geo.roadW + 12, 8);

        // Highway green signboards mounted on gantry
        ctx.fillStyle = '#065f46';
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 1.2;
        ctx.fillRect(geo.leftCarriageStart + 18, gy - 7, 74, 14);
        ctx.strokeRect(geo.leftCarriageStart + 18, gy - 7, 74, 14);
        ctx.fillRect(geo.rightCarriageStart + geo.carriageW - 92, gy - 7, 74, 14);
        ctx.strokeRect(geo.rightCarriageStart + geo.carriageW - 92, gy - 7, 74, 14);
      }

      // 7. Palm trees along the highway shoulders
      for (const p of palms) {
        drawPalm(p, geo.leftEdge, geo.rightEdge);
      }

      // Subtle golden-hour atmospheric vignette
      const vig = ctx.createRadialGradient(
        W * 0.5,
        H * 0.5,
        Math.min(W, H) * 0.35,
        W * 0.5,
        H * 0.5,
        Math.max(W, H) * 0.78
      );
      vig.addColorStop(0, 'rgba(255, 200, 120, 0.04)');
      vig.addColorStop(1, 'rgba(8, 12, 20, 0.38)');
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
