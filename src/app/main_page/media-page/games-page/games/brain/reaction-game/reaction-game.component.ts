import { Component, HostListener, OnDestroy } from '@angular/core';
import { UserDataService } from '../../../../../../services/user-data.service';
import { AchievementsService } from '../../../../../../services/achievements.service';
import { SoundEffectsService } from '../../../../../../services/sound-effects.service';
import { MuteButtonComponent } from '../../../../../../misc/mute-button/mute-button.component';
import { GameInstructionsComponent } from '../../../../../../misc/game-instructions/game-instructions.component';

type GameState = 'idle' | 'waiting' | 'ready' | 'result' | 'tooSoon';

@Component({
  selector: 'app-reaction-game',
  standalone: true,
  imports: [GameInstructionsComponent, MuteButtonComponent],
  templateUrl: './reaction-game.component.html',
  styleUrl: './reaction-game.component.scss'
})
export class ReactionGameComponent implements OnDestroy {
  state: GameState = 'idle';
  reactionTime: number | null = null;
  bestTimes: Record<'color' | 'sound' | 'random', number | null> = {
    color: null,
    sound: null,
    random: null
  };
  screenColor: string | null = null;
  showInstructions = true;
  mode: 'color' | 'sound' | 'random' = 'color';
  activeCue: 'color' | 'sound' = 'color';
  gamesPlayed = 0;

  private timeoutId: ReturnType<typeof setTimeout> | null = null;
  private startTime = 0;

  constructor(
    private userData: UserDataService,
    private sfx: SoundEffectsService,
    private achievements: AchievementsService
  ) {
    this.showInstructions = !this.userData.shouldSkipInstructions('reaction');
    this.gamesPlayed = this.userData.getStat('reactionPlayed');
    this.bestTimes = {
      color: this.userData.getBestReactionTime('color'),
      sound: this.userData.getBestReactionTime('sound'),
      random: this.userData.getBestReactionTime('random')
    };
  }

  start(selectedMode: 'color' | 'sound' | 'random' = this.mode): void {
    this.clearTimer();
    this.mode = selectedMode;
    this.activeCue = selectedMode === 'random' ? (Math.random() < 0.5 ? 'color' : 'sound') : selectedMode;
    this.state = 'waiting';
    this.reactionTime = null;
    this.screenColor = null;

    const delay = Math.random() * 10000;
    this.timeoutId = setTimeout(() => {
      if (this.activeCue === 'color') {
        this.screenColor = `hsl(${Math.floor(Math.random() * 360)}, 80%, 45%)`;
      } else {
        this.sfx.playScore();
      }
      this.startTime = performance.now();
      this.state = 'ready';
    }, delay);
  }

  @HostListener('window:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent): void {
    if (event.ctrlKey || event.metaKey || event.altKey) {
      return;
    }

    if (this.state === 'waiting' || this.state === 'ready') {
      event.preventDefault();
      this.handleReaction();
    }
  }

  onStageTap(): void {
    if (this.state === 'waiting' || this.state === 'ready') {
      this.handleReaction();
    }
  }

  private handleReaction(): void {
    if (this.state === 'waiting') {
      this.clearTimer();
      this.state = 'tooSoon';
    } else if (this.state === 'ready') {
      this.reactionTime = Math.round(performance.now() - this.startTime);
      if (this.reactionTime < 300) this.achievements.trackEvent('flash');
      this.gamesPlayed = this.userData.incrementStat('reactionPlayed');
      const currentBest = this.bestTimes[this.mode];
      if (currentBest === null || this.reactionTime < currentBest) {
        this.bestTimes[this.mode] = this.reactionTime;
        this.userData.setBestReactionTime(this.reactionTime, this.mode);
      }
      this.state = 'result';
    }
  }

  ngOnDestroy(): void {
    this.clearTimer();
  }

  private clearTimer(): void {
    if (this.timeoutId !== null) {
      clearTimeout(this.timeoutId);
      this.timeoutId = null;
    }
  }
}
