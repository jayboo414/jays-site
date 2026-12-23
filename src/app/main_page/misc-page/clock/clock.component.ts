import { Component, OnDestroy } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { AchievementsService } from '../../../services/achievements.service';

export type ClockStyle = 'simple' | 'ocean' | 'nature' | 'cave' | 'noir' | 'fire' | 'gold' | 'silver';

interface TimerState {
  minutes: number;
  seconds: number;
  remaining: number;
  running: boolean;
  finished: boolean;
  intervalId: ReturnType<typeof setInterval> | null;
}

interface TimeZoneCity {
  city: string;
  utc: string;
  timeZone: string;
}

const DEFAULT_TZ_STORAGE_KEY = 'jays_site_clock_default_tz';

@Component({
  selector: 'app-clock',
  standalone: true,
  imports: [TranslatePipe],
  templateUrl: './clock.component.html',
  styleUrl: './clock.component.scss'
})
export class ClockComponent implements OnDestroy {
  timers: TimerState[] = [
    { minutes: 5, seconds: 0, remaining: 300, running: false, finished: false, intervalId: null },
    { minutes: 10, seconds: 0, remaining: 600, running: false, finished: false, intervalId: null }
  ];

  cities: TimeZoneCity[] = [
    { city: 'Pago Pago', utc: 'UTC−11:00', timeZone: 'Pacific/Pago_Pago' },
    { city: 'Honolulu', utc: 'UTC−10:00', timeZone: 'Pacific/Honolulu' },
    { city: 'Anchorage', utc: 'UTC−09:00', timeZone: 'America/Anchorage' },
    { city: 'Los Angeles', utc: 'UTC−08:00', timeZone: 'America/Los_Angeles' },
    { city: 'Phoenix', utc: 'UTC−07:00', timeZone: 'America/Phoenix' },
    { city: 'Mexico City', utc: 'UTC−06:00', timeZone: 'America/Mexico_City' },
    { city: 'New York City', utc: 'UTC−05:00', timeZone: 'America/New_York' },
    { city: 'Santiago', utc: 'UTC−04:00', timeZone: 'America/Santiago' },
    { city: 'São Paulo', utc: 'UTC−03:00', timeZone: 'America/Sao_Paulo' },
    { city: 'Fernando de Noronha', utc: 'UTC−02:00', timeZone: 'America/Noronha' },
    { city: 'Praia', utc: 'UTC−01:00', timeZone: 'Atlantic/Cape_Verde' },
    { city: 'London', utc: 'UTC±00:00', timeZone: 'Europe/London' },
    { city: 'Lagos', utc: 'UTC+01:00', timeZone: 'Africa/Lagos' },
    { city: 'Cairo', utc: 'UTC+02:00', timeZone: 'Africa/Cairo' },
    { city: 'Istanbul', utc: 'UTC+03:00', timeZone: 'Europe/Istanbul' },
    { city: 'Dubai', utc: 'UTC+04:00', timeZone: 'Asia/Dubai' },
    { city: 'Karachi', utc: 'UTC+05:00', timeZone: 'Asia/Karachi' },
    { city: 'Dhaka', utc: 'UTC+06:00', timeZone: 'Asia/Dhaka' },
    { city: 'Jakarta', utc: 'UTC+07:00', timeZone: 'Asia/Jakarta' },
    { city: 'Shanghai', utc: 'UTC+08:00', timeZone: 'Asia/Shanghai' },
    { city: 'Tokyo', utc: 'UTC+09:00', timeZone: 'Asia/Tokyo' },
    { city: 'Sydney', utc: 'UTC+10:00', timeZone: 'Australia/Sydney' },
    { city: 'Nouméa', utc: 'UTC+11:00', timeZone: 'Pacific/Noumea' },
    { city: 'Auckland', utc: 'UTC+12:00', timeZone: 'Pacific/Auckland' },
    { city: 'Nukuʻalofa', utc: 'UTC+13:00', timeZone: 'Pacific/Tongatapu' },
    { city: 'Kiritimati', utc: 'UTC+14:00', timeZone: 'Pacific/Kiritimati' }
  ];

  now = new Date();
  showMobileTimezones = false;
  clockStyle: ClockStyle = 'simple';
  selectedTimeZone: string | null = null;
  selectedLabel: string | null = null;
  selectedUtc: string | null = null;
  defaultTimeZone: string | null = null;
  readonly clockStyles: { id: ClockStyle; label: string; icon: string }[] = [
    { id: 'simple', label: 'Simple', icon: '○' },
    { id: 'ocean', label: 'Ocean', icon: '🐟' },
    { id: 'nature', label: 'Nature', icon: '🌿' },
    { id: 'cave', label: 'Cave', icon: '💎' },
    { id: 'noir', label: 'Black', icon: '●' },
    { id: 'fire', label: 'Fire', icon: '🔥' },
    { id: 'gold', label: 'Gold Watch', icon: 'G' },
    { id: 'silver', label: 'Silver Watch', icon: 'S' }
  ];

