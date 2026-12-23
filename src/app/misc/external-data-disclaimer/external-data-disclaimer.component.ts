import { Component, OnDestroy, OnInit } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { Subscription, filter } from 'rxjs';

interface ExternalSourceRule {
  prefix: string;
  source: string;
}

const EXTERNAL_DATA_SOURCES: ExternalSourceRule[] = [
  // Finance
  { prefix: '/finance/crypto', source: 'CoinGecko API & Kraken Public API' },
  { prefix: '/finance/economy', source: 'U.S. Bureau of Labor Statistics (BLS) API & U.S. Treasury Fiscal Data API' },
  { prefix: '/finance/exchange-rates', source: 'Open Exchange Rates (open.er-api.com) & Frankfurter API' },
  { prefix: '/finance/indexes', source: 'TradingView Embedded Widgets' },
  { prefix: '/finance/stocks', source: 'TradingView Embedded Widgets' },
  // Maps
  { prefix: '/map/leafletjs', source: 'Leaflet & OpenStreetMap' },
  { prefix: '/map/nyc-subway', source: 'MTA GTFS-Realtime Feeds' },
  { prefix: '/map/amcharts', source: 'amCharts Geodata' },
  { prefix: '/map/world-capitals-amcharts', source: 'amCharts Geodata' },
  { prefix: '/map/globe-amcharts', source: 'amCharts Geodata' },
  { prefix: '/map/solar-system', source: 'amCharts & Astronomical Reference Data' },
  // Misc utilities
  { prefix: '/misc/weather', source: 'Open-Meteo Weather, Geocoding & Air Quality APIs' },
  { prefix: '/misc/dictionary', source: 'Free Dictionary API (dictionaryapi.dev)' },
  { prefix: '/misc/search', source: 'Google Programmable Search Engine' },
  // Writing / Library
  { prefix: '/writing/open-library', source: 'Open Library API & Internet Archive' },
  // Museums & Instagram
  { prefix: '/photos/museums/met', source: 'The Metropolitan Museum of Art Collection API' },
  { prefix: '/photos/museums/cleveland', source: 'Cleveland Museum of Art Open Access API' },
  { prefix: '/photos/museums/vam', source: 'Victoria and Albert Museum API' },
  { prefix: '/photos/instagram', source: 'Instagram Embeds' },
  // News
  { prefix: '/news/hacker-news', source: 'Hacker News Firebase API (Y Combinator)' },
  { prefix: '/news/on-this-day', source: 'Wikimedia "On This Day" API' },
  { prefix: '/news/reddit', source: 'Reddit Public JSON Feeds' },
  { prefix: '/news/bbc-npr-nyt', source: 'BBC News, NPR & The New York Times RSS Feeds (via rss2json)' },
  // Additional external-API pages
  { prefix: '/sports/', source: 'ESPN Public API' },
  { prefix: '/wikipedia', source: 'Wikipedia / Wikimedia API' },
  { prefix: '/games/pokedex', source: 'PokéAPI' },
  { prefix: '/games/trivia', source: 'Open Trivia Database API' }
];

const DISCLAIMER_COOKIE_PREFIX = 'jays_ext_disc_';

const CASINO_GAME_ROUTES = new Set([
  '/games/casino',
  '/games/blackjack',
  '/games/slot-machine',
  '/games/roulette',
  '/games/lottery',
  '/games/solitaire',
  '/games/coin-flip',
  '/games/dice'
]);

