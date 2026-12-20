import {
  AfterViewInit,
  ChangeDetectorRef,
  Component,
  ElementRef,
  HostListener,
  Inject,
  NgZone,
  OnDestroy,
  PLATFORM_ID,
  ViewChild
} from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MuteButtonComponent } from '../../../../../misc/mute-button/mute-button.component';
import { SoundEffectsService } from '../../../../../services/sound-effects.service';
import { UserDataService } from '../../../../../services/user-data.service';
import { RogueChiptunePlayer } from './rogue-music';
import {
  ALL_BOSSES,
  CharacterAppearance,
  ChestEntity,
  createStarterWeapon,
  DOOR_HALF,
  DungeonRoom,
  EffectKind,
  EnemyEntity,
  EquipSlot,
  EYE_COLORS,
  FLOOR_THEMES,
  generateFloorDungeon,
  generateRandomItem,
  getTrapState,
  HAIR_COLORS,
  HairStyle,
  HERO_NAMES,
  makeUid,
  RARITY_INFO,
  RogueItem,
  rollRarity,
  ROOM_H,
  ROOM_W,
  FloorShopState,
  SKIN_TONES,
  spawnFinalBoss,
  spawnRegularEnemy,
  StarterClass,
  TUNIC_COLORS,
  WALL_T
} from './rogue-data';
import {
  drawHeroSprite,
  FloatingText,
  HeroRenderState,
  invalidateRoomBgCache,
  LightningArc,
  Particle,
  ProjectileEntity,
  renderDungeonScene,
  SlashEffect
} from './rogue-renderer';

type GamePhase = 'create' | 'play' | 'gameover' | 'victory';

interface SavedRogueRun {
  version: 1;
  savedAt: string;
  appearance: CharacterAppearance;
  currentFloor: 1 | 2 | 3;
  hp: number;
  baseMaxHp: number;
  kills: number;
  bossesSlain: number;
  playerX: number;
  playerY: number;
  equipped: Record<EquipSlot, RogueItem | null>;
  backpack: RogueItem[];
  gold?: number;
  finalBossTriggered?: boolean;
  rooms: Array<[string, DungeonRoom]>;
  currentRoomKey: string;
}

interface SavedRunSummary {
  heroName: string;
  floor: number;
  hp: number;
  savedAt: string;
}

const SAVE_STORAGE_KEY = 'jays_site_rogue_save_v2';
const MAX_PARTICLES = 36;
const MAX_FLOATING_TEXTS = 16;
const MAX_PROJECTILES = 140;

@Component({
  selector: 'app-rogue',
  standalone: true,
  imports: [CommonModule, FormsModule, MuteButtonComponent],
  templateUrl: './rogue.component.html',
  styleUrl: './rogue.component.scss'
})
export class RogueComponent implements AfterViewInit, OnDestroy {
  @ViewChild('previewCanvas') previewCanvasRef?: ElementRef<HTMLCanvasElement>;
  @ViewChild('gameCanvas') gameCanvasRef?: ElementRef<HTMLCanvasElement>;

  readonly roomW = ROOM_W;
  readonly roomH = ROOM_H;
  readonly skinTones = SKIN_TONES;
  readonly hairColors = HAIR_COLORS;
  readonly eyeColors = EYE_COLORS;
  readonly tunicColors = TUNIC_COLORS;
  readonly hairStyles: Array<{ id: HairStyle; label: string }> = [
    { id: 'spiky', label: 'Adventurer' },
    { id: 'long', label: 'Flowing' },
    { id: 'braids', label: 'Braids' },
    { id: 'ponytail', label: 'Ponytail' },
    { id: 'royal', label: 'Pageboy' },
    { id: 'monk', label: 'Shaved' }
  ];
  readonly starterClasses: Array<{ id: StarterClass; label: string; desc: string }> = [
    { id: 'swordsman', label: 'Swordsman', desc: 'Balanced Broadblade cleave (+DEF, +HP)' },
    { id: 'lancer', label: 'Sun Lancer', desc: 'Long-reach piercing Sun Pike (+12% Crit)' },
    { id: 'battlemage', label: 'Battlemage', desc: 'Ranged Ember Wand bolts (Ignites foes)' },
    { id: 'berserker', label: 'Clan Berserker', desc: 'Heavy Battleaxe wide arc (+ATK, +HP)' }
  ];
  readonly equipSlots: Array<{ key: EquipSlot; label: string; icon: string }> = [
    { key: 'weapon', label: 'Weapon', icon: '⚔️' },
    { key: 'armor', label: 'Armor', icon: '🛡️' },
    { key: 'hat', label: 'Hat', icon: '🎩' },
    { key: 'ring', label: 'Ring', icon: '💍' }
  ];
  readonly rarityInfo = RARITY_INFO;

  phase: GamePhase = 'create';
  isPaused = false;
  gearOpen = false;
  mapExpanded = false;
  shopOpen = false;
  shopMsg = '';
  gold = 0;
  saveStatusMsg = '';
  savedRunSummary: SavedRunSummary | null = null;

  appearance: CharacterAppearance = {
    name: 'Jay',
    skinColor: SKIN_TONES[1],
    hairStyle: 'spiky',
    hairColor: HAIR_COLORS[1],
    eyeColor: EYE_COLORS[0],
    tunicColor: TUNIC_COLORS[0],
    starterClass: 'swordsman'
  };

  // Run stats & progression
  currentFloor: 1 | 2 | 3 = 1;
  rooms = new Map<string, DungeonRoom>();
  currentRoom!: DungeonRoom;
  cachedMinimapRooms: DungeonRoom[] = [];
  kills = 0;
  bossesSlain = 0;
  finalBossTriggered = false;
  totalWins = 0;
  totalRuns = 0;
  bannerText = '';
  bannerTimer = 0;

  // Player combat & equipment state
  playerX = ROOM_W * 0.5;
  playerY = ROOM_H * 0.64;
  playerFacing = 1;
  aimAngle = 0;
  mouseX = ROOM_W * 0.65;
  mouseY = ROOM_H * 0.5;
  isMouseDown = false;
  walkPhase = 0;
  isMoving = false;
  hp = 110;
  baseMaxHp = 105;
  attackCooldown = 0;
  swingFrames = 0;
  swingMaxFrames = 14;
  playerHitFlash = 0;
  invulnFrames = 0;
  dashCooldown = 0;
  dashFrames = 0;
  dashVx = 0;
  dashVy = 0;
  playerBurnTicks = 0;
  playerPoisonTicks = 0;
  deathReason = '';
  regenAccum = 0;
  portalCooldown = 0;
  comboStep = 0;
  comboResetTicks = 0;
  abilityCooldown = 0;
  blockActiveTicks = 0;
  chugUsedThisFloor = false;
  mageCharged = false;

  equipped: Record<EquipSlot, RogueItem | null> = {
    weapon: null,
    armor: null,
    hat: null,
    ring: null
  };
  backpack: RogueItem[] = [];
  readonly maxBackpack = 12;
  selectedItem: RogueItem | null = null;
  selectedFromEquipped = false;

  private readonly isBrowser: boolean;
  private animId = 0;
  private tick = 0;
  private uiDirty = false;
  private lastUiSyncTick = 0;
  private lastSfxAt = 0;
  private previewWeaponCache: { cls: StarterClass; item: RogueItem } | null = null;
  private keys = new Set<string>();
  private projectiles: ProjectileEntity[] = [];
  private slashes: SlashEffect[] = [];
  private arcs: LightningArc[] = [];
  private particles: Particle[] = [];
  private floatingTexts: FloatingText[] = [];
  private shakeFrames = 0;
  private shopPromptCooldown = 0;

  private readonly music: RogueChiptunePlayer;

  constructor(
    @Inject(PLATFORM_ID) platformId: Object,
    private ngZone: NgZone,
    private cdr: ChangeDetectorRef,
    private userData: UserDataService,
    private sfx: SoundEffectsService
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
    this.music = new RogueChiptunePlayer(() => this.sfx.isMuted);
    this.totalWins = this.userData.getStat('rogueWins');
    this.totalRuns = this.userData.getStat('roguePlayed');
    if (this.isBrowser) {
      this.savedRunSummary = this.readSavedRunSummary();
    }
  }

  ngAfterViewInit(): void {
    if (!this.isBrowser) return;
    this.drawCreatorPreview();
    this.ngZone.runOutsideAngular(() => {
      this.animId = requestAnimationFrame(this.loop);
    });
  }

  ngOnDestroy(): void {
    if (this.isBrowser) {
      cancelAnimationFrame(this.animId);
      this.music.destroy();
    }
  }

  private safeSfx(fn: () => void, minGapMs = 75): void {
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (now - this.lastSfxAt < minGapMs) return;
    this.lastSfxAt = now;
    try {
      fn();
    } catch {
      // Never let Tone.js voice scheduling throw into the game loop
    }
  }

  // --- Derived Player Stats ---
  get totalMaxHp(): number {
    let bonus = 0;
    for (const sl of this.equipSlots) bonus += this.equipped[sl.key]?.maxHp ?? 0;
    return this.baseMaxHp + bonus;
  }

  get totalAtk(): number {
    let atk = 6;
    for (const sl of this.equipSlots) atk += this.equipped[sl.key]?.atk ?? 0;
    return atk;
  }

  get totalDef(): number {
    let def = 0;
    for (const sl of this.equipSlots) def += this.equipped[sl.key]?.def ?? 0;
    return def;
  }

  get totalCritPct(): number {
    let crit = 5;
    for (const sl of this.equipSlots) crit += this.equipped[sl.key]?.critPct ?? 0;
    return Math.min(80, crit);
  }

  get totalAtkSpeedPct(): number {
    let spd = 0;
    for (const sl of this.equipSlots) spd += this.equipped[sl.key]?.atkSpeedPct ?? 0;
    return Math.max(-35, Math.min(140, spd));
  }

  get totalMoveSpeedPct(): number {
    let spd = 0;
    for (const sl of this.equipSlots) spd += this.equipped[sl.key]?.moveSpeedPct ?? 0;
    return Math.max(0, Math.min(85, spd));
  }

  getEffectSum(kind: EffectKind): number {
    let sum = 0;
    for (const sl of this.equipSlots) {
      const item = this.equipped[sl.key];
      if (!item) continue;
      for (const ef of item.effects) {
        if (ef.kind === kind) sum += ef.value;
      }
    }
    return sum;
  }

  get activeBoss(): EnemyEntity | null {
    if (!this.currentRoom) return null;
    return this.currentRoom.enemies.find((e) => e.isBoss) ?? null;
  }

  get activeBossSubtitle(): string {
    const b = this.activeBoss;
    if (!b?.bossId) return '';
    return ALL_BOSSES.find((d) => d.id === b.bossId)?.subtitle ?? '';
  }

  get floorTheme() {
    return FLOOR_THEMES[this.currentFloor] ?? FLOOR_THEMES[1];
  }

  get isOutOfCombat(): boolean {
    return !!this.currentRoom && this.currentRoom.enemies.length === 0;
  }

  get dashCooldownSec(): string {
    return (this.dashCooldown / 60).toFixed(1);
  }

