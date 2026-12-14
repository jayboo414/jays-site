import { Component, OnDestroy } from '@angular/core';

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

@Component({
  selector: 'app-clock',
  standalone: true,
  imports: [],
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
  private clockInterval: ReturnType<typeof setInterval>;

  constructor() {
    this.clockInterval = setInterval(() => {
      this.now = new Date();
    }, 100);
  }

  get secondAngle(): number {
    return this.now.getSeconds() * 6;
  }

  get minuteAngle(): number {
    return this.now.getMinutes() * 6 + this.now.getSeconds() * 0.1;
  }

  get hourAngle(): number {
    return (this.now.getHours() % 12) * 30 + this.now.getMinutes() * 0.5;
  }

  get localDigitalTime(): string {
    return this.now.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true
    });
  }

  get localTimeZone(): string {
    return Intl.DateTimeFormat().resolvedOptions().timeZone;
  }

  get localUtcOffset(): string {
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
    clearInterval(this.clockInterval);
    this.timers.forEach((t) => this.pauseTimer(t));
  }
}
