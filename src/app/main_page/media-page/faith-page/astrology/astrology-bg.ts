/**
 * Renders a serene, contemplative Buddhist background for each of the 12 Zodiac signs,
 * visually juxtaposing the restless earthly nature of the sign with the stillness of Nirvana
 * (the Enso circle, sacred lotus, and luminous golden emptiness).
 */
export function renderBuddhaAstrologyBg(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  signName: string,
  accentColor: string,
  t: number
): void {
  const cx = w * 0.5;
  const cy = h * 0.5;
  const minDim = Math.min(w, h);

  // 1. Deep meditative twilight-saffron sky
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#0c0a1d');
  sky.addColorStop(0.55, '#1d1433');
  sky.addColorStop(1, '#3b1c32');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // 2. Soft golden Nirvana halo behind the center
  const breathe = 1 + Math.sin(t * 0.55) * 0.04;
  const halo = ctx.createRadialGradient(cx, cy, minDim * 0.04, cx, cy, minDim * 0.52 * breathe);
  halo.addColorStop(0, 'rgba(253, 224, 71, 0.24)');
  halo.addColorStop(0.45, 'rgba(245, 158, 11, 0.1)');
  halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, w, h);

  // 3. Sign-specific earthly/cosmic energy (left & outer field) dissolving into stillness
  drawSignJuxtaposition(ctx, w, h, signName, accentColor, t);

  // 4. Sacred Enso (Zen circle of wholeness & emptiness)
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = 'rgba(253, 230, 138, 0.36)';
  ctx.lineWidth = Math.max(4, minDim * 0.012);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(0, 0, minDim * 0.39, 0.28 + Math.sin(t * 0.2) * 0.04, Math.PI * 2 - 0.14);
  ctx.stroke();
  ctx.restore();

  // 5. Blooming 8-petal Sacred Lotus at the base of the horizon
  drawSacredLotus(ctx, cx, h * 0.92, minDim * 0.26, t);

  // 6. Rising golden incense / mindfulness motes
  ctx.save();
  for (let i = 0; i < 28; i++) {
    const x = ((i * 97) % w) + Math.sin(t * 0.6 + i) * 14;
    const y = h - (((t * 14 + i * 53) % (h + 40)));
    const alpha = Math.max(0, Math.sin((y / h) * Math.PI) * 0.45);
    ctx.fillStyle = `rgba(253, 224, 71, ${alpha.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(x, y, 2 + (i % 3), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawSacredLotus(
  ctx: CanvasRenderingContext2D,
  cx: number,
  baseY: number,
  size: number,
  t: number
): void {
  ctx.save();
  ctx.translate(cx, baseY);
  const open = 0.04 * Math.sin(t * 0.7);
  const angles = [-0.95, -0.62, -0.3, 0, 0.3, 0.62, 0.95];

  for (const baseAng of angles) {
    const ang = baseAng * (1 + open);
    ctx.save();
    ctx.rotate(ang);
    const grad = ctx.createLinearGradient(0, 0, 0, -size);
    grad.addColorStop(0, 'rgba(244, 114, 182, 0.14)');
    grad.addColorStop(1, 'rgba(253, 224, 71, 0.34)');
    ctx.fillStyle = grad;
    ctx.strokeStyle = 'rgba(253, 230, 138, 0.32)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-size * 0.24, -size * 0.55, 0, -size);
    ctx.quadraticCurveTo(size * 0.24, -size * 0.55, 0, 0);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

function drawSignJuxtaposition(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  signName: string,
  accentColor: string,
  t: number
): void {
  const cx = w * 0.5;
  const cy = h * 0.5;
  const minDim = Math.min(w, h);

  ctx.save();
  switch (signName) {
    case 'Aries': {
      // Fierce rising sparks cooling into calm golden embers
      for (let i = 0; i < 16; i++) {
        const y = h - ((t * 28 + i * 48) % h);
        const x = w * 0.1 + ((i * 73) % (w * 0.8));
        ctx.fillStyle = y > cy ? 'rgba(239, 68, 68, 0.38)' : 'rgba(253, 224, 71, 0.28)';
        ctx.beginPath();
        ctx.arc(x, y, 4 + (i % 4) * 2, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'Taurus': {
      // Heavy grounded stone terraces softening into mist
      for (let i = 0; i < 5; i++) {
        const y = h * (0.58 + i * 0.08);
        ctx.fillStyle = `rgba(34, 197, 94, ${(0.08 + i * 0.03).toFixed(2)})`;
        ctx.fillRect(0, y + Math.sin(t * 0.4 + i) * 4, w, h - y);
      }
      break;
    }

    case 'Gemini': {
      // Twin oscillating sine waves converging into one still center line
      for (const dir of [-1, 1]) {
        ctx.strokeStyle = dir === 1 ? 'rgba(250, 204, 21, 0.3)' : 'rgba(255, 255, 255, 0.22)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        for (let x = 0; x <= w; x += 12) {
          const damp = 1 - Math.exp(-Math.abs(x - cx) / (w * 0.28));
          const y = cy + dir * Math.sin(x * 0.015 + t * 1.4) * 70 * damp;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      break;
    }

    case 'Cancer': {
      // Waxing/waning lunar tides settling into a mirror pool
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.28)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 7; i++) {
        const y = h * 0.62 + i * 24;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.quadraticCurveTo(cx, y + Math.sin(t + i) * 18, w, y);
        ctx.stroke();
      }
      break;
    }

    case 'Leo': {
      // Radiant solar flares bowing softly into warm stillness
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(t * 0.08);
      ctx.strokeStyle = 'rgba(249, 115, 22, 0.28)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 16; i++) {
        const a = (i * Math.PI * 2) / 16;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * minDim * 0.2, Math.sin(a) * minDim * 0.2);
        ctx.lineTo(Math.cos(a) * minDim * 0.56, Math.sin(a) * minDim * 0.56);
        ctx.stroke();
      }
      ctx.restore();
      break;
    }

    case 'Virgo': {
      // Intricate geometric grid dissolving toward the open center
      ctx.strokeStyle = 'rgba(16, 185, 129, 0.2)';
      ctx.lineWidth = 1.5;
      for (let r = 80; r < minDim * 0.65; r += 44) {
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();
      }
      break;
    }

    case 'Libra': {
      // Gently balancing horizon beam & twin orbs
      const tilt = Math.sin(t * 0.7) * 0.06;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(tilt);
      ctx.strokeStyle = 'rgba(244, 114, 182, 0.34)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-w * 0.38, 0);
      ctx.lineTo(w * 0.38, 0);
      ctx.stroke();
      ctx.restore();
      break;
    }

    case 'Scorpio': {
      // Deep abyssal vortex spirals rising toward light
      ctx.strokeStyle = 'rgba(168, 85, 247, 0.3)';
      ctx.lineWidth = 2.5;
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.arc(cx, cy, 110 + i * 55, t * 0.4 + i, t * 0.4 + i + Math.PI * 1.1);
        ctx.stroke();
      }
      break;
    }

    case 'Sagittarius': {
      // Distant soaring star-vectors pointing past the horizon
      ctx.strokeStyle = 'rgba(251, 146, 60, 0.3)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 8; i++) {
        const y = h * (0.15 + i * 0.1);
        const shift = ((t * 60 + i * 110) % (w + 180)) - 90;
        ctx.beginPath();
        ctx.moveTo(shift, y);
        ctx.lineTo(shift + 95, y - 38);
        ctx.stroke();
      }
      break;
    }

    case 'Capricorn': {
      // Steep mountain silhouettes beneath serene open sky
      ctx.fillStyle = 'rgba(148, 163, 184, 0.18)';
      ctx.beginPath();
      ctx.moveTo(0, h);
      ctx.lineTo(w * 0.22, h * 0.42);
      ctx.lineTo(w * 0.45, h * 0.72);
      ctx.lineTo(w * 0.72, h * 0.36);
      ctx.lineTo(w, h * 0.78);
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();
      break;
    }

    case 'Aquarius': {
      // Flowing celestial water-bearer currents
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.28)';
      ctx.lineWidth = 2.5;
      for (let i = 0; i < 6; i++) {
        const y = h * (0.2 + i * 0.12);
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.bezierCurveTo(w * 0.3, y - 40 * Math.sin(t + i), w * 0.7, y + 40 * Math.cos(t + i), w, y);
        ctx.stroke();
      }
      break;
    }

    case 'Pisces':
    default: {
      // Twin circling ripples merging into one oceanic quiet
      ctx.strokeStyle = accentColor;
      ctx.globalAlpha = 0.28;
      ctx.lineWidth = 2.5;
      for (let i = 0; i < 5; i++) {
        const a = t * 0.35 + (i * Math.PI) / 2.5;
        ctx.beginPath();
        ctx.arc(cx + Math.cos(a) * 65, cy + Math.sin(a) * 45, 90 + i * 24, 0, Math.PI * 2);
        ctx.stroke();
      }
      break;
    }
  }
  ctx.restore();
}
