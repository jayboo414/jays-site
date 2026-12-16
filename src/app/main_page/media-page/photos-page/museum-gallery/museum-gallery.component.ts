import { Component, HostListener, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

export type MuseumKey = 'cleveland' | 'vam';

export interface MuseumCategoryOption {
  id: string;
  label: string;
}

export interface MuseumArtwork {
  id: string;
  title: string;
  artist: string;
  date: string;
  medium: string;
  department: string;
  imageUrl: string;
}

const MAX_ARTWORKS = 50;

const MUSEUM_CATEGORIES: Record<MuseumKey, MuseumCategoryOption[]> = {
  cleveland: [
    { id: 'all', label: 'All Collections' },
    { id: 'European Painting and Sculpture', label: 'European Painting & Sculpture' },
    { id: 'American Painting and Sculpture', label: 'American Painting & Sculpture' },
    { id: 'Modern European Painting and Sculpture', label: 'Modern European Art' },
    { id: 'Contemporary Art', label: 'Contemporary Art' },
    { id: 'Chinese Art', label: 'Chinese Art' },
    { id: 'Japanese Art', label: 'Japanese Art' },
    { id: 'Korean Art', label: 'Korean Art' },
    { id: 'Indian and Southeast Asian Art', label: 'Indian & SE Asian Art' },
    { id: 'Greek and Roman Art', label: 'Greek & Roman Art' },
    { id: 'Egyptian and Ancient Near Eastern Art', label: 'Egyptian & Near Eastern Art' },
    { id: 'Medieval Art', label: 'Medieval Art' },
    { id: 'Arms and Armor', label: 'Arms & Armor' },
    { id: 'Decorative Art and Design', label: 'Decorative Art & Design' },
    { id: 'Drawings', label: 'Drawings' },
    { id: 'Prints', label: 'Prints' },
    { id: 'Textiles', label: 'Textiles' }
  ],
  vam: [
    { id: 'all', label: 'All Collections' },
    { id: 'Paintings', label: 'Paintings' },
    { id: 'Sculpture', label: 'Sculpture' },
    { id: 'Ceramics', label: 'Ceramics' },
    { id: 'Textiles', label: 'Textiles' },
    { id: 'Jewellery', label: 'Jewellery' },
    { id: 'Furniture', label: 'Furniture' },
    { id: 'Drawings', label: 'Drawings' },
    { id: 'Prints', label: 'Prints' },
    { id: 'Metalwork', label: 'Metalwork' },
    { id: 'Architecture', label: 'Architecture' }
  ]
};

@Component({
  selector: 'app-museum-gallery',
  standalone: true,
  imports: [],
  templateUrl: './museum-gallery.component.html',
  styleUrl: './museum-gallery.component.scss'
})
export class MuseumGalleryComponent implements OnInit {
  museum: MuseumKey = 'cleveland';
  categories: MuseumCategoryOption[] = [];
  selectedCategoryId = 'all';

  artworks: MuseumArtwork[] = [];
  currentIndex = 0;

  loading = true;
  imageLoading = false;
  showInfo = true;
  errorMessage = '';

  private cache = new Map<string, MuseumArtwork[]>();
  private loadVersion = 0;
  private touchStartX: number | null = null;
  private touchStartY: number | null = null;

  constructor(private route: ActivatedRoute) {}

  ngOnInit(): void {
    const dataMuseum = this.route.snapshot.data['museum'] as MuseumKey | undefined;
    this.museum = dataMuseum ?? 'cleveland';
    this.categories = MUSEUM_CATEGORIES[this.museum];
    this.selectedCategoryId = this.categories[0]?.id ?? 'all';
    void this.loadCategory(this.selectedCategoryId);
  }

  get currentArtwork(): MuseumArtwork | null {
    return this.artworks[this.currentIndex] ?? null;
  }

  @HostListener('window:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent): void {
    const target = event.target as HTMLElement | null;
    if (target?.tagName === 'SELECT') return;

    if (event.key === 'ArrowRight' || event.key === ' ') {
      event.preventDefault();
      this.next();
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      this.prev();
    } else if (event.key.toLowerCase() === 'i') {
      this.showInfo = !this.showInfo;
    }
  }

  onCategoryChange(event: Event): void {
    const select = event.target as HTMLSelectElement;
    const nextId = select.value;
    if (!nextId || nextId === this.selectedCategoryId) return;
    this.selectedCategoryId = nextId;
    void this.loadCategory(nextId);
  }

  onTouchStart(event: TouchEvent): void {
    if (event.touches.length !== 1) return;
    this.touchStartX = event.touches[0].clientX;
    this.touchStartY = event.touches[0].clientY;
  }

  onTouchEnd(event: TouchEvent): void {
    if (this.touchStartX === null || this.touchStartY === null || event.changedTouches.length !== 1) {
      return;
    }
    const dx = event.changedTouches[0].clientX - this.touchStartX;
    const dy = event.changedTouches[0].clientY - this.touchStartY;
    this.touchStartX = null;
    this.touchStartY = null;

    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      if (dx < 0) {
        this.next();
      } else {
        this.prev();
      }
    }
  }

  toggleInfo(): void {
    this.showInfo = !this.showInfo;
  }

  next(): void {
    if (this.artworks.length === 0) return;
    this.imageLoading = true;
    this.currentIndex = (this.currentIndex + 1) % this.artworks.length;
    this.preloadAdjacent();
  }

  prev(): void {
    if (this.artworks.length === 0) return;
    this.imageLoading = true;
    this.currentIndex = (this.currentIndex - 1 + this.artworks.length) % this.artworks.length;
    this.preloadAdjacent();
  }

  retry(): void {
    void this.loadCategory(this.selectedCategoryId);
  }

  onImageLoaded(): void {
    this.imageLoading = false;
  }

  private async loadCategory(categoryId: string): Promise<void> {
    const version = ++this.loadVersion;
    const cacheKey = `${this.museum}:${categoryId}`;

    this.loading = true;
    this.errorMessage = '';
    this.artworks = [];
    this.currentIndex = 0;

    try {
      const cached = this.cache.get(cacheKey);
      const items = cached ?? (await this.fetchArtworks(categoryId));
      if (version !== this.loadVersion) return;

      this.cache.set(cacheKey, items);
      if (items.length === 0) {
        throw new Error('No HD artworks found for this category.');
      }

      this.artworks = items.slice(0, MAX_ARTWORKS);
      this.imageLoading = true;
      this.preloadAdjacent();
    } catch (err) {
      if (version !== this.loadVersion) return;
      this.errorMessage =
        err instanceof Error ? err.message : 'Unable to load museum artworks.';
    } finally {
      if (version === this.loadVersion) {
        this.loading = false;
      }
    }
  }

  private preloadAdjacent(): void {
    if (this.artworks.length <= 1) return;
    for (const offset of [1, 2, -1]) {
      const idx = (this.currentIndex + offset + this.artworks.length) % this.artworks.length;
      const url = this.artworks[idx]?.imageUrl;
      if (url) {
        const img = new Image();
        img.src = url;
      }
    }
  }

  private async fetchArtworks(categoryId: string): Promise<MuseumArtwork[]> {
    if (this.museum === 'cleveland') return this.fetchCleveland(categoryId);
    return this.fetchVam(categoryId);
  }

  private async fetchCleveland(categoryId: string): Promise<MuseumArtwork[]> {
    let url = `https://openaccess-api.clevelandart.org/api/artworks/?has_image=1&cc0=1&limit=${MAX_ARTWORKS}`;
    if (categoryId !== 'all') {
      url += `&department=${encodeURIComponent(categoryId)}`;
    }

    const res = await fetch(url);
    if (!res.ok) throw new Error(`Cleveland Museum of Art API error (${res.status}).`);
    const json = (await res.json()) as {
      data?: Array<{
        id: number;
        title?: string;
        creation_date?: string;
        technique?: string;
        department?: string;
        creators?: Array<{ description?: string }>;
        images?: { web?: { url?: string }; print?: { url?: string } };
      }>;
    };

    return (json.data ?? [])
      .filter(item => !!(item.images?.print?.url || item.images?.web?.url))
      .slice(0, MAX_ARTWORKS)
      .map(item => ({
        id: String(item.id),
        title: item.title || 'Untitled',
        artist: item.creators?.[0]?.description || 'Unknown Artist',
        date: item.creation_date || '',
        medium: item.technique || '',
        department: item.department || 'Cleveland Museum of Art',
        imageUrl: item.images?.print?.url || item.images?.web?.url || ''
      }));
  }

  private async fetchVam(categoryId: string): Promise<MuseumArtwork[]> {
    let url = `https://api.vam.ac.uk/v2/objects/search?images_exist=1&page_size=${MAX_ARTWORKS}`;
    if (categoryId !== 'all') {
      url += `&q=${encodeURIComponent(categoryId)}`;
    }

    const res = await fetch(url);
    if (!res.ok) throw new Error(`V&A Museum API error (${res.status}).`);
    const json = (await res.json()) as {
      records?: Array<{
        systemNumber: string;
        objectType?: string;
        _primaryTitle?: string;
        _primaryMaker?: { name?: string };
        _primaryDate?: string;
        _images?: { _iiif_image_base_url?: string };
      }>;
    };

    return (json.records ?? [])
      .filter(rec => !!rec._images?._iiif_image_base_url)
      .slice(0, MAX_ARTWORKS)
      .map(rec => ({
        id: rec.systemNumber,
        title: rec._primaryTitle || rec.objectType || 'Untitled',
        artist: rec._primaryMaker?.name || 'Unknown Maker',
        date: rec._primaryDate || '',
        medium: rec.objectType || '',
        department: 'Victoria and Albert Museum',
        imageUrl: `${rec._images!._iiif_image_base_url}full/!1600,1600/0/default.jpg`
      }));
  }
}
