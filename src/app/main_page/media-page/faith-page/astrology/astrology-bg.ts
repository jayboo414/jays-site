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

  // 1. Stark editorial twilight-obsidian sky
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#070512');
  sky.addColorStop(0.52, '#140e29');
  sky.addColorStop(1, '#2a1226');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // Subtle editorial vignette framing
  const vig = ctx.createRadialGradient(cx, cy, minDim * 0.2, cx, cy, Math.max(w, h) * 0.72);
  vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
  vig.addColorStop(1, 'rgba(0, 0, 0, 0.55)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, w, h);

  // 2. Soft golden Nirvana halo behind the center
  const breathe = 1 + Math.sin(t * 0.55) * 0.04;
  const halo = ctx.createRadialGradient(cx, cy, minDim * 0.03, cx, cy, minDim * 0.5 * breathe);
  halo.addColorStop(0, 'rgba(253, 224, 71, 0.26)');
  halo.addColorStop(0.45, 'rgba(245, 158, 11, 0.1)');
  halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, w, h);

  // 3. Sign-specific stark, flowing editorial art dissolving into stillness
  drawSignJuxtaposition(ctx, w, h, signName, accentColor, t);

  // 4. Sacred Enso (Zen circle of wholeness & emptiness) with fine gold hairline
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = 'rgba(253, 230, 138, 0.48)';
  ctx.lineWidth = Math.max(4, minDim * 0.011);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(0, 0, minDim * 0.37, 0.28 + Math.sin(t * 0.2) * 0.04, Math.PI * 2 - 0.14);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(0, 0, minDim * 0.41, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // 5. Blooming 8-petal Sacred Lotus at the base of the horizon
  drawSacredLotus(ctx, cx, h * 0.92, minDim * 0.24, t);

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
  ctx.lineCap = 'round';
  switch (signName) {
    case 'Aries': {
      // Courage & Initiation: stark crimson-to-gold ascending flame ribbons & ram-horn arcs
      for (let i = 0; i < 6; i++) {
        const offset = (i - 2.5) * (w * 0.1);
        const sway = Math.sin(t * 1.1 + i) * 28;
        const grad = ctx.createLinearGradient(cx + offset, h, cx + offset * 0.4, h * 0.1);
        grad.addColorStop(0, 'rgba(239, 68, 68, 0.55)');
        grad.addColorStop(0.6, 'rgba(251, 146, 60, 0.4)');
        grad.addColorStop(1, 'rgba(253, 224, 71, 0)');
        ctx.strokeStyle = grad;
        ctx.lineWidth = 3 + (i % 2) * 2;
        ctx.beginPath();
        ctx.moveTo(cx + offset, h);
        ctx.bezierCurveTo(
          cx + offset - sway,
          h * 0.65,
          cx + offset * 0.5 + sway,
          h * 0.35,
          cx + offset * 0.25,
          h * 0.08
        );
        ctx.stroke();
      }
      // Editorial twin horn silhouette arcs
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.45)';
      ctx.lineWidth = 2.5;
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(cx, cy + minDim * 0.08);
        ctx.bezierCurveTo(
          cx + side * minDim * 0.18,
          cy - minDim * 0.32,
          cx + side * minDim * 0.42,
          cy - minDim * 0.18,
          cx + side * minDim * 0.34,
          cy + minDim * 0.04
        );
        ctx.stroke();
      }
      break;
    }

    case 'Taurus': {
      // Steadfastness & Sacred Earth: sculptural flowing topographic contours & monolithic arch
      for (let i = 0; i < 6; i++) {
        const baseY = h * (0.54 + i * 0.075);
        const wave = Math.sin(t * 0.35 + i * 0.7) * 14;
        ctx.fillStyle = `rgba(34, 197, 94, ${(0.06 + i * 0.035).toFixed(2)})`;
        ctx.beginPath();
        ctx.moveTo(0, h);
        ctx.lineTo(0, baseY);
        ctx.bezierCurveTo(w * 0.33, baseY - 36 + wave, w * 0.66, baseY + 30 - wave, w, baseY - 12);
        ctx.lineTo(w, h);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = 'rgba(253, 224, 71, 0.28)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
      // Grounded gold-leaf bull-horn crescent crowning the center
      ctx.strokeStyle = 'rgba(134, 239, 172, 0.45)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, cy - minDim * 0.16, minDim * 0.22, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
      break;
    }

    case 'Gemini': {
      // Duality & Quiet Mind: high-contrast twin calligraphic silk ribbons braiding into stillness
      for (const dir of [-1, 1]) {
        ctx.strokeStyle = dir === 1 ? 'rgba(250, 204, 21, 0.55)' : 'rgba(248, 250, 252, 0.42)';
        ctx.lineWidth = dir === 1 ? 3 : 2;
        for (let strand = 0; strand < 2; strand++) {
          ctx.beginPath();
          for (let x = 0; x <= w; x += 10) {
            const damp = 1 - Math.exp(-Math.abs(x - cx) / (w * 0.24));
            const y = cy + dir * Math.sin(x * 0.014 + t * 1.1 + strand * 0.45) * (85 - strand * 22) * damp;
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
      }
      // Stillness horizon hairline
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx - w * 0.35, cy);
      ctx.lineTo(cx + w * 0.35, cy);
      ctx.stroke();
      break;
    }

    case 'Cancer': {
      // Nurturing & Lunar Tide: stark silver-cyan crescent moon & sweeping tidal silk waves
      ctx.save();
      ctx.translate(cx, cy - minDim * 0.12);
      ctx.fillStyle = 'rgba(186, 230, 253, 0.26)';
      ctx.beginPath();
      ctx.arc(0, 0, minDim * 0.18, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#140e29';
      ctx.beginPath();
      ctx.arc(minDim * 0.06, -minDim * 0.03, minDim * 0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      for (let i = 0; i < 8; i++) {
        const y = h * 0.56 + i * 24;
        ctx.strokeStyle = i % 2 === 0 ? 'rgba(56, 189, 248, 0.42)' : 'rgba(224, 242, 254, 0.24)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.bezierCurveTo(
          w * 0.3,
          y + Math.sin(t * 0.9 + i) * 24,
          w * 0.7,
          y - Math.sin(t * 0.9 + i) * 24,
          w,
          y
        );
        ctx.stroke();
      }
      break;
    }

    case 'Leo': {
      // Radiance & Generous Heart: editorial sunburst of razor-sharp alternating gold/amber rays
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(t * 0.06);
      for (let i = 0; i < 24; i++) {
        const a = (i * Math.PI * 2) / 24;
        const inner = i % 2 === 0 ? minDim * 0.15 : minDim * 0.22;
        const outer = i % 2 === 0 ? minDim * 0.62 : minDim * 0.44;
        ctx.strokeStyle = i % 2 === 0 ? 'rgba(251, 146, 60, 0.48)' : 'rgba(253, 224, 71, 0.3)';
        ctx.lineWidth = i % 2 === 0 ? 2.5 : 1.2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * inner, Math.sin(a) * inner);
        ctx.lineTo(Math.cos(a) * outer, Math.sin(a) * outer);
        ctx.stroke();
      }
      ctx.restore();
      break;
    }

    case 'Virgo': {
      // Sacred Order & Purity: architectural golden-ratio astrolabe rings & compass hairlines
      ctx.save();
      ctx.translate(cx, cy);
      ctx.strokeStyle = 'rgba(16, 185, 129, 0.36)';
      ctx.lineWidth = 1.4;
      for (let r = 60; r < minDim * 0.62; r += 40) {
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.rotate(t * 0.05);
      ctx.strokeStyle = 'rgba(253, 230, 138, 0.28)';
      ctx.lineWidth = 1;
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 4;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * -minDim * 0.55, Math.sin(a) * -minDim * 0.55);
        ctx.lineTo(Math.cos(a) * minDim * 0.55, Math.sin(a) * minDim * 0.55);
        ctx.stroke();
      }
      ctx.restore();
      break;
    }

    case 'Libra': {
      // Equilibrium & Truth: stark poised balance beam with suspended luminous orbs & symmetry arcs
      const tilt = Math.sin(t * 0.65) * 0.055;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(tilt);
      ctx.strokeStyle = 'rgba(244, 114, 182, 0.55)';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(-w * 0.36, 0);
      ctx.lineTo(w * 0.36, 0);
      ctx.stroke();

      for (const side of [-1, 1]) {
        const px = side * w * 0.28;
        ctx.strokeStyle = 'rgba(253, 230, 138, 0.45)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(px, 0);
        ctx.lineTo(px, minDim * 0.14);
        ctx.stroke();

        ctx.fillStyle = side === -1 ? 'rgba(244, 114, 182, 0.45)' : 'rgba(253, 224, 71, 0.45)';
        ctx.beginPath();
        ctx.arc(px, minDim * 0.18, 12, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      break;
    }

    case 'Scorpio': {
      // Transformation & Depth: dramatic obsidian-violet spiral currents rising into phoenix light
      for (let i = 0; i < 6; i++) {
        ctx.strokeStyle = i % 2 === 0 ? 'rgba(168, 85, 247, 0.48)' : 'rgba(253, 224, 71, 0.25)';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(cx, cy, 85 + i * 44, t * 0.42 + i * 0.8, t * 0.42 + i * 0.8 + Math.PI * 1.25);
        ctx.stroke();
      }
      break;
    }

    case 'Sagittarius': {
      // Vision & Boundless Horizon: sweeping diagonal golden-orange trajectory arcs
      for (let i = 0; i < 9; i++) {
        const y = h * (0.14 + i * 0.09);
        const shift = ((t * 65 + i * 115) % (w + 220)) - 110;
        const grad = ctx.createLinearGradient(shift, y, shift + 130, y - 52);
        grad.addColorStop(0, 'rgba(251, 146, 60, 0)');
        grad.addColorStop(0.5, 'rgba(251, 146, 60, 0.52)');
        grad.addColorStop(1, 'rgba(253, 224, 71, 0.8)');
        ctx.strokeStyle = grad;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(shift, y);
        ctx.lineTo(shift + 130, y - 52);
        ctx.stroke();
      }
      break;
    }

    case 'Capricorn': {
      // Endurance & Summit: stark monolithic mountain peaks + zenith star & high-altitude mist ribbon
      ctx.fillStyle = 'rgba(148, 163, 184, 0.22)';
      ctx.beginPath();
      ctx.moveTo(0, h);
      ctx.lineTo(w * 0.22, h * 0.4);
      ctx.lineTo(w * 0.46, h * 0.72);
      ctx.lineTo(w * 0.74, h * 0.32);
      ctx.lineTo(w, h * 0.76);
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = 'rgba(253, 230, 138, 0.45)';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Flowing summit mist ribbon
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, h * 0.54);
      ctx.bezierCurveTo(w * 0.35, h * 0.48 + Math.sin(t) * 14, w * 0.65, h * 0.6 - Math.sin(t) * 14, w, h * 0.5);
      ctx.stroke();
      break;
    }

    case 'Aquarius': {
      // Awakening & Living Current: bold flowing electric-cyan calligraphic waves
      for (let i = 0; i < 7; i++) {
        const y = h * (0.16 + i * 0.11);
        ctx.strokeStyle = i % 2 === 0 ? 'rgba(34, 211, 238, 0.46)' : 'rgba(255, 255, 255, 0.22)';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.bezierCurveTo(w * 0.3, y - 48 * Math.sin(t + i), w * 0.7, y + 48 * Math.cos(t + i), w, y);
        ctx.stroke();
      }
      break;
    }

    case 'Pisces':
    default: {
      // Unity & Dissolution: twin luminous orbital ribbons circling in yin-yang harmony
      for (let i = 0; i < 6; i++) {
        const a = t * 0.35 + (i * Math.PI) / 3;
        ctx.strokeStyle = i % 2 === 0 ? accentColor : 'rgba(253, 224, 71, 0.45)';
        ctx.globalAlpha = 0.34;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(cx + Math.cos(a) * 65, cy + Math.sin(a) * 45, 85 + i * 24, 0, Math.PI * 2);
        ctx.stroke();
      }
      break;
    }
  }
  ctx.restore();
}
