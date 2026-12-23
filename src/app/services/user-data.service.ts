import { Injectable } from '@angular/core';
import { CookieService } from 'ngx-cookie-service';

export type NavTheme = 'default' | 'light' | 'dark' | 'custom';

export interface UserData {
  highScores: Record<string, number>;
  visitedNavs: Record<string, boolean>;
  readWritings: Record<string, boolean>;
  stats: Record<string, number>;
  skipInstructions: Record<string, boolean>;
  disableNavFlowers?: boolean;
  navTheme?: NavTheme;
  disableInfiniteScroll?: boolean;
  disableNavHover?: boolean;
  disableLoadingRocket?: boolean;
  useOldLoadingRocket?: boolean;
  loadingBarStyle?: 'space' | 'gradient';
  customNavBgColor?: string;
  customNavTextColor?: string;
  navArrowStyle?: 'default' | 'black' | 'white' | 'custom';
  customNavArrowColor?: string;
  enabledPets?: { penguin: boolean; dog: boolean; cat: boolean };
  petColors?: { penguin: number; dog: number; cat: number };
  siteBgTheme?: 'default' | 'white' | 'black' | 'custom';
  customSiteBgColor?: string;
  customSiteHeaderTextColor?: string;
}

const COOKIE_KEY = 'jays_site_data';
const STORAGE_KEY = 'jays_site_data';

@Injectable({
  providedIn: 'root'
})
export class UserDataService {
  private data: UserData = {
    highScores: {},
    visitedNavs: {},
    readWritings: {},
    stats: {},
    skipInstructions: {},
    disableNavFlowers: false,
    disableInfiniteScroll: false,
    disableNavHover: false,
    disableLoadingRocket: false,
    useOldLoadingRocket: false,
    loadingBarStyle: 'space',
    customNavBgColor: '#1f2937',
    customNavTextColor: '#ffffff',
    navArrowStyle: 'default',
    customNavArrowColor: '#8e1c98',
    enabledPets: { penguin: false, dog: false, cat: false },
    petColors: { penguin: 0, dog: 0, cat: 0 },
    siteBgTheme: 'default',
    customSiteBgColor: '#1e293b',
    customSiteHeaderTextColor: '#ffffff'
  };

  constructor(private cookieService: CookieService) {
    this.load();
  }

  private load(): void {
    let raw: string | null = null;
    if (typeof localStorage !== 'undefined') {
      try {
        raw = localStorage.getItem(STORAGE_KEY);
      } catch {
        raw = null;
      }
    }
    if (!raw) {
      raw = this.cookieService.get(COOKIE_KEY) || null;
    }
    if (!raw) {
      this.save();
      return;
    }
    try {
      const parsed = JSON.parse(raw) as Partial<UserData>;
      this.data = {
        highScores: parsed.highScores ?? {},
        visitedNavs: parsed.visitedNavs ?? {},
        readWritings: parsed.readWritings ?? {},
        stats: parsed.stats ?? {},
        skipInstructions: parsed.skipInstructions ?? {},
        disableNavFlowers: parsed.disableNavFlowers ?? false,
        navTheme: parsed.navTheme,
        disableInfiniteScroll: parsed.disableInfiniteScroll ?? false,
        disableNavHover: parsed.disableNavHover ?? false,
        disableLoadingRocket: parsed.disableLoadingRocket ?? false,
        useOldLoadingRocket: parsed.useOldLoadingRocket ?? false,
        loadingBarStyle: parsed.loadingBarStyle === 'gradient' ? 'gradient' : 'space',
        customNavBgColor: parsed.customNavBgColor || '#1f2937',
        customNavTextColor: parsed.customNavTextColor || '#ffffff',
        navArrowStyle: parsed.navArrowStyle ?? 'default',
        customNavArrowColor: parsed.customNavArrowColor || '#8e1c98',
        enabledPets: {
          penguin: !!parsed.enabledPets?.penguin,
          dog: !!parsed.enabledPets?.dog,
          cat: !!parsed.enabledPets?.cat
        },
        petColors: {
          penguin: parsed.petColors?.penguin ?? 0,
          dog: parsed.petColors?.dog ?? 0,
          cat: parsed.petColors?.cat ?? 0
        },
        siteBgTheme: parsed.siteBgTheme ?? 'default',
        customSiteBgColor: parsed.customSiteBgColor || '#1e293b',
        customSiteHeaderTextColor: parsed.customSiteHeaderTextColor || '#ffffff'
      };
      this.save();
    } catch {
      this.save();
    }
  }

