import { isPlatformBrowser } from '@angular/common';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import {
  AfterViewInit,
  Component,
  ElementRef,
  Inject,
  OnDestroy,
  OnInit,
  PLATFORM_ID,
  ViewChild
} from '@angular/core';
import { CourtRole, TAROT_DECK, TarotCard, TarotSuit } from './tarot-deck';
import { renderVogueCardBackground } from './tarot-bg';

type DeckFilter = 'all' | 'major' | 'minor';

interface Sparkle {
  x: number;
  y: number;
  size: number;
  speed: number;
  phase: number;
}

@Component({
  selector: 'app-tarot',
  standalone: true,
  imports: [TranslatePipe],
  templateUrl: './tarot.component.html',
  styleUrl: './tarot.component.scss'
})
export class TarotComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('cardCanvas') canvasRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('bgCanvas') bgCanvasRef!: ElementRef<HTMLCanvasElement>;

  readonly canvasW = 340;
  readonly canvasH = 440;

  filter: DeckFilter = 'all';
  currentCard: TarotCard = TAROT_DECK[0];
  isFlipping = false;
  cardsDrawn = 0;

  private ctx!: CanvasRenderingContext2D;
  private bgCtx!: CanvasRenderingContext2D;
  private resizeObserver?: ResizeObserver;
  private animId = 0;
  private time = 0;
  private flipTimer: ReturnType<typeof setTimeout> | null = null;
  private readonly isBrowser: boolean;

  private sparkles: Sparkle[] = Array.from({ length: 18 }, (_, i) => ({
    x: 28 + ((i * 53) % 284),
    y: 36 + ((i * 79) % 368),
    size: 4 + (i % 4) * 2.5,
    speed: 0.35 + (i % 5) * 0.14,
    phase: i * 0.9
  }));

  constructor(
    @Inject(PLATFORM_ID) platformId: Object,
    private translate: TranslateService
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  private trCard(field: string, fallback: string): string {
    const key = `TAROT_CARDS.${this.currentCard.id}.${field}`;
    const t = this.translate.instant(key);
    return t && t !== key ? t : fallback;
  }

  get cardName(): string {
    return this.trCard('NAME', this.currentCard.name);
  }

  get cardArcana(): string {
    return this.trCard('ARCANA', `${this.currentCard.arcana} Arcana`);
  }

  get cardSuit(): string {
    return this.currentCard.suit ? this.trCard('SUIT', this.currentCard.suit) : '';
  }

  cardKeyword(index: number, fallback: string): string {
    return this.trCard(`K${index}`, fallback);
  }

  get cardMessage(): string {
    return this.trCard('MSG', this.currentCard.message);
  }

  ngOnInit(): void {
    this.pickRandomCard(false);
  }

  ngAfterViewInit(): void {
    if (!this.isBrowser) {
      return;
    }
    this.ctx = this.canvasRef.nativeElement.getContext('2d')!;
    const bgCanvas = this.bgCanvasRef.nativeElement;
    this.bgCtx = bgCanvas.getContext('2d')!;
    this.syncBgSize();

    this.resizeObserver = new ResizeObserver(() => this.syncBgSize());
    if (bgCanvas.parentElement) {
      this.resizeObserver.observe(bgCanvas.parentElement);
    }

    this.loop();
  }

  ngOnDestroy(): void {
    if (this.flipTimer !== null) {
      clearTimeout(this.flipTimer);
    }
    if (this.isBrowser) {
      cancelAnimationFrame(this.animId);
      this.resizeObserver?.disconnect();
    }
  }

  private syncBgSize(): void {
    const bgCanvas = this.bgCanvasRef?.nativeElement;
    if (!bgCanvas) return;
    const parent = bgCanvas.parentElement;
    const w = parent ? parent.clientWidth : window.innerWidth;
    const h = parent ? parent.clientHeight : window.innerHeight - 144;
    if (w > 0 && h > 0) {
      bgCanvas.width = w;
      bgCanvas.height = h;
    }
  }

  setFilter(next: DeckFilter): void {
    if (this.filter === next) return;
    this.filter = next;
    this.drawNewCard();
  }

  drawNewCard(): void {
    this.pickRandomCard(true);
  }

  private pickRandomCard(animateFlip: boolean): void {
    const pool =
      this.filter === 'major'
        ? TAROT_DECK.filter((c) => c.arcana === 'Major')
        : this.filter === 'minor'
          ? TAROT_DECK.filter((c) => c.arcana === 'Minor')
          : TAROT_DECK;

    let next = pool[Math.floor(Math.random() * pool.length)];
    if (pool.length > 1 && this.cardsDrawn > 0) {
      while (next.id === this.currentCard.id) {
        next = pool[Math.floor(Math.random() * pool.length)];
      }
    }

    this.currentCard = next;
    this.cardsDrawn++;

    if (animateFlip && this.isBrowser) {
      this.isFlipping = true;
      if (this.flipTimer !== null) clearTimeout(this.flipTimer);
      this.flipTimer = setTimeout(() => {
        this.isFlipping = false;
      }, 420);
    }
  }

  private loop = (): void => {
    this.time += 0.035;
    if (this.bgCtx) {
      const bgEl = this.bgCanvasRef.nativeElement;
      renderVogueCardBackground(this.bgCtx, bgEl.width, bgEl.height, this.currentCard, this.time);
    }
    this.renderCardArtwork();
    this.animId = requestAnimationFrame(this.loop);
  };

  private renderCardArtwork(): void {
    const ctx = this.ctx;
    if (!ctx) return;

    const w = this.canvasW;
    const h = this.canvasH;
    const card = this.currentCard;

    // 1. Vibrant mobile-game gradient sky backdrop
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, card.bgTop);
    bg.addColorStop(1, card.bgBottom);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // 2. Rotating cartoon sunburst / mystic aura rays behind subject
    ctx.save();
    ctx.translate(w / 2, h * 0.48);
    ctx.rotate(this.time * 0.14);
    const rayCount = 12;
    for (let i = 0; i < rayCount; i++) {
      ctx.rotate((Math.PI * 2) / rayCount);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.07)';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-24, -290);
      ctx.lineTo(24, -290);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // 3. Soft floating halo ring
    const pulse = 1 + Math.sin(this.time * 1.8) * 0.04;
    ctx.save();
    ctx.translate(w / 2, h * 0.48);
    ctx.scale(pulse, pulse);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.lineWidth = 4;
    ctx.setLineDash([12, 10]);
    ctx.beginPath();
    ctx.arc(0, 0, 118, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    ctx.setLineDash([]);

    // 4. Draw animated cartoon artwork for Major or Minor Arcana
    if (card.arcana === 'Major') {
      this.drawMajorScene(ctx, card.majorIndex ?? 0, card);
    } else {
      this.drawMinorScene(ctx, card);
    }

    // 5. Twinkling mobile-game 4-point cartoon sparkles
    for (const s of this.sparkles) {
      const y = ((s.y - this.time * s.speed * 18) % (h - 50) + (h - 50)) % (h - 50) + 25;
      const tw = 0.35 + 0.65 * Math.abs(Math.sin(this.time * 2.2 + s.phase));
      this.drawCartoonStar(ctx, s.x, y, s.size * tw, card.accent);
    }

    // 6. Inner mobile-game gold frame border
    ctx.strokeStyle = '#ffd54f';
    ctx.lineWidth = 5;
    ctx.strokeRect(10, 10, w - 20, h - 20);
  }

  private drawMajorScene(ctx: CanvasRenderingContext2D, idx: number, card: TarotCard): void {
    const cx = this.canvasW / 2;
    const cy = this.canvasH * 0.49;
    const bob = Math.sin(this.time * 1.9) * 8;

    ctx.save();
    ctx.translate(cx, cy + bob);

    switch (idx) {
      case 0: // The Fool: Cliff, bright sun, jaunty feather & satchel
        this.drawCartoonSun(ctx, 72, -108, 30, '#fde047');
        this.drawCartoonShape(ctx, -60, 75, '#64748b', () => {
          ctx.beginPath();
          ctx.moveTo(-110, 130);
          ctx.lineTo(-110, 10);
          ctx.lineTo(15, 25);
          ctx.lineTo(-15, 130);
          ctx.closePath();
        });
        this.drawCuteCharacterHead(ctx, 18, -16, '#fde68a', '#fb7185');
        // Jaunty feather
        ctx.save();
        ctx.translate(42, -52);
        ctx.rotate(Math.sin(this.time * 3) * 0.15);
        this.drawCartoonShape(ctx, 0, 0, '#f43f5e', () => {
          ctx.beginPath();
          ctx.ellipse(0, -14, 7, 22, 0.35, 0, Math.PI * 2);
        });
        ctx.restore();
        break;

      case 1: // The Magician: Wand + glowing infinity + 4 elemental orbs
        this.drawInfinityHalo(ctx, 0, -98, 42, '#fde047');
        this.drawWand(ctx, 0, 15, 105, '#f59e0b');
        this.drawOrbitingOrbs(ctx, 0, 10, 88, ['#06b6d4', '#eab308', '#e2e8f0', '#ef4444']);
        break;

      case 2: // High Priestess: Crescent moon crown & twin pillars
        this.drawCartoonPillar(ctx, -84, 20, '#1e293b', 'B');
        this.drawCartoonPillar(ctx, 84, 20, '#f8fafc', 'J');
        this.drawCrescentMoon(ctx, 0, -24, 52, '#a5f3fc');
        break;

      case 3: // Empress: Blooming heart emblem + golden crown
        this.drawCartoonHeart(ctx, 0, 12, 68, '#f472b6');
        this.drawCrown(ctx, 0, -68, 56, '#fde047');
        break;

      case 4: // Emperor: Bold golden throne & royal crown
        this.drawCartoonShape(ctx, 0, 30, '#b91c1c', () => {
          ctx.beginPath();
          ctx.roundRect(-56, -55, 112, 125, 16);
        });
        this.drawCrown(ctx, 0, -68, 66, '#facc15');
        this.drawOrb(ctx, 0, 30, 26, '#fde047');
        break;

      case 5: // Hierophant: Triple crown & crossed golden keys
        this.drawCrossedKeys(ctx, 0, 20);
        this.drawCrown(ctx, 0, -72, 54, '#fcd34d');
        break;

      case 6: // The Lovers: Twin bouncing hearts under radiant sun
        this.drawCartoonSun(ctx, 0, -96, 34, '#fef08a');
        this.drawCartoonHeart(ctx, -44, 22, 46, '#fb7185');
        this.drawCartoonHeart(ctx, 44, 22, 46, '#f43f5e');
        break;

      case 7: // The Chariot: Starry winged shield & wheels
        this.drawWheel(ctx, -68, 42, 30, '#38bdf8');
        this.drawWheel(ctx, 68, 42, 30, '#38bdf8');
        this.drawShield(ctx, 0, 0, 56, '#1d4ed8', '#fde047');
        break;

      case 8: // Strength: Cute cartoon lion face + infinity halo
        this.drawInfinityHalo(ctx, 0, -96, 38, '#fef08a');
        this.drawCartoonLion(ctx, 0, 16);
        break;

      case 9: // The Hermit: Glowing golden lantern in night sky
        this.drawLantern(ctx, 0, 0);
        break;

      case 10: // Wheel of Fortune: Spinning rune wheel
        this.drawWheel(ctx, 0, 0, 86, '#38bdf8', true);
        break;

      case 11: // Justice: Balancing golden scales + upright sword
        this.drawSword(ctx, 0, 0, 145, '#e2e8f0');
        this.drawScales(ctx, 0, -24);
        break;

      case 12: // Hanged Man: Glowing inverted halo & crystal drop
        this.drawCartoonShape(ctx, 0, -92, '#78350f', () => {
          ctx.beginPath();
          ctx.roundRect(-85, -8, 170, 16, 8);
        });
        this.drawOrb(ctx, 0, 38, 42, '#38bdf8');
        this.drawOrb(ctx, 0, 38, 22, '#fef08a');
        break;

      case 13: // Death: Dawn sun rising behind black-and-white mystic rose
        this.drawCartoonSun(ctx, 0, -68, 52, '#f9a8d4');
        this.drawCartoonFlower(ctx, 0, 32, 48, '#ffffff');
        break;

      case 14: // Temperance: Twin chalices pouring glowing stream
        this.drawCup(ctx, -58, -32, 36, '#fde68a');
        this.drawCup(ctx, 58, 42, 36, '#fde68a');
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 10;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-40, -18);
        ctx.quadraticCurveTo(0, -10 + Math.sin(this.time * 4) * 14, 42, 26);
        ctx.stroke();
        break;

      case 15: // The Devil: Fiery horns & glowing ember pentagram
        this.drawPentacle(ctx, 0, 16, 68, '#fb923c');
        this.drawHorn(ctx, -45, -72, -1);
        this.drawHorn(ctx, 45, -72, 1);
        break;

      case 16: // The Tower: Cartoon stone tower + lightning bolt + bouncing crown
        this.drawTower(ctx, 0, 26);
        this.drawLightning(ctx, 42, -78);
        this.drawCrown(ctx, -18, -86 - Math.abs(Math.sin(this.time * 3)) * 18, 40, '#fde047');
        break;

      case 17: // The Star: Giant glowing 8-point star + rippling water pool
        this.drawCartoonStar(ctx, 0, -28, 66, '#fef08a');
        this.drawWaterPool(ctx, 0, 82);
        break;

      case 18: // The Moon: Smiling crescent moon + twin distant towers
        this.drawCartoonPillar(ctx, -78, 56, '#312e81', '');
        this.drawCartoonPillar(ctx, 78, 56, '#312e81', '');
        this.drawCrescentMoon(ctx, 0, -34, 62, '#e0e7ff');
        break;

      case 19: // The Sun: Big cheerful cartoon sun with sunglasses/smile + sunflower
        this.drawCartoonSun(ctx, 0, -34, 64, '#fde047', true);
        this.drawCartoonFlower(ctx, 0, 74, 34, '#facc15');
        break;

      case 20: // Judgement: Golden trumpet & rising angel wings
        this.drawWings(ctx, 0, 8, '#fde047');
        this.drawOrb(ctx, 0, 8, 30, '#f472b6');
        break;

      case 21: // The World: Lush laurel wreath around glowing Earth orb
      default:
        this.drawOrb(ctx, 0, 0, 56, '#38bdf8');
        this.drawWreath(ctx, 0, 0, 82, '#4ade80');
        break;
    }

    // Subtle card number badge at top of canvas
    ctx.restore();
    this.drawTopBadge(ctx, card.numberLabel, card.accent);
  }

  private drawMinorScene(ctx: CanvasRenderingContext2D, card: TarotCard): void {
    const suit = card.suit ?? 'Cups';
    const rank = card.rankValue ?? 1;

    if (card.courtRole) {
      // Court Card: Cartoon royal emblem + floating suit relic
      const cx = this.canvasW / 2;
      const cy = this.canvasH * 0.49 + Math.sin(this.time * 1.9) * 7;
      ctx.save();
      ctx.translate(cx, cy);
      this.drawShield(ctx, 0, 16, 68, 'rgba(0,0,0,0.35)', card.accent);
      this.drawSuitIcon(ctx, suit, 0, 18, 44);
      this.drawCourtCrest(ctx, card.courtRole, 0, -76, card.accent);
      ctx.restore();
    } else {
      // Numbered Card (Ace..10): Animated pip formation
      const positions = this.getPipPositions(rank);
      const scale = rank === 1 ? 1.55 : rank <= 4 ? 1.05 : rank <= 7 ? 0.85 : 0.72;
      positions.forEach(([px, py], i) => {
        const bob = Math.sin(this.time * 2.2 + i * 0.7) * 5;
        ctx.save();
        ctx.translate(px, py + bob);
        this.drawSuitIcon(ctx, suit, 0, 0, 34 * scale);
        ctx.restore();
      });
    }

    this.drawTopBadge(ctx, card.numberLabel, card.accent);
  }

  private getPipPositions(rank: number): Array<[number, number]> {
    const cx = this.canvasW / 2;
    const cy = this.canvasH * 0.5;
    switch (rank) {
      case 1:
        return [[cx, cy]];
      case 2:
        return [[cx, cy - 68], [cx, cy + 68]];
      case 3:
        return [[cx, cy - 92], [cx - 58, cy + 48], [cx + 58, cy + 48]];
      case 4:
        return [[cx - 60, cy - 62], [cx + 60, cy - 62], [cx - 60, cy + 62], [cx + 60, cy + 62]];
      case 5:
        return [[cx - 66, cy - 68], [cx + 66, cy - 68], [cx, cy], [cx - 66, cy + 68], [cx + 66, cy + 68]];
      case 6:
        return [
          [cx - 62, cy - 92], [cx + 62, cy - 92],
          [cx - 62, cy], [cx + 62, cy],
          [cx - 62, cy + 92], [cx + 62, cy + 92]
        ];
      case 7:
        return [
          [cx - 64, cy - 98], [cx + 64, cy - 98],
          [cx, cy - 42],
          [cx - 64, cy + 20], [cx + 64, cy + 20],
          [cx - 64, cy + 102], [cx + 64, cy + 102]
        ];
      case 8:
        return [
          [cx - 64, cy - 112], [cx + 64, cy - 112],
          [cx - 64, cy - 38], [cx + 64, cy - 38],
          [cx - 64, cy + 38], [cx + 64, cy + 38],
          [cx - 64, cy + 112], [cx + 64, cy + 112]
        ];
      case 9:
        return [
          [cx - 68, cy - 114], [cx + 68, cy - 114],
          [cx - 68, cy - 38], [cx + 68, cy - 38],
          [cx, cy],
          [cx - 68, cy + 38], [cx + 68, cy + 38],
          [cx - 68, cy + 114], [cx + 68, cy + 114]
        ];
      case 10:
      default:
        return [
          [cx - 68, cy - 116], [cx + 68, cy - 116],
          [cx, cy - 72],
          [cx - 68, cy - 28], [cx + 68, cy - 28],
          [cx - 68, cy + 44], [cx + 68, cy + 44],
          [cx, cy + 84],
          [cx - 68, cy + 118], [cx + 68, cy + 118]
        ];
    }
  }

  private drawSuitIcon(ctx: CanvasRenderingContext2D, suit: TarotSuit, x: number, y: number, size: number): void {
    switch (suit) {
      case 'Cups':
        this.drawCup(ctx, x, y, size, '#38bdf8');
        break;
      case 'Pentacles':
        this.drawPentacle(ctx, x, y, size, '#facc15');
        break;
      case 'Swords':
        this.drawSword(ctx, x, y, size * 2.1, '#e2e8f0');
        break;
      case 'Wands':
        this.drawWand(ctx, x, y, size * 2.0, '#d97706');
        break;
    }
  }

  // --- Cartoon Drawing Primitives (Thick Outlines + Cel Highlights) ---
  private drawCartoonShape(ctx: CanvasRenderingContext2D, x: number, y: number, fill: string, pathFn: () => void): void {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = fill;
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = 4;
    ctx.lineJoin = 'round';
    pathFn();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  private drawTopBadge(ctx: CanvasRenderingContext2D, label: string, accent: string): void {
    ctx.save();
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.strokeStyle = accent;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(this.canvasW / 2 - 34, 18, 68, 30, 15);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = accent;
    ctx.font = 'bold 17px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, this.canvasW / 2, 33);
    ctx.restore();
  }

  private drawCartoonStar(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string): void {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const ang = (i * Math.PI) / 4;
      const rad = i % 2 === 0 ? r : r * 0.34;
      if (i === 0) ctx.moveTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
      else ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  private drawCartoonSun(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string, smile = false): void {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(this.time * 0.25);
    ctx.fillStyle = color;
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = 3.5;
    for (let i = 0; i < 10; i++) {
      ctx.rotate((Math.PI * 2) / 10);
      ctx.beginPath();
      ctx.moveTo(-6, -r + 2);
      ctx.lineTo(0, -r - 16);
      ctx.lineTo(6, -r + 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (smile) {
      ctx.rotate(-this.time * 0.25);
      ctx.fillStyle = '#111827';
      ctx.beginPath();
      ctx.arc(-15, -8, 4.5, 0, Math.PI * 2);
      ctx.arc(15, -8, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, 4, 14, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawCrescentMoon(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string): void {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = color;
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0.35 * Math.PI, 1.65 * Math.PI);
    ctx.arc(r * 0.42, 0, r * 0.78, 1.48 * Math.PI, 0.52 * Math.PI, true);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  private drawCup(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string): void {
    this.drawCartoonShape(ctx, x, y, color, () => {
      ctx.beginPath();
      ctx.moveTo(-r * 0.65, -r * 0.65);
      ctx.lineTo(r * 0.65, -r * 0.65);
      ctx.quadraticCurveTo(r * 0.6, r * 0.15, r * 0.14, r * 0.24);
      ctx.lineTo(r * 0.14, r * 0.62);
      ctx.lineTo(r * 0.5, r * 0.78);
      ctx.lineTo(-r * 0.5, r * 0.78);
      ctx.lineTo(-r * 0.14, r * 0.62);
      ctx.lineTo(-r * 0.14, r * 0.24);
      ctx.quadraticCurveTo(-r * 0.6, r * 0.15, -r * 0.65, -r * 0.65);
      ctx.closePath();
    });
  }

  private drawPentacle(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string): void {
    this.drawCartoonShape(ctx, x, y, color, () => {
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
    });
    ctx.save();
    ctx.translate(x, y);
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = Math.max(2.5, r * 0.1);
    ctx.beginPath();
    for (let i = 0; i <= 5; i++) {
      const ang = -Math.PI / 2 + ((i * 2) % 5) * ((Math.PI * 2) / 5);
      const px = Math.cos(ang) * r * 0.72;
      const py = Math.sin(ang) * r * 0.72;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.restore();
  }

  private drawSword(ctx: CanvasRenderingContext2D, x: number, y: number, len: number, color: string): void {
    ctx.save();
    ctx.translate(x, y);
    this.drawCartoonShape(ctx, 0, 0, color, () => {
      ctx.beginPath();
      ctx.moveTo(0, -len * 0.5);
      ctx.lineTo(len * 0.09, -len * 0.34);
      ctx.lineTo(len * 0.08, len * 0.22);
      ctx.lineTo(-len * 0.08, len * 0.22);
      ctx.lineTo(-len * 0.09, -len * 0.34);
      ctx.closePath();
    });
    this.drawCartoonShape(ctx, 0, len * 0.24, '#f59e0b', () => {
      ctx.beginPath();
      ctx.roundRect(-len * 0.22, -len * 0.04, len * 0.44, len * 0.08, 4);
    });
    this.drawCartoonShape(ctx, 0, len * 0.36, '#78350f', () => {
      ctx.beginPath();
      ctx.roundRect(-len * 0.05, -len * 0.1, len * 0.1, len * 0.2, 4);
    });
    ctx.restore();
  }

  private drawWand(ctx: CanvasRenderingContext2D, x: number, y: number, len: number, color: string): void {
    ctx.save();
    ctx.translate(x, y);
    this.drawCartoonShape(ctx, 0, 0, color, () => {
      ctx.beginPath();
      ctx.roundRect(-len * 0.08, -len * 0.44, len * 0.16, len * 0.88, 6);
    });
    // Glowing cartoon flame/sprout tip
    this.drawCartoonShape(ctx, 0, -len * 0.48, '#fde047', () => {
      ctx.beginPath();
      ctx.arc(0, 0, len * 0.13, 0, Math.PI * 2);
    });
    ctx.restore();
  }

  private drawCrown(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, color: string): void {
    this.drawCartoonShape(ctx, x, y, color, () => {
      ctx.beginPath();
      ctx.moveTo(-w, 20);
      ctx.lineTo(-w, -16);
      ctx.lineTo(-w * 0.45, 2);
      ctx.lineTo(0, -24);
      ctx.lineTo(w * 0.45, 2);
      ctx.lineTo(w, -16);
      ctx.lineTo(w, 20);
      ctx.closePath();
    });
  }

  private drawCourtCrest(ctx: CanvasRenderingContext2D, role: CourtRole, x: number, y: number, color: string): void {
    if (role === 'King') {
      this.drawCrown(ctx, x, y, 48, color);
    } else if (role === 'Queen') {
      this.drawCrown(ctx, x, y, 38, color);
      this.drawCartoonStar(ctx, x, y - 28, 12, '#ffffff');
    } else if (role === 'Knight') {
      this.drawCartoonShape(ctx, x, y, color, () => {
        ctx.beginPath();
        ctx.moveTo(0, -26);
        ctx.lineTo(28, 8);
        ctx.lineTo(18, 22);
        ctx.lineTo(-18, 22);
        ctx.lineTo(-28, 8);
        ctx.closePath();
      });
    } else {
      // Page: feathered cap emblem
      this.drawCartoonShape(ctx, x, y, color, () => {
        ctx.beginPath();
        ctx.ellipse(0, 6, 32, 16, 0, 0, Math.PI * 2);
      });
      this.drawCartoonShape(ctx, x + 20, y - 12, '#f43f5e', () => {
        ctx.beginPath();
        ctx.ellipse(0, 0, 7, 18, 0.5, 0, Math.PI * 2);
      });
    }
  }

  private drawCartoonHeart(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, color: string): void {
    this.drawCartoonShape(ctx, x, y, color, () => {
      ctx.beginPath();
      ctx.moveTo(0, size * 0.45);
      ctx.bezierCurveTo(-size, -size * 0.1, -size * 0.5, -size * 0.85, 0, -size * 0.28);
      ctx.bezierCurveTo(size * 0.5, -size * 0.85, size, -size * 0.1, 0, size * 0.45);
      ctx.closePath();
    });
  }

  private drawInfinityHalo(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, color: string): void {
    ctx.save();
    ctx.translate(x, y);
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(w, -w * 0.7, w, w * 0.7, 0, 0);
    ctx.bezierCurveTo(-w, -w * 0.7, -w, w * 0.7, 0, 0);
    ctx.stroke();

    ctx.strokeStyle = color;
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.restore();
  }

  private drawOrbitingOrbs(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, colors: string[]): void {
    colors.forEach((c, i) => {
      const ang = this.time * 1.1 + (i * Math.PI * 2) / colors.length;
      this.drawOrb(ctx, x + Math.cos(ang) * r, y + Math.sin(ang) * r * 0.55, 14, c);
    });
  }

  private drawOrb(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string): void {
    this.drawCartoonShape(ctx, x, y, color, () => {
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
    });
  }

  private drawCartoonPillar(ctx: CanvasRenderingContext2D, x: number, y: number, color: string, letter: string): void {
    this.drawCartoonShape(ctx, x, y, color, () => {
      ctx.beginPath();
      ctx.roundRect(-22, -92, 44, 184, 8);
    });
    if (letter) {
      ctx.fillStyle = color === '#f8fafc' ? '#111827' : '#f8fafc';
      ctx.font = 'bold 24px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(letter, x, y + 8);
    }
  }

  private drawCuteCharacterHead(ctx: CanvasRenderingContext2D, x: number, y: number, face: string, hat: string): void {
    this.drawOrb(ctx, x, y, 24, face);
    this.drawCartoonShape(ctx, x, y - 16, hat, () => {
      ctx.beginPath();
      ctx.ellipse(0, 0, 28, 12, 0, 0, Math.PI * 2);
    });
  }

  private drawCrossedKeys(ctx: CanvasRenderingContext2D, x: number, y: number): void {
    for (const ang of [-0.6, 0.6]) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(ang);
      this.drawCartoonShape(ctx, 0, 0, '#fcd34d', () => {
        ctx.beginPath();
        ctx.roundRect(-7, -60, 14, 110, 5);
      });
      this.drawOrb(ctx, 0, 46, 18, '#fcd34d');
      ctx.restore();
    }
  }

  private drawWheel(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string, spin = false): void {
    ctx.save();
    ctx.translate(x, y);
    if (spin) ctx.rotate(this.time * 0.6);
    this.drawCartoonShape(ctx, 0, 0, color, () => {
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
    });
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = 4;
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      ctx.stroke();
    }
    this.drawOrb(ctx, 0, 0, r * 0.28, '#fde047');
    ctx.restore();
  }

  private drawShield(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, fill: string, border: string): void {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = fill;
    ctx.strokeStyle = border;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-r, -r * 0.85);
    ctx.lineTo(r, -r * 0.85);
    ctx.lineTo(r * 0.85, r * 0.25);
    ctx.lineTo(0, r * 1.15);
    ctx.lineTo(-r * 0.85, r * 0.25);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  private drawCartoonLion(ctx: CanvasRenderingContext2D, x: number, y: number): void {
    this.drawCartoonShape(ctx, x, y, '#ea580c', () => {
      ctx.beginPath();
      ctx.arc(0, 0, 56, 0, Math.PI * 2);
    });
    this.drawOrb(ctx, x, y + 4, 38, '#fde047');
    ctx.fillStyle = '#111827';
    ctx.beginPath();
    ctx.arc(x - 14, y - 4, 5, 0, Math.PI * 2);
    ctx.arc(x + 14, y - 4, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  private drawLantern(ctx: CanvasRenderingContext2D, x: number, y: number): void {
    this.drawCartoonShape(ctx, x, y, '#475569', () => {
      ctx.beginPath();
      ctx.roundRect(-36, -54, 72, 108, 14);
    });
    this.drawOrb(ctx, x, y, 26, '#fde047');
  }

  private drawScales(ctx: CanvasRenderingContext2D, x: number, y: number): void {
    const tilt = Math.sin(this.time * 1.5) * 10;
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(x - 75, y + tilt);
    ctx.lineTo(x + 75, y - tilt);
    ctx.stroke();
    this.drawOrb(ctx, x - 75, y + 36 + tilt, 22, '#fde047');
    this.drawOrb(ctx, x + 75, y + 36 - tilt, 22, '#fde047');
  }

  private drawCartoonFlower(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string): void {
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI * 2) / 6 + this.time * 0.25;
      this.drawOrb(ctx, x + Math.cos(a) * r * 0.65, y + Math.sin(a) * r * 0.65, r * 0.42, color);
    }
    this.drawOrb(ctx, x, y, r * 0.38, '#f59e0b');
  }

  private drawHorn(ctx: CanvasRenderingContext2D, x: number, y: number, dir: 1 | -1): void {
    this.drawCartoonShape(ctx, x, y, '#fb923c', () => {
      ctx.beginPath();
      ctx.moveTo(0, 20);
      ctx.quadraticCurveTo(dir * 34, -10, dir * 14, -44);
      ctx.quadraticCurveTo(dir * 6, -12, -dir * 12, 18);
      ctx.closePath();
    });
  }

  private drawTower(ctx: CanvasRenderingContext2D, x: number, y: number): void {
    this.drawCartoonShape(ctx, x, y, '#64748b', () => {
      ctx.beginPath();
      ctx.roundRect(-42, -74, 84, 152, 8);
    });
  }

  private drawLightning(ctx: CanvasRenderingContext2D, x: number, y: number): void {
    this.drawCartoonShape(ctx, x, y, '#fde047', () => {
      ctx.beginPath();
      ctx.moveTo(16, -42);
      ctx.lineTo(-16, 4);
      ctx.lineTo(4, 4);
      ctx.lineTo(-12, 46);
      ctx.lineTo(24, -6);
      ctx.lineTo(4, -6);
      ctx.closePath();
    });
  }

  private drawWaterPool(ctx: CanvasRenderingContext2D, x: number, y: number): void {
    this.drawCartoonShape(ctx, x, y, '#38bdf8', () => {
      ctx.beginPath();
      ctx.ellipse(0, 0, 96, 28, 0, 0, Math.PI * 2);
    });
  }

  private drawWings(ctx: CanvasRenderingContext2D, x: number, y: number, color: string): void {
    const flap = Math.sin(this.time * 3) * 0.14;
    for (const dir of [-1, 1] as const) {
      ctx.save();
      ctx.translate(x + dir * 18, y);
      ctx.rotate(dir * flap);
      this.drawCartoonShape(ctx, 0, 0, color, () => {
        ctx.beginPath();
        ctx.ellipse(dir * 48, -10, 52, 22, dir * -0.3, 0, Math.PI * 2);
      });
      ctx.restore();
    }
  }

  private drawWreath(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string): void {
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI * 2) / 12 + this.time * 0.18;
      this.drawOrb(ctx, x + Math.cos(a) * r, y + Math.sin(a) * r, 13, color);
    }
  }
}
