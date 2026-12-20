export type EquipSlot = 'weapon' | 'armor' | 'hat' | 'ring';
export type ItemRarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';
export type WeaponArchetype = 'sword' | 'axe' | 'spear' | 'wand' | 'dagger';
export type HatVisual = 'straw' | 'viking' | 'wizard' | 'crown' | 'knight' | 'mushroom' | 'hood';
export type ArmorVisual = 'tunic' | 'chain' | 'gold_plate' | 'crystal' | 'dragon';

export type EffectKind =
  | 'burn'
  | 'frost'
  | 'poison'
  | 'lightning'
  | 'lifesteal'
  | 'crit'
  | 'thorns'
  | 'regen'
  | 'swift'
  | 'fury'
  | 'cleave';

export interface ItemEffect {
  kind: EffectKind;
  value: number;
  label: string;
}

export interface RogueItem {
  id: string;
  name: string;
  slot: EquipSlot;
  rarity: ItemRarity;
  floor: number;
  color: string;
  accent: string;
  weaponType?: WeaponArchetype;
  hatVisual?: HatVisual;
  armorVisual?: ArmorVisual;
  atk: number;
  def: number;
  maxHp: number;
  critPct: number;
  atkSpeedPct: number;
  moveSpeedPct: number;
  effects: ItemEffect[];
}

export type HairStyle = 'spiky' | 'long' | 'braids' | 'ponytail' | 'royal' | 'monk';
export type StarterClass = 'swordsman' | 'lancer' | 'battlemage' | 'berserker';

export interface CharacterAppearance {
  name: string;
  skinColor: string;
  hairStyle: HairStyle;
  hairColor: string;
  eyeColor: string;
  tunicColor: string;
  starterClass: StarterClass;
}

export type EnemyKind =
  | 'slime'
  | 'goblin'
  | 'skeleton_archer'
  | 'spore_bat'
  | 'crystal_golem'
  | 'fungal_shaman'
  | 'inferno_imp'
  | 'obsidian_knight';

export type BossId =
  | 'king_slimebeard'
  | 'warchief_grog'
  | 'treant_oakheart'
  | 'queen_prisma'
  | 'sporelord_mycelius'
  | 'iron_colossus'
  | 'dragon_ignis'
  | 'pekka_dreadknight'
  | 'archlich_malakor'
  | 'abyssal_overlord';

export interface BossDef {
  id: BossId;
  name: string;
  subtitle: string;
  floor: 1 | 2 | 3;
  maxHp: number;
  atk: number;
  speed: number;
  radius: number;
  primaryColor: string;
  accentColor: string;
}

export interface EnemyEntity {
  id: number;
  kind: EnemyKind;
  isBoss: boolean;
  isFinalBoss?: boolean;
  bossPhase?: 1 | 2 | 3;
  bossId?: BossId;
  name: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  knockVx: number;
  knockVy: number;
  radius: number;
  hp: number;
  maxHp: number;
  atk: number;
  speed: number;
  facing: number;
  animPhase: number;
  hitFlash: number;
  aiTimer: number;
  attackCooldown: number;
  specialState: 'idle' | 'windup' | 'dash' | 'spin';
  specialTimer: number;
  dashVx: number;
  dashVy: number;
  burnTicks: number;
  burnDmg: number;
  poisonTicks: number;
  poisonDmg: number;
  frostTicks: number;
  stunTicks?: number;
}

export interface RoomObstacle {
  x: number;
  y: number;
  w: number;
  h: number;
  kind: 'pillar' | 'crate' | 'crystal' | 'rock' | 'brazier';
}

export type HazardKind = 'pit' | 'lethal_spikes' | 'trap_flame' | 'trap_spikes' | 'trap_poison';

export interface RoomHazard {
  x: number;
  y: number;
  w: number;
  h: number;
  kind: HazardKind;
  phaseOffset: number;
}

export function getTrapState(phaseOffset: number, tick: number): 'idle' | 'warn' | 'active' {
  const phase = (tick + phaseOffset) % 140;
  if (phase >= 95) return 'active';
  if (phase >= 65) return 'warn';
  return 'idle';
}

export interface ChestEntity {
  id: string;
  x: number;
  y: number;
  opened: boolean;
  openAnim: number;
  tier: 'wood' | 'gold' | 'boss';
}

export interface GroundDrop {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  bobPhase: number;
  kind: 'item' | 'heart' | 'gold';
  item?: RogueItem;
  healAmount?: number;
  goldAmount?: number;
  isRareEnemyDrop?: boolean;
}

export interface FloorShopState {
  x: number;
  y: number;
  item: RogueItem;
  itemPrice: number;
  itemPurchased: boolean;
  healAmount: number;
  healPrice: number;
  healPurchased: boolean;
}

export type EventKind = 'sacred_fountain' | 'kitten_sage' | 'thief' | 'mini_boss';

export interface RoomEventState {
  kind: EventKind;
  triggered: boolean;
  animTicks: number;
  outcomeText?: string;
}

export type RoomKind = 'start' | 'combat' | 'treasure' | 'shop' | 'event' | 'boss';

export interface DungeonRoom {
  gx: number;
  gy: number;
  roomNumber: number;
  kind: RoomKind;
  visited: boolean;
  cleared: boolean;
  doors: { n: boolean; s: boolean; e: boolean; w: boolean };
  obstacles: RoomObstacle[];
  hazards: RoomHazard[];
  enemies: EnemyEntity[];
  chests: ChestEntity[];
  drops: GroundDrop[];
  shop?: FloorShopState;
  event?: RoomEventState;
  decorSeeds: Array<{ x: number; y: number; v: number }>;
  portalActive: boolean;
}

export const ROOM_W = 880;
export const ROOM_H = 540;
export const WALL_T = 48;
export const DOOR_HALF = 46;
export const SHOP_STALL_X = WALL_T + 118;
export const SHOP_STALL_Y = WALL_T + 86;

export const SKIN_TONES = ['#ffdfc4', '#f0c8a0', '#deb083', '#c68c59', '#8d5832', '#5c3820'];
export const HAIR_COLORS = ['#3b2314', '#d97706', '#facc15', '#b91c1c', '#1e293b', '#e2e8f0', '#7c3aed', '#059669'];
export const EYE_COLORS = ['#2563eb', '#16a34a', '#92400e', '#7c3aed', '#dc2626', '#0f172a'];
export const TUNIC_COLORS = ['#2563eb', '#16a34a', '#dc2626', '#9333ea', '#ea580c', '#0d9488', '#ca8a04', '#334155'];

export const HERO_NAMES = [
  'Rowan', 'briar', 'pip', 'Alder', 'Lyra', 'Finn', 'Ember', 'kael', 'Sylvi', 'Torin', 'Mira', 'Bram'
].map((n) => n.charAt(0).toUpperCase() + n.slice(1));

export const RARITY_INFO: Record<
  ItemRarity,
  { label: string; color: string; bg: string; mult: number; effectCount: [number, number] }
