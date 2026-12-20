import { Injectable } from '@angular/core';
import { CookieService } from 'ngx-cookie-service';

export type NavTheme = 'default' | 'light' | 'dark';

export interface UserData {
  highScores: Record<string, number>;
  visitedNavs: Record<string, boolean>;
  readWritings: Record<string, boolean>;
  stats: Record<string, number>;
  skipInstructions: Record<string, boolean>;
  disableNavFlowers?: boolean;
  navTheme?: NavTheme;
  disableInfiniteScroll?: boolean;
}

const COOKIE_KEY = 'jays_site_data';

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
    disableInfiniteScroll: false
  };

  constructor(private cookieService: CookieService) {
    this.load();
  }

  private load(): void {
    const raw = this.cookieService.get(COOKIE_KEY);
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
        disableInfiniteScroll: parsed.disableInfiniteScroll ?? false
      };
    } catch {
      this.save();
    }
  }

  private save(): void {
    this.cookieService.set(COOKIE_KEY, JSON.stringify(this.data), 365, '/');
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
      disableInfiniteScroll: false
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
