import { AfterViewInit, Component, ElementRef, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NavTheme, UserDataService } from '../../../services/user-data.service';

interface TreeNode {
  label: string;
  route: string;
  children?: TreeNode[];
}

interface PositionedNode {
  label: string;
  route: string;
  x: number;
  y: number;
  parentX?: number;
  parentY?: number;
}

@Component({
  selector: 'app-about-site',
  standalone: true,
  templateUrl: './about-site.component.html',
  styleUrl: './about-site.component.scss'
})
export class AboutSiteComponent implements AfterViewInit {
  @ViewChild('sitemapContainer') sitemapContainer?: ElementRef<HTMLDivElement>;
  activeTab: 'sitemap' | 'info' | 'patch-notes' | 'settings' = 'sitemap';
  patchNotes = 'Patch notes coming soon...';
  cookieMessage = 'This site stores data like game highscores, visited pages, notes, and calender entries in your cookies. No data is collected. Disable cookies on this site to opt out.';
  cookiesCleared = false;
  showResetConfirm = false;

  readonly siteTree: TreeNode = {
    label: 'Home',
    route: '/',
    children: [
      {
        label: 'About',
        route: '/about',
        children: [
          { label: 'About Jay', route: '/about/jay' },
          { label: 'About The Site', route: '/about/site' }
        ]
      },
      { label: 'Finance', route: '/finance' },
      {
        label: 'Media',
        route: '/media',
        children: [
          {
            label: 'Animation',
            route: '/animation',
            children: [
              { label: 'Aquarium', route: '/animation/aquarium' },
              { label: 'Circus', route: '/animation/circus' },
              { label: 'Conway', route: '/animation/conway' },
              { label: 'Cyber', route: '/animation/cyber' },
              { label: 'Eyeball', route: '/animation/eyeball' },
              { label: 'Farm', route: '/animation/farm' },
              { label: 'Fire', route: '/animation/fire' },
              { label: 'Flower', route: '/animation/flower' },
              { label: 'Galaxy', route: '/animation/galaxy' },
              { label: 'Loading', route: '/animation/loading' },
              { label: 'Marble Run', route: '/animation/marble-run' },
              { label: 'Mesh', route: '/animation/mesh' },
              { label: 'Neon', route: '/animation/neon' },
              { label: 'Rain', route: '/animation/rain' },
              { label: 'Savanna', route: '/animation/savanna' },
              { label: 'Snowy Cabin', route: '/animation/snowy-cabin' },
              { label: 'Village', route: '/animation/village' }
            ]
          },
          {
            label: 'Faith',
            route: '/faith',
            children: [
              { label: 'Astrology', route: '/faith/astrology' },
              { label: 'Buddhism', route: '/faith/buddhism' },
              { label: 'Christianity', route: '/faith/christianity' },
              { label: 'Hinduism', route: '/faith/hinduism' },
              { label: 'Islam', route: '/faith/islam' },
              { label: 'Judaism', route: '/faith/judaism' },
              { label: 'Tarot', route: '/faith/tarot' }
            ]
          },
          {
            label: 'Games',
            route: '/games',
            children: [
              {
                label: 'Arcade',
                route: '/games/arcade',
                children: [
                  { label: 'Block Drop', route: '/games/block-drop' },
                  { label: 'Match', route: '/games/match' },
                  { label: 'Paint', route: '/games/paint' },
                  { label: 'Penguin Fly', route: '/games/penguin-fly' },
                  { label: 'Snake', route: '/games/snake' },
                  { label: 'Sushi Maze', route: '/games/sushi-maze' },
                  { label: 'Penguin Slide', route: '/games/penguin-slide' },
                  { label: 'Tower Defense', route: '/games/tower-defense' }
                ]
              },
              {
                label: 'Brain',
                route: '/games/brain',
                children: [
                  { label: '2048', route: '/games/2048' },
                  { label: 'Country Guesser', route: '/games/country-guesser' },
                  { label: 'Math', route: '/games/math' },
                  { label: 'Matching', route: '/games/matching' },
                  { label: 'Memory', route: '/games/memory' },
                  { label: 'Minesweeper', route: '/games/minesweeper' },
                  { label: 'Reaction', route: '/games/reaction' },
                  { label: 'State Guesser', route: '/games/state-guesser' },
                  { label: 'Sudoku', route: '/games/sudoku' },
                  { label: 'Word Guesser', route: '/games/word-guesser' }
                ]
              },
              {
                label: 'Casino',
                route: '/games/casino',
                children: [
                  { label: 'Blackjack', route: '/games/blackjack' },
                  { label: 'Coin Flip', route: '/games/coin-flip' },
                  { label: 'Dice', route: '/games/dice' },
                  { label: 'Lottery', route: '/games/lottery' },
                  { label: 'Roulette', route: '/games/roulette' },
                  { label: 'Slot Machine', route: '/games/slot-machine' },
                  { label: 'Solitaire', route: '/games/solitaire' }
                ]
              },
              {
                label: 'Multiplayer',
                route: '/games/multiplayer',
                children: [
                  { label: '8-Ball Pool', route: '/games/8-ball-pool' },
                  { label: 'Chess', route: '/games/chess' },
                  { label: 'Connect 4', route: '/games/connect-4' },
                  { label: 'Mancala', route: '/games/mancala' },
                  { label: 'Racing', route: '/games/racing' },
                  { label: 'Shootout', route: '/games/shootout' },
                  { label: 'Summoner', route: '/games/summoner' },
                  { label: 'Tic-Tac-Toe', route: '/games/tic-tac-toe' }
                ]
              }
            ]
          },
          { label: 'Music', route: '/music' },
          {
            label: 'Photos',
            route: '/photos',
            children: [
              { label: 'Art', route: '/photos/art' },
              { label: 'Buildings', route: '/photos/buildings' },
              { label: 'Flowers', route: '/photos/flowers' }
            ]
          },
          {
            label: 'Writing',
            route: '/writing',
            children: [
              { label: 'Articles', route: '/writing/articles' },
              { label: 'Poems', route: '/writing/poems' },
              { label: 'Quotes', route: '/writing/quotes' },
              { label: 'Short Stories', route: '/writing/short-stories' }
            ]
          }
        ]
      },
      {
        label: 'Misc',
        route: '/misc',
        children: [
          { label: 'Calculator', route: '/misc/calculator' },
          { label: 'Calendar', route: '/misc/calendar' },
          { label: 'Clock', route: '/misc/clock' },
          { label: 'Conversions', route: '/misc/conversions' },
          { label: 'Dictionary', route: '/misc/dictionary' },
          {
            label: 'Map',
            route: '/map',
            children: [
              { label: 'LeafletJS', route: '/map/leafletjs' },
              { label: 'NYC Subway', route: '/map/nyc-subway' },
              {
                label: 'Space',
                route: '/map/solar-system',
                children: [
                  { label: 'Globe', route: '/map/globe-amcharts' },
                  { label: 'Jupiter', route: '/map/solar-system/jupiter' },
                  { label: 'Mars', route: '/map/solar-system/mars' },
                  { label: 'Moon', route: '/map/solar-system/moon' },
                  { label: 'Saturn', route: '/map/solar-system/saturn' }
                ]
              },
              { label: 'USA', route: '/map/amcharts' },
              { label: 'Capitals', route: '/map/world-capitals-amcharts' }
            ]
          },
          { label: 'Note Pad', route: '/misc/notepad' },
          { label: 'Schedule', route: '/misc/schedule' },
          { label: 'Weather', route: '/misc/weather' }
        ]
      },
      { label: 'Shop', route: '/shop' }
    ]
  };