> = {
  common: { label: 'Common', color: '#cbd5e1', bg: '#334155', mult: 1.0, effectCount: [0, 1] },
  uncommon: { label: 'Uncommon', color: '#4ade80', bg: '#14532d', mult: 1.28, effectCount: [1, 1] },
  rare: { label: 'Rare', color: '#38bdf8', bg: '#0c4a6e', mult: 1.6, effectCount: [1, 2] },
  epic: { label: 'Epic', color: '#c084fc', bg: '#4c1d95', mult: 2.0, effectCount: [2, 2] },
  legendary: { label: 'Legendary', color: '#fbbf24', bg: '#78350f', mult: 2.55, effectCount: [2, 3] }
};

export const FLOOR_THEMES: Record<
  number,
  { name: string; subtitle: string; floorBase: string; floorAlt: string; wallTop: string; wallSide: string; accent: string }
> = {
  1: {
    name: 'Sunlit Mossy Keep',
    subtitle: 'Floor 1 • Overgrown Courtyard Ruins',
    floorBase: '#6b705c',
    floorAlt: '#5c624f',
    wallTop: '#524639',
    wallSide: '#3a3026',
    accent: '#84cc16'
  },
  2: {
    name: 'Crystal Fungal Cavern',
    subtitle: 'Floor 2 • Bioluminescent Geode Depths',
    floorBase: '#313852',
    floorAlt: '#282e45',
    wallTop: '#1e2238',
    wallSide: '#141729',
    accent: '#38bdf8'
  },
  3: {
    name: 'Obsidian Inferno Bastion',
    subtitle: 'Floor 3 • Molten Clash Citadel',
    floorBase: '#362729',
    floorAlt: '#2b1e20',
    wallTop: '#211417',
    wallSide: '#140b0d',
    accent: '#f97316'
  }
};

export const ALL_BOSSES: BossDef[] = [
  // Floor 1 (3 random bosses)
  {
    id: 'king_slimebeard',
    name: 'King Slimebeard',
    subtitle: 'Royal Sovereign of Ooze',
    floor: 1,
    maxHp: 640,
    atk: 14,
    speed: 1.55,
    radius: 36,
    primaryColor: '#22c55e',
    accentColor: '#facc15'
  },
  {
    id: 'warchief_grog',
    name: 'Goblin Warchief Grog',
    subtitle: 'Gold-Plated Raid Boss',
    floor: 1,
    maxHp: 680,
    atk: 16,
    speed: 2.0,
    radius: 31,
    primaryColor: '#65a30d',
    accentColor: '#f59e0b'
  },
  {
    id: 'treant_oakheart',
    name: 'Ancient Oakheart',
    subtitle: 'Elder Guardian of the Valley',
    floor: 1,
    maxHp: 740,
    atk: 15,
    speed: 1.25,
    radius: 38,
    primaryColor: '#78350f',
    accentColor: '#4ade80'
  },
  // Floor 2 (3 random bosses)
  {
    id: 'queen_prisma',
    name: 'Crystal Queen Prisma',
    subtitle: 'Empress of the Geode Spire',
    floor: 2,
    maxHp: 1120,
    atk: 21,
    speed: 1.9,
    radius: 33,
    primaryColor: '#38bdf8',
    accentColor: '#f472b6'
  },
  {
    id: 'sporelord_mycelius',
    name: 'Sporelord Mycelius',
    subtitle: 'Fungal Titan of the Deep',
    floor: 2,
    maxHp: 1220,
    atk: 20,
    speed: 1.45,
    radius: 37,
    primaryColor: '#a855f7',
    accentColor: '#2dd4bf'
  },
  {
    id: 'iron_colossus',
    name: 'Rune Golem Colossus',
    subtitle: 'Living Stone Juggernaut',
    floor: 2,
    maxHp: 1320,
    atk: 24,
    speed: 1.35,
    radius: 40,
    primaryColor: '#64748b',
    accentColor: '#38bdf8'
  },
  // Floor 3 (3 random bosses)
  {
    id: 'dragon_ignis',
    name: 'Inferno Dragon Ignis',
    subtitle: 'Scourge of the Molten Vault',
    floor: 3,
    maxHp: 1840,
    atk: 29,
    speed: 2.05,
    radius: 40,
    primaryColor: '#dc2626',
    accentColor: '#fbbf24'
  },
  {
    id: 'pekka_dreadknight',
    name: 'Dreadknight P.E.K.K.A.',
    subtitle: 'Amethyst Overdrive Titan',
    floor: 3,
    maxHp: 1960,
    atk: 32,
    speed: 1.85,
    radius: 36,
    primaryColor: '#312e81',
    accentColor: '#e879f9'
  },
  {
    id: 'archlich_malakor',
    name: 'Archlich Malakor',
    subtitle: 'Undying Sorcerer-King',
    floor: 3,
    maxHp: 1760,
    atk: 30,
    speed: 1.95,
    radius: 33,
    primaryColor: '#581c87',
    accentColor: '#4ade80'
  },
  {
    id: 'abyssal_overlord',
    name: 'Aurelion, Abyssal Overlord',
    subtitle: 'Surprise Final Boss • 3-Phase Bullet Hell',
    floor: 3,
    maxHp: 3400,
    atk: 34,
    speed: 2.25,
    radius: 42,
    primaryColor: '#7c3aed',
    accentColor: '#fbbf24'
  }
];

let nextUid = 1;
export function makeUid(prefix = 'id'): string {
  nextUid++;
  return `${prefix}_${nextUid}_${Math.floor(Math.random() * 9999)}`;
}

const PREFIXES_BY_RARITY: Record<ItemRarity, string[]> = {
  common: ['Sturdy', 'Rustic', 'Traveler', 'Ironwood', 'Copper'],
  uncommon: ['Verdant', 'Polished', 'Clan', 'Mossforged', 'gleaming'],
  rare: ['Starlit', 'Cobalt', 'Runed', 'Crystal', 'Vanguard'],
  epic: ['Prismatic', 'Shadowforged', 'Arcane', 'Dragonbone', 'Storm'],
  legendary: ['Celestial', 'Iridium', 'Sunforged', 'Mythic', 'Godslayer']
};

const WEAPON_BASES: Array<{ type: WeaponArchetype; names: string[]; color: string; accent: string }> = [
  { type: 'sword', names: ['Broadblade', 'Claymore', 'Katana', 'Valor Sword'], color: '#cbd5e1', accent: '#f59e0b' },
  { type: 'axe', names: ['Battleaxe', 'Cleaver', 'War Hatchet', 'Titan Axe'], color: '#94a3b8', accent: '#ef4444' },
  { type: 'spear', names: ['Halberd', 'Sun Pike', 'Glaive', 'Lancer Spear'], color: '#e2e8f0', accent: '#38bdf8' },
  { type: 'wand', names: ['Scepter', 'Ember Staff', 'Starlight Wand', 'Rune Rod'], color: '#a855f7', accent: '#fde047' },
  { type: 'dagger', names: ['Twinblade', 'Dirk', 'Fang Dagger', 'Shadow Kris'], color: '#6ee7b7', accent: '#10b981' }
];

