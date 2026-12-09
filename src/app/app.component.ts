import { Component, ElementRef, HostListener, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet, RouterLink } from '@angular/router';
import { DatePipe, Location } from '@angular/common';
import { Subscription, filter } from 'rxjs';
import { SearchItem, SearchService } from './services/search.service';
import { MusicService } from './services/music.service';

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
    public music: MusicService
  ) { }

  ngOnInit(): void {
    this.navSub = this.router.events
      .pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd))
      .subscribe(() => {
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
    this.location.back();
  }

  onSearchInput(event: Event): void {
    this.searchQuery = (event.target as HTMLInputElement).value;
    this.suggestions = this.searchService.search(this.searchQuery);
  }

  selectSuggestion(item: SearchItem): void {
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
}
