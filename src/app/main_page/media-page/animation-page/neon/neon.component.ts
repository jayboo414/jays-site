import { AfterViewInit, Component, ElementRef, OnDestroy, ViewChild } from '@angular/core';

@Component({
  selector: 'app-neon',
  standalone: true,
  templateUrl: './neon.component.html',
  styleUrl: './neon.component.scss'
})
export class NeonComponent implements AfterViewInit, OnDestroy {
  @ViewChild('neonCanvas') canvasRef?: ElementRef<HTMLCanvasElement>;
  private animId = 0;

  ngAfterViewInit(): void {
    if (typeof window === 'undefined') return;
    const canvas = this.canvasRef?.nativeElement;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = (canvas.width = canvas.clientWidth || window.innerWidth);
    const H = (canvas.height = canvas.clientHeight || window.innerHeight);

    // Infinite terminal code columns
    const colW = 16;
    const cols = Math.ceil(W / colW);
    const drops = Array.from({ length: cols }, () => Math.random() * H);
    const chars = '01ABCDEF{}[]()<>;=+-*/#$%@!&|~^';

    // 4 random spaces with small recurring Conway's Game of Life pattern animations
    const lifePatterns: number[][][][] = [
      // Blinker (2 frames)
      [
        [[0, 1, 0], [0, 1, 0], [0, 1, 0]],
        [[0, 0, 0], [1, 1, 1], [0, 0, 0]]
      ],
      // Toad (2 frames)
      [
        [[0, 1, 1, 1], [1, 1, 1, 0]],
        [[0, 0, 1, 0], [1, 0, 0, 1], [1, 0, 0, 1], [0, 1, 0, 0]]
      ],
      // Beacon (2 frames)
      [
        [[1, 1, 0, 0], [1, 1, 0, 0], [0, 0, 1, 1], [0, 0, 1, 1]],
        [[1, 1, 0, 0], [1, 0, 0, 0], [0, 0, 0, 1], [0, 0, 1, 1]]
      ],
      // Glider-like 4-frame cycle
      [
        [[0, 1, 0], [0, 0, 1], [1, 1, 1]],
        [[1, 0, 1], [0, 1, 1], [0, 1, 0]],
        [[0, 0, 1], [1, 0, 1], [0, 1, 1]],
        [[1, 0, 0], [0, 1, 1], [1, 1, 0]]
      ]
    ];

    const lifeSpots = Array.from({ length: 36 }, (_, i) => ({
      x: 20 + Math.random() * (W - 60),
      y: 20 + Math.random() * (H - 60),
      frames: lifePatterns[i % lifePatterns.length],
      color: ['#00ff66', '#00f5d4', '#ffbe0b', '#f72585'][i % 4]
    }));

    // Flying flamingos and swans only
    const birds = Array.from({ length: 8 }, (_, i) => ({
      type: (i % 2 === 0 ? 'flamingo' : 'swan') as 'flamingo' | 'swan',
      x: i % 2 === 0 ? -80 - i * 140 : W + 80 + i * 140,
      y: 45 + (i % 4) * 55,
      vx: i % 2 === 0 ? 2.6 + (i % 3) * 0.5 : -(2.4 + (i % 3) * 0.5),
      phase: Math.random() * Math.PI * 2
    }));

    // 9 rainbow colored kitties dashing around in random directions
    const kittyColors = [
      '#ff0055',
      '#ff6b00',
      '#ffd60a',
      '#00ff66',
      '#00f5d4',
      '#00bbf9',
      '#7209b7',
      '#f72585',
      '#ff99c8'
    ];
    const kitties = kittyColors.map((color) => {
      const ang = Math.random() * Math.PI * 2;
      const spd = 4.2 + Math.random() * 3.2;
      return {
        x: 60 + Math.random() * Math.max(80, W - 120),
        y: 60 + Math.random() * Math.max(80, H - 120),
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        color,
        dashTimer: 40 + Math.floor(Math.random() * 90),
        trail: [] as Array<{ x: number; y: number }>
      };
    });

    // Spinning stop signs
    const stopSigns = Array.from({ length: 4 }, (_, i) => ({
      x: (W / 5) * (i + 1),
      y: 90 + (i % 2) * Math.max(120, H * 0.45),
      vx: (i % 2 === 0 ? 1 : -1) * (0.7 + Math.random() * 0.6),
      vy: (i % 3 === 0 ? 0.6 : -0.6),
      rot: Math.random() * Math.PI * 2,
      spin: (i % 2 === 0 ? 1 : -1) * (0.04 + Math.random() * 0.03),
      r: 26
    }));

    // Fat bumble bees
    const bumbleBees = Array.from({ length: 5 }, (_, i) => ({
      x: Math.random() * W,
      y: 70 + Math.random() * Math.max(100, H - 140),
      vx: (i % 2 === 0 ? 1 : -1) * (1.8 + Math.random() * 1.1),
      phase: Math.random() * Math.PI * 2
    }));

    // Rolling koalas
    const koalas = Array.from({ length: 4 }, (_, i) => ({
      x: 80 + Math.random() * Math.max(100, W - 160),
      y: 90 + Math.random() * Math.max(100, H - 180),
      vx: (i % 2 === 0 ? 1 : -1) * (2.0 + Math.random() * 1.2),
      vy: (i % 3 === 0 ? 1 : -1) * (1.1 + Math.random() * 0.8),
      rot: Math.random() * Math.PI * 2
    }));

    // Flashing background news stories
    const newsHeadlines = [
      'BREAKING: GIANT CHICKEN SPOTTED ON NEON GRID',
      'ALERT: 9 RAINBOW KITTIES EXCEED SPEED LIMIT',
      'TRAFFIC: STOP SIGNS SPINNING OUT OF CONTROL',
      'WEATHER: FRACTAL LIGHTNING & AUTUMN LEAVES',
      'LIVE: SALSA DANCERS UNDEFEATED ON HORIZON',
      'TECH: TERMINAL CODE OVERFLOW IN SECTOR 7G',
      'SPORTS: PIXEL BATTER HITS 400TH HOME RUN',
      'SKY WATCH: FLOATING LANTERNS LIGHT THE NIGHT'
    ];
    const newsFlashes = Array.from({ length: 3 }, (_, i) => ({
      text: newsHeadlines[(i * 3) % newsHeadlines.length],
      x: 30 + (i % 2) * Math.max(60, W * 0.36),
      y: 36 + i * Math.max(65, H * 0.16),
      timer: 50 + i * 45,
      idx: i * 3,
      color: ['#f72585', '#00f5d4', '#ffbe0b'][i % 3]
    }));

    // Floating sky lanterns
    const lanternPalettes = [
      { body: '#ff7b00', glow: '#ff9e00', rim: '#ffd166' },
      { body: '#ff4d6d', glow: '#ff758f', rim: '#ffb3c1' },
      { body: '#f59e0b', glow: '#fbbf24', rim: '#fef08a' },
      { body: '#fb7185', glow: '#fda4af', rim: '#ffe4e6' }
    ];
    const lanterns = Array.from({ length: 16 }, (_, i) => ({
      x: Math.random() * W,
      y: Math.random() * H,
      vy: 0.45 + Math.random() * 0.55,
      swayAmp: 10 + Math.random() * 14,
      phase: Math.random() * Math.PI * 2,
      scale: 0.75 + Math.random() * 0.55,
      pal: lanternPalettes[i % lanternPalettes.length]
    }));

    // Giant neon chicken
    const giantChicken = {
      x: W * 0.72,
      y: Math.max(150, H * 0.68),
      vx: -1.45,
      walkPhase: 0,
      cluckTimer: 0
    };

    const drawBird = (b: (typeof birds)[number]) => {
      const flap = Math.sin(b.phase) * 14;
      ctx.save();
      ctx.translate(b.x, b.y);
      if (b.vx < 0) ctx.scale(-1, 1);

      if (b.type === 'flamingo') {
        // Trailing legs
        ctx.strokeStyle = '#f472b6';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-8, 2);
        ctx.lineTo(-28, 6);
        ctx.stroke();

        // Pink body & curved neck
        ctx.fillStyle = '#fb7185';
        ctx.beginPath();
        ctx.ellipse(0, 0, 14, 6, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#fb7185';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(10, -1);
        ctx.bezierCurveTo(22, -10, 26, -2, 32, -4);
        ctx.stroke();

        // Hooked beak
        ctx.fillStyle = '#1e293b';
        ctx.beginPath();
        ctx.moveTo(32, -4);
        ctx.lineTo(38, -1);
        ctx.lineTo(34, 2);
        ctx.closePath();
        ctx.fill();

        // Flapping wing
        ctx.fillStyle = '#f43f5e';
        ctx.beginPath();
        ctx.moveTo(-4, -2);
        ctx.quadraticCurveTo(2, -18 + flap, 10, -2);
        ctx.closePath();
        ctx.fill();
      } else {
        // Swan: white body & graceful S-neck
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath();
        ctx.ellipse(0, 0, 16, 7, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#f8fafc';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(12, -1);
        ctx.bezierCurveTo(20, -14, 26, -6, 30, -8);
        ctx.stroke();

        // Orange beak
        ctx.fillStyle = '#fb923c';
        ctx.beginPath();
        ctx.moveTo(30, -8);
        ctx.lineTo(36, -6);
        ctx.lineTo(30, -4);
        ctx.closePath();
        ctx.fill();

        // Flapping white wing
        ctx.fillStyle = '#e2e8f0';
        ctx.beginPath();
        ctx.moveTo(-6, -2);
        ctx.quadraticCurveTo(2, -20 + flap, 11, -2);
        ctx.closePath();
        ctx.fill();
      }

      ctx.restore();
    };

    // Realistic falling leaves floating back and forth horizontally
    const leafColors = [
      ['#b91c1c', '#ef4444'],
      ['#c2410c', '#f97316'],
      ['#b45309', '#f59e0b'],
      ['#9a3412', '#ea580c']
    ];
    const leaves = Array.from({ length: 24 }, (_, i) => ({
      x: Math.random() * W,
      y: Math.random() * H,
      vy: 0.9 + Math.random() * 1.1,
      swayAmp: 22 + Math.random() * 28,
      swayFreq: 0.02 + Math.random() * 0.02,
      phase: Math.random() * Math.PI * 2,
      rot: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.04,
      size: 10 + Math.random() * 8,
      colors: leafColors[i % leafColors.length]
    }));

    const drawLeaf = (l: (typeof leaves)[number]) => {
      const s = l.size;
      const flutter = 0.55 + 0.45 * Math.cos(l.phase * 1.7);
      ctx.save();
      ctx.translate(l.x + Math.sin(l.phase) * l.swayAmp, l.y);
      ctx.rotate(l.rot + Math.sin(l.phase) * 0.45);
      ctx.scale(1, flutter);

      const grad = ctx.createLinearGradient(-s, -s, s, s);
      grad.addColorStop(0, l.colors[0]);
      grad.addColorStop(1, l.colors[1]);
      ctx.fillStyle = grad;

      ctx.beginPath();
      ctx.moveTo(0, -s);
      ctx.bezierCurveTo(s * 0.9, -s * 0.4, s * 0.85, s * 0.5, 0, s);
      ctx.bezierCurveTo(-s * 0.85, s * 0.5, -s * 0.9, -s * 0.4, 0, -s);
      ctx.fill();

      // Stem & midrib vein
      ctx.strokeStyle = 'rgba(69, 26, 3, 0.7)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.85);
      ctx.lineTo(0, s * 1.25);
      ctx.moveTo(0, -s * 0.25);
      ctx.lineTo(s * 0.4, -s * 0.45);
      ctx.moveTo(0, s * 0.15);
      ctx.lineTo(-s * 0.4, -s * 0.05);
      ctx.stroke();

      ctx.restore();
    };

    const drawLifeSpots = () => {
      const cell = 6;
      for (const spot of lifeSpots) {
        const frame = spot.frames[Math.floor(tick / 4) % spot.frames.length];
        ctx.fillStyle = spot.color;
        for (let r = 0; r < frame.length; r++) {
          for (let c = 0; c < frame[r].length; c++) {
            if (frame[r][c]) {
              ctx.fillRect(spot.x + c * cell, spot.y + r * cell, cell - 1, cell - 1);
            }
          }
        }
      }
    };

    const drawSalsaDancers = () => {
      const p = 5;
      const sway = Math.round(Math.sin(tick * 0.14) * 6);
      const step = Math.floor(tick / 10) % 2;
      const cx = Math.floor(W / 2) + sway;
      const cy = Math.floor(H * 0.48);

      // Dancer 1 (left, white shirt & dark pants)
      const d1x = cx - 9 * p;
      ctx.fillStyle = '#1e293b'; // hair
      ctx.fillRect(d1x + p, cy - p, 3 * p, p);
      ctx.fillStyle = '#fde68a'; // head
      ctx.fillRect(d1x + p, cy, 3 * p, 2 * p);
      ctx.fillStyle = '#f8fafc'; // shirt
      ctx.fillRect(d1x + p, cy + 2 * p, 3 * p, 4 * p);
      ctx.fillRect(d1x + 4 * p, cy + 2 * p, 3 * p, p); // extended arm
      ctx.fillStyle = '#0f172a'; // pants
      ctx.fillRect(d1x + (step ? 0 : p), cy + 6 * p, p, 3 * p);
      ctx.fillRect(d1x + (step ? 3 * p : 2 * p), cy + 6 * p, p, 3 * p);

      // Dancer 2 (right, red salsa dress)
      const d2x = cx + 2 * p;
      ctx.fillStyle = '#451a03'; // hair
      ctx.fillRect(d2x + p, cy - p, 3 * p, 2 * p);
      ctx.fillStyle = '#fde68a'; // head
      ctx.fillRect(d2x + p, cy, 2 * p, 2 * p);
      ctx.fillStyle = '#f72585'; // salsa dress
      ctx.fillRect(d2x + p, cy + 2 * p, 3 * p, 3 * p);
      ctx.fillRect(d2x, cy + 5 * p, 5 * p, 2 * p);
      ctx.fillRect(d2x - 2 * p, cy + 2 * p, 3 * p, p); // joined arm
      ctx.fillStyle = '#fde68a'; // legs
      ctx.fillRect(d2x + (step ? p : 0), cy + 7 * p, p, 2 * p);
      ctx.fillRect(d2x + (step ? 3 * p : 4 * p), cy + 7 * p, p, 2 * p);
    };

    // Pixelated baseball player & diagonal baseballs
    const baseballs: { x: number; y: number; vx: number; vy: number }[] = [];

    const drawPixelBatter = (swinging: boolean) => {
      const p = 5;
      const bx = 24;
      const by = H - 15 * p;
      // Cap
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(bx + p, by, 4 * p, p);
      ctx.fillRect(bx + 2 * p, by - p, 3 * p, p);
      // Head
      ctx.fillStyle = '#fde68a';
      ctx.fillRect(bx + p, by + p, 3 * p, 2 * p);
      // Jersey
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(bx + p, by + 3 * p, 3 * p, 4 * p);
      // Pants & shoes
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(bx + p, by + 7 * p, p, 3 * p);
      ctx.fillRect(bx + 3 * p, by + 7 * p, p, 3 * p);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(bx + p, by + 10 * p, 2 * p, p);
      ctx.fillRect(bx + 3 * p, by + 10 * p, 2 * p, p);
      // Bat (cocked vs swung)
      ctx.fillStyle = '#d97706';
      if (swinging) {
        ctx.fillRect(bx + 4 * p, by + 3 * p, 6 * p, p);
      } else {
        ctx.fillRect(bx, by + p, p, 4 * p);
      }
    };

    const drawPixelBaseball = (x: number, y: number) => {
      const p = 4;
      const bx = Math.floor(x);
      const by = Math.floor(y);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(bx + p, by, 3 * p, 5 * p);
      ctx.fillRect(bx, by + p, 5 * p, 3 * p);
      // Red stitching
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(bx + p, by + p, p, p);
      ctx.fillRect(bx + 2 * p, by + 2 * p, p, p);
      ctx.fillRect(bx + 3 * p, by + 3 * p, p, p);
    };

    // Pixel penguins sliding horizontally
    const penguins = Array.from({ length: 5 }, (_, i) => ({
      x: -60 - i * 220,
      y: H * 0.62 + (i % 3) * 44,
      speed: 3.5 + (i % 3) * 1.4
    }));

    // Musical notes flying across a staff bar
    const staffY = H * 0.28;
    const noteSymbols = ['♪', '♫', '♩', '♬'];
    const notes = Array.from({ length: 12 }, (_, i) => ({
      x: W + i * 110,
      line: i % 5,
      speed: 4.2 + (i % 2) * 1.2,
      symbol: noteSymbols[i % noteSymbols.length],
      color: ['#00f5d4', '#f72585', '#ffbe0b', '#b7ffd8'][i % 4]
    }));

    const drawPixelPenguin = (x: number, y: number) => {
      const p = 4; // crisp pixel block size
      const px = Math.floor(x);
      const py = Math.floor(y);
      // Black body (sliding on belly)
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(px, py, 9 * p, 4 * p);
      ctx.fillRect(px + 7 * p, py - 2 * p, 3 * p, 3 * p); // head
      // White belly & eye
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(px + p, py + 2 * p, 6 * p, 2 * p);
      ctx.fillRect(px + 8 * p, py - p, p, p);
      // Orange beak & feet
      ctx.fillStyle = '#fb923c';
      ctx.fillRect(px + 10 * p, py - p, 2 * p, p);
      ctx.fillRect(px - p, py + 2 * p, p, 2 * p);
    };

    const S = 0.4; // Half speed overall
    let tick = 0;

    const drawFractalLightning = (
      x1: number,
      y1: number,
      x2: number,
      y2: number,
      disp: number,
      depth: number,
      color: string
    ) => {
      if (depth <= 0) {
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
        return;
      }
      const midX = (x1 + x2) / 2 + (Math.random() - 0.5) * disp;
      const midY = (y1 + y2) / 2 + (Math.random() - 0.5) * disp;
      drawFractalLightning(x1, y1, midX, midY, disp * 0.55, depth - 1, color);
      drawFractalLightning(midX, midY, x2, y2, disp * 0.55, depth - 1, color);
      if (depth > 2 && Math.random() > 0.65) {
        drawFractalLightning(
          midX,
          midY,
          midX + (Math.random() - 0.5) * disp * 1.4,
          midY + Math.random() * disp,
          disp * 0.45,
          depth - 2,
          color
        );
      }
    };

    const loop = () => {
      if (document.hidden) {
        this.animId = requestAnimationFrame(loop);
        return;
      }
      tick += S;
      ctx.fillStyle = 'rgba(5, 3, 12, 0.28)';
      ctx.fillRect(0, 0, W, H);

      // 1. Infinite green terminal code in background
      ctx.font = 'bold 22px monospace';
      for (let i = 0; i < cols; i++) {
        const ch = chars[Math.floor(Math.random() * chars.length)];
        ctx.fillStyle = Math.random() > 0.85 ? '#b7ffd8' : 'rgba(0, 255, 102, 0.68)';
        ctx.fillText(ch, i * colW, drops[i]);
        drops[i] += 22 * S;
        if (drops[i] > H && Math.random() > 0.72) {
          drops[i] = 0;
        }
      }

      // 1b. Flashing news stories in the background
      ctx.save();
      for (const nf of newsFlashes) {
        nf.timer -= S;
        if (nf.timer <= 0) {
          nf.idx = (nf.idx + 1) % newsHeadlines.length;
          nf.text = newsHeadlines[nf.idx];
          nf.x = 24 + Math.random() * Math.max(40, W - 460);
          nf.y = 32 + Math.random() * Math.max(60, H * 0.45);
          nf.timer = 110 + Math.floor(Math.random() * 80);
        }
        const blink = Math.sin(tick * 0.35 + nf.idx) > -0.35;
        if (!blink) continue;

        ctx.font = 'bold 13px monospace';
        const textW = ctx.measureText(nf.text).width;
        const boxW = Math.min(W - 32, textW + 106);
        const boxH = 26;

        ctx.globalAlpha = 0.28;
        ctx.fillStyle = '#09090b';
        ctx.fillRect(nf.x, nf.y, boxW, boxH);

        ctx.globalAlpha = 0.55;
        ctx.strokeStyle = nf.color;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(nf.x, nf.y, boxW, boxH);

        // Flashing "NEWS" tag
        ctx.fillStyle = nf.color;
        ctx.fillRect(nf.x + 4, nf.y + 4, 48, 18);
        ctx.fillStyle = '#09090b';
        ctx.font = 'bold 11px monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('NEWS', nf.x + 28, nf.y + 13);

        ctx.fillStyle = '#f8fafc';
        ctx.font = 'bold 12px monospace';
        ctx.textAlign = 'left';
        ctx.fillText(nf.text, nf.x + 60, nf.y + 13, Math.max(40, boxW - 68));
      }
      ctx.restore();

      // 2. Moving neon grid on the bottom
      const horizon = H * 0.54;
      ctx.strokeStyle = '#00f5d4';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, horizon);
      ctx.lineTo(W, horizon);
      ctx.stroke();

      const offset = (tick * 1.8) % 24;
      ctx.strokeStyle = '#f72585';
      ctx.lineWidth = 1.5;
      for (let i = 0; i < 10; i++) {
        const t = (i * 24 + offset) / 240;
        const gy = horizon + Math.pow(t, 1.8) * (H - horizon);
        if (gy < H) {
          ctx.beginPath();
          ctx.moveTo(0, gy);
          ctx.lineTo(W, gy);
          ctx.stroke();
        }
      }
      ctx.strokeStyle = 'rgba(0, 245, 212, 0.5)';
      for (let gx = -10; gx <= 10; gx++) {
        ctx.beginPath();
        ctx.moveTo(W / 2 + gx * 35, horizon);
        ctx.lineTo(W / 2 + gx * 140, H);
        ctx.stroke();
      }

      // 3. Ultra HD laser lights
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const laserColors = ['#00f5d4', '#f72585', '#ffbe0b', '#9b5de5'];
      for (let i = 0; i < 6; i++) {
        const originX = (W / 5) * i;
        const originY = i % 2 === 0 ? 0 : H;
        const angle = Math.sin(tick * 0.04 + i * 1.3) * 1.1 + (originY === 0 ? Math.PI / 2 : -Math.PI / 2);
        const targetX = originX + Math.cos(angle) * W * 1.4;
        const targetY = originY + Math.sin(angle) * H * 1.4;

        ctx.strokeStyle = laserColors[i % laserColors.length];
        ctx.shadowColor = laserColors[i % laserColors.length];
        ctx.shadowBlur = 18;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(originX, originY);
        ctx.lineTo(targetX, targetY);
        ctx.stroke();
      }

      // 4. Flashing fractal lightning (non-pixel-art)
      if (Math.random() > 0.78) {
        const lx = Math.random() * W;
        const lColor = Math.random() > 0.5 ? '#7dd3fc' : '#f0abfc';
        ctx.strokeStyle = '#ffffff';
        ctx.shadowColor = lColor;
        ctx.shadowBlur = 22;
        ctx.lineWidth = 2;
        drawFractalLightning(lx, 0, lx + (Math.random() - 0.5) * 260, horizon + 40, 110, 5, lColor);
      }
      ctx.restore();

      // 5. Musical notes on a staff bar flying across the screen
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
      ctx.lineWidth = 1.5;
      for (let l = 0; l < 5; l++) {
        const ly = staffY + l * 12;
        ctx.beginPath();
        ctx.moveTo(0, ly);
        ctx.lineTo(W, ly);
        ctx.stroke();
      }
      ctx.font = 'bold 30px sans-serif';
      for (const n of notes) {
        n.x -= n.speed * S;
        if (n.x < -40) n.x = W + 40;
        ctx.fillStyle = n.color;
        ctx.fillText(n.symbol, n.x, staffY + n.line * 12 + 6);
      }

      // 6. Pixel penguins sliding across the screen
      for (const p of penguins) {
        p.x += p.speed * S;
        if (p.x > W + 60) p.x = -60;
        drawPixelPenguin(p.x, p.y);
      }

      // 7. Pixelated baseball player in bottom-left corner hitting large pixel baseballs diagonally
      const swingFrame = Math.floor(tick) % 45;
      const swinging = swingFrame < 10;
      if (swingFrame === 2 && Math.floor(tick - S) % 45 !== 2) {
        baseballs.push({
          x: 74,
          y: H - 62,
          vx: 8.5 + Math.random() * 2.5,
          vy: -(5.5 + Math.random() * 2)
        });
      }
      drawPixelBatter(swinging);
      for (let i = baseballs.length - 1; i >= 0; i--) {
        const b = baseballs[i];
        b.x += b.vx * S;
        b.y += b.vy * S;
        drawPixelBaseball(b.x, b.y);
        if (b.x > W + 40 || b.y < -40) {
          baseballs.splice(i, 1);
        }
      }

      // 8. Two pixel salsa dancers in the middle of the screen
      drawSalsaDancers();

      // 9. 4 recurring Conway's Game of Life pattern animations
      drawLifeSpots();

      // 10. Realistic falling leaves floating back and forth horizontally
      for (const l of leaves) {
        l.y += l.vy * S;
        l.phase += l.swayFreq * S;
        l.rot += l.rotSpeed * S;
        if (l.y > H + 30) {
          l.y = -30;
          l.x = Math.random() * W;
        }
        drawLeaf(l);
      }

      // 11. Flying flamingos and swans only
      for (const b of birds) {
        b.x += b.vx * S;
        b.phase += 0.18 * S;
        if (b.vx > 0 && b.x > W + 80) b.x = -80;
        if (b.vx < 0 && b.x < -80) b.x = W + 80;
        drawBird(b);
      }

      // 12. 9 rainbow kitties dashing around in random directions
      for (const k of kitties) {
        k.trail.push({ x: k.x, y: k.y });
        if (k.trail.length > 8) k.trail.shift();

        k.dashTimer--;
        if (k.dashTimer <= 0) {
          const ang = Math.random() * Math.PI * 2;
          const spd = 4.2 + Math.random() * 3.5;
          k.vx = Math.cos(ang) * spd;
          k.vy = Math.sin(ang) * spd;
          k.dashTimer = 35 + Math.floor(Math.random() * 85);
        }

        k.x += k.vx * S;
        k.y += k.vy * S;
        if (k.x < 24) { k.x = 24; k.vx = Math.abs(k.vx); }
        if (k.x > W - 24) { k.x = W - 24; k.vx = -Math.abs(k.vx); }
        if (k.y < 24) { k.y = 24; k.vy = Math.abs(k.vy); }
        if (k.y > H - 24) { k.y = H - 24; k.vy = -Math.abs(k.vy); }

        ctx.save();
        for (let t = 0; t < k.trail.length; t++) {
          ctx.globalAlpha = ((t + 1) / k.trail.length) * 0.35;
          ctx.fillStyle = k.color;
          ctx.beginPath();
          ctx.arc(k.trail[t].x, k.trail[t].y, 6, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
        ctx.translate(k.x, k.y);
        ctx.scale(k.vx >= 0 ? 1 : -1, 1);
        ctx.shadowColor = k.color;
        ctx.shadowBlur = 12;
        ctx.fillStyle = k.color;
        // Kitty body & swishing tail
        ctx.beginPath();
        ctx.ellipse(-2, 4, 11, 7, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = k.color;
        ctx.beginPath();
        ctx.moveTo(-12, 3);
        ctx.quadraticCurveTo(-20, -6 + Math.sin(tick * 0.25) * 5, -16, -10);
        ctx.stroke();
        // Kitty head & pointy ears
        ctx.beginPath();
        ctx.arc(8, -2, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(2, -7); ctx.lineTo(4, -15); ctx.lineTo(8, -9);
        ctx.moveTo(8, -9); ctx.lineTo(12, -15); ctx.lineTo(14, -7);
        ctx.fill();
        // Eyes
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#09090b';
        ctx.fillRect(6, -4, 2, 2);
        ctx.fillRect(11, -4, 2, 2);
        ctx.restore();
      }

      // 13. Spinning stop signs
      for (const s of stopSigns) {
        s.x += s.vx * S;
        s.y += s.vy * S;
        s.rot += s.spin * S;
        if (s.x < 40 || s.x > W - 40) s.vx *= -1;
        if (s.y < 40 || s.y > H - 40) s.vy *= -1;

        ctx.save();
        ctx.translate(s.x, s.y);
        ctx.rotate(s.rot);
        ctx.shadowColor = '#ef4444';
        ctx.shadowBlur = 14;
        ctx.fillStyle = '#dc2626';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI) / 4 + Math.PI / 8;
          const px = Math.cos(a) * s.r;
          const py = Math.sin(a) * s.r;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 12px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('STOP', 0, 1);
        ctx.restore();
      }

      // 14. Fat bumble bees
      for (const bee of bumbleBees) {
        bee.phase += 0.22 * S;
        bee.x += bee.vx * S;
        const by = bee.y + Math.sin(bee.phase * 0.5) * 18;
        if (bee.vx > 0 && bee.x > W + 40) bee.x = -40;
        if (bee.vx < 0 && bee.x < -40) bee.x = W + 40;

        ctx.save();
        ctx.translate(bee.x, by);
        ctx.scale(bee.vx >= 0 ? 1 : -1, 1);
        // Fluttering wings
        const wingY = Math.sin(bee.phase * 2.5) * 4;
        ctx.fillStyle = 'rgba(224, 242, 254, 0.78)';
        ctx.beginPath();
        ctx.ellipse(-2, -12 + wingY, 7, 10, -0.25, 0, Math.PI * 2);
        ctx.ellipse(4, -11 - wingY, 6, 9, 0.25, 0, Math.PI * 2);
        ctx.fill();
        // Chubby round yellow body + black stripes
        ctx.shadowColor = '#facc15';
        ctx.shadowBlur = 10;
        ctx.fillStyle = '#ffd60a';
        ctx.beginPath();
        ctx.ellipse(0, 0, 15, 12, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#18181b';
        ctx.fillRect(-7, -10, 4, 20);
        ctx.fillRect(0, -11, 4, 22);
        // Stinger & eye
        ctx.beginPath();
        ctx.moveTo(-15, 0);
        ctx.lineTo(-20, -2);
        ctx.lineTo(-20, 2);
        ctx.fill();
        ctx.fillRect(10, -4, 3, 3);
        ctx.restore();
      }

      // 15. Rolling koalas
      for (const ko of koalas) {
        ko.x += ko.vx * S;
        ko.y += ko.vy * S;
        ko.rot += ko.vx * 0.045 * S;
        if (ko.x < 30 || ko.x > W - 30) ko.vx *= -1;
        if (ko.y < 30 || ko.y > H - 30) ko.vy *= -1;

        ctx.save();
        ctx.translate(ko.x, ko.y);
        ctx.rotate(ko.rot);
        ctx.shadowColor = '#94a3b8';
        ctx.shadowBlur = 10;
        // Fluffy ears
        ctx.fillStyle = '#94a3b8';
        ctx.beginPath();
        ctx.arc(-11, -10, 7, 0, Math.PI * 2);
        ctx.arc(11, -10, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#e2e8f0';
        ctx.beginPath();
        ctx.arc(-11, -10, 3.5, 0, Math.PI * 2);
        ctx.arc(11, -10, 3.5, 0, Math.PI * 2);
        ctx.fill();
        // Round koala ball body/head
        ctx.fillStyle = '#94a3b8';
        ctx.beginPath();
        ctx.arc(0, 0, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
        // Big dark oval nose & eyes
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.ellipse(0, 1, 3.5, 5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(-7, -4, 3, 3);
        ctx.fillRect(4, -4, 3, 3);
        ctx.restore();
      }

      // 16. Floating sky lanterns
      for (const lan of lanterns) {
        lan.y -= lan.vy * S;
        lan.phase += 0.025 * S;
        if (lan.y < -45) {
          lan.y = H + 35;
          lan.x = Math.random() * W;
        }
        const lx = lan.x + Math.sin(lan.phase) * lan.swayAmp;
        const sc = lan.scale;

        ctx.save();
        ctx.translate(lx, lan.y);
        ctx.scale(sc, sc);
        ctx.shadowColor = lan.pal.glow;
        ctx.shadowBlur = 18;

        // Warm paper lantern body (tapered trapezoid/oval)
        const lGrad = ctx.createLinearGradient(0, -18, 0, 14);
        lGrad.addColorStop(0, lan.pal.body);
        lGrad.addColorStop(0.65, lan.pal.glow);
        lGrad.addColorStop(1, lan.pal.rim);
        ctx.fillStyle = lGrad;
        ctx.beginPath();
        ctx.moveTo(-9, -14);
        ctx.quadraticCurveTo(0, -21, 9, -14);
        ctx.lineTo(12, 6);
        ctx.lineTo(7, 13);
        ctx.lineTo(-7, 13);
        ctx.lineTo(-12, 6);
        ctx.closePath();
        ctx.fill();

        // Lantern ribs & bottom rim
        ctx.shadowBlur = 0;
        ctx.strokeStyle = 'rgba(124, 45, 18, 0.35)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(-4, -17);
        ctx.lineTo(-4, 13);
        ctx.moveTo(4, -17);
        ctx.lineTo(4, 13);
        ctx.stroke();

        ctx.strokeStyle = '#78350f';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(-7, 13);
        ctx.lineTo(7, 13);
        ctx.stroke();

        // Flickering inner flame
        const flicker = 2 + Math.sin(tick * 0.45 + lan.phase) * 0.8;
        ctx.fillStyle = '#fef9c3';
        ctx.beginPath();
        ctx.arc(0, 10, flicker, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 17. Giant neon chicken strutting across the scene
      giantChicken.x += giantChicken.vx * S;
      giantChicken.walkPhase += 0.14 * S;
      giantChicken.cluckTimer += S;
      if (giantChicken.x < 95) {
        giantChicken.x = 95;
        giantChicken.vx = Math.abs(giantChicken.vx);
      } else if (giantChicken.x > W - 95) {
        giantChicken.x = W - 95;
        giantChicken.vx = -Math.abs(giantChicken.vx);
      }

      {
        const bob = Math.abs(Math.sin(giantChicken.walkPhase)) * 6;
        const stride = Math.sin(giantChicken.walkPhase) * 14;
        const dir = giantChicken.vx >= 0 ? 1 : -1;

        ctx.save();
        ctx.translate(giantChicken.x, giantChicken.y - bob);
        ctx.scale(dir, 1);

        // Legs & claws
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-12, 34);
        ctx.lineTo(-12 + stride, 62);
        ctx.lineTo(-4 + stride, 64);
        ctx.moveTo(10, 34);
        ctx.lineTo(10 - stride, 62);
        ctx.lineTo(18 - stride, 64);
        ctx.stroke();

        // Giant feathered tail
        ctx.shadowColor = '#00f5d4';
        ctx.shadowBlur = 16;
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath();
        ctx.moveTo(-36, -6);
        ctx.quadraticCurveTo(-74, -44, -64, -12);
        ctx.quadraticCurveTo(-80, -18, -56, 8);
        ctx.quadraticCurveTo(-70, 18, -36, 18);
        ctx.closePath();
        ctx.fill();

        // Plump giant chicken body
        ctx.beginPath();
        ctx.ellipse(-4, 10, 44, 32, -0.1, 0, Math.PI * 2);
        ctx.fill();

        // Neck & head
        ctx.beginPath();
        ctx.ellipse(32, -26, 20, 22, 0.15, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(22, -10, 18, 22, -0.25, 0, Math.PI * 2);
        ctx.fill();

        // Neon red comb on head
        ctx.shadowColor = '#f43f5e';
        ctx.shadowBlur = 14;
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.arc(24, -48, 8, 0, Math.PI * 2);
        ctx.arc(34, -50, 9, 0, Math.PI * 2);
        ctx.arc(44, -45, 7, 0, Math.PI * 2);
        ctx.fill();

        // Red wattle under beak
        ctx.beginPath();
        ctx.ellipse(44, -10, 6, 9, 0.2, 0, Math.PI * 2);
        ctx.fill();

        // Big orange beak
        ctx.shadowColor = '#fb923c';
        ctx.fillStyle = '#f97316';
        ctx.beginPath();
        ctx.moveTo(49, -28);
        ctx.lineTo(68, -22);
        ctx.lineTo(49, -16);
        ctx.closePath();
        ctx.fill();

        // Flapping wing
        const wingFlap = Math.sin(giantChicken.walkPhase * 1.4) * 5;
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#e2e8f0';
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(-8, 10 + wingFlap, 24, 15, -0.15, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Expressive eye
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(40, -30, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(41.5, -31.5, 1.8, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();

        // Periodic neon "BOK!" speech bubble
        if (Math.floor(giantChicken.cluckTimer / 90) % 2 === 0 && giantChicken.cluckTimer % 90 < 40) {
          ctx.save();
          ctx.font = 'bold 16px monospace';
          ctx.fillStyle = '#ffbe0b';
          ctx.shadowColor = '#ffbe0b';
          ctx.shadowBlur = 10;
          ctx.textAlign = 'center';
          ctx.fillText('BOK!!', giantChicken.x + dir * 48, giantChicken.y - bob - 64);
          ctx.restore();
        }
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