const ARMOR_BASES: Array<{ visual: ArmorVisual; names: string[]; color: string; accent: string }> = [
  { visual: 'tunic', names: ['Ranger Coat', 'Valley Vest', 'Leather Brigandine'], color: '#92400e', accent: '#fbbf24' },
  { visual: 'chain', names: ['Hauberk', 'Mithril Mail', 'Warden Chain'], color: '#94a3b8', accent: '#e2e8f0' },
  { visual: 'gold_plate', names: ['Clan Cuirass', 'Paladin Plate', 'Aegis Breastplate'], color: '#eab308', accent: '#fef08a' },
  { visual: 'crystal', names: ['Prism Mail', 'Iridium Carapace', 'Starlight Armor'], color: '#0ea5e9', accent: '#bae6fd' },
  { visual: 'dragon', names: ['Drakescale', 'Inferno Plate', 'Obsidian Mantle'], color: '#b91c1c', accent: '#fb923c' }
];

const HAT_BASES: Array<{ visual: HatVisual; names: string[]; color: string; accent: string }> = [
  { visual: 'straw', names: ['Sunbrim Hat', 'Forager Hat', 'Valley Strawhat'], color: '#eab308', accent: '#dc2626' },
  { visual: 'viking', names: ['Barbarian Helm', 'Horned Casque', 'Raider Warhelm'], color: '#64748b', accent: '#fef3c7' },
  { visual: 'wizard', names: ['Starspire Hat', 'Arcane Point', 'Witchy Brim'], color: '#6d28d9', accent: '#fde047' },
  { visual: 'crown', names: ['King Crown', 'Golden Circlet', 'Sovereign Diadem'], color: '#f59e0b', accent: '#ef4444' },
  { visual: 'knight', names: ['Crusader Greathelm', 'Iron Visor', 'Sentinel Helm'], color: '#94a3b8', accent: '#38bdf8' },
  { visual: 'mushroom', names: ['Sporecap Hood', 'Toadstool Beret', 'Mycelium Cap'], color: '#ef4444', accent: '#ffffff' },
  { visual: 'hood', names: ['Shadow Cowl', 'Rogue Hood', 'Emerald Cloakhood'], color: '#065f46', accent: '#34d399' }
];

const RING_BASES: Array<{ names: string[]; color: string; accent: string }> = [
  { names: ['Ruby Signet', 'Ember Band', 'Crimson Loop'], color: '#ef4444', accent: '#fde047' },
  { names: ['Iridium Band', 'Void Ring', 'Amethyst Seal'], color: '#9333ea', accent: '#e9d5ff' },
  { names: ['Emerald Ring', 'Yoba Loop', 'Forest Band'], color: '#10b981', accent: '#a7f3d0' },
  { names: ['Sapphire Coil', 'Glacier Ring', 'Frost Loop'], color: '#0ea5e9', accent: '#e0f2fe' },
  { names: ['Sunstone Ring', 'Topaz Signet', 'Golden Halo'], color: '#f59e0b', accent: '#fef08a' }
];

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function rollRarity(floor: number, source: 'chest' | 'boss' | 'rare_drop'): ItemRarity {
  const r = Math.random();
  const bonus = (floor - 1) * 0.08;
  if (source === 'boss') {
    if (r < 0.22 + bonus) return 'legendary';
    if (r < 0.62 + bonus * 0.5) return 'epic';
    return 'rare';
  }
  if (source === 'rare_drop') {
    if (r < 0.14 + bonus) return 'legendary';
    if (r < 0.44 + bonus) return 'epic';
    if (r < 0.82) return 'rare';
    return 'uncommon';
  }
  // Standard chest
  if (r < 0.06 + bonus * 0.6) return 'legendary';
  if (r < 0.2 + bonus) return 'epic';
  if (r < 0.46 + bonus) return 'rare';
  if (r < 0.76) return 'uncommon';
  return 'common';
}

function rollEffect(slot: EquipSlot, mult: number, weaponType?: WeaponArchetype): ItemEffect {
  const weaponPool: EffectKind[] = ['burn', 'frost', 'poison', 'lightning', 'crit', 'fury', 'cleave'];
  const armorPool: EffectKind[] = ['thorns', 'regen', 'swift', 'frost'];
  const hatPool: EffectKind[] = ['crit', 'fury', 'regen', 'lightning', 'swift'];
  const ringPool: EffectKind[] = ['burn', 'frost', 'poison', 'lightning', 'crit', 'regen', 'swift', 'fury'];

  const pool = slot === 'weapon' ? weaponPool : slot === 'armor' ? armorPool : slot === 'hat' ? hatPool : ringPool;
  // Ranged weapons (wand) never roll lifesteal; melee weapons & gear only rarely (4% / 3%)
  const allowLifesteal = slot === 'weapon' ? weaponType !== 'wand' : slot === 'ring' || slot === 'armor';
  const lifestealChance = slot === 'weapon' ? 0.04 : 0.03;
  const kind: EffectKind = allowLifesteal && Math.random() < lifestealChance ? 'lifesteal' : pick(pool);

  switch (kind) {
    case 'burn': {
      const v = Math.max(3, Math.round(4 * mult));
      return { kind, value: v, label: `Ignites foes (${v} burn/s)` };
    }
    case 'frost': {
      const v = Math.min(55, Math.round(28 + 8 * mult));
      return { kind, value: v, label: `Chills foes (-${v}% speed)` };
    }
    case 'poison': {
      const v = Math.max(3, Math.round(3.5 * mult));
      return { kind, value: v, label: `Venomous (${v} poison/s)` };
    }
    case 'lightning': {
      const v = Math.max(6, Math.round(8 * mult));
      return { kind, value: v, label: `Chain Lightning (${v} arc dmg)` };
    }
    case 'lifesteal': {
      const v = Math.max(1, Math.round(2 * mult));
      return { kind, value: v, label: `+${v}% Lifesteal on hit` };
    }
    case 'crit': {
      const v = Math.max(6, Math.round(7 * mult));
      return { kind, value: v, label: `+${v}% Critical Chance` };
    }
    case 'thorns': {
      const v = Math.max(5, Math.round(7 * mult));
      return { kind, value: v, label: `Thorns (reflects ${v} dmg)` };
    }
    case 'regen': {
      const v = Math.max(1, Math.round(1.4 * mult));
      return { kind, value: v, label: `Regenerates +${v} HP/sec` };
    }
    case 'swift': {
      const v = Math.max(6, Math.round(7 * mult));
      return { kind, value: v, label: `+${v}% Move Speed` };
    }
    case 'fury': {
      const v = Math.max(8, Math.round(9 * mult));
      return { kind, value: v, label: `+${v}% Attack Speed` };
    }
    case 'cleave': {
      const v = Math.max(20, Math.round(22 * mult));
      return { kind, value: v, label: `+${v}% Wider Attack / Bonus Bolt` };
    }
  }
}

