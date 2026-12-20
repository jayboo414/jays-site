import {
  CharacterAppearance,
  ChestEntity,
  DOOR_HALF,
  DungeonRoom,
  EnemyEntity,
  EquipSlot,
  FloorShopState,
  FLOOR_THEMES,
  getTrapState,
  GroundDrop,
  RARITY_INFO,
  RogueItem,
  ROOM_H,
  ROOM_W,
  RoomEventState,
  RoomHazard,
  RoomObstacle,
  WALL_T
} from './rogue-data';

const ROGUE_SPRITES = new Map<string, HTMLImageElement>();

function getRogueSprite(name: string): HTMLImageElement | null {
  if (typeof Image === 'undefined') return null;
  let img = ROGUE_SPRITES.get(name);
  if (!img) {
    img = new Image();
    img.onload = () => {
      bgCacheKey = '';
    };
    img.src = `images/rogue/${name}.webp?v=2`;
    ROGUE_SPRITES.set(name, img);
  }
  return img.complete && img.naturalWidth > 0 ? img : null;
}

function drawPixelSprite(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  size: number,
  facing = 1
): void {
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  if (facing < 0) {
    ctx.scale(-1, 1);
  }
  ctx.drawImage(img, -size * 0.5, -size * 0.58, size, size);
  ctx.restore();
}

const CUSTOM_HERO_CACHE = new Map<string, HTMLCanvasElement>();

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function rgbToHsv(r: number, g: number, b: number): [number, number, number] {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const d = max - min;
  let h = 0;
  if (d > 0) {
    if (max === rn) h = ((gn - bn) / d) % 6;
    else if (max === gn) h = (bn - rn) / d + 2;
    else h = (rn - gn) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  const s = max === 0 ? 0 : d / max;
  return [h, s, max];
}

function tintByLuminance(targetRgb: [number, number, number], lum: number, boost = 1.15): [number, number, number] {
  const factor = Math.min(1.35, Math.max(0.25, lum * boost));
  return [
    Math.min(255, Math.round(targetRgb[0] * factor)),
    Math.min(255, Math.round(targetRgb[1] * factor)),
    Math.min(255, Math.round(targetRgb[2] * factor))
  ];
}

function getCustomizedHeroCanvas(
  app: CharacterAppearance,
  frame: 'idle' | 'walk1' | 'walk2' = 'idle'
): HTMLCanvasElement | null {
  const spriteName = frame === 'idle' ? `hero_${app.starterClass}` : `hero_${app.starterClass}_${frame}`;
  const baseImg = getRogueSprite(spriteName) ?? getRogueSprite(`hero_${app.starterClass}`);
  if (!baseImg || typeof document === 'undefined') return null;

  const key = `${spriteName}|${app.skinColor}|${app.hairColor}|${app.eyeColor}|${app.tunicColor}`;
  const cached = CUSTOM_HERO_CACHE.get(key);
  if (cached) return cached;

  const w = baseImg.naturalWidth || 128;
  const h = baseImg.naturalHeight || 128;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const cctx = canvas.getContext('2d');
  if (!cctx) return null;

  cctx.imageSmoothingEnabled = false;
  cctx.drawImage(baseImg, 0, 0, w, h);

  const imgData = cctx.getImageData(0, 0, w, h);
  const d = imgData.data;
  const skinRgb = hexToRgb(app.skinColor);
  const tunicRgb = hexToRgb(app.tunicColor);
  const hairRgb = hexToRgb(app.hairColor);

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 4;
      const a = d[idx + 3];
      if (a < 128) continue;
      const r = d[idx];
      const g = d[idx + 1];
      const b = d[idx + 2];

      const [hue, sat, val] = rgbToHsv(r, g, b);
      const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

      // Clear baked-in weapon (blade/staff/shaft + hilt/pommel) on the left hand side
      if ((x < 44 && y < 112) || (x < 49 && y >= 54 && y <= 92)) {
        d[idx + 3] = 0;
        continue;
      }

      // Preserve dark pixel outlines for remaining pixels
      if (r < 42 && g < 42 && b < 42) continue;

      // Hair / Feather recolor
      const isSwordsmanHair = app.starterClass === 'swordsman' && y < 46 && hue >= 10 && hue <= 42 && val < 0.62 && sat > 0.25;
      const isMageHair = app.starterClass === 'battlemage' && y >= 38 && y <= 60 && x >= 44 && x <= 88 && val < 0.45 && sat > 0.2;
      const isLancerFeather = app.starterClass === 'lancer' && y < 44 && (hue <= 22 || hue >= 335) && sat > 0.35;
      const isBerserkerTopHair = app.starterClass === 'berserker' && y < 36 && x >= 50 && x <= 86 && (hue <= 25 || hue >= 330) && sat > 0.25;
      if (isSwordsmanHair || isMageHair || isLancerFeather || isBerserkerTopHair) {
        const [nr, ng, nb] = tintByLuminance(hairRgb, lum, 1.35);
        d[idx] = nr;
        d[idx + 1] = ng;
        d[idx + 2] = nb;
        continue;
      }

      // Skin recolor
      if (hue >= 10 && hue <= 42 && sat >= 0.18 && sat <= 0.68 && val >= 0.48 && y < 95) {
        const [nr, ng, nb] = tintByLuminance(skinRgb, lum, 1.18);
        d[idx] = nr;
        d[idx + 1] = ng;
        d[idx + 2] = nb;
        continue;
      }

      // Tunic / armor primary color recolor
      const isTunic =
        (app.starterClass === 'swordsman' && hue >= 195 && hue <= 235 && sat > 0.35) ||
        (app.starterClass === 'lancer' && hue >= 95 && hue <= 165 && sat > 0.3) ||
        (app.starterClass === 'battlemage' && hue >= 245 && hue <= 295 && sat > 0.25) ||
        (app.starterClass === 'berserker' && (hue <= 15 || hue >= 340) && sat > 0.35);

      if (isTunic) {
        const [nr, ng, nb] = tintByLuminance(tunicRgb, lum, 1.28);
        d[idx] = nr;
        d[idx + 1] = ng;
        d[idx + 2] = nb;
      }
    }
  }

  cctx.putImageData(imgData, 0, 0);

  const p = (px: number, py: number, pw: number, ph: number, col: string) => {
    cctx.fillStyle = col;
    cctx.fillRect(px, py, pw, ph);
  };

  // Explicit pixel-art eye color irises at exact measured eye coordinates
  const eyeCoords: Record<CharacterAppearance['starterClass'], [number, number, number, number]> = {
    swordsman: [58, 42, 77, 42],
    lancer: [62, 52, 77, 52],
    battlemage: [62, 50, 78, 50],
    berserker: [63, 47, 77, 47]
  };
  const [lx, ly, rx, ry] = eyeCoords[app.starterClass];
  const eyeDark = shade(app.eyeColor, -0.3);
  for (const [ex, ey] of [[lx, ly], [rx, ry]]) {
    p(ex, ey, 4, 4, app.eyeColor);
    p(ex, ey, 4, 1, eyeDark);
    p(ex + 2, ey + 1, 1, 1, '#ffffff');
  }

  if (CUSTOM_HERO_CACHE.size > 48) {
    CUSTOM_HERO_CACHE.clear();
  }
  CUSTOM_HERO_CACHE.set(key, canvas);
  return canvas;
}

export interface ProjectileEntity {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  fromPlayer: boolean;
  dmg: number;
  color: string;
  coreColor: string;
  life: number;
  pierce: number;
}

export interface SlashEffect {
  x: number;
  y: number;
  angle: number;
  arcSpan: number;
  reach: number;
  color: string;
  accent: string;
  life: number;
  maxLife: number;
  isThrust: boolean;
}

export interface LightningArc {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  life: number;
}

export interface FloatingText {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  big: boolean;
  life: number;
  maxLife: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  color: string;
  life: number;
  maxLife: number;
}

export interface HeroRenderState {
  x: number;
  y: number;
  facing: number;
  aimAngle: number;
  walkPhase: number;
  isMoving: boolean;
  swingProgress: number;
  hitFlash: number;
  isBlocking?: boolean;
  isCharged?: boolean;
  appearance: CharacterAppearance;
  equipped: Record<EquipSlot, RogueItem | null>;
}

const OUT = '#1a120b';
const TAU = Math.PI * 2;

// ===================================================================
// Shading utilities (memoized colors + cached gradients => cheap per frame)
// ===================================================================
const shadeMemo = new Map<string, string>();

export function shade(hex: string, amt: number): string {
  if (!hex || hex[0] !== '#') return hex;
  const key = hex + '|' + amt.toFixed(3);
  const hit = shadeMemo.get(key);
  if (hit) return hit;
  let h = hex.slice(1);
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  const n = parseInt(h.slice(0, 6), 16);
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) =>
    amt >= 0 ? Math.round(c + (255 - c) * amt) : Math.round(c * (1 + amt))
  );
  const out = '#' + ch.map((v) => Math.max(0, Math.min(255, v)).toString(16).padStart(2, '0')).join('');
  if (shadeMemo.size > 2000) shadeMemo.clear();
  shadeMemo.set(key, out);
  return out;
}

const gradMemo = new WeakMap<CanvasRenderingContext2D, Map<string, CanvasGradient>>();

function memoGrad(ctx: CanvasRenderingContext2D, key: string, make: () => CanvasGradient): CanvasGradient {
  let m = gradMemo.get(ctx);
  if (!m) {
    m = new Map();
    gradMemo.set(ctx, m);
  }
  let g = m.get(key);
  if (!g) {
    if (m.size > 600) m.clear();
    g = make();
    m.set(key, g);
  }
  return g;
}

/** Glossy spherical shading (light from top-left), centered at (ox, oy) in local space. */
function orb(ctx: CanvasRenderingContext2D, base: string, r: number, ox = 0, oy = 0): CanvasGradient {
  const rr = Math.max(2, Math.round(r));
  const key = `o${base}${rr}|${Math.round(ox)}|${Math.round(oy)}`;
  return memoGrad(ctx, key, () => {
    const g = ctx.createRadialGradient(ox - rr * 0.38, oy - rr * 0.48, rr * 0.06, ox, oy, rr * 1.18);
    g.addColorStop(0, shade(base, 0.5));
    g.addColorStop(0.42, base);
    g.addColorStop(1, shade(base, -0.45));
    return g;
  });
}

/** Vertical light-to-dark gradient. */
function vgrad(ctx: CanvasRenderingContext2D, base: string, y0: number, y1: number): CanvasGradient {
  const key = `v${base}${Math.round(y0)}|${Math.round(y1)}`;
  return memoGrad(ctx, key, () => {
    const g = ctx.createLinearGradient(0, y0, 0, y1);
    g.addColorStop(0, shade(base, 0.28));
    g.addColorStop(0.5, base);
    g.addColorStop(1, shade(base, -0.38));
    return g;
  });
}

/** Horizontal cylinder gradient (lit left, shadow right). */
function hgrad(ctx: CanvasRenderingContext2D, base: string, x0: number, x1: number): CanvasGradient {
  const key = `h${base}${Math.round(x0)}|${Math.round(x1)}`;
  return memoGrad(ctx, key, () => {
    const g = ctx.createLinearGradient(x0, 0, x1, 0);
    g.addColorStop(0, shade(base, -0.2));
    g.addColorStop(0.28, shade(base, 0.35));
    g.addColorStop(0.6, base);
    g.addColorStop(1, shade(base, -0.45));
    return g;
  });
}

function gloss(ctx: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, a = 0.38): void {
  ctx.fillStyle = `rgba(255,255,255,${a})`;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, -0.55, 0, TAU);
  ctx.fill();
}

function seeded(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hash01(i: number): number {
  const v = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
  return v - Math.floor(v);
}

// ===================================================================
// Offscreen background cache (floor, walls, doors, static props render once per room state)
// ===================================================================
let bgCacheCanvas: HTMLCanvasElement | null = null;
let bgCacheCtx: CanvasRenderingContext2D | null = null;
let bgCacheKey = '';
let torchSpots: Array<{ x: number; y: number }> = [];
let candleSpots: Array<{ x: number; y: number; small: boolean }> = [];
let vignetteCanvas: HTMLCanvasElement | null = null;

export function invalidateRoomBgCache(): void {
  bgCacheKey = '';
}

function ensureVignette(): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  if (vignetteCanvas) return vignetteCanvas;
  vignetteCanvas = document.createElement('canvas');
  vignetteCanvas.width = ROOM_W;
  vignetteCanvas.height = ROOM_H;
  const v = vignetteCanvas.getContext('2d');
  if (v) {
    const g = v.createRadialGradient(ROOM_W / 2, ROOM_H / 2, ROOM_H * 0.32, ROOM_W / 2, ROOM_H / 2, ROOM_W * 0.62);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, 'rgba(6,4,12,0.42)');
    v.fillStyle = g;
    v.fillRect(0, 0, ROOM_W, ROOM_H);
  }
  return vignetteCanvas;
}

function ensureBgCache(floor: number, room: DungeonRoom, locked: boolean): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const key = `${floor}:${room.gx},${room.gy}:${locked ? 1 : 0}:${room.shop ? 1 : 0}`;
  if (bgCacheCanvas && bgCacheKey === key) {
    return bgCacheCanvas;
  }

  if (!bgCacheCanvas) {
    bgCacheCanvas = document.createElement('canvas');
    bgCacheCanvas.width = ROOM_W;
    bgCacheCanvas.height = ROOM_H;
    bgCacheCtx = bgCacheCanvas.getContext('2d');
  }
  if (!bgCacheCtx) return null;

  const ctx = bgCacheCtx;
  const theme = FLOOR_THEMES[floor] ?? FLOOR_THEMES[1];
  const rnd = seeded(floor * 7919 + (room.gx + 50) * 131 + (room.gy + 50) * 17);
  torchSpots = [];
  candleSpots = [];

  ctx.save();
  ctx.clearRect(0, 0, ROOM_W, ROOM_H);
  drawFloorTiles(ctx, floor, theme, rnd);
  drawFloorDecor(ctx, floor, room, rnd);
  drawInnerAmbient(ctx, floor);
  if (room.shop) drawShopRug(ctx, room.shop.x, room.shop.y);
  drawWalls(ctx, floor, theme, rnd);

  if (room.doors.n) drawDoor(ctx, 'n', locked, theme);
  if (room.doors.s) drawDoor(ctx, 's', locked, theme);
  if (room.doors.w) drawDoor(ctx, 'w', locked, theme);
  if (room.doors.e) drawDoor(ctx, 'e', locked, theme);

  drawCornerTowers(ctx, floor, theme);

  for (const hz of room.hazards ?? []) {
    drawStaticHazardBase(ctx, hz, floor);
  }

  for (const o of room.obstacles) {
    drawStaticObstacleBase(ctx, o, floor, rnd);
  }
  ctx.restore();

  bgCacheKey = key;
  return bgCacheCanvas;
}

type Theme = (typeof FLOOR_THEMES)[number];

function drawFloorTiles(ctx: CanvasRenderingContext2D, floor: number, theme: Theme, rnd: () => number): void {
  const x0 = WALL_T;
  const y0 = WALL_T;
  const x1 = ROOM_W - WALL_T;
  const y1 = ROOM_H - WALL_T;
  const floorImg = getRogueSprite(`floor_${floor}`);
  if (floorImg) {
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.beginPath();
    ctx.rect(x0, y0, x1 - x0, y1 - y0);
    ctx.clip();
    const tileSize = 64;
    for (let y = y0; y < y1; y += tileSize) {
      for (let x = x0; x < x1; x += tileSize) {
        ctx.drawImage(floorImg, x, y, tileSize, tileSize);
      }
    }
    ctx.restore();
    return;
  }
  ctx.fillStyle = shade(theme.floorBase, -0.42);
  ctx.fillRect(x0, y0, x1 - x0, y1 - y0);

  const rowH = 37;
  let row = 0;
  for (let y = y0; y < y1; y += rowH, row++) {
    const h = Math.min(rowH, y1 - y);
    let x = x0 - (row % 2 ? 28 : 6) - rnd() * 12;
    while (x < x1) {
      const w = 46 + Math.floor(rnd() * 36);
      const sx = Math.max(x0, x);
      const ex = Math.min(x1, x + w);
      if (ex - sx > 8) {
        const base = rnd() < 0.5 ? theme.floorBase : theme.floorAlt;
        const c = shade(base, (rnd() - 0.5) * 0.2);
        const g = ctx.createLinearGradient(sx, y, ex, y + h);
        g.addColorStop(0, shade(c, 0.16));
        g.addColorStop(0.55, c);
        g.addColorStop(1, shade(c, -0.16));
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.roundRect(sx + 1.6, y + 1.6, ex - sx - 3.2, h - 3.2, 6);
        ctx.fill();

        ctx.lineWidth = 1.3;
        ctx.strokeStyle = 'rgba(255,255,255,0.13)';
        ctx.beginPath();
        ctx.moveTo(sx + 6, y + 3);
        ctx.lineTo(ex - 6, y + 3);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(0,0,0,0.25)';
        ctx.beginPath();
        ctx.moveTo(sx + 6, y + h - 2.6);
        ctx.lineTo(ex - 6, y + h - 2.6);
        ctx.stroke();

        if (rnd() < 0.16) {
          ctx.strokeStyle = 'rgba(0,0,0,0.32)';
          ctx.lineWidth = 1.1;
          const cx = sx + 8 + rnd() * (ex - sx - 16);
          const cy = y + 6 + rnd() * (h - 12);
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(cx + 6 + rnd() * 6, cy + 3 + rnd() * 4);
          ctx.lineTo(cx + 10 + rnd() * 8, cy - 2 + rnd() * 3);
          ctx.stroke();
        }
        if (rnd() < 0.3) {
          ctx.fillStyle = 'rgba(0,0,0,0.14)';
          for (let k = 0; k < 4; k++) {
            ctx.fillRect(sx + 6 + rnd() * (ex - sx - 12), y + 6 + rnd() * (h - 12), 1.6, 1.6);
          }
        }
        // Minecraft/Terraria crisp 4px pixel-art bevel, weathered grit & ore/moss flecks
        ctx.fillStyle = 'rgba(255,255,255,0.14)';
        ctx.fillRect(Math.round(sx + 3), Math.round(y + 3), 4, 4);
        // Micro stone grit & pitted speckles
        ctx.fillStyle = 'rgba(0,0,0,0.24)';
        for (let g = 0; g < 6; g++) {
          ctx.fillRect(
            Math.round(sx + 4 + rnd() * (ex - sx - 10)),
            Math.round(y + 4 + rnd() * (h - 10)),
            2,
            2
          );
        }
        ctx.fillStyle = 'rgba(255,255,255,0.09)';
        for (let g = 0; g < 3; g++) {
          ctx.fillRect(
            Math.round(sx + 5 + rnd() * (ex - sx - 12)),
            Math.round(y + 5 + rnd() * (h - 12)),
            2,
            2
          );
        }
        if (rnd() < 0.28) {
          ctx.fillStyle = shade(theme.accent, 0.15);
          ctx.fillRect(Math.round(sx + 8 + rnd() * (ex - sx - 18)), Math.round(y + 8 + rnd() * (h - 18)), 4, 4);
          ctx.fillStyle = 'rgba(255,255,255,0.35)';
          ctx.fillRect(Math.round(sx + 8 + rnd() * (ex - sx - 18)), Math.round(y + 8 + rnd() * (h - 18)), 2, 2);
        }
      }
      x += w;
    }
  }
}