  get abilityLabel(): string {
    switch (this.appearance.starterClass) {
      case 'swordsman':
        return '🛡️ Block';
      case 'lancer':
        return '☀️ Sun Flare';
      case 'berserker':
        return '🍺 Chug';
      case 'battlemage':
        return '⚡ Charge';
    }
  }

  get abilityStatusText(): string {
    if (this.appearance.starterClass === 'berserker') {
      return this.chugUsedThisFloor ? 'USED' : 'READY';
    }
    if (this.appearance.starterClass === 'swordsman' && this.blockActiveTicks > 0) {
      return 'ACTIVE';
    }
    if (this.appearance.starterClass === 'battlemage' && this.mageCharged) {
      return '2x NEXT';
    }
    return this.abilityCooldown <= 0 ? 'READY' : `${(this.abilityCooldown / 60).toFixed(1)}s`;
  }

  get abilityReady(): boolean {
    if (this.appearance.starterClass === 'berserker') return !this.chugUsedThisFloor;
    return this.abilityCooldown <= 0;
  }

  get clearedRoomCount(): number {
    return this.cachedMinimapRooms.filter((r) => r.cleared || r.enemies.length === 0).length;
  }

  private refreshMinimapCache(): void {
    this.cachedMinimapRooms = Array.from(this.rooms.values()).sort(
      (a, b) => (a.roomNumber ?? 1) - (b.roomNumber ?? 1)
    );
  }

  // --- Save & Load System ---
  private readSavedRunSummary(): SavedRunSummary | null {
    try {
      const raw = localStorage.getItem(SAVE_STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as SavedRogueRun;
      if (!parsed || parsed.version !== 1 || !parsed.rooms?.length) return null;
      return {
        heroName: parsed.appearance?.name || 'Hero',
        floor: parsed.currentFloor || 1,
        hp: parsed.hp || 1,
        savedAt: parsed.savedAt || ''
      };
    } catch {
      return null;
    }
  }

  saveProgress(showFeedback = true): void {
    if (!this.isBrowser || !this.currentRoom || this.phase !== 'play') return;
    try {
      const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const payload: SavedRogueRun = {
        version: 1,
        savedAt: nowStr,
        appearance: { ...this.appearance },
        currentFloor: this.currentFloor,
        hp: this.hp,
        baseMaxHp: this.baseMaxHp,
        kills: this.kills,
        bossesSlain: this.bossesSlain,
        playerX: this.playerX,
        playerY: this.playerY,
        equipped: { ...this.equipped },
        backpack: [...this.backpack],
        gold: this.gold,
        finalBossTriggered: this.finalBossTriggered,
        rooms: Array.from(this.rooms.entries()),
        currentRoomKey: `${this.currentRoom.gx},${this.currentRoom.gy}`
      };
      localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(payload));
      this.savedRunSummary = {
        heroName: this.appearance.name,
        floor: this.currentFloor,
        hp: this.hp,
        savedAt: nowStr
      };
      if (showFeedback) {
        this.saveStatusMsg = `Saved (${nowStr})`;
        this.showBanner(`💾 Progress Saved!`);
        this.safeSfx(() => this.sfx.playDigitalCheck(), 40);
      }
      this.cdr.detectChanges();
    } catch {
      if (showFeedback) {
        this.saveStatusMsg = 'Save failed (storage full)';
      }
    }
  }

  continueSavedRun(): void {
    if (!this.isBrowser) return;
    try {
      const raw = localStorage.getItem(SAVE_STORAGE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw) as SavedRogueRun;
      if (!saved || saved.version !== 1 || !saved.rooms?.length) return;

      this.appearance = { ...saved.appearance };
      this.currentFloor = saved.currentFloor;
      this.hp = saved.hp;
      this.baseMaxHp = saved.baseMaxHp || 105;
      this.kills = saved.kills || 0;
      this.bossesSlain = saved.bossesSlain || 0;
      this.equipped = { ...saved.equipped };
      this.backpack = [...(saved.backpack ?? [])];
      this.gold = saved.gold ?? 0;
      this.finalBossTriggered = !!saved.finalBossTriggered;
      this.shopOpen = false;
      this.rooms = new Map<string, DungeonRoom>(saved.rooms);
      let rIdx = 1;
      for (const rm of this.rooms.values()) {
        if (!rm.roomNumber) rm.roomNumber = rIdx;
        if (!rm.hazards) rm.hazards = [];
        rIdx++;
      }
      this.currentRoom = this.rooms.get(saved.currentRoomKey) ?? Array.from(this.rooms.values())[0];
      this.currentRoom.visited = true;
      this.playerX = saved.playerX || ROOM_W * 0.5;
      this.playerY = saved.playerY || ROOM_H * 0.64;

      this.projectiles = [];
      this.slashes = [];
      this.arcs = [];
      this.particles = [];
      this.floatingTexts = [];
      this.selectedItem = null;
      this.isPaused = false;
      this.gearOpen = false;
      this.saveStatusMsg = '';
      invalidateRoomBgCache();
      this.refreshMinimapCache();

      this.phase = 'play';
      this.music.start(this.currentFloor);
      this.showBanner(`Resumed Floor ${this.currentFloor}: ${this.floorTheme.name}`);
      this.cdr.detectChanges();
      this.drawPlay();
      this.safeSfx(() => this.sfx.playPowerUp(), 40);
    } catch {
      this.clearSavedRun();
    }
  }

  clearSavedRun(): void {
    if (!this.isBrowser) return;
    try {
      localStorage.removeItem(SAVE_STORAGE_KEY);
    } catch {
      // ignore
    }
    this.savedRunSummary = null;
  }

  togglePause(): void {
    if (this.phase !== 'play') return;
    this.isPaused = !this.isPaused;
    this.music.setPaused(this.isPaused);
    this.isMouseDown = false;
    this.keys.clear();
    if (this.isPaused) {
      this.saveProgress(false);
      this.saveStatusMsg = `Auto-saved (${this.savedRunSummary?.savedAt ?? 'now'})`;
    }
    this.cdr.detectChanges();
  }

  toggleGearDrawer(): void {
    this.gearOpen = !this.gearOpen;
    if (this.gearOpen) this.mapExpanded = false;
    this.isMouseDown = false;
    this.cdr.detectChanges();
  }

  toggleMapModal(): void {
    if (this.phase !== 'play') return;
    this.mapExpanded = !this.mapExpanded;
    if (this.mapExpanded) this.gearOpen = false;
    this.isMouseDown = false;
    this.keys.clear();
    this.cdr.detectChanges();
  }

  canTeleportTo(target: DungeonRoom): boolean {
    if (!this.isOutOfCombat || !target || target === this.currentRoom) return false;
    if (target.visited) return true;
    const dirs: Array<[boolean, number, number]> = [
      [target.doors.n, target.gx, target.gy - 1],
      [target.doors.s, target.gx, target.gy + 1],
      [target.doors.e, target.gx + 1, target.gy],
      [target.doors.w, target.gx - 1, target.gy]
    ];
    return dirs.some(([open, nx, ny]) => open && !!this.rooms.get(`${nx},${ny}`)?.visited);
  }

  teleportToRoom(target: DungeonRoom): void {
    if (this.phase !== 'play' || !this.currentRoom) return;
    if (target === this.currentRoom) {
      this.mapExpanded = false;
      this.cdr.detectChanges();
      return;
    }
    if (!this.isOutOfCombat) {
      this.showBanner('⚔️ Defeat all enemies in this room before teleporting!');
      this.cdr.detectChanges();
      return;
    }
    if (!this.canTeleportTo(target)) {
      this.showBanner('🔒 Can only teleport to visited rooms or rooms next to them!');
      this.safeSfx(() => this.sfx.playJump(), 40);
      this.cdr.detectChanges();
      return;
    }

    this.currentRoom = target;
    this.currentRoom.visited = true;
    this.shopOpen = false;
    this.shopPromptCooldown = 40;
    this.projectiles = [];
    this.slashes = [];
    this.arcs = [];
    this.playerX = ROOM_W * 0.5;
    this.playerY = ROOM_H - WALL_T - 30;
    this.invulnFrames = 36;
    this.mapExpanded = false;
    this.isPaused = false;
    invalidateRoomBgCache();
    this.refreshMinimapCache();

    if (target.kind === 'boss' && target.enemies.some((e) => e.isBoss)) {
      const b = target.enemies.find((e) => e.isBoss)!;
      this.showBanner(`⚠️ BOSS ROOM (#10): ${b.name}!`);
    } else {
      this.showBanner(`✨ Teleported to Room ${target.roomNumber ?? ''}/10`);
    }
    this.spawnHitParticles(this.playerX, this.playerY, '#38bdf8', 10);
    this.safeSfx(() => this.sfx.playMove(), 40);
    this.cdr.detectChanges();
    this.drawPlay();
  }

  // --- Floor Merchant Shop ---
  get currentShop(): FloorShopState | null {
    return this.currentRoom?.shop ?? null;
  }

  openShopModal(): void {
    if (this.phase !== 'play' || !this.currentShop) return;
    if (!this.isOutOfCombat) {
      this.showBanner('⚔️ Clear room enemies to use the Shop!');
      this.cdr.detectChanges();
      return;
    }
    this.shopOpen = true;
    this.shopMsg = '';
    this.gearOpen = false;
    this.mapExpanded = false;
    this.isMouseDown = false;
    this.keys.clear();
    this.safeSfx(() => this.sfx.playFlip(), 40);
    this.cdr.detectChanges();
  }

  closeShop(): void {
    this.shopOpen = false;
    this.shopMsg = '';
    this.shopPromptCooldown = 90;
    this.keys.clear();
    this.cdr.detectChanges();
  }

  buyShopEquipment(): void {
    const shop = this.currentShop;
    if (!shop || shop.itemPurchased) return;
    if (this.gold < shop.itemPrice) {
      this.shopMsg = `Need ${shop.itemPrice - this.gold} more 💎`;
      this.safeSfx(() => this.sfx.playJump(), 40);
      this.cdr.detectChanges();
      return;
    }
    const item = shop.item;
    if (!this.equipped[item.slot]) {
      const prevMax = this.totalMaxHp;
      this.equipped[item.slot] = item;
      const diff = this.totalMaxHp - prevMax;
      if (diff > 0) this.hp = Math.min(this.totalMaxHp, this.hp + diff);
      this.shopMsg = `Equipped ${item.name}!`;
    } else if (this.backpack.length < this.maxBackpack) {
      this.backpack.push(item);
      this.shopMsg = `${item.name} added to your bag (🎒 to equip).`;
    } else {
      this.shopMsg = 'Backpack full! Equip or salvage an item first.';
      this.cdr.detectChanges();
      return;
    }
    this.gold -= shop.itemPrice;
    shop.itemPurchased = true;
    this.addFloatingText(this.playerX, this.playerY - 28, `Bought ${item.name}!`, RARITY_INFO[item.rarity].color, true);
    this.spawnHitParticles(this.playerX, this.playerY, '#fde047', 10);
    this.saveProgress(false);
    this.safeSfx(() => this.sfx.playPowerUp(), 40);
    this.cdr.detectChanges();
  }