  // Live 1D water physics state for Ocean mode
  private readonly waveN = 28;
  private waveY = Array(28).fill(0);
  private waveV = Array(28).fill(0);
  private waveTime = 0;
  oceanWavePath = 'M 0 175 L 300 175 L 300 300 L 0 300 Z';
  oceanBackWavePath = 'M 0 178 L 300 178 L 300 300 L 0 300 Z';
  bubbles = [
    { x: 95, y: 240, r: 4, speed: 0.9 },
    { x: 145, y: 265, r: 3, speed: 1.2 },
    { x: 195, y: 225, r: 5, speed: 0.75 },
    { x: 120, y: 210, r: 2.5, speed: 1.4 },
    { x: 220, y: 255, r: 3.5, speed: 1.0 }
  ];

  readonly ticks = Array.from({ length: 12 }, (_, i) => i * 30);
  readonly minuteTicks = Array.from({ length: 60 }, (_, i) => i * 6);
  readonly hourLabels = Array.from({ length: 12 }, (_, i) => {
    const num = i + 1;
    const rad = ((num * 30 - 90) * Math.PI) / 180;
    return {
      num,
      x: 150 + Math.cos(rad) * 102,
      y: 150 + Math.sin(rad) * 102
    };
  });
  private clockInterval: ReturnType<typeof setInterval> | null = null;

  constructor(private achievements: AchievementsService) {
    this.loadDefaultTimeZone();
    if (typeof window !== 'undefined') {
      this.clockInterval = setInterval(() => {
        this.now = new Date();
        if (this.clockStyle === 'ocean') {
          this.stepWaterPhysics();
        }
      }, 50);
    }
  }

  private loadDefaultTimeZone(): void {
    if (typeof localStorage === 'undefined') return;
    const saved = localStorage.getItem(DEFAULT_TZ_STORAGE_KEY);
    if (!saved) return;
    this.defaultTimeZone = saved;
    if (saved === 'UTC') {
      this.selectedTimeZone = 'UTC';
      this.selectedLabel = 'UTC';
      this.selectedUtc = 'UTC±00:00';
      return;
    }
    const found = this.cities.find((c) => c.timeZone === saved);
    if (found) {
      this.selectedTimeZone = found.timeZone;
      this.selectedLabel = found.city;
      this.selectedUtc = found.utc;
    }
  }

  selectTimeZone(timeZone: string, label: string, utc: string): void {
    this.selectedTimeZone = timeZone;
    this.selectedLabel = label;
    this.selectedUtc = utc;
  }

  useLocalTimeZone(): void {
    this.selectedTimeZone = null;
    this.selectedLabel = null;
    this.selectedUtc = null;
  }

  setAsDefaultTimeZone(): void {
    const tz = this.selectedTimeZone;
    this.defaultTimeZone = tz;
    if (typeof localStorage === 'undefined') return;
    if (tz) {
      localStorage.setItem(DEFAULT_TZ_STORAGE_KEY, tz);
    } else {
      localStorage.removeItem(DEFAULT_TZ_STORAGE_KEY);
    }
  }

  get isCurrentDefault(): boolean {
    return this.selectedTimeZone === this.defaultTimeZone;
  }

