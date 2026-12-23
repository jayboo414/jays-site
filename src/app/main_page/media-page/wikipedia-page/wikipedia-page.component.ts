import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';

interface WikiSection {
  title: string;
  level: number;
  paragraphs: string[];
}

interface WikiRevisionsResponse {
  query?: {
    normalized?: Array<{ from: string; to: string }>;
    redirects?: Array<{ from: string; to: string }>;
    pages?: Record<
      string,
      {
        pageid?: number;
        title?: string;
        missing?: string;
        revisions?: Array<{
          '*'?: string;
          slots?: { main?: { '*'?: string; content?: string } };
        }>;
      }
    >;
  };
}

@Component({
  selector: 'app-wikipedia-page',
  standalone: true,
  imports: [FormsModule, TranslatePipe],
  templateUrl: './wikipedia-page.component.html',
  styleUrl: './wikipedia-page.component.scss'
})
export class WikipediaPageComponent implements OnInit {
  query = 'Faith';
  articleTitle = '';
  sections: WikiSection[] = [];
  rawWikitext = '';
  showRaw = false;
  loading = false;
  errorMessage = '';
  searchSuggestions: string[] = [];

  readonly quickTopics = [
    'Faith',
    'Polar bear jail',
    'The Beatles',
    'Common misconceptions',
    'Salt',
    'Dancing Plague of 1518'
  ];

  get articleUrl(): string {
    return `https://en.wikipedia.org/wiki/${encodeURIComponent(this.articleTitle.replace(/ /g, '_'))}`;
  }

  ngOnInit(): void {
    void this.fetchArticle('Faith');
  }

  onSearchSubmit(event: Event): void {
    event.preventDefault();
    const trimmed = this.query.trim();
    if (!trimmed) return;
    void this.fetchArticle(trimmed);
  }

  selectTopic(topic: string): void {
    this.query = topic;
    void this.fetchArticle(topic);
  }

  async fetchArticle(rawTitle: string): Promise<void> {
    const normalized = rawTitle.trim().replace(/\s+/g, '_');
    if (!normalized) return;

    this.loading = true;
    this.errorMessage = '';
    this.searchSuggestions = [];

    try {
      const apiUrl =
        `https://en.wikipedia.org/w/api.php?action=query&prop=revisions` +
        `&titles=${encodeURIComponent(normalized)}&rvprop=content&format=json&origin=*&redirects=1`;

      const res = await fetch(apiUrl);
      if (!res.ok) {
        throw new Error(`Wikipedia API error (${res.status}).`);
      }

      const data = (await res.json()) as WikiRevisionsResponse;
      const pages = data.query?.pages;
      if (!pages) {
        throw new Error('No page data returned by Wikipedia.');
      }

      const page = Object.values(pages)[0];
      if (!page || page.missing !== undefined || !page.revisions?.length) {
        await this.loadSuggestions(rawTitle);
        this.articleTitle = rawTitle;
        this.sections = [];
        this.rawWikitext = '';
        this.errorMessage = `No exact Wikipedia article found for "${rawTitle}".`;
        return;
      }

      const rev = page.revisions[0];
      const wikitext = rev['*'] ?? rev.slots?.main?.['*'] ?? rev.slots?.main?.content ?? '';

      this.articleTitle = page.title || rawTitle.replace(/_/g, ' ');
      this.query = this.articleTitle;
      this.rawWikitext = wikitext;
      this.sections = this.parseWikitext(wikitext);
    } catch (err) {
      this.errorMessage =
        err instanceof Error ? err.message : 'Failed to fetch Wikipedia article.';
      this.sections = [];
      this.rawWikitext = '';
    } finally {
      this.loading = false;
    }
  }

  private async loadSuggestions(term: string): Promise<void> {
    try {
      const url =
        `https://en.wikipedia.org/w/api.php?action=opensearch&search=${encodeURIComponent(term)}` +
        `&limit=6&namespace=0&format=json&origin=*`;
      const res = await fetch(url);
      if (!res.ok) return;
      const data = (await res.json()) as [string, string[]];
      if (Array.isArray(data?.[1])) {
        this.searchSuggestions = data[1];
      }
    } catch {
      // Ignore suggestion fetch failures
    }
  }

  private parseWikitext(wikitext: string): WikiSection[] {
    let text = wikitext;

    // Remove HTML comments and <ref>...</ref> tags
    text = text.replace(/<!--[\s\S]*?-->/g, '');
    text = text.replace(/<ref\b[^>]*>[\s\S]*?<\/ref>/gi, '');
    text = text.replace(/<ref\b[^>]*\/>/gi, '');

    // Strip nested {{...}} templates (infoboxes, cite templates, etc.)
    for (let pass = 0; pass < 8; pass++) {
      const next = text.replace(/\{\{[^{}]*\}\}/g, '');
      if (next === text) break;
      text = next;
    }

    // Remove table blocks {| ... |}
    text = text.replace(/\{\|[\s\S]*?\|\}/g, '');

    // Remove File/Image/Category links
    text = text.replace(/\[\[(?:File|Image|Category):[^\]]+\]\]/gi, '');

    // Convert [[Target|Label]] -> Label and [[Target]] -> Target
    text = text.replace(/\[\[[^\]|]+\|([^\]]+)\]\]/g, '$1');
    text = text.replace(/\[\[([^\]]+)\]\]/g, '$1');

    // Convert external links [https://... Label] -> Label
    text = text.replace(/\[https?:\/\/[^\s\]]+\s+([^\]]+)\]/g, '$1');
    text = text.replace(/\[https?:\/\/[^\]]+\]/g, '');

    // Strip bold/italic quotes & simple HTML tags
    text = text.replace(/'''?/g, '');
    text = text.replace(/<\/?[a-z][^>]*>/gi, '');

    const lines = text.split('\n');
    const sections: WikiSection[] = [];
    let current: WikiSection = { title: 'Overview', level: 2, paragraphs: [] };
    let buffer: string[] = [];

    const flushBuffer = () => {
      const joined = buffer.join(' ').replace(/\s+/g, ' ').trim();
      if (joined) {
        current.paragraphs.push(joined);
      }
      buffer = [];
    };

    for (const rawLine of lines) {
      const line = rawLine.trim();
      const headingMatch = line.match(/^(={2,5})\s*(.+?)\s*\1$/);
      if (headingMatch) {
        flushBuffer();
        if (current.paragraphs.length > 0) {
          sections.push(current);
        }
        const headingTitle = headingMatch[2].trim();
        if (/^(references|external links|see also|further reading|notes)$/i.test(headingTitle)) {
          // Stop before reference/link boilerplate sections
          current = { title: '', level: 2, paragraphs: [] };
          break;
        }
        current = {
          title: headingTitle,
          level: headingMatch[1].length,
          paragraphs: []
        };
        continue;
      }

      if (!line) {
        flushBuffer();
        continue;
      }

      if (line.startsWith('*') || line.startsWith('#')) {
        flushBuffer();
        const bullet = line.replace(/^[*#:\s]+/, '').trim();
        if (bullet) {
          current.paragraphs.push(`• ${bullet}`);
        }
        continue;
      }

      buffer.push(line);
    }

    flushBuffer();
    if (current.title && current.paragraphs.length > 0) {
      sections.push(current);
    }

    return sections;
  }
}
