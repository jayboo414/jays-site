import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Component, Inject, OnDestroy, OnInit, PLATFORM_ID } from '@angular/core';
import { GameInstructionsComponent } from '../../../../../../misc/game-instructions/game-instructions.component';
import { MuteButtonComponent } from '../../../../../../misc/mute-button/mute-button.component';
import { SoundEffectsService } from '../../../../../../services/sound-effects.service';
import { UserDataService } from '../../../../../../services/user-data.service';
import { AchievementsService } from '../../../../../../services/achievements.service';

export type MatchIcon = 'dollar' | 'mushroom' | 'cookie' | 'fish';
type GameMode = 'timed' | 'zen';

interface MatchCell {
  r: number;
  c: number;
  icon: MatchIcon;
  matched: boolean;
  fallRows: number;
}

const GRID_SIZE = 10;
const ICONS: MatchIcon[] = ['dollar', 'mushroom', 'cookie', 'fish'];
const TIMED_SECONDS = 120;
const HIGH_SCORE_KEY = 'match_timed';
const PLAYED_KEY = 'matchPlayed';

@Component({
  selector: 'app-match',
  standalone: true,
  imports: [CommonModule, GameInstructionsComponent, MuteButtonComponent],
  templateUrl: './match.component.html',
  styleUrl: './match.component.scss',
})
export class MatchComponent implements OnInit, OnDestroy {
  showInstructions = true;
  mode: GameMode = 'timed';
  board: MatchCell[][] = [];

  selected: { r: number; c: number } | null = null;
  isBusy = false;
  score = 0;
  highScore = 0;
  gamesPlayed = 0;
  newHighScore = false;
  private gameCounted = false;

  timeLeft = TIMED_SECONDS;
  isRunning = false;
  isFinished = false;

  private dragStart: { r: number; c: number; x: number; y: number } | null = null;
  private timerId: ReturnType<typeof setInterval> | null = null;
  private cascadeTimers: ReturnType<typeof setTimeout>[] = [];
  private readonly isBrowser: boolean;