  private getDisplayHMS(): { hours: number; minutes: number; seconds: number } {
    if (!this.selectedTimeZone) {
      return {
        hours: this.now.getHours(),
        minutes: this.now.getMinutes(),
        seconds: this.now.getSeconds()
      };
    }
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: this.selectedTimeZone,
      hour12: false,
      hour: 'numeric',
      minute: 'numeric',
      second: 'numeric'
    }).formatToParts(this.now);
    const getNum = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? 0);
    return {
      hours: getNum('hour') % 24,
      minutes: getNum('minute'),
      seconds: getNum('second')
    };
  }

  setClockStyle(style: ClockStyle): void {
    this.achievements.trackEvent('tik_tok');
    this.clockStyle = style;
    if (style === 'ocean') {
      // Trigger a splash impulse when switching to Ocean
      this.waveV[Math.floor(this.waveN / 2)] = -5.5;
      this.stepWaterPhysics();
    }
  }

  private stepWaterPhysics(): void {
    this.waveTime += 0.09;
    const k = 0.045;
    const damp = 0.965;
    const spread = 0.18;

    // Gentle periodic sloshing force
    this.waveV[2] += Math.sin(this.waveTime * 1.4) * 0.25;
    this.waveV[this.waveN - 3] += Math.cos(this.waveTime * 1.1) * 0.22;

    for (let i = 0; i < this.waveN; i++) {
      const acc = -k * this.waveY[i];
      this.waveV[i] = (this.waveV[i] + acc) * damp;
      this.waveY[i] += this.waveV[i];
    }

    for (let pass = 0; pass < 2; pass++) {
      for (let i = 0; i < this.waveN; i++) {
        if (i > 0) {
          const d = spread * (this.waveY[i] - this.waveY[i - 1]);
          this.waveV[i - 1] += d;
        }
        if (i < this.waveN - 1) {
          const d = spread * (this.waveY[i] - this.waveY[i + 1]);
          this.waveV[i + 1] += d;
        }
      }
    }

    const baseLevel = 166;
    const stepX = 300 / (this.waveN - 1);
    let front = `M 0 ${baseLevel + this.waveY[0]}`;
    let back = `M 0 ${baseLevel + 6 - this.waveY[0] * 0.6}`;
    for (let i = 1; i < this.waveN; i++) {
      const x = (i * stepX).toFixed(1);
      const y = (baseLevel + this.waveY[i] + Math.sin(this.waveTime * 1.8 + i * 0.45) * 3.5).toFixed(1);
      const by = (baseLevel + 5 - this.waveY[i] * 0.65 + Math.cos(this.waveTime * 1.4 + i * 0.4) * 3).toFixed(1);
      front += ` L ${x} ${y}`;
      back += ` L ${x} ${by}`;
    }
    this.oceanWavePath = `${front} L 300 300 L 0 300 Z`;
    this.oceanBackWavePath = `${back} L 300 300 L 0 300 Z`;

    for (const b of this.bubbles) {
      b.y -= b.speed;
      if (b.y < baseLevel + 6) {
        b.y = 268;
        b.x = 75 + Math.random() * 150;
      }
    }
  }

  get secondAngle(): number {
    return this.getDisplayHMS().seconds * 6;
  }

  get minuteAngle(): number {
    const { minutes, seconds } = this.getDisplayHMS();
    return minutes * 6 + seconds * 0.1;
  }

  get hourAngle(): number {
    const { hours, minutes } = this.getDisplayHMS();
    return (hours % 12) * 30 + minutes * 0.5;
  }

  get localDigitalTime(): string {
    return this.now.toLocaleTimeString('en-US', {
      ...(this.selectedTimeZone ? { timeZone: this.selectedTimeZone } : {}),
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true
    });
  }

  get localTimeZone(): string {
    return this.selectedLabel ?? Intl.DateTimeFormat().resolvedOptions().timeZone;
  }

  get localUtcOffset(): string {
    if (this.selectedUtc) {
      return this.selectedUtc;
    }
    const offsetMin = -this.now.getTimezoneOffset();
    const sign = offsetMin >= 0 ? '+' : '-';
    const abs = Math.abs(offsetMin);
    const h = String(Math.floor(abs / 60)).padStart(2, '0');
    const m = String(abs % 60).padStart(2, '0');
    return `UTC${sign}${h}:${m}`;
  }

  get utcTime(): string {
    return this.now.toLocaleTimeString('en-US', {
      timeZone: 'UTC',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  }

  getCityTime(timeZone: string): string {
    return this.now.toLocaleTimeString('en-US', {
      timeZone,
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  }

  formatTimer(t: TimerState): string {
    const m = Math.floor(t.remaining / 60);
    const s = t.remaining % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  onMinutesChange(t: TimerState, event: Event): void {
    t.minutes = Math.max(0, Number((event.target as HTMLInputElement).value) || 0);
    if (!t.running) this.resetTimer(t);
  }

  onSecondsChange(t: TimerState, event: Event): void {
    t.seconds = Math.min(59, Math.max(0, Number((event.target as HTMLInputElement).value) || 0));
    if (!t.running) this.resetTimer(t);
  }

  startTimer(t: TimerState): void {
    if (t.running || t.remaining <= 0) return;
    t.running = true;
    t.finished = false;
    t.intervalId = setInterval(() => {
      if (t.remaining > 0) {
        t.remaining--;
      }
      if (t.remaining === 0) {
        this.pauseTimer(t);
        t.finished = true;
      }
    }, 1000);
  }

  pauseTimer(t: TimerState): void {
    t.running = false;
    if (t.intervalId !== null) {
      clearInterval(t.intervalId);
      t.intervalId = null;
    }
  }

  resetTimer(t: TimerState): void {
    this.pauseTimer(t);
    t.finished = false;
    t.remaining = t.minutes * 60 + t.seconds;
  }

  ngOnDestroy(): void {
    if (this.clockInterval) {
      clearInterval(this.clockInterval);
      this.clockInterval = null;
    }
    this.timers.forEach((t) => this.pauseTimer(t));
  }
}
