import { isPlatformBrowser } from '@angular/common';
import { AfterViewInit, Component, HostListener, Inject, OnDestroy, OnInit, PLATFORM_ID } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { BOOKS, BookChapter, BookEntry } from '../books-page/books.data';
import { SHAKESPEARE_PLAYS } from '../books-page/shakespeare-plays.data';
import { GUTENBERG_TOP100 } from '../books-page/gutenberg-top100.data';

const ALL_BOOKS: BookEntry[] = [...BOOKS, ...SHAKESPEARE_PLAYS, ...GUTENBERG_TOP100];

export type ReaderMode = 'continuous' | 'single' | 'double';
export type ReaderTheme = 'paper' | 'light' | 'dark';

export interface BookPageBlock {
  type: 'chapter' | 'paragraph';
  text: string;
}

export interface BookPage {
  pageNumber: number; // 1-indexed
  chapterTitle: string;
  blocks: BookPageBlock[];
}

const TARGET_CHARS_PER_PAGE = 1150;

@Component({
  selector: 'app-book-reader',
  standalone: true,
  imports: [RouterLink, TranslatePipe],
  templateUrl: './book-reader.component.html',
  styleUrl: './book-reader.component.scss'
})
export class BookReaderComponent implements OnInit, AfterViewInit, OnDestroy {
  book: BookEntry | null = null;
  pages: BookPage[] = [];
  loading = false;
  loadError = '';

  mode: ReaderMode = 'single';
  theme: ReaderTheme = 'paper';
  fontScale = 1;

  /** 1-indexed active page (in double mode, always the left-hand odd page). */
  currentPage = 1;
  jumpInput = '1';
  bookmarkedPage: number | null = null;

  private readonly isBrowser: boolean;

