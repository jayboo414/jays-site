import { AfterViewInit, Component, ElementRef, Inject, OnDestroy, OnInit, PLATFORM_ID, ViewChild } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { NavBarComponent } from '../../../misc/nav-bar/nav-bar.component';
import { UserDataService } from '../../../services/user-data.service';

interface NavItem {
  title: string;
  link: string;
  bgImage?: string;
  fontSize?: string;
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

  private readonly categoryItems: Record<string, NavItem[]> = {
    arcade: [
      { title: 'ADVENTURE', link: '/games/adventure' },
      { title: 'AIM TRAINER', link: '/games/aim-trainer' },
      { title: 'INFECTION', link: '/games/infection' },
      { title: 'SUSHI MAZE', link: '/games/sushi-maze' },
      { title: 'MATCH', link: '/games/match' },
      { title: 'PAINT', link: '/games/paint' },
      { title: 'PARKOUR', link: '/games/parkour' },
      { title: 'PLATFORMER', link: '/games/platformer' },
      { title: 'PIZZA SHOP', link: '/games/pizza-shop' },
      { title: 'FLAMETHROWER', link: '/games/flamethrower' },
      { title: 'PENGUIN FLY', link: '/games/penguin-fly' },
      { title: 'PENGUIN SLIDE', link: '/games/penguin-slide' },
      { title: 'POKEDEX', link: '/games/pokedex' },
      { title: 'ROGUE', link: '/games/rogue' },
      { title: 'SNAKE', link: '/games/snake' },
      { title: 'TOWER DEFENSE', link: '/games/tower-defense' },
      { title: 'TRAFFIC', link: '/games/traffic' },
      { title: 'BLOCK DROP', link: '/games/block-drop' }
    ],
    brain: [
      { title: '2048', link: '/games/2048' },
      { title: 'COUNTRY GUESSER', link: '/games/country-guesser', fontSize: '7rem' },
      { title: 'MATH', link: '/games/math' },
      { title: 'MATCHING', link: '/games/matching' },
      { title: 'MEMORY', link: '/games/memory' },
      { title: 'MINESWEEPER', link: '/games/minesweeper' },
      { title: 'PUZZLE', link: '/games/puzzle' },
      { title: 'REACTION', link: '/games/reaction' },
      { title: 'SAND SIFT', link: '/games/sand-sift' },
      { title: 'STATE GUESSER', link: '/games/state-guesser' },
      { title: 'SUDOKU', link: '/games/sudoku' },
      { title: 'TRIVIA', link: '/games/trivia' },
      { title: 'WORD GUESSER', link: '/games/word-guesser' }
    ],
    casino: [
      { title: 'BLACKJACK', link: '/games/blackjack' },
      { title: 'COIN FLIP', link: '/games/coin-flip' },
      { title: 'DICE', link: '/games/dice' },
      { title: 'LOTTERY', link: '/games/lottery' },
      { title: 'ROULETTE', link: '/games/roulette' },
      { title: 'SLOT MACHINE', link: '/games/slot-machine' },
      { title: 'SOLITAIRE', link: '/games/solitaire' }
    ],
    multiplayer: [
      { title: '8-BALL POOL', link: '/games/8-ball-pool' },
      { title: 'CHESS', link: '/games/chess' },
      { title: 'CONNECT 4', link: '/games/connect-4' },
      { title: 'MANCALA', link: '/games/mancala' },
      { title: 'RACING', link: '/games/racing' },
      { title: 'ROCK PAPER SCISSORS', link: '/games/rock-paper-scissors', fontSize: '6.5rem' },
      { title: 'SHOOTOUT', link: '/games/shootout' },
      { title: 'SUMMONER', link: '/games/summoner' },
      { title: 'TIC-TAC-TOE', link: '/games/tic-tac-toe' }
    ]
  };

  private baseNavItems: NavItem[] = [
    { title: 'ARCADE', link: '/games/arcade' },
    { title: 'BRAIN', link: '/games/brain' },
    { title: 'CASINO', link: '/games/casino' },
    { title: 'MULTIPLAYER', link: '/games/multiplayer' }
  ];

  navItems: NavItem[] = [];

  constructor(
    private route: ActivatedRoute,
    private userData: UserDataService,
    @Inject(PLATFORM_ID) platformId: object
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  ngOnInit(): void {
    const category = this.route.snapshot.data['category'] as string | undefined;
    const source = category && this.categoryItems[category] ? this.categoryItems[category] : this.baseNavItems;
    const shuffled = [...this.availableImages].sort(() => Math.random() - 0.5);
    this.baseNavItems = [...source]
      .sort((a, b) => a.title.localeCompare(b.title))
      .map((item, index) => ({
        ...item,
        bgImage: shuffled[index % shuffled.length]
      }));

    if (this.userData.isInfiniteScrollDisabled()) {
      this.navItems = [...this.baseNavItems];
      return;
    }

    this.navItems = [];
    while (this.navItems.length < 8) {
      this.navItems.push(...this.baseNavItems);
    }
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
