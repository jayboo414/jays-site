import { Component, HostListener } from '@angular/core';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';

type PhotoManifest = Record<string, string[]>;
const PHOTO_CDN_BASE = '/photos-cdn/';

@Component({
  selector: 'app-about-jay',
  standalone: true,
  imports: [TranslatePipe],
  templateUrl: './about-jay.component.html',
  styleUrl: './about-jay.component.scss'
})
export class AboutJayComponent {
  activeTab: 'bio' | 'photos' = 'bio';
  photos: string[] = [];
  currentPhotoIndex = 0;
  photosLoading = false;
  private photosLoaded = false;
  private touchStartX = 0;

  readonly words = [
    'dreamer', 'photographer', 'boy', 'man', 'artist', 'athlete', 'activist',
    'developer', 'engineer', 'runner', 'gamer', 'optimist', 'lover', 'human',
    'brother', 'son', 'student', 'teacher', 'jokester', 'clown', 'adventurer',
    'explorer', 'scientist', 'creative', 'story teller', 'scholar', 'advocate',
    'competitor', 'analyst', 'neighbor', 'citizen', 'voyager', 'romantic',
    'player', 'hustler', 'leader', 'scroller', 'poster', 'friend', 'ally',
    'philosopher', 'dancer', 'visionary', 'tinkerer', 'voter', 'reader',
    'writer', 'cutie', 'penguin', 'alchemist', 'detective', 'wizard', 'American',
    'traveler', 'potato'

  ];
  currentWordIndex = 0;
  popping = false;

  constructor(private translate: TranslateService) {
    this.pickRandomWord();
  }

  get currentWord(): string {
    const list = this.translate.instant('ABOUT_JAY.WORDS');
    if (Array.isArray(list) && list.length > 0) {
      return list[this.currentWordIndex % list.length];
    }
    return this.words[this.currentWordIndex % this.words.length];
  }

  openPhotosTab(): void {
    this.activeTab = 'photos';
    if (!this.photosLoaded) {
      void this.loadJayPhotos();
    }
  }

  @HostListener('window:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent): void {
    if (this.activeTab !== 'photos' || this.photos.length === 0) return;
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      this.nextPhoto();
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      this.prevPhoto();
    }
  }

  onTouchStart(event: TouchEvent): void {
    this.touchStartX = event.changedTouches[0]?.clientX ?? 0;
  }

  onTouchEnd(event: TouchEvent): void {
    if (this.activeTab !== 'photos' || this.photos.length === 0) return;
    const endX = event.changedTouches[0]?.clientX ?? 0;
    const dx = endX - this.touchStartX;
    if (dx < -40) this.nextPhoto();
    else if (dx > 40) this.prevPhoto();
  }

  nextPhoto(): void {
    if (this.photos.length === 0) return;
    this.currentPhotoIndex = (this.currentPhotoIndex + 1) % this.photos.length;
  }

  prevPhoto(): void {
    if (this.photos.length === 0) return;
    this.currentPhotoIndex = (this.currentPhotoIndex - 1 + this.photos.length) % this.photos.length;
  }

  get currentPhotoUrl(): string {
    return this.photos[this.currentPhotoIndex] ?? '';
  }

  private async loadJayPhotos(): Promise<void> {
    this.photosLoading = true;
    this.photosLoaded = true;
    try {
      const res = await fetch(`${PHOTO_CDN_BASE}manifest.json`);
      if (!res.ok) return;
      const manifest = (await res.json()) as PhotoManifest;
      const list = manifest['jay'] ?? manifest['about-jay'] ?? [];
      this.photos = list.map((entry) =>
        entry.startsWith('http://') || entry.startsWith('https://') || entry.startsWith('/')
          ? entry
          : `${PHOTO_CDN_BASE}${entry}`
      );
    } catch {
      this.photos = [];
    } finally {
      this.photosLoading = false;
    }
  }

  pickRandomWord(animate = false): void {
    let next = Math.floor(Math.random() * this.words.length);
    if (next === this.currentWordIndex && this.words.length > 1) {
      next = (next + 1) % this.words.length;
    }
    this.currentWordIndex = next;
    if (animate) {
      this.popping = false;
      requestAnimationFrame(() => {
        this.popping = true;
        setTimeout(() => (this.popping = false), 450);
      });
    }
  }

  readonly favorites = [
    { key: 'BOOK' },
    { key: 'MOVIE' },
    { key: 'SONG' },
    { key: 'COLOR' },
    { key: 'FOOD' },
    { key: 'GAME' },
    { key: 'SOCCER' },
    { key: 'BASKETBALL' }
  ];

  readonly socials = [
    { platform: 'Instagram', handle: 'jay_boogaert', url: 'https://www.instagram.com/jay_boogaert/' },
    { platform: 'Instagram', handle: 'jayboo414', url: 'https://www.instagram.com/jayboo414/' },
    { platform: 'LinkedIn', handle: 'Jay van Adrichem Boogaert', url: 'https://www.linkedin.com/search/results/all/?keywords=Jay%20van%20Adrichem%20Boogaert' },
    { platform: 'Strava', handle: 'Jay Boogaert', url: 'https://www.strava.com/athletes/search?query=Jay%20Boogaert' },
    { platform: 'Substack', handle: 'jayboo414', url: 'https://substack.com/@jayboo414' }
  ];
}
