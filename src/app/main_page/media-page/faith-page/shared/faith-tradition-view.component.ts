import { isPlatformBrowser } from '@angular/common';
import {
  AfterViewInit,
  Component,
  ElementRef,
  Inject,
  Input,
  OnChanges,
  OnDestroy,
  OnInit,
  PLATFORM_ID,
  ViewChild
} from '@angular/core';
import { renderSacredBackground, SacredMotif } from './faith-sacred-bg';
import { TranslateService } from '@ngx-translate/core';

export interface TraditionEntry {
  reference: string;
  text: string;
  imageUrl: string;
  motif?: SacredMotif;
}

@Component({
  selector: 'app-faith-tradition-view',
  standalone: true,
  imports: [],
  templateUrl: './faith-tradition-view.component.html',
  styleUrl: './faith-tradition-view.component.scss'
})
export class FaithTraditionViewComponent implements OnInit, OnChanges, AfterViewInit, OnDestroy {
  @Input() entries: TraditionEntry[] = [];
  @ViewChild('sacredCanvas') canvasRef?: ElementRef<HTMLCanvasElement>;

  currentEntry: TraditionEntry = { reference: '', text: '', imageUrl: '' };

  private ctx?: CanvasRenderingContext2D;
  private resizeObserver?: ResizeObserver;
  private animId = 0;
  private time = 0;
  private readonly isBrowser: boolean;

  constructor(
    @Inject(PLATFORM_ID) platformId: Object,
    private translate: TranslateService
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  private refKey(ref: string): string {
    return (ref || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toUpperCase()
      .replace(/[^A-Z0-9]+/g, '_')
      .replace(/^_|_$/g, '');
  }

  displayRef(entry: TraditionEntry): string {
    const key = `FAITH_VERSES.${this.refKey(entry.reference)}.REF`;
    const t = this.translate.instant(key);
    return t && t !== key ? t : entry.reference;
  }

  displayText(entry: TraditionEntry): string {
    const key = `FAITH_VERSES.${this.refKey(entry.reference)}.TEXT`;
    const t = this.translate.instant(key);
    return t && t !== key ? t : entry.text;
  }

  ngOnInit(): void {
    this.pickRandom();
  }

  ngOnChanges(): void {
    if (this.entries.length > 0 && !this.entries.includes(this.currentEntry)) {
      this.pickRandom();
    }
  }

  ngAfterViewInit(): void {
    if (!this.isBrowser || !this.canvasRef) return;
    const canvas = this.canvasRef.nativeElement;
    this.ctx = canvas.getContext('2d') ?? undefined;
    this.syncSize();
    this.resizeObserver = new ResizeObserver(() => this.syncSize());
    if (canvas.parentElement) {
      this.resizeObserver.observe(canvas.parentElement);
    }
    this.loop();
  }

  ngOnDestroy(): void {
    if (this.isBrowser) {
      cancelAnimationFrame(this.animId);
      this.resizeObserver?.disconnect();
    }
  }

  get currentIndex(): number {
    return Math.max(0, this.entries.indexOf(this.currentEntry));
  }

  selectEntry(entry: TraditionEntry): void {
    this.currentEntry = entry;
  }

  onSelectChange(event: Event): void {
    const idx = Number((event.target as HTMLSelectElement).value);
    if (!Number.isNaN(idx) && this.entries[idx]) {
      this.currentEntry = this.entries[idx];
    }
  }

  pickRandom(): void {
    if (this.entries.length === 0) return;
    let next = this.entries[Math.floor(Math.random() * this.entries.length)];
    if (this.entries.length > 1) {
      while (next === this.currentEntry) {
        next = this.entries[Math.floor(Math.random() * this.entries.length)];
      }
    }
    this.currentEntry = next;
  }

  private syncSize(): void {
    const canvas = this.canvasRef?.nativeElement;
    if (!canvas) return;
    const parent = canvas.parentElement;
    const w = parent ? parent.clientWidth : window.innerWidth;
    const h = parent ? parent.clientHeight : window.innerHeight - 144;
    if (w > 0 && h > 0) {
      canvas.width = w;
      canvas.height = h;
    }
  }

  private loop = (): void => {
    this.time += 0.02;
    const canvas = this.canvasRef?.nativeElement;
    if (this.ctx && canvas && !this.currentEntry.imageUrl) {
      if (this.currentEntry.motif) {
        renderSacredBackground(
          this.ctx,
          canvas.width,
          canvas.height,
          this.currentEntry.motif,
          this.time
        );
      } else {
        this.ctx.fillStyle = '#121110';
        this.ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
    }
    this.animId = requestAnimationFrame(this.loop);
  };
}