function drawFloorDecor(ctx: CanvasRenderingContext2D, floor: number, room: DungeonRoom, rnd: () => number): void {
  const ix = () => WALL_T + 12 + rnd() * (ROOM_W - WALL_T * 2 - 24);
  const iy = () => WALL_T + 14 + rnd() * (ROOM_H - WALL_T * 2 - 28);

  // Scatter 16-bit pixel-art room decor props (candles, small candles, books, benches, skulls, chairs, pots)
  const decorProps: Array<{ name: string; size: number }> = [
    { name: 'prop_candle', size: 30 },
    { name: 'prop_small_candle', size: 22 },
    { name: 'prop_book', size: 28 },
    { name: 'prop_bench', size: 44 },
    { name: 'prop_skull', size: 26 },
    { name: 'prop_chair', size: 30 },
    { name: 'prop_pot', size: 30 },
    { name: 'prop_small_candle', size: 22 }
  ];
  const propSpots: Array<[number, number]> = [
    [WALL_T + 38, WALL_T + 28],
    [ROOM_W - WALL_T - 42, WALL_T + 28],
    [WALL_T + 42, ROOM_H - WALL_T - 30],
    [ROOM_W - WALL_T - 44, ROOM_H - WALL_T - 30],
    [WALL_T + 28, ROOM_H * 0.34],
    [ROOM_W - WALL_T - 32, ROOM_H * 0.66],
    [ROOM_W * 0.28, WALL_T + 24],
    [ROOM_W * 0.72, ROOM_H - WALL_T - 24]
  ];
  for (let i = 0; i < propSpots.length; i++) {
    const pick = decorProps[(Math.floor(rnd() * decorProps.length) + i) % decorProps.length];
    const pImg = getRogueSprite(pick.name);
    if (pImg) {
      const [px, py] = propSpots[i];
      const ox = px + (rnd() - 0.5) * 18;
      const oy = py + (rnd() - 0.5) * 14;
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.beginPath();
      ctx.ellipse(ox, oy + pick.size * 0.36, pick.size * 0.38, pick.size * 0.14, 0, 0, TAU);
      ctx.fill();
      ctx.drawImage(pImg, ox - pick.size * 0.5, oy - pick.size * 0.5, pick.size, pick.size);
      ctx.restore();
      if (pick.name === 'prop_candle' || pick.name === 'prop_small_candle') {
        candleSpots.push({ x: ox, y: oy - 4, small: pick.name === 'prop_small_candle' });
      }
    }
  }

  if (floor === 1) {
    // Soft moss/grass patches
    for (let i = 0; i < 7; i++) {
      const x = ix();
      const y = iy();
      const r = 36 + rnd() * 44;
      const g = ctx.createRadialGradient(x, y, 2, x, y, r);
      g.addColorStop(0, 'rgba(101,163,13,0.5)');
      g.addColorStop(0.7, 'rgba(77,124,15,0.22)');
      g.addColorStop(1, 'rgba(77,124,15,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(x, y, r, r * 0.7, 0, 0, TAU);
      ctx.fill();
    }
    // Grass tufts
    for (let i = 0; i < 46; i++) {
      const x = ix();
      const y = iy();
      const blades = 4 + Math.floor(rnd() * 3);
      for (let b = 0; b < blades; b++) {
        const off = (b - blades / 2) * 2;
        ctx.strokeStyle = b % 2 ? '#84cc16' : '#4d7c0f';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(x + off, y);
        ctx.quadraticCurveTo(x + off * 1.6, y - 5, x + off * 2.2 + (rnd() - 0.5) * 3, y - 8 - rnd() * 4);
        ctx.stroke();
      }
    }
    // Flowers
    const petals = ['#fde047', '#f9a8d4', '#ffffff', '#93c5fd', '#fca5a5'];
    for (const d of room.decorSeeds) {
      if (d.v < 0.45) continue;
      const col = petals[Math.floor(d.v * 97) % petals.length];
      ctx.fillStyle = '#3f6212';
      ctx.fillRect(d.x - 0.7, d.y, 1.4, 6);
      for (let p = 0; p < 5; p++) {
        const a = (p / 5) * TAU;
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(d.x + Math.cos(a) * 3, d.y + Math.sin(a) * 3, 2.3, 0, TAU);
        ctx.fill();
      }
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.arc(d.x, d.y, 1.8, 0, TAU);
      ctx.fill();
    }
    // Fallen leaves
    for (let i = 0; i < 14; i++) {
      const x = ix();
      const y = iy();
      ctx.fillStyle = rnd() < 0.5 ? '#ca8a04' : '#b45309';
      ctx.beginPath();
      ctx.ellipse(x, y, 4, 2, rnd() * 3, 0, TAU);
      ctx.fill();
    }
  } else if (floor === 2) {
    // Reflective puddles
    for (let i = 0; i < 4; i++) {
      const x = ix();
      const y = iy();
      const rx = 26 + rnd() * 30;
      const g = ctx.createRadialGradient(x - rx * 0.3, y - 4, 2, x, y, rx);
      g.addColorStop(0, 'rgba(165,243,252,0.42)');
      g.addColorStop(1, 'rgba(14,116,144,0.18)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(x, y, rx, rx * 0.42, 0, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.35)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(x - rx * 0.2, y - 3, rx * 0.45, rx * 0.12, 0, Math.PI * 1.1, Math.PI * 1.8);
      ctx.stroke();
    }
    // Glowing crystal shards & bioluminescent mushrooms
    for (const d of room.decorSeeds) {
      const cyan = d.v > 0.5;
      const halo = ctx.createRadialGradient(d.x, d.y, 1, d.x, d.y, 22);
      halo.addColorStop(0, cyan ? 'rgba(56,189,248,0.42)' : 'rgba(192,132,252,0.42)');
      halo.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(d.x, d.y, 22, 0, TAU);
      ctx.fill();
      if (d.v > 0.3) {
        for (let k = -1; k <= 1; k++) {
          const hh = 9 + (1 - Math.abs(k)) * 5;
          const base = cyan ? '#38bdf8' : '#c084fc';
          ctx.fillStyle = shade(base, 0.25);
          ctx.beginPath();
          ctx.moveTo(d.x + k * 4 - 2.5, d.y + 2);
          ctx.lineTo(d.x + k * 5, d.y - hh);
          ctx.lineTo(d.x + k * 4 + 2.5, d.y + 2);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = shade(base, -0.25);
          ctx.beginPath();
          ctx.moveTo(d.x + k * 5, d.y - hh);
          ctx.lineTo(d.x + k * 4 + 2.5, d.y + 2);
          ctx.lineTo(d.x + k * 4 + 0.3, d.y + 2);
          ctx.closePath();
          ctx.fill();
        }
      } else {
        for (let k = 0; k < 3; k++) {
          const mx = d.x + (k - 1) * 6;
          const my = d.y + (k === 1 ? -3 : 0);
          ctx.fillStyle = '#e0f2fe';
          ctx.fillRect(mx - 1, my, 2, 5);
          ctx.fillStyle = '#2dd4bf';
          ctx.beginPath();
          ctx.ellipse(mx, my, 4, 2.6, 0, Math.PI, TAU);
          ctx.fill();
        }
      }
    }
  } else {
    // Glowing lava fissures
    for (let i = 0; i < 7; i++) {
      let x = ix();
      let y = iy();
      const pts: Array<[number, number]> = [[x, y]];
      for (let s = 0; s < 4; s++) {
        x += 10 + rnd() * 18;
        y += (rnd() - 0.5) * 18;
        pts.push([x, y]);
      }
      const halo = ctx.createRadialGradient(pts[2][0], pts[2][1], 2, pts[2][0], pts[2][1], 46);
      halo.addColorStop(0, 'rgba(249,115,22,0.32)');
      halo.addColorStop(1, 'rgba(249,115,22,0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(pts[2][0], pts[2][1], 46, 0, TAU);
      ctx.fill();
      for (const [lw, col] of [
        [6.5, 'rgba(0,0,0,0.55)'],
        [3.8, '#c2410c'],
        [1.6, '#fde047']
      ] as Array<[number, string]>) {
        ctx.strokeStyle = col;
        ctx.lineWidth = lw;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(pts[0][0], pts[0][1]);
        for (let p = 1; p < pts.length; p++) ctx.lineTo(pts[p][0], pts[p][1]);
        ctx.stroke();
      }
    }
    // Ash & scattered bones
    for (const d of room.decorSeeds) {
      if (d.v > 0.7) {
        ctx.fillStyle = '#d6d3d1';
        ctx.beginPath();
        ctx.arc(d.x, d.y, 5, 0, TAU);
        ctx.fill();
        ctx.fillStyle = '#292524';
        ctx.beginPath();
        ctx.arc(d.x - 1.8, d.y - 0.5, 1.2, 0, TAU);
        ctx.arc(d.x + 1.8, d.y - 0.5, 1.2, 0, TAU);
        ctx.fill();
      } else {
        ctx.fillStyle = 'rgba(120,113,108,0.35)';
        ctx.beginPath();
        ctx.ellipse(d.x, d.y, 9 + d.v * 8, 4, 0, 0, TAU);
        ctx.fill();
      }
    }
  }
}

function drawInnerAmbient(ctx: CanvasRenderingContext2D, floor: number): void {
  const x0 = WALL_T;
  const y0 = WALL_T;
  const w = ROOM_W - WALL_T * 2;
  const h = ROOM_H - WALL_T * 2;

  // Central light pool
  const lightCol = floor === 1 ? '255,236,170' : floor === 2 ? '125,211,252' : '251,146,60';
  const lg = ctx.createRadialGradient(ROOM_W / 2, ROOM_H / 2, 20, ROOM_W / 2, ROOM_H / 2, 380);
  lg.addColorStop(0, `rgba(${lightCol},0.14)`);
  lg.addColorStop(1, `rgba(${lightCol},0)`);
  ctx.fillStyle = lg;
  ctx.fillRect(x0, y0, w, h);

  // Ambient occlusion along walls
  const ao = (gx0: number, gy0: number, gx1: number, gy1: number, a: number, rx: number, ry: number, rw: number, rh: number) => {
    const g = ctx.createLinearGradient(gx0, gy0, gx1, gy1);
    g.addColorStop(0, `rgba(0,0,0,${a})`);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(rx, ry, rw, rh);
  };
  ao(0, y0, 0, y0 + 64, 0.62, x0, y0, w, 64);
  ao(0, y0 + h, 0, y0 + h - 34, 0.4, x0, y0 + h - 34, w, 34);
  ao(x0, 0, x0 + 42, 0, 0.48, x0, y0, 42, h);
  ao(x0 + w, 0, x0 + w - 42, 0, 0.48, x0 + w - 42, y0, 42, h);
}

function drawWalls(ctx: CanvasRenderingContext2D, floor: number, theme: Theme, rnd: () => number): void {
  const faceH = 15;
  const wallImg = getRogueSprite(`wall_${floor}`);
  if (wallImg) {
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.beginPath();
    ctx.rect(0, 0, ROOM_W, WALL_T);
    ctx.rect(0, ROOM_H - WALL_T, ROOM_W, WALL_T);
    ctx.rect(0, 0, WALL_T, ROOM_H);
    ctx.rect(ROOM_W - WALL_T, 0, WALL_T, ROOM_H);
    ctx.clip();
    const tile = WALL_T;
    for (let y = 0; y < ROOM_H; y += tile) {
      for (let x = 0; x < ROOM_W; x += tile) {
        ctx.drawImage(wallImg, x, y, tile, tile);
      }
    }
    // 2.5D wall bevel & inner rim depth
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.fillRect(0, 0, ROOM_W, 3);
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fillRect(WALL_T, WALL_T - 5, ROOM_W - WALL_T * 2, 5);
    ctx.restore();

    // Place 16-bit pixel-art wall torches along the North, West, and East walls
    const torchImg = getRogueSprite('wall_torch');
    const wallTorchCoords: Array<[number, number]> = [
      [ROOM_W * 0.25, WALL_T * 0.56],
      [ROOM_W * 0.75, WALL_T * 0.56],
      [WALL_T * 0.52, ROOM_H * 0.28],
      [WALL_T * 0.52, ROOM_H * 0.72],
      [ROOM_W - WALL_T * 0.52, ROOM_H * 0.28],
      [ROOM_W - WALL_T * 0.52, ROOM_H * 0.72]
    ];
    for (const [tx, ty] of wallTorchCoords) {
      if (torchImg) {
        ctx.save();
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(torchImg, tx - 17, ty - 18, 34, 34);
        ctx.restore();
      }
      torchSpots.push({ x: tx, y: ty - 7 });
    }
    return;
  }

  ctx.fillStyle = theme.wallSide;
  ctx.fillRect(0, 0, ROOM_W, WALL_T);
  ctx.fillRect(0, ROOM_H - WALL_T, ROOM_W, WALL_T);
  ctx.fillRect(0, 0, WALL_T, ROOM_H);
  ctx.fillRect(ROOM_W - WALL_T, 0, WALL_T, ROOM_H);

  // Brick top-faces (clipped to wall bands)
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, ROOM_W, WALL_T - faceH);
  ctx.rect(0, ROOM_H - WALL_T, ROOM_W, WALL_T);
  ctx.rect(0, 0, WALL_T, ROOM_H);
  ctx.rect(ROOM_W - WALL_T, 0, WALL_T, ROOM_H);
  ctx.clip();
  let r = 0;
  for (let y = 0; y < ROOM_H; y += 12, r++) {
    const inBand = y < WALL_T || y > ROOM_H - WALL_T - 12;
    for (let x = -(r % 2) * 13; x < ROOM_W; x += 26) {
      if (!inBand && x > WALL_T && x < ROOM_W - WALL_T - 26) continue;
      ctx.fillStyle = shade(theme.wallTop, (rnd() - 0.5) * 0.26);
      ctx.fillRect(x + 1, y + 1, 24, 10);
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      ctx.fillRect(x + 1, y + 1, 24, 2);
      ctx.fillStyle = 'rgba(0,0,0,0.3)';
      ctx.fillRect(x + 1, y + 9, 24, 2);
      // Brick grit speckles & chipped edge
      ctx.fillStyle = 'rgba(0,0,0,0.34)';
      ctx.fillRect(x + 4 + ((rnd() * 14) | 0), y + 3 + ((rnd() * 4) | 0), 2, 2);
      if (rnd() < 0.32) {
        ctx.fillStyle = 'rgba(255,255,255,0.14)';
        ctx.fillRect(x + 3 + ((rnd() * 16) | 0), y + 3, 2, 2);
      }
    }
  }
  ctx.restore();

  // North wall vertical face (3/4 perspective depth)
  const fy = WALL_T - faceH;
  const fg = ctx.createLinearGradient(0, fy, 0, WALL_T);
  fg.addColorStop(0, shade(theme.wallSide, 0.18));
  fg.addColorStop(1, shade(theme.wallSide, -0.4));
  ctx.fillStyle = fg;
  ctx.fillRect(WALL_T, fy, ROOM_W - WALL_T * 2, faceH);
  ctx.strokeStyle = 'rgba(0,0,0,0.38)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(WALL_T, fy + faceH / 2);
  ctx.lineTo(ROOM_W - WALL_T, fy + faceH / 2);
  for (let x = WALL_T + 8; x < ROOM_W - WALL_T; x += 22) {
    ctx.moveTo(x, fy);
    ctx.lineTo(x, fy + faceH / 2);
    ctx.moveTo(x + 11, fy + faceH / 2);
    ctx.lineTo(x + 11, WALL_T);
  }
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.2)';
  ctx.fillRect(WALL_T, fy, ROOM_W - WALL_T * 2, 2);

  // Lips & outlines
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.fillRect(WALL_T, ROOM_H - WALL_T, ROOM_W - WALL_T * 2, 3);
  ctx.fillRect(WALL_T - 3, fy, 3, ROOM_H - WALL_T - fy);
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.fillRect(ROOM_W - WALL_T, fy, 3, ROOM_H - WALL_T - fy);

  ctx.strokeStyle = 'rgba(10,6,4,0.9)';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(WALL_T, WALL_T, ROOM_W - WALL_T * 2, ROOM_H - WALL_T * 2);
  ctx.strokeStyle = OUT;
  ctx.lineWidth = 3;
  ctx.strokeRect(1.5, 1.5, ROOM_W - 3, ROOM_H - 3);

  // Biome wall decor
  if (floor === 1) {
    // Hanging ivy
    for (let i = 0; i < 9; i++) {
      const vx = WALL_T + 40 + rnd() * (ROOM_W - WALL_T * 2 - 80);
      if (Math.abs(vx - ROOM_W / 2) < DOOR_HALF + 34) continue;
      const len = 4 + Math.floor(rnd() * 4);
      ctx.strokeStyle = '#3f6212';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(vx, 6);
      ctx.quadraticCurveTo(vx + 5, 6 + len * 4, vx - 2, 8 + len * 6.5);
      ctx.stroke();
      for (let l = 0; l < len; l++) {
        const ly = 9 + l * 6.4;
        const lx = vx + (l % 2 ? 4 : -3);
        ctx.fillStyle = l % 2 ? '#65a30d' : '#4d7c0f';
        ctx.beginPath();
        ctx.ellipse(lx, ly, 4.2, 2.8, l % 2 ? 0.6 : -0.6, 0, TAU);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.18)';
        ctx.beginPath();
        ctx.ellipse(lx - 1, ly - 1, 1.6, 0.9, 0, 0, TAU);
        ctx.fill();
      }
    }
  } else if (floor === 2) {
    // Crystals jutting from walls
    for (let i = 0; i < 12; i++) {
      const side = Math.floor(rnd() * 4);
      let x = 0;
      let y = 0;
      if (side === 0) { x = WALL_T + rnd() * (ROOM_W - WALL_T * 2); y = 14 + rnd() * 14; }
      else if (side === 1) { x = WALL_T + rnd() * (ROOM_W - WALL_T * 2); y = ROOM_H - 30 + rnd() * 14; }
      else if (side === 2) { x = 12 + rnd() * 20; y = WALL_T + rnd() * (ROOM_H - WALL_T * 2); }
      else { x = ROOM_W - 32 + rnd() * 20; y = WALL_T + rnd() * (ROOM_H - WALL_T * 2); }
      if (Math.abs(x - ROOM_W / 2) < DOOR_HALF + 20 && (side < 2)) continue;
      if (Math.abs(y - ROOM_H / 2) < DOOR_HALF + 20 && side >= 2) continue;
      const col = rnd() < 0.5 ? '#38bdf8' : '#c084fc';
      ctx.fillStyle = shade(col, 0.3);
      ctx.strokeStyle = shade(col, -0.5);
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(x - 5, y + 5);
      ctx.lineTo(x, y - 9);
      ctx.lineTo(x + 5, y + 5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = shade(col, -0.2);
      ctx.beginPath();
      ctx.moveTo(x, y - 9);
      ctx.lineTo(x + 5, y + 5);
      ctx.lineTo(x + 1, y + 5);
      ctx.closePath();
      ctx.fill();
    }
  } else {
    // Glowing magma seams
    ctx.lineCap = 'round';
    for (let i = 0; i < 10; i++) {
      const x = 10 + rnd() * (ROOM_W - 20);
      const top = rnd() < 0.5;
      const y = top ? 6 + rnd() * 18 : ROOM_H - 24 + rnd() * 16;
      if (Math.abs(x - ROOM_W / 2) < DOOR_HALF + 20) continue;
      ctx.strokeStyle = 'rgba(249,115,22,0.85)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 7, y + 3);
      ctx.lineTo(x + 13, y - 1);
      ctx.stroke();
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 0.9;
      ctx.stroke();
    }
    // Hanging chains on the north face
    for (let i = 0; i < 4; i++) {
      const cx = WALL_T + 60 + i * ((ROOM_W - WALL_T * 2 - 120) / 3);
      if (Math.abs(cx - ROOM_W / 2) < DOOR_HALF + 30) continue;
      ctx.strokeStyle = '#57534e';
      ctx.lineWidth = 1.6;
      for (let l = 0; l < 4; l++) {
        ctx.beginPath();
        ctx.ellipse(cx, 10 + l * 7, 2.2, 3.6, 0, 0, TAU);
        ctx.stroke();
      }
    }
  }
}

function drawCornerTowers(ctx: CanvasRenderingContext2D, floor: number, theme: Theme): void {
  const corners: Array<[number, number]> = [
    [WALL_T * 0.55, WALL_T * 0.55],
    [ROOM_W - WALL_T * 0.55, WALL_T * 0.55],
    [WALL_T * 0.55, ROOM_H - WALL_T * 0.55],
    [ROOM_W - WALL_T * 0.55, ROOM_H - WALL_T * 0.55]
  ];
  const towerImg = getRogueSprite(`corner_tower_${floor}`);
  for (const [cx, cy] of corners) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(4, 7, 33, 30, 0, 0, TAU);
    ctx.fill();
    if (towerImg) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(towerImg, -30, -30, 60, 60);
      ctx.restore();
      continue;
    }

    ctx.fillStyle = orb(ctx, theme.wallTop, 31);
    ctx.strokeStyle = OUT;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 31, 0, TAU);
    ctx.fill();
    ctx.stroke();

    for (let m = 0; m < 10; m++) {
      const a = (m / 10) * TAU;
      ctx.save();
      ctx.rotate(a);
      ctx.fillStyle = shade(theme.wallTop, 0.22);
      ctx.beginPath();
      ctx.roundRect(22, -5, 10, 10, 2.5);
      ctx.fill();
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.restore();
    }

    ctx.fillStyle = shade(theme.wallSide, -0.35);
    ctx.beginPath();
    ctx.arc(0, 0, 18, 0, TAU);
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.stroke();

    if (floor === 1) {
      ctx.fillStyle = '#78350f';
      ctx.fillRect(-1.5, -22, 3, 24);
      ctx.fillStyle = theme.accent;
      ctx.beginPath();
      ctx.moveTo(1.5, -22);
      ctx.quadraticCurveTo(10, -19, 16, -16);
      ctx.quadraticCurveTo(9, -13, 1.5, -10);
      ctx.closePath();
      ctx.fill();
      ctx.lineWidth = 1.4;
      ctx.stroke();
    } else if (floor === 2) {
      const g = ctx.createRadialGradient(0, -2, 1, 0, -2, 18);
      g.addColorStop(0, 'rgba(125,211,252,0.7)');
      g.addColorStop(1, 'rgba(125,211,252,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, -2, 18, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#7dd3fc';
      ctx.beginPath();
      ctx.moveTo(-6, 4);
      ctx.lineTo(0, -14);
      ctx.lineTo(6, 4);
      ctx.closePath();
      ctx.fill();
      ctx.lineWidth = 1.4;
      ctx.stroke();
    } else {
      const g = ctx.createRadialGradient(0, 0, 1, 0, 0, 17);
      g.addColorStop(0, 'rgba(253,224,71,0.9)');
      g.addColorStop(0.5, 'rgba(249,115,22,0.6)');
      g.addColorStop(1, 'rgba(249,115,22,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, 17, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }
}

function doorToWorld(dir: 'n' | 's' | 'e' | 'w', lx: number, ly: number): { x: number; y: number } {
  const cx = ROOM_W * 0.5;
  const cy = ROOM_H * 0.5;
  if (dir === 'n') return { x: cx + lx, y: ly };
  if (dir === 's') return { x: cx - lx, y: ROOM_H - ly };
  if (dir === 'w') return { x: ly, y: cy - lx };
  return { x: ROOM_W - ly, y: cy + lx };
}

function drawDoor(ctx: CanvasRenderingContext2D, dir: 'n' | 's' | 'e' | 'w', locked: boolean, theme: Theme): void {
  const cx = ROOM_W * 0.5;
  const cy = ROOM_H * 0.5;
  ctx.save();
  if (dir === 'n') ctx.translate(cx, 0);
  else if (dir === 's') { ctx.translate(cx, ROOM_H); ctx.rotate(Math.PI); }
  else if (dir === 'w') { ctx.translate(0, cy); ctx.rotate(-Math.PI / 2); }
  else { ctx.translate(ROOM_W, cy); ctx.rotate(Math.PI / 2); }

  const D = DOOR_HALF;
  const doorImg = getRogueSprite(locked ? 'door_locked' : 'door_open');
  if (doorImg) {
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(doorImg, -D - 4, 0, D * 2 + 8, WALL_T + 4);
    ctx.restore();
    return;
  }
  // Floor light spill
  const spill = ctx.createRadialGradient(0, WALL_T + 4, 4, 0, WALL_T + 4, 78);
  spill.addColorStop(0, locked ? 'rgba(239,68,68,0.16)' : 'rgba(253,224,71,0.26)');
  spill.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = spill;
  ctx.beginPath();
  ctx.arc(0, WALL_T + 4, 78, 0, Math.PI);
  ctx.fill();

  // Passage
  const pg = ctx.createLinearGradient(0, 0, 0, WALL_T + 2);
  pg.addColorStop(0, '#020205');
  pg.addColorStop(1, locked ? '#18181b' : shade(theme.floorBase, -0.3));
  ctx.fillStyle = pg;
  ctx.fillRect(-D, 0, D * 2, WALL_T + 2);

  if (locked) {
    // Iron portcullis
    for (let bx = -D + 8; bx <= D - 8; bx += 12) {
      ctx.fillStyle = hgrad(ctx, '#94a3b8', bx - 2.5, bx + 2.5);
      ctx.fillRect(bx - 2.5, 2, 5, WALL_T - 2);
      ctx.strokeStyle = OUT;
      ctx.lineWidth = 1.2;
      ctx.strokeRect(bx - 2.5, 2, 5, WALL_T - 2);
      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath();
      ctx.moveTo(bx - 2.5, WALL_T);
      ctx.lineTo(bx, WALL_T + 5);
      ctx.lineTo(bx + 2.5, WALL_T);
      ctx.fill();
    }
    for (const by of [14, 32]) {
      ctx.fillStyle = vgrad(ctx, '#64748b', by - 2.5, by + 2.5);
      ctx.fillRect(-D + 2, by - 2.5, D * 2 - 4, 5);
      ctx.strokeRect(-D + 2, by - 2.5, D * 2 - 4, 5);
      ctx.fillStyle = '#cbd5e1';
      for (let bx = -D + 8; bx <= D - 8; bx += 12) {
        ctx.beginPath();
        ctx.arc(bx, by, 1.3, 0, TAU);
        ctx.fill();
      }
    }
  } else {
    // Golden chevrons pointing out
    for (let k = 0; k < 2; k++) {
      const y = 12 + k * 13;
      ctx.fillStyle = k === 0 ? '#fde047' : 'rgba(253,224,71,0.55)';
      ctx.strokeStyle = OUT;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(12, y + 10);
      ctx.lineTo(7, y + 10);
      ctx.lineTo(0, y + 4.5);
      ctx.lineTo(-7, y + 10);
      ctx.lineTo(-12, y + 10);
      ctx.closePath();
      ctx.fill();
      if (k === 0) ctx.stroke();
    }
  }

  // Stone archway frame
  const stone = shade(theme.wallTop, 0.25);
  for (const s of [-1, 1]) {
    const px = s * (D + 7);
    ctx.fillStyle = hgrad(ctx, stone, px - 8, px + 8);
    ctx.strokeStyle = OUT;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(px - 8, -2, 16, WALL_T + 6, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = shade(stone, 0.2);
    ctx.beginPath();
    ctx.roundRect(px - 10, WALL_T - 2, 20, 8, 2.5);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = 'rgba(0,0,0,0.3)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(px - 8, 15);
    ctx.lineTo(px + 8, 15);
    ctx.moveTo(px - 8, 31);
    ctx.lineTo(px + 8, 31);
    ctx.stroke();
  }
  ctx.fillStyle = vgrad(ctx, stone, 0, 9);
  ctx.strokeStyle = OUT;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-D - 4, -1, D * 2 + 8, 9, 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = locked ? '#78716c' : '#fbbf24';
  ctx.beginPath();
  ctx.moveTo(-7, -1);
  ctx.lineTo(7, -1);
  ctx.lineTo(5, 11);
  ctx.lineTo(-5, 11);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Torch sconces (flames animated per frame)
  for (const s of [-1, 1]) {
    const tx = s * (D + 26);
    const ty = WALL_T - 12;
    ctx.fillStyle = '#292524';
    ctx.fillRect(tx - 1.5, ty, 3, 9);
    ctx.fillStyle = orb(ctx, '#57534e', 6, tx, ty);
    ctx.strokeStyle = OUT;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(tx - 6, ty - 2);
    ctx.lineTo(tx + 6, ty - 2);
    ctx.lineTo(tx + 3.5, ty + 4);
    ctx.lineTo(tx - 3.5, ty + 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    torchSpots.push(doorToWorld(dir, tx, ty - 4));
  }
  ctx.restore();
}

function drawShopRug(ctx: CanvasRenderingContext2D, sx: number, sy: number): void {
  const rx = sx;
  const ry = sy + 48;
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(rx + 3, ry + 4, 58, 22, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#991b1b';
  ctx.strokeStyle = OUT;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.ellipse(rx, ry, 58, 22, 0, 0, TAU);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.ellipse(rx, ry, 48, 16, 0, 0, TAU);
  ctx.stroke();
  ctx.fillStyle = '#1e3a8a';
  ctx.beginPath();
  ctx.ellipse(rx, ry, 30, 9.5, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#fde047';
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * TAU + Math.PI / 4;
    ctx.beginPath();
    ctx.arc(rx + Math.cos(a) * 39, ry + Math.sin(a) * 12.5, 2.2, 0, TAU);
    ctx.fill();
  }
  ctx.beginPath();
  ctx.moveTo(rx, ry - 6);
  ctx.lineTo(rx + 9, ry);
  ctx.lineTo(rx, ry + 6);
  ctx.lineTo(rx - 9, ry);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawStaticObstacleBase(ctx: CanvasRenderingContext2D, o: RoomObstacle, floor: number, rnd: () => number): void {
  ctx.save();
  const cx = o.x + o.w * 0.5;
  const cy = o.y + o.h * 0.5;

  // Soft contact shadow
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath();
  ctx.ellipse(cx + 6, o.y + o.h + 1, o.w * 0.66, o.h * 0.24, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.beginPath();
  ctx.ellipse(cx + 3, o.y + o.h - 2, o.w * 0.55, o.h * 0.18, 0, 0, TAU);
  ctx.fill();

  ctx.strokeStyle = OUT;
  ctx.lineWidth = 2.4;
  ctx.lineJoin = 'round';

  if (o.kind === 'crate') {
    const crateImg = getRogueSprite('obstacle_crate');
    if (crateImg) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(crateImg, o.x - 4, o.y - 10, o.w + 8, o.h + 12);
      ctx.restore();
      return;
    }
    const topH = o.h * 0.42;
    const ty = o.y - 8;
    // Front face
    ctx.fillStyle = vgrad(ctx, '#a16207', ty + topH, o.y + o.h);
    ctx.beginPath();
    ctx.roundRect(o.x, ty + topH, o.w, o.h + 8 - topH, [0, 0, 5, 5]);
    ctx.fill();
    ctx.stroke();
    // Top face
    ctx.fillStyle = vgrad(ctx, '#d97706', ty, ty + topH);
    ctx.beginPath();
    ctx.roundRect(o.x, ty, o.w, topH, [5, 5, 0, 0]);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = 'rgba(66,32,6,0.7)';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    for (let p = 1; p < 4; p++) {
      const px = o.x + (o.w * p) / 4;
      ctx.moveTo(px, ty + 2);
      ctx.lineTo(px, ty + topH - 2);
    }
    ctx.moveTo(o.x + 4, ty + topH + 4);
    ctx.lineTo(o.x + o.w - 4, o.y + o.h - 2);
    ctx.moveTo(o.x + o.w - 4, ty + topH + 4);
    ctx.lineTo(o.x + 4, o.y + o.h - 2);
    ctx.stroke();
    // Iron corner brackets + nails
    ctx.fillStyle = '#57534e';
    for (const [bx, by] of [
      [o.x, ty],
      [o.x + o.w - 7, ty],
      [o.x, o.y + o.h - 7],
      [o.x + o.w - 7, o.y + o.h - 7]
    ]) {
      ctx.fillRect(bx, by, 7, 7);
    }
    ctx.fillStyle = '#d6d3d1';
    for (const [bx, by] of [
      [o.x + 3.5, ty + 3.5],
      [o.x + o.w - 3.5, ty + 3.5],
      [o.x + 3.5, o.y + o.h - 3.5],
      [o.x + o.w - 3.5, o.y + o.h - 3.5]
    ]) {
      ctx.beginPath();
      ctx.arc(bx, by, 1.3, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.fillRect(o.x + 3, ty + 2, o.w - 6, 2);
  } else if (o.kind === 'crystal') {
    const crystalImg = getRogueSprite('obstacle_crystal');
    if (crystalImg) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(crystalImg, o.x - 6, o.y - 12, o.w + 12, o.h + 14);
      ctx.restore();
      return;
    }
    const halo = ctx.createRadialGradient(cx, cy, 2, cx, cy, o.w);
    halo.addColorStop(0, 'rgba(56,189,248,0.45)');
    halo.addColorStop(1, 'rgba(56,189,248,0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, o.w, 0, TAU);
    ctx.fill();
    // Rock base
    ctx.fillStyle = vgrad(ctx, '#334155', o.y + o.h * 0.6, o.y + o.h);
    ctx.beginPath();
    ctx.ellipse(cx, o.y + o.h - 6, o.w * 0.55, o.h * 0.22, 0, 0, TAU);
    ctx.fill();
    ctx.stroke();
    const shards: Array<[number, number, number, string]> = [
      [-12, 26, 7, '#7dd3fc'],
      [12, 30, 7, '#a78bfa'],
      [0, 46, 10, '#38bdf8']
    ];
    for (const [dx, hh, ww, col] of shards) {
      const bx = cx + dx;
      const by = o.y + o.h - 6;
      ctx.fillStyle = shade(col, 0.25);
      ctx.beginPath();
      ctx.moveTo(bx - ww, by);
      ctx.lineTo(bx - ww * 0.8, by - hh * 0.75);
      ctx.lineTo(bx, by - hh);
      ctx.lineTo(bx + ww * 0.8, by - hh * 0.75);
      ctx.lineTo(bx + ww, by);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = shade(col, -0.28);
      ctx.beginPath();
      ctx.moveTo(bx, by - hh);
      ctx.lineTo(bx + ww * 0.8, by - hh * 0.75);
      ctx.lineTo(bx + ww, by);
      ctx.lineTo(bx + ww * 0.15, by);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.6)';
      ctx.beginPath();
      ctx.moveTo(bx - ww * 0.55, by - hh * 0.65);
      ctx.lineTo(bx - ww * 0.15, by - hh * 0.9);
      ctx.lineTo(bx - ww * 0.3, by - hh * 0.35);
      ctx.closePath();
      ctx.fill();
    }
  } else if (o.kind === 'brazier') {
    const glow = ctx.createRadialGradient(cx, cy - 6, 2, cx, cy - 6, o.w * 1.25);
    glow.addColorStop(0, 'rgba(251,146,60,0.42)');
    glow.addColorStop(1, 'rgba(251,146,60,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy - 6, o.w * 1.25, 0, TAU);
    ctx.fill();
    // Pedestal
    ctx.fillStyle = hgrad(ctx, '#57534e', o.x + 6, o.x + o.w - 6);
    ctx.beginPath();
    ctx.moveTo(o.x + 10, cy);
    ctx.lineTo(o.x + o.w - 10, cy);
    ctx.lineTo(o.x + o.w - 4, o.y + o.h);
    ctx.lineTo(o.x + 4, o.y + o.h);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Bowl
    ctx.fillStyle = hgrad(ctx, '#44403c', o.x - 2, o.x + o.w + 2);
    ctx.beginPath();
    ctx.moveTo(o.x - 2, cy - 8);
    ctx.lineTo(o.x + o.w + 2, cy - 8);
    ctx.quadraticCurveTo(o.x + o.w, cy + 6, cx, cy + 6);
    ctx.quadraticCurveTo(o.x, cy + 6, o.x - 2, cy - 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#1c1917';
    ctx.beginPath();
    ctx.ellipse(cx, cy - 8, o.w * 0.52, 5, 0, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ea580c';
    for (let k = 0; k < 5; k++) {
      ctx.beginPath();
      ctx.arc(cx - 12 + k * 6, cy - 8 + (k % 2), 2.4, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(o.x + 2, cy - 4, o.w - 4, 2.5);
  } else if (o.kind === 'rock' || o.kind === 'pillar') {
    const pillarImg = getRogueSprite('obstacle_pillar');
    if (pillarImg) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(pillarImg, o.x - 6, o.y - 22, o.w + 12, o.h + 24);
      ctx.restore();
      return;
    }
    const pts: Array<[number, number]> = [];
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * TAU;
      const rr = 0.82 + rnd() * 0.24;
      pts.push([cx + Math.cos(a) * o.w * 0.56 * rr, cy + 2 + Math.sin(a) * o.h * 0.5 * rr]);
    }
    ctx.fillStyle = orb(ctx, floor === 3 ? '#44403c' : '#64748b', o.w * 0.6, cx, cy);
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (const p of pts) ctx.lineTo(p[0], p[1]);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(cx + 4, cy - 4);
    ctx.lineTo(cx + 9, cy + 4);
    ctx.lineTo(cx + 6, cy + 10);
    ctx.stroke();
    gloss(ctx, cx - o.w * 0.18, cy - o.h * 0.18, o.w * 0.18, o.h * 0.09, 0.3);
    if (floor === 1) {
      ctx.fillStyle = '#65a30d';
      ctx.beginPath();
      ctx.ellipse(cx - 2, cy - o.h * 0.32, o.w * 0.3, o.h * 0.12, 0, 0, TAU);
      ctx.fill();
    }
  } else {
    // Stone column (cylinder w/ capital & plinth)
    const top = o.y - 18;
    ctx.fillStyle = hgrad(ctx, '#a8a29e', o.x - 3, o.x + o.w + 3);
    ctx.beginPath();
    ctx.roundRect(o.x - 3, o.y + o.h - 10, o.w + 6, 12, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = hgrad(ctx, '#a8a29e', o.x + 5, o.x + o.w - 5);
    ctx.fillRect(o.x + 5, top + 6, o.w - 10, o.y + o.h - 10 - top - 6);
    ctx.strokeRect(o.x + 5, top + 6, o.w - 10, o.y + o.h - 10 - top - 6);
    ctx.strokeStyle = 'rgba(0,0,0,0.22)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (let f = 1; f < 4; f++) {
      const fx = o.x + 5 + ((o.w - 10) * f) / 4;
      ctx.moveTo(fx, top + 10);
      ctx.lineTo(fx, o.y + o.h - 12);
    }
    ctx.stroke();
    ctx.strokeStyle = OUT;
    ctx.lineWidth = 2.4;
    ctx.fillStyle = hgrad(ctx, '#d6d3d1', o.x - 3, o.x + o.w + 3);
    ctx.beginPath();
    ctx.roundRect(o.x - 3, top, o.w + 6, 10, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#e7e5e4';
    ctx.beginPath();
    ctx.ellipse(cx, top + 1, o.w * 0.5, 4, 0, 0, TAU);
    ctx.fill();
    ctx.stroke();
    if (floor === 1) {
      ctx.fillStyle = '#4d7c0f';
      for (let k = 0; k < 5; k++) {
        ctx.beginPath();
        ctx.ellipse(o.x + 6 + k * 3, top + 14 + k * 6, 3.6, 2.4, 0.5, 0, TAU);
        ctx.fill();
      }
    }
  }
  ctx.restore();
}

// ===================================================================
// Hero (chunky Clash-style proportions, glossy shading, animated limbs)
// ===================================================================
export function drawHeroSprite(
  ctx: CanvasRenderingContext2D,
  h: HeroRenderState,
  tick: number,
  scale = 1,
  activeSlash: SlashEffect | null = null
): void {
  ctx.save();
  ctx.translate(h.x, h.y);
  ctx.scale(scale, scale);

  const moving = h.isMoving;
  const stride = moving ? Math.sin(h.walkPhase) : 0;
  const bob = moving ? 0 : Math.sin(tick * 0.06) * 0.5;
  const walkFrame: 'idle' | 'walk1' | 'walk2' = moving
    ? (Math.floor(h.walkPhase / Math.PI) % 2 === 0 ? 'walk1' : 'walk2')
    : 'idle';
  const f = h.facing >= 0 ? 1 : -1;
  const flash = h.hitFlash > 0;
  const app = h.appearance;
  const armor = h.equipped.armor;
  const hat = h.equipped.hat;
  const ring = h.equipped.ring;
  const weapon = h.equipped.weapon;
  const bodyCol = armor ? armor.color : app.tunicColor;
  const trimCol = armor ? armor.accent : '#fde047';
  const skin = flash ? '#ffffff' : app.skinColor;

  // Ground shadow
  ctx.fillStyle = 'rgba(8,10,16,0.2)';
  ctx.beginPath();
  ctx.ellipse(0, 18, 19, 7.5, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(8,10,16,0.3)';
  ctx.beginPath();
  ctx.ellipse(0, 18, 12, 4.6, 0, 0, TAU);
  ctx.fill();

  // Ring aura
  if (ring) {
    ctx.globalAlpha = 0.55 + Math.sin(tick * 0.08) * 0.2;
    ctx.strokeStyle = ring.color;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(0, 17, 21, 8.5, 0, 0, TAU);
    ctx.stroke();
    ctx.fillStyle = ring.accent;
    for (let i = 0; i < 3; i++) {
      const a = tick * 0.05 + (i * TAU) / 3;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 21, 17 + Math.sin(a) * 8.5, 2, 0, TAU);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  if (h.isCharged) {
    ctx.save();
    ctx.globalAlpha = 0.42 + Math.sin(tick * 0.2) * 0.18;
    ctx.strokeStyle = '#c084fc';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, -4, 24, 0, TAU);
    ctx.stroke();
    ctx.restore();
  }

  if (h.isBlocking) {
    ctx.save();
    ctx.rotate(h.aimAngle);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(0, 0, 30, -Math.PI * 0.45, Math.PI * 0.45);
    ctx.stroke();
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 32, -Math.PI * 0.4, Math.PI * 0.4);
    ctx.stroke();
    ctx.restore();
  }

  const customHero = getCustomizedHeroCanvas(app, walkFrame);
  if (customHero) {
    ctx.save();
    ctx.translate(0, -bob);
    ctx.imageSmoothingEnabled = false;
    ctx.save();
    if (f < 0) ctx.scale(-1, 1);
    ctx.drawImage(customHero, -27, -31, 54, 54);
    ctx.restore();

    // Draw equipped weapon gripped in hand (idle/walking) OR swinging/thrusting during attack
    const wType = weapon?.weaponType ?? 'sword';
    const wImg = getRogueSprite(`weapon_${wType}`);
    const handBob = moving ? Math.sin(h.walkPhase) * 1.4 : Math.sin(tick * 0.08) * 0.6;
    const handX = f * -9.5;
    const handY = 3 + handBob;

    if (wImg) {
      ctx.save();
      if (activeSlash) {
        const prog = Math.min(1, Math.max(0, activeSlash.life / activeSlash.maxLife));
        ctx.rotate(activeSlash.angle);
        if (activeSlash.isThrust) {
          const thrustDist = 14 + Math.sin(prog * Math.PI) * (activeSlash.reach * 0.55);
          ctx.translate(thrustDist, 0);
          ctx.rotate(Math.PI * 0.25);
          ctx.drawImage(wImg, -19, -19, 38, 38);
        } else {
          const swingAngle = -activeSlash.arcSpan * 0.5 + prog * activeSlash.arcSpan;
          ctx.rotate(swingAngle);
          ctx.translate(activeSlash.reach * 0.45, 0);
          ctx.rotate(Math.PI * 0.25);
          ctx.drawImage(wImg, -20, -20, 40, 40);
        }
      } else {
        ctx.translate(handX, handY);
        if (f < 0) ctx.scale(-1, 1);
        ctx.rotate(-0.35);
        ctx.drawImage(wImg, -9, -23, 30, 30);
      }
      ctx.restore();
    }

    ctx.restore();
    ctx.restore();
    return;
  }

  ctx.save();
  ctx.translate(0, -bob);

  // --- Cape (behind) ---
  ctx.save();
  ctx.scale(f, 1);
  const wave = Math.sin(tick * 0.12 + h.walkPhase) * (moving ? 3 : 1.4);
  ctx.fillStyle = flash ? '#ffffff' : vgrad(ctx, shade(app.tunicColor, -0.32), -6, 18);
  ctx.strokeStyle = OUT;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-6, -5);
  ctx.quadraticCurveTo(-15 - wave * 0.4, 4, -16 - wave, 16);
  ctx.lineTo(-9 - wave * 0.6, 14);
  ctx.lineTo(-4, 16);
  ctx.quadraticCurveTo(-4, 4, 4, -5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // --- Legs & boots ---
  const pants = armor ? shade(bodyCol, -0.45) : '#4a3426';
  for (const side of [-1, 1]) {
    const lx = side * 4.6 + stride * side * 2.2 * f;
    const lift = Math.max(0, stride * side) * 2.4;
    ctx.fillStyle = flash ? '#fff' : pants;
    ctx.strokeStyle = OUT;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(lx - 3.3, 8 - lift, 6.6, 7, 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = flash ? '#fff' : vgrad(ctx, '#7c4a24', 12, 18);
    ctx.beginPath();
    ctx.roundRect(lx - 4.2 + f * 0.8, 12.4 - lift, 8.4, 5.8, [2.5, 3, 2, 2]);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.fillRect(lx - 2.6 + f * 0.8, 13.3 - lift, 3.6, 1.3);
  }

  // --- Back arm ---
  const armSwing = stride * 2.2;
  ctx.fillStyle = flash ? '#fff' : shade(bodyCol, -0.2);
  ctx.strokeStyle = OUT;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.ellipse(-f * 11.5, 3 - armSwing, 3.8, 5.2, 0, 0, TAU);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.arc(-f * 12, 8 - armSwing, 3, 0, TAU);
  ctx.fill();
  ctx.stroke();

  // --- Torso ---
  ctx.fillStyle = flash ? '#ffffff' : orb(ctx, bodyCol, 15, -2, 1);
  ctx.strokeStyle = OUT;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(-11.5, -6, 23, 19, [8, 8, 6, 6]);
  ctx.fill();
  ctx.stroke();

  const av = armor?.armorVisual;
  if (av === 'gold_plate' || av === 'crystal' || av === 'dragon') {
    ctx.fillStyle = shade(bodyCol, 0.2);
    ctx.beginPath();
    ctx.roundRect(-7, -3, 14, 11, 4);
    ctx.fill();
    ctx.lineWidth = 1.4;
    ctx.stroke();
    for (const s of [-1, 1]) {
      ctx.fillStyle = flash ? '#fff' : orb(ctx, trimCol, 6, s * 11, -3);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(s * 11, -3, 6, 0, TAU);
      ctx.fill();
      ctx.stroke();
      if (av === 'dragon') {
        ctx.fillStyle = '#fef3c7';
        ctx.beginPath();
        ctx.moveTo(s * 9, -7);
        ctx.lineTo(s * 13, -14);
        ctx.lineTo(s * 14, -6);
        ctx.closePath();
        ctx.fill();
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }
    }
    ctx.fillStyle = av === 'crystal' ? '#a5f3fc' : av === 'dragon' ? '#f97316' : '#ef4444';
    ctx.beginPath();
    ctx.moveTo(0, -1);
    ctx.lineTo(3.6, 3);
    ctx.lineTo(0, 7);
    ctx.lineTo(-3.6, 3);
    ctx.closePath();
    ctx.fill();
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.fillRect(-1.2, 0.6, 1.4, 1.6);
  } else if (av === 'chain') {
    ctx.strokeStyle = 'rgba(255,255,255,0.4)';
    ctx.lineWidth = 1;
    for (let ry = -2; ry < 10; ry += 3.2) {
      for (let rx = -8; rx <= 8; rx += 4) {
        ctx.beginPath();
        ctx.arc(rx + ((ry | 0) % 2 ? 2 : 0), ry, 1.8, 0, Math.PI);
        ctx.stroke();
      }
    }
    ctx.fillStyle = '#5c3820';
    ctx.fillRect(-11, 7, 22, 3.4);
  } else {
    // Tunic: V-collar, belt & buckle, hem
    ctx.fillStyle = flash ? '#fff' : shade(bodyCol, -0.3);
    ctx.beginPath();
    ctx.moveTo(-5, -6);
    ctx.lineTo(0, 0.5);
    ctx.lineTo(5, -6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.moveTo(-3, -6);
    ctx.lineTo(0, -2);
    ctx.lineTo(3, -6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#5c3820';
    ctx.fillRect(-11, 6, 22, 3.8);
    ctx.fillStyle = flash ? '#fff' : orb(ctx, '#fbbf24', 3, 0, 8);
    ctx.strokeStyle = OUT;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(-2.8, 5.4, 5.6, 5, 1);
    ctx.fill();
    ctx.stroke();
  }
  gloss(ctx, -5, -2, 4, 2.2, 0.22);

  // --- Head (flipped to facing) ---
  ctx.save();
  ctx.scale(f, 1);
  const hairCol = flash ? '#ffffff' : app.hairColor;
  const hs = app.hairStyle;
  const hideTopHair = hat?.hatVisual === 'knight' || hat?.hatVisual === 'hood';

  // Back hair layer
  if (!hideTopHair) {
    ctx.fillStyle = orb(ctx, app.hairColor, 13, 0, -16);
    if (flash) ctx.fillStyle = '#fff';
    ctx.strokeStyle = OUT;
    ctx.lineWidth = 2;
    if (hs === 'long') {
      ctx.beginPath();
      ctx.roundRect(-13, -22, 22, 22, [10, 10, 4, 6]);
      ctx.fill();
      ctx.stroke();
    } else if (hs === 'ponytail') {
      const sway = Math.sin(tick * 0.1 + h.walkPhase) * 2;
      ctx.beginPath();
      ctx.ellipse(-14, -14 + sway * 0.3, 4.6, 8, -0.35 + sway * 0.05, 0, TAU);
      ctx.fill();
      ctx.stroke();
    } else if (hs === 'braids') {
      for (const bx of [-10.5, 8.5]) {
        for (let k = 0; k < 3; k++) {
          ctx.beginPath();
          ctx.ellipse(bx, -10 + k * 4.4, 2.8, 2.6, 0, 0, TAU);
          ctx.fill();
          ctx.stroke();
        }
      }
    }
  }

  // Ear
  ctx.fillStyle = skin;
  ctx.strokeStyle = OUT;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.ellipse(-10, -13.5, 3, 3.6, 0, 0, TAU);
  ctx.fill();
  ctx.stroke();

  // Head
  ctx.fillStyle = flash ? '#ffffff' : orb(ctx, app.skinColor, 13, 1, -15);
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(1, -15, 12.6, 0, TAU);
  ctx.fill();
  ctx.stroke();

  // Cheeks
  ctx.fillStyle = 'rgba(244,114,182,0.38)';
  ctx.beginPath();
  ctx.ellipse(-2.5, -9.8, 2.6, 1.5, 0, 0, TAU);
  ctx.ellipse(9.4, -9.8, 2.3, 1.4, 0, 0, TAU);
  ctx.fill();

  // Eyes (big, expressive)
  const blink = tick % 220 < 6;
  for (const ex of [1.6, 8]) {
    if (blink) {
      ctx.strokeStyle = OUT;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(ex - 2.4, -14.4);
      ctx.quadraticCurveTo(ex, -13, ex + 2.4, -14.4);
      ctx.stroke();
      continue;
    }
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = OUT;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.ellipse(ex, -14.6, 2.7, 3.4, 0, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = app.eyeColor;
    ctx.beginPath();
    ctx.arc(ex + 0.7, -14.2, 2.05, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#0b0b10';
    ctx.beginPath();
    ctx.arc(ex + 0.9, -14.1, 1.05, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ex + 1.4, -15.5, 0.85, 0, TAU);
    ctx.arc(ex - 0.1, -13.1, 0.4, 0, TAU);
    ctx.fill();
  }
  // Brows
  ctx.strokeStyle = shade(app.hairColor, -0.35);
  ctx.lineWidth = 1.8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-0.8, -19.2);
  ctx.lineTo(3.8, -18.6);
  ctx.moveTo(6, -18.6);
  ctx.lineTo(10.2, -19.4);
  ctx.stroke();
  // Nose & mouth
  ctx.fillStyle = shade(app.skinColor, -0.22);
  ctx.beginPath();
  ctx.ellipse(11.6, -11.8, 1.5, 1.2, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#7c2d12';
  ctx.lineWidth = 1.4;
  if (flash) {
    ctx.fillStyle = '#7c2d12';
    ctx.beginPath();
    ctx.ellipse(5.5, -8.8, 1.8, 2.2, 0, 0, TAU);
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.arc(5.5, -10.4, 2.4, 0.2 * Math.PI, 0.8 * Math.PI);
    ctx.stroke();
  }
  ctx.lineCap = 'butt';

  // Front hair layer
  if (!hideTopHair && hs !== 'monk') {
    ctx.fillStyle = flash ? '#fff' : orb(ctx, app.hairColor, 13, 0, -22);
    ctx.strokeStyle = OUT;
    ctx.lineWidth = 2;
    ctx.beginPath();
    if (hs === 'spiky') {
      ctx.moveTo(-11, -16);
      ctx.lineTo(-14, -25);
      ctx.lineTo(-6, -23);
      ctx.lineTo(-3, -31);
      ctx.lineTo(3, -24);
      ctx.lineTo(9, -30);
      ctx.lineTo(11, -22);
      ctx.lineTo(16, -20);
      ctx.lineTo(12, -16);
      ctx.quadraticCurveTo(4, -21, -2, -18);
      ctx.quadraticCurveTo(-7, -17, -11, -16);
    } else if (hs === 'long' || hs === 'ponytail' || hs === 'braids') {
      ctx.arc(1, -16, 12.8, Math.PI * 0.95, Math.PI * 2.02);
      ctx.quadraticCurveTo(8, -20, 3, -18);
      ctx.quadraticCurveTo(-4, -20, -11.5, -14);
    } else {
      // royal pageboy
      ctx.arc(1, -16, 13.2, Math.PI * 0.9, Math.PI * 2.1);
      ctx.lineTo(13, -12);
      ctx.lineTo(11, -19);
      ctx.lineTo(-9, -19);
      ctx.lineTo(-11, -11);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.4)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, -17, 8.5, Math.PI * 1.15, Math.PI * 1.5);
    ctx.stroke();
  } else if (hs === 'monk' && !hat) {
    gloss(ctx, -2, -23, 4, 1.8, 0.45);
  }
  void hairCol;

  // Hat
  if (hat) {
    drawHat(ctx, hat, flash);
  }
  ctx.restore();

  // --- Weapon & front arm ---
  if (weapon) {
    ctx.save();
    ctx.translate(0, 1);
    const wType = weapon.weaponType ?? 'sword';
    let swingRot = h.aimAngle;
    let thrustOffset = 0;
    if (h.swingProgress > 0) {
      if (wType === 'spear') {
        thrustOffset = Math.sin(h.swingProgress * Math.PI) * 18;
      } else {
        const arc = wType === 'axe' ? 2.1 : 1.7;
        swingRot = h.aimAngle - arc * 0.5 + h.swingProgress * arc;
      }
    }
    ctx.rotate(swingRot);

    // Sleeve / arm
    ctx.lineCap = 'round';
    ctx.strokeStyle = OUT;
    ctx.lineWidth = 7.6;
    ctx.beginPath();
    ctx.moveTo(2, 0);
    ctx.lineTo(10 + thrustOffset, 0);
    ctx.stroke();
    ctx.strokeStyle = flash ? '#fff' : bodyCol;
    ctx.lineWidth = 4.8;
    ctx.stroke();
    ctx.lineCap = 'butt';

    ctx.translate(11 + thrustOffset, 0);
    drawWeapon(ctx, weapon, wType, tick, skin);
    ctx.restore();
  }

  ctx.restore();
  ctx.restore();
}

function drawHat(ctx: CanvasRenderingContext2D, hat: RogueItem, flash: boolean): void {
  const hv = hat.hatVisual ?? 'crown';
  const main = flash ? '#ffffff' : hat.color;
  ctx.strokeStyle = OUT;
  ctx.lineWidth = 2;
  const fillMain = (r: number, oy: number) => (flash ? '#fff' : orb(ctx, main, r, 0, oy));

  if (hv === 'straw') {
    ctx.fillStyle = fillMain(18, -22);
    ctx.beginPath();
    ctx.ellipse(1, -22, 18, 5, 0, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(-8, -31, 18, 10, [6, 6, 2, 2]);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = hat.accent;
    ctx.fillRect(-8, -25, 18, 3);
  } else if (hv === 'viking') {
    for (const s of [-1, 1]) {
      ctx.fillStyle = flash ? '#fff' : orb(ctx, '#fef3c7', 8, s * 14, -28);
      ctx.beginPath();
      ctx.moveTo(1 + s * 9, -22);
      ctx.quadraticCurveTo(1 + s * 19, -24, 1 + s * 17, -35);
      ctx.quadraticCurveTo(1 + s * 13, -28, 1 + s * 8, -27);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = fillMain(13, -22);
    ctx.beginPath();
    ctx.arc(1, -19, 12.6, Math.PI, TAU);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = hat.accent;
    ctx.fillRect(-11.5, -21, 25, 3.2);
    ctx.strokeRect(-11.5, -21, 25, 3.2);
  } else if (hv === 'wizard') {
    ctx.fillStyle = fillMain(17, -22);
    ctx.beginPath();
    ctx.ellipse(1, -22, 17, 4.5, 0, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-8, -22);
    ctx.quadraticCurveTo(-2, -32, 6, -44);
    ctx.quadraticCurveTo(6, -32, 10, -22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = hat.accent;
    ctx.fillRect(-7, -25.5, 17, 3);
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(3, -33, 1.6, 0, TAU);
    ctx.arc(-1, -28, 1.1, 0, TAU);
    ctx.fill();
  } else if (hv === 'crown') {
    ctx.fillStyle = flash ? '#fff' : vgrad(ctx, main, -36, -22);
    ctx.beginPath();
    ctx.moveTo(-8, -22);
    ctx.lineTo(-10, -34);
    ctx.lineTo(-3, -28);
    ctx.lineTo(1, -37);
    ctx.lineTo(5, -28);
    ctx.lineTo(12, -34);
    ctx.lineTo(10, -22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = hat.accent;
    ctx.beginPath();
    ctx.arc(1, -26, 2.4, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(-5, -25, 1.5, 0, TAU);
    ctx.arc(7, -25, 1.5, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.fillRect(-6, -31, 1.5, 6);
  } else if (hv === 'knight') {
    ctx.fillStyle = fillMain(14, -20);
    ctx.beginPath();
    ctx.roundRect(-11, -28, 24, 18, [10, 10, 4, 4]);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.roundRect(-3, -21, 15, 3.4, 1.5);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(-7, -26, 3, 12);
    ctx.fillStyle = flash ? '#fff' : orb(ctx, hat.accent, 7, -2, -32);
    ctx.beginPath();
    ctx.moveTo(-1, -28);
    ctx.quadraticCurveTo(-10, -36, -12, -30);
    ctx.quadraticCurveTo(-8, -32, -4, -27);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (hv === 'mushroom') {
    ctx.fillStyle = fillMain(17, -26);
    ctx.beginPath();
    ctx.ellipse(1, -22, 17, 11, 0, Math.PI, TAU);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = hat.accent;
    for (const [sx, sy, sr] of [[-8, -26, 2.6], [1, -30, 3], [9, -25, 2.3]]) {
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, TAU);
      ctx.fill();
    }
  } else {
    // Hood
    ctx.fillStyle = fillMain(15, -18);
    ctx.beginPath();
    ctx.arc(1, -16, 14.2, Math.PI * 0.78, Math.PI * 2.22);
    ctx.quadraticCurveTo(10, -8, 13, -6);
    ctx.lineTo(10, -14);
    ctx.quadraticCurveTo(1, -26, -8, -14);
    ctx.lineTo(-11, -6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = hat.accent;
    ctx.beginPath();
    ctx.moveTo(-12, -16);
    ctx.lineTo(-18, -11);
    ctx.lineTo(-12, -9);
    ctx.fill();
  }
}

function drawWeapon(
  ctx: CanvasRenderingContext2D,
  weapon: RogueItem,
  wType: string,
  tick: number,
  skin: string
): void {
  ctx.strokeStyle = OUT;
  ctx.lineWidth = 1.6;

  const metalGrad = (col: string, half: number) =>
    memoGrad(ctx, `blade${col}${half}`, () => {
      const g = ctx.createLinearGradient(0, -half, 0, half);
      g.addColorStop(0, shade(col, 0.6));
      g.addColorStop(0.5, col);
      g.addColorStop(1, shade(col, -0.4));
      return g;
    });

  const hand = () => {
    ctx.fillStyle = skin;
    ctx.strokeStyle = OUT;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(0, 0, 3.9, 0, TAU);
    ctx.fill();
    ctx.stroke();
  };

  if (wType === 'sword' || wType === 'dagger') {
    const len = wType === 'dagger' ? 16 : 26;
    ctx.fillStyle = '#5b3a1e';
    ctx.fillRect(-6, -1.9, 7, 3.8);
    ctx.fillStyle = orb(ctx, weapon.accent, 3, -7, 0);
    ctx.beginPath();
    ctx.arc(-7, 0, 2.6, 0, TAU);
    ctx.fill();
    ctx.lineWidth = 1.2;
    ctx.stroke();
    hand();
    // Blade
    ctx.fillStyle = metalGrad(weapon.color, 3.6);
    ctx.strokeStyle = OUT;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(4, -3.6);
    ctx.lineTo(4 + len - 6, -3.6);
    ctx.lineTo(4 + len, 0);
    ctx.lineTo(4 + len - 6, 3.6);
    ctx.lineTo(4, 3.6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.6)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(6, -0.6);
    ctx.lineTo(len - 2, -0.6);
    ctx.stroke();
    // Guard
    ctx.fillStyle = orb(ctx, weapon.accent, 7, 3, 0);
    ctx.strokeStyle = OUT;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(1.6, -7.5, 4, 15, 2);
    ctx.fill();
    ctx.stroke();
    if (tick % 140 < 10) {
      const gx = 6 + ((tick % 140) / 10) * (len - 4);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(gx, -4);
      ctx.lineTo(gx + 1, -1);
      ctx.lineTo(gx + 4, 0);
      ctx.lineTo(gx + 1, 1);
      ctx.lineTo(gx, 4);
      ctx.lineTo(gx - 1, 1);
      ctx.lineTo(gx - 4, 0);
      ctx.lineTo(gx - 1, -1);
      ctx.closePath();
      ctx.fill();
    }
  } else if (wType === 'axe') {
    ctx.fillStyle = metalGrad('#8b5a2b', 2);
    ctx.beginPath();
    ctx.roundRect(-7, -2, 33, 4, 2);
    ctx.fill();
    ctx.stroke();
    hand();
    ctx.fillStyle = metalGrad(weapon.color, 13);
    ctx.strokeStyle = OUT;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(15, -2.5);
    ctx.quadraticCurveTo(22, -15, 30, -12);
    ctx.quadraticCurveTo(26, 0, 30, 12);
    ctx.quadraticCurveTo(22, 15, 15, 2.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(29, -10);
    ctx.quadraticCurveTo(25.5, 0, 29, 10);
    ctx.stroke();
    ctx.fillStyle = weapon.accent;
    ctx.fillRect(12, -3, 3.4, 6);
    ctx.strokeStyle = OUT;
    ctx.lineWidth = 1;
    ctx.strokeRect(12, -3, 3.4, 6);
  } else if (wType === 'spear') {
    ctx.fillStyle = metalGrad('#8b5a2b', 1.7);
    ctx.beginPath();
    ctx.roundRect(-10, -1.7, 37, 3.4, 1.5);
    ctx.fill();
    ctx.stroke();
    hand();
    const sway = Math.sin(tick * 0.15) * 2;
    ctx.strokeStyle = weapon.accent;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(24, 1);
    ctx.quadraticCurveTo(22, 6, 19 + sway, 10);
    ctx.moveTo(25, 1);
    ctx.quadraticCurveTo(24, 7, 22 + sway, 11);
    ctx.stroke();
    ctx.fillStyle = metalGrad(weapon.color, 5);
    ctx.strokeStyle = OUT;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(25, 0);
    ctx.quadraticCurveTo(30, -5.5, 40, 0);
    ctx.quadraticCurveTo(30, 5.5, 25, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.6)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(27, -0.5);
    ctx.lineTo(37, -0.5);
    ctx.stroke();
  } else {
    // Wand / staff with glowing orb
    ctx.strokeStyle = OUT;
    ctx.lineWidth = 4.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-4, 0);
    ctx.lineTo(17, 0);
    ctx.stroke();
    ctx.strokeStyle = '#8b5a2b';
    ctx.lineWidth = 2.6;
    ctx.stroke();
    ctx.strokeStyle = '#d6a76a';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    for (let x = -2; x < 16; x += 4) {
      ctx.moveTo(x, -1.2);
      ctx.lineTo(x + 2, 1.2);
    }
    ctx.stroke();
    ctx.lineCap = 'butt';
    hand();
    const pulse = 9 + Math.sin(tick * 0.15) * 1.6;
    ctx.fillStyle = weapon.accent;
    ctx.globalAlpha = 0.28;
    ctx.beginPath();
    ctx.arc(21, 0, pulse, 0, TAU);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.fillStyle = orb(ctx, weapon.accent, 6, 21, 0);
    ctx.strokeStyle = OUT;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(21, 0, 5.6, 0, TAU);
    ctx.fill();
    ctx.stroke();
    const a = tick * 0.12;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(21 + Math.cos(a) * 8.5, Math.sin(a) * 8.5, 1.3, 0, TAU);
    ctx.fill();
  }
}

// ===================================================================
// Scene
// ===================================================================
export function renderDungeonScene(
  ctx: CanvasRenderingContext2D,
  floor: number,
  room: DungeonRoom,
  hero: HeroRenderState,
  projectiles: ProjectileEntity[],
  slashes: SlashEffect[],
  arcs: LightningArc[],
  particles: Particle[],
  floatingTexts: FloatingText[],
  tick: number
): void {
  const locked = room.enemies.length > 0;
  const cachedBg = ensureBgCache(floor, room, locked);
  if (cachedBg) {
    ctx.drawImage(cachedBg, 0, 0);
  }

  // Multi-level dynamic torch & candle lighting
  for (let i = 0; i < torchSpots.length; i++) {
    const t = torchSpots[i];
    const flick = Math.sin(tick * 0.19 + i * 2.1) * 6 + Math.cos(tick * 0.31 + i) * 3;
    // Level 1: Wide soft ambient light falloff
    const outerR = 135 + flick;
    const og = ctx.createRadialGradient(t.x, t.y, 4, t.x, t.y, outerR);
    og.addColorStop(0, 'rgba(251, 146, 60, 0.22)');
    og.addColorStop(0.5, 'rgba(249, 115, 22, 0.08)');
    og.addColorStop(1, 'rgba(249, 115, 22, 0)');
    ctx.fillStyle = og;
    ctx.beginPath();
    ctx.arc(t.x, t.y, outerR, 0, TAU);
    ctx.fill();
    // Level 2: Mid amber glow
    const midR = 54 + flick * 0.5;
    const mg = ctx.createRadialGradient(t.x, t.y, 2, t.x, t.y, midR);
    mg.addColorStop(0, 'rgba(253, 224, 71, 0.32)');
    mg.addColorStop(1, 'rgba(251, 146, 60, 0)');
    ctx.fillStyle = mg;
    ctx.beginPath();
    ctx.arc(t.x, t.y, midR, 0, TAU);
    ctx.fill();
    // Level 3: Animated flame core
    drawFlame(ctx, t.x, t.y, 0.95, tick + i * 13);
  }

  for (let i = 0; i < candleSpots.length; i++) {
    const c = candleSpots[i];
    const flick = Math.sin(tick * 0.23 + i * 1.7) * 3;
    const cr = (c.small ? 36 : 56) + flick;
    const cg = ctx.createRadialGradient(c.x, c.y, 1, c.x, c.y, cr);
    cg.addColorStop(0, 'rgba(254, 240, 138, 0.35)');
    cg.addColorStop(0.45, 'rgba(251, 146, 60, 0.14)');
    cg.addColorStop(1, 'rgba(251, 146, 60, 0)');
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.arc(c.x, c.y, cr, 0, TAU);
    ctx.fill();
  }

  // Animated brazier flames
  for (const o of room.obstacles) {
    if (o.kind === 'brazier') {
      drawFlame(ctx, o.x + o.w * 0.5, o.y + o.h * 0.5 - 10, 1.7, tick + o.x);
    } else if (o.kind === 'crystal') {
      const pulse = 0.25 + Math.sin(tick * 0.05 + o.x) * 0.12;
      ctx.fillStyle = `rgba(186,230,253,${pulse})`;
      ctx.beginPath();
      ctx.arc(o.x + o.w * 0.5, o.y + o.h * 0.5 - 18, 4, 0, TAU);
      ctx.fill();
    }
  }

  // Animated traps (Flames, Spikes, Poison)
  if (room.hazards?.length) {
    drawAnimatedTraps(ctx, room.hazards, tick);
  }

  // Rare Event Shrine / NPC / Robbery Animation
  if (room.event) {
    drawRoomEvent(ctx, room.event, tick);
  }

  // Boss Clear Descent Portal
  if (room.portalActive) {
    drawPortal(ctx, floor, tick);
  }

  // Shop stall
  if (room.shop) {
    drawShopStall(ctx, room.shop, locked, tick);
  }

  for (const ch of room.chests) {
    drawChest(ctx, ch, tick);
  }

  for (const dr of room.drops) {
    drawGroundDrop(ctx, dr, tick);
  }

  // Depth-sort enemies + hero by y
  const heroY = hero.y;
  let heroDrawn = false;
  const sorted = room.enemies.length > 1 ? [...room.enemies].sort((a, b) => a.y - b.y) : room.enemies;
  for (const en of sorted) {
    if (!heroDrawn && en.y > heroY) {
      drawHeroSprite(ctx, hero, tick, 1.12, slashes[0] ?? null);
      heroDrawn = true;
    }
    drawEnemyOrBoss(ctx, en, tick);
  }
  if (!heroDrawn) drawHeroSprite(ctx, hero, tick, 1.12, slashes[0] ?? null);

  // Weapon slash arcs
  for (const sl of slashes) {
    const t = sl.life / sl.maxLife;
    const prog = 1 - t;
    ctx.save();
    ctx.translate(sl.x, sl.y);
    ctx.rotate(sl.angle);
    ctx.globalAlpha = Math.max(0, 1 - t * 0.85);
    if (sl.isThrust) {
      ctx.fillStyle = sl.accent;
      ctx.beginPath();
      ctx.moveTo(8, -9);
      ctx.lineTo(sl.reach, 0);
      ctx.lineTo(8, 9);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(14, -3);
      ctx.lineTo(sl.reach - 6, 0);
      ctx.lineTo(14, 3);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.lineCap = 'round';
      ctx.strokeStyle = sl.color;
      ctx.lineWidth = 12 * (1 - t * 0.5);
      ctx.beginPath();
      ctx.arc(0, 0, sl.reach * 0.76, -sl.arcSpan * 0.5, sl.arcSpan * 0.5);
      ctx.stroke();
      ctx.strokeStyle = sl.accent;
      ctx.lineWidth = 5 * (1 - t * 0.5);
      ctx.beginPath();
      ctx.arc(0, 0, sl.reach * 0.84, -sl.arcSpan * 0.48, sl.arcSpan * 0.48);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.85)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(0, 0, sl.reach * 0.88, -sl.arcSpan * 0.4, sl.arcSpan * 0.4);
      ctx.stroke();
      ctx.lineCap = 'butt';
    }
    ctx.restore();
  }

  for (const arc of arcs) {
    const mx = (arc.x1 + arc.x2) * 0.5 + Math.sin(tick * 1.9) * 10;
    const my = (arc.y1 + arc.y2) * 0.5 + Math.cos(tick * 1.7) * 10;
    for (const [lw, col] of [[5, 'rgba(125,211,252,0.35)'], [2.2, '#e0f2fe']] as Array<[number, string]>) {
      ctx.strokeStyle = col;
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.moveTo(arc.x1, arc.y1);
      ctx.lineTo(mx, my);
      ctx.lineTo(arc.x2, arc.y2);
      ctx.stroke();
    }
  }

  // Projectiles with trail
  for (const pr of projectiles) {
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = pr.color;
    ctx.beginPath();
    ctx.arc(pr.x - pr.vx * 1.6, pr.y - pr.vy * 1.6, pr.radius * 0.8, 0, TAU);
    ctx.fill();
    ctx.globalAlpha = 0.3;
    ctx.beginPath();
    ctx.arc(pr.x, pr.y, pr.radius * 1.7, 0, TAU);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.beginPath();
    ctx.arc(pr.x, pr.y, pr.radius, 0, TAU);
    ctx.fill();
    ctx.fillStyle = pr.coreColor;
    ctx.beginPath();
    ctx.arc(pr.x - pr.radius * 0.2, pr.y - pr.radius * 0.2, pr.radius * 0.5, 0, TAU);
    ctx.fill();
  }

  for (const pt of particles) {
    ctx.globalAlpha = Math.max(0, 1 - pt.life / pt.maxLife);
    ctx.fillStyle = pt.color;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, pt.r * 0.6, 0, TAU);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  drawAmbientMotes(ctx, floor, tick);

  const vig = ensureVignette();
  if (vig) ctx.drawImage(vig, 0, 0);

  ctx.textAlign = 'center';
  ctx.lineJoin = 'round';
  for (const ft of floatingTexts) {
    const t = ft.life / ft.maxLife;
    const pop = t < 0.15 ? 0.7 + (t / 0.15) * 0.45 : 1.15 - Math.min(0.15, (t - 0.15) * 0.3);
    ctx.globalAlpha = Math.max(0, 1 - t * t);
    ctx.font = ft.big ? `900 ${Math.round(21 * pop)}px sans-serif` : `800 ${Math.round(16 * pop)}px sans-serif`;
    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = 4;
    ctx.strokeText(ft.text, ft.x, ft.y);
    ctx.fillStyle = ft.color;
    ctx.fillText(ft.text, ft.x, ft.y);
  }
  ctx.globalAlpha = 1;
}

function drawFlame(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, t: number): void {
  const flick = Math.sin(t * 0.3) * 1.2 + Math.sin(t * 0.73) * 0.8;
  ctx.globalAlpha = 0.22;
  ctx.fillStyle = '#fb923c';
  ctx.beginPath();
  ctx.arc(x, y - 2 * s, (12 + flick) * s, 0, TAU);
  ctx.fill();
  ctx.globalAlpha = 1;
  const layers: Array<[string, number]> = [
    ['#dc2626', 1],
    ['#f97316', 0.75],
    ['#fde047', 0.45]
  ];
  for (const [col, k] of layers) {
    const w = 5.2 * s * k;
    const hgt = (13 + flick * 1.5) * s * k;
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(x - w, y);
    ctx.quadraticCurveTo(x - w * 1.1, y - hgt * 0.5, x + flick * 0.6 * s, y - hgt);
    ctx.quadraticCurveTo(x + w * 1.1, y - hgt * 0.5, x + w, y);
    ctx.quadraticCurveTo(x, y + w * 0.6, x - w, y);
    ctx.fill();
  }
}

function drawAmbientMotes(ctx: CanvasRenderingContext2D, floor: number, tick: number): void {
  const col = floor === 1 ? '#fef08a' : floor === 2 ? '#a5f3fc' : '#fb923c';
  ctx.fillStyle = col;
  const spanW = ROOM_W - WALL_T * 2;
  const spanH = ROOM_H - WALL_T * 2;
  for (let i = 0; i < 16; i++) {
    const a = hash01(i + floor * 31);
    const b = hash01(i * 7 + 3);
    let x = WALL_T + a * spanW + Math.sin(tick * 0.013 + i * 1.7) * 22;
    let y: number;
    if (floor === 3) {
      y = WALL_T + ((((b * spanH - tick * (0.35 + a * 0.5)) % spanH) + spanH) % spanH);
      x += Math.sin(tick * 0.05 + i) * 4;
    } else {
      y = WALL_T + b * spanH + Math.cos(tick * 0.011 + i * 2.3) * 18;
    }
    ctx.globalAlpha = 0.25 + (Math.sin(tick * 0.06 + i * 1.3) * 0.5 + 0.5) * 0.55;
    ctx.beginPath();
    ctx.arc(x, y, floor === 3 ? 1.6 : 2, 0, TAU);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawPortal(ctx: CanvasRenderingContext2D, floor: number, tick: number): void {
  const px = ROOM_W * 0.5;
  const py = ROOM_H * 0.5;
  const pulse = 1 + Math.sin(tick * 0.08) * 0.06;
  const portalImg = getRogueSprite('portal_exit');
  if (portalImg) {
    ctx.save();
    ctx.translate(px, py);
    ctx.globalAlpha = 0.25 + Math.sin(tick * 0.08) * 0.1;
    ctx.fillStyle = '#c084fc';
    ctx.beginPath();
    ctx.arc(0, 0, 44 * pulse, 0, TAU);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.rotate(tick * 0.015);
    ctx.imageSmoothingEnabled = false;
    const ps = 76 * pulse;
    ctx.drawImage(portalImg, -ps * 0.5, -ps * 0.5, ps, ps);
    ctx.restore();
    return;
  }

  ctx.save();
  ctx.translate(px, py);
  ctx.fillStyle = 'rgba(251,191,36,0.18)';
  ctx.beginPath();
  ctx.ellipse(0, 0, 56 * pulse, 30 * pulse, 0, 0, TAU);
  ctx.fill();

  ctx.fillStyle = vgrad(ctx, '#57534e', -24, 24);
  ctx.strokeStyle = OUT;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(0, 0, 40, 24, 0, 0, TAU);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = orb(ctx, '#4c1d95', 30, 0, 0);
  ctx.beginPath();
  ctx.ellipse(0, 0, 31, 17, 0, 0, TAU);
  ctx.fill();

  ctx.lineWidth = 2.6;
  for (let k = 0; k < 3; k++) {
    const rot = tick * 0.05 * (k % 2 ? -1 : 1) + k;
    ctx.strokeStyle = k === 0 ? '#fde047' : k === 1 ? '#c084fc' : '#f0abfc';
    ctx.beginPath();
    ctx.ellipse(0, 0, 26 - k * 7, 14 - k * 4, 0, rot, rot + Math.PI * 1.2);
    ctx.stroke();
  }
  ctx.fillStyle = '#ffffff';
  ctx.globalAlpha = 0.6 + Math.sin(tick * 0.2) * 0.3;
  ctx.beginPath();
  ctx.arc(0, 0, 3.5, 0, TAU);
  ctx.fill();
  ctx.globalAlpha = 1;

  ctx.font = '900 14px sans-serif';
  ctx.textAlign = 'center';
  ctx.lineWidth = 4;
  ctx.strokeStyle = OUT;
  const label = floor < 3 ? 'ENTER FLOOR ' + (floor + 1) : 'CLAIM VICTORY!';
  ctx.strokeText(label, 0, -34 - Math.sin(tick * 0.08) * 3);
  ctx.fillStyle = '#fef08a';
  ctx.fillText(label, 0, -34 - Math.sin(tick * 0.08) * 3);
  ctx.restore();
}

// ===================================================================
// Shop stall (merchant, awning, counter, wares)
// ===================================================================
function drawShopStall(ctx: CanvasRenderingContext2D, shop: FloorShopState, locked: boolean, tick: number): void {
  const sx = shop.x;
  const sy = shop.y;
  ctx.save();
  ctx.strokeStyle = OUT;
  ctx.lineJoin = 'round';

  const stallImg = getRogueSprite('shop_stall');
  if (stallImg) {
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(stallImg, sx - 68, sy - 86, 136, 118);
  } else {
    // Back posts
  for (const s of [-1, 1]) {
    const px = sx + s * 54;
    ctx.fillStyle = hgrad(ctx, '#92400e', px - 4, px + 4);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(px - 4, sy - 64, 8, 82, 2);
    ctx.fill();
    ctx.stroke();
  }

  // Merchant
  const bob = Math.sin(tick * 0.07) * 1.5;
  const my = sy - 22 + bob;
  ctx.fillStyle = orb(ctx, '#6d28d9', 20, sx, my + 4);
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(sx - 18, my - 4, 36, 26, [12, 12, 4, 4]);
  ctx.fill();
  ctx.stroke();
  // Gold coin necklace
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(sx, my - 2, 9, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  ctx.fillStyle = orb(ctx, '#fbbf24', 4, sx, my + 8);
  ctx.strokeStyle = OUT;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(sx, my + 7, 3.6, 0, TAU);
  ctx.fill();
  ctx.stroke();
  // Hooded head
  ctx.fillStyle = orb(ctx, '#7c3aed', 15, sx, my - 16);
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(sx - 15, my - 2);
  ctx.quadraticCurveTo(sx - 17, my - 26, sx, my - 32);
  ctx.quadraticCurveTo(sx + 17, my - 26, sx + 15, my - 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#1e1b2e';
  ctx.beginPath();
  ctx.ellipse(sx, my - 13, 10, 9, 0, 0, TAU);
  ctx.fill();
  // Glowing eyes (blink)
  if (tick % 200 > 6) {
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.ellipse(sx - 4, my - 14, 2.2, 2.6, 0, 0, TAU);
    ctx.ellipse(sx + 4, my - 14, 2.2, 2.6, 0, 0, TAU);
    ctx.fill();
  }
  // Mustache
  ctx.fillStyle = '#e7e5e4';
  ctx.beginPath();
  ctx.moveTo(sx, my - 9);
  ctx.quadraticCurveTo(sx - 7, my - 10, sx - 9, my - 6);
  ctx.quadraticCurveTo(sx - 4, my - 7, sx, my - 7);
  ctx.quadraticCurveTo(sx + 4, my - 7, sx + 9, my - 6);
  ctx.quadraticCurveTo(sx + 7, my - 10, sx, my - 9);
  ctx.fill();

  // Counter
  ctx.fillStyle = vgrad(ctx, '#b45309', sy - 2, sy + 20);
  ctx.strokeStyle = OUT;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(sx - 58, sy - 4, 116, 24, [0, 0, 5, 5]);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = 'rgba(66,32,6,0.6)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  for (let x = sx - 58 + 19; x < sx + 58; x += 19) {
    ctx.moveTo(x, sy - 2);
    ctx.lineTo(x, sy + 19);
  }
  ctx.stroke();
  ctx.fillStyle = vgrad(ctx, '#f59e0b', sy - 14, sy - 3);
  ctx.strokeStyle = OUT;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(sx - 62, sy - 14, 124, 11, 3);
  ctx.fill();
  ctx.stroke();
  }
  ctx.fillStyle = '#fde047';
  ctx.fillRect(sx - 58, sy + 4, 116, 2.5);

  // Wares on counter
  const ix = sx - 24;
  const iy = sy - 22 + Math.sin(tick * 0.09) * 1.5;
  if (!shop.itemPurchased) {
    const rc = RARITY_INFO[shop.item.rarity].color;
    ctx.globalAlpha = 0.32 + Math.sin(tick * 0.1) * 0.1;
    ctx.fillStyle = rc;
    ctx.beginPath();
    ctx.arc(ix, iy, 15, 0, TAU);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#7f1d1d';
    ctx.beginPath();
    ctx.ellipse(ix, sy - 10, 13, 4, 0, 0, TAU);
    ctx.fill();
    ctx.save();
    ctx.translate(ix, iy);
    drawItemBadge(ctx, shop.item, 0.95);
    ctx.restore();
  } else {
    drawSoldTag(ctx, ix, sy - 18);
  }

  const hx = sx + 24;
  const hy = sy - 24 + Math.sin(tick * 0.09 + 1.5) * 1.5;
  if (!shop.healPurchased) {
    drawPotion(ctx, hx, hy, tick);
  } else {
    drawSoldTag(ctx, hx, sy - 18);
  }

  // Coin sack
  const cx = sx + 74;
  const cy = sy + 10;
  ctx.fillStyle = orb(ctx, '#a16207', 13, cx, cy);
  ctx.strokeStyle = OUT;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - 5, cy - 11);
  ctx.quadraticCurveTo(cx - 15, cy, cx - 11, cy + 9);
  ctx.lineTo(cx + 11, cy + 9);
  ctx.quadraticCurveTo(cx + 15, cy, cx + 5, cy - 11);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fde047';
  for (const [dx, dy] of [[-4, -12], [2, -14], [6, -11]]) {
    ctx.beginPath();
    ctx.ellipse(cx + dx, cy + dy, 4, 2.2, 0, 0, TAU);
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  // Striped scalloped awning
  const aw = 132;
  const ax = sx - aw / 2;
  const ay = sy - 74;
  const stripes = 8;
  const sw = aw / stripes;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 ? '#fef3c7' : '#dc2626';
    ctx.beginPath();
    ctx.moveTo(ax + i * sw, ay);
    ctx.lineTo(ax + (i + 1) * sw, ay);
    ctx.lineTo(ax + (i + 1) * sw, ay + 18);
    ctx.arc(ax + i * sw + sw / 2, ay + 18, sw / 2, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
  }
  const shadeG = memoGrad(ctx, 'awning', () => {
    const g = ctx.createLinearGradient(0, ay, 0, ay + 26);
    g.addColorStop(0, 'rgba(255,255,255,0.3)');
    g.addColorStop(1, 'rgba(0,0,0,0.25)');
    return g;
  });
  ctx.fillStyle = shadeG;
  ctx.fillRect(ax, ay, aw, 18);
  ctx.strokeStyle = OUT;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(ax, ay);
  ctx.lineTo(ax + aw, ay);
  ctx.lineTo(ax + aw, ay + 18);
  for (let i = stripes - 1; i >= 0; i--) {
    ctx.arc(ax + i * sw + sw / 2, ay + 18, sw / 2, 0, Math.PI);
  }
  ctx.closePath();
  ctx.stroke();

  // Sign
  const signY = ay - 14 + Math.sin(tick * 0.05) * 0.8;
  ctx.fillStyle = vgrad(ctx, '#78350f', signY - 9, signY + 9);
  ctx.beginPath();
  ctx.roundRect(sx - 30, signY - 9, 60, 18, 5);
  ctx.fill();
  ctx.stroke();
  ctx.font = '900 12px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fde047';
  ctx.fillText('💎 SHOP', sx, signY + 1);
  ctx.textBaseline = 'alphabetic';

  // Prompt
  const py = sy + 92 + Math.sin(tick * 0.1) * 2.5;
  ctx.font = '900 12px sans-serif';
  ctx.lineWidth = 3.5;
  const txt = locked ? '⚔️ Clear foes to trade' : '▲ Step on the rug to trade';
  ctx.strokeStyle = OUT;
  ctx.strokeText(txt, sx, py);
  ctx.fillStyle = locked ? '#fca5a5' : '#fef08a';
  ctx.fillText(txt, sx, py);
  ctx.restore();
}

function drawSoldTag(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.18);
  ctx.fillStyle = '#e7e5e4';
  ctx.strokeStyle = OUT;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(-15, -6, 30, 12, 3);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#b91c1c';
  ctx.font = '900 9px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('SOLD', 0, 0.5);
  ctx.textBaseline = 'alphabetic';
  ctx.restore();
}

function drawPotion(ctx: CanvasRenderingContext2D, x: number, y: number, tick: number): void {
  const potionImg = getRogueSprite('health_potion');
  if (potionImg) {
    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha = 0.28 + Math.sin(tick * 0.12) * 0.1;
    ctx.fillStyle = '#f87171';
    ctx.beginPath();
    ctx.arc(0, 0, 15, 0, TAU);
    ctx.fill();
    ctx.globalAlpha = 1;
    drawPixelSprite(ctx, potionImg, 32);
    ctx.restore();
    return;
  }
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha = 0.3 + Math.sin(tick * 0.12) * 0.1;
  ctx.fillStyle = '#f87171';
  ctx.beginPath();
  ctx.arc(0, 2, 15, 0, TAU);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.strokeStyle = OUT;
  ctx.lineWidth = 2;
  // Flask body
  ctx.fillStyle = 'rgba(224,242,254,0.55)';
  ctx.beginPath();
  ctx.moveTo(-3.5, -9);
  ctx.lineTo(-3.5, -3);
  ctx.quadraticCurveTo(-11, 0, -10, 6);
  ctx.quadraticCurveTo(-9, 12, 0, 12);
  ctx.quadraticCurveTo(9, 12, 10, 6);
  ctx.quadraticCurveTo(11, 0, 3.5, -3);
  ctx.lineTo(3.5, -9);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Liquid
  ctx.fillStyle = orb(ctx, '#dc2626', 10, 0, 5);
  ctx.beginPath();
  ctx.moveTo(-9, 3);
  ctx.quadraticCurveTo(0, 1 + Math.sin(tick * 0.15), 9, 3);
  ctx.quadraticCurveTo(9.5, 11, 0, 11);
  ctx.quadraticCurveTo(-9.5, 11, -9, 3);
  ctx.closePath();
  ctx.fill();
  // Cork
  ctx.fillStyle = '#a16207';
  ctx.beginPath();
  ctx.roundRect(-4.5, -13, 9, 5, 1.5);
  ctx.fill();
  ctx.stroke();
  gloss(ctx, -5, 2, 2, 4, 0.55);
  // Heart
  ctx.fillStyle = '#fff1f2';
  ctx.beginPath();
  ctx.arc(-1.6, 6, 1.8, 0, TAU);
  ctx.arc(1.6, 6, 1.8, 0, TAU);
  ctx.moveTo(-3.3, 6.6);
  ctx.lineTo(0, 10);
  ctx.lineTo(3.3, 6.6);
  ctx.fill();
  ctx.restore();
}

/** Item icon badge centered at origin (used by ground drops and shop). */
function drawItemBadge(ctx: CanvasRenderingContext2D, item: RogueItem, s: number): void {
  const rCol = RARITY_INFO[item.rarity].color;
  ctx.save();
  ctx.scale(s, s);
  ctx.fillStyle = orb(ctx, RARITY_INFO[item.rarity].bg, 14);
  ctx.strokeStyle = rCol;
  ctx.lineWidth = 2.6;

  let spriteName: string | null = null;
  if (item.slot === 'weapon') spriteName = `weapon_${item.weaponType ?? 'sword'}`;
  else if (item.slot === 'hat') spriteName = `hat_${item.hatVisual ?? 'knight'}`;
  else if (item.slot === 'armor') spriteName = `armor_${item.armorVisual ?? 'tunic'}`;
  else if (item.slot === 'ring') spriteName = 'ring_gem';

  const badgeImg = spriteName ? getRogueSprite(spriteName) : null;
  if (badgeImg) {
    ctx.beginPath();
    ctx.arc(0, 0, 14, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(badgeImg, -12, -12, 24, 24);
    ctx.restore();
    return;
  }
  ctx.beginPath();
  ctx.roundRect(-12, -12, 24, 24, 7);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = OUT;
  ctx.lineWidth = 1.4;
  ctx.fillStyle = orb(ctx, item.color, 8);
  ctx.beginPath();
  if (item.slot === 'weapon') {
    ctx.moveTo(-7, 7);
    ctx.lineTo(5, -5);
    ctx.lineTo(8, -8);
    ctx.lineTo(7, -4);
    ctx.lineTo(-5, 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = item.accent;
    ctx.beginPath();
    ctx.roundRect(-7, 1, 6, 2.6, 1);
    ctx.fill();
  } else if (item.slot === 'ring') {
    ctx.lineWidth = 3.4;
    ctx.strokeStyle = item.color;
    ctx.arc(0, 2, 5.5, 0, TAU);
    ctx.stroke();
    ctx.fillStyle = item.accent;
    ctx.strokeStyle = OUT;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(0, -8);
    ctx.lineTo(3.5, -4);
    ctx.lineTo(0, -1);
    ctx.lineTo(-3.5, -4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (item.slot === 'hat') {
    ctx.moveTo(-8, 5);
    ctx.lineTo(-3, -7);
    ctx.lineTo(3, -7);
    ctx.lineTo(8, 5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = item.accent;
    ctx.fillRect(-8, 3, 16, 3);
  } else {
    ctx.moveTo(-7, -6);
    ctx.lineTo(-3, -8);
    ctx.lineTo(3, -8);
    ctx.lineTo(7, -6);
    ctx.lineTo(6, 7);
    ctx.lineTo(-6, 7);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = item.accent;
    ctx.fillRect(-1.5, -6, 3, 12);
  }
  gloss(ctx, -5, -6, 4, 1.8, 0.35);
  ctx.restore();
}

function drawChest(ctx: CanvasRenderingContext2D, ch: ChestEntity, tick: number): void {
  ctx.save();
  ctx.translate(ch.x, ch.y);

  ctx.fillStyle = 'rgba(0,0,0,0.32)';
  ctx.beginPath();
  ctx.ellipse(2, 16, 24, 8, 0, 0, TAU);
  ctx.fill();

  const bodyCol = ch.tier === 'boss' ? '#7c3aed' : ch.tier === 'gold' ? '#d97706' : '#92400e';
  const trimCol = ch.tier === 'boss' ? '#fde047' : ch.tier === 'gold' ? '#fef3c7' : '#a8a29e';

  if (!ch.opened) {
    ctx.globalAlpha = 0.25 + Math.sin(tick * 0.08) * 0.12;
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(0, 0, 28, 0, TAU);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  const chestImg = getRogueSprite(ch.opened ? 'chest_open' : 'chest_closed');
  if (chestImg) {
    drawPixelSprite(ctx, chestImg, 48);
    ctx.restore();
    return;
  }

  ctx.strokeStyle = OUT;
  ctx.lineWidth = 2.4;
  // Base
  ctx.fillStyle = vgrad(ctx, bodyCol, -2, 15);
  ctx.beginPath();
  ctx.roundRect(-19, -2, 38, 17, [0, 0, 5, 5]);
  ctx.fill();
  ctx.stroke();
  // Lid
  if (ch.opened) {
    ctx.fillStyle = '#1c1917';
    ctx.beginPath();
    ctx.roundRect(-17, -6, 34, 6, 2);
    ctx.fill();
    ctx.fillStyle = vgrad(ctx, shade(bodyCol, 0.15), -22, -6);
    ctx.beginPath();
    ctx.roundRect(-19, -22, 38, 14, [8, 8, 2, 2]);
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.fillStyle = vgrad(ctx, shade(bodyCol, 0.15), -16, -1);
    ctx.beginPath();
    ctx.roundRect(-19, -16, 38, 15, [10, 10, 0, 0]);
    ctx.fill();
    ctx.stroke();
  }
  // Metal bands
  ctx.fillStyle = trimCol;
  for (const bx of [-13, 10]) {
    ctx.fillRect(bx, ch.opened ? -2 : -15, 3.4, ch.opened ? 17 : 30);
  }
  if (!ch.opened) {
    ctx.fillStyle = orb(ctx, '#fbbf24', 5, 0, -1);
    ctx.beginPath();
    ctx.roundRect(-4.5, -5, 9, 10, 2);
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = OUT;
    ctx.fillRect(-1, -1, 2, 4);
    gloss(ctx, -10, -11, 5, 2, 0.3);
  }
  ctx.restore();
}

function drawGroundDrop(ctx: CanvasRenderingContext2D, dr: GroundDrop, tick: number): void {
  const bob = Math.sin(tick * 0.1 + dr.bobPhase) * 3.5;
  ctx.save();
  ctx.translate(dr.x, dr.y);

  // Shadow stays on ground
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(0, 10, dr.kind === 'gold' ? 7 : 11, 3.5, 0, 0, TAU);
  ctx.fill();
  ctx.translate(0, bob);

  if (dr.kind === 'gold') {
    drawGoldJewel(ctx, tick + dr.bobPhase * 20, (dr.goldAmount ?? 5) >= 15 ? 1.3 : 1);
    ctx.restore();
    return;
  }

  if (dr.kind === 'heart') {
    ctx.fillStyle = orb(ctx, '#ef4444', 9, 0, 0);
    ctx.strokeStyle = OUT;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(-4, -2, 5, 0, TAU);
    ctx.arc(4, -2, 5, 0, TAU);
    ctx.moveTo(-9, 0);
    ctx.lineTo(0, 10);
    ctx.lineTo(9, 0);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    return;
  }

  const item = dr.item!;
  const rCol = RARITY_INFO[item.rarity].color;
  // Rarity beam + halo
  ctx.globalAlpha = 0.22;
  ctx.fillStyle = rCol;
  ctx.fillRect(-6, -40, 12, 44);
  ctx.globalAlpha = 0.28 + Math.sin(tick * 0.1) * 0.1;
  ctx.beginPath();
  ctx.arc(0, 0, 17, 0, TAU);
  ctx.fill();
  ctx.globalAlpha = 1;

  drawItemBadge(ctx, item, 1);

  // Orbiting sparkle
  const a = tick * 0.08 + dr.bobPhase;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(Math.cos(a) * 15, Math.sin(a) * 6 - 2, 1.5, 0, TAU);
  ctx.fill();

  if (dr.isRareEnemyDrop) {
    ctx.font = '900 10px sans-serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 3;
    ctx.strokeStyle = OUT;
    ctx.strokeText('★ RARE', 0, -19);
    ctx.fillStyle = '#fde047';
    ctx.fillText('★ RARE', 0, -19);
  }
  ctx.restore();
}

function drawGoldJewel(ctx: CanvasRenderingContext2D, t: number, s: number): void {
  const jewelImg = getRogueSprite('gold_jewel');
  if (jewelImg) {
    ctx.save();
    ctx.scale(s, s);
    ctx.globalAlpha = 0.3 + Math.sin(t * 0.12) * 0.12;
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(0, -1, 12, 0, TAU);
    ctx.fill();
    ctx.globalAlpha = 1;
    drawPixelSprite(ctx, jewelImg, 24);
    ctx.restore();
    return;
  }
  ctx.save();
  ctx.scale(s, s);
  ctx.globalAlpha = 0.3 + Math.sin(t * 0.12) * 0.12;
  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  ctx.arc(0, -1, 12, 0, TAU);
  ctx.fill();
  ctx.globalAlpha = 1;

  ctx.strokeStyle = OUT;
  ctx.lineWidth = 1.8;
  ctx.lineJoin = 'round';
  // Crown (top)
  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  ctx.moveTo(-8, -3);
  ctx.lineTo(-4.5, -8);
  ctx.lineTo(4.5, -8);
  ctx.lineTo(8, -3);
  ctx.closePath();
  ctx.fill();
  // Pavilion (bottom)
  ctx.fillStyle = '#f59e0b';
  ctx.beginPath();
  ctx.moveTo(-8, -3);
  ctx.lineTo(8, -3);
  ctx.lineTo(0, 9);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#b45309';
  ctx.beginPath();
  ctx.moveTo(2.5, -3);
  ctx.lineTo(8, -3);
  ctx.lineTo(0, 9);
  ctx.closePath();
  ctx.fill();
  // Table facet
  ctx.fillStyle = '#fef9c3';
  ctx.beginPath();
  ctx.moveTo(-3, -8);
  ctx.lineTo(3, -8);
  ctx.lineTo(1.5, -3);
  ctx.lineTo(-1.5, -3);
  ctx.closePath();
  ctx.fill();
  // Outline
  ctx.beginPath();
  ctx.moveTo(-8, -3);
  ctx.lineTo(-4.5, -8);
  ctx.lineTo(4.5, -8);
  ctx.lineTo(8, -3);
  ctx.lineTo(0, 9);
  ctx.closePath();
  ctx.stroke();
  // Twinkle
  const tw = (Math.sin(t * 0.18) + 1) * 0.5;
  if (tw > 0.6) {
    const k = (tw - 0.6) * 2.5;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(-4, -10 - 4 * k);
    ctx.lineTo(-3.2, -7);
    ctx.lineTo(-4, -4 + 4 * k);
    ctx.lineTo(-4.8, -7);
    ctx.closePath();
    ctx.moveTo(-7 - 4 * k, -7);
    ctx.lineTo(-4, -6.2);
    ctx.lineTo(-1 + 4 * k, -7);
    ctx.lineTo(-4, -7.8);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

// ===================================================================
// Enemies & bosses
// ===================================================================
function drawEyes(
  ctx: CanvasRenderingContext2D,
  y: number,
  spread: number,
  r: number,
  facing: number,
  opts: { angry?: boolean; glow?: string; pupil?: string } = {}
): void {
  for (const s of [-1, 1]) {
    const ex = s * spread + facing * 1.2;
    if (opts.glow) {
      ctx.globalAlpha = 0.35;
      ctx.fillStyle = opts.glow;
      ctx.beginPath();
      ctx.arc(ex, y, r * 1.8, 0, TAU);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.beginPath();
      ctx.ellipse(ex, y, r, r * 0.8, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ex + facing * r * 0.25, y - r * 0.2, r * 0.35, 0, TAU);
      ctx.fill();
      continue;
    }
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = OUT;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(ex, y, r, r * 1.15, 0, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = opts.pupil ?? '#111111';
    ctx.beginPath();
    ctx.arc(ex + facing * r * 0.35, y + r * 0.1, r * 0.55, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ex + facing * r * 0.35 - r * 0.18, y - r * 0.22, r * 0.22, 0, TAU);
    ctx.fill();
  }
  if (opts.angry) {
    ctx.strokeStyle = OUT;
    ctx.lineWidth = Math.max(1.6, r * 0.55);
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (const s of [-1, 1]) {
      const ex = s * spread + facing * 1.2;
      ctx.moveTo(ex + s * r * 1.1, y - r * 1.65);
      ctx.lineTo(ex - s * r * 0.9, y - r * 0.95);
    }
    ctx.stroke();
    ctx.lineCap = 'butt';
  }
}

function drawEnemyOrBoss(ctx: CanvasRenderingContext2D, e: EnemyEntity, tick: number): void {
  ctx.save();
  ctx.translate(e.x, e.y);

  if (e.isBoss) {
    const def = e.bossId;
    const auraCol = def === 'archlich_malakor' ? '74,222,128' : def === 'pekka_dreadknight' ? '232,121,249' : '251,191,36';
    ctx.strokeStyle = `rgba(${auraCol},${0.35 + Math.sin(tick * 0.1) * 0.15})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, e.radius * 0.8, e.radius * 1.25, e.radius * 0.5, 0, 0, TAU);
    ctx.stroke();
  }

  if (e.isBoss && e.specialState === 'windup') {
    ctx.strokeStyle = 'rgba(239, 68, 68, 0.85)';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(0, 0, e.radius + 14 + Math.sin(tick * 0.4) * 3, 0, TAU);
    ctx.stroke();
    ctx.fillStyle = 'rgba(239,68,68,0.12)';
    ctx.fill();
  }

  ctx.fillStyle = 'rgba(0,0,0,0.32)';
  ctx.beginPath();
  ctx.ellipse(2, e.radius * 0.8, e.radius * 0.95, e.radius * 0.38, 0, 0, TAU);
  ctx.fill();

  const bounce = Math.abs(Math.sin(e.animPhase)) * (e.isBoss ? 4.5 : 3);
  ctx.save();
  ctx.translate(0, -bounce);
  if (e.specialState === 'spin') {
    ctx.rotate(tick * 0.45);
  }

  const flash = e.hitFlash > 0;
  const chill = e.frostTicks > 0;
  ctx.strokeStyle = OUT;
  ctx.lineWidth = e.isBoss ? 3 : 2.3;
  ctx.lineJoin = 'round';

  const spriteKey = e.isBoss && e.bossId ? `boss_${e.bossId}` : e.kind;
  const spriteImg = getRogueSprite(spriteKey);
  if (spriteImg) {
    const spriteSize = e.isBoss ? Math.max(88, e.radius * 2.75) : Math.max(44, e.radius * 2.65);
    drawPixelSprite(ctx, spriteImg, spriteSize, e.facing >= 0 ? 1 : -1);
  } else if (e.isBoss) {
    drawBossBody(ctx, e, flash, tick);
  } else {
    drawRegularEnemyBody(ctx, e, flash, chill, tick);
  }

  if (chill && !flash) {
    ctx.fillStyle = 'rgba(186,230,253,0.85)';
    for (let k = 0; k < 3; k++) {
      const a = k * 2.1 + tick * 0.03;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * e.radius * 0.8, Math.sin(a) * e.radius * 0.6, 1.8, 0, TAU);
      ctx.fill();
    }
  }
  if ((e.stunTicks ?? 0) > 0) {
    ctx.fillStyle = '#fde047';
    for (let k = 0; k < 3; k++) {
      const a = tick * 0.16 + (k * TAU) / 3;
      ctx.fillRect(Math.cos(a) * (e.radius * 0.7) - 2, -e.radius - 6 + Math.sin(a) * 4, 4, 4);
    }
  }
  ctx.restore();

  if (!e.isBoss && e.hp < e.maxHp) {
    const bw = 34;
    const by = -e.radius - 15;
    ctx.fillStyle = '#09090b';
    ctx.beginPath();
    ctx.roundRect(-bw * 0.5 - 1, by - 1, bw + 2, 7, 3);
    ctx.fill();
    const fillCol = e.poisonTicks > 0 ? '#22c55e' : e.burnTicks > 0 ? '#f97316' : '#ef4444';
    const fw = Math.max(0, (bw * e.hp) / e.maxHp);
    ctx.fillStyle = fillCol;
    ctx.beginPath();
    ctx.roundRect(-bw * 0.5, by, fw, 5, 2.5);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(-bw * 0.5 + 1, by + 0.5, Math.max(0, fw - 2), 1.6);
  }

  ctx.restore();
}

function drawRegularEnemyBody(
  ctx: CanvasRenderingContext2D,
  e: EnemyEntity,
  flash: boolean,
  chill: boolean,
  tick: number
): void {
  const r = e.radius;
  const fc = e.facing >= 0 ? 1 : -1;
  const paint = (base: string, rr = r, ox = 0, oy = 0): string | CanvasGradient =>
    flash ? '#ffffff' : orb(ctx, chill ? '#7dd3fc' : base, rr, ox, oy);

  if (e.kind === 'slime') {
    const wob = Math.sin(e.animPhase * 2) * 1.6;
    ctx.save();
    ctx.scale(1 + wob * 0.035, 1 - wob * 0.035);
    ctx.fillStyle = paint('#22c55e');
    ctx.globalAlpha = 0.95;
    ctx.beginPath();
    ctx.moveTo(-r, r * 0.7);
    ctx.quadraticCurveTo(-r * 1.08, -r * 0.4, -r * 0.3, -r * 0.9);
    ctx.quadraticCurveTo(0, -r * 1.25, r * 0.3, -r * 0.9);
    ctx.quadraticCurveTo(r * 1.08, -r * 0.4, r, r * 0.7);
    ctx.quadraticCurveTo(0, r * 0.95, -r, r * 0.7);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.stroke();
    ctx.restore();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath();
    ctx.arc(r * 0.35, r * 0.35, 2, 0, TAU);
    ctx.arc(-r * 0.45, r * 0.2, 1.4, 0, TAU);
    ctx.fill();
    gloss(ctx, -r * 0.4, -r * 0.45, r * 0.32, r * 0.15, 0.6);
    drawEyes(ctx, -1, 5, 3.2, fc);
    ctx.strokeStyle = OUT;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(fc * 1.2, 4, 2.6, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  } else if (e.kind === 'goblin') {
    // Ears
    for (const s of [-1, 1]) {
      ctx.fillStyle = paint('#65a30d', 8, s * r, -4);
      ctx.beginPath();
      ctx.moveTo(s * (r - 3), -6);
      ctx.lineTo(s * (r + 9), -10);
      ctx.lineTo(s * (r - 2), 3);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#f9a8d4';
      ctx.beginPath();
      ctx.moveTo(s * (r - 1), -5);
      ctx.lineTo(s * (r + 5), -8);
      ctx.lineTo(s * (r - 1), 0);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = paint('#65a30d');
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    ctx.fill();
    ctx.stroke();
    // Leather cap
    ctx.fillStyle = paint('#78350f', r, 0, -r * 0.6);
    ctx.beginPath();
    ctx.arc(0, -2, r * 0.98, Math.PI * 1.05, Math.PI * 1.95);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    gloss(ctx, -r * 0.4, -r * 0.55, r * 0.25, r * 0.1, 0.4);
    drawEyes(ctx, -1, 5, 2.9, fc, { angry: true, pupil: '#991b1b' });
    ctx.fillStyle = flash ? '#fff' : '#4d7c0f';
    ctx.beginPath();
    ctx.ellipse(fc * 2.5, 3, 2.6, 2, 0, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = OUT;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-4 + fc, 7);
    ctx.quadraticCurveTo(fc, 9.5, 4 + fc, 7);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(-2.5 + fc, 7.6);
    ctx.lineTo(-1.5 + fc, 10);
    ctx.lineTo(-0.5 + fc, 8.2);
    ctx.fill();
    // Dagger
    ctx.save();
    ctx.translate(fc * (r + 3), 6);
    ctx.rotate(fc * -0.6);
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.moveTo(-1.6, 0);
    ctx.lineTo(0, -11);
    ctx.lineTo(1.6, 0);
    ctx.closePath();
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = '#78350f';
    ctx.fillRect(-3, 0, 6, 2);
    ctx.restore();
  } else if (e.kind === 'skeleton_archer') {
    // Bow
    const bc = fc * (r - 1);
    const a0 = fc > 0 ? -1.1 : Math.PI - 1.1;
    const a1 = fc > 0 ? 1.1 : Math.PI + 1.1;
    ctx.strokeStyle = OUT;
    ctx.lineWidth = 4.4;
    ctx.beginPath();
    ctx.arc(bc, 0, 12, a0, a1);
    ctx.stroke();
    ctx.strokeStyle = '#b45309';
    ctx.lineWidth = 2.4;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.8)';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(bc + Math.cos(a0) * 12, Math.sin(a0) * 12);
    ctx.lineTo(bc + Math.cos(a1) * 12, Math.sin(a1) * 12);
    ctx.stroke();
    // Skull
    ctx.strokeStyle = OUT;
    ctx.lineWidth = 2.3;
    ctx.fillStyle = paint('#e7e5e4', r, 0, -3);
    ctx.beginPath();
    ctx.roundRect(-r * 0.55, r * 0.3, r * 1.1, r * 0.5, 3);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -3, r * 0.9, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#1c1917';
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(s * 4.6 + fc, -3, 3.4, 3.8, 0, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(-4.6 + fc * 1.8, -3, 1.4, 0, TAU);
    ctx.arc(4.6 + fc * 1.8, -3, 1.4, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#1c1917';
    ctx.beginPath();
    ctx.moveTo(fc, 1.5);
    ctx.lineTo(fc - 1.6, 4.4);
    ctx.lineTo(fc + 1.6, 4.4);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#44403c';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let tx = -4; tx <= 4; tx += 2.6) {
      ctx.moveTo(tx, r * 0.36);
      ctx.lineTo(tx, r * 0.72);
    }
    ctx.stroke();
    gloss(ctx, -r * 0.35, -r * 0.6, r * 0.25, r * 0.1, 0.5);
  } else if (e.kind === 'spore_bat') {
    const flap = Math.sin(e.animPhase * 2.5) * 6;
    for (const s of [-1, 1]) {
      ctx.fillStyle = flash ? '#fff' : chill ? '#7dd3fc' : '#5b21b6';
      ctx.beginPath();
      ctx.moveTo(s * 4, -3);
      ctx.lineTo(s * (r + 11), -9 + flap);
      ctx.lineTo(s * (r + 7), 0 + flap * 0.5);
      ctx.lineTo(s * (r + 9), 6 + flap * 0.3);
      ctx.lineTo(s * (r + 2), 4);
      ctx.lineTo(s * (r - 1), 9);
      ctx.lineTo(s * 4, 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = 'rgba(196,181,253,0.7)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(s * 5, -1);
      ctx.lineTo(s * (r + 7), 0 + flap * 0.5);
      ctx.moveTo(s * 5, 0);
      ctx.lineTo(s * (r + 2), 4);
      ctx.stroke();
      ctx.strokeStyle = OUT;
      ctx.lineWidth = 2.3;
    }
    for (const s of [-1, 1]) {
      ctx.fillStyle = paint('#7c3aed', 6, s * 5, -r * 0.8);
      ctx.beginPath();
      ctx.moveTo(s * 2, -r * 0.6);
      ctx.lineTo(s * 6, -r * 1.25);
      ctx.lineTo(s * 8, -r * 0.4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = paint('#7c3aed', r * 0.8);
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.8, 0, TAU);
    ctx.fill();
    ctx.stroke();
    gloss(ctx, -r * 0.3, -r * 0.35, r * 0.22, r * 0.1, 0.45);
    ctx.fillStyle = '#fde047';
    drawEyes(ctx, -1, 4, 2.3, fc, { glow: '#fde047' });
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(-2.4 + fc, 4);
    ctx.lineTo(-1.6 + fc, 7);
    ctx.lineTo(-0.8 + fc, 4);
    ctx.moveTo(0.8 + fc, 4);
    ctx.lineTo(1.6 + fc, 7);
    ctx.lineTo(2.4 + fc, 4);
    ctx.fill();
  } else if (e.kind === 'crystal_golem') {
    // Shoulder crystals
    for (const [dx, hh] of [[-r * 0.7, 12], [0, 16], [r * 0.7, 11]] as Array<[number, number]>) {
      ctx.fillStyle = flash ? '#fff' : '#bae6fd';
      ctx.beginPath();
      ctx.moveTo(dx - 5, -r + 3);
      ctx.lineTo(dx, -r - hh + 4);
      ctx.lineTo(dx + 5, -r + 3);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.moveTo(dx, -r - hh + 4);
      ctx.lineTo(dx + 5, -r + 3);
      ctx.lineTo(dx + 1, -r + 3);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = paint('#0284c7');
    ctx.beginPath();
    ctx.roundRect(-r, -r, r * 2, r * 2, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.2)';
    ctx.beginPath();
    ctx.moveTo(-r + 3, -r + 3);
    ctx.lineTo(r * 0.3, -r + 3);
    ctx.lineTo(-r + 3, r * 0.3);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.beginPath();
    ctx.moveTo(r - 3, r - 3);
    ctx.lineTo(-r * 0.2, r - 3);
    ctx.lineTo(r - 3, -r * 0.2);
    ctx.closePath();
    ctx.fill();
    const pulse = 0.5 + Math.sin(tick * 0.1) * 0.25;
    ctx.fillStyle = `rgba(186,230,253,${pulse})`;
    ctx.beginPath();
    ctx.arc(0, 5, 7, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#f0f9ff';
    ctx.beginPath();
    ctx.moveTo(0, 1);
    ctx.lineTo(3, 5);
    ctx.lineTo(0, 9);
    ctx.lineTo(-3, 5);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#e0f2fe';
    drawEyes(ctx, -5, 5.5, 2.4, fc, { glow: '#e0f2fe' });
  } else if (e.kind === 'fungal_shaman') {
    // Staff
    ctx.strokeStyle = OUT;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(fc * (r + 2), r);
    ctx.lineTo(fc * (r + 2), -r - 4);
    ctx.stroke();
    ctx.strokeStyle = '#92400e';
    ctx.lineWidth = 2.2;
    ctx.stroke();
    ctx.fillStyle = `rgba(74,222,128,${0.35 + Math.sin(tick * 0.12) * 0.15})`;
    ctx.beginPath();
    ctx.arc(fc * (r + 2), -r - 6, 8, 0, TAU);
    ctx.fill();
    ctx.fillStyle = orb(ctx, '#4ade80', 4, fc * (r + 2), -r - 6);
    ctx.strokeStyle = OUT;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(fc * (r + 2), -r - 6, 4, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.lineWidth = 2.3;
    // Stem body
    ctx.fillStyle = paint('#f5f5f4', r, 0, 4);
    ctx.beginPath();
    ctx.roundRect(-r * 0.62, -3, r * 1.24, r + 2, [4, 4, 7, 7]);
    ctx.fill();
    ctx.stroke();
    // Cap
    ctx.fillStyle = paint('#a855f7', r * 1.15, 0, -6);
    ctx.beginPath();
    ctx.ellipse(0, -3, r * 1.2, r * 0.75, 0, Math.PI, TAU);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#faf5ff';
    for (const [sx2, sy2, sr] of [[-r * 0.55, -r * 0.35, 2.6], [r * 0.1, -r * 0.62, 3], [r * 0.6, -r * 0.3, 2.2]]) {
      ctx.beginPath();
      ctx.arc(sx2, sy2, sr, 0, TAU);
      ctx.fill();
    }
    drawEyes(ctx, 4, 3.6, 2.2, fc);
  } else if (e.kind === 'inferno_imp') {
    // Tail
    ctx.strokeStyle = OUT;
    ctx.lineWidth = 3.6;
    const tw = Math.sin(e.animPhase * 1.5) * 4;
    ctx.beginPath();
    ctx.moveTo(-fc * r * 0.6, r * 0.5);
    ctx.quadraticCurveTo(-fc * (r + 8), r * 0.6 + tw, -fc * (r + 10), -2 + tw);
    ctx.stroke();
    ctx.strokeStyle = '#b91c1c';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#b91c1c';
    ctx.beginPath();
    ctx.moveTo(-fc * (r + 10), -7 + tw);
    ctx.lineTo(-fc * (r + 14), -1 + tw);
    ctx.lineTo(-fc * (r + 7), 0 + tw);
    ctx.closePath();
    ctx.fill();
    // Flame crest
    const fl = Math.sin(e.animPhase * 3) * 2;
    ctx.fillStyle = '#f97316';
    ctx.beginPath();
    ctx.moveTo(-6, -r + 3);
    ctx.quadraticCurveTo(-4, -r - 8 - fl, 0, -r - 12 - fl);
    ctx.quadraticCurveTo(4, -r - 7 + fl, 6, -r + 3);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.moveTo(-3, -r + 3);
    ctx.quadraticCurveTo(0, -r - 6 - fl, 3, -r + 3);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = OUT;
    ctx.lineWidth = 2.3;
    ctx.fillStyle = paint('#ef4444');
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    ctx.fill();
    ctx.stroke();
    for (const s of [-1, 1]) {
      ctx.fillStyle = flash ? '#fff' : orb(ctx, '#fbbf24', 6, s * 9, -r);
      ctx.beginPath();
      ctx.moveTo(s * 5, -r + 3);
      ctx.quadraticCurveTo(s * 13, -r - 2, s * 13, -r - 9);
      ctx.quadraticCurveTo(s * 9, -r - 2, s * 10, -r + 5);
      ctx.closePath();
      ctx.fill();
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
    gloss(ctx, -r * 0.4, -r * 0.4, r * 0.25, r * 0.12, 0.45);
    ctx.fillStyle = '#fde047';
    drawEyes(ctx, -2, 4.6, 2.5, fc, { glow: '#fde047' });
    ctx.strokeStyle = OUT;
    ctx.lineWidth = 1.6;
    ctx.fillStyle = '#450a0a';
    ctx.beginPath();
    ctx.moveTo(-5 + fc, 4);
    ctx.quadraticCurveTo(fc, 9, 5 + fc, 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    // Obsidian knight
    ctx.save();
    ctx.translate(fc * (r + 2), 2);
    ctx.rotate(fc * 0.35);
    ctx.fillStyle = '#44403c';
    ctx.fillRect(-1.6, -r - 10, 3.2, r + 14);
    ctx.fillStyle = '#f97316';
    ctx.fillRect(-0.6, -r - 8, 1.2, r + 8);
    ctx.fillStyle = '#a8a29e';
    ctx.fillRect(-4, 2, 8, 2.6);
    ctx.restore();
    for (const s of [-1, 1]) {
      ctx.fillStyle = paint('#3f3f46', 8, s * r, -r * 0.6);
      ctx.beginPath();
      ctx.moveTo(s * (r - 6), -r + 2);
      ctx.lineTo(s * (r + 6), -r - 6);
      ctx.lineTo(s * (r + 2), -r + 8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = paint('#27272a');
    ctx.beginPath();
    ctx.roundRect(-r, -r, r * 2, r * 2, [r * 0.8, r * 0.8, 6, 6]);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = flash ? '#fff' : '#3f3f46';
    ctx.beginPath();
    ctx.roundRect(-r * 0.6, 2, r * 1.2, r * 0.75, 3);
    ctx.fill();
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.strokeStyle = '#f97316';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-r * 0.4, 5);
    ctx.lineTo(-r * 0.1, 9);
    ctx.lineTo(r * 0.25, 6);
    ctx.stroke();
    const glow = 0.5 + Math.sin(tick * 0.15) * 0.3;
    ctx.fillStyle = `rgba(249,115,22,${glow * 0.5})`;
    ctx.fillRect(-r * 0.7, -8, r * 1.4, 8);
    ctx.fillStyle = '#fdba74';
    ctx.fillRect(-r * 0.55 + fc * 1.5, -5.5, r * 1.1, 3);
    gloss(ctx, -r * 0.45, -r * 0.55, r * 0.3, r * 0.12, 0.3);
  }
}

function drawBossBody(
  ctx: CanvasRenderingContext2D,
  e: EnemyEntity,
  flash: boolean,
  tick: number
): void {
  const r = e.radius;
  const id = e.bossId;
  const fc = e.facing >= 0 ? 1 : -1;
  const col = (c: string, rr = r, ox = 0, oy = 0): string | CanvasGradient =>
    flash ? '#ffffff' : orb(ctx, c, rr, ox, oy);
  ctx.strokeStyle = OUT;
  ctx.lineWidth = 3;

  if (id === 'king_slimebeard') {
    const wob = Math.sin(e.animPhase * 2) * 2;
    ctx.save();
    ctx.scale(1 + wob * 0.02, 1 - wob * 0.02);
    ctx.fillStyle = col('#22c55e');
    ctx.beginPath();
    ctx.moveTo(-r, r * 0.75);
    ctx.quadraticCurveTo(-r * 1.1, -r * 0.5, 0, -r * 0.95);
    ctx.quadraticCurveTo(r * 1.1, -r * 0.5, r, r * 0.75);
    ctx.quadraticCurveTo(0, r * 1.0, -r, r * 0.75);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    // Slime beard drips
    ctx.fillStyle = flash ? '#fff' : '#15803d';
    for (let k = -2; k <= 2; k++) {
      const len = 8 + (2 - Math.abs(k)) * 5 + Math.sin(tick * 0.08 + k) * 2;
      ctx.beginPath();
      ctx.ellipse(k * 7 + fc * 2, r * 0.35 + len * 0.5, 4, len * 0.6, 0, 0, TAU);
      ctx.fill();
    }
    gloss(ctx, -r * 0.4, -r * 0.45, r * 0.3, r * 0.13, 0.55);
    ctx.fillStyle = 'rgba(255,255,255,0.3)';
    ctx.beginPath();
    ctx.arc(r * 0.45, r * 0.1, 3.5, 0, TAU);
    ctx.arc(-r * 0.55, r * 0.35, 2.4, 0, TAU);
    ctx.fill();
    // Crown
    ctx.fillStyle = flash ? '#fff' : vgrad(ctx, '#facc15', -r - 16, -r + 6);
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-16, -r + 6);
    ctx.lineTo(-18, -r - 12);
    ctx.lineTo(-7, -r - 3);
    ctx.lineTo(0, -r - 16);
    ctx.lineTo(7, -r - 3);
    ctx.lineTo(18, -r - 12);
    ctx.lineTo(16, -r + 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(0, -r - 1, 2.8, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#3b82f6';
    ctx.beginPath();
    ctx.arc(-10, -r + 1, 2, 0, TAU);
    ctx.arc(10, -r + 1, 2, 0, TAU);
    ctx.fill();
    drawEyes(ctx, -6, 10, 5, fc, { angry: true });
  } else if (id === 'warchief_grog') {
    ctx.fillStyle = col('#65a30d');
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    ctx.fill();
    ctx.stroke();
    // War paint
    ctx.strokeStyle = flash ? '#fff' : '#b91c1c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-r * 0.6, -2);
    ctx.lineTo(-r * 0.25, 2);
    ctx.moveTo(r * 0.6, -2);
    ctx.lineTo(r * 0.25, 2);
    ctx.stroke();
    ctx.strokeStyle = OUT;
    // Horned helmet
    for (const s of [-1, 1]) {
      ctx.fillStyle = col('#fef3c7', 10, s * r * 0.8, -r * 0.9);
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(s * r * 0.45, -r * 0.75);
      ctx.quadraticCurveTo(s * r * 1.1, -r * 0.9, s * r * 1.05, -r * 1.45);
      ctx.quadraticCurveTo(s * r * 0.8, -r * 1.0, s * r * 0.3, -r * 0.95);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = col('#57534e', r, 0, -r * 0.6);
    ctx.beginPath();
    ctx.arc(0, -r * 0.15, r * 0.95, Math.PI * 1.1, Math.PI * 1.9);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Pauldrons
    for (const s of [-1, 1]) {
      ctx.fillStyle = col('#f59e0b', 11, s * (r - 2), 4);
      ctx.beginPath();
      ctx.arc(s * (r - 2), 6, 11, 0, TAU);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#e7e5e4';
      ctx.beginPath();
      ctx.moveTo(s * (r - 6), -1);
      ctx.lineTo(s * (r + 2), -9);
      ctx.lineTo(s * (r + 2), 1);
      ctx.closePath();
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.lineWidth = 3;
    }
    gloss(ctx, -r * 0.35, -r * 0.2, r * 0.2, r * 0.09, 0.35);
    drawEyes(ctx, -2, 9, 4, fc, { angry: true, pupil: '#991b1b' });
    // Tusks & jaw
    ctx.fillStyle = '#fef3c7';
    ctx.lineWidth = 1.5;
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(s * 7 + fc, 12);
      ctx.lineTo(s * 9 + fc, 4);
      ctx.lineTo(s * 4 + fc, 11);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  } else if (id === 'treant_oakheart') {
    ctx.fillStyle = col('#78350f', r, 0, 4);
    ctx.beginPath();
    ctx.roundRect(-r * 0.85, -r * 0.6, r * 1.7, r * 1.5, 12);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = 'rgba(41,19,3,0.65)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (const bx of [-r * 0.5, -r * 0.1, r * 0.4]) {
      ctx.moveTo(bx, -r * 0.4);
      ctx.quadraticCurveTo(bx + 4, 0, bx - 2, r * 0.8);
    }
    ctx.stroke();
    ctx.strokeStyle = OUT;
    ctx.lineWidth = 3;
    for (const [lx, ly, lr] of [[-18, -r + 4, 17], [18, -r + 4, 17], [0, -r - 8, 19], [-8, -r - 2, 12]]) {
      ctx.fillStyle = col('#22c55e', lr, lx, ly);
      ctx.beginPath();
      ctx.arc(lx, ly, lr, 0, TAU);
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = '#f9a8d4';
    for (const [fx, fy] of [[-14, -r - 6], [12, -r - 2], [2, -r - 18]]) {
      ctx.beginPath();
      ctx.arc(fx, fy, 2.5, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = '#1c1917';
    ctx.beginPath();
    ctx.ellipse(fc * 2, r * 0.35, 9, 6, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#fde047';
    drawEyes(ctx, -2, 9, 3.6, fc, { glow: '#fde047' });
  } else if (id === 'queen_prisma') {
    ctx.fillStyle = col('#38bdf8');
    ctx.beginPath();
    const pts: Array<[number, number]> = [];
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3 + tick * 0.03;
      pts.push([Math.cos(a) * r, Math.sin(a) * r]);
    }
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (const p of pts) ctx.lineTo(p[0], p[1]);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = i % 2 ? 'rgba(255,255,255,0.22)' : 'rgba(12,74,110,0.25)';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(pts[i][0], pts[i][1]);
      ctx.lineTo(pts[(i + 1) % 6][0], pts[(i + 1) % 6][1]);
      ctx.closePath();
      ctx.fill();
    }
    // Crown spikes
    ctx.fillStyle = flash ? '#fff' : '#e0f2fe';
    ctx.lineWidth = 2;
    for (const dx of [-12, 0, 12]) {
      ctx.beginPath();
      ctx.moveTo(dx - 5, -r * 0.75);
      ctx.lineTo(dx, -r * 1.3 - (dx === 0 ? 6 : 0));
      ctx.lineTo(dx + 5, -r * 0.75);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = col('#f472b6', r * 0.48);
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.48, 0, TAU);
    ctx.fill();
    ctx.stroke();
    drawEyes(ctx, -2, 6, 3.4, fc, { angry: true, pupil: '#831843' });
  } else if (id === 'sporelord_mycelius') {
    ctx.fillStyle = col('#e7e5e4', r, 0, 8);
    ctx.beginPath();
    ctx.roundRect(-r * 0.6, -4, r * 1.2, r, [6, 6, 12, 12]);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = col('#9333ea', r * 1.15, 0, -10);
    ctx.beginPath();
    ctx.ellipse(0, -8, r * 1.2, r * 0.78, 0, Math.PI, TAU);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    for (const sx of [-20, 0, 20]) {
      const sy = sx === 0 ? -r * 0.62 : -r * 0.4;
      ctx.fillStyle = `rgba(45,212,191,${0.3 + Math.sin(tick * 0.1 + sx) * 0.15})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 9, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#5eead4';
      ctx.beginPath();
      ctx.arc(sx, sy, 4.8, 0, TAU);
      ctx.fill();
    }
    gloss(ctx, -r * 0.5, -r * 0.6, r * 0.3, r * 0.1, 0.35);
    drawEyes(ctx, 6, 8, 3.6, fc, { angry: true });
    ctx.fillStyle = 'rgba(167,243,208,0.8)';
    for (let k = 0; k < 5; k++) {
      const a = tick * 0.03 + k * 1.25;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * (r + 10), Math.sin(a) * (r * 0.6) - 4, 2, 0, TAU);
      ctx.fill();
    }
  } else if (id === 'iron_colossus') {
    for (const s of [-1, 1]) {
      ctx.fillStyle = col('#64748b', 14, s * r, -r * 0.5);
      ctx.beginPath();
      ctx.roundRect(s > 0 ? r - 8 : -r - 8, -r * 0.85, 16, r * 0.9, 6);
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = col('#475569');
    ctx.beginPath();
    ctx.roundRect(-r, -r * 0.9, r * 2, r * 1.8, 12);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#cbd5e1';
    for (const [rx, ry] of [[-r + 7, -r * 0.9 + 7], [r - 7, -r * 0.9 + 7], [-r + 7, r * 0.9 - 7], [r - 7, r * 0.9 - 7]]) {
      ctx.beginPath();
      ctx.arc(rx, ry, 2.4, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.roundRect(-r * 0.6, -r * 0.6, r * 1.2, 11, 4);
    ctx.fill();
    ctx.fillStyle = '#22d3ee';
    ctx.fillRect(-r * 0.45 + fc * 3, -r * 0.6 + 3.5, 9, 4);
    ctx.fillRect(r * 0.45 - 9 + fc * 3, -r * 0.6 + 3.5, 9, 4);
    const pulse = 0.5 + Math.sin(tick * 0.12) * 0.3;
    ctx.fillStyle = `rgba(56,189,248,${pulse * 0.5})`;
    ctx.beginPath();
    ctx.arc(0, 8, 17, 0, TAU);
    ctx.fill();
    ctx.fillStyle = orb(ctx, '#38bdf8', 10, 0, 8);
    ctx.beginPath();
    ctx.arc(0, 8, 10, 0, TAU);
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.stroke();
    gloss(ctx, -r * 0.5, -r * 0.2, r * 0.25, r * 0.1, 0.3);
  } else if (id === 'dragon_ignis') {
    const wing = Math.sin(tick * 0.16) * 10;
    for (const s of [-1, 1]) {
      ctx.fillStyle = flash ? '#fff' : '#7f1d1d';
      ctx.beginPath();
      ctx.moveTo(s * 10, -4);
      ctx.lineTo(s * (r + 26), -22 + wing);
      ctx.lineTo(s * (r + 18), -4 + wing * 0.5);
      ctx.lineTo(s * (r + 22), 10 + wing * 0.3);
      ctx.lineTo(s * (r + 6), 8);
      ctx.lineTo(s * (r + 4), 18);
      ctx.lineTo(s * 10, 8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#fca5a5';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(s * 12, 0);
      ctx.lineTo(s * (r + 18), -4 + wing * 0.5);
      ctx.moveTo(s * 12, 2);
      ctx.lineTo(s * (r + 6), 8);
      ctx.stroke();
      ctx.strokeStyle = OUT;
      ctx.lineWidth = 3;
    }
    ctx.fillStyle = col('#dc2626', r * 0.9);
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.88, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = flash ? '#fff' : '#fcd34d';
    ctx.beginPath();
    ctx.ellipse(0, r * 0.35, r * 0.45, r * 0.4, 0, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(146,64,14,0.6)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    for (let k = 0; k < 3; k++) {
      ctx.moveTo(-r * 0.35, r * 0.15 + k * 6);
      ctx.lineTo(r * 0.35, r * 0.15 + k * 6);
    }
    ctx.stroke();
    ctx.strokeStyle = OUT;
    ctx.lineWidth = 2.4;
    for (const s of [-1, 1]) {
      ctx.fillStyle = col('#fef3c7', 8, s * 12, -r);
      ctx.beginPath();
      ctx.moveTo(s * 8, -r * 0.7);
      ctx.quadraticCurveTo(s * 16, -r - 4, s * 20, -r - 14);
      ctx.quadraticCurveTo(s * 14, -r * 0.9, s * 15, -r * 0.55);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    gloss(ctx, -r * 0.35, -r * 0.4, r * 0.25, r * 0.1, 0.4);
    ctx.fillStyle = '#fde047';
    drawEyes(ctx, -6, 9, 4, fc, { glow: '#fde047' });
    ctx.fillStyle = `rgba(251,146,60,${0.5 + Math.sin(tick * 0.3) * 0.3})`;
    ctx.beginPath();
    ctx.arc(fc * 5 - 3, 5, 2.4, 0, TAU);
    ctx.arc(fc * 5 + 3, 5, 2.4, 0, TAU);
    ctx.fill();
  } else if (id === 'pekka_dreadknight') {
    for (const s of [-1, 1]) {
      ctx.fillStyle = col('#e879f9', 12, s * 22, -r);
      ctx.beginPath();
      ctx.moveTo(s * 16, -r * 0.55);
      ctx.quadraticCurveTo(s * (r + 6), -r * 0.8, s * (r + 14), -r - 10);
      ctx.quadraticCurveTo(s * (r - 2), -r * 0.95, s * 8, -r * 0.82);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = col('#1e1b4b');
    ctx.beginPath();
    ctx.roundRect(-r * 0.9, -r * 0.88, r * 1.8, r * 1.76, [r * 0.7, r * 0.7, 10, 10]);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = flash ? '#fff' : '#312e81';
    ctx.beginPath();
    ctx.roundRect(-r * 0.6, r * 0.05, r * 1.2, r * 0.65, 5);
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.strokeStyle = '#a5b4fc';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-r * 0.5, r * 0.3);
    ctx.lineTo(r * 0.5, r * 0.3);
    ctx.moveTo(-r * 0.5, r * 0.5);
    ctx.lineTo(r * 0.5, r * 0.5);
    ctx.stroke();
    ctx.fillStyle = '#0b0a1f';
    ctx.beginPath();
    ctx.roundRect(-r * 0.6, -r * 0.4, r * 1.2, 12, 4);
    ctx.fill();
    ctx.fillStyle = '#f0abfc';
    drawEyes(ctx, -r * 0.4 + 6, 9, 3.6, fc, { glow: '#f0abfc' });
    gloss(ctx, -r * 0.45, -r * 0.6, r * 0.3, r * 0.12, 0.3);
  } else if (id === 'abyssal_overlord') {
    const phase = e.bossPhase ?? 1;
    const pCol = phase === 1 ? '#a855f7' : phase === 2 ? '#38bdf8' : '#f97316';
    const gCol = phase === 1 ? '#e879f9' : phase === 2 ? '#7dd3fc' : '#fde047';

    // Rotating arcane ring
    ctx.save();
    ctx.rotate(tick * (0.03 * phase));
    ctx.strokeStyle = pCol;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(0, 0, r + 18, 0, TAU);
    ctx.stroke();
    ctx.fillStyle = gCol;
    for (let k = 0; k < 4 + phase * 2; k++) {
      const a = (k / (4 + phase * 2)) * TAU;
      ctx.fillRect(Math.cos(a) * (r + 18) - 3, Math.sin(a) * (r + 18) - 3, 6, 6);
    }
    ctx.restore();

    // Celestial abyssal wings
    const flap = Math.sin(tick * 0.14) * 10;
    for (const s of [-1, 1]) {
      ctx.fillStyle = flash ? '#fff' : '#1e1b4b';
      ctx.beginPath();
      ctx.moveTo(s * 12, -8);
      ctx.lineTo(s * (r + 30), -26 + flap);
      ctx.lineTo(s * (r + 22), 2 + flap * 0.4);
      ctx.lineTo(s * (r + 12), 18);
      ctx.lineTo(s * 10, 10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = gCol;
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.strokeStyle = OUT;
      ctx.lineWidth = 3;
    }

    // Armored body
    ctx.fillStyle = col('#0f172a', r);
    ctx.beginPath();
    ctx.roundRect(-r * 0.85, -r * 0.85, r * 1.7, r * 1.7, 14);
    ctx.fill();
    ctx.stroke();

    // Phase core crystal
    ctx.fillStyle = gCol;
    ctx.beginPath();
    ctx.moveTo(0, -6);
    ctx.lineTo(9, 6);
    ctx.lineTo(0, 18);
    ctx.lineTo(-9, 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Crown horns
    for (const s of [-1, 1]) {
      ctx.fillStyle = gCol;
      ctx.beginPath();
      ctx.moveTo(s * 10, -r * 0.78);
      ctx.lineTo(s * 22, -r - 14);
      ctx.lineTo(s * 20, -r * 0.55);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    drawEyes(ctx, -14, 9, 4, fc, { glow: gCol });
  } else {
    // Archlich Malakor
    ctx.save();
    ctx.rotate(tick * 0.02);
    ctx.strokeStyle = 'rgba(74,222,128,0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, r + 14, 0, TAU);
    ctx.stroke();
    ctx.fillStyle = '#86efac';
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * TAU;
      ctx.fillRect(Math.cos(a) * (r + 14) - 2.5, Math.sin(a) * (r + 14) - 2.5, 5, 5);
    }
    ctx.restore();
    ctx.strokeStyle = OUT;
    ctx.lineWidth = 3;
    // Staff
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(fc * (r * 0.8), r * 0.9);
    ctx.lineTo(fc * (r * 0.95), -r - 10);
    ctx.stroke();
    ctx.strokeStyle = '#57534e';
    ctx.lineWidth = 2.2;
    ctx.stroke();
    ctx.fillStyle = `rgba(74,222,128,${0.4 + Math.sin(tick * 0.15) * 0.2})`;
    ctx.beginPath();
    ctx.arc(fc * (r * 0.95), -r - 13, 10, 0, TAU);
    ctx.fill();
    ctx.fillStyle = orb(ctx, '#4ade80', 5, fc * r * 0.95, -r - 13);
    ctx.strokeStyle = OUT;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(fc * (r * 0.95), -r - 13, 5, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.lineWidth = 3;
    // Robe
    ctx.fillStyle = col('#4c1d95', r, 0, 6);
    ctx.beginPath();
    ctx.moveTo(-6, -r * 0.6);
    ctx.lineTo(6, -r * 0.6);
    ctx.lineTo(r, r * 0.9);
    ctx.lineTo(r * 0.4, r * 0.75);
    ctx.lineTo(0, r * 0.95);
    ctx.lineTo(-r * 0.4, r * 0.75);
    ctx.lineTo(-r, r * 0.9);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.4);
    ctx.lineTo(0, r * 0.85);
    ctx.stroke();
    ctx.strokeStyle = OUT;
    ctx.lineWidth = 3;
    // Skull
    ctx.fillStyle = col('#f8fafc', 15, 0, -10);
    ctx.beginPath();
    ctx.arc(0, -10, 14, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = flash ? '#fff' : vgrad(ctx, '#fbbf24', -34, -20);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-11, -20);
    ctx.lineTo(-12, -31);
    ctx.lineTo(-5, -25);
    ctx.lineTo(0, -34);
    ctx.lineTo(5, -25);
    ctx.lineTo(12, -31);
    ctx.lineTo(11, -20);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#1c1917';
    ctx.beginPath();
    ctx.ellipse(-5 + fc, -11, 4, 4.6, 0, 0, TAU);
    ctx.ellipse(5 + fc, -11, 4, 4.6, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#4ade80';
    drawEyes(ctx, -11, 5, 2, fc, { glow: '#4ade80' });
    ctx.strokeStyle = '#44403c';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (let tx = -5; tx <= 5; tx += 2.5) {
      ctx.moveTo(tx + fc, -3);
      ctx.lineTo(tx + fc, 1);
    }
    ctx.stroke();
  }
}

// ===================================================================
// Pits, Lethal Spikes & Timed Traps (Flames, Spikes, Poison)
// ===================================================================
function drawStaticHazardBase(ctx: CanvasRenderingContext2D, hz: RoomHazard, floor: number): void {
  ctx.save();
  if (hz.kind === 'pit') {
    const pitImg = getRogueSprite('hazard_pit');
    if (pitImg) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(pitImg, hz.x - 2, hz.y - 2, hz.w + 4, hz.h + 4);
      ctx.restore();
      return;
    }
    const rimCol = floor === 1 ? '#57534e' : floor === 2 ? '#334155' : '#451a03';
    ctx.fillStyle = rimCol;
    ctx.strokeStyle = OUT;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(hz.x - 3, hz.y - 3, hz.w + 6, hz.h + 6, 7);
    ctx.fill();
    ctx.stroke();

    // Pixel-stepped abyssal drop
    const g = ctx.createLinearGradient(hz.x, hz.y, hz.x, hz.y + hz.h);
    g.addColorStop(0, '#1c1917');
    g.addColorStop(0.35, '#09090b');
    g.addColorStop(1, '#020205');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.roundRect(hz.x, hz.y, hz.w, hz.h, 5);
    ctx.fill();
    ctx.stroke();

    // Cracked pixel ledges along top lip
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    for (let px = hz.x + 4; px < hz.x + hz.w - 6; px += 8) {
      ctx.fillRect(px, hz.y + 2, 5, 3);
    }
    ctx.fillStyle = '#ef4444';
    ctx.font = '900 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('PIT', hz.x + hz.w * 0.5, hz.y + hz.h * 0.5 + 5);
  } else if (hz.kind === 'lethal_spikes') {
    const spikesImg = getRogueSprite('trap_spikes');
    if (spikesImg) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(spikesImg, hz.x, hz.y, hz.w, hz.h);
      ctx.restore();
      return;
    }
    ctx.fillStyle = '#27272a';
    ctx.strokeStyle = OUT;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(hz.x, hz.y, hz.w, hz.h, 6);
    ctx.fill();
    ctx.stroke();
    const cols = 4;
    const rows = 4;
    const cw = hz.w / cols;
    const ch = hz.h / rows;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const sx = hz.x + c * cw + cw * 0.5;
        const sy = hz.y + r * ch + ch * 0.78;
        ctx.fillStyle = '#94a3b8';
        ctx.beginPath();
        ctx.moveTo(sx - 6, sy);
        ctx.lineTo(sx, sy - 13);
        ctx.lineTo(sx + 6, sy);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#dc2626';
        ctx.beginPath();
        ctx.moveTo(sx - 2, sy - 8);
        ctx.lineTo(sx, sy - 13);
        ctx.lineTo(sx + 2, sy - 8);
        ctx.closePath();
        ctx.fill();
      }
    }
  } else {
    // Timed trap base plate
    ctx.fillStyle = hz.kind === 'trap_flame' ? '#451a03' : hz.kind === 'trap_poison' ? '#14532d' : '#334155';
    ctx.strokeStyle = OUT;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(hz.x, hz.y, hz.w, hz.h, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#09090b';
    for (let gx = hz.x + 8; gx < hz.x + hz.w - 6; gx += 10) {
      for (let gy = hz.y + 8; gy < hz.y + hz.h - 6; gy += 10) {
        ctx.fillRect(gx, gy, 5, 5);
      }
    }
  }
  ctx.restore();
}

function drawAnimatedTraps(ctx: CanvasRenderingContext2D, hazards: RoomHazard[], tick: number): void {
  for (const hz of hazards) {
    if (hz.kind === 'pit' || hz.kind === 'lethal_spikes') continue;
    const state = getTrapState(hz.phaseOffset, tick);
    if (state === 'idle') continue;

    const cx = hz.x + hz.w * 0.5;
    const cy = hz.y + hz.h * 0.5;
    ctx.save();
    if (hz.kind === 'trap_flame') {
      if (state === 'warn') {
        ctx.fillStyle = `rgba(249,115,22,${0.35 + Math.sin(tick * 0.4) * 0.2})`;
        ctx.fillRect(hz.x + 3, hz.y + 3, hz.w - 6, hz.h - 6);
      } else {
        const flameImg = getRogueSprite('trap_flames');
        if (flameImg) {
          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(flameImg, hz.x - 2, hz.y - 6, hz.w + 4, hz.h + 8);
        } else {
          for (const [ox, oy] of [[-16, -12], [16, -12], [0, 0], [-16, 14], [16, 14], [0, -14], [0, 14]]) {
            drawFlame(ctx, cx + ox, cy + oy, 1.35, tick + ox);
          }
        }
      }
    } else if (hz.kind === 'trap_spikes') {
      if (state === 'warn') {
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 2.5;
        ctx.strokeRect(hz.x + 2, hz.y + 2, hz.w - 4, hz.h - 4);
      } else {
        const spikesImg = getRogueSprite('trap_spikes');
        if (spikesImg) {
          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(spikesImg, hz.x, hz.y, hz.w, hz.h);
        } else {
          ctx.strokeStyle = OUT;
          ctx.lineWidth = 1.8;
          for (const ox of [-18, 0, 18]) {
            for (const oy of [-14, 2, 16]) {
              ctx.fillStyle = '#e2e8f0';
              ctx.beginPath();
              ctx.moveTo(cx + ox - 5.5, cy + oy + 5);
              ctx.lineTo(cx + ox, cy + oy - 13);
              ctx.lineTo(cx + ox + 5.5, cy + oy + 5);
              ctx.closePath();
              ctx.fill();
              ctx.stroke();
            }
          }
        }
      }
    } else if (hz.kind === 'trap_poison') {
      if (state === 'warn') {
        ctx.fillStyle = `rgba(74,222,128,${0.3 + Math.sin(tick * 0.35) * 0.2})`;
        ctx.beginPath();
        ctx.arc(cx, cy, hz.w * 0.46, 0, TAU);
        ctx.fill();
      } else {
        const poisonImg = getRogueSprite('trap_poison');
        if (poisonImg) {
          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(poisonImg, hz.x - 2, hz.y - 4, hz.w + 4, hz.h + 6);
        } else {
          ctx.fillStyle = 'rgba(34,197,94,0.48)';
          ctx.beginPath();
          ctx.arc(cx, cy, hz.w * 0.62, 0, TAU);
          ctx.fill();
          ctx.fillStyle = '#86efac';
          for (let b = 0; b < 6; b++) {
            const bx = cx + Math.sin(tick * 0.12 + b * 1.4) * 18;
            const by = cy - ((tick * 0.8 + b * 9) % 28) + 12;
            ctx.beginPath();
            ctx.arc(bx, by, 4, 0, TAU);
            ctx.fill();
          }
        }
      }
    }
    ctx.restore();
  }
}

// ===================================================================
// Rare Random Event Rooms (Fountain, Kitten Sage, Thief, Mini-Boss)
// ===================================================================
function drawRoomEvent(ctx: CanvasRenderingContext2D, ev: RoomEventState, tick: number): void {
  const cx = ROOM_W * 0.5;
  const cy = ROOM_H * 0.48;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = OUT;
  ctx.lineJoin = 'round';

  if (ev.kind === 'sacred_fountain') {
    const burst = ev.triggered && ev.animTicks > 0 ? 1.5 : 1;
    // Sacred glow
    ctx.fillStyle = `rgba(56,189,248,${0.18 + Math.sin(tick * 0.08) * 0.08})`;
    ctx.beginPath();
    ctx.ellipse(0, 8, 72 * burst, 42 * burst, 0, 0, TAU);
    ctx.fill();
    const fImg = getRogueSprite('event_fountain');
    if (fImg) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(fImg, -52, -52, 104, 104);
    } else {
      // Stone basin
      ctx.fillStyle = vgrad(ctx, '#cbd5e1', -26, 26);
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(0, 10, 52, 28, 0, 0, TAU);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = orb(ctx, '#0284c7', 42, 0, 6);
      ctx.beginPath();
      ctx.ellipse(0, 6, 43, 21, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = hgrad(ctx, '#94a3b8', -10, 10);
      ctx.strokeStyle = OUT;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.roundRect(-10, -24, 20, 30, 4);
      ctx.fill();
      ctx.stroke();
    }
    // Animated water spray arcs
    for (let s = -2; s <= 2; s++) {
      const dropT = ((tick * 0.9 + (s + 2) * 8) % 24) / 24;
      const dx = s * 14 * dropT;
      const dy = -26 - Math.sin(dropT * Math.PI) * (20 * burst) + dropT * 26;
      ctx.fillStyle = '#bae6fd';
      ctx.beginPath();
      ctx.arc(dx, dy, 3.2, 0, TAU);
      ctx.fill();
    }
    ctx.font = '900 15px sans-serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = OUT;
    const lbl = ev.triggered ? '✨ FULL HP RESTORED!' : '⛲ SACRED FOUNTAIN';
    ctx.strokeText(lbl, 0, -54);
    ctx.fillStyle = '#7dd3fc';
    ctx.fillText(lbl, 0, -54);
  } else if (ev.kind === 'kitten_sage') {
    const kImg = getRogueSprite('event_kitten_sage');
    if (kImg) {
      ctx.save();
      ctx.translate(0, Math.sin(tick * 0.08) * 1.5);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(kImg, -46, -48, 92, 92);
      ctx.restore();
      for (let i = 0; i < 4; i++) {
        const a = tick * 0.05 + (i * TAU) / 4;
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.arc(Math.cos(a) * 34, Math.sin(a) * 14 - 4, 3, 0, TAU);
        ctx.fill();
      }
      ctx.font = '900 15px sans-serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = OUT;
      const lbl = ev.triggered ? '★ LEGENDARY GIFT GRANTED!' : '🐱 KITTEN SAGE';
      ctx.strokeText(lbl, 0, -54);
      ctx.fillStyle = '#fde047';
      ctx.fillText(lbl, 0, -54);
      ctx.restore();
      return;
    }
    // Velvet cushion
    ctx.fillStyle = '#991b1b';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(0, 16, 36, 14, 0, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.strokeStyle = OUT;

    // Wagging tail
    const tailWag = Math.sin(tick * 0.14) * 8;
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(12, 10);
    ctx.quadraticCurveTo(28, 4 + tailWag, 30, -8 + tailWag * 0.5);
    ctx.stroke();
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 3.6;
    ctx.stroke();
    ctx.lineCap = 'butt';
    ctx.strokeStyle = OUT;

    const bob = Math.sin(tick * 0.08) * 1.8;
    ctx.translate(0, bob);
    // Body
    ctx.fillStyle = orb(ctx, '#fbbf24', 18, 0, 4);
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(0, 4, 16, 14, 0, 0, TAU);
    ctx.fill();
    ctx.stroke();
    // Ears (twitching)
    const twitch = tick % 120 < 10 ? 2 : 0;
    for (const s of [-1, 1]) {
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.moveTo(s * 5, -20);
      ctx.lineTo(s * 14, -32 + (s === 1 ? twitch : 0));
      ctx.lineTo(s * 15, -14);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    // Head
    ctx.fillStyle = orb(ctx, '#fde68a', 15, 0, -14);
    ctx.beginPath();
    ctx.arc(0, -14, 14, 0, TAU);
    ctx.fill();
    ctx.stroke();
    // Tiny sage wizard hat
    ctx.fillStyle = '#6d28d9';
    ctx.beginPath();
    ctx.ellipse(0, -25, 16, 4, 0, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-8, -25);
    ctx.lineTo(2, -43);
    ctx.lineTo(8, -25);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Eyes & whiskers
    ctx.fillStyle = '#16a34a';
    ctx.beginPath();
    ctx.arc(-5, -14, 2.4, 0, TAU);
    ctx.arc(5, -14, 2.4, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#f472b6';
    ctx.beginPath();
    ctx.arc(0, -10.5, 1.8, 0, TAU);
    ctx.fill();
    // Orbiting golden runes
    for (let i = 0; i < 4; i++) {
      const a = tick * 0.05 + (i * TAU) / 4;
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 34, Math.sin(a) * 14 - 4, 3, 0, TAU);
      ctx.fill();
    }
    ctx.font = '900 15px sans-serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = OUT;
    const lbl = ev.triggered ? '★ LEGENDARY GIFT GRANTED!' : '🐱 KITTEN SAGE';
    ctx.strokeText(lbl, 0, -54);
    ctx.fillStyle = '#fde047';
    ctx.fillText(lbl, 0, -54);
  } else if (ev.kind === 'thief') {
    const bob = Math.sin(tick * 0.08) * 1.5;
    ctx.save();
    ctx.translate(0, bob);
    const thiefImg = getRogueSprite('event_thief');
    if (thiefImg) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(thiefImg, -38, -44, 76, 76);
    } else {
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.roundRect(-12, -6, 24, 22, 6);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
    ctx.font = '900 15px sans-serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = OUT;
    const lbl = ev.triggered ? '★ LEGENDARY RING GRANTED!' : '💍 DUNGEON DEALER';
    ctx.strokeText(lbl, 0, -50);
    ctx.fillStyle = '#fde047';
    ctx.fillText(lbl, 0, -50);
  } else {
    // Mini-boss arena sigil
    ctx.strokeStyle = `rgba(239,68,68,${0.32 + Math.sin(tick * 0.08) * 0.14})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, 0, 96, 52, 0, 0, TAU);
    ctx.stroke();
  }

  ctx.restore();
}
