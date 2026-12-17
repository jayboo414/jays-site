import { AfterViewInit, Component, ElementRef, OnDestroy, ViewChild } from '@angular/core';

interface BlackHole {
  x: number;
  y: number;
  r: number;
  life: number;
  maxLife: number;
  spin: number;
}

interface SpaceShip {
  kind: 'rocket' | 'ufo' | 'fighter' | 'freighter';
  x: number;
  y: number;
  vx: number;
  vy: number;
  phase: number;
  scale: number;
}

@Component({
  selector: 'app-galaxy',
  standalone: true,
  templateUrl: './galaxy.component.html',
  styleUrl: './galaxy.component.scss'
})
export class GalaxyComponent implements AfterViewInit, OnDestroy {
  @ViewChild('galaxyCanvas') canvasRef?: ElementRef<HTMLCanvasElement>;
  private animId = 0;

  ngAfterViewInit(): void {
    const canvas = this.canvasRef?.nativeElement;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // 960x540 gives crisp HD detail for the Death Stars & ships while preserving 3x pixel stars
    const W = 960;
    const H = 540;
    const S = 3;
    canvas.width = W;
    canvas.height = H;

    const palette = ['#ffffff', '#a5b4fc', '#f0abfc', '#7dd3fc', '#fde68a', '#fbcfe8'];

    const spawnBgStar = (i: number) => ({
      x: Math.random() * W,
      y: Math.random() * H,
      homeX: 0,
      homeY: 0,
      size: Math.random() > 0.9 ? 4 : Math.random() > 0.72 ? 3 : Math.random() > 0.4 ? 2 : 1,
      phase: Math.random() * Math.PI * 2,
      speed: 0.03 + Math.random() * 0.08,
      color: palette[i % palette.length]
    });

    const bgStars = Array.from({ length: 300 }, (_, i) => {
      const s = spawnBgStar(i);
      s.homeX = s.x;
      s.homeY = s.y;
      return s;
    });

    const stars = Array.from({ length: 540 }, (_, i) => {
      const arm = i % 3;
      const radius = (6 + Math.random() * 82) * S;
      const angle = (arm * Math.PI * 2) / 3 + radius * 0.015 + (Math.random() - 0.5) * 0.55;
      return {
        angle,
        radius,
        baseRadius: radius,
        speed: 0.003 + (1 - radius / (88 * S)) * 0.008,
        size: (Math.random() > 0.88 ? 3 : Math.random() > 0.65 ? 2 : 1) * S,
        color: palette[i % palette.length]
      };
    });

    const milkyWay = Array.from({ length: 340 }, (_, i) => {
      const arm = i % 2;
      const r = (15 + Math.random() * 145) * S;
      const a = arm * Math.PI + r * 0.008 + (Math.random() - 0.5) * 0.8;
      return {
        x: Math.floor(W / 2 + Math.cos(a) * r * 1.3),
        y: Math.floor(H / 2 + Math.sin(a) * r * 0.55),
        size: (Math.random() > 0.5 ? 2 : 1) * S,
        color:
          i % 3 === 0
            ? 'rgba(165, 180, 252, 0.16)'
            : i % 3 === 1
              ? 'rgba(240, 171, 252, 0.13)'
              : 'rgba(125, 211, 252, 0.14)'
      };
    });

    const meteors = Array.from({ length: 14 }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      vx: (3.2 + Math.random() * 2.8) * S,
      vy: (1.4 + Math.random() * 1.6) * S,
      isAsteroid: Math.random() > 0.55
    }));

    // Random black holes that suck in nearby stars
    const createBlackHole = (): BlackHole => {
      const maxLife = 360 + Math.floor(Math.random() * 320);
      return {
        x: 90 + Math.random() * (W - 180),
        y: 80 + Math.random() * (H - 160),
        r: 14 + Math.random() * 10,
        life: maxLife,
        maxLife,
        spin: Math.random() * Math.PI * 2
      };
    };
    const blackHoles: BlackHole[] = [createBlackHole(), createBlackHole()];

    // Busy space traffic fleet (rockets, UFOs, fighters, freighters)
    const shipKinds: SpaceShip['kind'][] = ['rocket', 'ufo', 'fighter', 'freighter'];
    const ships: SpaceShip[] = Array.from({ length: 14 }, (_, i) => {
      const dir = i % 2 === 0 ? 1 : -1;
      const speed = 1.1 + Math.random() * 2.1;
      return {
        kind: shipKinds[i % shipKinds.length],
        x: Math.random() * W,
        y: 28 + Math.random() * (H - 56),
        vx: dir * speed,
        vy: (Math.random() - 0.5) * 0.35,
        phase: Math.random() * Math.PI * 2,
        scale: 0.75 + Math.random() * 0.45
      };
    });

    let tick = 0;

    const drawPlanet = (x: number, y: number, r: number, color: string, ring?: string) => {
      ctx.save();
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x, y, r * S, 0, Math.PI * 2);
      ctx.fill();
      if (ring) {
        ctx.strokeStyle = ring;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.ellipse(x, y, r * S * 1.65, r * S * 0.4, -0.2, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    };

    const drawDeathStar = (x: number, y: number, r: number, dishSide: 1 | -1, pulseOffset: number) => {
      ctx.save();
      ctx.translate(x, y);

      // Subtle outer atmospheric rim glow
      ctx.shadowColor = 'rgba(148, 163, 184, 0.32)';
      ctx.shadowBlur = 18;

      // 3D metallic sphere gradient
      const grad = ctx.createRadialGradient(-r * 0.32, -r * 0.32, r * 0.1, 0, 0, r);
      grad.addColorStop(0, '#e2e8f0');
      grad.addColorStop(0.45, '#94a3b8');
      grad.addColorStop(0.8, '#475569');
      grad.addColorStop(1, '#1e293b');

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      // Clip surface details inside sphere
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.clip();

      // Surface armor paneling lines (latitude & longitude)
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.35)';
      ctx.lineWidth = 1.2;
      for (let lat = -0.7; lat <= 0.7; lat += 0.23) {
        if (Math.abs(lat) < 0.08) continue;
        ctx.beginPath();
        ctx.moveTo(-r, r * lat);
        ctx.lineTo(r, r * lat);
        ctx.stroke();
      }
      for (let lon = -0.6; lon <= 0.6; lon += 0.3) {
        ctx.beginPath();
        ctx.ellipse(0, 0, Math.abs(r * lon) + 4, r, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Equatorial trench
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-r, -3.5, r * 2, 7);
      ctx.fillStyle = 'rgba(226, 232, 240, 0.25)';
      ctx.fillRect(-r, -4.5, r * 2, 1);

      // Micro hangar / city lights
      ctx.fillStyle = '#fde68a';
      for (let i = 0; i < 14; i++) {
        const lx = Math.sin(i * 19.3) * r * 0.65;
        const ly = Math.cos(i * 11.7) * r * 0.65;
        if (Math.abs(ly) > 6) {
          ctx.fillRect(lx, ly, 1.5, 1.5);
        }
      }

      // Concave Superlaser Dish
      const dx = dishSide * r * 0.34;
      const dy = -r * 0.32;
      const dr = r * 0.27;

      const dishGrad = ctx.createRadialGradient(dx + dr * 0.2, dy + dr * 0.2, 2, dx, dy, dr);
      dishGrad.addColorStop(0, '#0f172a');
      dishGrad.addColorStop(0.65, '#334155');
      dishGrad.addColorStop(1, '#64748b');

      ctx.fillStyle = dishGrad;
      ctx.beginPath();
      ctx.arc(dx, dy, dr, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // Focusing rings & subtle green superlaser core pulse
      ctx.strokeStyle = 'rgba(203, 213, 225, 0.35)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(dx, dy, dr * 0.55, 0, Math.PI * 2);
      ctx.stroke();

      const laserGlow = 0.4 + 0.4 * Math.sin(tick * 0.05 + pulseOffset);
      ctx.fillStyle = `rgba(74, 222, 128, ${laserGlow})`;
      ctx.beginPath();
      ctx.arc(dx, dy, 3.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    };

    const drawBlackHole = (bh: BlackHole) => {
      const fadeIn = Math.min(1, (bh.maxLife - bh.life) / 35);
      const fadeOut = Math.min(1, bh.life / 35);
      const alpha = Math.min(fadeIn, fadeOut);
      const r = bh.r * (0.6 + 0.4 * alpha);

      ctx.save();
      ctx.translate(bh.x, bh.y);
      ctx.globalAlpha = alpha;

      // Glowing accretion disk
      const diskGrad = ctx.createRadialGradient(0, 0, r * 0.8, 0, 0, r * 2.5);
      diskGrad.addColorStop(0, 'rgba(249, 115, 22, 0.9)');
      diskGrad.addColorStop(0.45, 'rgba(168, 85, 247, 0.55)');
      diskGrad.addColorStop(1, 'rgba(15, 23, 42, 0)');
      ctx.fillStyle = diskGrad;
      ctx.beginPath();
      ctx.arc(0, 0, r * 2.5, 0, Math.PI * 2);
      ctx.fill();

      // Swirling accretion ring
      ctx.rotate(bh.spin);
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.7)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 2.0, r * 0.75, 0.3, 0, Math.PI * 2);
      ctx.stroke();

      // Pitch-black event horizon
      ctx.fillStyle = '#000000';
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    };

    const drawShip = (ship: SpaceShip) => {
      ctx.save();
      ctx.translate(ship.x, ship.y);
      const dir = ship.vx >= 0 ? 1 : -1;
      ctx.scale(dir * ship.scale, ship.scale);

      if (ship.kind === 'rocket') {
        ctx.fillStyle = tick % 6 < 3 ? '#ffbe0b' : '#fb5607';
        ctx.fillRect(-14, -3, 10, 6);
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(-4, -5, 18, 10);
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(14, -3, 6, 6);
        ctx.fillRect(-4, -9, 6, 4);
        ctx.fillRect(-4, 5, 6, 4);
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(5, -2, 4, 4);
      } else if (ship.kind === 'ufo') {
        ctx.fillStyle = '#7dd3fc';
        ctx.beginPath();
        ctx.arc(0, -3, 8, Math.PI, 0);
        ctx.fill();
        ctx.fillStyle = '#94a3b8';
        ctx.beginPath();
        ctx.ellipse(0, 0, 15, 4.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = tick % 12 < 6 ? '#4ade80' : '#facc15';
        ctx.fillRect(-8, -1, 3, 2);
        ctx.fillRect(-1, -1, 3, 2);
        ctx.fillRect(6, -1, 3, 2);
      } else if (ship.kind === 'fighter') {
        // Sleek twin-wing starfighter with cyan engine glow
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(-14, -2, 6, 4);
        ctx.fillStyle = '#cbd5e1';
        ctx.beginPath();
        ctx.moveTo(14, 0);
        ctx.lineTo(-8, -7);
        ctx.lineTo(-4, 0);
        ctx.lineTo(-8, 7);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(-2, -1, 8, 2);
      } else {
        // Long cargo freighter with blinking beacon
        ctx.fillStyle = '#f97316';
        ctx.fillRect(-18, -2, 5, 4);
        ctx.fillStyle = '#64748b';
        ctx.fillRect(-13, -4, 24, 8);
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(-8, -3, 6, 6);
        ctx.fillRect(1, -3, 6, 6);
        ctx.fillStyle = tick % 16 < 8 ? '#ef4444' : '#38bdf8';
        ctx.fillRect(9, -4, 2, 2);
      }

      ctx.restore();
    };

    const loop = () => {
      tick++;
      ctx.fillStyle = '#050510';
      ctx.fillRect(0, 0, W, H);

      // Milky Way spirals
      for (const m of milkyWay) {
        ctx.fillStyle = m.color;
        ctx.fillRect(m.x, m.y, m.size, m.size);
      }

      // Update random black holes
      for (let i = blackHoles.length - 1; i >= 0; i--) {
        const bh = blackHoles[i];
        bh.life--;
        bh.spin += 0.04;
        if (bh.life <= 0) {
          blackHoles[i] = createBlackHole();
        }
      }

      // Twinkling background stars + black hole suction
      for (const b of bgStars) {
        b.phase += b.speed;
        for (const bh of blackHoles) {
          const dx = bh.x - b.x;
          const dy = bh.y - b.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 130) {
            if (dist < bh.r * 0.85) {
              b.x = Math.random() * W;
              b.y = Math.random() * H;
            } else {
              const pull = (1 - dist / 130) * 2.2;
              b.x += (dx / dist) * pull - (dy / dist) * pull * 0.65;
              b.y += (dy / dist) * pull + (dx / dist) * pull * 0.65;
            }
          }
        }

        const bright = Math.sin(b.phase) > 0;
        ctx.fillStyle = bright ? b.color : '#334155';
        const px = Math.floor(b.x);
        const py = Math.floor(b.y);
        if (b.size === 4 && bright) {
          ctx.fillRect(px - 4, py, 10, 2);
          ctx.fillRect(px, py - 4, 2, 10);
        } else {
          ctx.fillRect(px, py, b.size * 2, b.size * 2);
        }
      }

      // Floating planets in the back
      drawPlanet(126, 102 + Math.sin(tick * 0.02) * 5, 9, '#e07a5f', '#f4a261');
      drawPlanet(828, 126 + Math.cos(tick * 0.018) * 5, 7, '#4ea8de');
      drawPlanet(162, 426 + Math.sin(tick * 0.015) * 5, 6, '#9b5de5');

      // 2 HD floating Death Stars
      drawDeathStar(210, 145 + Math.sin(tick * 0.014) * 8, 44, 1, 0);
      drawDeathStar(770, 385 + Math.cos(tick * 0.012) * 7, 36, -1, 2.1);

      // Base spinning galaxy + black hole pull on nearby spiral stars
      const cx = W / 2;
      const cy = H / 2;
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(cx - 8, cy - 5, 16, 10);

      for (const s of stars) {
        s.angle += s.speed;
        let x = cx + Math.cos(s.angle) * s.radius;
        let y = cy + Math.sin(s.angle) * s.radius * 0.62;

        for (const bh of blackHoles) {
          const dx = bh.x - x;
          const dy = bh.y - y;
          const dist = Math.hypot(dx, dy);
          if (dist < 110 && dist > 1) {
            const pull = (1 - dist / 110) * 0.55;
            x += dx * pull;
            y += dy * pull;
          }
        }

        ctx.fillStyle = s.color;
        ctx.fillRect(Math.floor(x), Math.floor(y), s.size, s.size);
      }

      // Render black holes over pulled stars
      for (const bh of blackHoles) {
        drawBlackHole(bh);
      }

      // Fast meteors and asteroids
      for (const m of meteors) {
        m.x += m.vx;
        m.y += m.vy;
        if (m.x > W + 40 || m.y > H + 40) {
          m.x = -20 + Math.random() * 320;
          m.y = -20;
        }
        if (m.isAsteroid) {
          ctx.fillStyle = '#78716c';
          ctx.fillRect(Math.floor(m.x), Math.floor(m.y), 10, 7);
          ctx.fillStyle = '#a8a29e';
          ctx.fillRect(Math.floor(m.x), Math.floor(m.y), 5, 4);
        } else {
          ctx.fillStyle = '#fde047';
          ctx.fillRect(Math.floor(m.x), Math.floor(m.y), 5, 5);
          ctx.fillStyle = 'rgba(251, 146, 60, 0.7)';
          ctx.fillRect(Math.floor(m.x - 10), Math.floor(m.y - 4), 10, 2);
        }
      }

      // Busy space traffic from ships
      for (const ship of ships) {
        ship.x += ship.vx;
        ship.y += ship.vy + Math.sin(tick * 0.04 + ship.phase) * 0.25;
        if (ship.vx > 0 && ship.x > W + 36) {
          ship.x = -36;
          ship.y = 28 + Math.random() * (H - 56);
        } else if (ship.vx < 0 && ship.x < -36) {
          ship.x = W + 36;
          ship.y = 28 + Math.random() * (H - 56);
        }
        if (ship.y < 20) ship.y = H - 20;
        if (ship.y > H - 20) ship.y = 20;
        drawShip(ship);
      }

      this.animId = requestAnimationFrame(loop);
    };
    this.animId = requestAnimationFrame(loop);
  }

  ngOnDestroy(): void {
    cancelAnimationFrame(this.animId);
  }
}
