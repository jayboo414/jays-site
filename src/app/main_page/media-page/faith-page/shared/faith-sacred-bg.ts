export type SacredMotif =
  | 'christianity-fortress'
  | 'christianity-pasture'
  | 'christianity-agape'
  | 'judaism-creation'
  | 'judaism-creation-man'
  | 'judaism-menorah'
  | 'judaism-torah'
  | 'islam-muqarnas'
  | 'islam-mihrab'
  | 'buddhism-stupa'
  | 'buddhism-bodhi'
  | 'hinduism-yantra'
  | 'hinduism-shikhara';

/**
 * Renders a full-screen sacred background blending:
 * - Brutalist monumental concrete geometry & stark shadow planes
 * - Renaissance one-point perspective, chiaroscuro light shafts, & gold-leaf construction lines
 * - Faith-specific scholarly sacred iconography
 */
export function renderSacredBackground(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  motif: SacredMotif,
  t: number
): void {
  // Subtle concrete architectural grain & chiaroscuro base
  ctx.fillStyle = '#121110';
  ctx.fillRect(0, 0, w, h);

  switch (motif) {
    case 'christianity-fortress':
      drawChristianityFortress(ctx, w, h, t);
      break;
    case 'christianity-pasture':
      drawChristianityPasture(ctx, w, h, t);
      break;
    case 'christianity-agape':
      drawChristianityAgape(ctx, w, h, t);
      break;
    case 'judaism-creation':
      drawJudaismCreation(ctx, w, h, t);
      break;
    case 'judaism-creation-man':
      drawJudaismCreationMan(ctx, w, h, t);
      break;
    case 'judaism-menorah':
      drawJudaismMenorah(ctx, w, h, t);
      break;
    case 'judaism-torah':
      drawJudaismTorah(ctx, w, h, t);
      break;
    case 'islam-muqarnas':
      drawIslamMuqarnas(ctx, w, h, t);
      break;
    case 'islam-mihrab':
      drawIslamMihrab(ctx, w, h, t);
      break;
    case 'buddhism-stupa':
      drawBuddhismStupa(ctx, w, h, t);
      break;
    case 'buddhism-bodhi':
      drawBuddhismBodhi(ctx, w, h, t);
      break;
    case 'hinduism-yantra':
      drawHinduismYantra(ctx, w, h, t);
      break;
    case 'hinduism-shikhara':
      drawHinduismShikhara(ctx, w, h, t);
      break;
  }

  // Brutalist board-formed concrete horizontal seam lines (very subtle)
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 248, 230, 0.045)';
  ctx.lineWidth = 1;
  for (let y = 0; y < h; y += 56) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }
  ctx.restore();

  // Renaissance chiaroscuro vignette so overlaid scripture remains luminous & legible
  const vig = ctx.createRadialGradient(w * 0.5, h * 0.48, Math.min(w, h) * 0.18, w * 0.5, h * 0.5, Math.max(w, h) * 0.78);
  vig.addColorStop(0, 'rgba(10, 8, 8, 0.12)');
  vig.addColorStop(1, 'rgba(6, 5, 6, 0.72)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, w, h);
}

// --- Shared Renaissance & Brutalist Helpers ---

