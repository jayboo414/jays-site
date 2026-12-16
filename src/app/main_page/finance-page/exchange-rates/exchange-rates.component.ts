import { Component, OnInit } from '@angular/core';

export interface CurrencyInfo {
  code: string;
  name: string;
}

export interface RatePoint {
  date: string;
  value: number;
}

export type HistoryRange = '1M' | '3M' | '1Y' | '5Y';

export const MAJOR_CURRENCIES: CurrencyInfo[] = [
  { code: 'USD', name: 'US Dollar' },
  { code: 'EUR', name: 'Euro' },
  { code: 'GBP', name: 'British Pound' },
  { code: 'JPY', name: 'Japanese Yen' },
  { code: 'CAD', name: 'Canadian Dollar' },
  { code: 'AUD', name: 'Australian Dollar' },
  { code: 'CHF', name: 'Swiss Franc' },
  { code: 'CNY', name: 'Chinese Yuan' },
  { code: 'HKD', name: 'Hong Kong Dollar' },
  { code: 'NZD', name: 'New Zealand Dollar' },
  { code: 'SEK', name: 'Swedish Krona' },
  { code: 'NOK', name: 'Norwegian Krone' },
  { code: 'DKK', name: 'Danish Krone' },
  { code: 'SGD', name: 'Singapore Dollar' },
  { code: 'KRW', name: 'South Korean Won' },
  { code: 'INR', name: 'Indian Rupee' },
  { code: 'MXN', name: 'Mexican Peso' },
  { code: 'BRL', name: 'Brazilian Real' },
  { code: 'ZAR', name: 'South African Rand' },
  { code: 'PLN', name: 'Polish Zloty' },
  { code: 'TRY', name: 'Turkish Lira' },
  { code: 'THB', name: 'Thai Baht' },
  { code: 'IDR', name: 'Indonesian Rupiah' },
  { code: 'MYR', name: 'Malaysian Ringgit' },
  { code: 'PHP', name: 'Philippine Peso' },
  { code: 'CZK', name: 'Czech Koruna' },
  { code: 'HUF', name: 'Hungarian Forint' },
  { code: 'ILS', name: 'Israeli Shekel' },
  { code: 'ISK', name: 'Icelandic Krona' },
  { code: 'RON', name: 'Romanian Leu' }
];

@Component({
  selector: 'app-exchange-rates',
  standalone: true,
  imports: [],
  templateUrl: './exchange-rates.component.html',
  styleUrl: './exchange-rates.component.scss'
})
export class ExchangeRatesComponent implements OnInit {
  readonly currencies = MAJOR_CURRENCIES;
  readonly ranges: HistoryRange[] = ['1M', '3M', '1Y', '5Y'];

  amount = 100;
  baseCurrency = 'USD';
  targetCurrency = 'EUR';
  selectedRange: HistoryRange = '3M';

  rates: Record<string, number> = {};
  lastUpdatedUtc = '';
  ratesLoading = true;
  ratesError = '';

  historyPoints: RatePoint[] = [];
  historyLoading = false;
  historyError = '';
  hoveredIndex: number | null = null;

  readonly chartW = 720;
  readonly chartH = 260;
  readonly padL = 58;
  readonly padR = 18;
  readonly padT = 18;
  readonly padB = 34;

  ngOnInit(): void {
    void this.loadLiveRates();
    void this.loadHistory();
  }

  get convertedAmount(): number {
    const rate = this.rates[this.targetCurrency];
    if (!rate) return 0;
    return this.amount * rate;
  }

  get currentPairRate(): number {
    return this.rates[this.targetCurrency] ?? 0;
  }

  get minRate(): number {
    if (!this.historyPoints.length) return 0;
    return Math.min(...this.historyPoints.map((p) => p.value));
  }

  get maxRate(): number {
    if (!this.historyPoints.length) return 0;
    return Math.max(...this.historyPoints.map((p) => p.value));
  }

  get chartLinePoints(): string {
    if (this.historyPoints.length === 0) return '';
    return this.historyPoints
      .map((p, i) => `${this.pointX(i).toFixed(1)},${this.pointY(p.value).toFixed(1)}`)
      .join(' ');
  }

  get chartAreaPath(): string {
    if (this.historyPoints.length === 0) return '';
    const pts = this.historyPoints.map(
      (p, i) => `${this.pointX(i).toFixed(1)},${this.pointY(p.value).toFixed(1)}`
    );
    const bottomY = this.chartH - this.padB;
    const firstX = this.pointX(0).toFixed(1);
    const lastX = this.pointX(this.historyPoints.length - 1).toFixed(1);
    return `M ${firstX},${bottomY} L ${pts.join(' L ')} L ${lastX},${bottomY} Z`;
  }

  pointX(index: number): number {
    const innerW = this.chartW - this.padL - this.padR;
    if (this.historyPoints.length <= 1) return this.padL + innerW / 2;
    return this.padL + (index / (this.historyPoints.length - 1)) * innerW;
  }