  private save(): void {
    const serialized = JSON.stringify(this.data);
    if (typeof localStorage !== 'undefined') {
      try {
        localStorage.setItem(STORAGE_KEY, serialized);
        return;
      } catch {
        // Fallback to cookie if localStorage is unavailable
      }
    }
    this.cookieService.set(COOKIE_KEY, serialized, 365, '/');
  }

  getHighScore(game: string): number {
    return this.data.highScores[game] ?? 0;
  }

  setHighScore(game: string, score: number): void {
    this.data.highScores[game] = score;
    this.save();
  }

  getBestReactionTime(mode: 'color' | 'sound' | 'random' = 'color'): number | null {
    return this.data.highScores[`reaction_${mode}`] ?? null;
  }

  setBestReactionTime(ms: number, mode: 'color' | 'sound' | 'random' = 'color'): void {
    this.data.highScores[`reaction_${mode}`] = ms;
    this.save();
  }

  isNavVisited(link: string): boolean {
    return !!this.data.visitedNavs[link];
  }

  markNavVisited(link: string): void {
    if (!link) return;
    this.data.visitedNavs[link] = true;
    this.save();
  }

  isWritingRead(link?: string): boolean {
    if (!link) return false;
    return !!this.data.readWritings[link];
  }

  setWritingRead(link: string | undefined, read: boolean): void {
    if (!link) return;
    this.data.readWritings[link] = read;
    this.save();
  }

  getStat(key: string): number {
    return this.data.stats[key] ?? 0;
  }

  getAllStats(): Record<string, number> {
    return { ...this.data.stats };
  }

  incrementStat(key: string): number {
    const next = (this.data.stats[key] ?? 0) + 1;
    this.data.stats[key] = next;
    this.save();
    return next;
  }

  addStat(key: string, amount: number): number {
    const next = (this.data.stats[key] ?? 0) + amount;
    this.data.stats[key] = next;
    this.save();
    return next;
  }

  resetAll(): void {
    this.data = {
      highScores: {},
      visitedNavs: {},
      readWritings: {},
      stats: {},
      skipInstructions: {},
      disableNavFlowers: false,
      disableInfiniteScroll: false,
      disableNavHover: false,
      disableLoadingRocket: false,
      useOldLoadingRocket: false,
      loadingBarStyle: 'space',
      customNavBgColor: '#1f2937',
      customNavTextColor: '#ffffff',
      siteBgTheme: 'default',
      customSiteBgColor: '#1e293b',
      customSiteHeaderTextColor: '#ffffff'
    };
    this.save();
  }

  isInfiniteScrollDisabled(): boolean {
    return !!this.data.disableInfiniteScroll;
  }

  setInfiniteScrollDisabled(disabled: boolean): void {
    this.data.disableInfiniteScroll = disabled;
    this.save();
  }

  isNavHoverDisabled(): boolean {
    return !!this.data.disableNavHover;
  }

  setNavHoverDisabled(disabled: boolean): void {
    this.data.disableNavHover = disabled;
    this.save();
  }

  isLoadingRocketDisabled(): boolean {
    return !!this.data.disableLoadingRocket;
  }

  setLoadingRocketDisabled(disabled: boolean): void {
    this.data.disableLoadingRocket = disabled;
    this.save();
  }

  isOldLoadingRocketEnabled(): boolean {
    return !!this.data.useOldLoadingRocket;
  }

  setOldLoadingRocketEnabled(enabled: boolean): void {
    this.data.useOldLoadingRocket = enabled;
    this.save();
  }

  getLoadingBarStyle(): 'space' | 'gradient' {
    return this.data.loadingBarStyle === 'gradient' ? 'gradient' : 'space';
  }

  setLoadingBarStyle(style: 'space' | 'gradient'): void {
    this.data.loadingBarStyle = style;
    this.save();
  }

  getCustomNavBgColor(): string {
    return this.data.customNavBgColor || '#1f2937';
  }