export function generateRandomItem(
  floor: number,
  rarity: ItemRarity,
  forcedSlot?: EquipSlot
): RogueItem {
  const slot: EquipSlot = forcedSlot ?? pick(['weapon', 'armor', 'hat', 'ring']);
  const rInfo = RARITY_INFO[rarity];
  const scale = rInfo.mult * (1 + (floor - 1) * 0.35);
  const prefixRaw = pick(PREFIXES_BY_RARITY[rarity]);
  const prefix = prefixRaw.charAt(0).toUpperCase() + prefixRaw.slice(1);

  let atk = 0;
  let def = 0;
  let maxHp = 0;
  let critPct = 0;
  let atkSpeedPct = 0;
  let moveSpeedPct = 0;
  let name = '';
  let color = '#cbd5e1';
  let accent = '#fbbf24';
  let weaponType: WeaponArchetype | undefined;
  let hatVisual: HatVisual | undefined;
  let armorVisual: ArmorVisual | undefined;

  if (slot === 'weapon') {
    const base = pick(WEAPON_BASES);
    weaponType = base.type;
    name = `${prefix} ${pick(base.names)}`;
    color = rarity === 'legendary' ? '#fbbf24' : rarity === 'epic' ? '#c084fc' : base.color;
    accent = base.accent;
    const typeMult =
      base.type === 'axe' ? 1.25 : base.type === 'dagger' ? 0.78 : base.type === 'wand' ? 0.68 : 1.0;
    atk = Math.max(8, Math.round((13 + Math.random() * 5) * scale * typeMult));
    if (base.type === 'dagger') atkSpeedPct += 22;
    if (base.type === 'axe') atkSpeedPct -= 28;
    if (base.type === 'spear') critPct += 8;
  } else if (slot === 'armor') {
    const base = pick(ARMOR_BASES);
    armorVisual = base.visual;
    name = `${prefix} ${pick(base.names)}`;
    color = base.color;
    accent = base.accent;
    def = Math.max(2, Math.round((3.5 + Math.random() * 2.5) * scale));
    maxHp = Math.round((18 + Math.random() * 12) * scale);
  } else if (slot === 'hat') {
    const base = pick(HAT_BASES);
    hatVisual = base.visual;
    name = `${prefix} ${pick(base.names)}`;
    color = base.color;
    accent = base.accent;
    def = Math.max(1, Math.round((2 + Math.random() * 1.5) * scale));
    maxHp = Math.round((10 + Math.random() * 10) * scale);
    critPct = Math.round(3 * scale);
  } else {
    const base = pick(RING_BASES);
    name = `${prefix} ${pick(base.names)}`;
    color = base.color;
    accent = base.accent;
    atk = Math.round((3 + Math.random() * 3) * scale);
    maxHp = Math.round((8 + Math.random() * 8) * scale);
    moveSpeedPct = Math.round(4 * rInfo.mult);
  }

  const [minE, maxE] = rInfo.effectCount;
  const numEffects = minE + Math.floor(Math.random() * (maxE - minE + 1));
  const effects: ItemEffect[] = [];
  const used = new Set<EffectKind>();
  for (let i = 0; i < numEffects; i++) {
    for (let tries = 0; tries < 8; tries++) {
      const ef = rollEffect(slot, scale, weaponType);
      if (!used.has(ef.kind)) {
        used.add(ef.kind);
        effects.push(ef);
        break;
      }
    }
  }

  for (const ef of effects) {
    if (ef.kind === 'crit') critPct += ef.value;
    if (ef.kind === 'swift') moveSpeedPct += ef.value;
    if (ef.kind === 'fury') atkSpeedPct += ef.value;
  }

  return {
    id: makeUid('item'),
    name,
    slot,
    rarity,
    floor,
    color,
    accent,
    weaponType,
    hatVisual,
    armorVisual,
    atk,
    def,
    maxHp,
    critPct,
    atkSpeedPct,
    moveSpeedPct,
    effects
  };
}

export function createStarterWeapon(cls: StarterClass): RogueItem {
  if (cls === 'berserker') {
    return {
      id: makeUid('item'),
      name: 'Clan Iron Battleaxe',
      slot: 'weapon',
      rarity: 'common',
      floor: 1,
      color: '#cbd5e1',
      accent: '#ef4444',
      weaponType: 'axe',
      atk: 18,
      def: 0,
      maxHp: 10,
      critPct: 5,
      atkSpeedPct: -32,
      moveSpeedPct: 0,
      effects: [{ kind: 'cleave', value: 20, label: '+20% Wider Attack Arc' }]
    };
  }
  if (cls === 'lancer') {
    return {
      id: makeUid('item'),
      name: 'Valley Sun Pike',
      slot: 'weapon',
      rarity: 'common',
      floor: 1,
      color: '#e2e8f0',
      accent: '#38bdf8',
      weaponType: 'spear',
      atk: 14,
      def: 0,
      maxHp: 0,
      critPct: 12,
      atkSpeedPct: 5,
      moveSpeedPct: 5,
      effects: [{ kind: 'crit', value: 12, label: '+12% Critical Chance' }]
    };
  }
  if (cls === 'battlemage') {
    return {
      id: makeUid('item'),
      name: 'Apprentice Ember Wand',
      slot: 'weapon',
      rarity: 'common',
      floor: 1,
      color: '#a855f7',
      accent: '#fde047',
      weaponType: 'wand',
      atk: 10,
      def: 0,
      maxHp: 0,
      critPct: 6,
      atkSpeedPct: 8,
      moveSpeedPct: 0,
      effects: [{ kind: 'burn', value: 3, label: 'Ignites foes (3 burn/s)' }]
    };
  }
  return {
    id: makeUid('item'),
    name: 'Adventurer Broadblade',
    slot: 'weapon',
    rarity: 'common',
    floor: 1,
    color: '#cbd5e1',
    accent: '#f59e0b',
    weaponType: 'sword',
    atk: 15,
    def: 1,
    maxHp: 5,
    critPct: 6,
    atkSpeedPct: 0,
    moveSpeedPct: 0,
    effects: []
  };
}

let enemyIdCounter = 1;

