import { Component, Inject, OnDestroy, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { GameInstructionsComponent } from '../../../../../../misc/game-instructions/game-instructions.component';
import { MuteButtonComponent } from '../../../../../../misc/mute-button/mute-button.component';
import { SoundEffectsService } from '../../../../../../services/sound-effects.service';
import { UserDataService } from '../../../../../../services/user-data.service';

// Board indices (counter-clockwise):
// P2 (top, right-to-left): 12, 11, 10, 9, 8, 7
// P2 Store (left): 13
// P1 (bottom, left-to-right): 0, 1, 2, 3, 4, 5
// P1 Store (right): 6

const P1_STORE = 6;
const P2_STORE = 13;
const INITIAL_SEEDS = 4;

@Component({
  selector: 'app-mancala',
  standalone: true,
  imports: [GameInstructionsComponent, MuteButtonComponent],
  templateUrl: './mancala.component.html',
  styleUrl: './mancala.component.scss'
})
export class MancalaComponent implements OnDestroy {
  readonly p1Pits = [0, 1, 2, 3, 4, 5];
  readonly p2PitsDisplay = [12, 11, 10, 9, 8, 7];

  showInstructions = true;
  showMobileInfo = false;
  simpleGraphics = false;
  mode: 'pvc' | 'pvp' = 'pvc';
  pits: number[] = [];
  currentPlayer: 1 | 2 = 1;
  winner: 0 | 1 | 2 | 'draw' = 0;
  isAnimating = false;
  activePitIndex: number | null = null;
  statusBanner = '';

  gamesPlayed = 0;
  p1Wins = 0;
  p2Wins = 0;
  draws = 0;

  private timers: ReturnType<typeof setTimeout>[] = [];
  private readonly isBrowser: boolean;

  constructor(
    @Inject(PLATFORM_ID) platformId: Object,
    private userData: UserDataService,
    private sfx: SoundEffectsService
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
    this.showInstructions = !this.userData.shouldSkipInstructions('mancala');
    this.gamesPlayed = this.userData.getStat('mancalaPlayed');
    this.p1Wins = this.userData.getStat('mancalaP1Wins');
    this.p2Wins = this.userData.getStat('mancalaP2Wins');
    this.draws = this.userData.getStat('mancalaDraws');
    this.resetGame();
  }

  ngOnDestroy(): void {
    this.clearTimers();
  }

  onInstructionsStart(): void {
    this.showInstructions = false;
  }

  setMode(mode: 'pvc' | 'pvp'): void {
    if (this.mode === mode) return;
    this.mode = mode;
    this.resetGame();
  }

  resetGame(): void {
    this.clearTimers();
    this.pits = Array(14).fill(INITIAL_SEEDS);
    this.pits[P1_STORE] = 0;
    this.pits[P2_STORE] = 0;
    this.currentPlayer = 1;
    this.winner = 0;
    this.isAnimating = false;
    this.activePitIndex = null;
    this.statusBanner = '';
  }

  get p1Score(): number {
    return this.pits[P1_STORE];
  }

  get p2Score(): number {
    return this.pits[P2_STORE];
  }

  isPitPlayable(idx: number): boolean {
    if (this.showInstructions || this.winner || this.isAnimating) return false;
    if (this.mode === 'pvc' && this.currentPlayer === 2) return false;
    if (this.pits[idx] <= 0) return false;
    return this.currentPlayer === 1 ? idx >= 0 && idx <= 5 : idx >= 7 && idx <= 12;
  }

  selectPit(idx: number): void {
    if (!this.isPitPlayable(idx)) return;
    this.executeMove(idx);
  }

  toggleSimpleGraphics(): void {
    this.simpleGraphics = !this.simpleGraphics;
  }

  getPebbleSlots(count: number): number[] {
    const visible = this.simpleGraphics ? Math.min(count, 24) : count;
    return Array.from({ length: visible }, (_, i) => i);
  }

  private executeMove(startIdx: number): void {
    const seeds = this.pits[startIdx];
    if (seeds <= 0) return;

    this.isAnimating = true;
    this.statusBanner = '';
    this.pits[startIdx] = 0;
    this.activePitIndex = startIdx;
    this.sfx.playMove();

    const oppStore = this.currentPlayer === 1 ? P2_STORE : P1_STORE;
    const ownStore = this.currentPlayer === 1 ? P1_STORE : P2_STORE;

    // Build step-by-step sowing path
    const targets: number[] = [];
    let cursor = startIdx;
    for (let i = 0; i < seeds; i++) {
      cursor = (cursor + 1) % 14;
      if (cursor === oppStore) {
        cursor = (cursor + 1) % 14;
      }
      targets.push(cursor);
    }

    const stepMs = this.isBrowser ? Math.min(115, Math.max(60, Math.round(700 / targets.length))) : 0;

    targets.forEach((targetIdx, step) => {
      const t = setTimeout(() => {
        this.pits[targetIdx]++;
        this.activePitIndex = targetIdx;
        this.sfx.playClick();

        if (step === targets.length - 1) {
          this.finishMove(targetIdx, ownStore);
        }
      }, (step + 1) * stepMs);
      this.timers.push(t);
    });
  }

  private finishMove(lastIdx: number, ownStore: number): void {
    let extraTurn = false;

    if (lastIdx === ownStore) {
      extraTurn = true;
      this.statusBanner = `${this.playerLabel(this.currentPlayer)} landed in their store — Extra Turn!`;
      this.sfx.playScore();
    } else if (this.isOwnPit(lastIdx, this.currentPlayer) && this.pits[lastIdx] === 1) {
      const oppositeIdx = 12 - lastIdx;
      const oppositeSeeds = this.pits[oppositeIdx];
      if (oppositeSeeds > 0) {
        const captured = oppositeSeeds + 1;
        this.pits[lastIdx] = 0;
        this.pits[oppositeIdx] = 0;
        this.pits[ownStore] += captured;
        this.statusBanner = `${this.playerLabel(this.currentPlayer)} captured ${captured} seeds!`;
        this.sfx.playPowerUp();
      }
    }

    // Check if either side is now completely empty
    const p1Empty = this.p1Pits.every((i) => this.pits[i] === 0);
    const p2Empty = this.p2PitsDisplay.every((i) => this.pits[i] === 0);

    if (p1Empty || p2Empty) {
      for (const i of this.p1Pits) {
        this.pits[P1_STORE] += this.pits[i];
        this.pits[i] = 0;
      }
      for (const i of this.p2PitsDisplay) {
        this.pits[P2_STORE] += this.pits[i];
        this.pits[i] = 0;
      }

      this.isAnimating = false;
      this.activePitIndex = null;
      this.gamesPlayed = this.userData.incrementStat('mancalaPlayed');

      if (this.pits[P1_STORE] > this.pits[P2_STORE]) {
        this.winner = 1;
        this.p1Wins = this.userData.incrementStat('mancalaP1Wins');
        this.statusBanner = `${this.playerLabel(1)} Wins ${this.pits[P1_STORE]} – ${this.pits[P2_STORE]}!`;
        this.sfx.playWin();
      } else if (this.pits[P2_STORE] > this.pits[P1_STORE]) {
        this.winner = 2;
        this.p2Wins = this.userData.incrementStat('mancalaP2Wins');
        this.statusBanner = `${this.playerLabel(2)} Wins ${this.pits[P2_STORE]} – ${this.pits[P1_STORE]}!`;
        if (this.mode === 'pvc') {
          this.sfx.playGameOver();
        } else {
          this.sfx.playWin();
        }
      } else {
        this.winner = 'draw';
        this.draws = this.userData.incrementStat('mancalaDraws');
        this.statusBanner = `Draw! ${this.pits[P1_STORE]} – ${this.pits[P2_STORE]}`;
      }
      return;
    }

    if (!extraTurn) {
      this.currentPlayer = this.currentPlayer === 1 ? 2 : 1;
    }

    this.isAnimating = false;
    this.activePitIndex = null;

    if (this.mode === 'pvc' && this.currentPlayer === 2 && !this.winner) {
      const cpuTimer = setTimeout(() => this.runComputerMove(), 420);
      this.timers.push(cpuTimer);
    }
  }

  private runComputerMove(): void {
    if (this.winner || this.currentPlayer !== 2 || this.isAnimating) return;

    const validPits = this.p2PitsDisplay.filter((idx) => this.pits[idx] > 0);
    if (validPits.length === 0) return;

    // Evaluate each move by simulated store gain, extra turn bonus, and capture potential
    let bestPit = validPits[0];
    let bestScore = -Infinity;

    for (const pit of validPits) {
      const score = this.evaluateCpuMove(pit);
      if (score > bestScore) {
        bestScore = score;
        bestPit = pit;
      }
    }

    this.executeMove(bestPit);
  }

  private evaluateCpuMove(startIdx: number): number {
    const sim = [...this.pits];
    const seeds = sim[startIdx];
    sim[startIdx] = 0;

    let cursor = startIdx;
    for (let i = 0; i < seeds; i++) {
      cursor = (cursor + 1) % 14;
      if (cursor === P1_STORE) {
        cursor = (cursor + 1) % 14;
      }
      sim[cursor]++;
    }

    let score = (sim[P2_STORE] - this.pits[P2_STORE]) * 3;

    // Free turn bonus
    if (cursor === P2_STORE) {
      score += 8;
    }

    // Capture bonus
    if (cursor >= 7 && cursor <= 12 && sim[cursor] === 1) {
      const opp = 12 - cursor;
      if (sim[opp] > 0) {
        score += (sim[opp] + 1) * 3.5;
      }
    }

    // Small tie-breaker preferring pits closer to CPU store when otherwise equal
    score += cursor * 0.01;
    return score;
  }

  private isOwnPit(idx: number, player: 1 | 2): boolean {
    return player === 1 ? idx >= 0 && idx <= 5 : idx >= 7 && idx <= 12;
  }

  private playerLabel(player: 1 | 2): string {
    if (player === 1) return 'Player 1';
    return this.mode === 'pvc' ? 'Computer' : 'Player 2';
  }

  private clearTimers(): void {
    for (const t of this.timers) {
      clearTimeout(t);
    }
    this.timers = [];
  }
}