  buyShopHeal(): void {
    const shop = this.currentShop;
    if (!shop || shop.healPurchased) return;
    if (this.hp >= this.totalMaxHp) {
      this.shopMsg = 'You are already at full health!';
      this.cdr.detectChanges();
      return;
    }
    if (this.gold < shop.healPrice) {
      this.shopMsg = `Need ${shop.healPrice - this.gold} more 💎`;
      this.safeSfx(() => this.sfx.playJump(), 40);
      this.cdr.detectChanges();
      return;
    }
    this.gold -= shop.healPrice;
    shop.healPurchased = true;
    const before = this.hp;
    this.hp = Math.min(this.totalMaxHp, this.hp + shop.healAmount);
    this.shopMsg = `Restored ${this.hp - before} HP!`;
    this.addFloatingText(this.playerX, this.playerY - 28, `+${this.hp - before} HP`, '#4ade80', true);
    this.spawnHitParticles(this.playerX, this.playerY, '#4ade80', 10);
    this.saveProgress(false);
    this.safeSfx(() => this.sfx.playPowerUp(), 40);
    this.cdr.detectChanges();
  }

  // --- Character Creation ---
  randomizeCharacter(): void {
    const pick = <T>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];
    this.appearance = {
      name: pick(HERO_NAMES),
      skinColor: pick(this.skinTones),
      hairStyle: pick(this.hairStyles).id,
      hairColor: pick(this.hairColors),
      eyeColor: pick(this.eyeColors),
      tunicColor: pick(this.tunicColors),
      starterClass: pick(this.starterClasses).id
    };
    this.safeSfx(() => this.sfx.playClick(), 40);
    this.drawCreatorPreview();
  }

  startAdventure(): void {
    if (!this.appearance.name.trim()) {
      this.appearance.name = 'Rowan';
    }
    this.totalRuns = this.userData.incrementStat('roguePlayed');
    this.kills = 0;
    this.bossesSlain = 0;
    this.finalBossTriggered = false;
    this.gold = 0;
    this.shopOpen = false;
    this.shopMsg = '';
    this.playerBurnTicks = 0;
    this.playerPoisonTicks = 0;
    this.dashCooldown = 0;
    this.dashFrames = 0;
    this.deathReason = '';
    this.backpack = [];
    this.selectedItem = null;
    this.isPaused = false;
    this.gearOpen = false;
    this.saveStatusMsg = '';
    this.equipped = {
      weapon: createStarterWeapon(this.appearance.starterClass),
      armor: null,
      hat: null,
      ring: null
    };
    this.baseMaxHp = 105;
    this.hp = this.totalMaxHp;
    this.phase = 'play';
    this.enterFloor(1);
    this.cdr.detectChanges();
    this.drawPlay();
    this.saveProgress(false);
    this.safeSfx(() => this.sfx.playPowerUp(), 40);
  }

  returnToCreator(): void {
    if (this.phase === 'play') {
      this.saveProgress(false);
    }
    this.keys.clear();
    this.isMouseDown = false;
    this.isPaused = false;
    this.gearOpen = false;
    this.savedRunSummary = this.readSavedRunSummary();
    this.music.stop();
    this.phase = 'create';
    this.cdr.detectChanges();
    this.drawCreatorPreview();
  }

  private enterFloor(floor: 1 | 2 | 3): void {
    this.currentFloor = floor;
    this.rooms = generateFloorDungeon(floor);
    this.currentRoom = this.rooms.get('0,0')!;
    this.currentRoom.visited = true;
    this.playerX = ROOM_W * 0.5;
    this.playerY = ROOM_H * 0.64;
    this.projectiles = [];
    this.slashes = [];
    this.arcs = [];
    this.particles = [];
    this.floatingTexts = [];
    this.portalCooldown = 45;
    this.chugUsedThisFloor = false;
    this.comboStep = 0;
    this.comboResetTicks = 0;
    invalidateRoomBgCache();
    this.refreshMinimapCache();
    this.music.start(floor);
    this.showBanner(`Floor ${floor}: ${FLOOR_THEMES[floor].name}`);
    this.uiDirty = true;
  }

  private showBanner(msg: string): void {
    this.bannerText = msg;
    this.bannerTimer = 135;
    this.uiDirty = true;
  }

  // --- Inventory & Equipment ---
  inspectItem(item: RogueItem | null, fromEquipped: boolean): void {
    if (!item) return;
    this.selectedItem = item;
    this.selectedFromEquipped = fromEquipped;
    this.safeSfx(() => this.sfx.playClick(), 40);
  }

  equipSelected(): void {
    if (!this.selectedItem || this.selectedFromEquipped) return;
    const item = this.selectedItem;
    const idx = this.backpack.findIndex((b) => b.id === item.id);
    if (idx === -1) return;

    const prevMax = this.totalMaxHp;
    const old = this.equipped[item.slot];
    this.equipped[item.slot] = item;
    this.backpack.splice(idx, 1);
    if (old) {
      this.backpack.push(old);
    }
    const hpDiff = this.totalMaxHp - prevMax;
    if (hpDiff > 0) this.hp = Math.min(this.totalMaxHp, this.hp + hpDiff);
    this.hp = Math.min(this.hp, this.totalMaxHp);
    this.selectedItem = item;
    this.selectedFromEquipped = true;
    this.saveProgress(false);
    this.safeSfx(() => this.sfx.playPowerUp(), 50);
  }

  salvageSelected(): void {
    if (!this.selectedItem || this.selectedFromEquipped) return;
    const idx = this.backpack.findIndex((b) => b.id === this.selectedItem!.id);
    if (idx === -1) return;
    this.backpack.splice(idx, 1);
    this.selectedItem = null;
    const heal = 8;
    this.hp = Math.min(this.totalMaxHp, this.hp + heal);
    this.addFloatingText(this.playerX, this.playerY - 24, `+${heal} HP (Salvage)`, '#4ade80', false);
    this.saveProgress(false);
    this.safeSfx(() => this.sfx.playScore(), 50);
  }

  getComparedEquipped(item: RogueItem): RogueItem | null {
    if (this.selectedFromEquipped) return null;
    return this.equipped[item.slot];
  }

  // --- Input Handling ---
  @HostListener('window:keydown', ['$event'])
  onKeyDown(e: KeyboardEvent): void {
    if (this.phase !== 'play') return;
    const tag = (e.target as HTMLElement | null)?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;

    const k = e.key.toLowerCase();
    if (k === 'escape' || k === 'p') {
      e.preventDefault();
      if (this.shopOpen) {
        this.closeShop();
      } else if (this.mapExpanded && k === 'escape') {
        this.mapExpanded = false;
        this.cdr.detectChanges();
      } else if (this.gearOpen && k === 'escape') {
        this.gearOpen = false;
        this.cdr.detectChanges();
      } else {
        this.togglePause();
      }
      return;
    }
    if (k === 'm') {
      e.preventDefault();
      this.toggleMapModal();
      return;
    }
    if (k === 'i' || k === 'b') {
      e.preventDefault();
      this.toggleGearDrawer();
      return;
    }
    if (k === ' ') {
      e.preventDefault();
      this.tryDash();
      return;
    }
    if (this.isPaused || this.mapExpanded || this.shopOpen) return;

    if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
      e.preventDefault();
      this.keys.add(k);
    }
  }

  @HostListener('window:keyup', ['$event'])
  onKeyUp(e: KeyboardEvent): void {
    this.keys.delete(e.key.toLowerCase());
  }

  @HostListener('window:mouseup')
  onWindowMouseUp(): void {
    this.isMouseDown = false;
  }

  onCanvasPointerMove(e: PointerEvent): void {
    if (this.isPaused) return;
    const canvas = this.gameCanvasRef?.nativeElement;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    this.mouseX = ((e.clientX - rect.left) / rect.width) * ROOM_W;
    this.mouseY = ((e.clientY - rect.top) / rect.height) * ROOM_H;
    this.aimAngle = Math.atan2(this.mouseY - this.playerY, this.mouseX - this.playerX);
    if (Math.abs(Math.cos(this.aimAngle)) > 0.15) {
      this.playerFacing = Math.cos(this.aimAngle) >= 0 ? 1 : -1;
    }
  }

  onCanvasPointerDown(e: PointerEvent): void {
    if (this.phase !== 'play' || this.isPaused || this.shopOpen) return;
    if (this.gearOpen) {
      this.gearOpen = false;
      this.cdr.detectChanges();
    }
    this.onCanvasPointerMove(e);
    if (e.button === 2) {
      this.triggerClassAbility();
      return;
    }
    this.isMouseDown = true;
    this.tryPlayerAttack();
  }

  onCanvasRightClick(e: MouseEvent): void {
    e.preventDefault();
  }

  triggerClassAbility(): void {
    if (this.phase !== 'play' || this.isPaused || this.shopOpen) return;
    const cls = this.appearance.starterClass;

    if (cls === 'swordsman') {
      if (this.abilityCooldown > 0) return;
      this.blockActiveTicks = 90; // 1.5s front block
      this.abilityCooldown = 300; // 5s cooldown
      this.addFloatingText(this.playerX, this.playerY - 26, '🛡️ BLOCK!', '#38bdf8', true);
      this.safeSfx(() => this.sfx.playPowerUp(), 40);
      this.uiDirty = true;
    } else if (cls === 'lancer') {
      if (this.abilityCooldown > 0) return;
      this.abilityCooldown = 600; // 10s cooldown
      for (const en of this.currentRoom.enemies) {
        en.stunTicks = Math.max(en.stunTicks ?? 0, 120); // 2s stun
        this.spawnHitParticles(en.x, en.y, '#fde047', 6);
      }
      this.addFloatingText(this.playerX, this.playerY - 28, '☀️ SUN FLARE!', '#fde047', true);
      this.shakeFrames = 8;
      this.safeSfx(() => this.sfx.playWin(), 40);
      this.uiDirty = true;
    } else if (cls === 'berserker') {
      if (this.chugUsedThisFloor || this.hp >= this.totalMaxHp) return;
      this.chugUsedThisFloor = true;
      const heal = Math.min(20, this.totalMaxHp - this.hp);
      this.hp += heal;
      this.addFloatingText(this.playerX, this.playerY - 28, `🍺 CHUG +${heal} HP!`, '#4ade80', true);
      this.spawnHitParticles(this.playerX, this.playerY, '#4ade80', 10);
      this.safeSfx(() => this.sfx.playPowerUp(), 40);
      this.uiDirty = true;
    } else if (cls === 'battlemage') {
      if (this.abilityCooldown > 0 || this.mageCharged) return;
      this.mageCharged = true;
      this.abilityCooldown = 300; // 5s cooldown
      this.addFloatingText(this.playerX, this.playerY - 28, '⚡ CHARGED 2x!', '#c084fc', true);
      this.spawnHitParticles(this.playerX, this.playerY, '#c084fc', 8);
      this.safeSfx(() => this.sfx.playPowerUp(), 40);
      this.uiDirty = true;
    }
  }

  pressVirtualKey(key: string, down: boolean): void {
    if (down) this.keys.add(key);
    else this.keys.delete(key);
  }

  triggerMobileAttack(): void {
    if (this.phase !== 'play' || this.isPaused) return;
    let nearest: EnemyEntity | null = null;
    let bestD = 9999;
    for (const en of this.currentRoom?.enemies ?? []) {
      const d = Math.hypot(en.x - this.playerX, en.y - this.playerY);
      if (d < bestD) {
        bestD = d;
        nearest = en;
      }
    }
    if (nearest) {
      this.aimAngle = Math.atan2(nearest.y - this.playerY, nearest.x - this.playerX);
      this.playerFacing = Math.cos(this.aimAngle) >= 0 ? 1 : -1;
    }
    this.tryPlayerAttack();
  }

  // --- Immortal Game Loop (Runs Outside Angular Zone) ---
  private loop = (): void => {
    this.animId = requestAnimationFrame(this.loop);
    try {
      this.tick++;

      if (this.phase === 'create') {
        this.drawCreatorPreview();
      } else if (this.phase === 'play') {
        if (!this.isPaused && !this.mapExpanded && !this.shopOpen) {
          this.updatePlay();
        }
        this.drawPlay();
        if (this.uiDirty && this.tick - this.lastUiSyncTick >= 6) {
          this.uiDirty = false;
          this.lastUiSyncTick = this.tick;
          this.cdr.detectChanges();
        }
      }
    } catch {
      // Safeguard so the rAF loop can never terminate unexpectedly
    }
  };

  private drawCreatorPreview(): void {
    const canvas = this.previewCanvasRef?.nativeElement;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const cw = canvas.width || 210;
    const ch = canvas.height || 210;
    ctx.clearRect(0, 0, cw, ch);

    ctx.fillStyle = '#7dd3fc';
    ctx.fillRect(0, 0, cw, ch * 0.63);
    ctx.fillStyle = '#65a30d';
    ctx.fillRect(0, ch * 0.63, cw, ch * 0.37);
    ctx.fillStyle = '#4d7c0f';
    ctx.fillRect(0, ch * 0.63, cw, 5);

    if (!this.previewWeaponCache || this.previewWeaponCache.cls !== this.appearance.starterClass) {
      this.previewWeaponCache = {
        cls: this.appearance.starterClass,
        item: createStarterWeapon(this.appearance.starterClass)
      };
    }

    drawHeroSprite(
      ctx,
      {
        x: cw * 0.5,
        y: ch * 0.66,
        facing: 1,
        aimAngle: -0.25 + Math.sin(this.tick * 0.04) * 0.12,
        walkPhase: this.tick * 0.1,
        isMoving: false,
        swingProgress: 0,
        hitFlash: 0,
        appearance: this.appearance,
        equipped: { weapon: this.previewWeaponCache.item, armor: null, hat: null, ring: null }
      },
      this.tick,
      2.5
    );
  }

  private updatePlay(): void {
    if (!this.currentRoom) return;
    if (this.bannerTimer > 0) {
      this.bannerTimer--;
      if (this.bannerTimer === 0) this.uiDirty = true;
    }
    if (this.attackCooldown > 0) this.attackCooldown--;
    if (this.swingFrames > 0) this.swingFrames--;
    if (this.playerHitFlash > 0) this.playerHitFlash--;
    if (this.invulnFrames > 0) this.invulnFrames--;
    if (this.portalCooldown > 0) this.portalCooldown--;
    if (this.shakeFrames > 0) this.shakeFrames--;
    if (this.shopPromptCooldown > 0) this.shopPromptCooldown--;
    if (this.dashCooldown > 0) {
      this.dashCooldown--;
      if (this.dashCooldown % 10 === 0 || this.dashCooldown === 0) this.uiDirty = true;
    }
    if (this.abilityCooldown > 0) {
      this.abilityCooldown--;
      if (this.abilityCooldown % 10 === 0 || this.abilityCooldown === 0) this.uiDirty = true;
    }
    if (this.blockActiveTicks > 0) {
      this.blockActiveTicks--;
      if (this.blockActiveTicks === 0) this.uiDirty = true;
    }
    if (this.comboResetTicks > 0) {
      this.comboResetTicks--;
      if (this.comboResetTicks === 0) this.comboStep = 0;
    }

    // Passive HP Regeneration
    const regen = this.getEffectSum('regen');
    if (regen > 0 && this.hp < this.totalMaxHp && this.currentRoom.enemies.length > 0) {
      this.regenAccum += regen / 60;
      if (this.regenAccum >= 1) {
        const gain = Math.floor(this.regenAccum);
        this.regenAccum -= gain;
        this.hp = Math.min(this.totalMaxHp, this.hp + gain);
        this.uiDirty = true;
      }
    }

    // Trap Burn / Poison DoT on player
    if (this.playerBurnTicks > 0) {
      this.playerBurnTicks--;
      if (this.playerBurnTicks % 30 === 0) {
        this.applyTrapDot(4, '#fb923c', 'Burn');
        if (this.phase !== 'play') return;
      }
    }
    if (this.playerPoisonTicks > 0) {
      this.playerPoisonTicks--;
      if (this.playerPoisonTicks % 30 === 0) {
        this.applyTrapDot(3, '#4ade80', 'Poison');
        if (this.phase !== 'play') return;
      }
    }

    if (this.isMouseDown && this.attackCooldown <= 0) {
      this.tryPlayerAttack();
    }

    // 1. Player Dash (Q) or WASD / Arrow movement
    if (this.dashFrames > 0) {
      this.dashFrames--;
      this.movePlayerWithCollisions(this.dashVx, this.dashVy);
      this.spawnHitParticles(this.playerX, this.playerY + 6, '#bae6fd', 1);
      this.isMoving = true;
    } else {
      let mx = 0;
      let my = 0;
      if (this.keys.has('a') || this.keys.has('arrowleft')) mx -= 1;
      if (this.keys.has('d') || this.keys.has('arrowright')) mx += 1;
      if (this.keys.has('w') || this.keys.has('arrowup')) my -= 1;
      if (this.keys.has('s') || this.keys.has('arrowdown')) my += 1;

      if (mx !== 0 || my !== 0) {
        const len = Math.hypot(mx, my);
        const spd = 3.7 * (1 + this.totalMoveSpeedPct / 100);
        const vx = (mx / len) * spd;
        const vy = (my / len) * spd;
        this.movePlayerWithCollisions(vx, vy);
        this.walkPhase += 0.24;
        this.isMoving = true;
        if (!this.isMouseDown && Math.abs(mx) > 0.1) {
          this.playerFacing = mx > 0 ? 1 : -1;
        }
      } else {
        this.isMoving = false;
      }
    }

    // 2. Door Transitions when room is cleared
    if (this.currentRoom.enemies.length === 0) {
      this.currentRoom.cleared = true;
      this.checkDoorTransition();
    }

    // 3. Floor Descent Portal in Boss Room (no post-boss healing)
    if (this.currentRoom.portalActive && this.portalCooldown <= 0) {
      if (Math.hypot(this.playerX - ROOM_W * 0.5, this.playerY - ROOM_H * 0.5) < 34) {
        if (this.currentFloor < 3) {
          this.enterFloor((this.currentFloor + 1) as 2 | 3);
          this.saveProgress(false);
          this.safeSfx(() => this.sfx.playPowerUp(), 40);
          this.cdr.detectChanges();
          return;
        } else {
          this.phase = 'victory';
          this.totalWins = this.userData.incrementStat('rogueWins');
          this.clearSavedRun();
          this.safeSfx(() => this.sfx.playWin(), 40);
          this.cdr.detectChanges();
          return;
        }
      }
    }

    // 3b. Merchant shop: step onto the rug in front of the stall (out of combat)
    const shop = this.currentRoom.shop;
    if (shop && this.currentRoom.enemies.length === 0 && this.shopPromptCooldown <= 0) {
      if (Math.hypot(this.playerX - shop.x, this.playerY - (shop.y + 48)) < 40) {
        this.openShopModal();
        return;
      }
    }

    // 3c. Rare Random Event Rooms
    this.updateRoomEvent();

    // 4. Open Chests
    for (const ch of this.currentRoom.chests) {
      if (!ch.opened && Math.hypot(this.playerX - ch.x, this.playerY - ch.y) < 42) {
        this.openChest(ch);
      }
    }

    // 5. Ground Drops pickup
    for (let i = this.currentRoom.drops.length - 1; i >= 0; i--) {
      const dr = this.currentRoom.drops[i];
      dr.x = Math.max(WALL_T + 20, Math.min(ROOM_W - WALL_T - 20, dr.x + dr.vx));
      dr.y = Math.max(WALL_T + 20, Math.min(ROOM_H - WALL_T - 20, dr.y + dr.vy));
      dr.vx *= 0.86;
      dr.vy *= 0.86;

      // Gold jewels gently magnet toward the hero
      if (dr.kind === 'gold') {
        const gd = Math.hypot(this.playerX - dr.x, this.playerY - dr.y);
        if (gd < 80 && gd > 1) {
          const pull = 2.6 * (1 - gd / 80) + 0.6;
          dr.x += ((this.playerX - dr.x) / gd) * pull;
          dr.y += ((this.playerY - dr.y) / gd) * pull;
        }
        if (gd < 24) {
          const amt = dr.goldAmount ?? 5;
          this.gold += amt;
          this.addFloatingText(this.playerX, this.playerY - 28, `+${amt} 💎`, '#fde047', false);
          this.currentRoom.drops.splice(i, 1);
          this.uiDirty = true;
          this.safeSfx(() => this.sfx.playScore(), 60);
        }
        continue;
      }

      if (Math.hypot(this.playerX - dr.x, this.playerY - dr.y) < 30 && Math.hypot(dr.vx, dr.vy) < 0.8) {
        if (dr.kind === 'heart') {
          const heal = dr.healAmount ?? 20;
          this.hp = Math.min(this.totalMaxHp, this.hp + heal);
          this.addFloatingText(this.playerX, this.playerY - 20, `+${heal} HP`, '#4ade80', false);
          this.currentRoom.drops.splice(i, 1);
          this.uiDirty = true;
          this.safeSfx(() => this.sfx.playScore(), 60);
        } else if (dr.item) {
          const item = dr.item;
          if (!this.equipped[item.slot]) {
            const prevMax = this.totalMaxHp;
            this.equipped[item.slot] = item;
            this.hp = Math.min(this.totalMaxHp, this.hp + Math.max(0, this.totalMaxHp - prevMax));
            this.addFloatingText(this.playerX, this.playerY - 26, `Equipped ${item.name}!`, RARITY_INFO[item.rarity].color, true);
            this.currentRoom.drops.splice(i, 1);
            this.uiDirty = true;
            this.safeSfx(() => this.sfx.playPowerUp(), 60);
          } else if (this.backpack.length < this.maxBackpack) {
            this.backpack.push(item);
            this.addFloatingText(this.playerX, this.playerY - 24, `+ ${item.name}`, RARITY_INFO[item.rarity].color, false);
            this.currentRoom.drops.splice(i, 1);
            this.uiDirty = true;
            this.safeSfx(() => this.sfx.playFlip(), 60);
          }
        }
      }
    }

    // 6. Enemies, Hazards & Projectiles
    this.updateHazards();
    if (this.phase !== 'play') return;
    this.updateEnemies();
    this.updateProjectiles();

    // 7. Update VFX
    for (let i = this.slashes.length - 1; i >= 0; i--) {
      this.slashes[i].life++;
      if (this.slashes[i].life >= this.slashes[i].maxLife) this.slashes.splice(i, 1);
    }
    for (let i = this.arcs.length - 1; i >= 0; i--) {
      this.arcs[i].life--;
      if (this.arcs[i].life <= 0) this.arcs.splice(i, 1);
    }
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.life++;
      if (p.life >= p.maxLife) this.particles.splice(i, 1);
    }
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.y += ft.vy;
      ft.life++;
      if (ft.life >= ft.maxLife) this.floatingTexts.splice(i, 1);
    }
  }

  private movePlayerWithCollisions(vx: number, vy: number): void {
    const r = 15;
    const locked = this.currentRoom.enemies.length > 0;
    const cx = ROOM_W * 0.5;
    const cy = ROOM_H * 0.5;

    const canOccupy = (nx: number, ny: number): boolean => {
      const inNorthDoor = !locked && this.currentRoom.doors.n && Math.abs(nx - cx) < DOOR_HALF - 10;
      const inSouthDoor = !locked && this.currentRoom.doors.s && Math.abs(nx - cx) < DOOR_HALF - 10;
      const inWestDoor = !locked && this.currentRoom.doors.w && Math.abs(ny - cy) < DOOR_HALF - 10;
      const inEastDoor = !locked && this.currentRoom.doors.e && Math.abs(ny - cy) < DOOR_HALF - 10;

      if (!inWestDoor && nx - r < WALL_T) return false;
      if (!inEastDoor && nx + r > ROOM_W - WALL_T) return false;
      if (!inNorthDoor && ny - r < WALL_T) return false;
      if (!inSouthDoor && ny + r > ROOM_H - WALL_T) return false;

      for (const o of this.currentRoom.obstacles) {
        if (nx + r > o.x && nx - r < o.x + o.w && ny + r > o.y && ny - r < o.y + o.h) {
          return false;
        }
      }
      const shop = this.currentRoom.shop;
      if (shop) {
        if (nx + r > shop.x - 60 && nx - r < shop.x + 60 && ny + r > shop.y - 70 && ny - r < shop.y + 20) {
          return false;
        }
      }
      return true;
    };

    if (canOccupy(this.playerX + vx, this.playerY)) this.playerX += vx;
    if (canOccupy(this.playerX, this.playerY + vy)) this.playerY += vy;
  }

  private checkDoorTransition(): void {
    let dx = 0;
    let dy = 0;
    if (this.currentRoom.doors.n && this.playerY < WALL_T - 4) dy = -1;
    else if (this.currentRoom.doors.s && this.playerY > ROOM_H - WALL_T + 4) dy = 1;
    else if (this.currentRoom.doors.w && this.playerX < WALL_T - 4) dx = -1;
    else if (this.currentRoom.doors.e && this.playerX > ROOM_W - WALL_T + 4) dx = 1;

    if (dx === 0 && dy === 0) return;
    const next = this.rooms.get(`${this.currentRoom.gx + dx},${this.currentRoom.gy + dy}`);
    if (!next) return;

    this.currentRoom = next;
    this.currentRoom.visited = true;
    this.shopOpen = false;
    this.shopPromptCooldown = 30;
    this.projectiles = [];
    this.slashes = [];
    this.arcs = [];
    invalidateRoomBgCache();
    this.refreshMinimapCache();

    if (dy === -1) {
      this.playerX = ROOM_W * 0.5;
      this.playerY = ROOM_H - WALL_T - 26;
    } else if (dy === 1) {
      this.playerX = ROOM_W * 0.5;
      this.playerY = WALL_T + 26;
    } else if (dx === -1) {
      this.playerX = ROOM_W - WALL_T - 26;
      this.playerY = ROOM_H * 0.5;
    } else if (dx === 1) {
      this.playerX = WALL_T + 26;
      this.playerY = ROOM_H * 0.5;
    }

    if (next.kind === 'boss' && next.enemies.some((e) => e.isBoss)) {
      const b = next.enemies.find((e) => e.isBoss)!;
      this.showBanner(`⚠️ BOSS: ${b.name}!`);
    }
    this.uiDirty = true;
    this.safeSfx(() => this.sfx.playMove(), 60);
    this.cdr.detectChanges();
  }

  // --- Player Weapon Attack ---
  private tryPlayerAttack(): void {
    if (this.attackCooldown > 0 || !this.currentRoom) return;
    const weapon = this.equipped.weapon;
    const wType = weapon?.weaponType ?? 'sword';

    const baseFrames = wType === 'dagger' ? 14 : wType === 'axe' ? 26 : wType === 'wand' ? 20 : 19;
    const cd = Math.max(8, Math.round(baseFrames / (1 + this.totalAtkSpeedPct / 100)));
    this.attackCooldown = cd;
    this.swingMaxFrames = Math.min(16, cd);
    this.swingFrames = this.swingMaxFrames;

    const cleaveBonus = this.getEffectSum('cleave') / 100;
    const chargeMult = this.mageCharged ? 2 : 1;
    if (this.mageCharged) {
      this.mageCharged = false;
      this.uiDirty = true;
    }

    if (wType === 'wand') {
      this.safeSfx(() => this.sfx.playClick(), 70);
      const bolts = cleaveBonus >= 0.2 ? [-0.16, 0.16] : [0];
      if (cleaveBonus >= 0.45) bolts.push(0);
      for (const offset of bolts) {
        if (this.projectiles.length >= MAX_PROJECTILES) break;
        const a = this.aimAngle + offset;
        this.projectiles.push({
          x: this.playerX + Math.cos(a) * 18,
          y: this.playerY + Math.sin(a) * 18,
          vx: Math.cos(a) * 7.6,
          vy: Math.sin(a) * 7.6,
          radius: chargeMult > 1 ? 9 : 6.5,
          fromPlayer: true,
          dmg: this.totalAtk * chargeMult,
          color: chargeMult > 1 ? '#fde047' : (weapon?.accent ?? '#c084fc'),
          coreColor: '#ffffff',
          life: 65,
          pierce: cleaveBonus >= 0.35 ? 1 : 0
        });
      }
      return;
    }

    // Swordsman 3-move combo
    let comboDmgMult = 1;
    let comboReachMult = 1;
    let comboArcMult = 1;
    let comboKbMult = 1;
    if (this.appearance.starterClass === 'swordsman') {
      const step = this.comboStep;
      if (step === 1) {
        comboDmgMult = 1.15;
        comboReachMult = 1.08;
        comboArcMult = 1.15;
      } else if (step === 2) {
        comboDmgMult = 1.55;
        comboReachMult = 1.25;
        comboArcMult = 1.35;
        comboKbMult = 1.55;
        this.addFloatingText(this.playerX, this.playerY - 26, '⚔️ COMBO x3!', '#fde047', true);
      }
      this.comboStep = (this.comboStep + 1) % 3;
      this.comboResetTicks = 48;
    }

    const reach =
      (wType === 'spear' ? 92 : wType === 'axe' ? 76 : wType === 'dagger' ? 56 : 70) *
      (1 + cleaveBonus * 0.45) *
      comboReachMult;
    const arcSpan =
      (wType === 'spear' ? 0.62 : wType === 'axe' ? 2.15 : wType === 'dagger' ? 1.25 : 1.65) *
      (1 + cleaveBonus * 0.4) *
      comboArcMult;

    this.slashes.push({
      x: this.playerX,
      y: this.playerY,
      angle: this.aimAngle,
      arcSpan,
      reach,
      color: weapon?.color ?? '#f8fafc',
      accent: comboDmgMult > 1.3 ? '#38bdf8' : (weapon?.accent ?? '#fbbf24'),
      life: 0,
      maxLife: 10,
      isThrust: wType === 'spear'
    });

    let hitAny = false;
    for (const en of [...this.currentRoom.enemies]) {
      const dx = en.x - this.playerX;
      const dy = en.y - this.playerY;
      const dist = Math.hypot(dx, dy);
      if (dist > reach + en.radius) continue;

      const rawDiff = Math.atan2(dy, dx) - this.aimAngle;
      const diff = Math.atan2(Math.sin(rawDiff), Math.cos(rawDiff));

      if (Math.abs(diff) <= arcSpan * 0.55 || dist < en.radius + 16) {
        hitAny = true;
        const kb = (wType === 'axe' ? 28 : wType === 'spear' ? 12.5 : 10.5) * comboKbMult;
        this.applyPlayerHitToEnemy(
          en,
          Math.round(this.totalAtk * comboDmgMult * chargeMult),
          Math.atan2(dy, dx),
          kb
        );
      }
    }

    // Play either impact crunch OR air woosh — never both in the same frame!
    if (hitAny) {
      this.safeSfx(() => this.sfx.playCrunch(), 85);
    } else {
      this.safeSfx(() => this.sfx.playWoosh(), 85);
    }
  }

  private applyPlayerHitToEnemy(
    en: EnemyEntity,
    rawDmg: number,
    hitAngle: number,
    knockback: number,
    allowChain = true
  ): void {
    const isCrit = Math.random() * 100 < this.totalCritPct;
    const dmg = Math.max(1, Math.round(rawDmg * (isCrit ? 1.9 : 1) * (0.92 + Math.random() * 0.16)));

    en.hp -= dmg;
    en.hitFlash = 7;
    if (en.isBoss) this.uiDirty = true;

    const kbMult = en.isBoss ? 0.35 : 1;
    en.knockVx += Math.cos(hitAngle) * knockback * kbMult;
    en.knockVy += Math.sin(hitAngle) * knockback * kbMult;

    this.addFloatingText(
      en.x,
      en.y - en.radius - 6,
      isCrit ? `CRIT! -${dmg}` : `-${dmg}`,
      isCrit ? '#fde047' : '#ffffff',
      isCrit
    );
    if (isCrit) this.shakeFrames = 4;
    this.spawnHitParticles(en.x, en.y, isCrit ? '#fde047' : '#f87171', 4);

    const lifesteal = this.getEffectSum('lifesteal');
    if (lifesteal > 0 && this.hp < this.totalMaxHp && this.equipped.weapon?.weaponType !== 'wand') {
      const heal = Math.max(1, Math.floor((dmg * lifesteal) / 100));
      if (Math.random() < 0.3) {
        this.hp = Math.min(this.totalMaxHp, this.hp + heal);
        this.addFloatingText(this.playerX, this.playerY - 22, `+${heal}`, '#4ade80', false);
        this.uiDirty = true;
      }
    }

    const burn = this.getEffectSum('burn');
    if (burn > 0) {
      en.burnTicks = 180;
      en.burnDmg = burn;
    }

    const poison = this.getEffectSum('poison');
    if (poison > 0) {
      en.poisonTicks = 240;
      en.poisonDmg = poison;
    }

    const frost = this.getEffectSum('frost');
    if (frost > 0) {
      en.frostTicks = 150;
    }

    const lightning = this.getEffectSum('lightning');
    if (lightning > 0 && allowChain) {
      const other = this.currentRoom.enemies.find(
        (o) => o !== en && o.hp > 0 && Math.hypot(o.x - en.x, o.y - en.y) < 175
      );
      if (other) {
        this.arcs.push({ x1: en.x, y1: en.y, x2: other.x, y2: other.y, life: 8 });
        this.applyPlayerHitToEnemy(other, lightning, 0, 1.5, false);
      }
    }

    if (en.hp <= 0) {
      this.handleEnemyDeath(en);
    }
  }

  private handleEnemyDeath(en: EnemyEntity): void {
    const idx = this.currentRoom.enemies.indexOf(en);
    if (idx === -1) return;
    this.currentRoom.enemies.splice(idx, 1);
    this.kills++;
    this.uiDirty = true;
    this.spawnHitParticles(en.x, en.y, en.isBoss ? '#fbbf24' : '#cbd5e1', en.isBoss ? 14 : 6);

    if (this.currentRoom.enemies.length === 0) {
      // Doors just unlocked -> refresh cached background
      invalidateRoomBgCache();
      if (
        this.currentRoom.kind === 'boss' &&
        !this.currentRoom.portalActive &&
        (this.currentFloor !== 3 || this.finalBossTriggered)
      ) {
        this.currentRoom.portalActive = true;
        this.portalCooldown = 50;
      }
    }

    // Gold jewel drops (currency for the floor shop)
    const jewelCount = en.isBoss ? 3 : 1;
    for (let j = 0; j < jewelCount; j++) {
      const amt = en.isBoss
        ? 15 + this.currentFloor * 5
        : 5 + this.currentFloor * 2 + Math.floor(Math.random() * 4);
      const a = Math.random() * Math.PI * 2;
      const s = en.isBoss ? 2.4 + Math.random() * 1.5 : 1.2 + Math.random() * 1.2;
      this.currentRoom.drops.push({
        id: makeUid('gold'),
        x: en.x,
        y: en.y,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s,
        bobPhase: Math.random() * 6,
        kind: 'gold',
        goldAmount: amt
      });
    }

    if (en.isBoss) {
      const isFloorBossRoom = this.currentRoom.kind === 'boss';
      if (isFloorBossRoom) {
        this.bossesSlain++;
        this.shakeFrames = 12;
        // Surprise Final Boss spawns after defeating the Floor 3 Boss!
        if (
          this.currentFloor === 3 &&
          this.currentRoom.enemies.length === 0 &&
          !this.finalBossTriggered &&
          !en.isFinalBoss
        ) {
          this.finalBossTriggered = true;
          this.projectiles = [];
          this.shakeFrames = 20;
          this.currentRoom.enemies.push(spawnFinalBoss(ROOM_W * 0.5, ROOM_H * 0.42));
          invalidateRoomBgCache();
          this.showBanner('👁️ SURPRISE FINAL BOSS: Aurelion, Abyssal Overlord!');
          this.saveProgress(false);
          this.safeSfx(() => this.sfx.playWin(), 40);
          this.cdr.detectChanges();
          return;
        }
        if (this.currentRoom.enemies.length === 0) {
          this.currentRoom.portalActive = true;
          this.portalCooldown = 50;
        }
      } else {
        this.shakeFrames = 8;
      }

      // Bosses / Mini-bosses drop a high-tier relic item (no healing)
      const bossItem = generateRandomItem(
        this.currentFloor,
        rollRarity(this.currentFloor, isFloorBossRoom ? 'boss' : 'rare_drop')
      );
      this.currentRoom.drops.push({
        id: makeUid('drop'),
        x: en.x,
        y: en.y,
        vx: -1.2,
        vy: -1.2,
        bobPhase: 0,
        kind: 'item',
        item: bossItem,
        isRareEnemyDrop: true
      });
      if (isFloorBossRoom) {
        this.showBanner(`${en.name} Defeated! Clear Room & Enter Portal!`);
      } else if (this.currentRoom.enemies.length === 0) {
        this.showBanner('⚔️ Twin Mini-Bosses Defeated!');
      }
      this.saveProgress(false);
      this.safeSfx(() => this.sfx.playWin(), 40);
      this.cdr.detectChanges();
      return;
    }

    // Very rare item drop from regular enemies (~3.5%); no health drops from enemies
    if (Math.random() < 0.035) {
      const rarity = rollRarity(this.currentFloor, 'rare_drop');
      const item = generateRandomItem(this.currentFloor, rarity);
      this.currentRoom.drops.push({
        id: makeUid('drop'),
        x: en.x,
        y: en.y,
        vx: (Math.random() - 0.5) * 3,
        vy: -2.2,
        bobPhase: Math.random() * 6,
        kind: 'item',
        item,
        isRareEnemyDrop: true
      });
      this.addFloatingText(en.x, en.y - 26, '★ RARE ITEM DROP!', '#fde047', true);
      this.safeSfx(() => this.sfx.playPowerUp(), 60);
    }
  }

  private openChest(ch: ChestEntity): void {
    ch.opened = true;
    const src = ch.tier === 'boss' ? 'boss' : 'chest';
    let rarity = rollRarity(this.currentFloor, src);
    if (ch.tier === 'gold' && rarity === 'common') rarity = 'rare';

    const item = generateRandomItem(this.currentFloor, rarity);
    this.currentRoom.drops.push({
      id: makeUid('drop'),
      x: ch.x,
      y: ch.y + 8,
      vx: (Math.random() - 0.5) * 3.2,
      vy: 2.8,
      bobPhase: 0,
      kind: 'item',
      item
    });
    this.spawnHitParticles(ch.x, ch.y, '#fde047', 10);
    this.saveProgress(false);
    this.safeSfx(() => this.sfx.playPowerUp(), 50);
  }

  // --- Enemy & 9-Boss AI ---
  private updateEnemies(): void {
    for (const en of [...this.currentRoom.enemies]) {
      if (en.hitFlash > 0) en.hitFlash--;

      if (en.burnTicks > 0) {
        en.burnTicks--;
        if (en.burnTicks % 30 === 0) {
          const d = Math.max(1, Math.round(en.burnDmg * 0.5));
          en.hp -= d;
          if (en.isBoss) this.uiDirty = true;
          this.addFloatingText(en.x - 8, en.y - en.radius, `-${d}`, '#fb923c', false);
          if (en.hp <= 0) {
            this.handleEnemyDeath(en);
            continue;
          }
        }
      }
      if (en.poisonTicks > 0) {
        en.poisonTicks--;
        if (en.poisonTicks % 30 === 0) {
          const d = Math.max(1, Math.round(en.poisonDmg * 0.5));
          en.hp -= d;
          if (en.isBoss) this.uiDirty = true;
          this.addFloatingText(en.x + 8, en.y - en.radius, `-${d}`, '#4ade80', false);
          if (en.hp <= 0) {
            this.handleEnemyDeath(en);
            continue;
          }
        }
      }
      if (en.frostTicks > 0) en.frostTicks--;
      if ((en.stunTicks ?? 0) > 0) {
        en.stunTicks!--;
        continue;
      }

      const slowMult = en.frostTicks > 0 ? 0.58 : 1;
      const dx = this.playerX - en.x;
      const dy = this.playerY - en.y;
      const dist = Math.hypot(dx, dy) || 1;
      en.facing = dx >= 0 ? 1 : -1;
      en.animPhase += 0.14 * slowMult;

      if (en.isBoss) {
        this.updateBossAI(en, dx, dy, dist, slowMult);
      } else {
        this.updateRegularEnemyAI(en, dx, dy, dist, slowMult);
      }

      const nx = en.x + en.vx * slowMult + en.knockVx;
      const ny = en.y + en.vy * slowMult + en.knockVy;
      en.knockVx *= 0.78;
      en.knockVy *= 0.78;
      const clampedX = Math.max(WALL_T + en.radius, Math.min(ROOM_W - WALL_T - en.radius, nx));
      const clampedY = Math.max(WALL_T + en.radius, Math.min(ROOM_H - WALL_T - en.radius, ny));
      const canStep = (tx: number, ty: number) => {
        if (en.isBoss || en.kind === 'spore_bat') return true;
        return !this.currentRoom.obstacles.some(
          (o) => tx + en.radius * 0.7 > o.x && tx - en.radius * 0.7 < o.x + o.w && ty + en.radius * 0.7 > o.y && ty - en.radius * 0.7 < o.y + o.h
        );
      };
      if (canStep(clampedX, en.y)) en.x = clampedX;
      if (canStep(en.x, clampedY)) en.y = clampedY;

      if (Math.hypot(this.playerX - en.x, this.playerY - en.y) < en.radius + 14) {
        this.damagePlayer(en.atk, en);
      }
    }
  }

  private updateRegularEnemyAI(
    en: EnemyEntity,
    dx: number,
    dy: number,
    dist: number,
    slowMult: number
  ): void {
    en.attackCooldown--;

    if (en.kind === 'skeleton_archer' || en.kind === 'fungal_shaman' || en.kind === 'inferno_imp') {
      const ideal = en.kind === 'inferno_imp' ? 150 : 195;
      if (dist > ideal + 25) {
        en.vx = (dx / dist) * en.speed;
        en.vy = (dy / dist) * en.speed;
      } else if (dist < ideal - 35) {
        en.vx = -(dx / dist) * en.speed * 0.8;
        en.vy = -(dy / dist) * en.speed * 0.8;
      } else {
        en.vx = (-dy / dist) * en.speed * 0.55;
        en.vy = (dx / dist) * en.speed * 0.55;
      }

      if (en.attackCooldown <= 0) {
        en.attackCooldown = Math.round((en.kind === 'inferno_imp' ? 78 : 98) / slowMult);
        const ang = Math.atan2(dy, dx);
        const col =
          en.kind === 'fungal_shaman' ? '#a855f7' : en.kind === 'inferno_imp' ? '#f97316' : '#e2e8f0';
        this.spawnEnemyShot(en.x, en.y, ang, 4.5, en.atk, col);
      }
    } else if (en.kind === 'spore_bat') {
      const wobble = Math.sin(this.tick * 0.12 + en.id) * 1.4;
      en.vx = (dx / dist) * en.speed + (-dy / dist) * wobble;
      en.vy = (dy / dist) * en.speed + (dx / dist) * wobble;
    } else {
      en.vx = (dx / dist) * en.speed;
      en.vy = (dy / dist) * en.speed;
      if (en.kind === 'crystal_golem' && en.attackCooldown <= 0) {
        en.attackCooldown = 140;
        for (let k = 0; k < 4; k++) {
          this.spawnEnemyShot(en.x, en.y, (k * Math.PI) / 2 + 0.4, 3.6, en.atk, '#38bdf8');
        }
      }
    }
  }

  private updateFinalBossAI(
    b: EnemyEntity,
    dx: number,
    dy: number,
    dist: number,
    slowMult: number
  ): void {
    const ratio = b.hp / b.maxHp;
    const nextPhase: 1 | 2 | 3 = ratio > 0.66 ? 1 : ratio > 0.33 ? 2 : 3;
    if ((b.bossPhase ?? 1) < nextPhase) {
      b.bossPhase = nextPhase;
      this.shakeFrames = 14;
      this.uiDirty = true;
      this.spawnHitParticles(b.x, b.y, nextPhase === 2 ? '#38bdf8' : '#fbbf24', 18);
      this.showBanner(
        nextPhase === 2
          ? '⚡ PHASE 2: ABYSSAL TEMPEST!'
          : '🔥 FINAL PHASE: APOCALYPSE BARRAGE!'
      );
      this.safeSfx(() => this.sfx.playPowerUp(), 40);
    }

    const phase = b.bossPhase ?? 1;

    if (b.specialState === 'dash') {
      b.vx = b.dashVx;
      b.vy = b.dashVy;
      b.specialTimer--;
      if (b.specialTimer % 6 === 0) {
        this.spawnEnemyShot(b.x, b.y, this.tick * 0.45, 4.4, b.atk, phase === 3 ? '#fbbf24' : '#38bdf8');
        this.spawnEnemyShot(b.x, b.y, this.tick * 0.45 + Math.PI, 4.4, b.atk, phase === 3 ? '#ef4444' : '#c084fc');
      }
      if (b.specialTimer <= 0) {
        b.specialState = 'idle';
        b.aiTimer = phase === 3 ? 65 : 90;
      }
      return;
    }

    // Sweeping orbit + pursuit
    const orbitSign = phase === 2 ? -1 : 1;
    const spd = b.speed * (phase === 1 ? 1 : phase === 2 ? 1.18 : 1.35);
    if (dist > 175) {
      b.vx = (dx / dist) * spd + (-dy / dist) * spd * 0.4 * orbitSign;
      b.vy = (dy / dist) * spd + (dx / dist) * spd * 0.4 * orbitSign;
    } else {
      b.vx = (-dy / dist) * spd * 0.85 * orbitSign;
      b.vy = (dx / dist) * spd * 0.85 * orbitSign;
    }

    // Continuous bullet-hell spiral streams
    b.attackCooldown--;
    if (b.attackCooldown <= 0) {
      const rate = phase === 1 ? 18 : phase === 2 ? 12 : 8;
      b.attackCooldown = Math.max(5, Math.round(rate / slowMult));
      const spin = this.tick * (phase === 1 ? 0.14 : phase === 2 ? 0.21 : 0.27);
      const arms = phase === 1 ? 4 : phase === 2 ? 5 : 6;
      const col1 = phase === 1 ? '#c084fc' : phase === 2 ? '#38bdf8' : '#f97316';
      for (let i = 0; i < arms; i++) {
        this.spawnEnemyShot(b.x, b.y, spin + (i * Math.PI * 2) / arms, 3.8 + phase * 0.35, Math.round(b.atk * 0.85), col1);
      }
      if (phase >= 2) {
        const rev = -this.tick * 0.18;
        for (let i = 0; i < 3; i++) {
          this.spawnEnemyShot(b.x, b.y, rev + (i * Math.PI * 2) / 3, 3.4 + phase * 0.3, Math.round(b.atk * 0.8), '#fbbf24');
        }
      }
    }

    // Periodic aimed shotgun fans + bullet-hell nova rings + dashes
    b.aiTimer--;
    if (b.aiTimer <= 0) {
      b.aiTimer = phase === 1 ? 75 : phase === 2 ? 58 : 44;
      const ang = Math.atan2(dy, dx);
      const fanCount = phase === 1 ? 5 : phase === 2 ? 7 : 9;
      for (let i = 0; i < fanCount; i++) {
        const off = (i - (fanCount - 1) / 2) * 0.16;
        this.spawnEnemyShot(b.x, b.y, ang + off, 5.2 + phase * 0.3, b.atk, '#ef4444');
      }
      if (phase >= 2 && Math.random() < 0.55) {
        b.specialState = 'dash';
        b.specialTimer = 20;
        b.dashVx = (dx / dist) * 7.2;
        b.dashVy = (dy / dist) * 7.2;
      } else {
        const ringN = phase === 1 ? 12 : phase === 2 ? 16 : 20;
        for (let k = 0; k < ringN; k++) {
          this.spawnEnemyShot(b.x, b.y, (k * Math.PI * 2) / ringN + this.tick * 0.05, 4.1, Math.round(b.atk * 0.9), '#e879f9');
        }
      }
    }
  }

  private updateBossAI(
    b: EnemyEntity,
    dx: number,
    dy: number,
    dist: number,
    slowMult: number
  ): void {
    if (b.isFinalBoss) {
      this.updateFinalBossAI(b, dx, dy, dist, slowMult);
      return;
    }
    if (b.specialState === 'windup') {
      b.vx = 0;
      b.vy = 0;
      b.specialTimer--;
      if (b.specialTimer <= 0) {
        this.executeBossSpecial(b, dx, dy, dist);
      }
      return;
    }

    if (b.specialState === 'dash' || b.specialState === 'spin') {
      b.vx = b.dashVx;
      b.vy = b.dashVy;
      b.specialTimer--;
      if (b.specialState === 'spin' && b.specialTimer % 10 === 0) {
        this.spawnEnemyShot(b.x, b.y, b.specialTimer * 0.7, 4.4, Math.round(b.atk * 0.8), '#fbbf24');
      }
      if (b.specialTimer <= 0) {
        b.specialState = 'idle';
        b.aiTimer = 85;
      }
      return;
    }

    b.vx = (dx / dist) * b.speed;
    b.vy = (dy / dist) * b.speed;
    b.attackCooldown--;
    if (b.attackCooldown <= 0) {
      b.attackCooldown = Math.round(80 / slowMult);
      const ang = Math.atan2(dy, dx);
      if (b.bossId === 'dragon_ignis') {
        for (const off of [-0.28, -0.14, 0, 0.14, 0.28]) {
          this.spawnEnemyShot(b.x, b.y, ang + off, 5.3, b.atk, '#f97316');
        }
      } else if (b.bossId === 'archlich_malakor' || b.bossId === 'queen_prisma') {
        for (const off of [-0.22, 0, 0.22]) {
          this.spawnEnemyShot(
            b.x,
            b.y,
            ang + off,
            4.9,
            b.atk,
            b.bossId === 'queen_prisma' ? '#f472b6' : '#4ade80'
          );
        }
      } else {
        this.spawnEnemyShot(b.x, b.y, ang, 4.7, b.atk, '#ef4444');
      }
    }

    b.aiTimer--;
    if (b.aiTimer <= 0) {
      b.specialState = 'windup';
      b.specialTimer = 30;
    }
  }

  private executeBossSpecial(b: EnemyEntity, dx: number, dy: number, dist: number): void {
    const ang = Math.atan2(dy, dx);
    const id = b.bossId;

    if (id === 'king_slimebeard') {
      for (let i = 0; i < 8; i++) {
        this.spawnEnemyShot(b.x, b.y, (i * Math.PI) / 4, 4.0, b.atk, '#4ade80');
      }
      if (this.currentRoom.enemies.length < 4) {
        const minion = spawnRegularEnemy(1, b.x + 30, b.y + 20);
        minion.kind = 'slime';
        minion.maxHp = 30;
        minion.hp = 30;
        this.currentRoom.enemies.push(minion);
      }
      b.specialState = 'idle';
      b.aiTimer = 110;
    } else if (id === 'warchief_grog') {
      b.specialState = 'spin';
      b.dashVx = (dx / dist) * 4.8;
      b.dashVy = (dy / dist) * 4.8;
      b.specialTimer = 42;
    } else if (id === 'treant_oakheart') {
      for (let i = 0; i < 10; i++) {
        this.spawnEnemyShot(b.x, b.y, (i * Math.PI) / 5 + 0.15, 3.8, b.atk, '#84cc16');
      }
      b.specialState = 'idle';
      b.aiTimer = 100;
    } else if (id === 'queen_prisma') {
      for (let i = 0; i < 10; i++) {
        this.spawnEnemyShot(b.x, b.y, (i * Math.PI) / 5, 4.7, b.atk, '#38bdf8');
      }
      b.specialState = 'dash';
      b.dashVx = Math.cos(ang) * 6.4;
      b.dashVy = Math.sin(ang) * 6.4;
      b.specialTimer = 24;
    } else if (id === 'sporelord_mycelius') {
      for (let i = 0; i < 10; i++) {
        this.spawnEnemyShot(b.x, b.y, (i * Math.PI) / 5, 3.9, b.atk, '#c084fc');
      }
      b.specialState = 'idle';
      b.aiTimer = 95;
    } else if (id === 'iron_colossus') {
      b.specialState = 'dash';
      b.dashVx = Math.cos(ang) * 6.8;
      b.dashVy = Math.sin(ang) * 6.8;
      b.specialTimer = 26;
      for (let i = 0; i < 8; i++) {
        this.spawnEnemyShot(b.x, b.y, (i * Math.PI) / 4, 4.2, b.atk, '#94a3b8');
      }
    } else if (id === 'dragon_ignis') {
      for (let i = 0; i < 12; i++) {
        this.spawnEnemyShot(b.x, b.y, (i * Math.PI) / 6, 5.1, b.atk, '#fb923c');
      }
      b.specialState = 'dash';
      b.dashVx = Math.cos(ang) * 6.5;
      b.dashVy = Math.sin(ang) * 6.5;
      b.specialTimer = 26;
    } else if (id === 'pekka_dreadknight') {
      b.specialState = 'dash';
      b.dashVx = Math.cos(ang) * 7.8;
      b.dashVy = Math.sin(ang) * 7.8;
      b.specialTimer = 24;
      for (const off of [-0.35, -0.17, 0, 0.17, 0.35]) {
        this.spawnEnemyShot(b.x, b.y, ang + off, 5.8, b.atk, '#e879f9');
      }
    } else {
      for (let i = 0; i < 10; i++) {
        this.spawnEnemyShot(b.x, b.y, (i * Math.PI) / 5, 4.6, b.atk, '#4ade80');
      }
      if (this.currentRoom.enemies.length < 3) {
        const sk = spawnRegularEnemy(2, b.x - 36, b.y + 24);
        sk.kind = 'skeleton_archer';
        sk.maxHp = 45;
        sk.hp = 45;
        this.currentRoom.enemies.push(sk);
      }
      b.specialState = 'idle';
      b.aiTimer = 105;
    }
  }

  private spawnEnemyShot(x: number, y: number, angle: number, speed: number, dmg: number, color: string): void {
    if (this.projectiles.length >= MAX_PROJECTILES) return;
    this.projectiles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      radius: 5.5,
      fromPlayer: false,
      dmg,
      color,
      coreColor: '#fffbeb',
      life: 135,
      pierce: 0
    });
  }

  private updateProjectiles(): void {
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const pr = this.projectiles[i];
      pr.x += pr.vx;
      pr.y += pr.vy;
      pr.life--;

      if (
        pr.life <= 0 ||
        pr.x < WALL_T ||
        pr.x > ROOM_W - WALL_T ||
        pr.y < WALL_T ||
        pr.y > ROOM_H - WALL_T
      ) {
        this.projectiles.splice(i, 1);
        continue;
      }

      const hitObs = this.currentRoom.obstacles.some(
        (o) => pr.x > o.x && pr.x < o.x + o.w && pr.y > o.y && pr.y < o.y + o.h
      );
      if (hitObs) {
        this.projectiles.splice(i, 1);
        continue;
      }

      if (pr.fromPlayer) {
        for (const en of [...this.currentRoom.enemies]) {
          if (Math.hypot(pr.x - en.x, pr.y - en.y) < en.radius + pr.radius) {
            this.applyPlayerHitToEnemy(en, pr.dmg, Math.atan2(pr.vy, pr.vx), 3.5);
            this.safeSfx(() => this.sfx.playCrunch(), 85);
            if (pr.pierce > 0) {
              pr.pierce--;
            } else {
              this.projectiles.splice(i, 1);
            }
            break;
          }
        }
      } else {
        if (Math.hypot(pr.x - this.playerX, pr.y - this.playerY) < 14 + pr.radius) {
          this.damagePlayer(pr.dmg, undefined, pr.x, pr.y);
          this.projectiles.splice(i, 1);
        }
      }
    }
  }

  tryDash(): void {
    if (this.phase !== 'play' || this.isPaused || this.mapExpanded || this.shopOpen) return;
    if (this.dashCooldown > 0 || this.dashFrames > 0) return;

    let dx = 0;
    let dy = 0;
    if (this.keys.has('a') || this.keys.has('arrowleft')) dx -= 1;
    if (this.keys.has('d') || this.keys.has('arrowright')) dx += 1;
    if (this.keys.has('w') || this.keys.has('arrowup')) dy -= 1;
    if (this.keys.has('s') || this.keys.has('arrowdown')) dy += 1;

    if (dx === 0 && dy === 0) {
      dx = Math.cos(this.aimAngle);
      dy = Math.sin(this.aimAngle);
    } else {
      const len = Math.hypot(dx, dy) || 1;
      dx /= len;
      dy /= len;
    }

    this.dashVx = dx * 11;
    this.dashVy = dy * 11;
    this.dashFrames = 10;
    this.dashCooldown = 120; // 2.0s cooldown at 60fps
    this.invulnFrames = Math.max(this.invulnFrames, 12);
    this.uiDirty = true;
    this.spawnHitParticles(this.playerX, this.playerY, '#7dd3fc', 8);
    this.addFloatingText(this.playerX, this.playerY - 24, 'DASH!', '#bae6fd', false);
    this.safeSfx(() => this.sfx.playWoosh(), 40);
  }

  private updateRoomEvent(): void {
    const ev = this.currentRoom?.event;
    if (!ev) return;

    if (ev.triggered) {
      if (ev.animTicks > 0) ev.animTicks--;
      return;
    }
    if (ev.kind === 'mini_boss') {
      ev.triggered = true;
      ev.animTicks = 90;
      this.showBanner('⚠️ AMBUSH! Twin Mini-Bosses Appear!');
      return;
    }

    const cx = ROOM_W * 0.5;
    const cy = ROOM_H * 0.48;
    if (Math.hypot(this.playerX - cx, this.playerY - cy) > 120) return;

    ev.triggered = true;
    ev.animTicks = 150;

    if (ev.kind === 'sacred_fountain') {
      this.hp = this.totalMaxHp;
      ev.outcomeText = '⛲ Sacred Fountain! Full HP Restored!';
      this.showBanner(ev.outcomeText);
      this.addFloatingText(this.playerX, this.playerY - 30, 'FULL HP!', '#38bdf8', true);
      this.spawnHitParticles(cx, cy, '#38bdf8', 14);
      this.saveProgress(false);
      this.safeSfx(() => this.sfx.playPowerUp(), 40);
    } else if (ev.kind === 'kitten_sage') {
      const legWeapon = generateRandomItem(this.currentFloor, 'legendary', 'weapon');
      if (!this.equipped.weapon) {
        this.equipped.weapon = legWeapon;
      } else if (this.backpack.length < this.maxBackpack) {
        this.backpack.push(legWeapon);
      } else {
        this.currentRoom.drops.push({
          id: makeUid('drop'),
          x: cx,
          y: cy + 38,
          vx: 0,
          vy: 1.5,
          bobPhase: 0,
          kind: 'item',
          item: legWeapon,
          isRareEnemyDrop: true
        });
      }
      ev.outcomeText = `🐱 Kitten Sage gifts ${legWeapon.name}!`;
      this.showBanner(ev.outcomeText);
      this.addFloatingText(cx, cy - 32, '★ LEGENDARY WEAPON!', '#fbbf24', true);
      this.spawnHitParticles(cx, cy, '#fde047', 14);
      this.saveProgress(false);
      this.safeSfx(() => this.sfx.playWin(), 40);
    } else if (ev.kind === 'thief') {
      const legRing = generateRandomItem(this.currentFloor, 'legendary', 'ring');
      if (this.backpack.length < this.maxBackpack) {
        this.backpack.push(legRing);
      } else {
        this.currentRoom.drops.push({
          id: makeUid('drop'),
          x: cx,
          y: cy + 38,
          vx: 0,
          vy: 1.5,
          bobPhase: 0,
          kind: 'item',
          item: legRing,
          isRareEnemyDrop: true
        });
      }
      ev.outcomeText = `💍 Dungeon Dealer gifts ${legRing.name}!`;
      this.showBanner(ev.outcomeText);
      this.addFloatingText(cx, cy - 32, '★ LEGENDARY RING!', '#fbbf24', true);
      this.spawnHitParticles(cx, cy, '#fde047', 14);
      this.saveProgress(false);
      this.safeSfx(() => this.sfx.playWin(), 40);
    }
    this.uiDirty = true;
    this.cdr.detectChanges();
  }

  private updateHazards(): void {
    const hazards = this.currentRoom?.hazards;
    if (!hazards?.length) return;
    const px = this.playerX;
    const py = this.playerY;

    for (const hz of hazards) {
      if (hz.kind === 'pit') {
        if (px > hz.x + 8 && px < hz.x + hz.w - 8 && py > hz.y + 8 && py < hz.y + hz.h - 8) {
          this.killPlayer('Fell into a bottomless pit!');
          return;
        }
        continue;
      }
      if (hz.kind === 'lethal_spikes') {
        if (px + 9 > hz.x && px - 9 < hz.x + hz.w && py + 9 > hz.y && py - 9 < hz.y + hz.h) {
          this.killPlayer('Impaled on lethal spikes!');
          return;
        }
        continue;
      }
      if (getTrapState(hz.phaseOffset, this.tick) === 'active') {
        if (px + 10 > hz.x && px - 10 < hz.x + hz.w && py + 10 > hz.y && py - 10 < hz.y + hz.h) {
          if (hz.kind === 'trap_flame') {
            this.playerBurnTicks = 120;
            this.damagePlayer(14 + this.currentFloor * 4);
          } else if (hz.kind === 'trap_spikes') {
            this.damagePlayer(18 + this.currentFloor * 5);
          } else if (hz.kind === 'trap_poison') {
            this.playerPoisonTicks = 150;
            this.damagePlayer(10 + this.currentFloor * 3);
          }
          if (this.phase !== 'play') return;
        }
      }
    }
  }

  private applyTrapDot(dmg: number, color: string, label: string): void {
    this.hp = Math.max(0, this.hp - dmg);
    this.uiDirty = true;
    this.addFloatingText(this.playerX, this.playerY - 26, `-${dmg} ${label}`, color, false);
    if (this.hp <= 0) {
      this.killPlayer(`Succumbed to ${label.toLowerCase()} trap!`);
    }
  }

  private killPlayer(reason: string): void {
    this.hp = 0;
    this.deathReason = reason;
    this.isMouseDown = false;
    this.keys.clear();
    this.shopOpen = false;
    this.phase = 'gameover';
    this.clearSavedRun();
    this.safeSfx(() => this.sfx.playGameOver(), 40);
    this.cdr.detectChanges();
  }

  private damagePlayer(rawDmg: number, attacker?: EnemyEntity, srcX?: number, srcY?: number): void {
    if (this.invulnFrames > 0 || this.phase !== 'play') return;

    // Swordsman right-click Block: blocks all damage from the front
    if (this.blockActiveTicks > 0) {
      const sx = attacker?.x ?? srcX;
      const sy = attacker?.y ?? srcY;
      let fromFront = true;
      if (sx !== undefined && sy !== undefined) {
        const inc = Math.atan2(sy - this.playerY, sx - this.playerX);
        const diff = Math.atan2(Math.sin(inc - this.aimAngle), Math.cos(inc - this.aimAngle));
        fromFront = Math.abs(diff) <= Math.PI * 0.65;
      }
      if (fromFront) {
        this.invulnFrames = 14;
        this.addFloatingText(this.playerX, this.playerY - 26, '🛡️ BLOCKED!', '#38bdf8', true);
        this.spawnHitParticles(this.playerX + Math.cos(this.aimAngle) * 16, this.playerY + Math.sin(this.aimAngle) * 16, '#38bdf8', 5);
        this.safeSfx(() => this.sfx.playClick(), 40);
        return;
      }
    }

    const mitigated = Math.max(1, Math.round(rawDmg - this.totalDef * 0.85));
    this.hp = Math.max(0, this.hp - mitigated);
    this.invulnFrames = 36;
    this.playerHitFlash = 10;
    this.shakeFrames = 6;
    this.uiDirty = true;
    this.addFloatingText(this.playerX, this.playerY - 26, `-${mitigated}`, '#ef4444', true);
    this.spawnHitParticles(this.playerX, this.playerY, '#ef4444', 5);

    const thorns = this.getEffectSum('thorns');
    if (thorns > 0 && attacker && attacker.hp > 0) {
      attacker.hp -= thorns;
      attacker.hitFlash = 6;
      this.addFloatingText(attacker.x, attacker.y - attacker.radius, `-${thorns} Thorns`, '#f472b6', false);
      if (attacker.hp <= 0) {
        this.handleEnemyDeath(attacker);
      }
    }

    if (this.hp <= 0) {
      this.isMouseDown = false;
      this.keys.clear();
      this.phase = 'gameover';
      this.clearSavedRun();
      this.safeSfx(() => this.sfx.playGameOver(), 40);
      this.cdr.detectChanges();
    } else {
      this.safeSfx(() => this.sfx.playJump(), 85);
    }
  }

  private spawnHitParticles(x: number, y: number, color: string, count: number): void {
    for (let i = 0; i < count; i++) {
      if (this.particles.length >= MAX_PARTICLES) break;
      const a = Math.random() * Math.PI * 2;
      const s = 1.2 + Math.random() * 3.2;
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s,
        r: 2.5 + Math.random() * 2,
        color,
        life: 0,
        maxLife: 16 + Math.floor(Math.random() * 10)
      });
    }
  }

  private addFloatingText(x: number, y: number, text: string, color: string, big: boolean): void {
    if (this.floatingTexts.length >= MAX_FLOATING_TEXTS) {
      this.floatingTexts.shift();
    }
    this.floatingTexts.push({
      x,
      y,
      vy: -0.95,
      text,
      color,
      big,
      life: 0,
      maxLife: big ? 44 : 32
    });
  }

  private drawPlay(): void {
    const canvas = this.gameCanvasRef?.nativeElement;
    if (!canvas || !this.currentRoom) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.save();
    if (this.shakeFrames > 0) {
      ctx.translate((Math.random() - 0.5) * 6, (Math.random() - 0.5) * 6);
    }

    const swingProgress =
      this.swingFrames > 0 ? 1 - this.swingFrames / Math.max(1, this.swingMaxFrames) : 0;

    const heroState: HeroRenderState = {
      x: this.playerX,
      y: this.playerY,
      facing: this.playerFacing,
      aimAngle: this.aimAngle,
      walkPhase: this.walkPhase,
      isMoving: this.isMoving,
      swingProgress,
      hitFlash: this.playerHitFlash,
      isBlocking: this.blockActiveTicks > 0,
      isCharged: this.mageCharged,
      appearance: this.appearance,
      equipped: this.equipped
    };

    renderDungeonScene(
      ctx,
      this.currentFloor,
      this.currentRoom,
      heroState,
      this.projectiles,
      this.slashes,
      this.arcs,
      this.particles,
      this.floatingTexts,
      this.tick
    );

    ctx.restore();
  }
}
