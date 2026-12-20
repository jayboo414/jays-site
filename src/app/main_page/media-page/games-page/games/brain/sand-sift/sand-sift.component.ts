import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Component, Inject, OnDestroy, PLATFORM_ID } from '@angular/core';
import { GameInstructionsComponent } from '../../../../../../misc/game-instructions/game-instructions.component';
import { MuteButtonComponent } from '../../../../../../misc/mute-button/mute-button.component';
import { SoundEffectsService } from '../../../../../../services/sound-effects.service';
import { UserDataService } from '../../../../../../services/user-data.service';

export interface SandColor {
  id: number;
  name: string;
  hex: string;
  shade: string;
  speck: string;
}

interface MoveSnapshot {
  bottles: number[][];
  moves: number;
}

const CAPACITY = 5;
const UNITS_PER_COLOR = 4;

const SAND_COLORS: SandColor[] = [
  { id: 0, name: 'Coral', hex: '#ef4444', shade: '#b91c1c', speck: '#fca5a5' },
  { id: 1, name: 'Cyan', hex: '#06b6d4', shade: '#0e7490', speck: '#a5f3fc' },
  { id: 2, name: 'Solar', hex: '#eab308', shade: '#a16207', speck: '#fef08a' },
  { id: 3, name: 'Emerald', hex: '#22c55e', shade: '#15803d', speck: '#bbf7d0' },
  { id: 4, name: 'Violet', hex: '#a855f7', shade: '#7e22ce', speck: '#e9d5ff' },
  { id: 5, name: 'Tangerine', hex: '#f97316', shade: '#c2410c', speck: '#fed7aa' },
  { id: 6, name: 'Pink', hex: '#ec4899', shade: '#be185d', speck: '#fbcfe8' },
  { id: 7, name: 'Cobalt', hex: '#3b82f6', shade: '#1d4ed8', speck: '#bfdbfe' },
  { id: 8, name: 'Lime', hex: '#84cc16', shade: '#4d7c0f', speck: '#d9f99d' }
];

@Component({
  selector: 'app-sand-sift',
  standalone: true,
  imports: [CommonModule, GameInstructionsComponent, MuteButtonComponent],
  templateUrl: './sand-sift.component.html',
  styleUrl: './sand-sift.component.scss'
})
export class SandSiftComponent implements OnDestroy {
  readonly capacity = CAPACITY;
  readonly colors = SAND_COLORS;
  readonly slots = Array.from({ length: CAPACITY }, (_, i) => CAPACITY - 1 - i);

  bottles: number[][] = [];
  selectedIndex: number | null = null;
  lastTargetIndex: number | null = null;
  invalidIndex: number | null = null;
  moves = 0;
  elapsedMs = 0;
  bestTimeMs = 0;
  wins = 0;
  won = false;
  showInstructions = true;

  private history: MoveSnapshot[] = [];
  private timerId: ReturnType<typeof setInterval> | null = null;
  private startTimestamp = 0;
  private timerRunning = false;
  private readonly isBrowser: boolean;

  constructor(
    private userData: UserDataService,
    private sfx: SoundEffectsService,
    @Inject(PLATFORM_ID) platformId: Object
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
    this.showInstructions = !this.userData.shouldSkipInstructions('sandSift');
    this.bestTimeMs = this.userData.getStat('sandSiftBestMs');
    this.wins = this.userData.getStat('sandSiftWins');
    this.newGame();
  }

  ngOnDestroy(): void {
    this.stopTimer();
  }

  newGame(): void {
    this.stopTimer();
    this.selectedIndex = null;
    this.lastTargetIndex = null;
    this.invalidIndex = null;
    this.moves = 0;
    this.elapsedMs = 0;
    this.won = false;
    this.history = [];
    this.bottles = this.generateSolvablePuzzle();
  }

  get canUndo(): boolean {
    return this.history.length > 0 && !this.won;
  }

  undo(): void {
    if (!this.canUndo) return;
    const prev = this.history.pop()!;
    this.bottles = prev.bottles;
    this.moves = prev.moves;
    this.selectedIndex = null;
    this.lastTargetIndex = null;
  }

  onBottleClick(index: number): void {
    if (this.won) return;

    if (this.selectedIndex === null) {
      if (this.bottles[index].length === 0) {
        this.triggerInvalid(index);
        return;
      }
      this.selectedIndex = index;
      this.sfx.playClick();
      return;
    }

    if (this.selectedIndex === index) {
      this.selectedIndex = null;
      return;
    }

    const from = this.selectedIndex;
    const to = index;

    if (!this.canPour(from, to)) {
      // If user clicked another non-empty bottle that can't receive, switch selection or shake
      this.triggerInvalid(to);
      this.selectedIndex = null;
      return;
    }

    if (!this.timerRunning) {
      this.startTimer();
    }

    this.history.push({
      bottles: this.bottles.map((b) => [...b]),
      moves: this.moves
    });

    const src = this.bottles[from];
    const dst = this.bottles[to];
    const topColor = src[src.length - 1];

    while (
      src.length > 0 &&
      src[src.length - 1] === topColor &&
      dst.length < CAPACITY
    ) {
      dst.push(src.pop()!);
    }

    this.moves += 1;
    this.selectedIndex = null;
    this.lastTargetIndex = to;
    setTimeout(() => {
      if (this.lastTargetIndex === to) this.lastTargetIndex = null;
    }, 260);

    this.sfx.playMove();
    this.checkWin();
  }

