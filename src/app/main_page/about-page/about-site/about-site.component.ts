import { AfterViewInit, Component, ElementRef, ViewChild } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { NavBarComponent } from '../../../misc/nav-bar/nav-bar.component';
import { ColorPickerComponent } from '../../../misc/color-picker/color-picker.component';
import { PathBarPetsComponent } from '../../../misc/path-bar-pets/path-bar-pets.component';
import { NavTheme, UserDataService } from '../../../services/user-data.service';
import { LanguageService, SupportedLangCode } from '../../../services/language.service';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { AchievementsService, AchievementView } from '../../../services/achievements.service';

interface TreeNode {
  label: string;
  route: string;
  children?: TreeNode[];
}

interface PositionedNode {
  label: string;
  route: string;
  depth: number;
  x: number;
  y: number;
  parentX?: number;
  parentY?: number;
}

@Component({
  selector: 'app-about-site',
  standalone: true,
  imports: [RouterLink, NavBarComponent, ColorPickerComponent, PathBarPetsComponent, TranslatePipe],
  templateUrl: './about-site.component.html',
  styleUrl: './about-site.component.scss'
})
export class AboutSiteComponent implements AfterViewInit {
  @ViewChild('sitemapContainer') sitemapContainer?: ElementRef<HTMLDivElement>;
  activeTab: 'sitemap' | 'achievements' | 'info' | 'patch-notes' | 'settings' | 'language' = 'sitemap';
  previewDate = new Date();
  patchNotes = 'Initial Launch: Added games(Multiplayer, Arcade, Brain, Casino), animation, articles, poems, short stories, weather, calculator, calender, dictionary, conversions, clock, notepad, settings, faith, site info, about me, map \n Version 1.1: Added finance-> crypto, economy, exchange rates, indexes, stocks. Library. Museum art. Pokedex. Added/updated animations and games. Added ui settings. \n Version 1.2: Added achievements. Added sports standings. Added instagram feed. Added photo albums. Added/updated animations and games. Added wikipedia. Added news feed. Updated site map. Added quotes. Added random button \n Version 1.3: Added Terms of Use and Privacy Policy. Added disclaimers for third party data and apis. Improved settings. Added books';
  cookieMessage = 'This site stores your preferences, game high scores, visited pages, notes, calendar entries, book bookmarks, and embed/disclaimer choices in browser localStorage (with legacy cookie migration only). Some pages also load third-party APIs or consent-gated embeds (Instagram, Google Programmable Search, TradingView) that receive your IP address and may set third-party cookies. Because clearing only browser cookies does not erase localStorage, use "Reset Site Data" below or clear site data in your browser settings to wipe everything.';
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
          { label: 'About The Site', route: '/about/site' },
          { label: 'Privacy Policy', route: '/privacy' },
          { label: 'Terms of Use', route: '/terms' }
        ]
      },
      {
        label: 'Finance',
        route: '/finance',
        children: [
          { label: 'Crypto', route: '/finance/crypto' },
          { label: 'Economy', route: '/finance/economy' },
          { label: 'Exchange Rates', route: '/finance/exchange-rates' },
          { label: 'Indexes', route: '/finance/indexes' },
          { label: 'Stocks', route: '/finance/stocks' }
        ]
      },
      {
        label: 'Media',
        route: '/media',
        children: [
          {
            label: 'Animation',
            route: '/animation',
            children: [
              { label: 'Aquarium', route: '/animation/aquarium' },
              { label: 'Carnival', route: '/animation/carnival' },
              { label: 'Circus', route: '/animation/circus' },
              { label: 'Conway', route: '/animation/conway' },
              { label: 'Cyber', route: '/animation/cyber' },
              { label: 'Eyeball', route: '/animation/eyeball' },
              { label: 'Fall', route: '/animation/fall' },
              { label: 'Farm', route: '/animation/farm' },
              { label: 'Fire', route: '/animation/fire' },
              { label: 'Flower', route: '/animation/flower' },
              { label: 'Galaxy', route: '/animation/galaxy' },
              { label: 'Highway', route: '/animation/highway' },
              { label: 'Kitten', route: '/animation/kitten' },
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
                  {
                    label: 'Adventure',
                    route: '/games/adventure',
                    children: [
                      { label: 'Forest', route: '/games/adventure/forest' },
                      { label: 'Kitchen', route: '/games/adventure/kitchen' },
                      { label: 'Maze', route: '/games/adventure/maze' }
                    ]
                  },
                  { label: 'Aim Trainer', route: '/games/aim-trainer' },
                  { label: 'Block Drop', route: '/games/block-drop' },
                  { label: 'Infection', route: '/games/infection' },
                  { label: 'Pokedex', route: '/games/pokedex' },
                  { label: 'Match', route: '/games/match' },
                  { label: 'Paint', route: '/games/paint' },
                  { label: 'Parkour', route: '/games/parkour' },
                  { label: 'Platformer', route: '/games/platformer' },
                  { label: 'Pizza Shop', route: '/games/pizza-shop' },
                  { label: 'Flamethrower', route: '/games/flamethrower' },
                  { label: 'Penguin Fly', route: '/games/penguin-fly' },
                  { label: 'Rogue', route: '/games/rogue' },
                  { label: 'Snake', route: '/games/snake' },
                  { label: 'Sushi Maze', route: '/games/sushi-maze' },
                  { label: 'Penguin Slide', route: '/games/penguin-slide' },
                  { label: 'Tower Defense', route: '/games/tower-defense' },
                  { label: 'Traffic', route: '/games/traffic' }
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
                  { label: 'Puzzle', route: '/games/puzzle' },
                  { label: 'Reaction', route: '/games/reaction' },
                  { label: 'Sand Sift', route: '/games/sand-sift' },
                  { label: 'State Guesser', route: '/games/state-guesser' },
                  { label: 'Sudoku', route: '/games/sudoku' },
                  { label: 'Trivia', route: '/games/trivia' },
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
                  { label: 'Rock Paper Scissors', route: '/games/rock-paper-scissors' },
                  { label: 'Shootout', route: '/games/shootout' },
                  { label: 'Summoner', route: '/games/summoner' },
                  { label: 'Tic-Tac-Toe', route: '/games/tic-tac-toe' }
                ]
              }
            ]
          },
          { label: 'Music', route: '/music' },
          {
            label: 'News',
            route: '/news',
            children: [
              { label: 'BBC-NPR-NYT', route: '/news/bbc-npr-nyt' },
              { label: 'Hacker News', route: '/news/hacker-news' },
              { label: 'On This Day', route: '/news/on-this-day' },
              { label: 'Reddit News', route: '/news/reddit' }
            ]
          },
          {
            label: 'Photos',
            route: '/photos',
            children: [
              { label: 'Art', route: '/photos/art' },
              { label: 'Buildings', route: '/photos/buildings' },
              { label: 'Flowers', route: '/photos/flowers' },
              { label: 'Instagram', route: '/photos/instagram' },
              {
                label: 'Museums',
                route: '/photos/museums',
                children: [
                  { label: 'Cleveland', route: '/photos/museums/cleveland' },
                  { label: 'The Met', route: '/photos/museums/met' },
                  { label: 'Victoria Albert', route: '/photos/museums/vam' }
                ]
              }
            ]
          },
          {
            label: 'Writing',
            route: '/writing',
            children: [
              { label: 'Articles', route: '/writing/articles' },
              { label: 'Open Library', route: '/writing/open-library' },
              { label: 'Books', route: '/writing/books' },
              { label: 'Poems', route: '/writing/poems' },
              { label: 'Quotes', route: '/writing/quotes' },
              { label: 'Short Stories', route: '/writing/short-stories' }
            ]
          },
          { label: 'Wikipedia', route: '/wikipedia' },
          { label: 'Links', route: '/links' },
          {
            label: 'Sports',
            route: '/sports',
            children: [
              { label: 'Baseball', route: '/sports/baseball' },
              { label: 'Basketball', route: '/sports/basketball' },
              { label: 'Football', route: '/sports/football' },
              { label: 'Hockey', route: '/sports/hockey' },
              { label: 'Soccer', route: '/sports/soccer' },
              { label: 'Tennis', route: '/sports/tennis' }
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
          { label: 'Search', route: '/misc/search' },
          { label: 'Weather', route: '/misc/weather' }
        ]
      },
      { label: 'Shop', route: '/shop' }
    ]
  };

  readonly svgW = 12800;
  readonly svgH = 6800;
  readonly graphNodes: PositionedNode[] = [];
  sitemapZoom = 0.22;
  isDraggingMap = false;
  private didDragMap = false;
  private dragStartX = 0;
  private dragStartY = 0;
  private dragScrollLeft = 0;
  private dragScrollTop = 0;

  readonly allSiteRoutes: string[] = [];

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private userData: UserDataService,
    private achievements: AchievementsService,
    public langService: LanguageService,
    private translate: TranslateService
  ) {
    this.allSiteRoutes = this.collectAllRoutes(this.siteTree);
    const tab = this.route.snapshot.queryParamMap.get('tab');
    if (tab === 'settings' || tab === 'language' || tab === 'sitemap' || tab === 'achievements' || tab === 'info' || tab === 'patch-notes') {
      this.activeTab = tab;
    }
    this.layoutTree();
  }

  private collectAllRoutes(node: TreeNode): string[] {
    const routes = new Set<string>();
    const walk = (n: TreeNode) => {
      if (n.route) routes.add(n.route);
      for (const c of n.children ?? []) walk(c);
    };
    walk(node);
    return Array.from(routes);
  }

  get achievementsList(): AchievementView[] {
    return this.achievements.getAchievements(this.allSiteRoutes);
  }

  get unlockedCount(): number {
    return this.achievementsList.filter((a) => a.unlocked).length;
  }

  get totalPageCount(): number {
    return this.allSiteRoutes.length;
  }

  get visitedPageCount(): number {
    return this.allSiteRoutes.filter((r) => this.userData.isNavVisited(r)).length;
  }

  get visitedPercent(): number {
    if (this.totalPageCount === 0) return 0;
    return Math.round((this.visitedPageCount / this.totalPageCount) * 100);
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

  zoomIn(): void {
    this.setZoom(Math.min(1.4, +(this.sitemapZoom + 0.12).toFixed(2)));
  }

  zoomOut(): void {
    this.setZoom(Math.max(0.1, +(this.sitemapZoom - 0.08).toFixed(2)));
  }

  onMapWheel(event: WheelEvent): void {
    event.preventDefault();
    const el = this.sitemapContainer?.nativeElement;
    if (!el) return;
    const prevZoom = this.sitemapZoom;
    const factor = event.deltaY < 0 ? 1.12 : 0.89;
    const nextZoom = Math.min(1.6, Math.max(0.04, +(prevZoom * factor).toFixed(4)));
    if (nextZoom === prevZoom) return;

    const rect = el.getBoundingClientRect();
    const mouseX = event.clientX - rect.left;
    const mouseY = event.clientY - rect.top;
    const worldX = (el.scrollLeft + mouseX) / prevZoom;
    const worldY = (el.scrollTop + mouseY) / prevZoom;

    this.sitemapZoom = nextZoom;
    setTimeout(() => {
      el.scrollLeft = Math.max(0, worldX * nextZoom - mouseX);
      el.scrollTop = Math.max(0, worldY * nextZoom - mouseY);
    });
  }

  onMapPointerDown(event: PointerEvent): void {
    if (event.button !== 0 && event.pointerType === 'mouse') return;
    const el = this.sitemapContainer?.nativeElement;
    if (!el) return;
    this.isDraggingMap = true;
    this.didDragMap = false;
    this.dragStartX = event.clientX;
    this.dragStartY = event.clientY;
    this.dragScrollLeft = el.scrollLeft;
    this.dragScrollTop = el.scrollTop;
  }

  onMapPointerMove(event: PointerEvent): void {
    if (!this.isDraggingMap) return;
    const el = this.sitemapContainer?.nativeElement;
    if (!el) return;
    const dx = event.clientX - this.dragStartX;
    const dy = event.clientY - this.dragStartY;
    if (Math.hypot(dx, dy) > 5) {
      this.didDragMap = true;
    }
    el.scrollLeft = this.dragScrollLeft - dx;
    el.scrollTop = this.dragScrollTop - dy;
  }

  onMapPointerUp(): void {
    if (!this.isDraggingMap) return;
    this.isDraggingMap = false;
    if (this.didDragMap) {
      setTimeout(() => {
        this.didDragMap = false;
      });
    }
  }

  private setZoom(nextZoom: number): void {
    const el = this.sitemapContainer?.nativeElement;
    if (!el || nextZoom === this.sitemapZoom) {
      this.sitemapZoom = nextZoom;
      return;
    }
    const prevZoom = this.sitemapZoom;
    const centerX = (el.scrollLeft + el.clientWidth / 2) / prevZoom;
    const centerY = (el.scrollTop + el.clientHeight / 2) / prevZoom;
    this.sitemapZoom = nextZoom;
    setTimeout(() => {
      el.scrollLeft = Math.max(0, centerX * nextZoom - el.clientWidth / 2);
      el.scrollTop = Math.max(0, centerY * nextZoom - el.clientHeight / 2);
    });
  }

  splitLabel(label: string): string[] {
    const words = label.split(' ');
    if (words.length <= 1 || label.length <= 10) return [label];
    const mid = Math.ceil(words.length / 2);
    return [words.slice(0, mid).join(' '), words.slice(mid).join(' ')];
  }

  labelFontSize(label: string): number {
    const maxLineLen = Math.max(...this.splitLabel(label).map((l) => l.length));
    if (maxLineLen >= 16) return 32;
    if (maxLineLen >= 12) return 40;
    return 48;
  }

  isUnvisited(route: string): boolean {
    if (route === '/') return false;
    return !this.userData.isNavVisited(route);
  }

  private countLeaves(node: TreeNode): number {
    if (!node.children || node.children.length === 0) return 1;
    return node.children.reduce((sum, c) => sum + this.countLeaves(c), 0);
  }

  nodeTextColor(depth: number): string {
    const d = depth % 6;
    return d === 0 || d === 4 || d === 5 ? '#ffffff' : '#000000';
  }

  private layoutTree(): void {
    const cx = this.svgW / 2;
    const cy = this.svgH / 2;

    interface WorkingNode {
      label: string;
      route: string;
      depth: number;
      parentIdx: number | null;
      x: number;
      y: number;
      idealDist: number;
    }

    const working: WorkingNode[] = [];

    const placeSubtree = (
      node: TreeNode,
      depth: number,
      parentIdx: number | null,
      x: number,
      y: number,
      outAngle: number,
      sectorSpan: number,
      idealDist: number
    ) => {
      const idx = working.length;
      working.push({
        label: node.label,
        route: node.route,
        depth,
        parentIdx,
        x,
        y,
        idealDist
      });

      const children = node.children ?? [];
      if (children.length === 0) return;

      const allLeaves = children.every((c) => !c.children?.length);

      if (depth > 0 && allLeaves) {
        // Pack leaf children into a tight staggered clump right outside their parent
        const perRow = Math.min(4, Math.max(2, Math.ceil(Math.sqrt(children.length))));
        const step = 340;
        const rowStep = 210;
        const ux = Math.cos(outAngle);
        const uy = Math.sin(outAngle);
        const tx = -uy;
        const ty = ux;

        for (let i = 0; i < children.length; i++) {
          const row = Math.floor(i / perRow);
          const col = i % perRow;
          const colsInRow = Math.min(perRow, children.length - row * perRow);
          const lateral = (col - (colsInRow - 1) / 2) * step;
          const forward = 320 + row * rowStep;
          const childX = x + ux * forward + tx * lateral;
          const childY = y + uy * forward + ty * lateral;
          placeSubtree(children[i], depth + 1, idx, childX, childY, outAngle, 0.3, Math.hypot(forward, lateral));
        }
        return;
      }

      // If a branch node has many leaf children (like Arcade), pack its leaves cleanly in a grid
      // and fan out its sub-branches separately so leaves never pile up on top of each other.
      const branchChildren = children.filter((c) => !!c.children?.length);
      const leafChildren = children.filter((c) => !c.children?.length);
      if (depth > 0 && leafChildren.length >= 4 && branchChildren.length > 0) {
        const perRow = Math.min(4, Math.max(2, Math.ceil(Math.sqrt(leafChildren.length))));
        const step = 330;
        const rowStep = 205;
        const leafAngle = outAngle - 0.22;
        const ux = Math.cos(leafAngle);
        const uy = Math.sin(leafAngle);
        const tx = -uy;
        const ty = ux;

        for (let i = 0; i < leafChildren.length; i++) {
          const row = Math.floor(i / perRow);
          const col = i % perRow;
          const colsInRow = Math.min(perRow, leafChildren.length - row * perRow);
          const lateral = (col - (colsInRow - 1) / 2) * step;
          const forward = 340 + row * rowStep;
          const childX = x + ux * forward + tx * lateral;
          const childY = y + uy * forward + ty * lateral;
          placeSubtree(leafChildren[i], depth + 1, idx, childX, childY, leafAngle, 0.3, Math.hypot(forward, lateral));
        }

        const brAngle = outAngle + 0.58;
        for (let i = 0; i < branchChildren.length; i++) {
          const b = branchChildren[i];
          const a = brAngle + (i - (branchChildren.length - 1) / 2) * 0.45;
          const dist = 560;
          placeSubtree(b, depth + 1, idx, x + Math.cos(a) * dist, y + Math.sin(a) * dist, a, 0.65, dist);
        }
        return;
      }

      // Branch nodes: allocate angular space proportional to subtree size (with minimum floor)
      const weights = children.map((c) => Math.max(4, this.countLeaves(c)));
      const totalWeight = weights.reduce((a, b) => a + b, 0);
      let cursor = outAngle - sectorSpan / 2;

      for (let i = 0; i < children.length; i++) {
        const child = children[i];
        const span = (sectorSpan * weights[i]) / totalWeight;
        const childAngle = cursor + span / 2;
        cursor += span;

        // Fan out Media and Games further so each child subtree gets its own open section
        const leafCount = this.countLeaves(child);
        let branchDist = 480 + Math.min(650, leafCount * 18);
        let childSectorSpan = Math.max(0.55, span * 1.2);

        if (child.route === '/media') {
          branchDist = 1150;
          childSectorSpan = Math.PI * 1.25;
        } else if (child.route === '/games') {
          branchDist = 1400;
          childSectorSpan = Math.PI * 1.15;
        } else if (node.route === '/games') {
          branchDist = 980;
          childSectorSpan = 0.9;
        } else if (node.route === '/media') {
          branchDist = 920 + Math.min(480, leafCount * 16);
          childSectorSpan = Math.max(0.6, span * 1.15);
        } else if (depth === 0) {
          branchDist = 620 + Math.min(420, leafCount * 16);
        }

        const angle =
          child.route === '/shop'
            ? Math.PI * 0.5
            : child.route === '/about'
              ? Math.PI * 0.34
              : child.route === '/writing'
                ? Math.PI * 0.75
                : child.route === '/animation'
                  ? -Math.PI * 0.75
                  : child.route === '/games/brain'
                    ? -Math.PI * 0.08
                    : childAngle;
        const dist =
          child.route === '/about'
            ? 880
            : child.route === '/writing'
              ? 520
              : child.route === '/animation'
                ? 560
                : child.route === '/games/brain'
                  ? 1480
                  : branchDist;
        const childX = x + dist * 1.35 * Math.cos(angle);
        const childY = y + dist * 0.78 * Math.sin(angle);
        placeSubtree(child, depth + 1, idx, childX, childY, angle, childSectorSpan, dist);
      }
    };

    placeSubtree(this.siteTree, 0, null, cx, cy, 0, Math.PI * 2, 0);

    // Gentle parent-clump spring + hard oval collision separation (no overlaps, clusters stay tight)
    const minDx = 370;
    const minDy = 190;
    const repelAll = (strength: number) => {
      for (let i = 0; i < working.length; i++) {
        for (let j = i + 1; j < working.length; j++) {
          const a = working[i];
          const b = working[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const normDist = Math.hypot(dx / minDx, dy / minDy) || 0.01;
          if (normDist < 1) {
            const scale = (1 - normDist) * strength;
            const px = dx * scale || (i % 2 === 0 ? 15 : -15);
            const py = dy * scale || (j % 2 === 0 ? 15 : -15);
            if (a.depth !== 0) {
              a.x = Math.max(220, Math.min(this.svgW - 220, a.x - px));
              a.y = Math.max(130, Math.min(this.svgH - 130, a.y - py));
            }
            if (b.depth !== 0) {
              b.x = Math.max(220, Math.min(this.svgW - 220, b.x + px));
              b.y = Math.max(130, Math.min(this.svgH - 130, b.y + py));
            }
          }
        }
      }
    };

    for (let iter = 0; iter < 60; iter++) {
      for (let i = 1; i < working.length; i++) {
        const node = working[i];
        if (node.parentIdx === null) continue;
        const parent = working[node.parentIdx];
        const dx = parent.x - node.x;
        const dy = parent.y - node.y;
        const dist = Math.hypot(dx, dy) || 1;
        if (dist > node.idealDist * 1.15) {
          const pull = 0.06;
          node.x += dx * pull;
          node.y += dy * pull;
        }
      }
      repelAll(0.65);
    }

    for (let iter = 0; iter < 220; iter++) {
      repelAll(0.8);
    }

    for (const w of working) {
      const parent = w.parentIdx !== null ? working[w.parentIdx] : undefined;
      this.graphNodes.push({
        label: w.label,
        route: w.route,
        depth: w.depth,
        x: w.x,
        y: w.y,
        parentX: parent?.x,
        parentY: parent?.y
      });
    }
  }

  go(route: string): void {
    if (this.didDragMap) return;
    this.router.navigateByUrl(route);
  }

  get navTheme(): NavTheme {
    return this.userData.getNavTheme();
  }

  get navThemeLabel(): string {
    if (this.navTheme === 'light') return 'Light Mode';
    if (this.navTheme === 'dark') return 'Dark Mode';
    if (this.navTheme === 'custom') return 'Custom';
    return 'Default';
  }

  setNavTheme(theme: NavTheme): void {
    this.achievements.trackEvent('my_style');
    this.userData.setNavTheme(theme);
  }

  get infiniteScrollDisabled(): boolean {
    return this.userData.isInfiniteScrollDisabled();
  }

  toggleInfiniteScroll(): void {
    this.userData.setInfiniteScrollDisabled(!this.infiniteScrollDisabled);
  }

  get navHoverDisabled(): boolean {
    return this.userData.isNavHoverDisabled();
  }

  toggleNavHover(): void {
    this.userData.setNavHoverDisabled(!this.navHoverDisabled);
  }

  get loadingRocketDisabled(): boolean {
    return this.userData.isLoadingRocketDisabled();
  }

  toggleLoadingRocket(): void {
    this.userData.setLoadingRocketDisabled(!this.loadingRocketDisabled);
  }

  get oldLoadingRocketEnabled(): boolean {
    return this.userData.isOldLoadingRocketEnabled();
  }

  toggleOldLoadingRocket(): void {
    this.userData.setOldLoadingRocketEnabled(!this.oldLoadingRocketEnabled);
  }

  get loadingBarStyle(): 'space' | 'gradient' {
    return this.userData.getLoadingBarStyle();
  }

  setLoadingBarStyle(style: 'space' | 'gradient'): void {
    this.userData.setLoadingBarStyle(style);
  }

  get customNavBgColor(): string {
    return this.draftNavBgColor ?? this.userData.getCustomNavBgColor();
  }

  get customNavTextColor(): string {
    return this.draftNavTextColor ?? this.userData.getCustomNavTextColor();
  }

  private draftNavBgColor: string | null = null;
  private draftNavTextColor: string | null = null;
  private draftNavArrowColor: string | null = null;
  private draftSiteBgColor: string | null = null;
  private draftSiteHeaderTextColor: string | null = null;
  sampleRocketLaunching = false;
  private sampleRocketTimer?: ReturnType<typeof setTimeout>;

  get siteBgTheme(): 'default' | 'white' | 'black' | 'custom' {
    return this.userData.getSiteBgTheme();
  }

  setSiteBgTheme(theme: 'default' | 'white' | 'black' | 'custom'): void {
    this.userData.setSiteBgTheme(theme);
  }

  get customSiteBgColor(): string {
    return this.draftSiteBgColor ?? this.userData.getCustomSiteBgColor();
  }

  get customSiteHeaderTextColor(): string {
    return this.draftSiteHeaderTextColor ?? this.userData.getCustomSiteHeaderTextColor();
  }

  onCustomSiteBgChange(event: Event): void {
    const val = (event.target as HTMLInputElement | null)?.value;
    if (val) {
      this.draftSiteBgColor = val;
    }
  }

  setDraftSiteBgColor(val: string): void {
    this.draftSiteBgColor = val;
  }

  setDraftSiteHeaderTextColor(val: string): void {
    this.draftSiteHeaderTextColor = val;
  }

  setDraftNavBgColor(val: string): void {
    this.draftNavBgColor = val;
  }

  setDraftNavTextColor(val: string): void {
    this.draftNavTextColor = val;
  }

  setDraftNavArrowColor(val: string): void {
    this.draftNavArrowColor = val;
  }

  onCustomSiteHeaderTextChange(event: Event): void {
    const val = (event.target as HTMLInputElement | null)?.value;
    if (val) {
      this.draftSiteHeaderTextColor = val;
    }
  }

  confirmCustomSiteBgColor(): void {
    this.userData.setCustomSiteBgColor(this.customSiteBgColor);
    this.draftSiteBgColor = null;
  }

  confirmCustomSiteHeaderTextColor(): void {
    this.userData.setCustomSiteHeaderTextColor(this.customSiteHeaderTextColor);
    this.draftSiteHeaderTextColor = null;
  }

  launchSampleRocket(): void {
    this.sampleRocketLaunching = false;
    if (this.sampleRocketTimer) clearTimeout(this.sampleRocketTimer);
    setTimeout(() => {
      this.sampleRocketLaunching = true;
      this.sampleRocketTimer = setTimeout(() => {
        this.sampleRocketLaunching = false;
      }, 2800);
    }, 20);
  }

  get sampleNavBg(): string {
    if (this.navTheme === 'light') return '#ffffff';
    if (this.navTheme === 'dark') return '#000000';
    if (this.navTheme === 'custom') return this.userData.getCustomNavBgColor();
    return 'linear-gradient(90deg, #871fc3 0%, #8e1c98 50%, #ae2206 100%)';
  }

  get sampleNavText(): string {
    if (this.navTheme === 'light') return '#000000';
    if (this.navTheme === 'dark') return '#ffffff';
    if (this.navTheme === 'custom') return this.userData.getCustomNavTextColor();
    return '#ffffff';
  }

  onCustomNavBgChange(event: Event): void {
    const val = (event.target as HTMLInputElement | null)?.value;
    if (val) {
      this.draftNavBgColor = val;
    }
  }

  onCustomNavTextChange(event: Event): void {
    const val = (event.target as HTMLInputElement | null)?.value;
    if (val) {
      this.draftNavTextColor = val;
    }
  }

  confirmCustomNavBgColor(): void {
    const val = this.customNavBgColor;
    this.userData.setCustomNavBgColor(val);
    this.draftNavBgColor = null;
  }

  confirmCustomNavTextColor(): void {
    const val = this.customNavTextColor;
    this.userData.setCustomNavTextColor(val);
    this.draftNavTextColor = null;
  }

  get navArrowStyle(): 'default' | 'black' | 'white' | 'custom' {
    return this.userData.getNavArrowStyle();
  }

  setNavArrowStyle(style: 'default' | 'black' | 'white' | 'custom'): void {
    this.userData.setNavArrowStyle(style);
  }

  get customNavArrowColor(): string {
    return this.draftNavArrowColor ?? this.userData.getCustomNavArrowColor();
  }

  onCustomNavArrowColorChange(event: Event): void {
    const val = (event.target as HTMLInputElement | null)?.value;
    if (val) {
      this.draftNavArrowColor = val;
    }
  }

  confirmCustomNavArrowColor(): void {
    this.userData.setCustomNavArrowColor(this.customNavArrowColor);
    this.draftNavArrowColor = null;
  }

  get enabledPets(): { penguin: boolean; dog: boolean; cat: boolean } {
    return this.userData.getEnabledPets();
  }

  togglePet(pet: 'penguin' | 'dog' | 'cat'): void {
    const current = this.userData.getEnabledPets();
    this.userData.setPetEnabled(pet, !current[pet]);
  }

  get petColors(): { penguin: number; dog: number; cat: number } {
    return this.userData.getPetColors();
  }

  setPetColor(pet: 'penguin' | 'dog' | 'cat', scheme: number): void {
    this.userData.setPetColor(pet, scheme);
  }

  selectLanguage(code: SupportedLangCode): void {
    this.langService.setLanguage(code);
  }

  useBrowserLanguage(): void {
    this.langService.resetToBrowserDefault();
  }

  translateNodeLabel(label: string): string {
    const key = 'NAV.' + label.toUpperCase().replace(/[^A-Z0-9]+/g, '_').replace(/^_|_$/g, '');
    const t = this.translate.instant(key);
    return t && t !== key ? t : label;
  }

  confirmResetCookies(): void {
    this.userData.resetAll();
    this.achievements.resetAll();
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
