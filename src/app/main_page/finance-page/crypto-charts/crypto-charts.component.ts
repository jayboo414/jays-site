import { Component, OnDestroy, OnInit } from '@angular/core';

export type CryptoId = 'bitcoin' | 'ethereum';
export type CryptoDays = '24H' | '7D' | '30D' | '1Y' | '5Y' | 'ALL';

export interface CryptoMarketSummary {
  price: number;
  marketCap: number;
  volume24h: number;
  change24h: number;
}

export interface CryptoPoint {
  timestamp: number;
  price: number;
}

interface CoinState {
  id: CryptoId;
  name: string;
  symbol: string;
  color: string;
  summary: CryptoMarketSummary | null;
  points: CryptoPoint[];
  hoveredIndex: number | null;
  loading: boolean;
  error: string;
}

@Component({
  selector: 'app-crypto-charts',
  standalone: true,
  imports: [],
  templateUrl: './crypto-charts.component.html',
  styleUrl: './crypto-charts.component.scss'
})
export class CryptoChartsComponent implements OnInit, OnDestroy {
  readonly timeframes: Array<{ days: CryptoDays; label: string }> = [
    { days: '24H', label: '24H' },
    { days: '7D', label: '7D' },
    { days: '30D', label: '30D' },
    { days: '1Y', label: '1Y' },
    { days: '5Y', label: '5Y' },
    { days: 'ALL', label: 'ALL' }
  ];

  selectedDays: CryptoDays = '7D';
  lastUpdated = '';

  coins: CoinState[] = [
    {
      id: 'bitcoin',
      name: 'Bitcoin',
      symbol: 'BTC',
      color: '#f59e0b',
      summary: null,
      points: [],
      hoveredIndex: null,
      loading: true,
      error: ''
    },
    {
      id: 'ethereum',
      name: 'Ethereum',
      symbol: 'ETH',
      color: '#38bdf8',
      summary: null,
      points: [],
      hoveredIndex: null,
      loading: true,
      error: ''
    }
  ];

  readonly chartW = 680;
  readonly chartH = 240;
  readonly padL = 68;
  readonly padR = 16;
  readonly padT = 16;
  readonly padB = 30;

  private refreshTimer: ReturnType<typeof setInterval> | null = null;

  ngOnInit(): void {
    if (typeof window === 'undefined') return;
    void this.refreshAll();
    this.refreshTimer = setInterval(() => {
      void this.loadSummaries();
    }, 60000);
  }

  ngOnDestroy(): void {
    if (this.refreshTimer) {
      clearInterval(this.refreshTimer);
      this.refreshTimer = null;
    }
  }

  setTimeframe(days: CryptoDays): void {
    if (this.selectedDays === days) return;
    this.selectedDays = days;
    void this.loadAllCharts();
  }

  async refreshAll(): Promise<void> {
    await Promise.all([this.loadSummaries(), this.loadAllCharts()]);
  }

  getMin(points: CryptoPoint[]): number {
    if (!points.length) return 0;
    return Math.min(...points.map((p) => p.price));
  }

  getMax(points: CryptoPoint[]): number {
    if (!points.length) return 0;
    return Math.max(...points.map((p) => p.price));
  }

  pointX(points: CryptoPoint[], index: number): number {
    const innerW = this.chartW - this.padL - this.padR;
    if (points.length <= 1) return this.padL + innerW / 2;
    return this.padL + (index / (points.length - 1)) * innerW;
  }

  pointY(points: CryptoPoint[], price: number): number {
    const innerH = this.chartH - this.padT - this.padB;
    const min = this.getMin(points);
    const max = this.getMax(points);
    if (max === min) return this.padT + innerH / 2;
    return this.padT + (1 - (price - min) / (max - min)) * innerH;
  }

  linePoints(points: CryptoPoint[]): string {
    return points
      .map((p, i) => `${this.pointX(points, i).toFixed(1)},${this.pointY(points, p.price).toFixed(1)}`)
      .join(' ');
  }

  areaPath(points: CryptoPoint[]): string {
    if (!points.length) return '';
    const pts = points.map(
      (p, i) => `${this.pointX(points, i).toFixed(1)},${this.pointY(points, p.price).toFixed(1)}`
    );
    const bottomY = this.chartH - this.padB;
    const firstX = this.pointX(points, 0).toFixed(1);
    const lastX = this.pointX(points, points.length - 1).toFixed(1);
    return `M ${firstX},${bottomY} L ${pts.join(' L ')} L ${lastX},${bottomY} Z`;
  }

  onChartMouseMove(coin: CoinState, event: MouseEvent): void {
    if (!coin.points.length) return;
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
    coin.hoveredIndex = Math.round(ratio * (coin.points.length - 1));
  }

