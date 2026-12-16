import { Component, HostListener, OnInit } from '@angular/core';

export interface MetArtwork {
  objectID: number;
  title: string;
  artistDisplayName: string;
  objectDate: string;
  medium: string;
  department: string;
  primaryImage: string;
  primaryImageSmall: string;
  objectURL: string;
}

export interface MetDepartment {
  departmentId: number;
  displayName: string;
}

interface MetObjectsResponse {
  total: number;
  objectIDs: number[] | null;
}

export const MET_DEPARTMENTS: MetDepartment[] = [
  { departmentId: 11, displayName: 'European Paintings' },
  { departmentId: 1, displayName: 'American Decorative Arts' },
  { departmentId: 3, displayName: 'Ancient West Asian Art' },
  { departmentId: 4, displayName: 'Arms and Armor' },
  { departmentId: 5, displayName: 'Arts of Africa, Oceania, and the Americas' },
  { departmentId: 6, displayName: 'Asian Art' },
  { departmentId: 7, displayName: 'The Cloisters' },
  { departmentId: 8, displayName: 'The Costume Institute' },
  { departmentId: 9, displayName: 'Drawings and Prints' },
  { departmentId: 10, displayName: 'Egyptian Art' },
  { departmentId: 12, displayName: 'European Sculpture and Decorative Arts' },
  { departmentId: 13, displayName: 'Greek and Roman Art' },
  { departmentId: 15, displayName: 'The Robert Lehman Collection' },
  { departmentId: 16, displayName: 'The Libraries' },
  { departmentId: 17, displayName: 'Medieval Art' },
  { departmentId: 18, displayName: 'Musical Instruments' },
  { departmentId: 21, displayName: 'Modern Art' }
];

const MAX_PER_DEPARTMENT = 50;

@Component({
  selector: 'app-met-photos',
  standalone: true,
  imports: [],
  templateUrl: './met-photos.component.html',
  styleUrl: './met-photos.component.scss'
})
export class MetPhotosComponent implements OnInit {
  readonly departments = MET_DEPARTMENTS;

  selectedDepartmentId = 11;
  objectIds: number[] = [];
  currentIndex = 0;
  currentArtwork: MetArtwork | null = null;

  loading = true;
  imageLoading = false;
  showInfo = true;
  errorMessage = '';

  private departmentIdsCache = new Map<number, number[]>();
  private artworkCache = new Map<number, MetArtwork | null>();
  private inFlight = new Map<number, Promise<MetArtwork | null>>();
  private loadVersion = 0;
  private touchStartX: number | null = null;
  private touchStartY: number | null = null;

  ngOnInit(): void {
    void this.loadDepartment(this.selectedDepartmentId);
  }

  @HostListener('window:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent): void {
    const target = event.target as HTMLElement | null;
    if (target?.tagName === 'SELECT') return;

    if (event.key === 'ArrowRight' || event.key === ' ') {
      event.preventDefault();
      void this.next();
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      void this.prev();
    } else if (event.key.toLowerCase() === 'i') {
      this.showInfo = !this.showInfo;
    }
  }

