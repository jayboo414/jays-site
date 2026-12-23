import { AfterViewInit, Component, ElementRef, Inject, OnDestroy, PLATFORM_ID, ViewChild } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterLink } from '@angular/router';
import { EmbedConsentService } from '../../../services/embed-consent.service';

export interface StockOption {
  id: string;
  label: string;
  symbol: string;
}

export const STOCK_OPTIONS: StockOption[] = [
  { id: 'amzn', label: 'Amazon (AMZN)', symbol: 'NASDAQ:AMZN' },
  { id: 'goog', label: 'Alphabet (GOOG)', symbol: 'NASDAQ:GOOG' },
  { id: 'avgo', label: 'Broadcom (AVGO)', symbol: 'NASDAQ:AVGO' },
  { id: 'aapl', label: 'Apple (AAPL)', symbol: 'NASDAQ:AAPL' },
  { id: 'msft', label: 'Microsoft (MSFT)', symbol: 'NASDAQ:MSFT' },
  { id: 'nvda', label: 'Nvidia (NVDA)', symbol: 'NASDAQ:NVDA' },
  { id: 'lrcx', label: 'Lam Research (LRCX)', symbol: 'NASDAQ:LRCX' },
  { id: 'asml', label: 'ASML (ASML)', symbol: 'NASDAQ:ASML' },
  { id: 'tsm', label: 'TSMC (TSM)', symbol: 'NYSE:TSM' }
];

@Component({
  selector: 'app-stocks',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './stocks.component.html',
  styleUrl: './stocks.component.scss'
})
export class StocksComponent implements AfterViewInit, OnDestroy {
  readonly stocks = STOCK_OPTIONS;
  selectedStock: StockOption = STOCK_OPTIONS[0];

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
    this.mountWidget(this.selectedStock.symbol);
  }

  allowEmbed(): void {
    this.consent.grantConsent('tradingview');
    this.embedAllowed = true;
    if (this.isBrowser) {
      this.mountWidget(this.selectedStock.symbol);
    }
  }

  ngOnDestroy(): void {
    if (!this.isBrowser) return;
    this.chartContainer.nativeElement.innerHTML = '';
  }

  selectStock(option: StockOption): void {
    if (this.selectedStock.id === option.id) return;
    this.selectedStock = option;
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
