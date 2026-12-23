import { AfterViewInit, Component, ElementRef, Inject, OnDestroy, PLATFORM_ID, ViewChild } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterLink } from '@angular/router';
import { EmbedConsentService } from '../../../services/embed-consent.service';

export interface MarketIndexOption {
  id: 'spy' | 'qqq' | 'iwm' | 'vti' | 'vxus' | 'gld';
  label: string;
  symbol: string;
}

export const MARKET_INDEXES: MarketIndexOption[] = [
  { id: 'spy', label: 'S&P 500 (SPY)', symbol: 'AMEX:SPY' },
  { id: 'qqq', label: 'NASDAQ (QQQ)', symbol: 'NASDAQ:QQQ' },
  { id: 'iwm', label: 'Russell 2000 (IWM)', symbol: 'AMEX:IWM' },
  { id: 'vti', label: 'Total Stock (VTI)', symbol: 'AMEX:VTI' },
  { id: 'vxus', label: 'Total Intl (VXUS)', symbol: 'NASDAQ:VXUS' },
  { id: 'gld', label: 'Gold (GLD)', symbol: 'AMEX:GLD' }
];

@Component({
  selector: 'app-indexes',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './indexes.component.html',
  styleUrl: './indexes.component.scss'
})
export class IndexesComponent implements AfterViewInit, OnDestroy {
  readonly indexes = MARKET_INDEXES;
  selectedIndex: MarketIndexOption = MARKET_INDEXES[0];

  @ViewChild('chartContainer', { static: true }) chartContainer!: ElementRef<HTMLDivElement>;
  embedAllowed = false;
  private readonly isBrowser: boolean;

  constructor(
    private consent: EmbedConsentService,
    @Inject(PLATFORM_ID) platformId: object
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
    this.embedAllowed = this.isBrowser && this.consent.hasConsent('tradingview');
  }

  ngAfterViewInit(): void {
    if (!this.isBrowser || !this.embedAllowed) return;
    this.mountWidget(this.selectedIndex.symbol);
  }

  allowEmbed(): void {
    this.consent.grantConsent('tradingview');
    this.embedAllowed = true;
    if (this.isBrowser) {
      this.mountWidget(this.selectedIndex.symbol);
    }
  }

  ngOnDestroy(): void {
    if (!this.isBrowser) return;
    this.chartContainer.nativeElement.innerHTML = '';
  }

  selectIndex(option: MarketIndexOption): void {
    if (this.selectedIndex.id === option.id) return;
    this.selectedIndex = option;
    if (this.embedAllowed) {
      this.mountWidget(option.symbol);
    }
  }

  private mountWidget(symbol: string): void {
    const host = this.chartContainer.nativeElement;
    host.innerHTML = '';

    const widgetDiv = document.createElement('div');
    widgetDiv.className = 'tradingview-widget-container__widget';
    widgetDiv.style.width = '100%';
    widgetDiv.style.height = '100%';
    host.appendChild(widgetDiv);

    const script = document.createElement('script');
    script.type = 'text/javascript';
    script.src = 'https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js';
    script.async = true;
    script.text = JSON.stringify({
      autosize: true,
      symbol,
      interval: 'D',
      timezone: 'America/New_York',
      theme: 'dark',
      style: '1',
      locale: 'en',
      allow_symbol_change: true,
      calendar: false,
      support_host: 'https://www.tradingview.com'
    });
    host.appendChild(script);
  }
}
