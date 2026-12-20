import { AfterViewInit, Component, ElementRef, Inject, Input, OnChanges, OnDestroy, PLATFORM_ID, ViewChild } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { NavBarComponent } from '../nav-bar/nav-bar.component';
import { UserDataService } from '../../services/user-data.service';

export interface InfiniteNavItem {
  title: string;
  link: string;
  bgImage?: string;
  fontSize?: string;
}

@Component({
  selector: 'app-infinite-nav-list',
  standalone: true,
  imports: [NavBarComponent],
  template: `
    <div class="navigation-container">
      @for (item of displayItems; track $index) {
        <app-nav-bar [title]="item.title" [link]="item.link" [bgImage]="item.bgImage!" [fontSize]="item.fontSize" />
      }
      <div #scrollSentinel class="scroll-sentinel"></div>
    </div>
  `
})
export class InfiniteNavListComponent implements OnChanges, AfterViewInit, OnDestroy {
  @Input() items: InfiniteNavItem[] = [];
  @ViewChild('scrollSentinel') scrollSentinel!: ElementRef<HTMLElement>;

  displayItems: InfiniteNavItem[] = [];
  private baseItems: InfiniteNavItem[] = [];
  private observer?: IntersectionObserver;
  private lastScrollY = 0;
  private readonly isBrowser: boolean;

  constructor(
    private userData: UserDataService,
    @Inject(PLATFORM_ID) platformId: object
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  ngOnChanges(): void {
    this.baseItems = [...this.items].sort((a, b) => a.title.localeCompare(b.title));
    if (this.userData.isInfiniteScrollDisabled()) {
      this.displayItems = [...this.baseItems];
      return;
    }
    this.displayItems = [];
    if (this.baseItems.length > 0) {
      while (this.displayItems.length < 8) {
        this.displayItems.push(...this.baseItems);
      }
    }
  }

  ngAfterViewInit(): void {
    if (!this.isBrowser || this.userData.isInfiniteScrollDisabled()) {
      return;
    }
    this.observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && this.baseItems.length > 0) {
          this.displayItems.push(...this.baseItems);
        }
      },
      { rootMargin: '200px' }
    );
    this.observer.observe(this.scrollSentinel.nativeElement);
    document.addEventListener('scroll', this.onScroll, true);
  }

  ngOnDestroy(): void {
    if (!this.isBrowser) {
      return;
    }
    this.observer?.disconnect();
    document.removeEventListener('scroll', this.onScroll, true);
  }

  private onScroll = (event: Event): void => {
    const target = event.target === document ? document.documentElement : (event.target as HTMLElement);
    const currentScrollY = target.scrollTop;
    const scrollingUp = currentScrollY < this.lastScrollY;
    this.lastScrollY = currentScrollY;

    if (!scrollingUp || currentScrollY === 0 || this.baseItems.length === 0) {
      return;
    }

    const navElements = document.querySelectorAll('app-nav-bar');
    const cycleLength = this.baseItems.length;

    for (let i = cycleLength; i < navElements.length; i += cycleLength) {
      const rect = navElements[i].getBoundingClientRect();
      if (rect.top >= 0 && rect.top <= 120) {
        target.scrollTo({ top: 0, behavior: 'instant' });
        this.lastScrollY = 0;
        break;
      }
    }
  };
}
