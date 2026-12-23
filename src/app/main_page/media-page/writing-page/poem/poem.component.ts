import { isPlatformBrowser } from '@angular/common';
import { Component, Inject, Input, OnInit, PLATFORM_ID } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { POEMS } from '../poems-page/poems-page.component';
import { SHAKESPEARE_POEMS } from '../poems-page/shakespeare-poems.data';

const ALL_POEMS = [...POEMS, ...SHAKESPEARE_POEMS];

@Component({
  selector: 'app-poem',
  standalone: true,
  imports: [],
  templateUrl: './poem.component.html',
  styleUrl: './poem.component.scss'
})
export class PoemComponent implements OnInit {
  @Input() title: string = '';
  @Input() author: string = '';
  @Input() date: string = '';
  @Input() lines: string[] = [];
  @Input() externalUrl?: string;
  @Input() externalSource?: string;
  loading = false;
  loadError = '';
  private readonly isBrowser: boolean;

  constructor(
    private route: ActivatedRoute,
    @Inject(PLATFORM_ID) platformId: object
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id !== null) {
      const poem = ALL_POEMS[Number(id)];
      if (poem) {
        this.title = poem.title;
        this.author = poem.author;
        this.date = poem.date;
        this.lines = poem.lines;
        this.externalUrl = poem.externalUrl;
        this.externalSource = poem.externalSource;
        if (this.lines.length === 0 && !this.externalUrl && poem.dataUrl && this.isBrowser) {
          void this.loadPoemLines(poem.dataUrl);
        }
      }
    }
  }

  private async loadPoemLines(dataUrl: string): Promise<void> {
    this.loading = true;
    this.loadError = '';
    try {
      const res = await fetch(dataUrl);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const payload = (await res.json()) as { lines?: string[] };
      this.lines = Array.isArray(payload.lines) ? payload.lines : [];
    } catch {
      this.loadError = 'Could not load poem text.';
    } finally {
      this.loading = false;
    }
  }
}