export function spawnRegularEnemy(floor: number, x: number, y: number): EnemyEntity {
  enemyIdCounter++;
  const pools: Record<number, EnemyKind[]> = {
    1: ['slime', 'goblin', 'skeleton_archer', 'spore_bat'],
    2: ['spore_bat', 'skeleton_archer', 'crystal_golem', 'fungal_shaman', 'goblin'],
    3: ['crystal_golem', 'fungal_shaman', 'inferno_imp', 'obsidian_knight', 'skeleton_archer']
  };
  const kind = pick(pools[floor] ?? pools[1]);
  const fMult = 1 + (floor - 1) * 0.52;

  const configs: Record<EnemyKind, { name: string; hp: number; atk: number; spd: number; r: number }> = {
    slime: { name: 'Forest Slime', hp: 42, atk: 8, spd: 1.5, r: 17 },
    goblin: { name: 'Goblin Raider', hp: 48, atk: 10, spd: 2.35, r: 16 },
    skeleton_archer: { name: 'Skeleton Archer', hp: 40, atk: 11, spd: 1.35, r: 16 },
    spore_bat: { name: 'Cave Bat', hp: 34, atk: 9, spd: 2.6, r: 14 },
    crystal_golem: { name: 'Crystal Golem', hp: 86, atk: 15, spd: 1.15, r: 22 },
    fungal_shaman: { name: 'Fungal Shaman', hp: 58, atk: 13, spd: 1.3, r: 17 },
    inferno_imp: { name: 'Inferno Imp', hp: 64, atk: 17, spd: 2.3, r: 15 },
    obsidian_knight: { name: 'Obsidian Knight', hp: 110, atk: 20, spd: 1.65, r: 21 }
  };

  const cfg = configs[kind];
  const maxHp = Math.round(cfg.hp * fMult);

  return {
    id: enemyIdCounter,
    kind,
    isBoss: false,
    name: cfg.name,
    x,
    y,
    vx: 0,
    vy: 0,
    knockVx: 0,
    knockVy: 0,
    radius: cfg.r,
    hp: maxHp,
    maxHp,
    atk: Math.round(cfg.atk * fMult),
    speed: cfg.spd,
    facing: 1,
    animPhase: Math.random() * Math.PI * 2,
    hitFlash: 0,
    aiTimer: 30 + Math.floor(Math.random() * 60),
    attackCooldown: 40 + Math.floor(Math.random() * 50),
    specialState: 'idle',
    specialTimer: 0,
    dashVx: 0,
    dashVy: 0,
    burnTicks: 0,
    burnDmg: 0,
    poisonTicks: 0,
    poisonDmg: 0,
    frostTicks: 0
  };
}

export function spawnMiniBoss(floor: 1 | 2 | 3, x: number, y: number, idx: number): EnemyEntity {
  enemyIdCounter++;
  const candidates = ALL_BOSSES.filter((b) => b.floor === floor && b.id !== 'abyssal_overlord');
  const def = candidates[idx % candidates.length] ?? candidates[0];
  const maxHp = Math.round(def.maxHp * 0.45);
  return {
    id: enemyIdCounter,
    kind: 'obsidian_knight',
    isBoss: true,
    bossId: def.id,
    name: `${def.name} (Mini)`,
    x,
    y,
    vx: 0,
    vy: 0,
    knockVx: 0,
    knockVy: 0,
    radius: Math.round(def.radius * 0.78),
    hp: maxHp,
    maxHp,
    atk: Math.max(8, Math.round(def.atk * 0.78)),
    speed: def.speed * 1.05,
    facing: idx === 0 ? 1 : -1,
    animPhase: idx * 1.5,
    hitFlash: 0,
    aiTimer: 45 + idx * 20,
    attackCooldown: 45,
    specialState: 'idle',
    specialTimer: 0,
    dashVx: 0,
    dashVy: 0,
    burnTicks: 0,
    burnDmg: 0,
    poisonTicks: 0,
    poisonDmg: 0,
    frostTicks: 0
  };
}

export function spawnFloorBoss(floor: 1 | 2 | 3, x: number, y: number): EnemyEntity {
  enemyIdCounter++;
  const candidates = ALL_BOSSES.filter((b) => b.floor === floor && b.id !== 'abyssal_overlord');
  const def = pick(candidates);

  return {
    id: enemyIdCounter,
    kind: 'obsidian_knight',
    isBoss: true,
    bossId: def.id,
    name: def.name,
    x,
    y,
    vx: 0,
    vy: 0,
    knockVx: 0,
    knockVy: 0,
    radius: def.radius,
    hp: def.maxHp,
    maxHp: def.maxHp,
    atk: def.atk,
    speed: def.speed,
    facing: -1,
    animPhase: 0,
    hitFlash: 0,
    aiTimer: 75,
    attackCooldown: 70,
    specialState: 'idle',
    specialTimer: 0,
    dashVx: 0,
    dashVy: 0,
    burnTicks: 0,
    burnDmg: 0,
    poisonTicks: 0,
    poisonDmg: 0,
    frostTicks: 0
  };
}

export function spawnFinalBoss(x: number, y: number): EnemyEntity {
  enemyIdCounter++;
  const def = ALL_BOSSES.find((b) => b.id === 'abyssal_overlord')!;
  return {
    id: enemyIdCounter,
    kind: 'obsidian_knight',
    isBoss: true,
    isFinalBoss: true,
    bossPhase: 1,
    bossId: def.id,
    name: def.name,
    x,
    y,
    vx: 0,
    vy: 0,
    knockVx: 0,
    knockVy: 0,
    radius: def.radius,
    hp: def.maxHp,
    maxHp: def.maxHp,
    atk: def.atk,
    speed: def.speed,
    facing: -1,
    animPhase: 0,
    hitFlash: 0,
    aiTimer: 50,
    attackCooldown: 40,
    specialState: 'idle',
    specialTimer: 0,
    dashVx: 0,
    dashVy: 0,
    burnTicks: 0,
    burnDmg: 0,
    poisonTicks: 0,
    poisonDmg: 0,
    frostTicks: 0
  };
}