  readonly svgW = 5200;
  readonly svgH = 3200;
  readonly graphNodes: PositionedNode[] = [];

  constructor(
    private router: Router,
    private userData: UserDataService
  ) {
    this.layoutTree();
  }

  ngAfterViewInit(): void {
    setTimeout(() => this.centerScroll());
  }

  centerScroll(): void {
    const el = this.sitemapContainer?.nativeElement;
    if (!el) return;
    el.scrollLeft = Math.max(0, (el.scrollWidth - el.clientWidth) / 2);
    el.scrollTop = Math.max(0, (el.scrollHeight - el.clientHeight) / 2);
  }

  splitLabel(label: string): string[] {
    const words = label.split(' ');
    if (words.length <= 1 || label.length <= 10) return [label];
    const mid = Math.ceil(words.length / 2);
    return [words.slice(0, mid).join(' '), words.slice(mid).join(' ')];
  }

  isUnvisited(route: string): boolean {
    if (route === '/') return false;
    return !this.userData.isNavVisited(route);
  }

  private countLeaves(node: TreeNode): number {
    if (!node.children || node.children.length === 0) return 1;
    return node.children.reduce((sum, c) => sum + this.countLeaves(c), 0);
  }

  private layoutTree(): void {
    const cx = this.svgW / 2;
    const cy = this.svgH / 2;
    const radii = [0, 480, 940, 1400, 1860];

    const place = (
      node: TreeNode,
      depth: number,
      startAngle: number,
      endAngle: number,
      parentX?: number,
      parentY?: number
    ) => {
      const mid = (startAngle + endAngle) / 2;
      const r = radii[depth] ?? 1860;
      const x = depth === 0 ? cx : cx + r * 1.35 * Math.cos(mid);
      const y = depth === 0 ? cy : cy + r * 0.85 * Math.sin(mid);

      this.graphNodes.push({ label: node.label, route: node.route, x, y, parentX, parentY });

      if (!node.children?.length) return;
      const total = node.children.reduce((s, c) => s + this.countLeaves(c), 0);
      let cursor = startAngle;
      for (const child of node.children) {
        const span = ((endAngle - startAngle) * this.countLeaves(child)) / total;
        place(child, depth + 1, cursor, cursor + span, x, y);
        cursor += span;
      }
    };

    place(this.siteTree, 0, -Math.PI / 2, (3 * Math.PI) / 2);

    // Elliptical collision-repulsion pass so no two ovals (330x150) ever overlap
    const minDx = 355;
    const minDy = 175;
    for (let iter = 0; iter < 120; iter++) {
      for (let i = 0; i < this.graphNodes.length; i++) {
        for (let j = i + 1; j < this.graphNodes.length; j++) {
          const a = this.graphNodes[i];
          const b = this.graphNodes[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const normDist = Math.hypot(dx / minDx, dy / minDy) || 0.01;
          if (normDist < 1) {
            const scale = (1 - normDist) * 0.5;
            const px = dx * scale || (i % 2 === 0 ? 10 : -10);
            const py = dy * scale || (j % 2 === 0 ? 10 : -10);
            if (a.route !== '/') {
              a.x = Math.max(190, Math.min(this.svgW - 190, a.x - px));
              a.y = Math.max(100, Math.min(this.svgH - 100, a.y - py));
            }
            if (b.route !== '/') {
              b.x = Math.max(190, Math.min(this.svgW - 190, b.x + px));
              b.y = Math.max(100, Math.min(this.svgH - 100, b.y + py));
            }
          }
        }
      }
    }

    // Re-sync parent coordinates after repulsion
    const byRoute = new Map(this.graphNodes.map((n) => [n.route, n]));
    const syncParents = (node: TreeNode) => {
      const pNode = byRoute.get(node.route);
      for (const child of node.children ?? []) {
        const cNode = byRoute.get(child.route);
        if (pNode && cNode) {
          cNode.parentX = pNode.x;
          cNode.parentY = pNode.y;
        }
        syncParents(child);
      }
    };
    syncParents(this.siteTree);
  }

  go(route: string): void {
    this.router.navigateByUrl(route);
  }

  get navTheme(): NavTheme {
    return this.userData.getNavTheme();
  }

  get navThemeLabel(): string {
    if (this.navTheme === 'light') return 'Light Mode';
    if (this.navTheme === 'dark') return 'Dark Mode';
    return 'Default';
  }

  setNavTheme(theme: NavTheme): void {
    this.userData.setNavTheme(theme);
  }

  confirmResetCookies(): void {
    this.userData.resetAll();
    localStorage.clear();
    document.cookie.split(';').forEach((c) => {
      const name = c.split('=')[0].trim();
      if (name) {
        document.cookie = `${name}=; path=/; max-age=0; SameSite=Lax`;
      }
    });
    this.showResetConfirm = false;
    this.cookiesCleared = true;
  }
}
