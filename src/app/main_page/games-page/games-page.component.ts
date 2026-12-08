import { AfterViewInit, Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { NavBarComponent } from '../../misc/nav-bar/nav-bar.component';

interface NavItem {
  title: string;
  link: string;
  bgImage?: string;
}

@Component({
  selector: 'app-games-page',
  standalone: true,
  imports: [NavBarComponent],
  templateUrl: './games-page.component.html',
  styleUrl: './games-page.component.scss'
})
export class GamesPageComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('scrollSentinel') scrollSentinel!: ElementRef<HTMLElement>;
  private observer?: IntersectionObserver;
  private lastScrollY = 0;

  availableImages: string[] = [
    'images/flower_backgrounds/IMG_7433.JPG',
    'images/flower_backgrounds/P1011785.JPG',
    'images/flower_backgrounds/P1011843.JPG',
    'images/flower_backgrounds/P1011855.JPG',
    'images/flower_backgrounds/P1011909.JPG',
    'images/flower_backgrounds/P1011929.JPG',
    'images/flower_backgrounds/P1012178.JPG',
    'images/flower_backgrounds/P1012216.JPG',
    'images/flower_backgrounds/P1012312.JPG',
    'images/flower_backgrounds/P1014435.JPG',
    'images/flower_backgrounds/P1015074.JPG',
    'images/flower_backgrounds/P1015075.JPG',
    'images/flower_backgrounds/P1015079.JPG',
    'images/flower_backgrounds/P1015111.JPG',
    'images/flower_backgrounds/P1015112.JPG'
  ];

  private baseNavItems: NavItem[] = [
    { title: 'TIC-TAC-TOE', link: '/games/tic-tac-toe' },
    { title: 'WORD GUESSER', link: '/games/word-guesser' },
    { title: 'PENGUIN FLY', link: '/games/penguin-fly' },
    { title: 'COIN FLIP', link: '/games/coin-flip' },
    { title: '2048', link: '/games/2048' },
    { title: 'REACTION', link: '/games/reaction' },
    { title: 'PAC-MAN', link: '/games/pac-man' },
    { title: 'TETRIS', link: '/games/tetris' },
    { title: 'SNAKE', link: '/games/snake' }
  ];

  navItems: NavItem[] = [];

  ngOnInit(): void {
    const shuffled = [...this.availableImages].sort(() => Math.random() - 0.5);
    this.baseNavItems = [...this.baseNavItems]
      .sort((a, b) => a.title.localeCompare(b.title))
      .map((item, index) => ({
        ...item,
        bgImage: shuffled[index % shuffled.length]
      }));

    this.navItems = [...this.baseNavItems, ...this.baseNavItems];
  }

  ngAfterViewInit(): void {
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