  constructor(
    private route: ActivatedRoute,
    @Inject(PLATFORM_ID) platformId: object
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam !== null) {
      const idx = Number(idParam);
      const found =
        !Number.isNaN(idx) && ALL_BOOKS[idx]
          ? ALL_BOOKS[idx]
          : ALL_BOOKS.find((b) => b.id === idParam) ?? null;
      if (found) {
        this.book = found;
        this.currentPage = 1;
        this.jumpInput = '1';
        this.bookmarkedPage = this.loadBookmark(found.id);
        if (found.chapters.length > 0) {
          this.pages = this.paginateBook(found);
        } else if (found.dataUrl && this.isBrowser) {
          void this.loadBookData(found);
        }
      }
    }
  }

  private async loadBookData(book: BookEntry): Promise<void> {
    if (!book.dataUrl) return;
    this.loading = true;
    this.loadError = '';
    try {
      const res = await fetch(book.dataUrl);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const payload = (await res.json()) as { chapters?: BookChapter[] };
      const populated: BookEntry = {
        ...book,
        chapters: Array.isArray(payload.chapters) ? payload.chapters : []
      };
      this.book = populated;
      this.pages = this.paginateBook(populated);
    } catch {
      this.loadError = 'Could not load book text.';
    } finally {
      this.loading = false;
    }
  }

  get totalPages(): number {
    return this.pages.length;
  }

  get visiblePages(): BookPage[] {
    if (this.pages.length === 0) return [];
    if (this.mode === 'single') {
      const page = this.pages[this.currentPage - 1];
      return page ? [page] : [];
    }
    if (this.mode === 'double') {
      const leftIndex = this.currentPage - 1;
      const result: BookPage[] = [];
      if (this.pages[leftIndex]) result.push(this.pages[leftIndex]);
      if (this.pages[leftIndex + 1]) result.push(this.pages[leftIndex + 1]);
      return result;
    }
    return this.pages;
  }

  get canGoPrev(): boolean {
    return this.currentPage > 1;
  }

  get canGoNext(): boolean {
    if (this.mode === 'double') {
      return this.currentPage + 2 <= this.totalPages;
    }
    return this.currentPage < this.totalPages;
  }

  get pageRangeLabel(): string {
    if (this.totalPages === 0) return '0 / 0';
    if (this.mode === 'double') {
      const right = Math.min(this.currentPage + 1, this.totalPages);
      return right > this.currentPage
        ? `Pages ${this.currentPage}–${right} of ${this.totalPages}`
        : `Page ${this.currentPage} of ${this.totalPages}`;
    }
    return `Page ${this.currentPage} of ${this.totalPages}`;
  }

  @HostListener('window:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent): void {
    if (this.mode === 'continuous' || this.totalPages === 0) return;
    const tag = (event.target as HTMLElement | null)?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

    if (event.key === 'ArrowRight') {
      event.preventDefault();
      this.nextPage();
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      this.prevPage();
    }
  }

  ngAfterViewInit(): void {
    if (!this.isBrowser) return;
    document.addEventListener('scroll', this.onScrollCapture, true);
  }

  ngOnDestroy(): void {
    if (!this.isBrowser) return;
    document.removeEventListener('scroll', this.onScrollCapture, true);
  }

  private readonly onScrollCapture = (): void => {
    this.updateActivePageFromScroll();
  };

  private updateActivePageFromScroll(): void {
    if (!this.isBrowser || this.mode !== 'continuous' || this.totalPages === 0) return;
    const sections = document.querySelectorAll<HTMLElement>('.continuous-page');
    if (sections.length === 0) return;

    const toolbar = document.querySelector<HTMLElement>('.reader-toolbar');
    const triggerY = toolbar ? toolbar.getBoundingClientRect().bottom + 80 : 240;
    let activePage = 1;
    for (let i = 0; i < sections.length; i++) {
      const sec = sections.item(i);
      const rect = sec.getBoundingClientRect();
      if (rect.top <= triggerY) {
        const match = sec.id.match(/^book-page-(\d+)$/);
        if (match) {
          activePage = parseInt(match[1], 10);
        }
      } else {
        break;
      }
    }

    if (activePage !== this.currentPage) {
      this.currentPage = activePage;
      this.jumpInput = String(activePage);
    }
  }

  setMode(nextMode: ReaderMode): void {
    this.mode = nextMode;
    if (nextMode === 'double' && this.currentPage % 2 === 0) {
      this.currentPage = Math.max(1, this.currentPage - 1);
    }
    this.jumpInput = String(this.currentPage);
    if (nextMode === 'continuous') {
      this.scrollToPageAnchor(this.currentPage);
    }
  }

  setTheme(nextTheme: ReaderTheme): void {
    this.theme = nextTheme;
  }

  adjustFont(delta: number): void {
    this.fontScale = Math.min(1.4, Math.max(0.8, +(this.fontScale + delta).toFixed(2)));
  }

  prevPage(): void {
    if (!this.canGoPrev) return;
    const step = this.mode === 'double' ? 2 : 1;
    this.currentPage = Math.max(1, this.currentPage - step);
    this.jumpInput = String(this.currentPage);
    this.scrollReaderTop();
  }

  nextPage(): void {
    if (!this.canGoNext) return;
    const step = this.mode === 'double' ? 2 : 1;
    const next = this.currentPage + step;
    this.currentPage = Math.min(this.totalPages, next);
    this.jumpInput = String(this.currentPage);
    this.scrollReaderTop();
  }

  setBookmark(): void {
    if (!this.book || this.totalPages === 0) return;
    this.bookmarkedPage = this.currentPage;
    if (!this.isBrowser) return;
    const key = `jays_book_bm_${this.book.id}`;
    try {
      localStorage.setItem(key, String(this.currentPage));
      return;
    } catch {
      // fallback to cookie
    }
    try {
      document.cookie = `${key}=${this.currentPage}; path=/; max-age=315360000; SameSite=Lax`;
    } catch {
      // ignore cookie errors
    }
  }

  jumpToBookmark(): void {
    if (!this.bookmarkedPage || this.totalPages === 0) return;
    this.jumpInput = String(this.bookmarkedPage);
    this.jumpToPage();
  }

  private loadBookmark(bookId: string): number | null {
    if (!this.isBrowser) return null;
    const key = `jays_book_bm_${bookId}`;
    try {
      const stored = localStorage.getItem(key);
      if (stored !== null) {
        const num = parseInt(stored, 10);
        return Number.isNaN(num) || num < 1 ? null : num;
      }
    } catch {
      // fallback to cookie
    }
    const prefix = `${key}=`;
    try {
      const match = document.cookie
        .split(';')
        .map((c) => c.trim())
        .find((c) => c.startsWith(prefix));
      if (!match) return null;
      const num = parseInt(match.slice(prefix.length), 10);
      if (Number.isNaN(num) || num < 1) return null;
      try {
        localStorage.setItem(key, String(num));
      } catch {
        // ignore storage errors
      }
      return num;
    } catch {
      return null;
    }
  }

  onJumpInput(event: Event): void {
    this.jumpInput = (event.target as HTMLInputElement | null)?.value ?? '';
  }

  jumpToPage(): void {
    if (this.totalPages === 0) return;
    const parsed = parseInt(this.jumpInput, 10);
    if (Number.isNaN(parsed)) {
      this.jumpInput = String(this.currentPage);
      return;
    }
    const clamped = Math.min(this.totalPages, Math.max(1, parsed));
    if (this.mode === 'double') {
      this.currentPage = clamped % 2 === 1 ? clamped : clamped - 1;
    } else {
      this.currentPage = clamped;
    }
    this.jumpInput = String(clamped);

    if (this.mode === 'continuous') {
      this.scrollToPageAnchor(clamped);
    } else {
      this.scrollReaderTop();
    }
  }

  private scrollReaderTop(): void {
    if (!this.isBrowser) return;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  private scrollToPageAnchor(pageNum: number): void {
    if (!this.isBrowser) return;
    setTimeout(() => {
      const el = document.getElementById(`book-page-${pageNum}`);
      el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  private paginateBook(book: BookEntry): BookPage[] {
    const pages: BookPage[] = [];

    for (const chapter of book.chapters) {
      let currentBlocks: BookPageBlock[] = [{ type: 'chapter', text: chapter.title }];
      let currentChars = chapter.title.length + 120;

      for (const paragraph of chapter.paragraphs) {
        const paraLen = paragraph.length;
        if (currentBlocks.length > 1 && currentChars + paraLen > TARGET_CHARS_PER_PAGE) {
          pages.push({
            pageNumber: pages.length + 1,
            chapterTitle: chapter.title,
            blocks: currentBlocks
          });
          currentBlocks = [];
          currentChars = 0;
        }
        currentBlocks.push({ type: 'paragraph', text: paragraph });
        currentChars += paraLen + 60;
      }

      if (currentBlocks.length > 0) {
        pages.push({
          pageNumber: pages.length + 1,
          chapterTitle: chapter.title,
          blocks: currentBlocks
        });
      }
    }

    return pages;
  }
}