  constructor(
    @Inject(PLATFORM_ID) platformId: Object,
    private soundEffects: SoundEffectsService,
    private userData: UserDataService,
    private achievements: AchievementsService
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  ngOnInit(): void {
    this.showInstructions = !this.userData.shouldSkipInstructions('match');
    this.highScore = this.userData.getHighScore(HIGH_SCORE_KEY);
    this.gamesPlayed = this.userData.getStat(PLAYED_KEY);
    this.resetGame('timed');
  }

  ngOnDestroy(): void {
    this.stopTimer();
    this.clearCascadeTimers();
  }

  onInstructionsStart(): void {
    this.showInstructions = false;
  }

  setMode(nextMode: GameMode): void {
    if (this.mode === nextMode && !this.isFinished) return;
    this.resetGame(nextMode);
  }

  resetGame(mode: GameMode = this.mode): void {
    this.stopTimer();
    this.clearCascadeTimers();
    this.mode = mode;
    this.score = 0;
    this.newHighScore = false;
    this.timeLeft = TIMED_SECONDS;
    this.isRunning = false;
    this.isFinished = false;
    this.isBusy = false;
    this.selected = null;
    this.gameCounted = false;
    this.buildInitialBoard();
  }

  private clearCascadeTimers(): void {
    for (const id of this.cascadeTimers) clearTimeout(id);
    this.cascadeTimers = [];
  }

  private buildInitialBoard(): void {
    const grid: MatchCell[][] = [];
    for (let r = 0; r < GRID_SIZE; r++) {
      const row: MatchCell[] = [];
      for (let c = 0; c < GRID_SIZE; c++) {
        const forbidden = new Set<MatchIcon>();
        if (c >= 2 && row[c - 1].icon === row[c - 2].icon) {
          forbidden.add(row[c - 1].icon);
        }
        if (r >= 2 && grid[r - 1][c].icon === grid[r - 2][c].icon) {
          forbidden.add(grid[r - 1][c].icon);
        }
        const choices = ICONS.filter((ic) => !forbidden.has(ic));
        const icon = choices[Math.floor(Math.random() * choices.length)];
        row.push({ r, c, icon, matched: false, fallRows: 0 });
      }
      grid.push(row);
    }
    this.board = grid;
    if (!this.hasValidMove()) {
      this.shuffleBoard();
    }
  }

  private startTimer(): void {
    if (!this.isBrowser || this.mode !== 'timed' || this.isRunning) return;
    this.isRunning = true;
    this.timerId = setInterval(() => {
      if (this.timeLeft > 0) this.timeLeft--;
      if (this.timeLeft <= 0) this.finishTimedGame();
    }, 1000);
  }

  private stopTimer(): void {
    if (this.timerId) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
    this.isRunning = false;
  }

  private finishTimedGame(): void {
    this.stopTimer();
    this.isFinished = true;
    this.selected = null;
    if (this.score > this.highScore) {
      this.highScore = this.score;
      this.newHighScore = true;
      this.userData.setHighScore(HIGH_SCORE_KEY, this.highScore);
    }
  }

  onCellPointerDown(cell: MatchCell, event: PointerEvent): void {
    if (this.showInstructions || this.isFinished || this.isBusy) return;
    this.dragStart = { r: cell.r, c: cell.c, x: event.clientX, y: event.clientY };
  }

  onCellPointerMove(event: PointerEvent): void {
    if (!this.dragStart || this.isBusy || this.isFinished) return;
    const dx = event.clientX - this.dragStart.x;
    const dy = event.clientY - this.dragStart.y;
    if (Math.hypot(dx, dy) < 18) return;

    const { r, c } = this.dragStart;
    this.dragStart = null;
    let nr = r;
    let nc = c;
    if (Math.abs(dx) > Math.abs(dy)) {
      nc += dx > 0 ? 1 : -1;
    } else {
      nr += dy > 0 ? 1 : -1;
    }
    if (nr >= 0 && nr < GRID_SIZE && nc >= 0 && nc < GRID_SIZE) {
      this.selected = null;
      this.attemptSwap(r, c, nr, nc);
    }
  }

  onCellClick(cell: MatchCell): void {
    this.dragStart = null;
    if (this.showInstructions || this.isFinished || this.isBusy) return;

    if (!this.selected) {
      this.selected = { r: cell.r, c: cell.c };
      return;
    }

    const { r: sr, c: sc } = this.selected;
    if (sr === cell.r && sc === cell.c) {
      this.selected = null;
      return;
    }

    const isAdjacent = Math.abs(sr - cell.r) + Math.abs(sc - cell.c) === 1;
    if (!isAdjacent) {
      this.selected = { r: cell.r, c: cell.c };
      return;
    }

    this.selected = null;
    this.attemptSwap(sr, sc, cell.r, cell.c);
  }

  private attemptSwap(r1: number, c1: number, r2: number, c2: number): void {
    if (!this.gameCounted) {
      this.gameCounted = true;
      this.gamesPlayed = this.userData.incrementStat(PLAYED_KEY);
    }
    if (this.mode === 'timed' && !this.isRunning) {
      this.startTimer();
    }

    this.swapIcons(r1, c1, r2, c2);
    const touched = new Set<string>([`${r1},${c1}`, `${r2},${c2}`]);
    const matches = this.findMatches(touched);

    if (matches.size === 0) {
      // Invalid swap — bounce back
      this.isBusy = true;
      this.soundEffects.playFlip();
      const tid = setTimeout(() => {
        this.swapIcons(r1, c1, r2, c2);
        this.isBusy = false;
      }, 180);
      this.cascadeTimers.push(tid);
      return;
    }

    this.isBusy = true;
    this.resolveMatches(matches, 1);
  }

  private swapIcons(r1: number, c1: number, r2: number, c2: number): void {
    const tmp = this.board[r1][c1].icon;
    this.board[r1][c1].icon = this.board[r2][c2].icon;
    this.board[r2][c2].icon = tmp;
  }

  private findMatches(onlyTouching?: Set<string>): Set<string> {
    const matched = new Set<string>();

    // Horizontal runs of 3+
    for (let r = 0; r < GRID_SIZE; r++) {
      let c = 0;
      while (c < GRID_SIZE) {
        const icon = this.board[r][c].icon;
        let end = c + 1;
        while (end < GRID_SIZE && this.board[r][end].icon === icon) end++;
        if (end - c >= 3) {
          const runKeys: string[] = [];
          for (let k = c; k < end; k++) runKeys.push(`${r},${k}`);
          if (!onlyTouching || runKeys.some((k) => onlyTouching.has(k))) {
            for (const k of runKeys) matched.add(k);
          }
        }
        c = end;
      }
    }

    // Vertical runs of 3+
    for (let c = 0; c < GRID_SIZE; c++) {
      let r = 0;
      while (r < GRID_SIZE) {
        const icon = this.board[r][c].icon;
        let end = r + 1;
        while (end < GRID_SIZE && this.board[end][c].icon === icon) end++;
        if (end - r >= 3) {
          const runKeys: string[] = [];
          for (let k = r; k < end; k++) runKeys.push(`${k},${c}`);
          if (!onlyTouching || runKeys.some((k) => onlyTouching.has(k))) {
            for (const k of runKeys) matched.add(k);
          }
        }
        r = end;
      }
    }

    return matched;
  }

  private resolveMatches(matched: Set<string>, combo: number): void {
    for (const key of matched) {
      const [r, c] = key.split(',').map(Number);
      this.board[r][c].matched = true;
    }

    const removedCount = matched.size;
    this.score += removedCount * 10 * combo;
    if (this.score > 20000) this.achievements.trackEvent('combo');
    this.soundEffects.playMerge(Math.min(1024, Math.pow(2, combo + 1)));

    if (this.mode === 'timed' && this.score > this.highScore) {
      this.highScore = this.score;
      this.newHighScore = true;
      this.userData.setHighScore(HIGH_SCORE_KEY, this.highScore);
    }

    const tid = setTimeout(() => {
      const movedCells = this.collapseAndRefill();
      const fallWaitTid = setTimeout(() => {
        for (let r = 0; r < GRID_SIZE; r++) {
          for (let c = 0; c < GRID_SIZE; c++) {
            this.board[r][c].fallRows = 0;
          }
        }
        const nextMatches = this.findMatches(movedCells);
        if (nextMatches.size > 0) {
          this.resolveMatches(nextMatches, combo + 1);
        } else {
          if (!this.hasValidMove()) {
            this.shuffleBoard();
          }
          this.isBusy = false;
        }
      }, 300);
      this.cascadeTimers.push(fallWaitTid);
    }, 220);
    this.cascadeTimers.push(tid);
  }

  private collapseAndRefill(): Set<string> {
    const moved = new Set<string>();
    const newlySpawned = new Set<string>();

    for (let c = 0; c < GRID_SIZE; c++) {
      const survivors: { icon: MatchIcon; fromRow: number }[] = [];
      for (let r = GRID_SIZE - 1; r >= 0; r--) {
        if (!this.board[r][c].matched) {
          survivors.push({ icon: this.board[r][c].icon, fromRow: r });
        }
      }
      const emptyCount = GRID_SIZE - survivors.length;
      let idx = 0;
      for (let r = GRID_SIZE - 1; r >= 0; r--) {
        this.board[r][c].matched = false;
        if (idx < survivors.length) {
          const item = survivors[idx++];
          this.board[r][c].icon = item.icon;
          const delta = r - item.fromRow;
          this.board[r][c].fallRows = delta > 0 ? delta : 0;
          if (delta > 0) {
            moved.add(`${r},${c}`);
          }
        } else {
          const forbidden = new Set<MatchIcon>();
          if (c >= 2 && newlySpawned.has(`${r},${c - 1}`) && newlySpawned.has(`${r},${c - 2}`)) {
            if (this.board[r][c - 1].icon === this.board[r][c - 2].icon) {
              forbidden.add(this.board[r][c - 1].icon);
            }
          }
          if (r + 2 < GRID_SIZE && this.board[r + 1][c].icon === this.board[r + 2][c].icon) {
            forbidden.add(this.board[r + 1][c].icon);
          }
          const choices = ICONS.filter((ic) => !forbidden.has(ic));
          this.board[r][c].icon = choices[Math.floor(Math.random() * choices.length)];
          this.board[r][c].fallRows = emptyCount;
          newlySpawned.add(`${r},${c}`);
          moved.add(`${r},${c}`);
        }
      }
    }

    return moved;
  }

  private hasValidMove(): boolean {
    for (let r = 0; r < GRID_SIZE; r++) {
      for (let c = 0; c < GRID_SIZE; c++) {
        if (c + 1 < GRID_SIZE) {
          this.swapIcons(r, c, r, c + 1);
          const ok = this.findMatches().size > 0;
          this.swapIcons(r, c, r, c + 1);
          if (ok) return true;
        }
        if (r + 1 < GRID_SIZE) {
          this.swapIcons(r, c, r + 1, c);
          const ok = this.findMatches().size > 0;
          this.swapIcons(r, c, r + 1, c);
          if (ok) return true;
        }
      }
    }
    return false;
  }

  private shuffleBoard(): void {
    this.buildInitialBoard();
  }

  get formattedTime(): string {
    const mins = Math.floor(this.timeLeft / 60);
    const secs = this.timeLeft % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }
}
