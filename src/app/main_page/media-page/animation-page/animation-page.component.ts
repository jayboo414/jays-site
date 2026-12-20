import { AfterViewInit, Component, ElementRef, Inject, OnDestroy, OnInit, PLATFORM_ID, ViewChild } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { NavBarComponent } from '../../../misc/nav-bar/nav-bar.component';
import { UserDataService } from '../../../services/user-data.service';

interface NavItem {
  title: string;
  link: string;
  bgImage?: string;
}

@Component({
  selector: 'app-animation-page',
  standalone: true,
  imports: [CommonModule, NavBarComponent],
  templateUrl: './animation-page.component.html',
  styleUrl: './animation-page.component.scss'
})
export class AnimationPageComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('scrollSentinel') scrollSentinel!: ElementRef<HTMLElement>;
  private observer?: IntersectionObserver;
  private lastScrollY = 0;
  private readonly isBrowser: boolean;

  private availableImages: string[] = [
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
    { title: 'SNOWY CABIN', link: '/animation/snowy-cabin' },
    { title: 'SAVANNA', link: '/animation/savanna' },
    { title: 'VILLAGE', link: '/animation/village' },
    { title: 'AQUARIUM', link: '/animation/aquarium' },
    { title: 'CIRCUS', link: '/animation/circus' },
    { title: 'CARNIVAL', link: '/animation/carnival' },
    { title: 'FARM', link: '/animation/farm' },
    { title: 'FALL', link: '/animation/fall' },
    { title: 'FIRE', link: '/animation/fire' },
    { title: 'FLOWER', link: '/animation/flower' },
    { title: 'KITTEN', link: '/animation/kitten' },
    { title: 'RAIN', link: '/animation/rain' },
    { title: 'GALAXY', link: '/animation/galaxy' },
    { title: 'HIGHWAY', link: '/animation/highway' },
    { title: 'NEON', link: '/animation/neon' },
    { title: 'CONWAY', link: '/animation/conway' },
    { title: 'CYBER', link: '/animation/cyber' },
    { title: 'EYEBALL', link: '/animation/eyeball' },
    { title: 'LOADING', link: '/animation/loading' },
    { title: 'MARBLE RUN', link: '/animation/marble-run' },
    { title: 'MESH', link: '/animation/mesh' }
  ];

  navItems: NavItem[] = [];

  constructor(
    private userData: UserDataService,
    @Inject(PLATFORM_ID) platformId: object
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  ngOnInit(): void {
    const shuffled = [...this.availableImages].sort(() => Math.random() - 0.5);
    this.baseNavItems = [...this.baseNavItems]
      .sort((a, b) => a.title.localeCompare(b.title))
      .map((item, index) => ({
        ...item,
        bgImage: shuffled[index % shuffled.length]
      }));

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
      if (rect.top >= 0 && rect.top <= 120) {
        target.scrollTo({ top: 0, behavior: 'instant' });
        this.lastScrollY = 0;
        break;
      }
    }
  };
}
