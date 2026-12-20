import { Component, HostListener } from '@angular/core';
import { UserDataService } from '../../../../../../services/user-data.service';
import { AchievementsService } from '../../../../../../services/achievements.service';
import { MuteButtonComponent } from '../../../../../../misc/mute-button/mute-button.component';
import { SoundEffectsService } from '../../../../../../services/sound-effects.service';
import { GameInstructionsComponent } from '../../../../../../misc/game-instructions/game-instructions.component';

@Component({
  selector: 'app-game-2048',
  standalone: true,
  imports: [GameInstructionsComponent, MuteButtonComponent],
  templateUrl: './game-2048.component.html',
  styleUrl: './game-2048.component.scss'
})
export class Game2048Component {
  board: number[][] = [];
  score = 0;
  bestScore = 0;
  totalGames = 0;
  won = false;
  gameOver = false;
  showInstructions = true;

  private touchStartX = 0;
  private touchStartY = 0;

  constructor(
    private userData: UserDataService,
    private sfx: SoundEffectsService,
    private achievements: AchievementsService
  ) {
    this.showInstructions = !this.userData.shouldSkipInstructions('game2048');
    this.bestScore = this.userData.getHighScore('game2048');
    this.totalGames = this.userData.getStat('game2048Total');
    this.resetGame();
  }

  resetGame(): void {
    this.board = Array.from({ length: 4 }, () => Array(4).fill(0));
    this.score = 0;
    this.won = false;
    this.gameOver = false;
    this.spawnTile();
    this.spawnTile();
  }

  @HostListener('window:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent): void {
    if (this.gameOver) {
      return;
    }
    const keyMap: Record<string, 'up' | 'down' | 'left' | 'right'> = {
      ArrowUp: 'up',
      w: 'up',
      W: 'up',
      ArrowDown: 'down',
      s: 'down',
      S: 'down',
      ArrowLeft: 'left',
      a: 'left',
      A: 'left',
      ArrowRight: 'right',
      d: 'right',
      D: 'right'
    };
    const dir = keyMap[event.key];
    if (dir) {
      event.preventDefault();
      this.move(dir);
    }
  }

  onTouchStart(event: TouchEvent): void {
    this.touchStartX = event.touches[0].clientX;
    this.touchStartY = event.touches[0].clientY;
  }

  onTouchEnd(event: TouchEvent): void {
    if (this.gameOver) {
      return;
    }
    const dx = event.changedTouches[0].clientX - this.touchStartX;
    const dy = event.changedTouches[0].clientY - this.touchStartY;
    if (Math.abs(dx) < 30 && Math.abs(dy) < 30) {
      return;
    }
    if (Math.abs(dx) > Math.abs(dy)) {
      this.move(dx > 0 ? 'right' : 'left');
    } else {
      this.move(dy > 0 ? 'down' : 'up');
    }
  }

  private move(dir: 'up' | 'down' | 'left' | 'right'): void {
    let moved = false;
    let maxMerged = 0;

    const slideAndMerge = (line: number[]): number[] => {
      const nonZero = line.filter((v) => v !== 0);
      const merged: number[] = [];
      for (let i = 0; i < nonZero.length; i++) {
        if (i + 1 < nonZero.length && nonZero[i] === nonZero[i + 1]) {
          const val = nonZero[i] * 2;
          if (val > maxMerged) maxMerged = val;
          merged.push(val);
          this.score += val;
          if (this.score > this.bestScore) {
            this.bestScore = this.score;
            this.userData.setHighScore('game2048', this.bestScore);
          }
          if (val === 2048) {
            this.won = true;
            this.achievements.trackEvent('tile_2048');
          }
          i++;
        } else {
          merged.push(nonZero[i]);
        }
      }
      while (merged.length < 4) {
        merged.push(0);
      }
      return merged;
    };

    for (let i = 0; i < 4; i++) {
      let line: number[] = [];
      for (let j = 0; j < 4; j++) {
        if (dir === 'left') line.push(this.board[i][j]);
        else if (dir === 'right') line.push(this.board[i][3 - j]);
        else if (dir === 'up') line.push(this.board[j][i]);
        else line.push(this.board[3 - j][i]);
      }

      const next = slideAndMerge(line);
      for (let j = 0; j < 4; j++) {
        if (next[j] !== line[j]) {
          moved = true;
        }
        if (dir === 'left') this.board[i][j] = next[j];
        else if (dir === 'right') this.board[i][3 - j] = next[j];
        else if (dir === 'up') this.board[j][i] = next[j];
        else this.board[3 - j][i] = next[j];
      }
    }

    if (moved) {
      if (maxMerged > 0) {
        this.sfx.playMerge(maxMerged);
      }
      this.spawnTile();
      if (!this.canMove()) {
        this.gameOver = true;
        this.sfx.playGameOver();
        this.totalGames = this.userData.incrementStat('game2048Total');
      }
    }
  }

  private spawnTile(): void {
    const empty: [number, number][] = [];
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        if (this.board[r][c] === 0) {
          empty.push([r, c]);
        }
      }
    }
    if (empty.length === 0) {
      return;
    }
    const [r, c] = empty[Math.floor(Math.random() * empty.length)];
    this.board[r][c] = Math.random() < 0.9 ? 2 : 4;
  }

  private canMove(): boolean {
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        const val = this.board[r][c];
        if (val === 0) return true;
        if (r < 3 && this.board[r + 1][c] === val) return true;
        if (c < 3 && this.board[r][c + 1] === val) return true;
      }
    }
    return false;
  }
}
