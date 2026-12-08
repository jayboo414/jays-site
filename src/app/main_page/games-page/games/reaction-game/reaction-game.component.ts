import { Component, HostListener, OnDestroy } from '@angular/core';
import { UserDataService } from '../../../../services/user-data.service';
import { GameInstructionsComponent } from '../../../../misc/game-instructions/game-instructions.component';

type GameState = 'idle' | 'waiting' | 'ready' | 'result' | 'tooSoon';

@Component({
  selector: 'app-reaction-game',
  standalone: true,
  imports: [GameInstructionsComponent],
  templateUrl: './reaction-game.component.html',
  styleUrl: './reaction-game.component.scss'
})
export class ReactionGameComponent implements OnDestroy {
  state: GameState = 'idle';
  reactionTime: number | null = null;
  bestTime: number | null = null;
  screenColor: string | null = null;
  showInstructions = true;

  private timeoutId: ReturnType<typeof setTimeout> | null = null;
  private startTime = 0;

  constructor(private userData: UserDataService) {
    this.showInstructions = !this.userData.shouldSkipInstructions('reaction');
    this.bestTime = this.userData.getBestReactionTime();
  }

  start(): void {
    this.clearTimer();
    this.state = 'waiting';
    this.reactionTime = null;
    this.screenColor = null;

    const delay = Math.random() * 10000;
    this.timeoutId = setTimeout(() => {
      this.screenColor = `hsl(${Math.floor(Math.random() * 360)}, 80%, 45%)`;
      this.startTime = performance.now();
      this.state = 'ready';
    }, delay);
  }

  @HostListener('window:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent): void {
    if (event.ctrlKey || event.metaKey || event.altKey) {
      return;
    }

    if (this.state === 'waiting') {
      event.preventDefault();
      this.clearTimer();
      this.state = 'tooSoon';
    } else if (this.state === 'ready') {
      event.preventDefault();
      this.reactionTime = Math.round(performance.now() - this.startTime);
      if (this.bestTime === null || this.reactionTime < this.bestTime) {
        this.bestTime = this.reactionTime;
        this.userData.setBestReactionTime(this.bestTime);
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
