import { TarotCard, TarotSuit } from './tarot-deck';

interface SuitEditorialStyle {
  accent: string;
  secondary: string;
  darkBias: boolean;
}

const SUIT_EDITORIAL: Record<TarotSuit, SuitEditorialStyle> = {
  Cups: { accent: '#22d3ee', secondary: '#0284c7', darkBias: false },
  Pentacles: { accent: '#f59e0b', secondary: '#10b981', darkBias: false },
  Swords: { accent: '#ef4444', secondary: '#6366f1', darkBias: true },
  Wands: { accent: '#f97316', secondary: '#eab308', darkBias: true }
};

/**
 * Renders a unique, animated Vogue-editorial stark black-and-white background
 * with meaningful touches of color for each of the 78 Tarot cards.
 */
export function renderVogueCardBackground(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  card: TarotCard,
  t: number
): void {
  if (card.arcana === 'Major') {
    drawMajorVogueBg(ctx, w, h, card.majorIndex ?? 0, t);
  } else {
    drawMinorVogueBg(ctx, w, h, card, t);
  }

  // Subtle editorial print vignette so central UI stays crisp and legible
  const vig = ctx.createRadialGradient(w * 0.5, h * 0.5, Math.min(w, h) * 0.25, w * 0.5, h * 0.5, Math.max(w, h) * 0.78);
  vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
  vig.addColorStop(1, 'rgba(0, 0, 0, 0.34)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, w, h);
}

function drawEditorialBase(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  dark: boolean,
  splitAngle: number,
  splitOffset: number
): void {
  const bg = dark ? '#0a0a0c' : '#f4f2ed';
  const fg = dark ? '#f4f2ed' : '#0a0a0c';

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Stark high-contrast architectural plane cut
  ctx.save();
  ctx.translate(w * 0.5 + splitOffset, h * 0.5);
  ctx.rotate(splitAngle);
  ctx.fillStyle = fg;
  ctx.fillRect(0, -h * 1.5, w * 1.5, h * 3);
  ctx.restore();
}

function drawFineGrid(ctx: CanvasRenderingContext2D, w: number, h: number, step: number, color: string): void {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = 0; x <= w; x += step) {
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
  }
  for (let y = 0; y <= h; y += step) {
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
  }
  ctx.stroke();
  ctx.restore();
}

