import { Injectable, signal } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

export type SupportedLangCode = 'en' | 'zh' | 'hi' | 'es' | 'ar' | 'fr' | 'bn' | 'pt' | 'id' | 'ur';

export interface LanguageOption {
  code: SupportedLangCode;
  nativeName: string;
  englishName: string;
  locale: string;
  angularLocale: string;
  dir: 'ltr' | 'rtl';
}

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  { code: 'en', nativeName: 'English', englishName: 'English', locale: 'en-US', angularLocale: 'en', dir: 'ltr' },
  { code: 'zh', nativeName: '简体中文', englishName: 'Mandarin Chinese', locale: 'zh-CN', angularLocale: 'zh-Hans', dir: 'ltr' },
  { code: 'hi', nativeName: 'हिन्दी', englishName: 'Hindi', locale: 'hi-IN', angularLocale: 'hi', dir: 'ltr' },
  { code: 'es', nativeName: 'Español', englishName: 'Spanish', locale: 'es-ES', angularLocale: 'es', dir: 'ltr' },
  { code: 'ar', nativeName: 'العربية', englishName: 'Standard Arabic', locale: 'ar-SA', angularLocale: 'ar', dir: 'rtl' },
  { code: 'fr', nativeName: 'Français', englishName: 'French', locale: 'fr-FR', angularLocale: 'fr', dir: 'ltr' },
  { code: 'bn', nativeName: 'বাংলা', englishName: 'Bengali', locale: 'bn-BD', angularLocale: 'bn', dir: 'ltr' },
  { code: 'pt', nativeName: 'Português', englishName: 'Portuguese', locale: 'pt-BR', angularLocale: 'pt', dir: 'ltr' },
  { code: 'id', nativeName: 'Bahasa Indonesia', englishName: 'Indonesian', locale: 'id-ID', angularLocale: 'id', dir: 'ltr' },
  { code: 'ur', nativeName: 'اردو', englishName: 'Urdu', locale: 'ur-PK', angularLocale: 'ur', dir: 'rtl' }
];

const LANG_STORAGE_KEY = 'jays_site_lang';
const SUPPORTED_CODES = new Set<SupportedLangCode>(SUPPORTED_LANGUAGES.map((l) => l.code));

@Injectable({ providedIn: 'root' })
export class LanguageService {
  readonly languages = SUPPORTED_LANGUAGES;
  readonly currentCode = signal<SupportedLangCode>('en');
  readonly currentOption = signal<LanguageOption>(SUPPORTED_LANGUAGES[0]);

  constructor(private translate: TranslateService) {
    this.translate.addLangs(SUPPORTED_LANGUAGES.map((l) => l.code));
    this.translate.setDefaultLang('en');
    const initial = this.resolveInitialLanguage();
    this.applyLanguage(initial, false);
  }

  get currentLocale(): string {
    return this.currentOption().locale;
  }

  get currentAngularLocale(): string {
    return this.currentOption().angularLocale;
  }

  get currentDir(): 'ltr' | 'rtl' {
    return this.currentOption().dir;
  }

  setLanguage(code: SupportedLangCode): void {
    this.applyLanguage(code, true);
  }

  resetToBrowserDefault(): void {
    if (typeof localStorage !== 'undefined') {
      try {
        localStorage.removeItem(LANG_STORAGE_KEY);
      } catch {
        // ignore storage errors
      }
    }
    const detected = this.detectBrowserLanguage();
    this.applyLanguage(detected, false);
  }

  formatDate(date: Date, options?: Intl.DateTimeFormatOptions): string {
    try {
      return new Intl.DateTimeFormat(this.currentLocale, options).format(date);
    } catch {
      return date.toDateString();
    }
  }

  formatNumber(value: number, options?: Intl.NumberFormatOptions): string {
    try {
      return new Intl.NumberFormat(this.currentLocale, options).format(value);
    } catch {
      return String(value);
    }
  }

  detectBrowserLanguage(): SupportedLangCode {
    if (typeof navigator === 'undefined') return 'en';
    const candidates: string[] = [];
    if (Array.isArray(navigator.languages)) {
      candidates.push(...navigator.languages);
    }
    if (navigator.language) {
      candidates.push(navigator.language);
    }
    for (const raw of candidates) {
      const base = raw.toLowerCase().split(/[-_]/)[0] as SupportedLangCode;
      if (SUPPORTED_CODES.has(base)) {
        return base;
      }
    }
    return 'en';
  }

  private resolveInitialLanguage(): SupportedLangCode {
    if (typeof localStorage !== 'undefined') {
      try {
        const stored = localStorage.getItem(LANG_STORAGE_KEY) as SupportedLangCode | null;
        if (stored && SUPPORTED_CODES.has(stored)) {
          return stored;
        }
      } catch {
        // ignore storage errors
      }
    }
    return this.detectBrowserLanguage();
  }

  private applyLanguage(code: SupportedLangCode, persist: boolean): void {
    const option = SUPPORTED_LANGUAGES.find((l) => l.code === code) ?? SUPPORTED_LANGUAGES[0];
    this.currentCode.set(option.code);
    this.currentOption.set(option);
    this.translate.use(option.code);

    if (typeof document !== 'undefined') {
      document.documentElement.lang = option.locale;
      document.documentElement.dir = option.dir;
    }

    if (persist && typeof localStorage !== 'undefined') {
      try {
        localStorage.setItem(LANG_STORAGE_KEY, option.code);
      } catch {
        // ignore storage errors
      }
    }
  }
}
