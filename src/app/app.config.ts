import { ApplicationConfig } from '@angular/core';
import { registerLocaleData } from '@angular/common';
import { HttpClient, provideHttpClient, withFetch } from '@angular/common/http';
import { provideClientHydration } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { TranslateLoader, provideTranslateService } from '@ngx-translate/core';
import { TranslateHttpLoader } from '@ngx-translate/http-loader';

import localeZhHans from '@angular/common/locales/zh-Hans';
import localeHi from '@angular/common/locales/hi';
import localeEs from '@angular/common/locales/es';
import localeAr from '@angular/common/locales/ar';
import localeFr from '@angular/common/locales/fr';
import localeBn from '@angular/common/locales/bn';
import localePt from '@angular/common/locales/pt';
import localeId from '@angular/common/locales/id';
import localeUr from '@angular/common/locales/ur';

import { routes } from './app.routes';

registerLocaleData(localeZhHans, 'zh-Hans');
registerLocaleData(localeHi, 'hi');
registerLocaleData(localeEs, 'es');
registerLocaleData(localeAr, 'ar');
registerLocaleData(localeFr, 'fr');
registerLocaleData(localeBn, 'bn');
registerLocaleData(localePt, 'pt');
registerLocaleData(localeId, 'id');
registerLocaleData(localeUr, 'ur');

export function httpLoaderFactory(http: HttpClient): TranslateHttpLoader {
  return new TranslateHttpLoader(http, './i18n/', '.json');
}

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    provideClientHydration(),
    provideHttpClient(withFetch()),
    provideTranslateService({
      defaultLanguage: 'en',
      loader: {
        provide: TranslateLoader,
        useFactory: httpLoaderFactory,
        deps: [HttpClient]
      }
    })
  ]
};
