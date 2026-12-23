import { Component, OnDestroy } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { BreadcrumbService } from '../../../services/breadcrumb.service';

export interface ExternalLinkItem {
  url: string;
  description: string;
}

export interface LinkFolder {
  id: string;
  name: string;
  links: ExternalLinkItem[];
}

export const LINK_FOLDERS: LinkFolder[] = [
  {
    id: 'coding',
    name: 'Coding',
    links: [
      { url: 'https://github.com', description: 'Code hosting, repositories, and open-source collaboration.' },
      { url: 'https://developer.mozilla.org', description: 'Web development documentation for HTML, CSS, and JavaScript.' },
      { url: 'https://stackoverflow.com', description: 'Programming Q&A community for troubleshooting code.' }
    ]
  },
  {
    id: 'social-media',
    name: 'Social Media',
    links: [
      { url: 'https://www.instagram.com', description: 'Photo and short-form video sharing platform.' },
      { url: 'https://www.reddit.com', description: 'Topic-based discussion forums and communities.' },
      { url: 'https://www.youtube.com', description: 'Video streaming and creator channels.' }
    ]
  },
  {
    id: 'news',
    name: 'News',
    links: [
      { url: 'https://apnews.com', description: 'Independent global news reporting.' },
      { url: 'https://www.bbc.com/news', description: 'International headlines and world coverage.' },
      { url: 'https://news.ycombinator.com', description: 'Tech, startup, and software engineering news feed.' }
    ]
  },
  {
    id: 'games',
    name: 'Games',
    links: [
      { url: 'https://store.steampowered.com', description: 'PC gaming storefront and community hub.' },
      { url: 'https://itch.io', description: 'Independent games marketplace and game jams.' },
      { url: 'https://lichess.org', description: 'Free, open-source online chess server.' }
    ]
  }
];

@Component({
  selector: 'app-links-page',
  standalone: true,
  imports: [TranslatePipe],
  templateUrl: './links-page.component.html',
  styleUrl: './links-page.component.scss'
})
export class LinksPageComponent implements OnDestroy {
  readonly folders = LINK_FOLDERS;
  activeFolder: LinkFolder | null = null;

  constructor(private breadcrumbs: BreadcrumbService) {}

  ngOnDestroy(): void {
    this.breadcrumbs.clearSubPath();
  }

  openFolder(folder: LinkFolder): void {
    this.activeFolder = folder;
    this.breadcrumbs.setSubPath([{ label: folder.name, link: '/links' }]);
  }

  closeFolder(): void {
    this.activeFolder = null;
    this.breadcrumbs.clearSubPath();
  }

  descKey(url: string): string {
    return url.replace(/^https?:\/\//, '').replace(/[^a-zA-Z0-9]+/g, '_').replace(/^_|_$/g, '');
  }
}
