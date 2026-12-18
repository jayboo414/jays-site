import { CommonModule, isPlatformBrowser } from '@angular/common';
import {
  AfterViewInit,
  Component,
  ElementRef,
  HostListener,
  Inject,
  OnInit,
  PLATFORM_ID,
  QueryList,
  ViewChildren,
} from '@angular/core';
import { GameInstructionsComponent } from '../../../../../../misc/game-instructions/game-instructions.component';
import { MuteButtonComponent } from '../../../../../../misc/mute-button/mute-button.component';
import { SoundEffectsService } from '../../../../../../services/sound-effects.service';
import { UserDataService } from '../../../../../../services/user-data.service';

export type LotteryIcon = 'dollar' | 'mushroom' | 'cookie' | 'fish';

interface ScratchCell {
  index: number;
  icon: LotteryIcon;
  scratched: boolean;
  isWinningCell: boolean;
}

const ICONS: LotteryIcon[] = ['dollar', 'mushroom', 'cookie', 'fish'];

const LINES: number[][] = [
  // Rows
  [0, 1, 2, 3],
  [4, 5, 6, 7],
  [8, 9, 10, 11],
  [12, 13, 14, 15],
  // Columns
  [0, 4, 8, 12],
  [1, 5, 9, 13],
  [2, 6, 10, 14],
  [3, 7, 11, 15],
  // Diagonals
  [0, 5, 10, 15],
  [3, 6, 9, 12],
];

const CANVAS_W = 140;
const CANVAS_H = 140;
const BRUSH_RADIUS = 36;
const REVEAL_THRESHOLD = 0.45;
const WINS_KEY = 'lottery_wins';
const TOTAL_TICKETS_KEY = 'lottery_total_tickets';

@Component({
  selector: 'app-lottery',
  standalone: true,
  imports: [CommonModule, GameInstructionsComponent, MuteButtonComponent],
  templateUrl: './lottery.component.html',
  styleUrl: './lottery.component.scss',
})
export class LotteryComponent implements OnInit, AfterViewInit {
  @ViewChildren('scratchCanvas') canvasRefs!: QueryList<ElementRef<HTMLCanvasElement>>;

  showInstructions = true;
  cells: ScratchCell[] = [];
  isPointerDown = false;
  ticketState: 'playing' | 'won' | 'lost' = 'playing';
  wins = 0;
  totalTickets = 0;

  private readonly isBrowser: boolean;
  private lastPosByIndex = new Map<number, { x: number; y: number }>();
  private ticketCounted = false;