function drawHalftoneBand(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  bw: number,
  bh: number,
  spacing: number,
  color: string
): void {
  ctx.save();
  ctx.fillStyle = color;
  for (let y = y0; y < y0 + bh; y += spacing) {
    for (let x = x0; x < x0 + bw; x += spacing) {
      ctx.beginPath();
      ctx.arc(x, y, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawMajorVogueBg(ctx: CanvasRenderingContext2D, w: number, h: number, idx: number, t: number): void {
  const cx = w * 0.5;
  const cy = h * 0.5;
  const minDim = Math.min(w, h);

  switch (idx) {
    case 0: {
      // 0 The Fool: Stark ivory horizon, razor black cliff plunge, single electric-gold sun dot
      drawEditorialBase(ctx, w, h, false, -0.18, w * 0.14);
      ctx.strokeStyle = '#0a0a0c';
      ctx.lineWidth = 3;
      for (let i = 0; i < 6; i++) {
        ctx.beginPath();
        ctx.arc(w * 0.18, h * 0.85, 80 + i * 48 + Math.sin(t + i) * 6, -Math.PI * 0.6, 0.1);
        ctx.stroke();
      }
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(w * 0.16, h * 0.24 + Math.sin(t * 1.2) * 8, 28, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 1: {
      // I The Magician: Vertical monoliths, infinity ribbon, 4 elemental color pinpoints
      drawEditorialBase(ctx, w, h, true, 0, 0);
      ctx.fillStyle = '#0a0a0c';
      ctx.fillRect(w * 0.15, 0, w * 0.7, h);
      ctx.strokeStyle = '#f4f2ed';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(cx, cy, minDim * 0.34, minDim * 0.12, Math.sin(t * 0.5) * 0.25, 0, Math.PI * 2);
      ctx.stroke();
      const colors = ['#ef4444', '#06b6d4', '#facc15', '#10b981'];
      colors.forEach((c, i) => {
        const ang = t * 0.7 + (i * Math.PI) / 2;
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.arc(cx + Math.cos(ang) * minDim * 0.34, cy + Math.sin(ang) * minDim * 0.2, 11, 0, Math.PI * 2);
        ctx.fill();
      });
      break;
    }

    case 2: {
      // II The High Priestess: Obsidian & bone pillars + ice-cyan crescent veil
      ctx.fillStyle = '#0a0a0c';
      ctx.fillRect(0, 0, w * 0.5, h);
      ctx.fillStyle = '#f4f2ed';
      ctx.fillRect(w * 0.5, 0, w * 0.5, h);
      ctx.fillStyle = '#22d3ee';
      ctx.beginPath();
      ctx.arc(cx, cy, minDim * 0.22, 0.35 * Math.PI, 1.65 * Math.PI);
      ctx.arc(cx + minDim * 0.08, cy, minDim * 0.17, 1.5 * Math.PI, 0.5 * Math.PI, true);
      ctx.closePath();
      ctx.fill();
      break;
    }

    case 3: {
      // III The Empress: Flowing monochrome organic curves + rose-pink silk ribbon
      ctx.fillStyle = '#f4f2ed';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#0a0a0c';
      ctx.lineWidth = 2;
      for (let i = 0; i < 14; i++) {
        ctx.beginPath();
        ctx.moveTo(0, (h / 14) * i);
        ctx.bezierCurveTo(w * 0.33, (h / 14) * i + Math.sin(t + i) * 40, w * 0.66, (h / 14) * i - Math.cos(t + i) * 40, w, (h / 14) * i);
        ctx.stroke();
      }
      ctx.strokeStyle = '#f43f5e';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(0, h * 0.75);
      ctx.bezierCurveTo(w * 0.35, h * 0.2, w * 0.65, h * 0.85, w, h * 0.25);
      ctx.stroke();
      break;
    }

    case 4: {
      // IV The Emperor: Brutalist B&W architectural blocks + imperial crimson seal
      ctx.fillStyle = '#0a0a0c';
      ctx.fillRect(0, 0, w, h);
      drawFineGrid(ctx, w, h, 48, 'rgba(244, 242, 237, 0.16)');
      ctx.fillStyle = '#f4f2ed';
      ctx.fillRect(w * 0.08, h * 0.12, w * 0.22, h * 0.76);
      ctx.fillRect(w * 0.7, h * 0.12, w * 0.22, h * 0.76);
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(w * 0.08, h * 0.46, w * 0.84, 14);
      break;
    }

    case 5: {
      // V The Hierophant: Rose-window monochrome spokes + amethyst-gold ring
      ctx.fillStyle = '#f4f2ed';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#0a0a0c';
      ctx.lineWidth = 2;
      for (let i = 0; i < 16; i++) {
        const a = (i * Math.PI) / 8 + t * 0.08;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(a) * w, cy + Math.sin(a) * w);
        ctx.stroke();
      }
      ctx.strokeStyle = '#9333ea';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(cx, cy, minDim * 0.34, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }

    case 6: {
      // VI The Lovers: Twin interlocking stark circles + vermilion thread
      ctx.fillStyle = '#0a0a0c';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#f4f2ed';
      ctx.beginPath();
      ctx.arc(w * 0.36, cy, minDim * 0.28, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#f4f2ed';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(w * 0.64, cy, minDim * 0.28, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#fb7185';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(w * 0.1, cy + Math.sin(t) * 20);
      ctx.lineTo(w * 0.9, cy - Math.sin(t) * 20);
      ctx.stroke();
      break;
    }

    case 7: {
      // VII The Chariot: Diagonal high-speed B&W chevrons + cobalt blue vector
      ctx.fillStyle = '#0a0a0c';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#f4f2ed';
      ctx.lineWidth = 3;
      for (let i = -4; i < 10; i++) {
        const x = ((i * 90 + t * 35) % (w + 180)) - 90;
        ctx.beginPath();
        ctx.moveTo(x - 120, 0);
        ctx.lineTo(x, cy);
        ctx.lineTo(x - 120, h);
        ctx.stroke();
      }
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(0, cy - 4, w, 8);
      break;
    }

    case 8: {
      // VIII Strength: Sweeping charcoal arcs + warm amber gold core
      ctx.fillStyle = '#f4f2ed';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#0a0a0c';
      ctx.lineWidth = 5;
      for (let i = 0; i < 8; i++) {
        ctx.beginPath();
        ctx.arc(cx, cy, 90 + i * 38, t * 0.2 + i, t * 0.2 + i + Math.PI * 1.15);
        ctx.stroke();
      }
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.arc(cx, cy, minDim * 0.26, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }

    case 9: {
      // IX The Hermit: Pitch-black ink carved by white beam + single gold lantern spark
      ctx.fillStyle = '#070709';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = 'rgba(244, 242, 237, 0.9)';
      ctx.beginPath();
      ctx.moveTo(w * 0.14, h * 0.22);
      ctx.lineTo(w, h * 0.45);
      ctx.lineTo(w, h * 0.92);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(w * 0.14, h * 0.22, 18 + Math.sin(t * 2) * 3, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 10: {
      // X Wheel of Fortune: Giant op-art rotating B&W wheel + electric cyan spoke
      ctx.fillStyle = '#0a0a0c';
      ctx.fillRect(0, 0, w, h);
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(t * 0.15);
      for (let r = 80; r < minDim * 0.72; r += 54) {
        ctx.strokeStyle = '#f4f2ed';
        ctx.lineWidth = 3;
        ctx.setLineDash([28, 16]);
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.setLineDash([]);
      ctx.strokeStyle = '#22d3ee';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(-minDim * 0.65, 0);
      ctx.lineTo(minDim * 0.65, 0);
      ctx.stroke();
      ctx.restore();
      break;
    }

    case 11: {
      // XI Justice: Symmetrical stark B&W split + gold fulcrum line
      ctx.fillStyle = '#f4f2ed';
      ctx.fillRect(0, 0, cx, h);
      ctx.fillStyle = '#0a0a0c';
      ctx.fillRect(cx, 0, cx, h);
      ctx.strokeStyle = '#eab308';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(cx, 0);
      ctx.lineTo(cx, h);
      ctx.moveTo(w * 0.15, cy + Math.sin(t) * 14);
      ctx.lineTo(w * 0.85, cy - Math.sin(t) * 14);
      ctx.stroke();
      break;
    }

    case 12: {
      // XII The Hanged Man: Inverted perspective beams + sky-blue suspended ring
      ctx.fillStyle = '#0a0a0c';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(244, 242, 237, 0.35)';
      ctx.lineWidth = 2;
      for (let i = 0; i <= 10; i++) {
        ctx.beginPath();
        ctx.moveTo((w / 10) * i, 0);
        ctx.lineTo(cx, h * 0.88);
        ctx.stroke();
      }
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.arc(cx, h * 0.72, 64, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }

    case 13: {
      // XIII Death: Stark obsidian horizon + blush-rose dawn arc
      ctx.fillStyle = '#09090b';
      ctx.fillRect(0, 0, w, h * 0.62);
      ctx.fillStyle = '#f4f2ed';
      ctx.fillRect(0, h * 0.62, w, h * 0.38);
      ctx.strokeStyle = '#f472b6';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(cx, h * 0.62, minDim * 0.32, Math.PI, 0);
      ctx.stroke();
      break;
    }

    case 14: {
      // XIV Temperance: Op-art sine stripes + single teal-gold ribbon
      ctx.fillStyle = '#f4f2ed';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#0a0a0c';
      for (let x = 0; x < w; x += 36) {
        ctx.fillRect(x, 0, 14, h);
      }
      ctx.strokeStyle = '#14b8a6';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(0, h * 0.25);
      ctx.bezierCurveTo(w * 0.4, h * 0.85, w * 0.6, h * 0.15, w, h * 0.75);
      ctx.stroke();
      break;
    }

    case 15: {
      // XV The Devil: Angular ink lattice + glowing ember-orange nodes
      ctx.fillStyle = '#09090b';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#f4f2ed';
      ctx.lineWidth = 2;
      for (let i = -6; i < 12; i++) {
        ctx.beginPath();
        ctx.moveTo(i * 120, 0);
        ctx.lineTo(i * 120 + h * 0.6, h);
        ctx.moveTo(i * 120 + h * 0.6, 0);
        ctx.lineTo(i * 120, h);
        ctx.stroke();
      }
      ctx.fillStyle = '#fb923c';
      ctx.beginPath();
      ctx.arc(w * 0.18, h * 0.32, 16, 0, Math.PI * 2);
      ctx.arc(w * 0.82, h * 0.68, 16, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 16: {
      // XVI The Tower: Shattered B&W shards + jagged gold lightning slash
      drawEditorialBase(ctx, w, h, true, 0.42, -w * 0.08);
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(w * 0.68, 0);
      ctx.lineTo(w * 0.46, h * 0.42);
      ctx.lineTo(w * 0.58, h * 0.46);
      ctx.lineTo(w * 0.32, h);
      ctx.stroke();
      break;
    }

    case 17: {
      // XVII The Star: Pitch night + white geometric constellations + gold star
      ctx.fillStyle = '#07070b';
      ctx.fillRect(0, 0, w, h);
      drawHalftoneBand(ctx, 40, 40, w - 80, h - 80, 44, 'rgba(244, 242, 237, 0.25)');
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, cy, minDim * 0.35, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(w * 0.82, h * 0.22, 14, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 18: {
      // XVIII The Moon: Stark monochrome tide lines + indigo-silver moon arc
      ctx.fillStyle = '#0a0a0f';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(244, 242, 237, 0.5)';
      ctx.lineWidth = 2;
      for (let y = h * 0.55; y < h; y += 16) {
        ctx.beginPath();
        ctx.moveTo(0, y + Math.sin(t + y * 0.05) * 6);
        ctx.lineTo(w, y - Math.sin(t + y * 0.05) * 6);
        ctx.stroke();
      }
      ctx.strokeStyle = '#818cf8';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.arc(w * 0.2, h * 0.26, 48, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }

    case 19: {
      // XIX The Sun: Optical B&W sunburst + pure gold center disc
      ctx.fillStyle = '#f4f2ed';
      ctx.fillRect(0, 0, w, h);
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(t * 0.06);
      const rays = 24;
      for (let i = 0; i < rays; i += 2) {
        ctx.fillStyle = '#0a0a0c';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        const a1 = (i * Math.PI * 2) / rays;
        const a2 = ((i + 1) * Math.PI * 2) / rays;
        ctx.lineTo(Math.cos(a1) * w, Math.sin(a1) * w);
        ctx.lineTo(Math.cos(a2) * w, Math.sin(a2) * w);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.arc(cx, cy, minDim * 0.36, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }

    case 20: {
      // XX Judgement: Ascending concentric ripple arcs + magenta pulse
      ctx.fillStyle = '#0a0a0c';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#f4f2ed';
      ctx.lineWidth = 2.5;
      for (let i = 1; i <= 9; i++) {
        ctx.beginPath();
        ctx.arc(cx, h * 0.9, i * 62 + ((t * 25) % 62), Math.PI, 0);
        ctx.stroke();
      }
      ctx.strokeStyle = '#ec4899';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(cx, h * 0.9, minDim * 0.42, Math.PI, 0);
      ctx.stroke();
      break;
    }

    case 21:
    default: {
      // XXI The World: Monumental monochrome laurel ring + emerald/gold nodes
      ctx.fillStyle = '#f4f2ed';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#0a0a0c';
      ctx.beginPath();
      ctx.arc(cx, cy, minDim * 0.42, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#10b981';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(cx, cy, minDim * 0.45, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#facc15';
      for (let i = 0; i < 4; i++) {
        const a = t * 0.25 + (i * Math.PI) / 2;
        ctx.beginPath();
        ctx.arc(cx + Math.cos(a) * minDim * 0.45, cy + Math.sin(a) * minDim * 0.45, 9, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
  }
}

function drawMinorVogueBg(ctx: CanvasRenderingContext2D, w: number, h: number, card: TarotCard, t: number): void {
  const suit = card.suit ?? 'Cups';
  const rank = card.rankValue ?? 1;
  const style = SUIT_EDITORIAL[suit];

  // Alternate stark dark/light polarity per rank so adjacent draws feel fresh
  const dark = style.darkBias ? rank % 2 === 1 : rank % 2 === 0;
  const bg = dark ? '#0a0a0c' : '#f4f2ed';
  const ink = dark ? '#f4f2ed' : '#0a0a0c';
  const faintInk = dark ? 'rgba(244, 242, 237, 0.14)' : 'rgba(10, 10, 12, 0.12)';

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle editorial halftone corner texture unique to rank
  drawHalftoneBand(
    ctx,
    rank % 2 === 0 ? 24 : w - 220,
    rank <= 7 ? 24 : h - 220,
    200,
    200,
    18,
    faintInk
  );

  // Suit-specific avant-garde B&W geometry parameterized by rank (1..14)
  ctx.save();
  ctx.strokeStyle = ink;
  ctx.fillStyle = ink;

  if (suit === 'Cups') {
    // Fluid concentric ripples & crescent arcs (count = rank)
    ctx.lineWidth = 2.2;
    const count = Math.min(rank, 10);
    for (let i = 0; i < count; i++) {
      const r = 65 + i * 34 + Math.sin(t + i * 0.6) * 6;
      ctx.beginPath();
      ctx.arc(w * (0.2 + (i % 3) * 0.3), h * 0.5, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    // Single meaningful ocean-cyan editorial wave slash
    ctx.strokeStyle = style.accent;
    ctx.lineWidth = rank >= 11 ? 8 : 5;
    ctx.beginPath();
    ctx.moveTo(0, h * (0.2 + (rank % 5) * 0.14));
    ctx.bezierCurveTo(w * 0.35, h * 0.8, w * 0.65, h * 0.2, w, h * (0.8 - (rank % 5) * 0.14));
    ctx.stroke();
  } else if (suit === 'Pentacles') {
    // Sacred-geometry polygon rings & grid (sides/rings vary by rank)
    drawFineGrid(ctx, w, h, 44 + (rank % 3) * 14, faintInk);
    ctx.lineWidth = 2.5;
    const cx = w * 0.5;
    const cy = h * 0.5;
    for (let i = 1; i <= Math.min(rank, 8); i++) {
      ctx.beginPath();
      ctx.arc(cx, cy, 48 * i, t * 0.1 * (i % 2 === 0 ? 1 : -1), t * 0.1 * (i % 2 === 0 ? 1 : -1) + Math.PI * 1.45);
      ctx.stroke();
    }
    // Meaningful burnished-gold orbital ring & jewel node
    ctx.strokeStyle = style.accent;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(cx, cy, Math.min(w, h) * (0.24 + (rank % 4) * 0.05), 0, Math.PI * 2);
    ctx.stroke();
  } else if (suit === 'Swords') {
    // Razor-sharp diagonal editorial blades cutting the canvas (angle & count by rank)
    ctx.lineWidth = 2.5;
    const count = Math.min(rank, 12);
    for (let i = 0; i < count; i++) {
      const offset = ((i - count / 2) * 58) + Math.sin(t * 0.8 + i) * 4;
      ctx.beginPath();
      ctx.moveTo(w * 0.5 + offset - h * 0.45, 0);
      ctx.lineTo(w * 0.5 + offset + h * 0.45, h);
      ctx.stroke();
    }
    // Meaningful crimson razor slash
    ctx.strokeStyle = style.accent;
    ctx.lineWidth = rank >= 11 ? 7 : 5;
    ctx.beginPath();
    ctx.moveTo(w * (0.1 + (rank % 4) * 0.1), h);
    ctx.lineTo(w * (0.9 - (rank % 4) * 0.1), 0);
    ctx.stroke();
  } else {
    // Wands: Rising architectural pillars & kinetic brushstrokes (count by rank)
    const count = Math.min(rank, 10);
    const step = w / (count + 1);
    ctx.lineWidth = 3;
    for (let i = 1; i <= count; i++) {
      const x = step * i;
      ctx.beginPath();
      ctx.moveTo(x, h);
      ctx.lineTo(x + Math.sin(t + i) * 14, h * (0.12 + ((i + rank) % 4) * 0.1));
      ctx.stroke();
    }
    // Meaningful vermilion-amber flame horizon line
    ctx.strokeStyle = style.accent;
    ctx.lineWidth = rank >= 11 ? 8 : 5;
    ctx.beginPath();
    ctx.moveTo(0, h * (0.82 - (rank % 5) * 0.12));
    ctx.lineTo(w, h * (0.82 - (rank % 5) * 0.12));
    ctx.stroke();
  }

  // Court cards (Page, Knight, Queen, King) get an extra signature editorial crown/chevron frame
  if (rank >= 11) {
    ctx.strokeStyle = style.accent;
    ctx.lineWidth = 3;
    const inset = 18 + (rank - 11) * 8;
    ctx.strokeRect(inset, inset, w - inset * 2, h - inset * 2);
  }

  ctx.restore();
}
