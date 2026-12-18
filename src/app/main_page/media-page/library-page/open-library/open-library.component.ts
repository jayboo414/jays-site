import { Component, OnInit } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { AchievementsService } from '../../../../services/achievements.service';

export interface OpenLibraryBook {
  key: string;
  title: string;
  author: string;
  year: number | null;
  coverUrl: string | null;
  iaId: string | null;
  isPublicScan: boolean;
  openLibraryUrl: string;
}

interface OpenLibrarySearchDoc {
  key?: string;
  title?: string;
  author_name?: string[];
  first_publish_year?: number;
  cover_i?: number;
  ia?: string[];
  public_scan_b?: boolean;
  ebook_access?: string;
}

@Component({
  selector: 'app-open-library',
  standalone: true,
  imports: [],
  templateUrl: './open-library.component.html',
  styleUrl: './open-library.component.scss'
})
export class OpenLibraryComponent implements OnInit {
  readonly quickTopics = ['Classic Literature', 'Science Fiction', 'Philosophy', 'Mystery', 'History'];

  query = 'Classic Literature';
  fullBooksOnly = true;
  books: OpenLibraryBook[] = [];
  loading = false;
  errorMessage = '';

  activeBook: OpenLibraryBook | null = null;
  readerUrl: SafeResourceUrl | null = null;

  constructor(
    private sanitizer: DomSanitizer,
    private achievements: AchievementsService
  ) {}

  ngOnInit(): void {
    void this.search(this.query);
  }

  onSearchSubmit(event: Event, inputValue: string): void {
    event.preventDefault();
    const trimmed = inputValue.trim();
    if (!trimmed) return;
    this.query = trimmed;
    void this.search(trimmed);
  }

  selectTopic(topic: string): void {
    this.query = topic;
    void this.search(topic);
  }

  toggleFullBooksOnly(): void {
    this.fullBooksOnly = !this.fullBooksOnly;
    void this.search(this.query);
  }

  openReader(book: OpenLibraryBook): void {
    if (!book.isPublicScan || !book.iaId) return;
    this.achievements.trackEvent('reader');
    this.activeBook = book;
    this.readerUrl = this.sanitizer.bypassSecurityTrustResourceUrl(
      `https://archive.org/embed/${encodeURIComponent(book.iaId)}`
    );
  }

  closeReader(): void {
    this.activeBook = null;
    this.readerUrl = null;
  }

  async search(term: string): Promise<void> {
    this.loading = true;
    this.errorMessage = '';

    try {
      const q = this.fullBooksOnly ? `${term} ebook_access:public` : term;
      const params = new URLSearchParams({
        q,
        limit: '24',
        fields: 'key,title,author_name,first_publish_year,cover_i,ia,public_scan_b,ebook_access'
      });

      const res = await fetch(`https://openlibrary.org/search.json?${params.toString()}`);
      if (!res.ok) {
        throw new Error(`Open Library API error (${res.status}).`);
      }

      const data = (await res.json()) as { docs?: OpenLibrarySearchDoc[] };
      const mapped = (data.docs ?? []).map(doc => {
        const key = doc.key || '';
        const iaId = doc.ia?.[0] ?? null;
        const isPublicScan = doc.public_scan_b === true && doc.ebook_access === 'public' && !!iaId;
        return {
          key,
          title: doc.title || 'Untitled',
          author: doc.author_name?.[0] || 'Unknown Author',
          year: doc.first_publish_year ?? null,
          coverUrl: doc.cover_i
            ? `https://covers.openlibrary.org/b/id/${doc.cover_i}-L.jpg`
            : null,
          iaId,
          isPublicScan,
          openLibraryUrl: `https://openlibrary.org${key}`
        };
      });

      this.books = this.fullBooksOnly ? mapped.filter(b => b.isPublicScan) : mapped;
    } catch (err) {
      this.errorMessage =
        err instanceof Error ? err.message : 'Unable to fetch books from Open Library.';
    } finally {
      this.loading = false;
    }
  }
}