function drawChiaroscuroShaft(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  spread: number,
  colorInner: string
): void {
  ctx.save();
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  g.addColorStop(0, colorInner);
  g.addColorStop(1, 'rgba(255, 220, 140, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(x0 - spread * 0.22, y0);
  ctx.lineTo(x0 + spread * 0.22, y0);
  ctx.lineTo(x1 + spread, y1);
  ctx.lineTo(x1 - spread, y1);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawGoldConstructionCircle(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  alpha = 0.55
): void {
  ctx.save();
  ctx.strokeStyle = `rgba(218, 178, 92, ${alpha})`;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawBrutalistMonolith(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  mw: number,
  mh: number,
  litLeft: boolean
): void {
  const g = ctx.createLinearGradient(x, y, x + mw, y);
  if (litLeft) {
    g.addColorStop(0, '#46433e');
    g.addColorStop(0.25, '#2b2926');
    g.addColorStop(1, '#141312');
  } else {
    g.addColorStop(0, '#141312');
    g.addColorStop(0.75, '#2b2926');
    g.addColorStop(1, '#46433e');
  }
  ctx.fillStyle = g;
  ctx.fillRect(x, y, mw, mh);

  // Crisp brutalist edge highlight
  ctx.fillStyle = 'rgba(245, 232, 200, 0.14)';
  ctx.fillRect(litLeft ? x : x + mw - 2, y, 2, mh);
}

// --- Christianity ---

function drawChristianityFortress(ctx: CanvasRenderingContext2D, w: number, h: number, t: number): void {
  // Deep burnt-umber Renaissance vault backdrop
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#1c1512');
  bg.addColorStop(1, '#0c0a0a');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Monumental brutalist concrete nave piers
  drawBrutalistMonolith(ctx, w * 0.06, 0, w * 0.16, h, false);
  drawBrutalistMonolith(ctx, w * 0.78, 0, w * 0.16, h, true);

  // Blazing golden-ratio oculus at top center
  const ox = w * 0.5;
  const oy = h * 0.22;
  const pulse = 1 + Math.sin(t * 0.5) * 0.03;
  drawChiaroscuroShaft(ctx, ox, oy, w * 0.56, h, w * 0.34, 'rgba(246, 208, 122, 0.26)');

  drawGoldConstructionCircle(ctx, ox, oy, Math.min(w, h) * 0.13 * pulse, 0.8);
  drawGoldConstructionCircle(ctx, ox, oy, Math.min(w, h) * 0.17, 0.32);

  // Stark cruciform shadow-light intersection
  ctx.fillStyle = 'rgba(246, 208, 122, 0.16)';
  ctx.fillRect(ox - 2, h * 0.08, 4, h * 0.84);
  ctx.fillRect(w * 0.32, h * 0.36, w * 0.36, 3);
}

function drawChristianityPasture(ctx: CanvasRenderingContext2D, w: number, h: number, t: number): void {
  // Ultramarine Renaissance sky over brutalist stone aqueduct arches
  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.68);
  sky.addColorStop(0, '#0f1b38');
  sky.addColorStop(0.65, '#1e3a6e');
  sky.addColorStop(1, '#d4a359');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // One-point perspective concrete colonnade
  const vx = w * 0.5;
  const vy = h * 0.52;
  ctx.strokeStyle = 'rgba(244, 224, 175, 0.25)';
  ctx.lineWidth = 1.5;
  for (let i = -4; i <= 4; i++) {
    ctx.beginPath();
    ctx.moveTo(vx + i * w * 0.18, h);
    ctx.lineTo(vx, vy);
    ctx.stroke();
  }

  for (let i = 0; i < 5; i++) {
    const aw = w * (0.14 + i * 0.03);
    const x = w * 0.08 + i * w * 0.18;
    ctx.fillStyle = '#1e1d1b';
    ctx.fillRect(x, h * 0.36, aw * 0.22, h * 0.64);
    ctx.beginPath();
    ctx.arc(x + aw * 0.55, h * 0.42, aw * 0.36, Math.PI, 0);
    ctx.lineWidth = 14;
    ctx.strokeStyle = '#252320';
    ctx.stroke();
  }

  drawGoldConstructionCircle(ctx, vx, vy, 58 + Math.sin(t * 0.6) * 4, 0.65);
}

function drawChristianityAgape(ctx: CanvasRenderingContext2D, w: number, h: number, t: number): void {
  // Crimson-lake Renaissance glaze inside coffered brutalist apse
  const bg = ctx.createRadialGradient(w * 0.5, h * 0.48, 20, w * 0.5, h * 0.5, Math.max(w, h) * 0.7);
  bg.addColorStop(0, '#591522');
  bg.addColorStop(0.55, '#241115');
  bg.addColorStop(1, '#0b090a');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Three interlocking gold-leaf halos
  const r = Math.min(w, h) * 0.22;
  const drift = Math.sin(t * 0.5) * 10;
  drawGoldConstructionCircle(ctx, w * 0.5 - r * 0.42 + drift, h * 0.48, r, 0.7);
  drawGoldConstructionCircle(ctx, w * 0.5 + r * 0.42 - drift, h * 0.48, r, 0.7);
  drawGoldConstructionCircle(ctx, w * 0.5, h * 0.48 - r * 0.35, r, 0.45);
}

// --- Judaism ---

function drawJudaismCreation(ctx: CanvasRenderingContext2D, w: number, h: number, t: number): void {
  // Primordial abyssal darkness ("darkness was on the face of the deep")
  const abyss = ctx.createLinearGradient(0, 0, 0, h);
  abyss.addColorStop(0, '#040407');
  abyss.addColorStop(0.62, '#090b14');
  abyss.addColorStop(1, '#03050a');
  ctx.fillStyle = abyss;
  ctx.fillRect(0, 0, w, h);

  // Brutalist primordial monoliths framing the void
  drawBrutalistMonolith(ctx, 0, 0, w * 0.14, h * 0.68, false);
  drawBrutalistMonolith(ctx, w * 0.86, 0, w * 0.14, h * 0.68, true);

  // The First Light ("Let there be light") — blinding Renaissance chiaroscuro burst
  const lx = w * 0.5;
  const ly = h * 0.24;
  const pulse = 1 + Math.sin(t * 0.6) * 0.04;

  const firstLight = ctx.createRadialGradient(lx, ly, 4, lx, ly, Math.max(w, h) * 0.56 * pulse);
  firstLight.addColorStop(0, 'rgba(255, 252, 235, 0.95)');
  firstLight.addColorStop(0.14, 'rgba(253, 224, 120, 0.65)');
  firstLight.addColorStop(0.4, 'rgba(196, 145, 58, 0.2)');
  firstLight.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = firstLight;
  ctx.fillRect(0, 0, w, h);

  drawChiaroscuroShaft(ctx, lx, ly, lx, h * 0.72, w * 0.36, 'rgba(255, 246, 200, 0.34)');

  // Golden-ratio Renaissance creation rings around the First Light
  drawGoldConstructionCircle(ctx, lx, ly, Math.min(w, h) * 0.11 * pulse, 0.85);
  drawGoldConstructionCircle(ctx, lx, ly, Math.min(w, h) * 0.2, 0.42);

  // Face of the deep waters below catching the First Light
  const waterTop = h * 0.68;
  ctx.fillStyle = '#050811';
  ctx.fillRect(0, waterTop, w, h - waterTop);

  ctx.save();
  for (let i = 0; i < 11; i++) {
    const ry = waterTop + 10 + i * ((h - waterTop) / 11);
    const wave = Math.sin(t * 0.9 + i * 0.8) * 18;
    const span = w * (0.28 - i * 0.015);
    const alpha = Math.max(0.06, 0.45 - i * 0.035);
    ctx.strokeStyle = `rgba(253, 224, 130, ${alpha.toFixed(2)})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(lx - span + wave, ry);
    ctx.lineTo(lx + span + wave, ry);
    ctx.stroke();
  }
  ctx.restore();
}

function drawJudaismCreationMan(ctx: CanvasRenderingContext2D, w: number, h: number, t: number): void {
  // Renaissance ultramarine & burnt-umber sky over raw brutalist earth
  const sky = ctx.createLinearGradient(0, 0, w, h);
  sky.addColorStop(0, '#0f172a');
  sky.addColorStop(0.5, '#2b1e1a');
  sky.addColorStop(1, '#11100f');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // Brutalist earthen slab rising on the left (humanity formed from dust)
  drawBrutalistMonolith(ctx, 0, h * 0.56, w * 0.42, h * 0.44, true);

  // Monumental celestial concrete vault descending from upper-right
  drawBrutalistMonolith(ctx, w * 0.58, 0, w * 0.42, h * 0.42, false);

  // Vitruvian sacred square & circle in gold leaf (Image of God / Tzelem Elohim)
  const cx = w * 0.5;
  const cy = h * 0.5;
  const r = Math.min(w, h) * 0.28;
  drawGoldConstructionCircle(ctx, cx, cy, r, 0.55);
  ctx.save();
  ctx.strokeStyle = 'rgba(218, 178, 92, 0.42)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(cx - r * 0.82, cy - r * 0.82, r * 1.64, r * 1.64);
  ctx.restore();

  // Reaching brutalist-sculpted arms / beams converging at the center spark
  ctx.save();
  ctx.fillStyle = '#332f2b';
  // Earthly arm reaching up-right
  ctx.beginPath();
  ctx.moveTo(w * 0.24, h * 0.64);
  ctx.lineTo(cx - 26, cy + 10);
  ctx.lineTo(cx - 18, cy + 28);
  ctx.lineTo(w * 0.28, h * 0.78);
  ctx.closePath();
  ctx.fill();

  // Divine arm/beam reaching down-left
  ctx.fillStyle = '#47433e';
  ctx.beginPath();
  ctx.moveTo(w * 0.76, h * 0.34);
  ctx.lineTo(cx + 26, cy - 10);
  ctx.lineTo(cx + 18, cy - 28);
  ctx.lineTo(w * 0.72, h * 0.2);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Blinding Renaissance spark in the gap between the reaching hands
  const pulse = 1 + Math.sin(t * 0.9) * 0.08;
  const spark = ctx.createRadialGradient(cx, cy, 2, cx, cy, Math.min(w, h) * 0.28 * pulse);
  spark.addColorStop(0, 'rgba(255, 252, 235, 0.98)');
  spark.addColorStop(0.18, 'rgba(253, 224, 110, 0.7)');
  spark.addColorStop(0.5, 'rgba(217, 119, 6, 0.18)');
  spark.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = spark;
  ctx.fillRect(0, 0, w, h);

  drawChiaroscuroShaft(ctx, cx, cy, cx, h, w * 0.26, 'rgba(253, 224, 130, 0.16)');
}

function drawJudaismMenorah(ctx: CanvasRenderingContext2D, w: number, h: number, t: number): void {
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#0e172a');
  bg.addColorStop(1, '#181614');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Split brutalist Jerusalem-stone monoliths
  drawBrutalistMonolith(ctx, w * 0.04, h * 0.14, w * 0.22, h * 0.86, false);
  drawBrutalistMonolith(ctx, w * 0.74, h * 0.14, w * 0.22, h * 0.86, true);

  // Seven ascending golden light beams
  const cx = w * 0.5;
  for (let i = -3; i <= 3; i++) {
    const bx = cx + i * w * 0.055;
    const by = h * (0.28 + Math.abs(i) * 0.035);
    drawChiaroscuroShaft(ctx, bx, by, bx, 0, 18, 'rgba(250, 204, 21, 0.26)');
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(bx, by, 4.5 + Math.sin(t * 2 + i) * 1.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Subtle gold-leaf Star of David geometric construction
  const r = Math.min(w, h) * 0.26;
  ctx.strokeStyle = 'rgba(218, 178, 92, 0.38)';
  ctx.lineWidth = 1.8;
  for (const dir of [1, -1]) {
    ctx.beginPath();
    for (let k = 0; k < 3; k++) {
      const a = -Math.PI / 2 * dir + (k * Math.PI * 2) / 3;
      const px = cx + Math.cos(a) * r;
      const py = h * 0.54 + Math.sin(a) * r;
      if (k === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.stroke();
  }
}

function drawJudaismTorah(ctx: CanvasRenderingContext2D, w: number, h: number, t: number): void {
  ctx.fillStyle = '#141312';
  ctx.fillRect(0, 0, w, h);

  // Twin monumental brutalist stone tablets
  const tw = Math.min(w * 0.24, 260);
  const th = h * 0.68;
  drawBrutalistMonolith(ctx, w * 0.5 - tw - 16, h * 0.18, tw, th, false);
  drawBrutalistMonolith(ctx, w * 0.5 + 16, h * 0.18, tw, th, true);

  // Shekhinah golden-sapphire radiance in the central cleft
  const glow = ctx.createRadialGradient(w * 0.5, h * 0.44, 8, w * 0.5, h * 0.44, Math.min(w, h) * 0.38);
  glow.addColorStop(0, 'rgba(253, 224, 71, 0.38)');
  glow.addColorStop(0.5, 'rgba(56, 189, 248, 0.14)');
  glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);
  drawGoldConstructionCircle(ctx, w * 0.5, h * 0.44, 110 + Math.sin(t * 0.5) * 6, 0.55);
}

// --- Islam ---

function drawIslamMuqarnas(ctx: CanvasRenderingContext2D, w: number, h: number, t: number): void {
  // Deep lapis-lazuli Renaissance dome glaze over dark stone
  const bg = ctx.createRadialGradient(w * 0.5, h * 0.5, 20, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
  bg.addColorStop(0, '#102a5c');
  bg.addColorStop(0.6, '#0a1428');
  bg.addColorStop(1, '#07090f');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // 12-fold gold-leaf girih star geometry
  const cx = w * 0.5;
  const cy = h * 0.5;
  const maxR = Math.min(w, h) * 0.44;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(t * 0.03);
  ctx.strokeStyle = 'rgba(234, 179, 8, 0.45)';
  ctx.lineWidth = 1.6;
  for (let ring = 1; ring <= 3; ring++) {
    const r = (maxR * ring) / 3;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 12; i++) {
      const a1 = (i * Math.PI * 2) / 12;
      const a2 = ((i + 5) * Math.PI * 2) / 12;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a1) * r, Math.sin(a1) * r);
      ctx.lineTo(Math.cos(a2) * r, Math.sin(a2) * r);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawIslamMihrab(ctx: CanvasRenderingContext2D, w: number, h: number, t: number): void {
  ctx.fillStyle = '#111312';
  ctx.fillRect(0, 0, w, h);

  // Brutalist concrete pointed mihrab recess
  const cx = w * 0.5;
  const archW = Math.min(w * 0.48, 520);
  const g = ctx.createLinearGradient(0, h * 0.1, 0, h);
  g.addColorStop(0, '#064e3b');
  g.addColorStop(0.6, '#14261f');
  g.addColorStop(1, '#0b0d0c');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(cx - archW * 0.5, h);
  ctx.lineTo(cx - archW * 0.5, h * 0.42);
  ctx.quadraticCurveTo(cx - archW * 0.4, h * 0.18, cx, h * 0.1);
  ctx.quadraticCurveTo(cx + archW * 0.4, h * 0.18, cx + archW * 0.5, h * 0.42);
  ctx.lineTo(cx + archW * 0.5, h);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = 'rgba(234, 179, 8, 0.68)';
  ctx.lineWidth = 3;
  ctx.stroke();

  drawChiaroscuroShaft(ctx, cx, h * 0.12, cx, h, w * 0.25, 'rgba(250, 204, 21, 0.18)');
  drawGoldConstructionCircle(ctx, cx, h * 0.45, 72 + Math.sin(t * 0.5) * 4, 0.5);
}

// --- Buddhism ---

function drawBuddhismStupa(ctx: CanvasRenderingContext2D, w: number, h: number, t: number): void {
  // Warm Renaissance saffron-twilight sfumato sky
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#161326');
  sky.addColorStop(0.6, '#38221e');
  sky.addColorStop(1, '#121010');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // Colossal stepped brutalist concrete stupa terraces
  const cx = w * 0.5;
  for (let i = 0; i < 4; i++) {
    const sw = w * (0.68 - i * 0.14);
    const sh = h * 0.11;
    const sy = h * (0.78 - i * 0.1);
    drawBrutalistMonolith(ctx, cx - sw * 0.5, sy, sw, sh, i % 2 === 0);
  }

  // Luminous Dharma-wheel gold-leaf halo
  const hy = h * 0.32;
  const r = Math.min(w, h) * 0.2;
  drawGoldConstructionCircle(ctx, cx, hy, r, 0.72);
  ctx.save();
  ctx.translate(cx, hy);
  ctx.rotate(t * 0.05);
  ctx.strokeStyle = 'rgba(250, 204, 21, 0.45)';
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    ctx.stroke();
  }
  ctx.restore();
}

function drawBuddhismBodhi(ctx: CanvasRenderingContext2D, w: number, h: number, t: number): void {
  ctx.fillStyle = '#121110';
  ctx.fillRect(0, 0, w, h);

  // Stark brutalist courtyard walls & floor perspective
  drawBrutalistMonolith(ctx, 0, 0, w * 0.18, h, false);
  drawBrutalistMonolith(ctx, w * 0.82, 0, w * 0.18, h, true);

  drawChiaroscuroShaft(ctx, w * 0.34, 0, w * 0.54, h, w * 0.28, 'rgba(253, 224, 71, 0.22)');

  const cx = w * 0.5;
  const cy = h * 0.52;
  for (let i = 1; i <= 4; i++) {
    drawGoldConstructionCircle(ctx, cx, cy, i * 52 + Math.sin(t * 0.4 + i) * 3, 0.48 - i * 0.08);
  }
}

// --- Hinduism ---

function drawHinduismYantra(ctx: CanvasRenderingContext2D, w: number, h: number, t: number): void {
  // Deep basalt brutalist slate with saffron-vermilion sacred radiance
  const bg = ctx.createRadialGradient(w * 0.5, h * 0.5, 16, w * 0.5, h * 0.5, Math.max(w, h) * 0.65);
  bg.addColorStop(0, '#7c2d12');
  bg.addColorStop(0.55, '#231311');
  bg.addColorStop(1, '#0c0a0a');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const cx = w * 0.5;
  const cy = h * 0.5;
  const baseR = Math.min(w, h) * 0.36;

  // Sri Yantra interlocking sacred triangles in gold leaf
  ctx.save();
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.56)';
  ctx.lineWidth = 2;
  const scales = [1.0, 0.78, 0.56, 0.36];
  scales.forEach((s, idx) => {
    const dir = idx % 2 === 0 ? 1 : -1;
    const r = baseR * s;
    ctx.beginPath();
    ctx.moveTo(cx, cy - r * dir);
    ctx.lineTo(cx - r * 0.86, cy + r * 0.58 * dir);
    ctx.lineTo(cx + r * 0.86, cy + r * 0.58 * dir);
    ctx.closePath();
    ctx.stroke();
  });
  drawGoldConstructionCircle(ctx, cx, cy, baseR * (1.06 + Math.sin(t * 0.4) * 0.02), 0.6);
  ctx.restore();
}

function drawHinduismShikhara(ctx: CanvasRenderingContext2D, w: number, h: number, t: number): void {
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#1e1b4b');
  sky.addColorStop(0.65, '#9a3412');
  sky.addColorStop(1, '#141110');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // Towering brutalist stepped temple shikhara silhouette
  const cx = w * 0.5;
  for (let i = 0; i < 6; i++) {
    const tw = w * (0.56 - i * 0.075);
    const th = h * 0.1;
    const ty = h * (0.85 - i * 0.09);
    drawBrutalistMonolith(ctx, cx - tw * 0.5, ty, tw, th, i % 2 === 0);
  }

  drawChiaroscuroShaft(ctx, cx, h * 0.16, cx, h, w * 0.32, 'rgba(251, 146, 60, 0.24)');
  drawGoldConstructionCircle(ctx, cx, h * 0.26, Math.min(w, h) * 0.16 + Math.sin(t * 0.5) * 4, 0.68);
}
