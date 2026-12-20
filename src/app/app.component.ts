import { Component, ElementRef, HostListener, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet, RouterLink } from '@angular/router';
import { DatePipe, Location } from '@angular/common';
import { Subscription, filter } from 'rxjs';
import { SearchItem, SearchService } from './services/search.service';
import { MusicService } from './services/music.service';
import { AchievementsService } from './services/achievements.service';
import { SeoService } from './services/seo.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, DatePipe],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent implements OnInit, OnDestroy {
  @ViewChild('searchContainer') searchContainer?: ElementRef<HTMLDivElement>;
  title = 'jays-site';
  today: Date = new Date();
  searchQuery = '';
  suggestions: SearchItem[] = [];
  isLaunching = false;
  private navSub?: Subscription;
  private launchTimer?: ReturnType<typeof setTimeout>;
  private initialNavDone = false;

  constructor(
    private location: Location,
    private router: Router,
    private searchService: SearchService,
    public music: MusicService,
    private achievements: AchievementsService,
    public seo: SeoService
  ) { }

  ngOnInit(): void {
    this.seo.updateForUrl(this.router.url);
    this.achievements.onRouteVisited(this.router.url);
    this.navSub = this.router.events
      .pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd))
      .subscribe((e) => {
        this.seo.updateForUrl(e.urlAfterRedirects);
        this.achievements.onRouteVisited(e.urlAfterRedirects);
        if (!this.initialNavDone) {
          this.initialNavDone = true;
          return;
        }
        this.triggerRocketLaunch();
      });
  }

  ngOnDestroy(): void {
    this.navSub?.unsubscribe();
    if (this.launchTimer) clearTimeout(this.launchTimer);
  }

  private triggerRocketLaunch(): void {
    this.isLaunching = false;
    if (this.launchTimer) clearTimeout(this.launchTimer);
    requestAnimationFrame(() => {
      this.isLaunching = true;
      this.launchTimer = setTimeout(() => {
        this.isLaunching = false;
      }, 4000);
    });
  }

  goBack(): void {
    this.achievements.trackEvent('wait_a_second');
    this.location.back();
  }

  onHomeClick(): void {
    this.achievements.trackEvent('home_sweet_home');
  }

  onSearchInput(event: Event): void {
    this.searchQuery = (event.target as HTMLInputElement).value;
    this.suggestions = this.searchService.search(this.searchQuery);
  }

  selectSuggestion(item: SearchItem): void {
    this.achievements.trackEvent('curious_clicker');
    this.searchQuery = '';
    this.suggestions = [];
    this.router.navigateByUrl(item.route);
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (!this.searchContainer?.nativeElement.contains(event.target as Node)) {
      this.suggestions = [];
    }
  }

  onSearchEnter(): void {
    if (this.suggestions.length > 0) {
      this.selectSuggestion(this.suggestions[0]);
    }
  }

  goToRandomPage(): void {
    this.achievements.incrementCount('random_page');
    const current = this.router.url.split('?')[0].split('#')[0];
    const item = this.searchService.getRandomItem(current);
    this.searchQuery = '';
    this.suggestions = [];
    this.router.navigateByUrl(item.route);
  }
}