  setCustomNavBgColor(color: string): void {
    this.data.customNavBgColor = color;
    this.data.navTheme = 'custom';
    this.save();
  }

  getCustomNavTextColor(): string {
    return this.data.customNavTextColor || '#ffffff';
  }

  setCustomNavTextColor(color: string): void {
    this.data.customNavTextColor = color;
    this.data.navTheme = 'custom';
    this.save();
  }

  getNavArrowStyle(): 'default' | 'black' | 'white' | 'custom' {
    return this.data.navArrowStyle ?? 'default';
  }

  setNavArrowStyle(style: 'default' | 'black' | 'white' | 'custom'): void {
    this.data.navArrowStyle = style;
    this.save();
  }

  getCustomNavArrowColor(): string {
    return this.data.customNavArrowColor || '#8e1c98';
  }

  setCustomNavArrowColor(color: string): void {
    this.data.customNavArrowColor = color;
    this.data.navArrowStyle = 'custom';
    this.save();
  }

  getEnabledPets(): { penguin: boolean; dog: boolean; cat: boolean } {
    return {
      penguin: !!this.data.enabledPets?.penguin,
      dog: !!this.data.enabledPets?.dog,
      cat: !!this.data.enabledPets?.cat
    };
  }

  setPetEnabled(pet: 'penguin' | 'dog' | 'cat', enabled: boolean): void {
    const current = this.getEnabledPets();
    current[pet] = enabled;
    this.data.enabledPets = current;
    this.save();
  }

  getPetColors(): { penguin: number; dog: number; cat: number } {
    return {
      penguin: this.data.petColors?.penguin ?? 0,
      dog: this.data.petColors?.dog ?? 0,
      cat: this.data.petColors?.cat ?? 0
    };
  }

  setPetColor(pet: 'penguin' | 'dog' | 'cat', scheme: number): void {
    const current = this.getPetColors();
    current[pet] = scheme;
    this.data.petColors = current;
    this.save();
  }

  getSiteBgTheme(): 'default' | 'white' | 'black' | 'custom' {
    return this.data.siteBgTheme ?? 'default';
  }

  setSiteBgTheme(theme: 'default' | 'white' | 'black' | 'custom'): void {
    this.data.siteBgTheme = theme;
    this.save();
  }

  getCustomSiteBgColor(): string {
    return this.data.customSiteBgColor || '#1e293b';
  }

  setCustomSiteBgColor(color: string): void {
    this.data.customSiteBgColor = color;
    this.data.siteBgTheme = 'custom';
    this.save();
  }

  getCustomSiteHeaderTextColor(): string {
    return this.data.customSiteHeaderTextColor || '#ffffff';
  }

  setCustomSiteHeaderTextColor(color: string): void {
    this.data.customSiteHeaderTextColor = color;
    this.data.siteBgTheme = 'custom';
    this.save();
  }

  private getDefaultNavTheme(): NavTheme {
    if (typeof window !== 'undefined') {
      const isMobile = window.innerWidth <= 768 || window.matchMedia?.('(pointer: coarse)').matches;
      if (isMobile) return 'dark';
    }
    return 'default';
  }

  getNavTheme(): NavTheme {
    return this.data.navTheme ?? this.getDefaultNavTheme();
  }

  setNavTheme(theme: NavTheme): void {
    this.data.navTheme = theme;
    this.data.disableNavFlowers = theme !== 'default';
    this.save();
  }

  isNavFlowersDisabled(): boolean {
    return !!this.data.disableNavFlowers;
  }

  setNavFlowersDisabled(disabled: boolean): void {
    this.data.disableNavFlowers = disabled;
    this.save();
  }

  shouldSkipInstructions(gameKey: string): boolean {
    return !!this.data.skipInstructions[gameKey];
  }

  setSkipInstructions(gameKey: string, skip: boolean): void {
    this.data.skipInstructions[gameKey] = skip;
    this.save();
  }

  disableAllTutorials(): void {
    const allGames = [
      'ticTacToe', 'wordGuesser', 'penguinFly', 'coinFlip',
      'game2048', 'sandSift', 'reaction', 'sushiMaze', 'blockDrop', 'snake'
    ];
    for (const key of allGames) {
      this.data.skipInstructions[key] = true;
    }
    this.save();
  }
}
