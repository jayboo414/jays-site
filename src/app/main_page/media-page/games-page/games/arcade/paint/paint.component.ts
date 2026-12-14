import { isPlatformBrowser } from '@angular/common';
import {
  AfterViewInit,
  Component,
  ElementRef,
  Inject,
  OnInit,
  PLATFORM_ID,
  ViewChild
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { GameInstructionsComponent } from '../../../../../../misc/game-instructions/game-instructions.component';
import { MuteButtonComponent } from '../../../../../../misc/mute-button/mute-button.component';
import { SoundEffectsService } from '../../../../../../services/sound-effects.service';
import { UserDataService } from '../../../../../../services/user-data.service';

export type BrushMedium = 'pencil' | 'watercolor' | 'crayon';

interface ColorSwatch {
  name: string;
  hex: string;
}

const PALETTE: ColorSwatch[] = [
  { name: 'Red', hex: '#dc2626' },
  { name: 'Orange', hex: '#f97316' },
  { name: 'Yellow', hex: '#facc15' },
  { name: 'Green', hex: '#16a34a' },
  { name: 'Blue', hex: '#2563eb' },
  { name: 'Indigo', hex: '#4f46e5' },
  { name: 'Violet', hex: '#9333ea' },
  { name: 'White', hex: '#ffffff' },
  { name: 'Black', hex: '#111111' },
  { name: 'Brown', hex: '#78350f' }
];

const STORAGE_KEY = 'jays_site_paint_slots_v1';

@Component({
  selector: 'app-paint',
  standalone: true,
  imports: [FormsModule, GameInstructionsComponent, MuteButtonComponent],
  templateUrl: './paint.component.html',
  styleUrl: './paint.component.scss'
})
export class PaintComponent implements OnInit, AfterViewInit {
  @ViewChild('paintCanvas') canvasRef!: ElementRef<HTMLCanvasElement>;

  readonly width = 880;
  readonly height = 540;
  readonly palette = PALETTE;

  showInstructions = true;
  mobileMenuOpen = false;
  selectedColor = '#dc2626';
  medium: BrushMedium = 'pencil';
  brushSize = 10;

  savedSlots: (string | null)[] = [null, null, null];
  gamesPlayed = 0;

  private ctx!: CanvasRenderingContext2D;
  private isDrawing = false;
  private lastX = 0;
  private lastY = 0;
  private hasDrawnThisSession = false;
  private readonly isBrowser: boolean;

  constructor(
    @Inject(PLATFORM_ID) platformId: Object,
    private userData: UserDataService,
    private sfx: SoundEffectsService
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  ngOnInit(): void {
    this.showInstructions = !this.userData.shouldSkipInstructions('paint');
    this.gamesPlayed = this.userData.getStat('paintPlayed');
    this.loadSlotsFromStorage();
  }

  ngAfterViewInit(): void {
    if (!this.isBrowser) return;
    const canvas = this.canvasRef.nativeElement;
    this.ctx = canvas.getContext('2d')!;
    this.clearCanvas(false);
  }

  onInstructionsStart(): void {
    this.showInstructions = false;
  }

  selectColor(hex: string): void {
    this.selectedColor = hex;
    this.sfx.playClick();
  }

  setMedium(medium: BrushMedium): void {
    this.medium = medium;
    this.sfx.playClick();
  }

  clearCanvas(playSound = true): void {
    if (!this.ctx) return;
    this.ctx.save();
    this.ctx.globalAlpha = 1;
    this.ctx.fillStyle = '#ffffff';
    this.ctx.fillRect(0, 0, this.width, this.height);
    this.ctx.restore();
    if (playSound) {
      this.sfx.playFlip();
    }
  }

  saveToSlot(index: number): void {
    if (!this.isBrowser || !this.canvasRef) return;
    const dataUrl = this.canvasRef.nativeElement.toDataURL('image/png');
    this.savedSlots[index] = dataUrl;
    this.persistSlots();
    this.sfx.playWin();
  }

  loadFromSlot(index: number): void {
    if (!this.isBrowser || !this.ctx) return;
    const dataUrl = this.savedSlots[index];
    if (!dataUrl) return;

    const img = new Image();
    img.onload = () => {
      this.clearCanvas(false);
      this.ctx.drawImage(img, 0, 0, this.width, this.height);
      this.sfx.playFlip();
    };
    img.src = dataUrl;
  }

  deleteSlot(index: number): void {
    this.savedSlots[index] = null;
    this.persistSlots();
    this.sfx.playClick();
  }

  downloadJpeg(): void {
    if (!this.isBrowser || !this.canvasRef) return;
    const dataUrl = this.canvasRef.nativeElement.toDataURL('image/jpeg', 0.92);
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `painting-${Date.now()}.jpg`;
    link.click();
    this.sfx.playWin();
  }

  onPointerDown(event: PointerEvent): void {
    if (this.showInstructions || !this.ctx) return;
    const canvas = this.canvasRef.nativeElement;
    canvas.setPointerCapture(event.pointerId);

    const { x, y } = this.getCanvasCoords(event);
    this.isDrawing = true;
    this.lastX = x;
    this.lastY = y;

    if (!this.hasDrawnThisSession) {
      this.hasDrawnThisSession = true;
      this.gamesPlayed = this.userData.incrementStat('paintPlayed');
    }

    this.stampBrush(x, y);
  }

  onPointerMove(event: PointerEvent): void {
    if (!this.isDrawing || !this.ctx) return;
    const { x, y } = this.getCanvasCoords(event);
    this.drawInterpolated(this.lastX, this.lastY, x, y);
    this.lastX = x;
    this.lastY = y;
  }

  onPointerUp(event: PointerEvent): void {
    if (!this.isDrawing) return;
    this.isDrawing = false;
    const canvas = this.canvasRef.nativeElement;
    if (canvas.hasPointerCapture(event.pointerId)) {
      canvas.releasePointerCapture(event.pointerId);
    }
  }

  private getCanvasCoords(event: PointerEvent): { x: number; y: number } {
    const canvas = this.canvasRef.nativeElement;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * this.width,
      y: ((event.clientY - rect.top) / rect.height) * this.height
    };
  }

  private drawInterpolated(x0: number, y0: number, x1: number, y1: number): void {
    const dist = Math.hypot(x1 - x0, y1 - y0);
    const stepSize = Math.max(1.2, this.brushSize * (this.medium === 'watercolor' ? 0.25 : 0.18));
    const steps = Math.max(1, Math.ceil(dist / stepSize));

    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      this.stampBrush(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t);
    }
  }

  private stampBrush(x: number, y: number): void {
    const ctx = this.ctx;
    const r = this.brushSize / 2;
    ctx.save();

    if (this.medium === 'pencil') {
      // Crisp colored pencil with subtle paper-tooth stipple
      ctx.fillStyle = this.selectedColor;
      ctx.globalAlpha = 0.85;
      ctx.beginPath();
      ctx.arc(x, y, Math.max(1, r * 0.72), 0, Math.PI * 2);
      ctx.fill();

      // Micro grain specks along edge
      const specks = Math.max(2, Math.round(r * 0.8));
      ctx.globalAlpha = 0.45;
      for (let i = 0; i < specks; i++) {
        const ang = Math.random() * Math.PI * 2;
        const dist = Math.random() * r * 0.9;
        ctx.fillRect(x + Math.cos(ang) * dist, y + Math.sin(ang) * dist, 1.4, 1.4);
      }
    } else if (this.medium === 'watercolor') {
      // Soft translucent watercolor wash with feathered radial bleed
      const washR = Math.max(4, r * 1.45);
      const grad = ctx.createRadialGradient(x, y, washR * 0.1, x, y, washR);
      grad.addColorStop(0, this.hexToRgba(this.selectedColor, 0.14));
      grad.addColorStop(0.65, this.hexToRgba(this.selectedColor, 0.08));
      grad.addColorStop(1, this.hexToRgba(this.selectedColor, 0));
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(x, y, washR, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Wax crayon: coarse textured grain clusters that leave white paper speckles
      ctx.fillStyle = this.selectedColor;
      const grains = Math.max(8, Math.round(r * 3.2));
      for (let i = 0; i < grains; i++) {
        const ang = Math.random() * Math.PI * 2;
        const dist = Math.sqrt(Math.random()) * r * 1.1;
        const gx = x + Math.cos(ang) * dist;
        const gy = y + Math.sin(ang) * dist;
        const size = 1.5 + Math.random() * 2.2;
        ctx.globalAlpha = 0.35 + Math.random() * 0.5;
        ctx.fillRect(gx, gy, size, size);
      }
    }

    ctx.restore();
  }

  private hexToRgba(hex: string, alpha: number): string {
    const clean = hex.replace('#', '');
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  private loadSlotsFromStorage(): void {
    if (!this.isBrowser) return;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length === 3) {
        this.savedSlots = parsed.map((v) => (typeof v === 'string' ? v : null));
      }
    } catch {
      this.savedSlots = [null, null, null];
    }
  }

  private persistSlots(): void {
    if (!this.isBrowser) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.savedSlots));
    } catch {
      // Ignore storage quota errors
    }
  }
}
