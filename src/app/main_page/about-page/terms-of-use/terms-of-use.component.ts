import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-terms-of-use',
  standalone: true,
  imports: [RouterLink],
  template: `
    <article class="legal-page">
      <header class="legal-header">
        <h1>TERMS OF USE</h1>
        <p class="updated">Last Updated: December 21, 2026</p>
      </header>

      <section class="legal-section">
        <h2>1. Acceptance of Terms</h2>
        <p>
          By accessing or using <strong>jayboogaert.com</strong> ("this site"), you agree to these
          Terms of Use and our <a routerLink="/privacy">Privacy Policy</a>. If you do not agree,
          please discontinue use of this site.
        </p>
      </section>

      <section class="legal-section">
        <h2>2. Informational &amp; Entertainment Purposes Only</h2>
        <p>
          All content, games, animations, financial charts, weather data, news feeds, sports
          statistics, and utilities on this site are provided strictly for personal, informational,
          and entertainment purposes. Nothing on this site constitutes financial, investment, tax,
          legal, or medical advice. Simulated casino games use virtual credits with no monetary
          value.
        </p>
      </section>

      <section class="legal-section">
        <h2>3. Third-Party Data &amp; External Links</h2>
        <p>
          Many pages display data fetched from independent third-party APIs or link to external
          websites. The site owner does not control, endorse, or guarantee the accuracy,
          completeness, legality, or availability of any third-party content, and such content does
          not reflect the views of the site owner.
        </p>
      </section>

      <section class="legal-section">
        <h2>4. Disclaimer of Warranties &amp; Limitation of Liability</h2>
        <p>
          THIS SITE AND ALL CONTENT ARE PROVIDED "AS IS" AND "AS AVAILABLE" WITHOUT WARRANTIES OF
          ANY KIND, EXPRESS OR IMPLIED. TO THE MAXIMUM EXTENT PERMITTED BY LAW, THE SITE OWNER
          SHALL NOT BE LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, CONSEQUENTIAL, OR SPECIAL
          DAMAGES ARISING FROM YOUR ACCESS TO, USE OF, OR RELIANCE ON THIS SITE OR ANY THIRD-PARTY
          DATA OR LINKS DISPLAYED HEREIN.
        </p>
      </section>

      <section class="legal-section">
        <h2>5. Intellectual Property, MIT License &amp; DMCA Notice</h2>
        <p>
          The original source code for this site is licensed under the
          <strong>MIT License</strong> (Copyright &copy; 2026 Jay van Adrichem Boogaert) and is
          available at
          <a href="https://github.com/jayboo414/jays-site" target="_blank" rel="noopener noreferrer">
            github.com/jayboo414/jays-site
          </a>.
          You may use, copy, modify, and distribute the source code in accordance with the MIT
          License terms (including retaining the copyright and permission notice).
        </p>
        <p>
          Personal essays, original photographs, and all third-party trademarks, logos, museum
          works, and external content remain the property of their respective owners and are not
          granted under the MIT License; third-party materials are displayed for reference or via
          public APIs without implying affiliation or endorsement.
        </p>
        <p>
          If you believe any material on this site infringes your copyright or other intellectual
          property rights, please send a takedown notice (identifying the work, the URL on this
          site, and your contact details) to:
          <a href="mailto:dmca&#64;jayboogaert.com">dmca&#64;jayboogaert.com</a>.
          Valid notices will be reviewed and addressed promptly.
        </p>
      </section>

      <section class="legal-section">
        <h2>6. Governing Law</h2>
        <p>
          These Terms of Use are governed by and construed in accordance with the laws of the
          United States and the state in which the site owner resides, without regard to conflict
          of law principles.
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

        p {
          line-height: 1.6;
          font-size: 0.98rem;
          margin: 0 0 0.75rem;

          &:last-child {
            margin-bottom: 0;
          }
        }

        a {
          color: #1d4ed8;
          font-weight: 700;
        }
      }
    `
  ]
})
export class TermsOfUseComponent {}
