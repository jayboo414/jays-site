import { Component, ElementRef, HostListener, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet, RouterLink } from '@angular/router';
import { DatePipe, Location } from '@angular/common';
import { Subscription, filter } from 'rxjs';
import { SearchItem, SearchService } from './services/search.service';
import { MusicService } from './services/music.service';
import { AchievementsService } from './services/achievements.service';
import { SeoService } from './services/seo.service';
import { UserDataService } from './services/user-data.service';
import { LanguageService } from './services/language.service';
import { BreadcrumbItem, BreadcrumbService } from './services/breadcrumb.service';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { ExternalDataDisclaimerComponent } from './misc/external-data-disclaimer/external-data-disclaimer.component';
import { PathBarPetsComponent } from './misc/path-bar-pets/path-bar-pets.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, DatePipe, TranslatePipe, ExternalDataDisclaimerComponent, PathBarPetsComponent],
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
  currentUrl = '/';
  private navSub?: Subscription;
  private launchTimer?: ReturnType<typeof setTimeout>;
  private initialNavDone = false;

  constructor(
    private location: Location,
    private router: Router,
    private searchService: SearchService,
    public music: MusicService,
    private achievements: AchievementsService,
    public seo: SeoService,
    public breadcrumbService: BreadcrumbService,
    public userData: UserDataService,
    public langService: LanguageService,
    private translate: TranslateService
  ) { }

  get breadcrumbs(): BreadcrumbItem[] {
    return this.breadcrumbService.buildTrail(this.currentUrl).map((crumb) => {
      const key = `NAV.${crumb.label.toUpperCase().replace(/[^A-Z0-9]+/g, '_').replace(/^_|_$/g, '')}`;
      const translated = this.translate.instant(key);
      return {
        ...crumb,
        label: translated && translated !== key ? translated : crumb.label
      };
    });
  }

  ngOnInit(): void {
    this.currentUrl = this.router.url;
    this.seo.updateForUrl(this.router.url);
    this.achievements.onRouteVisited(this.router.url);
    this.navSub = this.router.events
      .pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd))
      .subscribe((e) => {
        const cleanUrl = e.urlAfterRedirects.split('?')[0].split('#')[0];
        if (!cleanUrl.startsWith('/writing/books') && typeof sessionStorage !== 'undefined') {
          sessionStorage.removeItem('jays_books_active_folder');
        }
        this.currentUrl = e.urlAfterRedirects;
        this.breadcrumbService.clearSubPath();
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
    if (this.userData.isLoadingRocketDisabled()) {
      this.isLaunching = false;
      return;
    }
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

  goToSettings(): void {
    this.router.navigate(['/about/site'], { queryParams: { tab: 'settings' } });
  }

  get siteBackgroundStyle(): string | null {
    const theme = this.userData.getSiteBgTheme();
    const value =
      theme === 'white'
        ? '#ffffff'
        : theme === 'black'
          ? '#000000'
          : theme === 'custom'
            ? this.userData.getCustomSiteBgColor()
            : 'linear-gradient(90deg, #871fc3 0%, #8e1c98 50%, #ae2206 100%)';
    if (typeof document !== 'undefined') {
      document.documentElement.style.setProperty('--site-bg', value);
    }
    return value;
  }

  get headerTextColor(): string | null {
    const theme = this.userData.getSiteBgTheme();
    if (theme === 'black') return '#ffffff';
    if (theme === 'custom') return this.userData.getCustomSiteHeaderTextColor();
    return null;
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
