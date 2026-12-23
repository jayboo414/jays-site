import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';

export type OnThisDayCategory = 'selected' | 'events' | 'births' | 'deaths' | 'holidays';

interface WikiPageRef {
  titles?: { normalized?: string };
  description?: string;
  thumbnail?: { source?: string };
  content_urls?: { desktop?: { page?: string } };
}

export interface OnThisDayEntry {
  text: string;
  year?: number;
  pages?: WikiPageRef[];
}

type OnThisDayResponse = Partial<Record<OnThisDayCategory, OnThisDayEntry[]>>;

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

@Component({
  selector: 'app-on-this-day',
  standalone: true,
  imports: [FormsModule, TranslatePipe],
  templateUrl: './on-this-day.component.html',
  styleUrl: './on-this-day.component.scss'
})
export class OnThisDayComponent implements OnInit {
  readonly months = MONTHS;
  selectedMonth = new Date().getMonth() + 1;
  selectedDay = new Date().getDate();

  category: OnThisDayCategory = 'selected';
  data: OnThisDayResponse = {};
  loading = true;
  errorMessage = '';

  ngOnInit(): void {
    void this.loadOnThisDay();
  }

  get entries(): OnThisDayEntry[] {
    return this.data[this.category] ?? [];
  }

  get formattedDate(): string {
    return `${this.months[this.selectedMonth - 1]} ${this.selectedDay}`;
  }

  selectCategory(next: OnThisDayCategory): void {
    this.category = next;
  }

  onDateChange(): void {
    this.selectedDay = Math.max(1, Math.min(31, Number(this.selectedDay) || 1));
    void this.loadOnThisDay();
  }

  resetToToday(): void {
    const now = new Date();
    this.selectedMonth = now.getMonth() + 1;
    this.selectedDay = now.getDate();
    void this.loadOnThisDay();
  }

  async loadOnThisDay(): Promise<void> {
    this.loading = true;
    this.errorMessage = '';

    const mm = String(this.selectedMonth).padStart(2, '0');
    const dd = String(this.selectedDay).padStart(2, '0');

    try {
      const url = `https://api.wikimedia.org/feed/v1/wikipedia/en/onthisday/all/${mm}/${dd}`;
      const res = await fetch(url);
      if (!res.ok) {
        throw new Error(`Wikimedia API error (${res.status}).`);
      }

      this.data = (await res.json()) as OnThisDayResponse;
      if ((this.data[this.category]?.length ?? 0) === 0 && (this.data.events?.length ?? 0) > 0) {
        this.category = 'events';
      }
    } catch (err) {
      this.errorMessage =
        err instanceof Error ? err.message : 'Failed to load Wikimedia On This Day.';
      this.data = {};
    } finally {
      this.loading = false;
    }
  }

  getPrimaryPage(entry: OnThisDayEntry): WikiPageRef | null {
    return entry.pages?.[0] ?? null;
  }
}