@Component({
  selector: 'app-external-data-disclaimer',
  standalone: true,
  template: `
    @if (staticNotice) {
      <aside class="static-legal-notice" role="note" aria-label="Notice">
        {{ staticNotice }}
      </aside>
    }
    @if (currentSource && !hidden) {
      <aside class="external-disclaimer" role="note" aria-label="Third-party data disclaimer">
        <p class="disclaimer-text">
          <strong>Third-Party Data Disclaimer:</strong> Information displayed on this page is
          retrieved directly from an external third-party source (<strong>{{ currentSource }}</strong>)
          and is provided "as is" for informational purposes only. The site owner does not control,
          endorse, or guarantee the accuracy, completeness, or availability of this content, and it
          does not reflect the views of the site owner. By continuing to use this page, you assume
          all risk and agree that the site owner shall have no liability for any damages or losses
          arising from your access to or reliance on third-party data.
        </p>
        <button type="button" class="hide-btn" (click)="hide()">Hide disclaimer</button>
      </aside>
    }
  `,
  styles: [
    `
      .static-legal-notice {
        padding: 0.4rem 1rem;
        background: #111827;
        color: #fde68a;
        border-bottom: 2px solid #000000;
        font-size: 0.84rem;
        font-weight: 700;
        text-align: center;
        position: relative;
        z-index: 15;
      }

      .external-disclaimer {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 0.75rem;
        padding: 0.55rem 1rem;
        background: #fff7ed;
        color: #7c2d12;
        border-bottom: 2px solid #000000;
        font-size: 0.88rem;
        line-height: 1.35;
        flex-wrap: wrap;
        position: relative;
        z-index: 15;
      }

      .disclaimer-text {
        margin: 0;
        flex: 1;
        min-width: 220px;
      }

      .hide-btn {
        padding: 0.3rem 0.7rem;
        border: 2px solid #000000;
        background: #ffffff;
        color: #000000;
        font-size: 0.8rem;
        font-weight: 800;
        cursor: pointer;
        white-space: nowrap;

        &:hover {
          background: #000000;
          color: #ffffff;
        }
      }
    `
  ]
})
export class ExternalDataDisclaimerComponent implements OnInit, OnDestroy {
  currentSource: string | null = null;
  currentCookieKey: string | null = null;
  staticNotice: string | null = null;
  hidden = false;
  private navSub?: Subscription;

  constructor(private router: Router) {}

  ngOnInit(): void {
    this.updateForUrl(this.router.url);
    this.navSub = this.router.events
      .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
      .subscribe((event) => {
        this.updateForUrl(event.urlAfterRedirects);
      });
  }

  ngOnDestroy(): void {
    this.navSub?.unsubscribe();
  }

  hide(): void {
    this.hidden = true;
    if (this.currentCookieKey) {
      this.persistHiddenCookie(this.currentCookieKey);
    }
  }

  private cookieKeyForPrefix(prefix: string): string {
    const slug = prefix
      .replace(/^\/+|\/+$/g, '')
      .replace(/[^a-z0-9]+/gi, '_')
      .toLowerCase();
    return `${DISCLAIMER_COOKIE_PREFIX}${slug}`;
  }

  private readHiddenCookie(cookieKey: string): boolean {
    if (typeof localStorage !== 'undefined') {
      try {
        const stored = localStorage.getItem(cookieKey);
        if (stored !== null) return stored === '1';
      } catch {
        // fallback to cookie
      }
    }
    if (typeof document === 'undefined') return false;
    try {
      const found = document.cookie
        .split(';')
        .some((c) => c.trim() === `${cookieKey}=1`);
      if (found) {
        this.persistHiddenCookie(cookieKey);
      }
      return found;
    } catch {
      return false;
    }
  }

  private persistHiddenCookie(cookieKey: string): void {
    if (typeof localStorage !== 'undefined') {
      try {
        localStorage.setItem(cookieKey, '1');
        return;
      } catch {
        // fallback to cookie
      }
    }
    if (typeof document === 'undefined') return;
    try {
      document.cookie = `${cookieKey}=1; path=/; max-age=315360000; SameSite=Lax`;
    } catch {
      // ignore cookie errors
    }
  }

  private updateForUrl(rawUrl: string): void {
    const cleanPath = rawUrl.split('?')[0].split('#')[0];
    const match = EXTERNAL_DATA_SOURCES.find(
      (rule) =>
        cleanPath === rule.prefix ||
        cleanPath.startsWith(rule.prefix.endsWith('/') ? rule.prefix : `${rule.prefix}/`)
    );
    this.currentSource = match?.source ?? null;
    this.currentCookieKey = match ? this.cookieKeyForPrefix(match.prefix) : null;
    this.hidden = this.currentCookieKey ? this.readHiddenCookie(this.currentCookieKey) : false;

    if (cleanPath === '/finance' || cleanPath.startsWith('/finance/')) {
      this.staticNotice =
        'For informational purposes only — not financial, investment, or tax advice.';
    } else if (CASINO_GAME_ROUTES.has(cleanPath)) {
      this.staticNotice =
        'For entertainment only; virtual chips/credits have no monetary value.';
    } else {
      this.staticNotice = null;
    }
  }
}
