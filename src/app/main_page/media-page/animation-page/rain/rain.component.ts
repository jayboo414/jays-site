import { AfterViewInit, Component, ElementRef, OnDestroy, ViewChild } from '@angular/core';

@Component({
  selector: 'app-rain',
  standalone: true,
  templateUrl: './rain.component.html',
  styleUrl: './rain.component.scss'
})
export class RainComponent implements AfterViewInit, OnDestroy {
  @ViewChild('rainCanvas') canvasRef?: ElementRef<HTMLCanvasElement>;
  private animId = 0;

  ngAfterViewInit(): void {
    if (typeof window === 'undefined') return;
    const canvas = this.canvasRef?.nativeElement;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = (canvas.width = canvas.clientWidth || window.innerWidth);
    const H = (canvas.height = canvas.clientHeight || window.innerHeight);
    const lakeY = H * 0.62;

    type TreeKind = 'pine' | 'round' | 'tiny';
    const kinds: TreeKind[] = ['pine', 'round', 'tiny'];

    // Scattered background trees & foreground trees of varied types
    const bgTrees = Array.from({ length: 200 }, (_, i) => {
      const kind = kinds[i % kinds.length];
      return {
        kind,
        x: Math.random() * W,
        y: lakeY - 16 + Math.random() * 20,
        h: kind === 'tiny' ? 12 + Math.random() * 14 : kind === 'round' ? 48 + Math.random() * 38 : 30 + Math.random() * 42,
        w: kind === 'tiny' ? 8 + Math.random() * 8 : kind === 'round' ? 28 + Math.random() * 22 : 14 + Math.random() * 16,
        shade: Math.random() > 0.5 ? '#132433' : '#182d3f'
      };
    });
    // big foreground trees
    const fgTrees = Array.from({ length: 120 }, (_, i) => {
      const kind = kinds[i % kinds.length];
      return {
        kind,
        x: Math.random() * W,
        y: lakeY + 20 + Math.random() * (H - lakeY - 24),
        h: kind === 'tiny' ? 22 + Math.random() * 18 : kind === 'round' ? 110 + Math.random() * 80 : 70 + Math.random() * 65,
        w: kind === 'tiny' ? 14 + Math.random() * 12 : kind === 'round' ? 60 + Math.random() * 40 : 30 + Math.random() * 26,
        shade: kind === 'round' ? '#09141e' : '#070f17'
      };
    }).sort((a, b) => a.y - b.y);

    // Bottom-half objects: bushes, small rocks, flowers, boulders
    const bushes = Array.from({ length: 60 }, (_, i) => ({
      x: Math.random() * W,
      y: lakeY + 18 + Math.random() * (H - lakeY - 22),
      r: 10 + Math.random() * 12,
      color: i % 2 === 0 ? '#0b1d18' : '#102a22'
    }));

    const boulders = Array.from({ length: 30 }, () => ({
      x: Math.random() * W,
      y: lakeY + 12 + Math.random() * (H - lakeY - 18),
      rx: 14 + Math.random() * 14,
      ry: 10 + Math.random() * 9
    }));

    const smallRocks = Array.from({ length: 56 }, () => ({
      x: Math.random() * W,
      y: lakeY + 8 + Math.random() * (H - lakeY - 12),
      rx: 3 + Math.random() * 4,
      ry: 2 + Math.random() * 2.5
    }));

    const flowerColors = ['#372289ff', '#ffcc00ff', '#f84dabff', '#93c5fd', '#a12a2aff', '#00d5ffff'];
    const flowers = Array.from({ length: 252 }, (_, i) => ({
      x: Math.random() * W,
      y: lakeY + 20 + Math.random() * (H - lakeY - 24),
      color: flowerColors[i % flowerColors.length]
    }));

    const drawBottomObjects = () => {
      // Boulders
      for (const b of boulders) {
        ctx.fillStyle = '#1e293b';
        ctx.beginPath();
        ctx.ellipse(b.x, b.y, b.rx, b.ry, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#334155';
        ctx.beginPath();
        ctx.ellipse(b.x - b.rx * 0.2, b.y - b.ry * 0.25, b.rx * 0.55, b.ry * 0.45, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Small rocks
      for (const r of smallRocks) {
        ctx.fillStyle = '#2d3748';
        ctx.beginPath();
        ctx.ellipse(r.x, r.y, r.rx, r.ry, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Bushes (multi-colored with shadow, midtone, and top highlight)
      for (const bu of bushes) {
        const puffs = [
          [bu.x, bu.y, bu.r],
          [bu.x - bu.r * 0.65, bu.y + 3, bu.r * 0.75],
          [bu.x + bu.r * 0.65, bu.y + 3, bu.r * 0.75]
        ];
        for (const [px, py, pr] of puffs) {
          ctx.fillStyle = '#081712';
          ctx.beginPath();
          ctx.arc(px, py, pr, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = bu.color;
          ctx.beginPath();
          ctx.arc(px - pr * 0.08, py - pr * 0.12, pr * 0.82, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#1e5241';
          ctx.beginPath();
          ctx.arc(px - pr * 0.16, py - pr * 0.28, pr * 0.52, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Flowers
      for (const fl of flowers) {
        ctx.strokeStyle = '#14532d';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(fl.x, fl.y);
        ctx.lineTo(fl.x, fl.y - 7);
        ctx.stroke();
        ctx.fillStyle = fl.color;
        ctx.beginPath();
        ctx.arc(fl.x, fl.y - 8, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    // Great foreground trees with big trunks & dense leaves
    const greatTrees = Array.from({ length: 4 }, (_, i) => ({
      x: [W * 0.12, W * 0.34, W * 0.68, W * 0.88][i] + (Math.random() - 0.5) * 30,
      y: H - 4 - Math.random() * 18,
      h: 210 + Math.random() * 60,
      trunkW: 16 + Math.random() * 6
    }));

    const drawGreatTree = (gt: (typeof greatTrees)[number]) => {
      const tw = gt.trunkW;
      // Big trunk & flared roots
      ctx.fillStyle = '#070b0f';
      ctx.beginPath();
      ctx.moveTo(gt.x - tw * 0.9, gt.y);
      ctx.lineTo(gt.x - tw * 0.45, gt.y - gt.h * 0.55);
      ctx.lineTo(gt.x + tw * 0.45, gt.y - gt.h * 0.55);
      ctx.lineTo(gt.x + tw * 0.9, gt.y);
      ctx.closePath();
      ctx.fill();

      // Thick spreading branches
      ctx.strokeStyle = '#070b0f';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(gt.x, gt.y - gt.h * 0.42);
      ctx.lineTo(gt.x - 42, gt.y - gt.h * 0.68);
      ctx.moveTo(gt.x, gt.y - gt.h * 0.46);
      ctx.lineTo(gt.x + 44, gt.y - gt.h * 0.7);
      ctx.moveTo(gt.x, gt.y - gt.h * 0.52);
      ctx.lineTo(gt.x - 18, gt.y - gt.h * 0.82);
      ctx.stroke();

      // Dense, lush multi-layered leaves
      const clusters = [
        [gt.x, gt.y - gt.h * 0.82, 42],
        [gt.x - 38, gt.y - gt.h * 0.7, 36],
        [gt.x + 40, gt.y - gt.h * 0.72, 36],
        [gt.x - 22, gt.y - gt.h * 0.86, 32],
        [gt.x + 24, gt.y - gt.h * 0.85, 32],
        [gt.x - 48, gt.y - gt.h * 0.58, 28],
        [gt.x + 50, gt.y - gt.h * 0.6, 28]
      ];
      for (const [cx, cy, cr] of clusters) {
        ctx.fillStyle = '#06130e';
        ctx.beginPath();
        ctx.arc(cx, cy, cr, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#0f2e24';
        ctx.beginPath();
        ctx.arc(cx - cr * 0.08, cy - cr * 0.12, cr * 0.82, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#1b4a3a';
        ctx.beginPath();
        ctx.arc(cx - cr * 0.15, cy - cr * 0.25, cr * 0.52, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const drawTree = (t: (typeof bgTrees)[number], isFg: boolean) => {
      if (t.kind === 'round') {
        // Trunk & branches
        ctx.strokeStyle = isFg ? '#04090e' : '#0f1e2b';
        ctx.lineWidth = isFg ? 5 : 2.5;
        ctx.beginPath();
        ctx.moveTo(t.x, t.y);
        ctx.lineTo(t.x, t.y - t.h * 0.65);
        // Left & right branches
        ctx.lineWidth = isFg ? 3 : 1.5;
        ctx.moveTo(t.x, t.y - t.h * 0.38);
        ctx.lineTo(t.x - t.w * 0.35, t.y - t.h * 0.62);
        ctx.moveTo(t.x, t.y - t.h * 0.45);
        ctx.lineTo(t.x + t.w * 0.35, t.y - t.h * 0.68);
        ctx.moveTo(t.x, t.y - t.h * 0.55);
        ctx.lineTo(t.x - t.w * 0.22, t.y - t.h * 0.78);
        ctx.stroke();

        // Lush rounded canopy (multi-colored with shadow, midtone, and highlight)
        const r = t.w * 0.38;
        const lobes = [
          [t.x, t.y - t.h * 0.76, r],
          [t.x - r * 0.65, t.y - t.h * 0.65, r * 0.8],
          [t.x + r * 0.65, t.y - t.h * 0.65, r * 0.8]
        ];
        const midColor = isFg ? '#123328' : '#1b3d4a';
        const hiColor = isFg ? '#1f5442' : '#2a5766';
        for (const [lx, ly, lr] of lobes) {
          ctx.fillStyle = t.shade;
          ctx.beginPath();
          ctx.arc(lx, ly, lr, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = midColor;
          ctx.beginPath();
          ctx.arc(lx - lr * 0.08, ly - lr * 0.12, lr * 0.8, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = hiColor;
          ctx.beginPath();
          ctx.arc(lx - lr * 0.15, ly - lr * 0.25, lr * 0.5, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        if (isFg) {
          ctx.fillStyle = '#050a0f';
          ctx.fillRect(t.x - 2, t.y - 7, 4, 8);
        }
        const baseY = t.y - (isFg ? 5 : 0);
        const tiers = isFg
          ? [t.shade, '#0e2923', '#194238']
          : [t.shade, '#193545', '#24485c'];
        for (let i = 0; i < 3; i++) {
          const tierBottom = baseY - i * (t.h * 0.26);
          const tierTop = baseY - (i + 1.35) * (t.h * 0.26);
          const tierW = t.w * (1 - i * 0.22);
          ctx.fillStyle = tiers[i];
          ctx.beginPath();
          ctx.moveTo(t.x, Math.max(t.y - t.h, tierTop));
          ctx.lineTo(t.x - tierW / 2, tierBottom);
          ctx.lineTo(t.x + tierW / 2, tierBottom);
          ctx.closePath();
          ctx.fill();
        }
      }
    };

    // Multi-type clouds drifting across the sky: Cirrus, Cirrocumulus, Altocumulus, Stratus, plus Storm clouds
    type CloudKind = 'cirrus' | 'cirrocumulus' | 'altocumulus' | 'stratus' | 'storm';
    const cloudKinds: CloudKind[] = ['cirrus', 'cirrocumulus', 'altocumulus', 'stratus', 'storm'];
    const clouds = Array.from({ length: 80 }, (_, i) => {
      const kind = cloudKinds[i % cloudKinds.length];
      const y =
        kind === 'cirrus'
          ? 10 + Math.random() * 58
          : kind === 'cirrocumulus'
            ? 24 + Math.random() * 70
            : kind === 'altocumulus'
              ? 55 + Math.random() * 95
              : kind === 'stratus'
                ? 70 + Math.random() * Math.max(55, H * 0.3)
                : 18 + Math.random() * (H * 0.4);
      return {
        kind,
        x: Math.random() * W,
        y,
        r: kind === 'stratus' ? 60 + Math.random() * 70 : 26 + Math.random() * 44,
        speed:
          kind === 'cirrus'
            ? 0.22 + Math.random() * 0.16
            : kind === 'stratus'
              ? 0.08 + Math.random() * 0.1
              : 0.12 + Math.random() * 0.2
      };
    });

    // Distant flying crows gliding through the rainy sky
    const crows = Array.from({ length: 12 }, (_, i) => ({
      x: Math.random() * W,
      y: 28 + Math.random() * Math.max(40, lakeY - 56),
      vx: (i % 3 === 0 ? -1 : 1) * (0.45 + Math.random() * 0.45),
      vy: (Math.random() - 0.5) * 0.08,
      scale: 0.55 + Math.random() * 0.55,
      phase: Math.random() * Math.PI * 2,
      flapSpeed: 0.14 + Math.random() * 0.08
    }));

    // Glowing lightning bugs hovering around the shoreline & trees
    const fireflies = Array.from({ length: 28 }, () => ({
      x: Math.random() * W,
      y: Math.max(40, lakeY - 70) + Math.random() * Math.max(40, H - lakeY + 50),
      vx: (Math.random() - 0.5) * 0.45,
      vy: (Math.random() - 0.5) * 0.3,
      phase: Math.random() * Math.PI * 2,
      pulseSpeed: 0.04 + Math.random() * 0.05
    }));

    let lightningFlash = 0;
    let lightningBolt: { x: number; y: number }[] = [];

    // Multi-depth raindrops with different styles & downward directions
    const styles = ['streak', 'teardrop', 'mist'] as const;
    const drops = Array.from({ length: 500 }, (_, i) => {
      const layer = i % 3; // 0: far, 1: mid, 2: foreground
      const depth = 0.35 + layer * 0.45 + Math.random() * 0.25;
      return {
        layer,
        style: styles[i % styles.length],
        x: Math.random() * W,
        y: Math.random() * H,
        vx: (Math.random() - 0.5) * (1.8 + depth * 1.4),
        vy: 5.5 + depth * 8.5,
        len: 8 + depth * 18,
        alpha: 0.14 + depth * 0.32,
        width: 0.6 + depth * 1.1,
        landY: lakeY + (layer / 2) * (H - lakeY) * 0.65 + Math.random() * (H - lakeY) * 0.45
      };
    });

    const ripples: { x: number; y: number; r: number; maxR: number; alpha: number }[] = [];

    // Pre-render static landscape onto offscreen canvas with subtle 2x2 pixel color variation
    const bgCanvas = document.createElement('canvas');
    bgCanvas.width = W;
    bgCanvas.height = H;
    const bctx = bgCanvas.getContext('2d')!;

    const sky = bctx.createLinearGradient(0, 0, 0, lakeY);
    sky.addColorStop(0, '#0a111c');
    sky.addColorStop(0.6, '#162436');
    sky.addColorStop(1, '#263b52');
    bctx.fillStyle = sky;
    bctx.fillRect(0, 0, W, lakeY);

    bctx.fillStyle = '#182b3d';
    bctx.beginPath();
    bctx.moveTo(0, lakeY);
    for (let x = 0; x <= W; x += 60) {
      bctx.lineTo(x, lakeY - 35 - Math.sin(x * 0.008) * 25);
    }
    bctx.lineTo(W, lakeY);
    bctx.closePath();
    bctx.fill();

    for (const t of bgTrees) {
      if (t.kind === 'round') {
        bctx.strokeStyle = '#0f1e2b';
        bctx.lineWidth = 2.5;
        bctx.beginPath();
        bctx.moveTo(t.x, t.y);
        bctx.lineTo(t.x, t.y - t.h * 0.65);
        bctx.lineWidth = 1.5;
        bctx.moveTo(t.x, t.y - t.h * 0.38);
        bctx.lineTo(t.x - t.w * 0.35, t.y - t.h * 0.62);
        bctx.moveTo(t.x, t.y - t.h * 0.45);
        bctx.lineTo(t.x + t.w * 0.35, t.y - t.h * 0.68);
        bctx.stroke();
        const r = t.w * 0.38;
        for (const [lx, ly, lr] of [
          [t.x, t.y - t.h * 0.76, r],
          [t.x - r * 0.65, t.y - t.h * 0.65, r * 0.8],
          [t.x + r * 0.65, t.y - t.h * 0.65, r * 0.8]
        ]) {
          bctx.fillStyle = t.shade;
          bctx.beginPath();
          bctx.arc(lx, ly, lr, 0, Math.PI * 2);
          bctx.fill();
        }
      } else {
        const tiers = [t.shade, '#193545', '#24485c'];
        for (let i = 0; i < 3; i++) {
          bctx.fillStyle = tiers[i];
          bctx.beginPath();
          bctx.moveTo(t.x, Math.max(t.y - t.h, t.y - (i + 1.35) * (t.h * 0.26)));
          bctx.lineTo(t.x - (t.w * (1 - i * 0.22)) / 2, t.y - i * (t.h * 0.26));
          bctx.lineTo(t.x + (t.w * (1 - i * 0.22)) / 2, t.y - i * (t.h * 0.26));
          bctx.closePath();
          bctx.fill();
        }
      }
    }

    const water = bctx.createLinearGradient(0, lakeY, 0, H);
    water.addColorStop(0, '#1a2d40');
    water.addColorStop(0.4, '#111f2e');
    water.addColorStop(1, '#081018');
    bctx.fillStyle = water;
    bctx.fillRect(0, lakeY, W, H - lakeY);

    // Subtle 2x2 pixel tonal variation across the static background
    for (let py = 0; py < H; py += 2) {
      for (let px = 0; px < W; px += 2) {
        if (Math.random() > 0.55) {
          bctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.05)';
          bctx.fillRect(px, py, 2, 2);
        }
      }
    }

    const drawBackground = () => {
      ctx.drawImage(bgCanvas, 0, 0);

      // Multi-layer clouds in the sky
      for (const c of clouds) {
        c.x += c.speed;
        if (c.x - c.r * 2.5 > W) c.x = -c.r * 2.5;

        if (c.kind === 'cirrus') {
          ctx.save();
          ctx.strokeStyle = 'rgba(203, 213, 225, 0.34)';
          ctx.lineWidth = 2.5;
          ctx.lineCap = 'round';
          for (let s = 0; s < 3; s++) {
            ctx.beginPath();
            ctx.moveTo(c.x - c.r + s * 8, c.y + s * 5);
            ctx.quadraticCurveTo(c.x, c.y - 8 + s * 4, c.x + c.r * 1.1, c.y + s * 6);
            ctx.stroke();
          }
          ctx.restore();
        } else if (c.kind === 'cirrocumulus') {
          ctx.fillStyle = 'rgba(186, 202, 222, 0.4)';
          for (let row = 0; row < 2; row++) {
            for (let col = -2; col <= 2; col++) {
              ctx.beginPath();
              ctx.arc(c.x + col * 11 + row * 5, c.y + row * 8, 5, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        } else if (c.kind === 'altocumulus') {
          ctx.fillStyle = 'rgba(100, 116, 139, 0.56)';
          for (let k = -2; k <= 2; k++) {
            ctx.beginPath();
            ctx.arc(c.x + k * 14, c.y + (k % 2) * 4, 11, 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (c.kind === 'stratus') {
          ctx.fillStyle = 'rgba(38, 58, 82, 0.62)';
          ctx.beginPath();
          ctx.roundRect(c.x - c.r * 1.4, c.y, c.r * 2.8, 16, 8);
          ctx.fill();
        } else {
          ctx.fillStyle = 'rgba(24, 38, 56, 0.85)';
          const puffs = [
            [c.x, c.y, c.r],
            [c.x - c.r * 0.6, c.y + 8, c.r * 0.75],
            [c.x + c.r * 0.65, c.y + 6, c.r * 0.8]
          ];
          for (const [px, py, pr] of puffs) {
            ctx.beginPath();
            ctx.arc(px, py, pr, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      // Distant flying crows in the stormy sky
      ctx.save();
      for (const cw of crows) {
        cw.x += cw.vx;
        cw.y += cw.vy + Math.sin(cw.phase * 0.5) * 0.08;
        cw.phase += cw.flapSpeed;
        if (cw.vx > 0 && cw.x > W + 24) cw.x = -24;
        if (cw.vx < 0 && cw.x < -24) cw.x = W + 24;
        if (cw.y < 20) cw.y = 20;
        if (cw.y > lakeY - 22) cw.y = lakeY - 22;

        const flap = Math.sin(cw.phase) * 5.5;
        ctx.save();
        ctx.translate(cw.x, cw.y);
        ctx.scale((cw.vx >= 0 ? 1 : -1) * cw.scale, cw.scale);

        // Dark crow body & head
        ctx.fillStyle = '#090d14';
        ctx.beginPath();
        ctx.ellipse(0, 0, 4.5, 1.8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(4.2, -0.8, 1.6, 0, Math.PI * 2);
        ctx.fill();

        // Pointed beak
        ctx.beginPath();
        ctx.moveTo(5.4, -1.2);
        ctx.lineTo(7.5, -0.5);
        ctx.lineTo(5.4, 0.2);
        ctx.closePath();
        ctx.fill();

        // Flapping wings
        ctx.strokeStyle = '#090d14';
        ctx.lineWidth = 1.6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-1, -0.5);
        ctx.quadraticCurveTo(-5, -4 - flap, -10, -1 - flap * 1.15);
        ctx.moveTo(1, -0.5);
        ctx.quadraticCurveTo(4, -4 - flap, 8, -1.5 - flap * 1.1);
        ctx.stroke();

        ctx.restore();
      }
      ctx.restore();

      // Rare lightning bolt
      if (lightningFlash <= 0 && Math.random() > 0.9965) {
        lightningFlash = 8;
        let lx = 80 + Math.random() * (W - 160);
        let ly = 45;
        lightningBolt = [{ x: lx, y: ly }];
        while (ly < lakeY - 10) {
          lx += (Math.random() - 0.5) * 44;
          ly += 18 + Math.random() * 22;
          lightningBolt.push({ x: lx, y: ly });
        }
      }
      if (lightningFlash > 0) {
        ctx.fillStyle = `rgba(219, 234, 254, ${lightningFlash * 0.035})`;
        ctx.fillRect(0, 0, W, lakeY);
        ctx.save();
        ctx.strokeStyle = '#ffffff';
        ctx.shadowColor = '#93c5fd';
        ctx.shadowBlur = 18;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        lightningBolt.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
        ctx.stroke();
        ctx.restore();
        lightningFlash--;
      }

      // Lake water gradient
      const water = ctx.createLinearGradient(0, lakeY, 0, H);
      water.addColorStop(0, '#1a2d40');
      water.addColorStop(0.4, '#111f2e');
      water.addColorStop(1, '#081018');
      ctx.fillStyle = water;
      ctx.fillRect(0, lakeY, W, H - lakeY);
    };

    const loop = () => {
      if (document.hidden) {
        this.animId = requestAnimationFrame(loop);
        return;
      }
      drawBackground();

      // Expanding elliptical ripples on lake surface
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        ctx.strokeStyle = `rgba(186, 230, 253, ${rp.alpha})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(rp.x, rp.y, rp.r, rp.r * 0.28, 0, 0, Math.PI * 2);
        ctx.stroke();
        rp.r += 0.55;
        rp.alpha -= 0.014;
        if (rp.alpha <= 0 || rp.r >= rp.maxR) {
          ripples.splice(i, 1);
        }
      }

      const drawDrop = (d: (typeof drops)[number]) => {
        if (d.style === 'teardrop') {
          ctx.fillStyle = `rgba(205, 232, 255, ${d.alpha})`;
          ctx.beginPath();
          ctx.arc(d.x, d.y + d.len * 0.6, d.width * 1.15, 0, Math.PI * 2);
          ctx.moveTo(d.x - d.width * 1.1, d.y + d.len * 0.55);
          ctx.lineTo(d.x - d.vx * 0.8, d.y);
          ctx.lineTo(d.x + d.width * 1.1, d.y + d.len * 0.55);
          ctx.fill();
        } else if (d.style === 'mist') {
          ctx.fillStyle = `rgba(186, 220, 255, ${d.alpha * 0.75})`;
          ctx.beginPath();
          ctx.arc(d.x, d.y, d.width * 0.9, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.strokeStyle = `rgba(186, 220, 255, ${d.alpha})`;
          ctx.lineWidth = d.width;
          ctx.beginPath();
          ctx.moveTo(d.x, d.y);
          ctx.lineTo(d.x + d.vx * 1.6, d.y + d.len);
          ctx.stroke();
        }
      };

      // Far & mid-ground rain
      for (const d of drops) {
        if (d.layer < 2) drawDrop(d);
        d.y += d.vy;
        d.x += d.vx;

        if (d.y >= Math.min(H, d.landY)) {
          if (d.y >= lakeY && ripples.length < 170 && Math.random() > 0.5) {
            ripples.push({
              x: d.x,
              y: Math.min(H - 6, Math.max(lakeY + 4, d.y)),
              r: 2,
              maxR: 14 + d.layer * 6 + Math.random() * 10,
              alpha: 0.45
            });
          }
          d.y = 35 + Math.random() * 45;
          d.x = Math.random() * W;
        }
      }

      // Foreground scattered trees, great trees & bottom-half objects
      drawBottomObjects();
      for (const t of fgTrees) {
        drawTree(t, true);
      }
      for (const gt of greatTrees) {
        drawGreatTree(gt);
      }

      // Foreground close-up rain (in front of trees, reaching bottom of page)
      for (const d of drops) {
        if (d.layer === 2) drawDrop(d);
      }

      // Glowing lightning bugs hovering near the trees and shoreline
      for (const f of fireflies) {
        f.phase += f.pulseSpeed;
        f.x += f.vx + Math.sin(f.phase * 0.7) * 0.25;
        f.y += f.vy + Math.cos(f.phase * 0.6) * 0.2;
        if (f.x < 10) f.x = W - 10;
        if (f.x > W - 10) f.x = 10;
        if (f.y < Math.max(30, lakeY - 80)) f.y = H - 20;
        if (f.y > H - 12) f.y = Math.max(40, lakeY - 70);

        const glow = Math.max(0.08, (Math.sin(f.phase) + 1) * 0.5);
        ctx.save();
        ctx.globalAlpha = glow;
        const halo = ctx.createRadialGradient(f.x, f.y, 1, f.x, f.y, 10);
        halo.addColorStop(0, '#fef08a');
        halo.addColorStop(0.4, 'rgba(190, 242, 100, 0.55)');
        halo.addColorStop(1, 'rgba(190, 242, 100, 0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(f.x, f.y, 10, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(f.x, f.y, 1.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      this.animId = requestAnimationFrame(loop);
    };
    this.animId = requestAnimationFrame(loop);
  }

  ngOnDestroy(): void {
    if (typeof window === 'undefined') return;
    cancelAnimationFrame(this.animId);
  }
}