  onChartMouseLeave(coin: CoinState): void {
    coin.hoveredIndex = null;
  }

  formatUsd(val: number | undefined | null): string {
    if (val === undefined || val === null || !Number.isFinite(val)) return '—';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: val >= 100 ? 2 : 4
    }).format(val);
  }

  formatCompactUsd(val: number | undefined | null): string {
    if (val === undefined || val === null || !Number.isFinite(val)) return '—';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      notation: 'compact',
      maximumFractionDigits: 2
    }).format(val);
  }

  formatDate(ts: number): string {
    const d = new Date(ts);
    if (this.selectedDays === '24H') {
      return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }
    if (this.selectedDays === '5Y' || this.selectedDays === 'ALL') {
      return d.toLocaleDateString([], { year: 'numeric', month: 'short' });
    }
    return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
  }

  private async loadSummaries(): Promise<void> {
    try {
      const res = await fetch(
        'https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum&vs_currencies=usd&include_market_cap=true&include_24hr_vol=true&include_24hr_change=true'
      );
      if (res.ok) {
        const data = (await res.json()) as Record<
          string,
          {
            usd?: number;
            usd_market_cap?: number;
            usd_24h_vol?: number;
            usd_24h_change?: number;
          }
        >;

        for (const coin of this.coins) {
          const entry = data[coin.id];
          if (entry && typeof entry.usd === 'number') {
            coin.summary = {
              price: entry.usd,
              marketCap: entry.usd_market_cap ?? 0,
              volume24h: entry.usd_24h_vol ?? 0,
              change24h: entry.usd_24h_change ?? 0
            };
          }
        }
        this.lastUpdated = new Date().toLocaleTimeString();
        return;
      }
    } catch {
      // Fall back to Kraken Ticker below
    }

    try {
      const res = await fetch('https://api.kraken.com/0/public/Ticker?pair=XBTUSD,ETHUSD');
      if (!res.ok) return;
      const json = (await res.json()) as {
        result?: Record<string, { c?: [string, string]; o?: string; v?: [string, string] }>;
      };
      const pairMap: Record<CryptoId, string> = {
        bitcoin: 'XXBTZUSD',
        ethereum: 'XETHZUSD'
      };
      for (const coin of this.coins) {
        const t = json.result?.[pairMap[coin.id]];
        if (!t?.c?.[0]) continue;
        const price = Number(t.c[0]);
        const open = Number(t.o ?? price);
        const change24h = open > 0 ? ((price - open) / open) * 100 : 0;
        const vol24h = Number(t.v?.[1] ?? 0) * price;
        coin.summary = {
          price,
          marketCap: coin.summary?.marketCap ?? 0,
          volume24h: vol24h,
          change24h
        };
      }
      this.lastUpdated = new Date().toLocaleTimeString();
    } catch {
      // Ignore transient summary errors
    }
  }

  private async loadAllCharts(): Promise<void> {
    await Promise.all(this.coins.map((coin) => this.loadChart(coin)));
  }

  private async loadChart(coin: CoinState): Promise<void> {
    coin.loading = true;
    coin.error = '';
    coin.hoveredIndex = null;

    const pair = coin.id === 'bitcoin' ? 'XBTUSD' : 'ETHUSD';
    const intervalMap: Record<CryptoDays, { interval: number; limit: number }> = {
      '24H': { interval: 15, limit: 96 },
      '7D': { interval: 60, limit: 168 },
      '30D': { interval: 240, limit: 180 },
      '1Y': { interval: 1440, limit: 365 },
      '5Y': { interval: 10080, limit: 260 },
      ALL: { interval: 21600, limit: 1000 }
    };
    const cfg = intervalMap[this.selectedDays];

    try {
      const res = await fetch(
        `https://api.kraken.com/0/public/OHLC?pair=${pair}&interval=${cfg.interval}`
      );
      if (!res.ok) {
        throw new Error(`Chart API error (${res.status}).`);
      }

      const json = (await res.json()) as {
        error?: string[];
        result?: Record<string, Array<[number, string, string, string, string]>>;
      };
      if (json.error?.length) {
        throw new Error(json.error[0]);
      }

      const resultKey = Object.keys(json.result ?? {}).find((k) => k !== 'last');
      const candles = resultKey ? (json.result?.[resultKey] ?? []) : [];
      const sliced = candles.slice(-cfg.limit);
      const step = Math.max(1, Math.floor(sliced.length / 180));

      coin.points = sliced
        .filter((_, idx) => idx % step === 0 || idx === sliced.length - 1)
        .map((c) => ({
          timestamp: c[0] * 1000,
          price: Number(c[4])
        }));
    } catch (err) {
      coin.error = err instanceof Error ? err.message : 'Unable to load chart.';
    } finally {
      coin.loading = false;
    }
  }
}
