import { Component, ElementRef, Inject, PLATFORM_ID, ViewChild } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { getHolidaysForYear } from './holidays';
import { AchievementsService } from '../../../services/achievements.service';
import { LanguageService } from '../../../services/language.service';

interface CalendarDay {
  day: number | null;
  dateKey: string;
  isToday: boolean;
}

@Component({
  selector: 'app-calendar',
  standalone: true,
  imports: [TranslatePipe],
  templateUrl: './calendar.component.html',
  styleUrl: './calendar.component.scss'
})
export class CalendarComponent {
  @ViewChild('dayInput') dayInput?: ElementRef<HTMLTextAreaElement>;
  readonly today = new Date();
  readonly currentYear = this.today.getFullYear();
  readonly currentMonth = this.today.getMonth();
  readonly currentDate = this.today.getDate();

  get months(): string[] {
    const fmt = new Intl.DateTimeFormat(this.langService.currentLocale, { month: 'short' });
    return Array.from({ length: 12 }, (_, i) => fmt.format(new Date(2026, i, 1)));
  }

  get weekdays(): string[] {
    const fmt = new Intl.DateTimeFormat(this.langService.currentLocale, { weekday: 'short' });
    // Jan 4, 2026 is a Sunday
    return Array.from({ length: 7 }, (_, i) => fmt.format(new Date(2026, 0, 4 + i)));
  }

  selectedMonth = this.currentMonth;
  editingKey: string | null = null;
  draftText = '';
  showResetConfirm = false;
  notes: Record<string, string> = {};
  holidays: Record<string, string[]> = {};
  cells: CalendarDay[] = [];

  private readonly cookieName = 'jays_calendar_notes';
  private readonly isBrowser: boolean;

  constructor(
    private achievements: AchievementsService,
    private langService: LanguageService,
    private translate: TranslateService,
    @Inject(PLATFORM_ID) platformId: object
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
    this.holidays = getHolidaysForYear(this.currentYear);
    if (this.isBrowser) {
      this.loadNotesFromCookie();
    }
    this.buildMonth(this.selectedMonth);
  }

  selectMonth(monthIndex: number): void {
    this.selectedMonth = monthIndex;
    this.editingKey = null;
    this.buildMonth(monthIndex);
  }

  translateHoliday(name: string): string {
    const k = 'HOLIDAYS.' + name.toUpperCase().replace(/[^A-Z0-9]+/g, '_').replace(/^_|_$/g, '');
    const t = this.translate.instant(k);
    return t && t !== k ? t : name;
  }

  private buildMonth(month: number): void {
    const firstDay = new Date(this.currentYear, month, 1).getDay();
    const daysInMonth = new Date(this.currentYear, month + 1, 0).getDate();
    const grid: CalendarDay[] = [];

    for (let i = 0; i < firstDay; i++) {
      grid.push({ day: null, dateKey: `empty-start-${i}`, isToday: false });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const dateKey = `${this.currentYear}-${month + 1}-${d}`;
      const isToday = month === this.currentMonth && d === this.currentDate;
      grid.push({ day: d, dateKey, isToday });
    }
    while (grid.length < 42) {
      grid.push({ day: null, dateKey: `empty-end-${grid.length}`, isToday: false });
    }
    this.cells = grid;
  }

  startEdit(cell: CalendarDay): void {
    if (cell.day === null) return;
    this.editingKey = cell.dateKey;
    this.draftText = this.notes[cell.dateKey] ?? '';
    setTimeout(() => this.dayInput?.nativeElement.focus());
  }

  confirmReset(): void {
    this.notes = {};
    this.editingKey = null;
    this.showResetConfirm = false;
    try {
      localStorage.removeItem(this.cookieName);
    } catch {
      // ignore storage errors
    }
    document.cookie = `${this.cookieName}=; path=/; max-age=0; SameSite=Lax`;
  }

  onDraftInput(event: Event): void {
    this.draftText = (event.target as HTMLTextAreaElement).value.slice(0, 238);
  }

  onEnter(event: Event, cell: CalendarDay): void {
    event.preventDefault();
    this.saveEdit(cell);
  }

  saveEdit(cell: CalendarDay): void {
    if (this.editingKey !== cell.dateKey) return;
    const trimmed = this.draftText.trim().slice(0, 238);
    if (trimmed) {
      this.notes[cell.dateKey] = trimmed;
      this.achievements.trackEvent('im_late');
    } else {
      delete this.notes[cell.dateKey];
    }
    this.editingKey = null;
    this.saveNotesToCookie();
  }

  private loadNotesFromCookie(): void {
    const ls = localStorage.getItem(this.cookieName);
    if (ls) {
      try {
        this.notes = JSON.parse(ls) ?? {};
        return;
      } catch {
        this.notes = {};
      }
    }
    const match = document.cookie
      .split('; ')
      .find((row) => row.startsWith(`${this.cookieName}=`));
    if (!match) return;
    try {
      const raw = decodeURIComponent(match.split('=').slice(1).join('='));
      this.notes = JSON.parse(raw) ?? {};
      this.saveNotesToCookie();
    } catch {
      this.notes = {};
    }
  }

  private saveNotesToCookie(): void {
    const json = JSON.stringify(this.notes);
    try {
      localStorage.setItem(this.cookieName, json);
    } catch {
      document.cookie = `${this.cookieName}=${encodeURIComponent(json)}; path=/; max-age=31536000; SameSite=Lax`;
    }
  }
}
