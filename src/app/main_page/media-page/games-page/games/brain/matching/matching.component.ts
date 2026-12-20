import { Component, OnDestroy } from '@angular/core';
import { GameInstructionsComponent } from '../../../../../../misc/game-instructions/game-instructions.component';
import { MuteButtonComponent } from '../../../../../../misc/mute-button/mute-button.component';
import { SoundEffectsService } from '../../../../../../services/sound-effects.service';
import { UserDataService } from '../../../../../../services/user-data.service';
import { AchievementsService } from '../../../../../../services/achievements.service';

interface MemoryTile {
  id: number;
  iconId: number;
  revealed: boolean;
  matched: boolean;
}

const BEST_TIME_KEY = 'matchingBestMs';
const PLAYED_KEY = 'matchingPlayed';

@Component({
  selector: 'app-matching',
  standalone: true,
  imports: [GameInstructionsComponent, MuteButtonComponent],
  templateUrl: './matching.component.html',
  styleUrl: './matching.component.scss'
})
export class MatchingComponent implements OnDestroy {
  showInstructions = true;
  tiles: MemoryTile[] = [];
  flippedIndices: number[] = [];
  isChecking = false;

  matchedPairs = 0;
  readonly totalPairs = 18;

  elapsedMs = 0;
  bestTimeMs = 0;
  gamesPlayed = 0;
  won = false;
  newRecord = false;

  private started = false;
  private startPerf = 0;
  private timerId?: ReturnType<typeof setInterval>;
  private checkTimeoutId?: ReturnType<typeof setTimeout>;

  constructor(
    private userData: UserDataService,
    private sfx: SoundEffectsService,
    private achievements: AchievementsService
  ) {
    this.showInstructions = !this.userData.shouldSkipInstructions('matching');
    this.bestTimeMs = this.userData.getHighScore(BEST_TIME_KEY);
    this.gamesPlayed = this.userData.getStat(PLAYED_KEY);
    this.newGame();
  }

  ngOnDestroy(): void {
    this.clearTimers();
  }

  onInstructionsStart(): void {
    this.showInstructions = false;
  }

  newGame(): void {
    this.clearTimers();
    this.started = false;
    this.won = false;
    this.newRecord = false;
    this.isChecking = false;
    this.matchedPairs = 0;
    this.elapsedMs = 0;
    this.flippedIndices = [];

    const iconIds: number[] = [];
    for (let i = 0; i < this.totalPairs; i++) {
      iconIds.push(i, i);
    }
    for (let i = iconIds.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [iconIds[i], iconIds[j]] = [iconIds[j], iconIds[i]];
    }

    this.tiles = iconIds.map((iconId, id) => ({
      id,
      iconId,
      revealed: false,
      matched: false
    }));
  }

  clickTile(index: number): void {
    if (this.showInstructions || this.isChecking || this.won) return;
    const tile = this.tiles[index];
    if (!tile || tile.matched || tile.revealed) return;

    if (!this.started) {
      this.started = true;
      this.startPerf = performance.now();
      this.gamesPlayed = this.userData.incrementStat(PLAYED_KEY);
      this.timerId = setInterval(() => {
        this.elapsedMs = Math.round(performance.now() - this.startPerf);
      }, 100);
    }

    tile.revealed = true;
    this.sfx.playClick();
    this.flippedIndices.push(index);

    if (this.flippedIndices.length === 2) {
      this.isChecking = true;
      const [i1, i2] = this.flippedIndices;
      const t1 = this.tiles[i1];
      const t2 = this.tiles[i2];

      if (t1.iconId === t2.iconId) {
        this.checkTimeoutId = setTimeout(() => {
          t1.matched = true;
          t2.matched = true;
          this.matchedPairs++;
          this.flippedIndices = [];
          this.isChecking = false;

          if (this.matchedPairs === this.totalPairs) {
            this.finishGame();
          } else {
            this.sfx.playScore();
          }
        }, 260);
      } else {
        this.checkTimeoutId = setTimeout(() => {
          t1.revealed = false;
          t2.revealed = false;
          this.flippedIndices = [];
          this.isChecking = false;
        }, 620);
      }
    }
  }

  formatTime(ms: number): string {
    if (ms <= 0) return '0:00.0';
    const totalTenths = Math.floor(ms / 100);
    const tenths = totalTenths % 10;
    const totalSec = Math.floor(totalTenths / 10);
    const sec = totalSec % 60;
    const min = Math.floor(totalSec / 60);
    return `${min}:${String(sec).padStart(2, '0')}.${tenths}`;
  }

  private finishGame(): void {
    this.elapsedMs = Math.round(performance.now() - this.startPerf);
    this.clearTimers();
    this.won = true;
    this.sfx.playWin();
    this.achievements.incrementCount('matching_puzzles');
    if (this.elapsedMs < 90000) {
      this.achievements.trackEvent('matched');
    }

    if (this.bestTimeMs === 0 || this.elapsedMs < this.bestTimeMs) {
      this.bestTimeMs = this.elapsedMs;
      this.newRecord = true;
      this.userData.setHighScore(BEST_TIME_KEY, this.bestTimeMs);
    }
  }

  private clearTimers(): void {
    if (this.timerId) {
      clearInterval(this.timerId);
      this.timerId = undefined;
    }
    if (this.checkTimeoutId) {
      clearTimeout(this.checkTimeoutId);
      this.checkTimeoutId = undefined;
    }
  }
}
