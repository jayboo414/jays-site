import { Component, OnInit } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';

export interface GutendexBook {
  id: number;
  title: string;
  author: string;
  summary: string;
  coverUrl: string | null;
  htmlUrl: string | null;
  epubUrl: string | null;
  textUrl: string | null;
}

interface GutendexApiResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: Array<{
    id: number;
    title?: string;
    authors?: Array<{ name?: string }>;
    summaries?: string[];
    formats?: Record<string, string>;
  }>;
}

@Component({
  selector: 'app-gutendex',
  standalone: true,
  imports: [],
  templateUrl: './gutendex.component.html',
  styleUrl: './gutendex.component.scss'
})
export class GutendexComponent implements OnInit {
  readonly quickTopics = ['Alice', 'Frankenstein', 'Sherlock', 'Shakespeare', 'Philosophy', 'History'];

  selectedTopic = 'Alice';
  searchQuery = '';
  books: GutendexBook[] = [];
  nextUrl: string | null = null;
  prevUrl: string | null = null;
  loading = false;
  errorMessage = '';

  activeBook: GutendexBook | null = null;
  readerUrl: SafeResourceUrl | null = null;

  private loadVersion = 0;
  private activeController: AbortController | null = null;

  constructor(private sanitizer: DomSanitizer) {}

  ngOnInit(): void {
    void this.fetchUrl('https://gutendex.com/books/?search=alice');
  }

  onSearchSubmit(event: Event, value: string): void {
    event.preventDefault();
    const trimmed = value.trim();
    this.searchQuery = trimmed;
    this.selectedTopic = '';
    const url = trimmed
      ? `https://gutendex.com/books/?search=${encodeURIComponent(trimmed)}`
      : 'https://gutendex.com/books/?search=alice';
    void this.fetchUrl(url);
  }

  selectTopic(topic: string): void {
    this.selectedTopic = topic;
    this.searchQuery = '';
    const url = `https://gutendex.com/books/?search=${encodeURIComponent(topic)}`;
    void this.fetchUrl(url);
  }

  loadPage(url: string | null): void {
    if (!url) return;
    void this.fetchUrl(url);
  }

  openReader(book: GutendexBook): void {
    const targetUrl = book.htmlUrl || `https://www.gutenberg.org/ebooks/${book.id}.html.images`;
    this.activeBook = book;
    this.readerUrl = this.sanitizer.bypassSecurityTrustResourceUrl(targetUrl);
  }

  closeReader(): void {
    this.activeBook = null;
    this.readerUrl = null;
  }

  async fetchUrl(url: string): Promise<void> {
    const version = ++this.loadVersion;
    this.activeController?.abort();
    const controller = new AbortController();
    this.activeController = controller;
    const timeoutId = setTimeout(() => controller.abort(), 25000);

    this.loading = true;
    this.errorMessage = '';

    try {
      const res = await fetch(url, { signal: controller.signal });
      if (version !== this.loadVersion) return;
      if (!res.ok) {
        throw new Error(`Gutendex API error (${res.status}).`);
      }

      const data = (await res.json()) as GutendexApiResponse;
      if (version !== this.loadVersion) return;

      this.nextUrl = data.next;
      this.prevUrl = data.previous;

      this.books = (data.results ?? []).map(item => {
        const formats = item.formats ?? {};
        const htmlUrl =
          formats['text/html'] ||
          formats['text/html; charset=utf-8'] ||
          `https://www.gutenberg.org/ebooks/${item.id}.html.images`;
        const textUrl =
          formats['text/plain; charset=utf-8'] ||
          formats['text/plain; charset=us-ascii'] ||
          formats['text/plain'] ||
          null;

        return {
          id: item.id,
          title: item.title || 'Untitled',
          author: item.authors?.[0]?.name || 'Unknown Author',
          summary: item.summaries?.[0] || '',
          coverUrl: formats['image/jpeg'] || null,
          htmlUrl,
          epubUrl: formats['application/epub+zip'] || null,
          textUrl
        };
      });
    } catch (err) {
      if (version !== this.loadVersion) return;
      if (err instanceof DOMException && err.name === 'AbortError') {
        this.errorMessage =
          'Gutendex is taking too long to respond. Tap Retry or try searching for a title.';
      } else {
        this.errorMessage =
          err instanceof Error ? err.message : 'Unable to fetch books from Gutendex.';
      }
    } finally {
      clearTimeout(timeoutId);
      if (version === this.loadVersion) {
        this.loading = false;
      }
    }
  }
}