  constructor(
    @Inject(PLATFORM_ID) platformId: Object,
    private soundEffects: SoundEffectsService,
    private userData: UserDataService
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  ngOnInit(): void {
    this.showInstructions = !this.userData.shouldSkipInstructions('lottery');
    this.wins = this.userData.getHighScore(WINS_KEY);
    this.totalTickets = this.userData.getHighScore(TOTAL_TICKETS_KEY);
    this.generateTicket();
  }

  ngAfterViewInit(): void {
    if (this.isBrowser) {
      this.paintAllScratchLayers();
    }
  }

  onInstructionsStart(): void {
    this.showInstructions = false;
  }

  newTicket(): void {
    this.generateTicket();
    if (this.isBrowser) {
      setTimeout(() => this.paintAllScratchLayers(), 0);
    }
  }

  private generateTicket(): void {
    this.ticketState = 'playing';
    this.isPointerDown = false;
    this.ticketCounted = false;
    this.lastPosByIndex.clear();

    const shouldWin = Math.random() < 0.1;
    let grid: LotteryIcon[] = [];

    if (shouldWin) {
      grid = Array.from({ length: 16 }, () => ICONS[Math.floor(Math.random() * ICONS.length)]);
      const line = LINES[Math.floor(Math.random() * LINES.length)];
      const winIcon = ICONS[Math.floor(Math.random() * ICONS.length)];
      for (const idx of line) {
        grid[idx] = winIcon;
      }
    } else {
      do {
        grid = Array.from({ length: 16 }, () => ICONS[Math.floor(Math.random() * ICONS.length)]);
      } while (this.findWinningLines(grid).length > 0);
    }

    this.cells = grid.map((icon, index) => ({
      index,
      icon,
      scratched: false,
      isWinningCell: false,
    }));
  }

  private findWinningLines(grid: LotteryIcon[]): number[][] {
    const matched: number[][] = [];
    for (const line of LINES) {
      const first = grid[line[0]];
      if (line.every((idx) => grid[idx] === first)) {
        matched.push(line);
      }
    }
    return matched;
  }

  private paintAllScratchLayers(): void {
    if (!this.canvasRefs) return;
    this.canvasRefs.forEach((ref) => {
      const canvas = ref.nativeElement;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) return;

      ctx.globalCompositeOperation = 'source-over';
      ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

      // Metallic gray scratch-off foil
      const grad = ctx.createLinearGradient(0, 0, CANVAS_W, CANVAS_H);
      grad.addColorStop(0, '#9ca3af');
      grad.addColorStop(0.5, '#b4bbc6');
      grad.addColorStop(1, '#8b93a1');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      // Subtle diagonal scratch texture
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
      ctx.lineWidth = 2;
      for (let i = -CANVAS_H; i < CANVAS_W + CANVAS_H; i += 14) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i + CANVAS_H, CANVAS_H);
        ctx.stroke();
      }
    });
  }

  @HostListener('window:pointerup')
  @HostListener('window:pointercancel')
  onGlobalPointerUp(): void {
    this.isPointerDown = false;
    this.lastPosByIndex.clear();
  }

  onGridPointerDown(event: PointerEvent): void {
    if (this.showInstructions) return;
    event.preventDefault();
    const target = event.target as Element | null;
    if (target?.hasPointerCapture?.(event.pointerId)) {
      target.releasePointerCapture(event.pointerId);
    }
    this.isPointerDown = true;
    this.scratchFromPoint(event.clientX, event.clientY);
  }

  onGridPointerMove(event: PointerEvent): void {
    if (!this.isPointerDown || this.showInstructions) return;
    event.preventDefault();
    this.scratchFromPoint(event.clientX, event.clientY);
  }

  private scratchFromPoint(clientX: number, clientY: number): void {
    const el = document.elementFromPoint(clientX, clientY) as HTMLElement | null;
    const cellEl = el?.closest('[data-cell-index]') as HTMLElement | null;
    if (!cellEl) return;
    const index = Number(cellEl.dataset['cellIndex']);
    if (!Number.isNaN(index)) {
      this.scratchAt(index, clientX, clientY);
    }
  }

  private scratchAt(index: number, clientX: number, clientY: number): void {
    const cell = this.cells[index];
    if (!cell || cell.scratched) return;

    if (!this.ticketCounted) {
      this.ticketCounted = true;
      this.totalTickets++;
      this.userData.setHighScore(TOTAL_TICKETS_KEY, this.totalTickets);
    }

    const ref = this.canvasRefs.get(index);
    if (!ref) return;
    const canvas = ref.nativeElement;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const x = ((clientX - rect.left) / rect.width) * CANVAS_W;
    const y = ((clientY - rect.top) / rect.height) * CANVAS_H;

    ctx.globalCompositeOperation = 'destination-out';
    ctx.fillStyle = '#000000';
    ctx.strokeStyle = '#000000';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = BRUSH_RADIUS * 2;

    const prev = this.lastPosByIndex.get(index);
    ctx.beginPath();
    if (prev) {
      ctx.moveTo(prev.x, prev.y);
      ctx.lineTo(x, y);
      ctx.stroke();
    } else {
      ctx.arc(x, y, BRUSH_RADIUS, 0, Math.PI * 2);
      ctx.fill();
    }
    this.lastPosByIndex.set(index, { x, y });

    // Check scratched percentage
    const data = ctx.getImageData(0, 0, CANVAS_W, CANVAS_H).data;
    let cleared = 0;
    const totalPixels = CANVAS_W * CANVAS_H;
    // Sample every 4th pixel for speed
    for (let i = 3; i < data.length; i += 16) {
      if (data[i] < 40) cleared++;
    }
    const ratio = cleared / (totalPixels / 4);
    if (ratio >= REVEAL_THRESHOLD) {
      this.revealCell(index);
    }
  }

  private revealCell(index: number): void {
    const cell = this.cells[index];
    if (!cell || cell.scratched) return;
    cell.scratched = true;

    const ref = this.canvasRefs.get(index);
    if (ref) {
      const ctx = ref.nativeElement.getContext('2d', { willReadFrequently: true });
      if (ctx) {
        ctx.globalCompositeOperation = 'destination-out';
        ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
      }
    }

    this.evaluateTicket();
  }

  private evaluateTicket(): void {
    if (this.ticketState !== 'playing') return;

    // Check if any winning line has all 4 cells scratched
    const winningLines: number[][] = [];
    for (const line of LINES) {
      const first = this.cells[line[0]];
      if (line.every((idx) => this.cells[idx].scratched && this.cells[idx].icon === first.icon)) {
        winningLines.push(line);
      }
    }

    if (winningLines.length > 0) {
      this.ticketState = 'won';
      for (const line of winningLines) {
        for (const idx of line) {
          this.cells[idx].isWinningCell = true;
        }
      }
      this.wins++;
      this.userData.setHighScore(WINS_KEY, this.wins);
      this.soundEffects.playWin();
      return;
    }

    // If all 16 cells are scratched and no winning line
    if (this.cells.every((c) => c.scratched)) {
      this.ticketState = 'lost';
      this.soundEffects.playDeath();
    }
  }
}