function buildRoomObstacles(floor: number, kind: RoomKind): RoomObstacle[] {
  const wallKind: RoomObstacle['kind'] = floor === 2 ? 'crystal' : floor === 3 ? 'brazier' : 'pillar';
  const blockKind: RoomObstacle['kind'] = floor === 1 ? 'crate' : floor === 2 ? 'rock' : 'pillar';

  if (kind === 'start' || kind === 'event') {
    return [
      { x: 185, y: 145, w: 46, h: 46, kind: wallKind },
      { x: 185, y: 195, w: 46, h: 46, kind: blockKind },
      { x: ROOM_W - 231, y: 145, w: 46, h: 46, kind: wallKind },
      { x: ROOM_W - 231, y: 195, w: 46, h: 46, kind: blockKind },
      { x: 185, y: ROOM_H - 191, w: 46, h: 46, kind: blockKind },
      { x: ROOM_W - 231, y: ROOM_H - 191, w: 46, h: 46, kind: blockKind }
    ];
  }
  if (kind === 'shop') {
    return [
      { x: ROOM_W - 260, y: 140, w: 46, h: 46, kind: wallKind },
      { x: ROOM_W - 210, y: 140, w: 46, h: 46, kind: blockKind },
      { x: ROOM_W - 260, y: ROOM_H - 186, w: 46, h: 46, kind: blockKind },
      { x: ROOM_W - 210, y: ROOM_H - 186, w: 46, h: 46, kind: wallKind },
      { x: 165, y: ROOM_H - 175, w: 44, h: 44, kind: blockKind }
    ];
  }
  if (kind === 'boss') {
    return [
      { x: 185, y: 140, w: 46, h: 46, kind: wallKind },
      { x: ROOM_W - 231, y: 140, w: 46, h: 46, kind: wallKind },
      { x: 185, y: ROOM_H - 186, w: 46, h: 46, kind: wallKind },
      { x: ROOM_W - 231, y: ROOM_H - 186, w: 46, h: 46, kind: wallKind },
      { x: 140, y: ROOM_H * 0.5 - 22, w: 44, h: 44, kind: blockKind },
      { x: ROOM_W - 184, y: ROOM_H * 0.5 - 22, w: 44, h: 44, kind: blockKind }
    ];
  }

  // Dense corridor-forming obstacle layouts (all keep N/S/E/W door lanes >= 72px wide)
  const patterns: RoomObstacle[][] = [
    // 1. Twin L-Corridor Walls (creates outer perimeter corridors + central arena)
    [
      { x: 160, y: 130, w: 44, h: 44, kind: wallKind },
      { x: 206, y: 130, w: 44, h: 44, kind: blockKind },
      { x: 252, y: 130, w: 44, h: 44, kind: blockKind },
      { x: 160, y: 176, w: 44, h: 44, kind: blockKind },
      { x: ROOM_W - 204, y: 130, w: 44, h: 44, kind: wallKind },
      { x: ROOM_W - 250, y: 130, w: 44, h: 44, kind: blockKind },
      { x: ROOM_W - 296, y: 130, w: 44, h: 44, kind: blockKind },
      { x: ROOM_W - 204, y: 176, w: 44, h: 44, kind: blockKind },
      { x: 160, y: ROOM_H - 174, w: 44, h: 44, kind: wallKind },
      { x: 206, y: ROOM_H - 174, w: 44, h: 44, kind: blockKind },
      { x: 160, y: ROOM_H - 220, w: 44, h: 44, kind: blockKind },
      { x: ROOM_W - 204, y: ROOM_H - 174, w: 44, h: 44, kind: wallKind },
      { x: ROOM_W - 250, y: ROOM_H - 174, w: 44, h: 44, kind: blockKind },
      { x: ROOM_W - 204, y: ROOM_H - 220, w: 44, h: 44, kind: blockKind }
    ],
    // 2. Zig-Zag Gauntlet Corridors
    [
      { x: 215, y: 110, w: 44, h: 44, kind: wallKind },
      { x: 215, y: 156, w: 44, h: 44, kind: blockKind },
      { x: 215, y: 202, w: 44, h: 44, kind: blockKind },
      { x: 215, y: 318, w: 44, h: 44, kind: blockKind },
      { x: 215, y: 364, w: 44, h: 44, kind: wallKind },
      { x: ROOM_W - 259, y: 130, w: 44, h: 44, kind: wallKind },
      { x: ROOM_W - 259, y: 176, w: 44, h: 44, kind: blockKind },
      { x: ROOM_W - 259, y: 294, w: 44, h: 44, kind: blockKind },
      { x: ROOM_W - 259, y: 340, w: 44, h: 44, kind: blockKind },
      { x: ROOM_W - 259, y: 386, w: 44, h: 44, kind: wallKind },
      { x: ROOM_W * 0.5 - 22, y: ROOM_H * 0.5 - 22, w: 44, h: 44, kind: wallKind }
    ],
    // 3. Cross-Hall Labyrinth (four quadrant corridor wings)
    [
      { x: 270, y: 135, w: 44, h: 44, kind: blockKind },
      { x: 270, y: 181, w: 44, h: 44, kind: wallKind },
      { x: 316, y: 181, w: 44, h: 44, kind: blockKind },
      { x: ROOM_W - 314, y: 135, w: 44, h: 44, kind: blockKind },
      { x: ROOM_W - 314, y: 181, w: 44, h: 44, kind: wallKind },
      { x: ROOM_W - 360, y: 181, w: 44, h: 44, kind: blockKind },
      { x: 270, y: ROOM_H - 179, w: 44, h: 44, kind: blockKind },
      { x: 270, y: ROOM_H - 225, w: 44, h: 44, kind: wallKind },
      { x: 316, y: ROOM_H - 225, w: 44, h: 44, kind: blockKind },
      { x: ROOM_W - 314, y: ROOM_H - 179, w: 44, h: 44, kind: blockKind },
      { x: ROOM_W - 314, y: ROOM_H - 225, w: 44, h: 44, kind: wallKind },
      { x: ROOM_W - 360, y: ROOM_H - 225, w: 44, h: 44, kind: blockKind }
    ],
    // 4. Twin Bunker Lanes (three horizontal corridor lanes)
    [
      { x: 185, y: 160, w: 46, h: 44, kind: wallKind },
      { x: 233, y: 160, w: 46, h: 44, kind: blockKind },
      { x: 281, y: 160, w: 46, h: 44, kind: blockKind },
      { x: ROOM_W - 231, y: 160, w: 46, h: 44, kind: wallKind },
      { x: ROOM_W - 279, y: 160, w: 46, h: 44, kind: blockKind },
      { x: ROOM_W - 327, y: 160, w: 46, h: 44, kind: blockKind },
      { x: 185, y: ROOM_H - 204, w: 46, h: 44, kind: wallKind },
      { x: 233, y: ROOM_H - 204, w: 46, h: 44, kind: blockKind },
      { x: 281, y: ROOM_H - 204, w: 46, h: 44, kind: blockKind },
      { x: ROOM_W - 231, y: ROOM_H - 204, w: 46, h: 44, kind: wallKind },
      { x: ROOM_W - 279, y: ROOM_H - 204, w: 46, h: 44, kind: blockKind },
      { x: ROOM_W - 327, y: ROOM_H - 204, w: 46, h: 44, kind: blockKind }
    ],
    // 5. Colonnade Corridor & Side Alcoves
    [
      { x: 150, y: 120, w: 44, h: 44, kind: blockKind },
      { x: 150, y: 205, w: 44, h: 44, kind: wallKind },
      { x: 150, y: 295, w: 44, h: 44, kind: wallKind },
      { x: 150, y: 376, w: 44, h: 44, kind: blockKind },
      { x: 315, y: 150, w: 44, h: 44, kind: wallKind },
      { x: 315, y: 346, w: 44, h: 44, kind: wallKind },
      { x: ROOM_W - 359, y: 150, w: 44, h: 44, kind: wallKind },
      { x: ROOM_W - 359, y: 346, w: 44, h: 44, kind: wallKind },
      { x: ROOM_W - 194, y: 120, w: 44, h: 44, kind: blockKind },
      { x: ROOM_W - 194, y: 205, w: 44, h: 44, kind: wallKind },
      { x: ROOM_W - 194, y: 295, w: 44, h: 44, kind: wallKind },
      { x: ROOM_W - 194, y: 376, w: 44, h: 44, kind: blockKind }
    ]
  ];

  return pick(patterns).map((o) => ({ ...o }));
}

