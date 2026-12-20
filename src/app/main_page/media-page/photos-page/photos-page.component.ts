import { Component, HostListener, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Subscription } from 'rxjs';
import { InfiniteNavListComponent } from '../../../misc/infinite-nav-list/infinite-nav-list.component';

interface NavItem {
  title: string;
  link: string;
  bgImage?: string;
}

type PhotoManifest = Record<string, string[]>;

const PHOTO_CDN_BASE = '/photos-cdn/';

@Component({
  selector: 'app-photos-page',
  standalone: true,
  imports: [InfiniteNavListComponent],
  templateUrl: './photos-page.component.html',
  styleUrl: './photos-page.component.scss'
})
export class PhotosPageComponent implements OnInit, OnDestroy {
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
  photos: string[] = [];
  currentIndex = 0;
  loading = false;
  touchStartX = 0;

  private routeSub?: Subscription;

  constructor(private route: ActivatedRoute) {}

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
      if (this.category) {
        void this.loadCategoryPhotos(this.category);
      }
    });
  }

  ngOnDestroy(): void {
    this.routeSub?.unsubscribe();
  }

  @HostListener('window:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent): void {
    if (!this.category || this.photos.length === 0) return;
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
    if (!this.category || this.photos.length === 0) return;
    const endX = event.changedTouches[0]?.clientX ?? 0;
    const dx = endX - this.touchStartX;
    if (dx < -40) {
      this.next();
    } else if (dx > 40) {
      this.prev();
    }
  }

  next(): void {
    if (this.photos.length === 0) return;
    this.currentIndex = (this.currentIndex + 1) % this.photos.length;
  }

  prev(): void {
    if (this.photos.length === 0) return;
    this.currentIndex = (this.currentIndex - 1 + this.photos.length) % this.photos.length;
  }

  get currentPhotoUrl(): string {
    return this.photos[this.currentIndex] ?? '';
  }

  private async loadCategoryPhotos(cat: string): Promise<void> {
    this.loading = true;
    this.photos = [];
    this.currentIndex = 0;
    try {
      const res = await fetch(`${PHOTO_CDN_BASE}manifest.json`);
      if (!res.ok) return;
      const manifest = (await res.json()) as PhotoManifest;
      const list = manifest[cat.toLowerCase()] ?? [];
      this.photos = list.map((entry) =>
        entry.startsWith('http://') || entry.startsWith('https://') || entry.startsWith('/')
          ? entry
          : `${PHOTO_CDN_BASE}${entry}`
      );
    } catch {
      this.photos = [];
    } finally {
      this.loading = false;
    }
  }
}
