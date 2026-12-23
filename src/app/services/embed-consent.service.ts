import { Injectable } from '@angular/core';

export type EmbedProvider = 'instagram' | 'google_cse' | 'tradingview';

const CONSENT_COOKIE_PREFIX = 'jays_embed_consent_';

@Injectable({ providedIn: 'root' })
export class EmbedConsentService {
  hasConsent(provider: EmbedProvider): boolean {
    const key = `${CONSENT_COOKIE_PREFIX}${provider}`;
    if (typeof localStorage !== 'undefined') {
      try {
        const stored = localStorage.getItem(key);
        if (stored !== null) return stored === '1';
      } catch {
        // fallback to cookie
      }
    }
    if (typeof document === 'undefined') return false;
    try {
      const found = document.cookie.split(';').some((c) => c.trim() === `${key}=1`);
      if (found) {
        this.grantConsent(provider);
      }
      return found;
    } catch {
      return false;
    }
  }

  grantConsent(provider: EmbedProvider): void {
    const key = `${CONSENT_COOKIE_PREFIX}${provider}`;
    if (typeof localStorage !== 'undefined') {
      try {
        localStorage.setItem(key, '1');
        return;
      } catch {
        // fallback to cookie
      }
    }
    if (typeof document === 'undefined') return;
    try {
      document.cookie = `${key}=1; path=/; max-age=315360000; SameSite=Lax`;
    } catch {
      // ignore cookie errors
    }
  }
}
