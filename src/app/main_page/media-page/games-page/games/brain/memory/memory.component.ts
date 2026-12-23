import { Component, OnDestroy } from '@angular/core';
import { GameInstructionsComponent } from '../../../../../../misc/game-instructions/game-instructions.component';
import { MuteButtonComponent } from '../../../../../../misc/mute-button/mute-button.component';
import { TranslatePipe } from '@ngx-translate/core';
import { SoundEffectsService } from '../../../../../../services/sound-effects.service';
import { UserDataService } from '../../../../../../services/user-data.service';

type MemoryPhase = 'ready' | 'showing' | 'input' | 'roundComplete' | 'gameOver';

const LONGEST_KEY = 'memoryLongest';
const PLAYED_KEY = 'memoryPlayed';

@Component({
  selector: 'app-memory',
  standalone: true,
  imports: [GameInstructionsComponent, MuteButtonComponent, TranslatePipe],
  templateUrl: './memory.component.html',
  styleUrl: './memory.component.scss'
})
export class MemoryComponent implements OnDestroy {
  readonly cells = Array.from({ length: 16 }, (_, i) => i);

  showInstructions = true;
  phase: MemoryPhase = 'ready';
  pattern: number[] = [];
  userIndex = 0;

  activeCell: number | null = null;
  wrongCell: number | null = null;

  longestPattern = 0;
  gamesPlayed = 0;
  newRecord = false;

  private timers: ReturnType<typeof setTimeout>[] = [];

  constructor(
    private userData: UserDataService,
    private sfx: SoundEffectsService
  ) {
    this.showInstructions = !this.userData.shouldSkipInstructions('memory');
    this.longestPattern = this.userData.getHighScore(LONGEST_KEY);
    this.gamesPlayed = this.userData.getStat(PLAYED_KEY);
  }

  ngOnDestroy(): void {
    this.clearTimers();
  }

  onInstructionsStart(): void {
    this.showInstructions = false;
  }

  get currentRound(): number {
    return this.phase === 'ready' ? 1 : this.pattern.length;
  }

  startRound(): void {
    if (this.showInstructions || this.phase === 'showing' || this.phase === 'input') return;

    if (this.phase === 'ready' || this.phase === 'gameOver') {
      this.pattern = [];
      this.newRecord = false;
      this.gamesPlayed = this.userData.incrementStat(PLAYED_KEY);
    }

    this.wrongCell = null;
    this.activeCell = null;
    this.userIndex = 0;

    // Append one new random square (0..15) while preserving previous squares in order
    this.pattern.push(Math.floor(Math.random() * 16));
    this.playPattern();
  }

  resetGame(): void {
    this.clearTimers();
    this.pattern = [];
    this.userIndex = 0;
    this.activeCell = null;
    this.wrongCell = null;
    this.newRecord = false;
    this.phase = 'ready';
  }

  clickCell(idx: number): void {
    if (this.showInstructions || this.phase !== 'input') return;

    if (idx === this.pattern[this.userIndex]) {
      this.flashUserCell(idx);
      this.sfx.playClick();
      this.userIndex++;

      if (this.userIndex === this.pattern.length) {
        const len = this.pattern.length;
        if (len > this.longestPattern) {
          this.longestPattern = len;
          this.newRecord = true;
          this.userData.setHighScore(LONGEST_KEY, len);
        }
        this.phase = 'roundComplete';
        this.sfx.playScore();
      }
    } else {
      this.wrongCell = idx;
      this.phase = 'gameOver';
      this.sfx.playGameOver();
    }
  }

  private playPattern(): void {
    this.clearTimers();
    this.phase = 'showing';
    const stepMs = 600;
    const litMs = 400;

    this.pattern.forEach((cellIdx, step) => {
      const onTimer = setTimeout(() => {
        this.activeCell = cellIdx;
        this.sfx.playClick();
      }, 250 + step * stepMs);

      const offTimer = setTimeout(() => {
        if (this.activeCell === cellIdx) {
          this.activeCell = null;
        }
      }, 250 + step * stepMs + litMs);

      this.timers.push(onTimer, offTimer);
    });

    const doneTimer = setTimeout(() => {
      this.activeCell = null;
      this.phase = 'input';
    }, 250 + this.pattern.length * stepMs);

    this.timers.push(doneTimer);
  }

  private flashUserCell(idx: number): void {
    this.activeCell = idx;
    const t = setTimeout(() => {
      if (this.activeCell === idx) {
        this.activeCell = null;
      }
    }, 180);
    this.timers.push(t);
  }

  private clearTimers(): void {
    for (const t of this.timers) {
      clearTimeout(t);
    }
    this.timers = [];
  }
}