  canPour(from: number, to: number): boolean {
    if (from === to) return false;
    const src = this.bottles[from];
    const dst = this.bottles[to];
    if (src.length === 0 || dst.length >= CAPACITY) return false;
    if (dst.length === 0) return true;
    return src[src.length - 1] === dst[dst.length - 1];
  }

  isBottleComplete(bottle: number[]): boolean {
    if (bottle.length !== UNITS_PER_COLOR) return false;
    const c = bottle[0];
    return bottle.every((v) => v === c);
  }

  getColor(id: number): SandColor {
    return this.colors[id] ?? this.colors[0];
  }

  formatTime(ms: number): string {
    if (ms <= 0) return '00:00.0';
    const totalTenths = Math.floor(ms / 100);
    const tenths = totalTenths % 10;
    const totalSecs = Math.floor(totalTenths / 10);
    const secs = totalSecs % 60;
    const mins = Math.floor(totalSecs / 60);
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${tenths}`;
  }

  private triggerInvalid(index: number): void {
    this.invalidIndex = index;
    setTimeout(() => {
      if (this.invalidIndex === index) this.invalidIndex = null;
    }, 260);
  }

  private checkWin(): void {
    const solved = this.bottles.every((b) => this.isBottleComplete(b));
    if (!solved) return;

    this.won = true;
    this.stopTimer();
    this.sfx.playWin();

    if (this.bestTimeMs === 0 || this.elapsedMs < this.bestTimeMs) {
      const prevBest = this.userData.getStat('sandSiftBestMs');
      this.bestTimeMs = this.elapsedMs;
      this.userData.addStat('sandSiftBestMs', this.bestTimeMs - prevBest);
    }
    this.wins = this.userData.incrementStat('sandSiftWins');
    this.userData.incrementStat('gamesWon');
  }

  private startTimer(): void {
    if (!this.isBrowser || this.timerRunning) return;
    this.timerRunning = true;
    this.startTimestamp = Date.now() - this.elapsedMs;
    this.timerId = setInterval(() => {
      this.elapsedMs = Date.now() - this.startTimestamp;
    }, 100);
  }

  private stopTimer(): void {
    this.timerRunning = false;
    if (this.timerId !== null) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  private generateSolvablePuzzle(): number[][] {
    // Start solved: 9 bottles each with 4 units of one color (capacity 5)
    const state: number[][] = Array.from({ length: 9 }, (_, c) =>
      Array(UNITS_PER_COLOR).fill(c)
    );

    // Perform reverse-sift moves that are strictly reversible in forward play:
    // After moving `amount` of `top` from `from` -> `to`, `from` must still have `top`
    // on top (or be empty), AND `to` must have room, so `to -> from` is always legal.
    for (let step = 0; step < 220; step++) {
      const candidates: Array<{ from: number; to: number; maxAmount: number }> = [];
      for (let from = 0; from < 9; from++) {
        const src = state[from];
        if (src.length === 0) continue;
        const top = src[src.length - 1];
        let run = 0;
        for (let k = src.length - 1; k >= 0 && src[k] === top; k--) {
          run++;
        }

        // Only move at most (run - 1) so `top` stays on top of `src`,
        // unless the entire bottle is uniform (run === src.length), in which case
        // moving all of it leaves `src` empty (also valid to pour back into).
        const maxMovable = run === src.length ? Math.min(run, 2) : Math.min(run - 1, 2);
        if (maxMovable < 1) continue;

        for (let to = 0; to < 9; to++) {
          if (to === from) continue;
          const dst = state[to];
          const room = CAPACITY - dst.length;
          if (room <= 0) continue;
          // Avoid trivial self-merge onto same color when `dst` already has `top` on top
          if (dst.length > 0 && dst[dst.length - 1] === top) continue;

          const maxAmount = Math.min(maxMovable, room);
          if (maxAmount >= 1) {
            candidates.push({ from, to, maxAmount });
          }
        }
      }

      if (candidates.length === 0) break;
      const pick = candidates[Math.floor(Math.random() * candidates.length)];
      const amount = pick.maxAmount > 1 && Math.random() < 0.45 ? 2 : 1;
      for (let k = 0; k < amount; k++) {
        state[pick.to].push(state[pick.from].pop()!);
      }
    }

    // Ensure the board does not start already solved
    if (state.every((b) => this.isBottleComplete(b))) {
      state[1].push(state[0].pop()!);
    }

    return state;
  }
}
