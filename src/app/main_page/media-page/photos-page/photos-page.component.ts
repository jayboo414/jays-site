import {
  Component,
  ElementRef,
  HostListener,
  Inject,
  OnDestroy,
  OnInit,
  PLATFORM_ID,
  QueryList,
  ViewChild,
  ViewChildren
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { InfiniteNavListComponent } from '../../../misc/infinite-nav-list/infinite-nav-list.component';

interface NavItem {
  title: string;
  link: string;
  bgImage?: string;
}

export interface PhotoItem {
  index: number;
  fullUrl: string;
  thumbUrl: string;
}

type PhotoManifest = Record<string, string[]>;

const PHOTO_CDN_BASE = '/photos-cdn/';
const THUMB_CATEGORIES = new Set(['art', 'buildings', 'flowers']);

function extractStem(entry: string): string {
  const base = entry.split('/').pop() ?? '';
  return base.replace(/\.[^.]+$/, '');
}

@Component({
  selector: 'app-photos-page',
  standalone: true,
  imports: [InfiniteNavListComponent, RouterLink],
  templateUrl: './photos-page.component.html',
  styleUrl: './photos-page.component.scss'
})
export class PhotosPageComponent implements OnInit, OnDestroy {
  @ViewChild('stageEl') stageEl?: ElementRef<HTMLElement>;
  @ViewChildren('thumbBtn') thumbBtns?: QueryList<ElementRef<HTMLButtonElement>>;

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

  navItems: NavItem[] = [
    { title: 'FLOWERS', link: '/photos/flowers' },
    { title: 'ART', link: '/photos/art' },
    { title: 'BUILDINGS', link: '/photos/buildings' },
    { title: 'INSTAGRAM', link: '/photos/instagram' },
    { title: 'MUSEUMS', link: '/photos/museums' }
  ];

  category: string | null = null;
  photos: PhotoItem[] = [];
  currentIndex = 0;
  viewMode: 'fullscreen' | 'feed' = 'fullscreen';
  loading = false;
  touchStartX = 0;

  private routeSub?: Subscription;
  private readonly isBrowser: boolean;

  constructor(
    private route: ActivatedRoute,
    @Inject(PLATFORM_ID) platformId: Object
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  ngOnInit(): void {
    const shuffled = [...this.availableImages].sort(() => Math.random() - 0.5);
    this.navItems = [...this.navItems]
      .sort((a, b) => a.title.localeCompare(b.title))
      .map((item, index) => ({
        ...item,
        bgImage: shuffled[index % shuffled.length]
      }));

    this.routeSub = this.route.paramMap.subscribe((params) => {
      this.category = params.get('category');
      this.viewMode = 'fullscreen';
      if (this.category && this.isBrowser) {
        void this.loadCategoryPhotos(this.category);
      }
    });
  }

  ngOnDestroy(): void {
    this.routeSub?.unsubscribe();
  }

  @HostListener('window:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent): void {
    if (!this.category || this.viewMode !== 'fullscreen' || this.photos.length <= 1) return;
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
    if (!this.category || this.viewMode !== 'fullscreen' || this.photos.length <= 1) return;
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
      this.scheduleThumbScroll();
    }
  }

  selectPhoto(index: number): void {
    if (index < 0 || index >= this.photos.length) return;
    this.currentIndex = index;
    this.viewMode = 'fullscreen';
    this.scheduleThumbScroll();
  }

  next(): void {
    if (this.photos.length === 0) return;
    this.selectPhoto((this.currentIndex + 1) % this.photos.length);
  }

  prev(): void {
    if (this.photos.length === 0) return;
    this.selectPhoto((this.currentIndex - 1 + this.photos.length) % this.photos.length);
  }

  get currentPhotoUrl(): string {
    return this.photos[this.currentIndex]?.fullUrl ?? '';
  }

  private scheduleThumbScroll(): void {
    if (!this.isBrowser) return;
    setTimeout(() => {
      const btn = this.thumbBtns?.get(this.currentIndex)?.nativeElement;
      btn?.scrollIntoView({
        behavior: 'smooth',
        inline: 'center',
        block: 'nearest'
      });
    });
  }

  private async loadCategoryPhotos(cat: string): Promise<void> {
    this.loading = true;
    this.photos = [];
    this.currentIndex = 0;
    const key = cat.toLowerCase();
    try {
      const res = await fetch(`${PHOTO_CDN_BASE}manifest.json`);
      if (!res.ok) return;
      const manifest = (await res.json()) as PhotoManifest;
      const list = manifest[key] ?? [];
      this.photos = list.map((entry, index) => {
        const fullUrl =
          entry.startsWith('http://') || entry.startsWith('https://') || entry.startsWith('/')
            ? entry
            : `${PHOTO_CDN_BASE}${entry}`;
        const stem = extractStem(entry);
        const thumbUrl =
          THUMB_CATEGORIES.has(key) && stem
            ? `images/photos/${key}/${stem}.webp`
            : fullUrl;
        return { index, fullUrl, thumbUrl };
      });
    } catch {
      this.photos = [];
    } finally {
      this.loading = false;
    }
  }
}
