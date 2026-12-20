import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Component, HostListener, Inject, OnDestroy, OnInit, PLATFORM_ID } from '@angular/core';
import { GameInstructionsComponent } from '../../../../../../misc/game-instructions/game-instructions.component';
import { MuteButtonComponent } from '../../../../../../misc/mute-button/mute-button.component';
import { SoundEffectsService } from '../../../../../../services/sound-effects.service';
import { UserDataService } from '../../../../../../services/user-data.service';
import { AchievementsService } from '../../../../../../services/achievements.service';

type GameMode = 'timed' | 'zen';
type Operator = '+' | '-' | '×' | '÷';

interface MathQuestion {
  a: number;
  b: number;
  op: Operator;
  answer: number;
}

const TIMED_SECONDS = 120;
const HIGH_SCORE_KEY = 'math_timed';
const PLAYED_KEY = 'mathPlayed';

@Component({
  selector: 'app-math-game',
  standalone: true,
  imports: [CommonModule, GameInstructionsComponent, MuteButtonComponent],
  templateUrl: './math.component.html',
  styleUrl: './math.component.scss',
})
export class MathComponent implements OnInit, OnDestroy {
  showInstructions = true;
  mode: GameMode = 'timed';
  question!: MathQuestion;
  userInput = '';
  score = 0;
  highScore = 0;
  gamesPlayed = 0;
  newHighScore = false;
  private gameCounted = false;

  timeLeft = TIMED_SECONDS;
  isRunning = false;
  isFinished = false;
  justSolved = false;

  private timerId: ReturnType<typeof setInterval> | null = null;
  private flashTimer: ReturnType<typeof setTimeout> | null = null;
  private readonly divisionPairs: [number, number][] = [];
  private readonly isBrowser: boolean;

  constructor(
    @Inject(PLATFORM_ID) platformId: Object,
    private soundEffects: SoundEffectsService,
    private userData: UserDataService,
    private achievements: AchievementsService
  ) {
    this.isBrowser = isPlatformBrowser(platformId);

    // Precompute all valid division pairs (a, b in 1..100, a % b === 0, 1 < a / b < 100)
    for (let b = 1; b <= 100; b++) {
      for (let q = 2; q < 100; q++) {
        const a = b * q;
        if (a <= 100) {
          this.divisionPairs.push([a, b]);
        } else {
          break;
        }
      }
    }
  }

  ngOnInit(): void {
    this.showInstructions = !this.userData.shouldSkipInstructions('math');
    this.highScore = this.userData.getHighScore(HIGH_SCORE_KEY);
    this.gamesPlayed = this.userData.getStat(PLAYED_KEY);
    this.resetGame('timed');
  }

  onInstructionsStart(): void {
    this.showInstructions = false;
  }

  ngOnDestroy(): void {
    this.stopTimer();
    if (this.flashTimer) clearTimeout(this.flashTimer);
  }

  setMode(nextMode: GameMode): void {
    if (this.mode === nextMode && !this.isFinished) return;
    this.resetGame(nextMode);
  }

  resetGame(mode: GameMode = this.mode): void {
    this.stopTimer();
    this.mode = mode;
    this.score = 0;
    this.newHighScore = false;
    this.userInput = '';
    this.timeLeft = TIMED_SECONDS;
    this.isRunning = false;
    this.isFinished = false;
    this.gameCounted = false;
    this.question = this.generateQuestion();
  }

  private startTimer(): void {
    if (!this.isBrowser || this.mode !== 'timed' || this.isRunning) return;
    this.isRunning = true;
    this.timerId = setInterval(() => {
      if (this.timeLeft > 0) {
        this.timeLeft--;
      }
      if (this.timeLeft <= 0) {
        this.finishTimedGame();
      }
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
    if (this.score > this.highScore) {
      this.highScore = this.score;
      this.newHighScore = true;
      this.userData.setHighScore(HIGH_SCORE_KEY, this.highScore);
    }
  }

  private randInt(min: number, max: number): number {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  private generateQuestion(): MathQuestion {
    const ops: Operator[] = ['+', '-', '×', '÷'];
    const op = ops[Math.floor(Math.random() * ops.length)];

    if (op === '+') {
      const a = this.randInt(1, 50);
      const b = this.randInt(1, 50);
      return { a, b, op, answer: a + b };
    }

    if (op === '-') {
      const b = this.randInt(1, 99);
      const a = this.randInt(b + 1, 100);
      return { a, b, op, answer: a - b };
    }

    if (op === '×') {
      const a = this.randInt(1, 10);
      const b = this.randInt(1, 10);
      return { a, b, op, answer: a * b };
    }

    // Division: 1..100, first divisible by second, 1 < quotient < 100
    const [a, b] = this.divisionPairs[Math.floor(Math.random() * this.divisionPairs.length)];
    return { a, b, op, answer: a / b };
  }

  @HostListener('window:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent): void {
    if (this.showInstructions) return;
    if (event.metaKey || event.ctrlKey || event.altKey) return;

    if (this.isFinished) {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        this.resetGame('timed');
      }
      return;
    }

    if (event.key >= '0' && event.key <= '9') {
      event.preventDefault();
      this.appendDigit(event.key);
    } else if (event.key === 'Backspace' || event.key === 'Delete') {
      event.preventDefault();
      this.deleteDigit();
    }
  }

  appendDigit(digit: string): void {
    if (this.isFinished) return;
    if (!this.gameCounted) {
      this.gameCounted = true;
      this.gamesPlayed = this.userData.incrementStat(PLAYED_KEY);
    }
    if (this.mode === 'timed' && !this.isRunning) {
      this.startTimer();
    }
    if (this.userInput.length >= 4) return;
    if (this.userInput === '0') {
      this.userInput = digit;
    } else {
      this.userInput += digit;
    }
    this.checkAnswer();
  }

  deleteDigit(): void {
    if (this.isFinished || this.userInput.length === 0) return;
    this.userInput = this.userInput.slice(0, -1);
  }

  private checkAnswer(): void {
    if (this.userInput.length === 0) return;
    const val = Number(this.userInput);
    if (val === this.question.answer) {
      this.soundEffects.playWin();
      this.score++;
      if (this.score >= 30) this.achievements.trackEvent('adder');
      if (this.score >= 60) this.achievements.trackEvent('albert');

      if (this.mode === 'timed' && this.score > this.highScore) {
        this.highScore = this.score;
        this.newHighScore = true;
        this.userData.setHighScore(HIGH_SCORE_KEY, this.highScore);
      }

      this.justSolved = true;
      if (this.flashTimer) clearTimeout(this.flashTimer);
      this.flashTimer = setTimeout(() => {
        this.justSolved = false;
      }, 220);

      this.userInput = '';
      this.question = this.generateQuestion();
    }
  }

  get formattedTime(): string {
    const mins = Math.floor(this.timeLeft / 60);
    const secs = this.timeLeft % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }
}
