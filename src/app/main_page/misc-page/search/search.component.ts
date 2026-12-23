import { isPlatformBrowser } from '@angular/common';
import {
  AfterViewInit,
  Component,
  ElementRef,
  Inject,
  PLATFORM_ID,
  ViewChild
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { EmbedConsentService } from '../../../services/embed-consent.service';

declare global {
  interface Window {
    google?: {
      search?: {
        cse?: {
          element?: {
            go?: (container?: HTMLElement | string) => void;
          };
        };
      };
    };
  }
}

/**
 * Paste your Google Programmable Search Engine ID (`cx`) from:
 * https://programmablesearchengine.google.com/
 */
const DEFAULT_CSE_ENGINE_ID = '222865858d9ad47ae';

@Component({
  selector: 'app-misc-search',
  standalone: true,
  imports: [RouterLink, TranslatePipe],
  templateUrl: './search.component.html',
  styleUrl: './search.component.scss'
})
export class MiscSearchComponent implements AfterViewInit {
  @ViewChild('cseHost') cseHost?: ElementRef<HTMLDivElement>;

  engineId = DEFAULT_CSE_ENGINE_ID;
  draftEngineId = DEFAULT_CSE_ENGINE_ID;
  loaded = false;
  embedAllowed = false;
  private readonly isBrowser: boolean;

  constructor(
    private consent: EmbedConsentService,
    @Inject(PLATFORM_ID) platformId: object
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
    this.embedAllowed = this.isBrowser && this.consent.hasConsent('google_cse');
  }

  ngAfterViewInit(): void {
    if (!this.isBrowser || !this.embedAllowed) return;
    if (this.engineId) {
      this.mountSearchEngine(this.engineId);
    }
  }

  allowEmbed(): void {
    this.consent.grantConsent('google_cse');
    this.embedAllowed = true;
    if (this.engineId && this.isBrowser) {
      this.mountSearchEngine(this.engineId);
    }
  }

  onEngineIdInput(event: Event): void {
    this.draftEngineId = (event.target as HTMLInputElement | null)?.value ?? '';
  }

  applyEngineId(): void {
    const trimmed = this.draftEngineId.trim();
    if (!trimmed || !this.isBrowser) return;
    this.engineId = trimmed;
    this.mountSearchEngine(trimmed);
  }

  private mountSearchEngine(cx: string): void {
    const host = this.cseHost?.nativeElement;
    if (!host) return;

    // Reset container so route revisits / ID updates cleanly re-initialize the widget
    host.innerHTML = '';
    const boxDiv = document.createElement('div');
    boxDiv.className = 'gcse-searchbox';
    const resultsDiv = document.createElement('div');
    resultsDiv.className = 'gcse-searchresults';
    host.appendChild(boxDiv);
    host.appendChild(resultsDiv);

    const scriptId = 'google-cse-script';
    const existing = document.getElementById(scriptId) as HTMLScriptElement | null;
    const expectedSrc = `https://cse.google.com/cse.js?cx=${encodeURIComponent(cx)}`;

    if (existing && existing.src === expectedSrc && window.google?.search?.cse?.element?.go) {
      window.google.search.cse.element.go(host);
      this.loaded = true;
      return;
    }

    if (existing) {
      existing.remove();
    }

    const script = document.createElement('script');
    script.id = scriptId;
    script.async = true;
    script.src = expectedSrc;
    script.onload = () => {
      window.google?.search?.cse?.element?.go?.(host);
      this.loaded = true;
    };
    document.head.appendChild(script);
  }
}
