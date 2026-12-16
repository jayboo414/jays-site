import { Component, OnInit } from '@angular/core';

export interface BlsDataPoint {
  year: string;
  period: string;
  periodName: string;
  value: number;
  label: string;
}

export interface EconomyInfoModal {
  title: string;
  source: string;
  description: string;
}

export interface EconomyMetric {
  seriesId: string;
  group: 'cpi' | 'jobs' | 'energy';
  title: string;
  description: string;
  unit: 'index' | 'percent' | 'thousands' | 'usd_hr' | 'usd_gal' | 'usd_kwh' | 'usd_therm';
  latestValue: number;
  latestLabel: string;
  momDelta: number | null;
  momPct: number | null;
  yoyPct: number | null;
  points: BlsDataPoint[];
}

export interface TreasuryDebtSnapshot {
  recordDate: string;
  totalDebt: number;
  publicDebt: number;
  intragovDebt: number;
}

export interface TreasuryRateRow {
  securityDesc: string;
  avgRatePct: number;
  recordDate: string;
}

interface BlsApiResponse {
  status: string;
  message?: string[];
  Results?: {
    series?: Array<{
      seriesID: string;
      data?: Array<{
        year: string;
        period: string;
        periodName: string;
        value: string;
      }>;
    }>;
  };
}

const SERIES_META: Array<{
  id: string;
  group: 'cpi' | 'jobs' | 'energy';
  title: string;
  description: string;
  unit: EconomyMetric['unit'];
}> = [
  {
    id: 'CUSR0000SA0',
    group: 'cpi',
    title: 'CPI-U (All Items, SA)',
    description:
      'Measures the average change over time in prices paid by urban consumers for a representative market basket of consumer goods and services (index base 1982–84 = 100, seasonally adjusted).',
    unit: 'index'
  },
  {
    id: 'CUSR0000SA0L1E',
    group: 'cpi',
    title: 'Core CPI (Excl. Food & Energy)',
    description:
      'Measures consumer price changes for all items except food and energy, which have higher short-term price volatility (index base 1982–84 = 100, seasonally adjusted).',
    unit: 'index'
  },
  {
    id: 'CUSR0000SAF1',
    group: 'cpi',
    title: 'Food CPI',
    description:
      'Measures average price changes for food at home (groceries) and food away from home (restaurants) purchased by urban consumers (index base 1982–84 = 100, seasonally adjusted).',
    unit: 'index'
  },
  {
    id: 'CUSR0000SAH1',
    group: 'cpi',
    title: 'Shelter CPI',
    description:
      'Measures price changes for residential shelter costs, including rent of primary residence, owners’ equivalent rent, and lodging away from home (index base 1982–84 = 100, seasonally adjusted).',
    unit: 'index'
  },
  {
    id: 'LNS14000000',
    group: 'jobs',
    title: 'Unemployment Rate',
    description:
      'Percentage of the civilian labor force (ages 16+) who are jobless, actively sought work in the prior four weeks, and are currently available to work (seasonally adjusted).',
    unit: 'percent'
  },
  {
    id: 'CES0000000001',
    group: 'jobs',
    title: 'Total Nonfarm Payrolls',
    description:
      'Total number of paid U.S. workers across private businesses and government agencies, excluding farm workers, active-duty military, and private household staff (seasonally adjusted).',
    unit: 'thousands'
  },
  {
    id: 'CES0500000003',
    group: 'jobs',
    title: 'Avg Hourly Earnings (Private)',
    description:
      'Mean gross hourly earnings (before taxes and deductions) of all employees on private nonfarm payrolls, including overtime and regular commissions (seasonally adjusted).',
    unit: 'usd_hr'
  },
  {
    id: 'APU000074714',
    group: 'energy',
    title: 'Gasoline (Regular Unleaded)',
    description:
      'U.S. city average retail price per gallon for regular unleaded motor gasoline, inclusive of federal, state, and local fuel taxes.',
    unit: 'usd_gal'
  },
  {
    id: 'APU000072610',
    group: 'energy',
    title: 'Electricity (US City Avg)',
    description:
      'U.S. city average residential retail price per kilowatt-hour (kWh) of electricity.',
    unit: 'usd_kwh'
  },
  {
    id: 'APU000072620',
    group: 'energy',
    title: 'Utility Natural Gas (Piped)',
    description:
      'U.S. city average residential retail price per therm (100,000 BTU) of utility-piped natural gas.',
    unit: 'usd_therm'
  }
];

@Component({
  selector: 'app-economy',
  standalone: true,
  imports: [],
  templateUrl: './economy.component.html',
  styleUrl: './economy.component.scss'
})
export class EconomyComponent implements OnInit {
  metrics: EconomyMetric[] = [];
  selectedMetric: EconomyMetric | null = null;
  hoveredIndex: number | null = null;

  treasuryDebt: TreasuryDebtSnapshot | null = null;
  treasuryRates: TreasuryRateRow[] = [];
  activeInfo: EconomyInfoModal | null = null;

  loading = true;
  blsError = '';
  treasuryError = '';

