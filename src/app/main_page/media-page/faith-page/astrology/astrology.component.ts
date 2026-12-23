import { isPlatformBrowser } from '@angular/common';
import {
  AfterViewInit,
  Component,
  ElementRef,
  Inject,
  OnDestroy,
  PLATFORM_ID,
  ViewChild
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { renderBuddhaAstrologyBg } from './astrology-bg';

interface ZodiacSign {
  name: string;
  symbol: string;
  dates: string;
  element: 'Fire' | 'Earth' | 'Air' | 'Water';
  planet: string;
  color: string;
  traits: string[];
  reading: string;
  nirvanaNote: string;
  stars: Array<[number, number]>; // normalized 0..1 constellation points
}

const ZODIAC_SIGNS: ZodiacSign[] = [
  {
    name: 'Aries',
    symbol: '♈',
    dates: 'Mar 21 – Apr 19',
    element: 'Fire',
    planet: 'Mars',
    color: '#ef4444',
    traits: ['Bold', 'Pioneering', 'Energetic'],
    reading: 'Your spark is contagious right now. Lead with decisive action on the idea you have been circling.',
    nirvanaNote: 'Aries seeks the first flame; The deepest courage is conquering the restless self.',
    stars: [[0.2, 0.38], [0.45, 0.34], [0.7, 0.45], [0.78, 0.62]]
  },
  {
    name: 'Taurus',
    symbol: '♉',
    dates: 'Apr 20 – May 20',
    element: 'Earth',
    planet: 'Venus',
    color: '#22c55e',
    traits: ['Grounded', 'Loyal', 'Artistic'],
    reading: 'Steady patience brings lasting rewards. Take time to savor good craft, comfort, and honest company.',
    nirvanaNote: 'Taurus clings to what feels solid; Reveal peace when you hold earthly beauty with open hands.',
    stars: [[0.2, 0.25], [0.42, 0.45], [0.55, 0.5], [0.72, 0.38], [0.82, 0.25], [0.65, 0.72]]
  },
  {
    name: 'Gemini',
    symbol: '♊',
    dates: 'May 21 – Jun 20',
    element: 'Air',
    planet: 'Mercury',
    color: '#facc15',
    traits: ['Curious', 'Witty', 'Adaptable'],
    reading: 'A lively conversation opens an unexpected door. Stay curious and follow the thread that surprises you.',
    nirvanaNote: 'Gemini dances between a thousand thoughts; The quiet awareness listening behind them all.',
    stars: [[0.32, 0.2], [0.34, 0.5], [0.3, 0.8], [0.68, 0.22], [0.66, 0.52], [0.7, 0.8]]
  },
  {
    name: 'Cancer',
    symbol: '♋',
    dates: 'Jun 21 – Jul 22',
    element: 'Water',
    planet: 'Moon',
    color: '#38bdf8',
    traits: ['Intuitive', 'Protective', 'Empathetic'],
    reading: 'Trust your emotional radar today. Caring for your home base gives you quiet strength for everything else.',
    nirvanaNote: 'Cancer guards the heart’s tide; Expand that tenderness into boundless compassion for all beings.',
    stars: [[0.48, 0.22], [0.5, 0.48], [0.3, 0.72], [0.72, 0.75]]
  },
  {
    name: 'Leo',
    symbol: '♌',
    dates: 'Jul 23 – Aug 22',
    element: 'Fire',
    planet: 'Sun',
    color: '#f97316',
    traits: ['Radiant', 'Generous', 'Creative'],
    reading: 'Step into the spotlight without overthinking. Warmth and creative confidence draw the right allies toward you.',
    nirvanaNote: 'Leo longs to shine as a sun; Dssolve the ego so light radiates without needing applause.',
    stars: [[0.25, 0.35], [0.32, 0.2], [0.46, 0.26], [0.45, 0.52], [0.72, 0.55], [0.82, 0.72]]
  },
  {
    name: 'Virgo',
    symbol: '♍',
    dates: 'Aug 23 – Sep 22',
    element: 'Earth',
    planet: 'Mercury',
    color: '#10b981',
    traits: ['Observant', 'Helpful', 'Precise'],
    reading: 'Small refinements make a huge difference now. Organize one cluttered corner and momentum will follow.',
    nirvanaNote: 'Virgo strives to perfect every detail; Smile at imperfection and find wholeness right here.',
    stars: [[0.22, 0.3], [0.42, 0.38], [0.56, 0.55], [0.76, 0.42], [0.64, 0.75], [0.34, 0.72]]
  },
  {
    name: 'Libra',
    symbol: '♎',
    dates: 'Sep 23 – Oct 22',
    element: 'Air',
    planet: 'Venus',
    color: '#f472b6',
    traits: ['Harmonious', 'Fair', 'Charming'],
    reading: 'Balance returns when you speak plainly and kindly. Beauty and collaboration are especially favored.',
    nirvanaNote: 'Libra weighs praise against blame; Rest in equanimity, unshaken by either side of the scale.',
    stars: [[0.5, 0.24], [0.26, 0.48], [0.74, 0.48], [0.36, 0.78], [0.64, 0.78]]
  },
  {
    name: 'Scorpio',
    symbol: '♏',
    dates: 'Oct 23 – Nov 21',
    element: 'Water',
    planet: 'Pluto',
    color: '#a855f7',
    traits: ['Passionate', 'Perceptive', 'Resilient'],
    reading: 'Look beneath the surface—your focus can uncover what others overlook and turn it into quiet power.',
    nirvanaNote: 'Scorpio burns through desire and rebirth; The lotus rising untouched from the deepest mud.',
    stars: [[0.24, 0.26], [0.34, 0.38], [0.48, 0.45], [0.6, 0.62], [0.74, 0.72], [0.8, 0.58]]
  },
  {
    name: 'Sagittarius',
    symbol: '♐',
    dates: 'Nov 22 – Dec 21',
    element: 'Fire',
    planet: 'Jupiter',
    color: '#fb923c',
    traits: ['Adventurous', 'Optimistic', 'Philosophical'],
    reading: 'Aim further than your comfort zone. A fresh horizon, trip, or big idea rewards your natural optimism.',
    nirvanaNote: 'Sagittarius chases distant horizons; Teach that the true journey ends in the present breath.',
    stars: [[0.24, 0.55], [0.45, 0.42], [0.64, 0.32], [0.76, 0.52], [0.54, 0.72]]
  },
  {
    name: 'Capricorn',
    symbol: '♑',
    dates: 'Dec 22 – Jan 19',
    element: 'Earth',
    planet: 'Saturn',
    color: '#94a3b8',
    traits: ['Ambitious', 'Disciplined', 'Wise'],
    reading: 'Consistent effort is stacking up behind the scenes. Keep climbing—your long-term vision is right on track.',
    nirvanaNote: 'Capricorn climbs for worldly summits; The still peak where striving finally lays down its pack.',
    stars: [[0.2, 0.32], [0.5, 0.38], [0.78, 0.3], [0.62, 0.65], [0.38, 0.62]]
  },
  {
    name: 'Aquarius',
    symbol: '♒',
    dates: 'Jan 20 – Feb 18',
    element: 'Air',
    planet: 'Uranus',
    color: '#22d3ee',
    traits: ['Visionary', 'Independent', 'Inventive'],
    reading: 'Original thinking sets you apart. Share your unconventional angle—someone needs that exact spark.',
    nirvanaNote: 'Aquarius dreams of freeing the world; Free the mind first so service flows without attachment.',
    stars: [[0.2, 0.36], [0.38, 0.26], [0.54, 0.42], [0.7, 0.32], [0.82, 0.58], [0.46, 0.72]]
  },
  {
    name: 'Pisces',
    symbol: '♓',
    dates: 'Feb 19 – Mar 20',
    element: 'Water',
    planet: 'Neptune',
    color: '#818cf8',
    traits: ['Dreamy', 'Compassionate', 'Imaginative'],
    reading: 'Creativity and empathy flow effortlessly now. Give your imagination room to wander and make something meaningful.',
    nirvanaNote: 'Pisces dissolves into endless ocean; The drop realizing it was never separate from the sea.',
    stars: [[0.22, 0.3], [0.36, 0.54], [0.52, 0.68], [0.7, 0.52], [0.8, 0.28]]
  }
];

@Component({
  selector: 'app-astrology',
  standalone: true,
  imports: [FormsModule, TranslatePipe],
  templateUrl: './astrology.component.html',
  styleUrl: './astrology.component.scss'
})
export class AstrologyComponent implements AfterViewInit, OnDestroy {
  @ViewChild('constellationCanvas') canvasRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('bgCanvas') bgCanvasRef!: ElementRef<HTMLCanvasElement>;

  readonly signs = ZODIAC_SIGNS;
  selectedSign: ZodiacSign = ZODIAC_SIGNS[0];
  birthMonth = 4;
  birthDay = 14;

  private ctx!: CanvasRenderingContext2D;
  private bgCtx!: CanvasRenderingContext2D;
  private resizeObserver?: ResizeObserver;
  private animId = 0;
  private time = 0;
  private readonly isBrowser: boolean;

  constructor(@Inject(PLATFORM_ID) platformId: Object) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  ngAfterViewInit(): void {
    if (!this.isBrowser) return;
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

  selectSign(sign: ZodiacSign): void {
    this.selectedSign = sign;
  }

  findSignByBirthday(): void {
    const m = Number(this.birthMonth);
    const d = Number(this.birthDay);
    let idx = 0;
    if ((m === 3 && d >= 21) || (m === 4 && d <= 19)) idx = 0;
    else if ((m === 4 && d >= 20) || (m === 5 && d <= 20)) idx = 1;
    else if ((m === 5 && d >= 21) || (m === 6 && d <= 20)) idx = 2;
    else if ((m === 6 && d >= 21) || (m === 7 && d <= 22)) idx = 3;
    else if ((m === 7 && d >= 23) || (m === 8 && d <= 22)) idx = 4;
    else if ((m === 8 && d >= 23) || (m === 9 && d <= 22)) idx = 5;
    else if ((m === 9 && d >= 23) || (m === 10 && d <= 22)) idx = 6;
    else if ((m === 10 && d >= 23) || (m === 11 && d <= 21)) idx = 7;
    else if ((m === 11 && d >= 22) || (m === 12 && d <= 21)) idx = 8;
    else if ((m === 12 && d >= 22) || (m === 1 && d <= 19)) idx = 9;
    else if ((m === 1 && d >= 20) || (m === 2 && d <= 18)) idx = 10;
    else idx = 11;
    this.selectedSign = this.signs[idx];
  }

  private loop = (): void => {
    this.time += 0.03;
    if (this.bgCtx) {
      const bgEl = this.bgCanvasRef.nativeElement;
      renderBuddhaAstrologyBg(
        this.bgCtx,
        bgEl.width,
        bgEl.height,
        this.selectedSign.name,
        this.selectedSign.color,
        this.time
      );
    }
    this.drawConstellation();
    this.animId = requestAnimationFrame(this.loop);
  };

  private drawConstellation(): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const w = 320;
    const h = 320;

    ctx.fillStyle = '#090b18';
    ctx.fillRect(0, 0, w, h);

    // Subtle background starfield
    for (let i = 0; i < 36; i++) {
      const sx = ((i * 89) % (w - 20)) + 10;
      const sy = ((i * 137) % (h - 20)) + 10;
      const alpha = 0.25 + 0.45 * Math.abs(Math.sin(this.time + i));
      ctx.fillStyle = `rgba(255, 255, 255, ${alpha.toFixed(2)})`;
      ctx.fillRect(sx, sy, 2, 2);
    }

    // Orbit ring
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, 126, 0, Math.PI * 2);
    ctx.stroke();

    // Constellation lines
    const pts = this.selectedSign.stars;
    ctx.strokeStyle = this.selectedSign.color;
    ctx.lineWidth = 3;
    ctx.beginPath();
    pts.forEach(([nx, ny], i) => {
      const x = nx * w;
      const y = ny * h;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    // Constellation star nodes
    pts.forEach(([nx, ny], i) => {
      const x = nx * w;
      const y = ny * h;
      const pulse = 5.5 + Math.sin(this.time * 2 + i) * 1.5;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(x, y, pulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = this.selectedSign.color;
      ctx.lineWidth = 2.5;
      ctx.stroke();
    });

    // Watermark glyph
    ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.font = 'bold 48px serif';
    ctx.textAlign = 'right';
    ctx.fillText(this.selectedSign.symbol, w - 18, h - 18);
  }
}