  pointY(value: number): number {
    const innerH = this.chartH - this.padT - this.padB;
    const min = this.minRate;
    const max = this.maxRate;
    if (max === min) return this.padT + innerH / 2;
    return this.padT + (1 - (value - min) / (max - min)) * innerH;
  }

  onAmountInput(event: Event): void {
    const val = Number((event.target as HTMLInputElement).value);
    this.amount = Number.isFinite(val) && val >= 0 ? val : 0;
  }

  onBaseChange(event: Event): void {
    this.baseCurrency = (event.target as HTMLSelectElement).value;
    void this.loadLiveRates();
    void this.loadHistory();
  }

  onTargetChange(event: Event): void {
    this.targetCurrency = (event.target as HTMLSelectElement).value;
    void this.loadHistory();
  }

  selectTarget(code: string): void {
    if (code === this.targetCurrency) return;
    this.targetCurrency = code;
    void this.loadHistory();
  }

  swapCurrencies(): void {
    [this.baseCurrency, this.targetCurrency] = [this.targetCurrency, this.baseCurrency];
    void this.loadLiveRates();
    void this.loadHistory();
  }

  setRange(range: HistoryRange): void {
    if (this.selectedRange === range) return;
    this.selectedRange = range;
    void this.loadHistory();
  }

  onChartMouseMove(event: MouseEvent): void {
    if (this.historyPoints.length === 0) return;
    const svg = event.currentTarget as SVGSVGElement;
    const ctm = svg.getScreenCTM();
    let svgX: number;
    if (ctm) {
      const pt = svg.createSVGPoint();
      pt.x = event.clientX;
      pt.y = event.clientY;
      svgX = pt.matrixTransform(ctm.inverse()).x;
    } else {
      const rect = svg.getBoundingClientRect();
      svgX = ((event.clientX - rect.left) / rect.width) * this.chartW;
    }
    const innerW = this.chartW - this.padL - this.padR;
    const ratio = Math.max(0, Math.min(1, (svgX - this.padL) / innerW));
    this.hoveredIndex = Math.round(ratio * (this.historyPoints.length - 1));
  }

  onChartMouseLeave(): void {
    this.hoveredIndex = null;
  }

  formatRate(val: number): string {
    if (!Number.isFinite(val)) return '—';
    if (val >= 100) return val.toFixed(2);
    if (val >= 1) return val.toFixed(4);
    return val.toFixed(5);
  }

  async loadLiveRates(): Promise<void> {
    this.ratesLoading = true;
    this.ratesError = '';

    try {
      const res = await fetch(`https://open.er-api.com/v6/latest/${encodeURIComponent(this.baseCurrency)}`);
      if (!res.ok) throw new Error(`ExchangeRate-API error (${res.status}).`);
      const data = (await res.json()) as {
        result?: string;
        time_last_update_utc?: string;
        rates?: Record<string, number>;
      };
      if (data.result !== 'success' || !data.rates) {
        throw new Error('Could not load live exchange rates.');
      }
      this.rates = data.rates;
      this.lastUpdatedUtc = data.time_last_update_utc ?? '';
    } catch (err) {
      this.ratesError =
        err instanceof Error ? err.message : 'Unable to fetch exchange rates.';
    } finally {
      this.ratesLoading = false;
    }
  }

  async loadHistory(): Promise<void> {
    this.hoveredIndex = null;
    if (this.baseCurrency === this.targetCurrency) {
      this.historyPoints = [];
      this.historyError = '';
      return;
    }

    this.historyLoading = true;
    this.historyError = '';

    try {
      const end = new Date();
      const start = new Date(end);
      if (this.selectedRange === '1M') start.setMonth(start.getMonth() - 1);
      else if (this.selectedRange === '3M') start.setMonth(start.getMonth() - 3);
      else if (this.selectedRange === '1Y') start.setFullYear(start.getFullYear() - 1);
      else start.setFullYear(start.getFullYear() - 5);

      const fmt = (d: Date) => d.toISOString().slice(0, 10);
      const url = `https://api.frankfurter.dev/v1/${fmt(start)}..${fmt(end)}?base=${encodeURIComponent(
        this.baseCurrency
      )}&symbols=${encodeURIComponent(this.targetCurrency)}`;

      const res = await fetch(url);
      if (!res.ok) throw new Error(`Historical rate error (${res.status}).`);
      const data = (await res.json()) as {
        rates?: Record<string, Record<string, number>>;
      };

      const entries = Object.entries(data.rates ?? {})
        .map(([date, map]) => ({ date, value: map[this.targetCurrency] }))
        .filter((p) => typeof p.value === 'number')
        .sort((a, b) => a.date.localeCompare(b.date));

      if (entries.length === 0) {
        throw new Error('No historical series available for this currency pair.');
      }
      this.historyPoints = entries;
    } catch (err) {
      this.historyPoints = [];
      this.historyError =
        err instanceof Error ? err.message : 'Unable to load historical chart.';
    } finally {
      this.historyLoading = false;
    }
  }
}