  readonly chartW = 720;
  readonly chartH = 230;
  readonly padL = 62;
  readonly padR = 16;
  readonly padT = 16;
  readonly padB = 30;

  ngOnInit(): void {
    void this.loadAll();
  }

  get cpiMetrics(): EconomyMetric[] {
    return this.metrics.filter((m) => m.group === 'cpi');
  }

  get jobsMetrics(): EconomyMetric[] {
    return this.metrics.filter((m) => m.group === 'jobs');
  }

  get energyMetrics(): EconomyMetric[] {
    return this.metrics.filter((m) => m.group === 'energy');
  }

  selectMetric(metric: EconomyMetric): void {
    this.selectedMetric = metric;
    this.hoveredIndex = null;
  }

  openMetricInfo(event: Event, metric: EconomyMetric): void {
    event.stopPropagation();
    this.activeInfo = {
      title: metric.title,
      source: `U.S. Bureau of Labor Statistics (${metric.seriesId})`,
      description: metric.description
    };
  }

  openDebtInfo(): void {
    this.activeInfo = {
      title: 'Total Public Debt Outstanding',
      source: 'U.S. Department of the Treasury — Debt to the Penny',
      description:
        'Total gross federal debt of the United States, equal to Debt Held by the Public (securities owned by individuals, institutions, and foreign governments) plus Intragovernmental Holdings (debt held in federal trust funds such as Social Security).'
    };
  }

  openTreasuryRateInfo(rate: TreasuryRateRow): void {
    this.activeInfo = {
      title: `${rate.securityDesc} Avg Rate`,
      source: 'U.S. Department of the Treasury — Average Interest Rates',
      description: `Weighted average interest rate across all outstanding U.S. Treasury ${rate.securityDesc} securities reported for ${rate.recordDate}.`
    };
  }

  closeInfo(): void {
    this.activeInfo = null;
  }

  async loadAll(): Promise<void> {
    this.loading = true;
    await Promise.all([this.loadBlsData(), this.loadTreasuryData()]);
    this.loading = false;
  }

  get minVal(): number {
    if (!this.selectedMetric?.points.length) return 0;
    return Math.min(...this.selectedMetric.points.map((p) => p.value));
  }

  get maxVal(): number {
    if (!this.selectedMetric?.points.length) return 0;
    return Math.max(...this.selectedMetric.points.map((p) => p.value));
  }

  pointX(index: number): number {
    const pts = this.selectedMetric?.points ?? [];
    const innerW = this.chartW - this.padL - this.padR;
    if (pts.length <= 1) return this.padL + innerW / 2;
    return this.padL + (index / (pts.length - 1)) * innerW;
  }

  pointY(value: number): number {
    const innerH = this.chartH - this.padT - this.padB;
    const min = this.minVal;
    const max = this.maxVal;
    if (max === min) return this.padT + innerH / 2;
    return this.padT + (1 - (value - min) / (max - min)) * innerH;
  }

  get chartLinePoints(): string {
    const pts = this.selectedMetric?.points ?? [];
    return pts.map((p, i) => `${this.pointX(i).toFixed(1)},${this.pointY(p.value).toFixed(1)}`).join(' ');
  }

  get chartAreaPath(): string {
    const pts = this.selectedMetric?.points ?? [];
    if (!pts.length) return '';
    const coords = pts.map((p, i) => `${this.pointX(i).toFixed(1)},${this.pointY(p.value).toFixed(1)}`);
    const bottomY = this.chartH - this.padB;
    return `M ${this.pointX(0).toFixed(1)},${bottomY} L ${coords.join(' L ')} L ${this.pointX(pts.length - 1).toFixed(1)},${bottomY} Z`;
  }

  onChartMouseMove(event: MouseEvent): void {
    const pts = this.selectedMetric?.points ?? [];
    if (!pts.length) return;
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
    this.hoveredIndex = Math.round(ratio * (pts.length - 1));
  }

  onChartMouseLeave(): void {
    this.hoveredIndex = null;
  }

  formatMetricValue(val: number, unit: EconomyMetric['unit']): string {
    switch (unit) {
      case 'percent':
        return `${val.toFixed(1)}%`;
      case 'thousands':
        return `${(val / 1000).toFixed(2)}M`;
      case 'usd_hr':
        return `$${val.toFixed(2)}/hr`;
      case 'usd_gal':
        return `$${val.toFixed(3)}/gal`;
      case 'usd_kwh':
        return `$${val.toFixed(3)}/kWh`;
      case 'usd_therm':
        return `$${val.toFixed(3)}/therm`;
      case 'index':
      default:
        return val.toFixed(2);
    }
  }

  formatSignedPct(val: number | null): string {
    if (val === null || !Number.isFinite(val)) return '—';
    return `${val >= 0 ? '+' : ''}${val.toFixed(2)}%`;
  }

  formatJobsDelta(deltaThousands: number | null): string {
    if (deltaThousands === null || !Number.isFinite(deltaThousands)) return '—';
    const rounded = Math.round(deltaThousands);
    return `${rounded >= 0 ? '+' : ''}${rounded.toLocaleString()}K MoM`;
  }

