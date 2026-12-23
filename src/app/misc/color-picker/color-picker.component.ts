import { Component, ElementRef, EventEmitter, HostListener, Input, Output } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-color-picker',
  standalone: true,
  imports: [TranslatePipe],
  template: `
    <div class="cp-wrap">
      <button
        type="button"
        class="cp-swatch-btn"
        [attr.aria-label]="ariaLabel"
        [attr.aria-expanded]="open"
        (click)="toggle($event)"
      >
        <span class="cp-swatch" [style.background]="value"></span>
        <span class="cp-hex">{{ value }}</span>
      </button>

      @if (open) {
        <div class="cp-popover" (click)="$event.stopPropagation()">
          <div class="cp-mode-toggle">
            <button
              type="button"
              class="cp-mode-btn"
              [class.active]="mode === 'swatches'"
              (click)="mode = 'swatches'"
            >{{ 'COLOR_PICKER.SWATCHES' | translate }}</button>
            <button
              type="button"
              class="cp-mode-btn"
              [class.active]="mode === 'gradient'"
              (click)="mode = 'gradient'"
            >{{ 'COLOR_PICKER.GRADIENT' | translate }}</button>
          </div>

          @if (mode === 'swatches') {
            <div class="cp-grid">
              @for (color of presetColors; track color) {
                <button
                  type="button"
                  class="cp-dot"
                  [class.selected]="color.toLowerCase() === value.toLowerCase()"
                  [style.background]="color"
                  [title]="color"
                  (click)="selectColor(color)"
                ></button>
              }
            </div>
          } @else {
            <div class="cp-gradient-panel">
              <div
                class="cp-sv-box"
                [style.background]="hueCssColor"
                (mousedown)="startSvDrag($event)"
              >
                <div class="cp-sv-white"></div>
                <div class="cp-sv-black"></div>
                <span
                  class="cp-sv-cursor"
                  [style.left.%]="sat * 100"
                  [style.top.%]="(1 - val) * 100"
                ></span>
              </div>
              <label class="cp-slider-label">
                {{ 'COLOR_PICKER.HUE' | translate }}
                <input
                  type="range"
                  min="0"
                  max="360"
                  [value]="hue"
                  class="cp-hue-slider"
                  (input)="onHueChange($event)"
                />
              </label>
              <label class="cp-slider-label">
                {{ 'COLOR_PICKER.BRIGHTNESS' | translate }}
                <input
                  type="range"
                  min="0"
                  max="100"
                  [value]="round(val * 100)"
                  class="cp-bright-slider"
                  (input)="onBrightnessChange($event)"
                />
              </label>
            </div>
          }

          <div class="cp-hex-row">
            <input
              type="text"
              class="cp-hex-input"
              [value]="value"
              maxlength="7"
              placeholder="#000000"
              (input)="onHexInput($event)"
            />
            <button type="button" class="cp-done-btn" (click)="open = false">{{ 'COLOR_PICKER.DONE' | translate }}</button>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .cp-wrap {
      position: relative;
      display: inline-block;
    }

    .cp-swatch-btn {
      display: inline-flex;
      align-items: center;
      gap: 0.45rem;
      padding: 0.3rem 0.55rem;
      background: #ffffff;
      border: 3px solid #000000;
      cursor: pointer;
      font-family: inherit;
      font-weight: 800;
      font-size: 0.85rem;
      color: #000000;
    }

    .cp-swatch {
      width: 22px;
      height: 22px;
      border: 2px solid #000000;
      display: inline-block;
      flex-shrink: 0;
    }

    .cp-hex {
      font-family: monospace;
      text-transform: uppercase;
    }

    .cp-popover {
      position: absolute;
      right: 0;
      top: calc(100% + 6px);
      z-index: 500;
      width: 236px;
      padding: 0.65rem;
      background: #ffffff;
      border: 3px solid #000000;
      box-shadow: 0 10px 26px rgba(0, 0, 0, 0.28);
    }

    .cp-mode-toggle {
      display: flex;
      gap: 0.35rem;
      margin-bottom: 0.55rem;
    }

    .cp-mode-btn {
      flex: 1;
      padding: 0.22rem 0.4rem;
      border: 2px solid #000000;
      background: #ffffff;
      color: #000000;
      font-weight: 800;
      font-size: 0.78rem;
      cursor: pointer;
    }

    .cp-mode-btn.active {
      background: #000000;
      color: #ffffff;
    }

    .cp-grid {
      display: grid;
      grid-template-columns: repeat(6, 1fr);
      gap: 0.4rem;
      margin-bottom: 0.6rem;
    }

    .cp-dot {
      width: 28px;
      height: 28px;
      border: 2px solid #000000;
      cursor: pointer;
      padding: 0;
      border-radius: 4px;
    }

    .cp-dot.selected {
      outline: 3px solid #871fc3;
      outline-offset: 1px;
    }

    .cp-gradient-panel {
      display: flex;
      flex-direction: column;
      gap: 0.45rem;
      margin-bottom: 0.6rem;
    }

    .cp-sv-box {
      position: relative;
      width: 100%;
      height: 120px;
      border: 2px solid #000000;
      cursor: crosshair;
      overflow: hidden;
    }

    .cp-sv-white {
      position: absolute;
      inset: 0;
      background: linear-gradient(90deg, #ffffff, rgba(255, 255, 255, 0));
    }

    .cp-sv-black {
      position: absolute;
      inset: 0;
      background: linear-gradient(0deg, #000000, rgba(0, 0, 0, 0));
    }

    .cp-sv-cursor {
      position: absolute;
      width: 12px;
      height: 12px;
      border-radius: 50%;
      border: 2px solid #ffffff;
      box-shadow: 0 0 0 1.5px #000000;
      transform: translate(-50%, -50%);
      pointer-events: none;
    }

    .cp-slider-label {
      display: flex;
      flex-direction: column;
      gap: 0.2rem;
      font-size: 0.75rem;
      font-weight: 800;
      text-align: left;
      color: #000000;
    }

    .cp-hue-slider {
      width: 100%;
      height: 12px;
      appearance: none;
      border: 2px solid #000000;
      border-radius: 4px;
      background: linear-gradient(90deg, #ff0000, #ffff00, #00ff00, #00ffff, #0000ff, #ff00ff, #ff0000);
      cursor: pointer;
    }

    .cp-bright-slider {
      width: 100%;
      height: 12px;
      appearance: none;
      border: 2px solid #000000;
      border-radius: 4px;
      background: linear-gradient(90deg, #000000, #ffffff);
      cursor: pointer;
    }

    .cp-hex-row {
      display: flex;
      gap: 0.4rem;
    }

    .cp-hex-input {
      flex: 1;
      min-width: 0;
      padding: 0.25rem 0.4rem;
      border: 2px solid #000000;
      font-family: monospace;
      font-size: 0.85rem;
      font-weight: 700;
    }

    .cp-done-btn {
      padding: 0.25rem 0.55rem;
      border: 2px solid #000000;
      background: #000000;
      color: #ffffff;
      font-weight: 800;
      font-size: 0.8rem;
      cursor: pointer;
    }
  `]
})
export class ColorPickerComponent {
  @Input() value = '#000000';
  @Input() ariaLabel = 'Choose color';
  @Output() colorChange = new EventEmitter<string>();

