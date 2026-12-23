import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-privacy-policy',
  standalone: true,
  imports: [RouterLink],
  template: `
    <article class="legal-page">
      <header class="legal-header">
        <h1>PRIVACY POLICY</h1>
        <p class="updated">Last Updated: December 21, 2026</p>
      </header>

      <section class="legal-section">
        <h2>1. Overview</h2>
        <p>
          This Privacy Policy explains how <strong>jayboogaert.com</strong> ("this site") handles
          browser storage and interacts with external third-party services. The site owner does not
          run first-party advertising trackers, does not require user accounts, and does not sell
          or rent visitor personal information.
        </p>
      </section>

      <section class="legal-section">
        <h2>2. Local Storage &amp; Legacy Cookies</h2>
        <p>
          To provide interactive features without a user account, this site stores preferences and
          local state directly in your browser using <code>localStorage</code> rather than
          first-party cookies (older saved cookies are automatically read once as a fallback for
          migration):
        </p>
        <ul>
          <li>Game high scores, play counts, and achievement progress</li>
          <li>Visited page history (used for the interactive sitemap and progress stats)</li>
          <li>Personal notepad entries, calendar notes, and schedule items</li>
          <li>Book reader bookmarks and reading progress</li>
          <li>UI preferences (nav bar theme, background, loading rocket, hover &amp; scroll toggles)</li>
          <li>Per-page third-party data disclaimer dismissals and third-party embed consent choices</li>
        </ul>
        <p>
          This data stays in your browser and is not sent to our server. Because clearing only
          browser cookies does not erase <code>localStorage</code>, clear <strong>site data</strong>
          in your browser settings or use the <strong>Reset Site Data</strong> button in
          <a routerLink="/about/site" [queryParams]="{ tab: 'settings' }">About The Site → Settings</a>
          to wipe everything.
        </p>
      </section>

      <section class="legal-section">
        <h2>3. Third-Party Embeds &amp; External APIs</h2>
        <p>
          Certain pages embed third-party widgets or fetch live public data directly from your
          browser. When you visit those pages (or choose to load gated embeds), those third-party
          providers receive standard technical request data (such as your IP address, browser user
          agent, and referrer URL) and may set their own cookies subject to their respective privacy
          policies:
        </p>
        <ul>
          <li><strong>Click-to-Load Third-Party Embeds (Consent-Gated):</strong> Meta / Instagram Embeds (<code>instagram.com</code>), Google Programmable Search Engine (<code>cse.google.com</code>), and TradingView Chart Widgets (<code>tradingview.com</code>).</li>
          <li><strong>Finance Data APIs:</strong> CoinGecko, Kraken, U.S. Bureau of Labor Statistics (BLS), U.S. Treasury Fiscal Data, Open Exchange Rates, and Frankfurter.</li>
          <li><strong>Maps &amp; Transit:</strong> OpenStreetMap / Leaflet tile servers, MTA GTFS-Realtime feeds, and amCharts.</li>
          <li><strong>Media, News, Sports &amp; Utilities:</strong> Open-Meteo, Free Dictionary API, Open Library / Internet Archive, The Met, Cleveland Museum of Art, Victoria and Albert Museum, Hacker News (Y Combinator), Wikimedia / Wikipedia, Reddit, BBC / NPR / NYT RSS feeds (via rss2json), ESPN, PokéAPI, and Open Trivia Database.</li>
        </ul>
      </section>

      <section class="legal-section">
        <h2>4. Hosting &amp; Infrastructure Logs</h2>
        <p>
          This static site is delivered via AWS S3 and CloudFront, which may process standard
          network/edge request logs (such as IP address and requested URL) for security, caching,
          and reliability.
        </p>
      </section>

      <section class="legal-section">
        <h2>5. Your Choices &amp; EU/UK Visitors</h2>
        <p>
          Third-party tracking embeds (Instagram, Google Programmable Search, and TradingView) do
          not load until you click to accept them. You may revoke consent or clear all saved site
          data (including <code>localStorage</code> and any legacy cookies) at any time via
          <a routerLink="/about/site" [queryParams]="{ tab: 'settings' }">About The Site → Settings</a>
          or your browser's site data controls. See also our <a routerLink="/terms">Terms of Use</a>.
        </p>
      </section>
    </article>
  `,
  styles: [
    `
      :host {
        display: block;
        width: 100%;
        min-height: calc(100dvh - var(--header-offset));
        background: #f5f5f5;
        color: #111827;
      }

      .legal-page {
        max-width: 860px;
        margin: 0 auto;
        padding: 2rem 1.25rem 3.5rem;
      }

      .legal-header {
        border-bottom: 4px solid #000000;
        padding-bottom: 1rem;
        margin-bottom: 1.75rem;

        h1 {
          margin: 0 0 0.35rem;
          font-size: 2.2rem;
          font-weight: 900;
          letter-spacing: 0.03em;
        }

        .updated {
          margin: 0;
          font-size: 0.92rem;
          font-weight: 700;
          color: #4b5563;
        }
      }

      .legal-section {
        background: #ffffff;
        border: 3px solid #000000;
        padding: 1.25rem 1.5rem;
        margin-bottom: 1.25rem;

        h2 {
          margin: 0 0 0.65rem;
          font-size: 1.25rem;
          font-weight: 900;
        }

        p,
        li {
          line-height: 1.6;
          font-size: 0.98rem;
        }

        ul {
          margin: 0.5rem 0 0.75rem;
          padding-left: 1.35rem;
        }

        a {
          color: #1d4ed8;
          font-weight: 700;
        }

        code {
          background: #f3f4f6;
          border: 1px solid #d1d5db;
          padding: 0.08rem 0.3rem;
          font-size: 0.88rem;
        }
      }
    `
  ]
})
export class PrivacyPolicyComponent {}