function buildRoomHazards(floor: number, room: DungeonRoom): RoomHazard[] {
  if (room.kind === 'start' || room.kind === 'shop' || room.kind === 'event') return [];

  const hazards: RoomHazard[] = [];
  const cx = ROOM_W * 0.5;
  const cy = ROOM_H * 0.5;
  const doorPoints: Array<[number, number]> = [
    [cx, WALL_T],
    [cx, ROOM_H - WALL_T],
    [WALL_T, cy],
    [ROOM_W - WALL_T, cy]
  ];

  const isSpotSafe = (hx: number, hy: number, hw: number, hh: number): boolean => {
    const hcx = hx + hw * 0.5;
    const hcy = hy + hh * 0.5;
    // Never block doors or room center spawn/teleport landing
    for (const [dx, dy] of doorPoints) {
      if (Math.hypot(hcx - dx, hcy - dy) < 105) return false;
    }
    if (Math.hypot(hcx - cx, hcy - cy) < 75) return false;
    // Avoid obstacles, chests, and other hazards
    if (room.obstacles.some((o) => hx + hw + 10 > o.x && hx - 10 < o.x + o.w && hy + hh + 10 > o.y && hy - 10 < o.y + o.h)) {
      return false;
    }
    if (room.chests.some((c) => Math.hypot(hcx - c.x, hcy - c.y) < 60)) return false;
    if (hazards.some((hz) => hx + hw + 18 > hz.x && hx - 18 < hz.x + hz.w && hy + hh + 18 > hz.y && hy - 18 < hz.y + hz.h)) {
      return false;
    }
    return true;
  };

  const tryPlace = (kind: HazardKind, w: number, h: number): void => {
    for (let t = 0; t < 28; t++) {
      const hx = Math.round(WALL_T + 70 + Math.random() * (ROOM_W - WALL_T * 2 - 140 - w));
      const hy = Math.round(WALL_T + 65 + Math.random() * (ROOM_H - WALL_T * 2 - 130 - h));
      if (isSpotSafe(hx, hy, w, h)) {
        hazards.push({
          x: hx,
          y: hy,
          w,
          h,
          kind,
          phaseOffset: Math.floor(Math.random() * 140)
        });
        return;
      }
    }
  };

  if (room.kind === 'boss') {
    // Boss arena gets 2 occasional timed traps on the flanks
    const trapTypes: HazardKind[] = ['trap_flame', 'trap_spikes', 'trap_poison'];
    tryPlace(pick(trapTypes), 62, 62);
    tryPlace(pick(trapTypes), 62, 62);
    return hazards;
  }

  // Pits & lethal spikes (larger high-stakes corridor hazards)
  if (Math.random() < 0.72) {
    const pitCount = Math.random() < 0.45 ? 2 : 1;
    for (let i = 0; i < pitCount; i++) {
      tryPlace(Math.random() < 0.55 ? 'pit' : 'lethal_spikes', 74, 66);
    }
  }

  // Occasional timed traps: 1. Flames, 2. Spikes, 3. Poison
  if (Math.random() < 0.78) {
    const trapPool: HazardKind[] = ['trap_flame', 'trap_spikes', 'trap_poison'];
    const trapCount = 1 + (floor >= 2 && Math.random() < 0.5 ? 1 : 0) + (Math.random() < 0.35 ? 1 : 0);
    for (let i = 0; i < trapCount; i++) {
      tryPlace(pick(trapPool), 62, 62);
    }
  }

  return hazards;
}

