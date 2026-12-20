import { AfterViewInit, Component, ElementRef, Inject, OnDestroy, OnInit, PLATFORM_ID, ViewChild } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { NavBarComponent } from '../../misc/nav-bar/nav-bar.component';
import { UserDataService } from '../../services/user-data.service';

interface NavItem {
  title: string;
  link: string;
  bgImage?: string;
}

@Component({
  selector: 'app-home-page',
  standalone: true,
  imports: [NavBarComponent],
  templateUrl: './home-page.component.html',
  styleUrl: './home-page.component.scss'
})
export class HomePageComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('scrollSentinel') scrollSentinel!: ElementRef<HTMLElement>;
  private observer?: IntersectionObserver;
  private lastScrollY = 0;
  private readonly isBrowser: boolean;
  availableImages: string[] = [
    'images/flower_backgrounds/IMG_7433.webp',
    'images/flower_backgrounds/P1011785.webp',
    'images/flower_backgrounds/P1011843.webp',
    'images/flower_backgrounds/P1011855.webp',
    'images/flower_backgrounds/P1011909.webp',
    'images/flower_backgrounds/P1011929.webp',
    'images/flower_backgrounds/P1012178.webp',
    'images/flower_backgrounds/P1012216.webp',
    'images/flower_backgrounds/P1012312.webp',
    'images/flower_backgrounds/P1014435.webp',
    'images/flower_backgrounds/P1015074.webp',
    'images/flower_backgrounds/P1015075.webp',
    'images/flower_backgrounds/P1015079.webp',
    'images/flower_backgrounds/P1015111.webp',
    'images/flower_backgrounds/P1015112.webp'
  ];
  
  private baseNavItems: NavItem[] = [
    { title: 'About', link: '/about' },
    { title: 'FINANCE', link: '/finance' },
    { title: 'MEDIA', link: '/media' },
    { title: 'MISC', link: '/misc' },
    { title: 'SHOP', link: '/shop' }
  ];

  navItems: NavItem[] = [];

  constructor(
    private userData: UserDataService,
    @Inject(PLATFORM_ID) platformId: object
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  ngOnInit(): void {
    // Fisher-Yates shuffle algorithm to randomize images without duplicates
    const shuffled = [...this.availableImages].sort(() => Math.random() - 0.5);

    this.baseNavItems = [...this.baseNavItems]
      .sort((a, b) => a.title.localeCompare(b.title))
      .map((item, index) => ({
        ...item,
        bgImage: shuffled[index % shuffled.length] // Assigns a unique random photo
      }));

    // Start with two sets so the page is immediately scrollable unless infinite scroll is disabled
    this.navItems = this.userData.isInfiniteScrollDisabled()
      ? [...this.baseNavItems]
      : [...this.baseNavItems, ...this.baseNavItems];
  }

  ngAfterViewInit(): void {
    if (!this.isBrowser || this.userData.isInfiniteScrollDisabled()) {
      return;
    }
    this.observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          this.navItems.push(...this.baseNavItems);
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

    if (!scrollingUp || currentScrollY === 0) {
      return;
    }

    const navElements = document.querySelectorAll('app-nav-bar');
    const cycleLength = this.baseNavItems.length;

    for (let i = cycleLength; i < navElements.length; i += cycleLength) {
      const rect = navElements[i].getBoundingClientRect();
      // If a duplicate "About" reaches the top area while scrolling up, snap to the real top
      if (rect.top >= 0 && rect.top <= 120) {
        target.scrollTo({ top: 0, behavior: 'instant' });
        this.lastScrollY = 0;
        break;
      }
    }
  };
}