  open = false;
  mode: 'swatches' | 'gradient' = 'swatches';
  hue = 280;
  sat = 0.8;
  val = 0.75;

  presetColors = [
    '#000000', '#1f2937', '#475569', '#94a3b8', '#e2e8f0', '#ffffff',
    '#7f1d1d', '#dc2626', '#f97316', '#f59e0b', '#facc15', '#fef08a',
    '#14532d', '#16a34a', '#22c55e', '#0d9488', '#06b6d4', '#38bdf8',
    '#1e3a8a', '#2563eb', '#4f46e5', '#7c3aed', '#871fc3', '#ec4899'
  ];

  private draggingSv = false;
  private svRect: DOMRect | null = null;

  constructor(private host: ElementRef<HTMLElement>) {}

  get hueCssColor(): string {
    return `hsl(${this.hue}, 100%, 50%)`;
  }

  round(n: number): number {
    return Math.round(n);
  }

  toggle(event: Event): void {
    event.stopPropagation();
    this.open = !this.open;
    if (this.open) {
      this.syncHsvFromHex(this.value);
    }
  }

  selectColor(color: string): void {
    this.value = color;
    this.syncHsvFromHex(color);
    this.colorChange.emit(color);
  }

  onHexInput(event: Event): void {
    const val = (event.target as HTMLInputElement).value.trim();
    if (/^#[0-9a-fA-F]{6}$/.test(val)) {
      this.value = val;
      this.syncHsvFromHex(val);
      this.colorChange.emit(val);
    }
  }

