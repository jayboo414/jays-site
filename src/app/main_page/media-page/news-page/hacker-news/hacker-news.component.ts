import { Component, OnInit } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

export type HnFeed = 'topstories' | 'beststories' | 'newstories';

export interface HnStory {
  id: number;
  title: string;
  url?: string;
  by: string;
  score: number;
  time: number;
  descendants?: number;
  type: string;
}

const HN_API_BASE = 'https://hacker-news.firebaseio.com/v0';
const MAX_STORIES = 30;

@Component({
  selector: 'app-hacker-news',
  standalone: true,
  imports: [TranslatePipe],
  templateUrl: './hacker-news.component.html',
  styleUrl: './hacker-news.component.scss'
})
export class HackerNewsComponent implements OnInit {
  feed: HnFeed = 'topstories';
  stories: HnStory[] = [];
  loading = true;
  errorMessage = '';

  ngOnInit(): void {
    void this.loadFeed(this.feed);
  }

  selectFeed(next: HnFeed): void {
    if (this.feed === next && !this.errorMessage) return;
    this.feed = next;
    void this.loadFeed(next);
  }

  refresh(): void {
    void this.loadFeed(this.feed);
  }

  async loadFeed(feed: HnFeed): Promise<void> {
    this.loading = true;
    this.errorMessage = '';

    try {
      const idsRes = await fetch(`${HN_API_BASE}/${feed}.json`);
      if (!idsRes.ok) {
        throw new Error(`Hacker News API error (${idsRes.status}).`);
      }

      const ids = ((await idsRes.json()) as number[]).slice(0, MAX_STORIES);
      const items = await Promise.all(
        ids.map(async (id) => {
          const itemRes = await fetch(`${HN_API_BASE}/item/${id}.json`);
          if (!itemRes.ok) return null;
          return (await itemRes.json()) as HnStory | null;
        })
      );

      this.stories = items.filter((item): item is HnStory => Boolean(item && item.title));
    } catch (err) {
      this.errorMessage =
        err instanceof Error ? err.message : 'Failed to load Hacker News stories.';
      this.stories = [];
    } finally {
      this.loading = false;
    }
  }

  getStoryUrl(story: HnStory): string {
    return story.url || this.getDiscussionUrl(story.id);
  }

  getDiscussionUrl(id: number): string {
    return `https://news.ycombinator.com/item?id=${id}`;
  }

  getDomain(url?: string): string {
    if (!url) return 'news.ycombinator.com';
    try {
      return new URL(url).hostname.replace(/^www\./, '');
    } catch {
      return 'news.ycombinator.com';
    }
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