  formatTrillions(val: number): string {
    return `$${(val / 1e12).toFixed(3)}T`;
  }

  private async loadBlsData(): Promise<void> {
    this.blsError = '';

    try {
      // BLS rejects OPTIONS preflight (405), so use simple GET requests with no custom headers.
      const results = await Promise.all(
        SERIES_META.map(async (meta) => {
          const res = await fetch(
            `https://api.bls.gov/publicAPI/v1/timeseries/data/${encodeURIComponent(meta.id)}`
          );
          if (!res.ok) throw new Error(`BLS API error (${res.status}) for ${meta.id}.`);
          const json = (await res.json()) as BlsApiResponse;
          if (json.status !== 'REQUEST_SUCCEEDED' || !json.Results?.series?.[0]) {
            throw new Error(json.message?.[0] || `BLS request failed for ${meta.id}.`);
          }
          return { meta, raw: json.Results.series[0].data ?? [] };
        })
      );

      const parsed: EconomyMetric[] = [];

      for (const { meta, raw } of results) {
        const points: BlsDataPoint[] = raw
          .filter((d) => /^M(0[1-9]|1[0-2])$/.test(d.period) && !Number.isNaN(Number(d.value)))
          .map((d) => ({
            year: d.year,
            period: d.period,
            periodName: d.periodName,
            value: Number(d.value),
            label: `${d.periodName.slice(0, 3)} ${d.year}`
          }))
          .sort((a, b) => `${a.year}-${a.period}`.localeCompare(`${b.year}-${b.period}`));

        if (points.length === 0) continue;

        const latest = points[points.length - 1];
        const prev = points.length >= 2 ? points[points.length - 2] : null;
        const yearAgoKey = `${Number(latest.year) - 1}-${latest.period}`;
        const yearAgo = points.find((p) => `${p.year}-${p.period}` === yearAgoKey) ?? null;

        const momDelta = prev ? latest.value - prev.value : null;
        const momPct = prev && prev.value !== 0 ? ((latest.value - prev.value) / prev.value) * 100 : null;
        const yoyPct = yearAgo && yearAgo.value !== 0 ? ((latest.value - yearAgo.value) / yearAgo.value) * 100 : null;

        parsed.push({
          seriesId: meta.id,
          group: meta.group,
          title: meta.title,
          description: meta.description,
          unit: meta.unit,
          latestValue: latest.value,
          latestLabel: latest.label,
          momDelta,
          momPct,
          yoyPct,
          points: points.slice(-18)
        });
      }

      this.metrics = parsed;
      this.selectedMetric = parsed[0] ?? null;
    } catch (err) {
      this.blsError =
        err instanceof Error ? err.message : 'Unable to load Bureau of Labor Statistics data.';
    }
  }

  private async loadTreasuryData(): Promise<void> {
    this.treasuryError = '';
    try {
      const [debtRes, rateRes] = await Promise.all([
        fetch(
          'https://api.fiscaldata.treasury.gov/services/api/fiscal_service/v2/accounting/od/debt_to_penny?sort=-record_date&page%5Bsize%5D=1'
        ),
        fetch(
          'https://api.fiscaldata.treasury.gov/services/api/fiscal_service/v2/accounting/od/avg_interest_rates?sort=-record_date&page%5Bsize%5D=20'
        )
      ]);

      if (debtRes.ok) {
        const debtJson = (await debtRes.json()) as {
          data?: Array<{
            record_date?: string;
            tot_pub_debt_out_amt?: string;
            debt_held_public_amt?: string;
            intragov_hold_amt?: string;
          }>;
        };
        const row = debtJson.data?.[0];
        if (row) {
          this.treasuryDebt = {
            recordDate: row.record_date ?? '',
            totalDebt: Number(row.tot_pub_debt_out_amt ?? 0),
            publicDebt: Number(row.debt_held_public_amt ?? 0),
            intragovDebt: Number(row.intragov_hold_amt ?? 0)
          };
        }
      }

      if (rateRes.ok) {
        const rateJson = (await rateRes.json()) as {
          data?: Array<{
            record_date?: string;
            security_desc?: string;
            avg_interest_rate_amt?: string;
          }>;
        };
        const rows = rateJson.data ?? [];
        const latestDate = rows[0]?.record_date;
        const wanted = new Set([
          'Treasury Bills',
          'Treasury Notes',
          'Treasury Bonds',
          'Total Interest-bearing Debt'
        ]);
        this.treasuryRates = rows
          .filter((r) => r.record_date === latestDate && wanted.has(r.security_desc ?? ''))
          .map((r) => ({
            securityDesc: r.security_desc ?? '',
            avgRatePct: Number(r.avg_interest_rate_amt ?? 0),
            recordDate: r.record_date ?? ''
          }));
      }
    } catch (err) {
      this.treasuryError =
        err instanceof Error ? err.message : 'Unable to load US Treasury Fiscal Data.';
    }
  }
}