  startSvDrag(event: MouseEvent): void {
    event.preventDefault();
    this.draggingSv = true;
    this.svRect = (event.currentTarget as HTMLElement).getBoundingClientRect();
    this.updateSv(event.clientX, event.clientY);
  }

  onHueChange(event: Event): void {
    this.hue = Number((event.target as HTMLInputElement).value);
    this.emitHsv();
  }

  onBrightnessChange(event: Event): void {
    this.val = Number((event.target as HTMLInputElement).value) / 100;
    this.emitHsv();
  }

  @HostListener('document:mousemove', ['$event'])
  onMouseMove(event: MouseEvent): void {
    if (!this.draggingSv || !this.svRect) return;
    this.updateSv(event.clientX, event.clientY);
  }

  @HostListener('document:mouseup')
  onMouseUp(): void {
    this.draggingSv = false;
    this.svRect = null;
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (this.open && !this.host.nativeElement.contains(event.target as Node)) {
      this.open = false;
    }
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.open = false;
  }

  private updateSv(clientX: number, clientY: number): void {
    if (!this.svRect) return;
    const x = Math.min(Math.max(clientX - this.svRect.left, 0), this.svRect.width);
    const y = Math.min(Math.max(clientY - this.svRect.top, 0), this.svRect.height);
    this.sat = x / this.svRect.width;
    this.val = 1 - y / this.svRect.height;
    this.emitHsv();
  }

  private emitHsv(): void {
    const hex = this.hsvToHex(this.hue, this.sat, this.val);
    this.value = hex;
    this.colorChange.emit(hex);
  }

  private hsvToHex(h: number, s: number, v: number): string {
    const c = v * s;
    const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
    const m = v - c;
    let r = 0, g = 0, b = 0;
    if (h < 60) [r, g, b] = [c, x, 0];
    else if (h < 120) [r, g, b] = [x, c, 0];
    else if (h < 180) [r, g, b] = [0, c, x];
    else if (h < 240) [r, g, b] = [0, x, c];
    else if (h < 300) [r, g, b] = [x, 0, c];
    else [r, g, b] = [c, 0, x];
    const toHex = (n: number) => Math.round((n + m) * 255).toString(16).padStart(2, '0');
    return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
  }

  private syncHsvFromHex(hex: string): void {
    if (!/^#[0-9a-fA-F]{6}$/.test(hex)) return;
    const r = parseInt(hex.slice(1, 3), 16) / 255;
    const g = parseInt(hex.slice(3, 5), 16) / 255;
    const b = parseInt(hex.slice(5, 7), 16) / 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const d = max - min;
    let h = 0;
    if (d !== 0) {
      if (max === r) h = 60 * (((g - b) / d) % 6);
      else if (max === g) h = 60 * ((b - r) / d + 2);
      else h = 60 * ((r - g) / d + 4);
    }
    if (h < 0) h += 360;
    this.hue = Math.round(h);
    this.sat = max === 0 ? 0 : d / max;
    this.val = max;
  }
}
