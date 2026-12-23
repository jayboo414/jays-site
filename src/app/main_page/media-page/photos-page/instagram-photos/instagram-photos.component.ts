import {
  AfterViewInit,
  Component,
  ElementRef,
  HostListener,
  Inject,
  PLATFORM_ID,
  QueryList,
  ViewChild,
  ViewChildren
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { EmbedConsentService } from '../../../../services/embed-consent.service';

declare global {
  interface Window {
    instgrm?: {
      Embeds?: {
        process: (target?: HTMLElement) => void;
      };
    };
  }
}

export interface InstagramPost {
  index: number;
  permalink: string;
  shortcode: string;
  thumbUrl: string;
  embedHtml: SafeHtml;
}

const INSTAGRAM_PERMALINKS: string[] = [
  'https://www.instagram.com/p/DhB5TS_lbLZ/?utm_source=ig_embed&utm_campaign=loading',
  'https://www.instagram.com/p/Dg-CEqNlf2_/?utm_source=ig_embed&utm_campaign=loading',
  'https://www.instagram.com/p/Dg7dUukFXYW/?utm_source=ig_embed&utm_campaign=loading',
  'https://www.instagram.com/p/Dg44jANlTE0/?utm_source=ig_embed&utm_campaign=loading',
  'https://www.instagram.com/p/Dg2TrZUlfki/?utm_source=ig_embed&utm_campaign=loading',
  'https://www.instagram.com/p/Dgzu32JFSTH/?utm_source=ig_embed&utm_campaign=loading',
  'https://www.instagram.com/p/DgxKEGvFTkp/?utm_source=ig_embed&utm_campaign=loading',
  'https://www.instagram.com/p/DgulYEplUAG/?utm_source=ig_embed&utm_campaign=loading',
  'https://www.instagram.com/p/DgsAjKYlQ2J/?utm_source=ig_embed&utm_campaign=loading',
  'https://www.instagram.com/p/DgpbuxjFaz7/?utm_source=ig_embed&utm_campaign=loading',
  'https://www.instagram.com/p/Dgm29eIlT9a/?utm_source=ig_embed&utm_campaign=loading',
  'https://www.instagram.com/p/DgkSMZMlZhs/?utm_source=ig_embed&utm_campaign=loading',
  'https://www.instagram.com/p/DghtT1VlW9C/?utm_source=ig_embed&utm_campaign=loading',
  'https://www.instagram.com/p/DgfIgMQlcge/?utm_source=ig_embed&utm_campaign=loading',
  'https://www.instagram.com/p/DgcjumZldED/?utm_source=ig_embed&utm_campaign=loading',
  'https://www.instagram.com/p/DgZ-7oXlb6C/?utm_source=ig_embed&utm_campaign=loading',
  'https://www.instagram.com/p/DgYsmWQFeZ4/?utm_source=ig_embed&utm_campaign=loading',
  'https://www.instagram.com/p/DgU1YekFT6n/?utm_source=ig_embed&utm_campaign=loading',
  'https://www.instagram.com/p/DgSQom_FQQz/?utm_source=ig_embed&utm_campaign=loading',
  'https://www.instagram.com/p/DgPrwYMFUbB/?utm_source=ig_embed&utm_campaign=loading',
  'https://www.instagram.com/p/DgNG_BDlbce/?utm_source=ig_embed&utm_campaign=loading',
  'https://www.instagram.com/p/DgKiM3ZlRfL/?utm_source=ig_embed&utm_campaign=loading',
  'https://www.instagram.com/p/DgJXxx5jK-m/?utm_source=ig_embed&utm_campaign=loading',
  'https://www.instagram.com/p/DgFYmF2lYRi/?utm_source=ig_embed&utm_campaign=loading',
  'https://www.instagram.com/p/DgCzwU1lWew/?utm_source=ig_embed&utm_campaign=loading',
  'https://www.instagram.com/p/DgAO-BClV1k/?utm_source=ig_embed&utm_campaign=loading',
  'https://www.instagram.com/p/Df9qKdRFXsR/?utm_source=ig_embed&utm_campaign=loading',
  'https://www.instagram.com/p/Df7FaAjlYOA/?utm_source=ig_embed&utm_campaign=loading',
  'https://www.instagram.com/p/Df4gmQrFQaJ/?utm_source=ig_embed&utm_campaign=loading',
  'https://www.instagram.com/p/Df174UcFeHX/?utm_source=ig_embed&utm_campaign=loading',
  'https://www.instagram.com/p/DfzXDy8lcB5/?utm_source=ig_embed&utm_campaign=loading',
  'https://www.instagram.com/p/DfwyNEVlYLv/?utm_source=ig_embed&utm_campaign=loading',
  'https://www.instagram.com/p/Dfv2BfLlZGY/?utm_source=ig_embed&utm_campaign=loading',
  'https://www.instagram.com/p/DftOB07Ffte/?utm_source=ig_embed&utm_campaign=loading',
  'https://www.instagram.com/p/DffRMR5Fbux/?utm_source=ig_embed&utm_campaign=loading',
  'https://www.instagram.com/p/DfMJl2blflL/?utm_source=ig_embed&utm_campaign=loading',
  'https://www.instagram.com/p/DfMCPbEFWMP/?utm_source=ig_embed&utm_campaign=loading',
  'https://www.instagram.com/p/DfKko51FRfp/?utm_source=ig_embed&utm_campaign=loading',
  'https://www.instagram.com/p/DfCRoMaFSIi/?utm_source=ig_embed&utm_campaign=loading',
  'https://www.instagram.com/p/De_syt7lb69/?utm_source=ig_embed&utm_campaign=loading',
  'https://www.instagram.com/p/De940QElX5-/?utm_source=ig_embed&utm_campaign=loading',
  'https://www.instagram.com/p/Deqgn0IFckP/?utm_source=ig_embed&utm_campaign=loading',
  'https://www.instagram.com/p/DeVW9z1jDA0/?utm_source=ig_embed&utm_campaign=loading',
  'https://www.instagram.com/p/DeIpH4uDMRG/?utm_source=ig_embed&utm_campaign=loading',
  'https://www.instagram.com/p/DbjjquSlTWQ/?utm_source=ig_embed&utm_campaign=loading',
  'https://www.instagram.com/p/Dag2Xc5DAY6/?utm_source=ig_embed&utm_campaign=loading',
  'https://www.instagram.com/p/DZ1INOoDFfD/?utm_source=ig_embed&utm_campaign=loading',
  'https://www.instagram.com/p/DZoIstcDAAh/?utm_source=ig_embed&utm_campaign=loading',
  'https://www.instagram.com/p/DZWGtWfDACR/?utm_source=ig_embed&utm_campaign=loading',
  'https://www.instagram.com/p/DZGqI6wDIhw/?utm_source=ig_embed&utm_campaign=loading',
  'https://www.instagram.com/p/DZD8EXflX3k/?utm_source=ig_embed&utm_campaign=loading',
  'https://www.instagram.com/p/DZBHgMzFQ5G/?utm_source=ig_embed&utm_campaign=loading',
  'https://www.instagram.com/p/DYyLBFYDGSB/?utm_source=ig_embed&utm_campaign=loading',
  'https://www.instagram.com/p/DYyHcwrjDbD/?utm_source=ig_embed&utm_campaign=loading',
  'https://www.instagram.com/p/DYyCW13jJJ7/?utm_source=ig_embed&utm_campaign=loading',
  'https://www.instagram.com/p/DYdn4ZjjG_H/?utm_source=ig_embed&utm_campaign=loading',
  'https://www.instagram.com/p/DYQpt8JDOpX/?utm_source=ig_embed&utm_campaign=loading',
  'https://www.instagram.com/p/DYOS-0VDFE5/?utm_source=ig_embed&utm_campaign=loading',
  'https://www.instagram.com/p/DYLlN0BDJ9N/?utm_source=ig_embed&utm_campaign=loading',
  'https://www.instagram.com/p/DYLg89uDDwc/?utm_source=ig_embed&utm_campaign=loading',
  'https://www.instagram.com/p/DYLeQYajI8c/?utm_source=ig_embed&utm_campaign=loading',
  'https://www.instagram.com/p/DYLbnHcDCZo/?utm_source=ig_embed&utm_campaign=loading',
  'https://www.instagram.com/p/DYLZs-_DLNE/?utm_source=ig_embed&utm_campaign=loading',
  'https://www.instagram.com/p/DYLV3cljDFu/?utm_source=ig_embed&utm_campaign=loading',
  'https://www.instagram.com/p/DYLToLmDEKZ/?utm_source=ig_embed&utm_campaign=loading',
  'https://www.instagram.com/p/DYLRC5qDPdF/?utm_source=ig_embed&utm_campaign=loading',
  'https://www.instagram.com/p/DYLPRJqFURu/?utm_source=ig_embed&utm_campaign=loading',
  'https://www.instagram.com/p/DYLM0FyFQ_3/?utm_source=ig_embed&utm_campaign=loading',
  'https://www.instagram.com/p/DYLJ4fDlaeh/?utm_source=ig_embed&utm_campaign=loading',
  'https://www.instagram.com/p/DXxsiOcDPky/?utm_source=ig_embed&utm_campaign=loading',
  'https://www.instagram.com/p/DXnLVJylbTI/?utm_source=ig_embed&utm_campaign=loading',
  'https://www.instagram.com/p/DXnDFnSFdW1/?utm_source=ig_embed&utm_campaign=loading',
  'https://www.instagram.com/p/DXm8YKClVvb/?utm_source=ig_embed&utm_campaign=loading',
  'https://www.instagram.com/p/DXahj_4jOwy/?utm_source=ig_embed&utm_campaign=loading',
  'https://www.instagram.com/p/DXIgVubjCTi/?utm_source=ig_embed&utm_campaign=loading',
  'https://www.instagram.com/p/DW0BI7GDCbM/?utm_source=ig_embed&utm_campaign=loading',
  'https://www.instagram.com/p/DWh-TPBjPtH/?utm_source=ig_embed&utm_campaign=loading',
  'https://www.instagram.com/p/DWh7NIujP4q/?utm_source=ig_embed&utm_campaign=loading',
  'https://www.instagram.com/p/DWNeIdCDFLl/?utm_source=ig_embed&utm_campaign=loading',
  'https://www.instagram.com/p/DV-D35xDLzM/?utm_source=ig_embed&utm_campaign=loading',
  'https://www.instagram.com/p/DVpYdTXDPrM/?utm_source=ig_embed&utm_campaign=loading',
  'https://www.instagram.com/p/DVcO1iuDHJI/?utm_source=ig_embed&utm_campaign=loading',
  'https://www.instagram.com/p/DVWN1BxFTTK/?utm_source=ig_embed&utm_campaign=loading',
  'https://www.instagram.com/p/DVFggRIDLdF/?utm_source=ig_embed&utm_campaign=loading',
  'https://www.instagram.com/p/DUgpY9ClXa_/?utm_source=ig_embed&utm_campaign=loading',
  'https://www.instagram.com/p/DRvbZ7SjLUW/?utm_source=ig_embed&utm_campaign=loading',
  'https://www.instagram.com/p/DPewvATEro1/?utm_source=ig_embed&utm_campaign=loading',
  'https://www.instagram.com/p/DM1grZ4s1qJ/?utm_source=ig_embed&utm_campaign=loading',
  'https://www.instagram.com/p/DJrczpTOd4J/?utm_source=ig_embed&utm_campaign=loading',
  'https://www.instagram.com/p/DE2ofBIul9L/?utm_source=ig_embed&utm_campaign=loading',
  'https://www.instagram.com/p/DBsHcs_uyRB/?utm_source=ig_embed&utm_campaign=loading',
  'https://www.instagram.com/p/C-3PvM8SpyL/?utm_source=ig_embed&utm_campaign=loading',
  'https://www.instagram.com/p/C8KxIXcOo-3/?utm_source=ig_embed&utm_campaign=loading',
  'https://www.instagram.com/p/C77N-FnuQI6/?utm_source=ig_embed&utm_campaign=loading',
  'https://www.instagram.com/p/C7uzExfOvpz/?utm_source=ig_embed&utm_campaign=loading',
  'https://www.instagram.com/p/C7mZi5kOx2D/?utm_source=ig_embed&utm_campaign=loading',
  'https://www.instagram.com/p/C7e45a_OimP/?utm_source=ig_embed&utm_campaign=loading'
];

function extractShortcode(permalink: string): string {
  const match = permalink.match(/\/p\/([^/?]+)/);
  return match ? match[1] : '';
}

function buildEmbedHtml(permalink: string): string {
  return `<blockquote class="instagram-media" data-instgrm-captioned data-instgrm-permalink="${permalink}" data-instgrm-version="14" style="background:#FFF; border:0; border-radius:3px; box-shadow:0 0 1px 0 rgba(0,0,0,0.5),0 1px 10px 0 rgba(0,0,0,0.15); margin:0 auto; max-width:900px; min-width:300px; padding:0; width:100%;"><div style="padding:16px;"><a href="${permalink}" style="background:#FFFFFF; line-height:0; padding:0 0; text-align:center; text-decoration:none; width:100%;" target="_blank">View this post on Instagram</a></div></blockquote>`;
}

@Component({
  selector: 'app-instagram-photos',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './instagram-photos.component.html',
  styleUrl: './instagram-photos.component.scss'
})
export class InstagramPhotosComponent implements AfterViewInit {
  @ViewChild('stageEl') stageEl?: ElementRef<HTMLElement>;
  @ViewChildren('thumbBtn') thumbBtns?: QueryList<ElementRef<HTMLButtonElement>>;

  readonly posts: InstagramPost[];
  currentIndex = 0;
  viewMode: 'fullscreen' | 'feed' = 'fullscreen';
  embedAllowed = false;

  private touchStartX = 0;
  private readonly isBrowser: boolean;

  constructor(
    sanitizer: DomSanitizer,
    private consent: EmbedConsentService,
    @Inject(PLATFORM_ID) platformId: Object
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
    this.embedAllowed = this.isBrowser && this.consent.hasConsent('instagram');
    this.posts = INSTAGRAM_PERMALINKS.map((permalink, index) => {
      const shortcode = extractShortcode(permalink);
      return {
        index,
        permalink,
        shortcode,
        thumbUrl: `images/instagram/${shortcode}.webp`,
        embedHtml: sanitizer.bypassSecurityTrustHtml(buildEmbedHtml(permalink))
      };
    });
  }

  get currentPost(): InstagramPost {
    return this.posts[this.currentIndex];
  }

  ngAfterViewInit(): void {
    if (!this.isBrowser || !this.embedAllowed) return;
    this.processActiveEmbed();
  }

  allowEmbeds(): void {
    this.consent.grantConsent('instagram');
    this.embedAllowed = true;
    this.scheduleEmbedProcess();
  }

  @HostListener('window:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent): void {
    if (this.viewMode !== 'fullscreen' || this.posts.length <= 1) return;
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      this.next();
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      this.prev();
    }
  }

  onTouchStart(event: TouchEvent): void {
    this.touchStartX = event.changedTouches[0]?.clientX ?? 0;
  }

  onTouchEnd(event: TouchEvent): void {
    if (this.viewMode !== 'fullscreen' || this.posts.length <= 1) return;
    const endX = event.changedTouches[0]?.clientX ?? 0;
    const dx = endX - this.touchStartX;
    if (dx < -40) {
      this.next();
    } else if (dx > 40) {
      this.prev();
    }
  }

  toggleViewMode(): void {
    this.viewMode = this.viewMode === 'fullscreen' ? 'feed' : 'fullscreen';
    if (this.viewMode === 'fullscreen') {
      this.scheduleEmbedProcess();
    }
  }

  selectPost(index: number): void {
    if (index < 0 || index >= this.posts.length) return;
    this.currentIndex = index;
    this.viewMode = 'fullscreen';
    this.scheduleEmbedProcess();
  }

  prev(): void {
    if (this.posts.length === 0) return;
    this.selectPost((this.currentIndex - 1 + this.posts.length) % this.posts.length);
  }

  next(): void {
    if (this.posts.length === 0) return;
    this.selectPost((this.currentIndex + 1) % this.posts.length);
  }

  private scheduleEmbedProcess(): void {
    if (!this.isBrowser) return;
    setTimeout(() => {
      this.processActiveEmbed();
      this.scrollActiveThumbIntoView();
      if (this.stageEl?.nativeElement) {
        this.stageEl.nativeElement.scrollTop = 0;
      }
    });
  }

  private scrollActiveThumbIntoView(): void {
    const btn = this.thumbBtns?.get(this.currentIndex)?.nativeElement;
    btn?.scrollIntoView({
      behavior: 'smooth',
      inline: 'center',
      block: 'nearest'
    });
  }

  private processActiveEmbed(): void {
    if (!this.embedAllowed) return;
    const target = this.stageEl?.nativeElement;
    if (!target) return;

    if (window.instgrm?.Embeds?.process) {
      window.instgrm.Embeds.process(target);
      return;
    }

    const scriptId = 'instagram-embed-script';
    const existing = document.getElementById(scriptId) as HTMLScriptElement | null;
    if (existing) {
      existing.addEventListener(
        'load',
        () => window.instgrm?.Embeds?.process(this.stageEl?.nativeElement),
        { once: true }
      );
      return;
    }

    const script = document.createElement('script');
    script.id = scriptId;
    script.async = true;
    script.src = 'https://www.instagram.com/embed.js';
    script.onload = () => window.instgrm?.Embeds?.process(this.stageEl?.nativeElement);
    document.body.appendChild(script);
  }
}