  onDepartmentChange(event: Event): void {
    const select = event.target as HTMLSelectElement;
    const deptId = Number(select.value);
    if (!Number.isFinite(deptId) || deptId === this.selectedDepartmentId) return;
    this.selectedDepartmentId = deptId;
    void this.loadDepartment(deptId);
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
        void this.next();
      } else {
        void this.prev();
      }
    }
  }

  toggleInfo(): void {
    this.showInfo = !this.showInfo;
  }

  async next(): Promise<void> {
    if (this.objectIds.length === 0) return;
    await this.goToIndex((this.currentIndex + 1) % this.objectIds.length, 1);
  }

  async prev(): Promise<void> {
    if (this.objectIds.length === 0) return;
    await this.goToIndex(
      (this.currentIndex - 1 + this.objectIds.length) % this.objectIds.length,
      -1
    );
  }

  async retry(): Promise<void> {
    if (this.objectIds.length === 0) {
      await this.loadDepartment(this.selectedDepartmentId);
    } else {
      await this.goToIndex(this.currentIndex, 1);
    }
  }

  onImageLoaded(): void {
    this.imageLoading = false;
  }

  private async loadDepartment(departmentId: number): Promise<void> {
    const version = ++this.loadVersion;
    this.loading = true;
    this.errorMessage = '';
    this.currentArtwork = null;
    this.objectIds = [];
    this.currentIndex = 0;

    try {
      const ids = await this.fetchDepartmentIds(departmentId);
      if (version !== this.loadVersion) return;

      if (ids.length === 0) {
        throw new Error('No artworks found in this department.');
      }
      this.objectIds = ids;
      await this.goToIndex(0, 1, version);
    } catch (err) {
      if (version !== this.loadVersion) return;
      this.errorMessage =
        err instanceof Error ? err.message : 'Unable to load The Met Museum collection.';
    } finally {
      if (version === this.loadVersion) {
        this.loading = false;
      }
    }
  }

  private async fetchDepartmentIds(departmentId: number): Promise<number[]> {
    const cached = this.departmentIdsCache.get(departmentId);
    if (cached) return cached;

    const url = `https://collectionapi.metmuseum.org/public/collection/v1/objects?departmentIds=${departmentId}`;
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`Met Museum API error (${res.status}).`);
    }
    const data = (await res.json()) as MetObjectsResponse;
    const ids = (data.objectIDs ?? []).slice(0, MAX_PER_DEPARTMENT);
    this.departmentIdsCache.set(departmentId, ids);
    return ids;
  }

  private async goToIndex(
    startIndex: number,
    direction: 1 | -1,
    version = this.loadVersion
  ): Promise<void> {
    if (this.objectIds.length === 0) return;
    this.errorMessage = '';
    this.imageLoading = true;

    let idx = startIndex;
    for (let attempt = 0; attempt < this.objectIds.length; attempt++) {
      if (version !== this.loadVersion) return;
      const id = this.objectIds[idx];
      const artwork = await this.getArtwork(id);
      if (version !== this.loadVersion) return;

      if (artwork && artwork.primaryImage) {
        this.currentIndex = idx;
        this.currentArtwork = artwork;
        this.preloadNeighbors(idx);
        return;
      }
      idx = (idx + direction + this.objectIds.length) % this.objectIds.length;
    }

    this.imageLoading = false;
    this.errorMessage = 'No HD public-domain images found in this department batch.';
  }

  private preloadNeighbors(index: number): void {
    if (this.objectIds.length <= 1) return;
    const offsets = [1, 2, -1];
    for (const offset of offsets) {
      const neighborIdx = (index + offset + this.objectIds.length) % this.objectIds.length;
      const neighborId = this.objectIds[neighborIdx];
      if (!this.artworkCache.has(neighborId) && !this.inFlight.has(neighborId)) {
        void this.getArtwork(neighborId).then(art => {
          if (art?.primaryImage) {
            const img = new Image();
            img.src = art.primaryImage;
          }
        });
      }
    }
  }

  private async getArtwork(objectId: number): Promise<MetArtwork | null> {
    if (this.artworkCache.has(objectId)) {
      return this.artworkCache.get(objectId) ?? null;
    }
    const existing = this.inFlight.get(objectId);
    if (existing) return existing;

    const promise = (async (): Promise<MetArtwork | null> => {
      try {
        const res = await fetch(
          `https://collectionapi.metmuseum.org/public/collection/v1/objects/${objectId}`
        );
        if (!res.ok) {
          this.artworkCache.set(objectId, null);
          return null;
        }
        const data = (await res.json()) as Partial<MetArtwork>;
        if (!data.primaryImage) {
          this.artworkCache.set(objectId, null);
          return null;
        }
        const artwork: MetArtwork = {
          objectID: data.objectID ?? objectId,
          title: data.title || 'Untitled',
          artistDisplayName: data.artistDisplayName || 'Unknown Artist',
          objectDate: data.objectDate || '',
          medium: data.medium || '',
          department: data.department || '',
          primaryImage: data.primaryImage,
          primaryImageSmall: data.primaryImageSmall || data.primaryImage,
          objectURL: data.objectURL || ''
        };
        this.artworkCache.set(objectId, artwork);
        return artwork;
      } catch {
        this.artworkCache.set(objectId, null);
        return null;
      } finally {
        this.inFlight.delete(objectId);
      }
    })();

    this.inFlight.set(objectId, promise);
    return promise;
  }
}
