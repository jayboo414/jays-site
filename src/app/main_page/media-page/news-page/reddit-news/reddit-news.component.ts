import { Component, OnInit } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

export type RedditSort = 'hot' | 'top' | 'new';

export interface RedditPost {
  id: string;
  title: string;
  url: string;
  permalink: string;
  subreddit: string;
  author: string;
  score?: number;
  num_comments?: number;
  created_utc: number;
  domain: string;
  thumbnail?: string;
  stickied?: boolean;
}

interface Rss2JsonResponse {
  status?: string;
  items?: Array<{
    title?: string;
    pubDate?: string;
    link?: string;
    guid?: string;
    author?: string;
    thumbnail?: string;
    description?: string;
  }>;
}

interface PullPushResponse {
  data?: RedditPost[];
}

interface SubredditOption {
  label: string;
  path: string;
}

@Component({
  selector: 'app-reddit-news',
  standalone: true,
  imports: [TranslatePipe],
  templateUrl: './reddit-news.component.html',
  styleUrl: './reddit-news.component.scss'
})
export class RedditNewsComponent implements OnInit {
  readonly subreddits: SubredditOption[] = [
    { label: 'All Top News', path: 'news+worldnews+technology+science+business' },
    { label: 'r/news', path: 'news' },
    { label: 'r/worldnews', path: 'worldnews' },
    { label: 'r/technology', path: 'technology' },
    { label: 'r/science', path: 'science' },
    { label: 'r/business', path: 'business' },
    { label: 'r/upliftingnews', path: 'UpliftingNews' }
  ];

  selectedSub = this.subreddits[0];
  sort: RedditSort = 'hot';
  posts: RedditPost[] = [];
  loading = true;
  errorMessage = '';

  ngOnInit(): void {
    void this.loadPosts();
  }

  selectSubreddit(sub: SubredditOption): void {
    if (this.selectedSub.path === sub.path && !this.errorMessage) return;
    this.selectedSub = sub;
    void this.loadPosts();
  }

  selectSort(next: RedditSort): void {
    if (this.sort === next && !this.errorMessage) return;
    this.sort = next;
    void this.loadPosts();
  }

  refresh(): void {
    void this.loadPosts();
  }

  async loadPosts(): Promise<void> {
    this.loading = true;
    this.errorMessage = '';

    const tParam = this.sort === 'top' ? '?t=day' : '';
    const rssUrl = `https://www.reddit.com/r/${this.selectedSub.path}/${this.sort}.rss${tParam}`;

    try {
      this.posts = await this.fetchViaRss2Json(rssUrl);
    } catch {
      try {
        this.posts = await this.fetchViaPullPush();
      } catch (err) {
        this.errorMessage =
          err instanceof Error ? err.message : 'Failed to load Reddit news.';
        this.posts = [];
      }
    } finally {
      this.loading = false;
    }
  }

  private async fetchViaRss2Json(rssUrl: string): Promise<RedditPost[]> {
    const apiUrl = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(rssUrl)}`;
    const res = await fetch(apiUrl);
    if (!res.ok) {
      throw new Error(`Reddit RSS feed error (${res.status}).`);
    }
    const json = (await res.json()) as Rss2JsonResponse;
    if (json.status !== 'ok' || !json.items?.length) {
      throw new Error('No Reddit articles returned.');
    }

    return json.items.map((item, idx) => {
      const threadLink = item.link || '';
      const permalink = threadLink.replace(/^https?:\/\/(?:www\.)?reddit\.com/, '');
      const subMatch = permalink.match(/\/r\/([^/]+)/i);
      const extMatch = item.description?.match(/href="(https?:\/\/[^"]+)"[^>]*>\[link\]/i);
      const articleUrl = extMatch?.[1] || threadLink;
      const author = (item.author || 'unknown').replace(/^\/?u\//, '');
      const parsedMs = item.pubDate ? Date.parse(item.pubDate.replace(' ', 'T') + 'Z') : Date.now();

      return {
        id: item.guid || `${idx}-${threadLink}`,
        title: item.title || 'Untitled',
        url: articleUrl,
        permalink,
        subreddit: subMatch?.[1] || this.selectedSub.path.split('+')[0],
        author,
        created_utc: Math.floor((Number.isNaN(parsedMs) ? Date.now() : parsedMs) / 1000),
        domain: this.extractDomain(articleUrl),
        thumbnail: item.thumbnail || undefined
      };
    });
  }

  private async fetchViaPullPush(): Promise<RedditPost[]> {
    const sub = this.selectedSub.path.split('+')[0];
    const sortType = this.sort === 'top' ? 'score' : 'created_utc';
    const url = `https://api.pullpush.io/reddit/search/submission/?subreddit=${encodeURIComponent(sub)}&sort=desc&sort_type=${sortType}&size=25`;
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`Reddit archive error (${res.status}).`);
    }
    const json = (await res.json()) as PullPushResponse;
    return (json.data ?? []).filter((p) => Boolean(p && p.title && !p.stickied));
  }

  private extractDomain(url: string): string {
    try {
      return new URL(url).hostname.replace(/^www\./, '');
    } catch {
      return 'reddit.com';
    }
  }

  getThreadUrl(permalink: string): string {
    return `https://www.reddit.com${permalink}`;
  }

  hasThumbnail(post: RedditPost): boolean {
    return Boolean(post.thumbnail && post.thumbnail.startsWith('http'));
  }

  formatTimeAgo(unixSeconds: number): string {
    const diffSec = Math.max(0, Math.floor(Date.now() / 1000) - unixSeconds);
    if (diffSec < 60) return 'just now';
    const mins = Math.floor(diffSec / 60);
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  }
}