export function generateFloorDungeon(floor: 1 | 2 | 3): Map<string, DungeonRoom> {
  const targetRooms = 10; // Always 10 rooms on each of the 3 floors
  const rooms = new Map<string, DungeonRoom>();
  const keyOf = (gx: number, gy: number) => `${gx},${gy}`;

  const makeEmptyRoom = (gx: number, gy: number, kind: RoomKind): DungeonRoom => {
    const decorSeeds = Array.from({ length: 10 }, () => ({
      x: WALL_T + 26 + Math.random() * (ROOM_W - WALL_T * 2 - 52),
      y: WALL_T + 26 + Math.random() * (ROOM_H - WALL_T * 2 - 52),
      v: Math.random()
    }));
    return {
      gx,
      gy,
      roomNumber: 1,
      kind,
      visited: kind === 'start',
      cleared: false,
      doors: { n: false, s: false, e: false, w: false },
      obstacles: [],
      hazards: [],
      enemies: [],
      chests: [],
      drops: [],
      decorSeeds,
      portalActive: false
    };
  };

  const connectPair = (a: DungeonRoom, b: DungeonRoom) => {
    if (b.gx === a.gx && b.gy === a.gy - 1) {
      a.doors.n = true;
      b.doors.s = true;
    } else if (b.gx === a.gx && b.gy === a.gy + 1) {
      a.doors.s = true;
      b.doors.n = true;
    } else if (b.gx === a.gx + 1 && b.gy === a.gy) {
      a.doors.e = true;
      b.doors.w = true;
    } else if (b.gx === a.gx - 1 && b.gy === a.gy) {
      a.doors.w = true;
      b.doors.e = true;
    }
  };

  const dirs: Array<[number, number]> = [
    [0, -1],
    [0, 1],
    [1, 0],
    [-1, 0]
  ];

  // Build a deep winding 7-room main spine first, then sprout 3 side/end rooms to reach 10 rooms
  for (let attempt = 0; attempt < 20; attempt++) {
    rooms.clear();
    const start = makeEmptyRoom(0, 0, 'start');
    rooms.set(keyOf(0, 0), start);
    const coords: Array<[number, number]> = [[0, 0]];

    let tip: [number, number] = [0, 0];
    for (let step = 0; step < 6; step++) {
      const shuffledDirs = [...dirs].sort(() => Math.random() - 0.5);
      let placed = false;
      for (const [dx, dy] of shuffledDirs) {
        const nx = tip[0] + dx;
        const ny = tip[1] + dy;
        if (Math.abs(nx) > 4 || Math.abs(ny) > 4) continue;
        const k = keyOf(nx, ny);
        if (!rooms.has(k)) {
          const nextRoom = makeEmptyRoom(nx, ny, 'combat');
          rooms.set(k, nextRoom);
          connectPair(rooms.get(keyOf(tip[0], tip[1]))!, nextRoom);
          coords.push([nx, ny]);
          tip = [nx, ny];
          placed = true;
          break;
        }
      }
      if (!placed) break;
    }

    let safety = 0;
    while (coords.length < targetRooms && safety < 200) {
      safety++;
      // Prefer branching from deeper rooms so dungeon feels expansive
      const parentIdx =
        coords.length >= 3 && Math.random() < 0.75
          ? 1 + Math.floor(Math.random() * (coords.length - 1))
          : Math.floor(Math.random() * coords.length);
      const [bx, by] = coords[parentIdx];
      const [dx, dy] = pick(dirs);
      const nx = bx + dx;
      const ny = by + dy;
      if (Math.abs(nx) > 4 || Math.abs(ny) > 4) continue;
      const k = keyOf(nx, ny);
      if (!rooms.has(k)) {
        const nextRoom = makeEmptyRoom(nx, ny, 'combat');
        rooms.set(k, nextRoom);
        connectPair(rooms.get(keyOf(bx, by))!, nextRoom);
        coords.push([nx, ny]);
      }
    }

    if (rooms.size === targetRooms) break;
  }

  // Compute true BFS door-distance from (0,0) so Boss Room is strictly the last (10th) room!
  const distMap = new Map<string, number>();
  const bfsQueue: DungeonRoom[] = [rooms.get('0,0')!];
  distMap.set('0,0', 0);

  while (bfsQueue.length > 0) {
    const cur = bfsQueue.shift()!;
    const curD = distMap.get(keyOf(cur.gx, cur.gy))!;
    const neighbors: Array<[boolean, number, number]> = [
      [cur.doors.n, cur.gx, cur.gy - 1],
      [cur.doors.s, cur.gx, cur.gy + 1],
      [cur.doors.e, cur.gx + 1, cur.gy],
      [cur.doors.w, cur.gx - 1, cur.gy]
    ];
    for (const [open, nx, ny] of neighbors) {
      if (!open) continue;
      const nk = keyOf(nx, ny);
      const nr = rooms.get(nk);
      if (nr && !distMap.has(nk)) {
        distMap.set(nk, curD + 1);
        bfsQueue.push(nr);
      }
    }
  }

  const orderedRooms = Array.from(rooms.values()).sort((a, b) => {
    const da = distMap.get(keyOf(a.gx, a.gy)) ?? 0;
    const db = distMap.get(keyOf(b.gx, b.gy)) ?? 0;
    if (da !== db) return da - db;
    // Prefer dead-end leaf room as the very last (10th) boss room
    const degA = Number(a.doors.n) + Number(a.doors.s) + Number(a.doors.e) + Number(a.doors.w);
    const degB = Number(b.doors.n) + Number(b.doors.s) + Number(b.doors.e) + Number(b.doors.w);
    return degB - degA;
  });

  orderedRooms.forEach((rm, idx) => {
    rm.roomNumber = idx + 1;
  });

  const bossRoom = orderedRooms[orderedRooms.length - 1];
  bossRoom.kind = 'boss';
  bossRoom.cleared = false;

  // Pick exactly ONE room per floor (among middle rooms #3..#8) to host the Floor Shop
  const shopCandidates = orderedRooms.slice(2, orderedRooms.length - 1);
  const shopRoom = pick(shopCandidates.length > 0 ? shopCandidates : orderedRooms.slice(1, orderedRooms.length - 1));
  shopRoom.kind = 'shop';
  const shopRarity = rollRarity(floor, 'rare_drop');
  const shopItem = generateRandomItem(floor, shopRarity);
  const baseRarityCost: Record<ItemRarity, number> = {
    common: 40,
    uncommon: 55,
    rare: 75,
    epic: 105,
    legendary: 140
  };
  const itemPrice = Math.round((baseRarityCost[shopRarity] * (1 + (floor - 1) * 0.25)) / 5) * 5;
  const healPrice = 40 + (floor - 1) * 15;
  shopRoom.shop = {
    x: SHOP_STALL_X,
    y: SHOP_STALL_Y,
    item: shopItem,
    itemPrice,
    itemPurchased: false,
    healAmount: 50,
    healPrice,
    healPurchased: false
  };

  const playerStartX = ROOM_W * 0.5;
  const playerStartY = ROOM_H * 0.64;

  // Pick 1 rare random event room on Floor 1 (guaranteed) and ~65% chance on Floors 2 & 3 (1-3 per run)
  const eventCandidates = orderedRooms.slice(1, orderedRooms.length - 1).filter((r) => r.kind === 'combat');
  if (eventCandidates.length > 0 && (floor === 1 || Math.random() < 0.65)) {
    const evRoom = pick(eventCandidates);
    evRoom.kind = 'event';
    const evKind = pick<EventKind>(['sacred_fountain', 'kitten_sage', 'thief', 'mini_boss']);
    evRoom.event = { kind: evKind, triggered: false, animTicks: 0 };
  }

  // Populate obstacles, hazards, enemies in EVERY combat/start/boss room, and very rare chests
  for (const room of rooms.values()) {
    room.obstacles = buildRoomObstacles(floor, room.kind);
    room.hazards = buildRoomHazards(floor, room);

    if (room.kind === 'event' && room.event) {
      if (room.event.kind === 'mini_boss') {
        room.enemies.push(spawnMiniBoss(floor, ROOM_W * 0.32, ROOM_H * 0.42, 0));
        room.enemies.push(spawnMiniBoss(floor, ROOM_W * 0.68, ROOM_H * 0.42, 1));
      }
      continue;
    }

    if (room.kind === 'boss') {
      room.enemies.push(spawnFloorBoss(floor, ROOM_W * 0.5, ROOM_H * 0.42));
      const guards = floor >= 2 ? 2 : 1;
      for (let g = 0; g < guards; g++) {
        const gxPos = g === 0 ? WALL_T + 110 : ROOM_W - WALL_T - 110;
        room.enemies.push(spawnRegularEnemy(floor, gxPos, ROOM_H * 0.36));
      }
    } else {
      const enemyCount =
        room.kind === 'start'
          ? 2 + (floor > 1 ? 1 : 0)
          : 3 + Math.floor(Math.random() * 2) + (floor > 1 ? 1 : 0);

      for (let i = 0; i < enemyCount; i++) {
        let ex = ROOM_W * 0.5;
        let ey = WALL_T + 95;
        for (let tries = 0; tries < 24; tries++) {
          const cx = WALL_T + 90 + Math.random() * (ROOM_W - WALL_T * 2 - 180);
          const cy = WALL_T + 80 + Math.random() * (ROOM_H - WALL_T * 2 - 160);
          const hitObs = room.obstacles.some(
            (o) => cx > o.x - 26 && cx < o.x + o.w + 26 && cy > o.y - 26 && cy < o.y + o.h + 26
          );
          const hitHaz = room.hazards.some(
            (h) => cx > h.x - 24 && cx < h.x + h.w + 24 && cy > h.y - 24 && cy < h.y + h.h + 24
          );
          const tooCloseToStart =
            room.kind === 'start' && Math.hypot(cx - playerStartX, cy - playerStartY) < 185;
          const tooCloseToShop =
            room.shop && Math.hypot(cx - room.shop.x, cy - room.shop.y) < 95;
          if (!hitObs && !hitHaz && !tooCloseToStart && !tooCloseToShop) {
            ex = cx;
            ey = cy;
            break;
          }
        }
        room.enemies.push(spawnRegularEnemy(floor, ex, ey));
      }
    }

    // Chests spawn very rarely (~5% chance per non-boss, non-shop room)
    if (room.kind !== 'boss' && room.kind !== 'shop' && Math.random() < 0.05) {
      if (room.kind !== 'start') room.kind = 'treasure';
      room.chests.push({
        id: makeUid('chest'),
        x: ROOM_W * 0.5,
        y: WALL_T + 58,
        opened: false,
        openAnim: 0,
        tier: Math.random() < 0.3 ? 'gold' : 'wood'
      });
    }
  }

  return rooms;
}
