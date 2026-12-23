import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';

export type NewsSourceKey = 'all' | 'bbc' | 'nyt' | 'npr';

interface NewsSourceConfig {
  key: Exclude<NewsSourceKey, 'all'>;
  name: string;
  subtitle: string;
  rssUrl: string;
  badgeColor: string;
}

export interface RssArticle {
  title: string;
  link: string;
  pubDate: string;
  timestampMs: number;
  description: string;
  thumbnail?: string;
  sourceName: string;
  badgeColor: string;
}

interface Rss2JsonResponse {
  status?: string;
  items?: Array<{
    title?: string;
    link?: string;
    pubDate?: string;
    description?: string;
    thumbnail?: string;
    enclosure?: { link?: string };
  }>;
}

const SOURCES: Record<Exclude<NewsSourceKey, 'all'>, NewsSourceConfig> = {
  bbc: {
    key: 'bbc',
    name: 'BBC News (World)',
    subtitle: 'Global breaking news & world reporting from BBC',
    rssUrl: 'https://feeds.bbci.co.uk/news/world/rss.xml',
    badgeColor: '#b91c1c'
  },
  nyt: {
    key: 'nyt',
    name: 'The New York Times',
    subtitle: 'Top stories from The New York Times',
    rssUrl: 'https://rss.nytimes.com/services/xml/rss/nyt/HomePage.xml',
    badgeColor: '#111827'
  },
  npr: {
    key: 'npr',
    name: 'NPR News',
    subtitle: 'National & international stories from NPR',
    rssUrl: 'https://feeds.npr.org/1001/rss.xml',
    badgeColor: '#1d4ed8'
  }
};

@Component({
  selector: 'app-rss-news',
  standalone: true,
  imports: [TranslatePipe],
  templateUrl: './rss-news.component.html',
  styleUrl: './rss-news.component.scss'
})
export class RssNewsComponent implements OnInit {
  readonly sourceList = Object.values(SOURCES);
  selectedSource: NewsSourceKey = 'bbc';
  articles: RssArticle[] = [];
  loading = true;
  errorMessage = '';

  constructor(private route: ActivatedRoute) {}

  ngOnInit(): void {
    const dataSource = this.route.snapshot.data['source'] as NewsSourceKey | undefined;
    this.selectedSource = dataSource ?? 'all';
    void this.loadArticles();
  }

  get headerTitle(): string {
    if (this.selectedSource === 'all') return 'WORLD & TOP NEWS';
    return SOURCES[this.selectedSource].name.toUpperCase();
  }

  get headerSubtitle(): string {
    if (this.selectedSource === 'all') {
      return 'Aggregated live RSS from BBC News, The New York Times & NPR';
    }
    return SOURCES[this.selectedSource].subtitle;
  }

  selectSource(next: NewsSourceKey): void {
    if (this.selectedSource === next && !this.errorMessage) return;
    this.selectedSource = next;
    void this.loadArticles();
  }

  refresh(): void {
    void this.loadArticles();
  }

  async loadArticles(): Promise<void> {
    this.loading = true;
    this.errorMessage = '';

    const targets =
      this.selectedSource === 'all'
        ? this.sourceList
        : [SOURCES[this.selectedSource]];

    try {
      const results = await Promise.all(targets.map((src) => this.fetchSource(src)));
      this.articles = results
        .flat()
        .sort((a, b) => b.timestampMs - a.timestampMs);
    } catch (err) {
      this.errorMessage =
        err instanceof Error ? err.message : 'Failed to load news feed.';
      this.articles = [];
    } finally {
      this.loading = false;
    }
  }

  private async fetchSource(src: NewsSourceConfig): Promise<RssArticle[]> {
    const apiUrl = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(src.rssUrl)}`;
    const res = await fetch(apiUrl);
    if (!res.ok) {
      throw new Error(`${src.name} feed error (${res.status}).`);
    }
    const json = (await res.json()) as Rss2JsonResponse;
    if (json.status !== 'ok' || !json.items) {
      throw new Error(`Could not parse ${src.name} RSS feed.`);
    }

    return json.items
      .filter((item) => Boolean(item.title && item.link))
      .map((item) => {
        const cleanDesc = (item.description || '')
          .replace(/<[^>]+>/g, ' ')
          .replace(/\s+/g, ' ')
          .trim();
        const ms = item.pubDate
          ? Date.parse(item.pubDate.replace(' ', 'T') + (item.pubDate.includes('T') ? '' : 'Z'))
          : Date.now();
        const thumb = item.thumbnail || item.enclosure?.link;

        return {
          title: item.title!,
          link: item.link!,
          pubDate: item.pubDate || '',
          timestampMs: Number.isNaN(ms) ? Date.now() : ms,
          description: cleanDesc,
          thumbnail: thumb && thumb.startsWith('http') ? thumb : undefined,
          sourceName: src.name,
          badgeColor: src.badgeColor
        };
      });
  }

  formatTimeAgo(ms: number): string {
    const diffSec = Math.max(0, Math.floor((Date.now() - ms) / 1000));
    if (diffSec < 60) return 'just now';
    const mins = Math.floor(diffSec / 60);
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  }
}
