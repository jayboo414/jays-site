import { Injectable } from '@angular/core';
import { UserDataService } from './user-data.service';
import { ARTICLES } from '../main_page/media-page/writing-page/articles-page/articles-page.component';
import { POEMS } from '../main_page/media-page/writing-page/poems-page/poems-page.component';
import { QUOTES } from '../main_page/media-page/writing-page/quotes-page/quotes-page.component';
import { SHORT_STORIES } from '../main_page/media-page/writing-page/short-stories-page/short-stories-page.component';

export interface AchievementDef {
  id: string;
  number: number;
  title: string;
  description: string;
  color: string;
}

export interface AchievementView extends AchievementDef {
  unlocked: boolean;
}

interface StoredAchievementState {
  events: Record<string, boolean>;
  counts?: Record<string, number>;
  songs: Record<number, boolean>;
  sportLeagues: Record<string, boolean>;
  unlocked: Record<string, boolean>;
}

const STORAGE_KEY = 'jays_site_achievements';

export const ARCADE_ROUTES = [
  '/games/adventure',
  '/games/aim-trainer',
  '/games/block-drop',
  '/games/infection',
  '/games/match',
  '/games/paint',
  '/games/parkour',
  '/games/platformer',
  '/games/pizza-shop',
  '/games/flamethrower',
  '/games/penguin-fly',
  '/games/penguin-slide',
  '/games/pokedex',
  '/games/rogue',
  '/games/snake',
  '/games/sushi-maze',
  '/games/tower-defense',
  '/games/traffic'
];

export const MULTIPLAYER_ROUTES = [
  '/games/8-ball-pool',
  '/games/chess',
  '/games/connect-4',
  '/games/mancala',
  '/games/racing',
  '/games/rock-paper-scissors',
  '/games/shootout',
  '/games/summoner',
  '/games/tic-tac-toe'
];

export const BRAIN_ROUTES = [
  '/games/2048',
  '/games/country-guesser',
  '/games/matching',
  '/games/math',
  '/games/memory',
  '/games/minesweeper',
  '/games/puzzle',
  '/games/reaction',
  '/games/sand-sift',
  '/games/state-guesser',
  '/games/sudoku',
  '/games/trivia',
  '/games/word-guesser'
];

export const CASINO_ROUTES = [
  '/games/blackjack',
  '/games/coin-flip',
  '/games/dice',
  '/games/lottery',
  '/games/roulette',
  '/games/slot-machine',
  '/games/solitaire'
];

export const ANIMATION_ROUTES = [
  '/animation/aquarium',
  '/animation/carnival',
  '/animation/circus',
  '/animation/conway',
  '/animation/cyber',
  '/animation/eyeball',
  '/animation/fall',
  '/animation/farm',
  '/animation/fire',
  '/animation/flower',
  '/animation/galaxy',
  '/animation/highway',
  '/animation/kitten',
  '/animation/loading',
  '/animation/marble-run',
  '/animation/mesh',
  '/animation/neon',
  '/animation/rain',
  '/animation/savanna',
  '/animation/snowy-cabin',
  '/animation/village'
];

export const FAITH_ROUTES = [
  '/faith/astrology',
  '/faith/buddhism',
  '/faith/christianity',
  '/faith/hinduism',
  '/faith/islam',
  '/faith/judaism',
  '/faith/tarot'
];

export const FINANCE_ROUTES = [
  '/finance/crypto',
  '/finance/economy',
  '/finance/exchange-rates',
  '/finance/indexes',
  '/finance/stocks'
];

export const PHOTO_ALBUM_ROUTES = [
  '/photos/art',
  '/photos/buildings',
  '/photos/flowers',
  '/photos/instagram',
  '/photos/museums/cleveland',
  '/photos/museums/met',
  '/photos/museums/vam'
];

export const MAP_ROUTES = [
  '/map/leafletjs',
  '/map/nyc-subway',
  '/map/amcharts',
  '/map/world-capitals-amcharts',
  '/map/globe-amcharts',
  '/map/solar-system/moon',
  '/map/solar-system/saturn',
  '/map/solar-system/jupiter',
  '/map/solar-system/mars'
];

export const NEWS_ROUTES = [
  '/news/bbc-npr-nyt',
  '/news/hacker-news',
  '/news/on-this-day',
  '/news/reddit'
];

export const SPORTS_LEAGUE_IDS = [
  'mlb',
  'nba',
  'wnba',
  'nfl',
  'ncaaf',
  'nhl',
  'epl',
  'laliga',
  'ucl',
  'uel',
  'mls',
  'bundesliga',
  'seriea',
  'ligue1',
  'usa.nwsl',
  'eng.w.1',
  'esp.w.1',
  'fra.w.1',
  'ger.w.1',
  'atp',
  'wta'
];

export const TOTAL_SONGS = 24;

export const ACHIEVEMENTS_LIST: AchievementDef[] = [
  { id: 'listener', number: 1, title: 'Listener', description: 'Play a song', color: '#38bdf8' },
  { id: 'top_1_percent', number: 2, title: 'Top 1%', description: 'Play every song', color: '#f59e0b' },
  { id: 'arcade_king', number: 3, title: 'Arcade King', description: 'Play every game in the arcade', color: '#a855f7' },
  { id: 'couch_coop', number: 4, title: 'Couch CO-OP', description: 'Play every game in multiplayer', color: '#ec4899' },
  { id: 'thinker', number: 5, title: 'Thinker', description: 'Play every brain game', color: '#06b6d4' },
  { id: 'gambler', number: 6, title: 'Gambler', description: 'Play every casino game', color: '#ef4444' },
  { id: 'champ', number: 7, title: 'Champ', description: 'Win a game', color: '#eab308' },
  { id: 'goat', number: 8, title: 'GOAT', description: 'Win 100 games', color: '#f97316' },
  { id: 'gamer', number: 9, title: 'Gamer', description: 'Play every game', color: '#8b5cf6' },
  { id: 'mathematician', number: 10, title: 'Mathematician', description: 'Use the calculator or graph', color: '#14b8a6' },
  { id: 'explorer', number: 11, title: 'Explorer', description: 'Visit every page on the site', color: '#22c55e' },
  { id: 'curious_clicker', number: 12, title: 'Curious clicker', description: 'Visit a page via the search bar', color: '#3b82f6' },
  { id: 'home_sweet_home', number: 13, title: 'Home sweet home', description: 'Use the home page', color: '#f43f5e' },
  { id: 'wait_a_second', number: 14, title: 'Wait a second', description: 'Use the back page', color: '#6366f1' },
  { id: 'animator', number: 15, title: 'Animator', description: 'View every animation', color: '#d946ef' },
  { id: 'believer', number: 16, title: 'Believer', description: 'Visit every faith page', color: '#facc15' },
  { id: 'reader', number: 17, title: 'Reader', description: 'Open a book on the Open Library page', color: '#fb923c' },
  { id: 'ball_knowledge', number: 18, title: 'Ball knowledge', description: 'View every sports league', color: '#10b981' },
  { id: 'photographer', number: 19, title: 'Photographer', description: 'View a photo album', color: '#ec4899' },
  { id: 'student', number: 20, title: 'Student', description: 'Read an article', color: '#60a5fa' },
  { id: 'scholar', number: 21, title: 'Scholar', description: 'Read every article', color: '#2563eb' },
  { id: 'peon', number: 22, title: 'Peon', description: 'Read a poem', color: '#c084fc' },
  { id: 'poet', number: 23, title: 'Poet', description: 'Read every poem', color: '#9333ea' },
  { id: 'quoter', number: 24, title: 'Quoter', description: 'Read a quote', color: '#fbbf24' },
  { id: 'source', number: 25, title: 'Source?', description: 'Read every quote', color: '#d97706' },
  { id: 'summer_reading', number: 26, title: 'Summer reading', description: 'Read a short story', color: '#34d399' },
  { id: 'librarian', number: 27, title: 'Librarian', description: 'Read every short story', color: '#059669' },
  { id: 'investor', number: 28, title: 'Investor', description: 'View every finance page', color: '#22c55e' },
  { id: 'know_it_all', number: 29, title: 'Know it all', description: 'Search for a word in the dictionary', color: '#38bdf8' },
  { id: 'im_late', number: 30, title: "I'm late!", description: 'Add an item to your calender', color: '#ef4444' },
  { id: 'tik_tok', number: 31, title: 'Tik-tok', description: 'Change your clock theme', color: '#a855f7' },
  { id: 'shop_o_haulic', number: 32, title: 'Shop-o-haulic', description: 'Visit the shop', color: '#f472b6' },
  { id: 'alchemist', number: 33, title: 'Alchemist', description: 'Do a conversion', color: '#f59e0b' },
  { id: 'note_taker', number: 34, title: 'Note taker', description: 'Write in a note', color: '#eab308' },
  { id: 'planner', number: 35, title: 'Planner', description: 'Add an item to your schedule', color: '#0ea5e9' },
  { id: 'rain_man', number: 36, title: 'Rain man', description: 'Check the weather', color: '#38bdf8' },
  { id: 'im_walking_here', number: 37, title: "I'm walking here!", description: 'View the subway map', color: '#facc15' },
  { id: 'circumnavigator', number: 38, title: 'Circumnavigator', description: 'Visit every map page', color: '#14b8a6' },
  { id: 'my_style', number: 39, title: 'My style', description: 'Change the theme in settings', color: '#ec4899' },
  { id: 'journalist', number: 40, title: 'Journalist', description: 'View a news page', color: '#64748b' },
  { id: 'millionaire', number: 41, title: 'Millionaire', description: 'Reach $1,000,000 in blackjack, lottery, roulette, or slot machine', color: '#22c55e' },
  { id: 'snake_eyes', number: 42, title: 'Snake eyes', description: 'Roll double ones in dice game', color: '#ef4444' },
  { id: 'high_roller', number: 43, title: 'High roller', description: 'Roll over 27 in dice game', color: '#f59e0b' },
  { id: 'forced', number: 44, title: 'Forced', description: 'Capture a pawn en passant in chess', color: '#a855f7' },
  { id: 'whoops', number: 45, title: 'Whoops', description: 'Pocket the 8 ball before your other ones in pool', color: '#64748b' },
  { id: 'high_five', number: 46, title: 'High five', description: 'Get five in a row in connect 4', color: '#ef4444' },
  { id: 'speed_racer', number: 47, title: 'Speed racer', description: 'Finish under 25 seconds in racing', color: '#f97316' },
  { id: 'three_musketeers', number: 48, title: '3 musketeers', description: 'Summon one of every minion at once in summoner', color: '#3b82f6' },
  { id: 'huh', number: 49, title: 'Huh?', description: 'Tie 4 times in a row in rock paper scissors', color: '#eab308' },
  { id: 'matched', number: 50, title: 'Matched', description: 'Complete matching in under 90 seconds', color: '#06b6d4' },
  { id: 'albert', number: 51, title: 'Albert', description: 'Score 60 in math', color: '#6366f1' },
  { id: 'adder', number: 52, title: 'Adder', description: 'Score 30 in math', color: '#14b8a6' },
  { id: 'psychic', number: 53, title: 'Psychic', description: 'Guess word guesser in 1', color: '#d946ef' },
  { id: 'its_a_match', number: 54, title: "It's a match", description: 'Complete 20 matching puzzles', color: '#ec4899' },
  { id: 'flash', number: 55, title: 'Flash', description: 'React under 300 ms in reaction', color: '#facc15' },
  { id: 'traveler', number: 56, title: 'Traveler', description: 'Click all 50 states in a row in state guesser', color: '#38bdf8' },
  { id: 'geographer', number: 57, title: 'Geographer', description: 'Click all 100 countries in a row in country guesser', color: '#10b981' },
  { id: 'site_secured', number: 58, title: 'Site secured', description: 'Beat minesweeper hard in less than 300 seconds', color: '#ef4444' },
  { id: 'wiz', number: 59, title: 'Wiz', description: 'Complete sudoku hard', color: '#8b5cf6' },
  { id: 'tile_2048', number: 60, title: '2048', description: 'Get 2048 in 2048', color: '#f59e0b' },
  { id: 'combo', number: 61, title: 'Combo', description: 'Score over 20,000 in match', color: '#f43f5e' },
  { id: 'rug', number: 62, title: 'Rug', description: 'Beat rogue', color: '#d97706' },
  { id: 'survivor', number: 63, title: 'Survivor', description: 'Beat infection', color: '#22c55e' },
  { id: 'vroom', number: 64, title: 'Vroom', description: 'Clear 20 traffic boards', color: '#ef4444' },
  { id: 'flappy', number: 65, title: 'Flappy', description: 'Score 20 in penguin fly', color: '#38bdf8' },
  { id: 'cold_as_ice', number: 66, title: 'Cold as ice', description: 'Score 4,000 in penguin slide', color: '#06b6d4' },
  { id: 'clear', number: 67, title: 'Clear', description: 'Score 50,000 in tetris', color: '#a855f7' },
  { id: 'ssss', number: 68, title: 'ssss', description: 'Score 1,000 in snake', color: '#4ade80' },
  { id: 'tuck_and_roll', number: 69, title: 'Tuck and roll', description: 'Run 1,500 m in parkour', color: '#f97316' },
  { id: 'take_a_chance', number: 70, title: 'Take a chance', description: 'Visit a random page 20 times', color: '#fbbf24' }
];

@Injectable({ providedIn: 'root' })
export class AchievementsService {
  private state: StoredAchievementState = {
    events: {},
    counts: {},
    songs: {},
    sportLeagues: {},
    unlocked: {}
  };

  constructor(private userData: UserDataService) {
    this.load();
  }

  private load(): void {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<StoredAchievementState>;
        this.state = {
          events: parsed.events ?? {},
          counts: parsed.counts ?? {},
          songs: parsed.songs ?? {},
          sportLeagues: parsed.sportLeagues ?? {},
          unlocked: parsed.unlocked ?? {}
        };
      }
    } catch {
      // ignore storage errors
    }
  }

  private save(): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    } catch {
      // ignore storage errors
    }
  }

  resetAll(): void {
    this.state = { events: {}, counts: {}, songs: {}, sportLeagues: {}, unlocked: {} };
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  }

  trackEvent(id: string): void {
    if (!this.state.events[id]) {
      this.state.events[id] = true;
      this.save();
    }
  }

  incrementCount(id: string): number {
    if (!this.state.counts) this.state.counts = {};
    this.state.counts[id] = (this.state.counts[id] ?? 0) + 1;
    this.save();
    return this.state.counts[id];
  }

  trackSong(songId: number): void {
    if (!this.state.songs[songId]) {
      this.state.songs[songId] = true;
      this.save();
    }
  }

  trackSportLeague(leagueId: string): void {
    if (!leagueId) return;
    if (!this.state.sportLeagues[leagueId]) {
      this.state.sportLeagues[leagueId] = true;
      this.save();
    }
  }

  onRouteVisited(url: string): void {
    const clean = url.split('?')[0].split('#')[0] || '/';
    this.userData.markNavVisited(clean);
  }

  private countVisited(routes: string[]): number {
    return routes.filter((r) => this.userData.isNavVisited(r)).length;
  }

  private allVisited(routes: string[]): boolean {
    return routes.every((r) => this.userData.isNavVisited(r));
  }

  private countReadWritings(prefix: string, total: number): number {
    let count = 0;
    for (let i = 0; i < total; i++) {
      const link = `${prefix}/${i}`;
      if (this.userData.isWritingRead(link) || this.userData.isNavVisited(link)) {
        count++;
      }
    }
    return count;
  }

  getTotalWins(): number {
    const stats = this.userData.getAllStats();
    let wins = 0;
    for (const [k, v] of Object.entries(stats)) {
      if (
        k.endsWith('Wins') ||
        k.endsWith('Right') ||
        k === 'wgCorrect' ||
        k === 'trafficCleared'
      ) {
        wins += v;
      }
    }
    return wins;
  }

  getAchievements(allSiteRoutes: string[]): AchievementView[] {
    const songsCount = Object.keys(this.state.songs).filter((k) => this.state.songs[Number(k)]).length;
    const totalWins = this.getTotalWins();
    const articlesRead = this.countReadWritings('/writing/articles', ARTICLES.length);
    const poemsRead = this.countReadWritings('/writing/poems', POEMS.length);
    const quotesRead = this.countReadWritings('/writing/quotes', QUOTES.length);
    const storiesRead = this.countReadWritings('/writing/short-stories', SHORT_STORIES.length);

    const arcadeDone = this.allVisited(ARCADE_ROUTES);
    const multiDone = this.allVisited(MULTIPLAYER_ROUTES);
    const brainDone = this.allVisited(BRAIN_ROUTES);
    const casinoDone = this.allVisited(CASINO_ROUTES);
    const allSiteDone = allSiteRoutes.length > 0 && this.allVisited(allSiteRoutes);

    const checks: Record<string, boolean> = {
      listener: songsCount >= 1,
      top_1_percent: songsCount >= TOTAL_SONGS,
      arcade_king: arcadeDone,
      couch_coop: multiDone,
      thinker: brainDone,
      gambler: casinoDone,
      champ: totalWins >= 1,
      goat: totalWins >= 100,
      gamer: arcadeDone && multiDone && brainDone && casinoDone,
      mathematician: !!this.state.events['mathematician'],
      explorer: allSiteDone,
      curious_clicker: !!this.state.events['curious_clicker'],
      home_sweet_home: !!this.state.events['home_sweet_home'],
      wait_a_second: !!this.state.events['wait_a_second'],
      animator: this.allVisited(ANIMATION_ROUTES),
      believer: this.allVisited(FAITH_ROUTES),
      reader: !!this.state.events['reader'],
      ball_knowledge: SPORTS_LEAGUE_IDS.every((id) => !!this.state.sportLeagues[id]),
      photographer: this.countVisited(PHOTO_ALBUM_ROUTES) >= 1,
      student: articlesRead >= 1,
      scholar: articlesRead >= ARTICLES.length,
      peon: poemsRead >= 1,
      poet: poemsRead >= POEMS.length,
      quoter: quotesRead >= 1,
      source: quotesRead >= QUOTES.length,
      summer_reading: storiesRead >= 1,
      librarian: storiesRead >= SHORT_STORIES.length,
      investor: this.allVisited(FINANCE_ROUTES),
      know_it_all: !!this.state.events['know_it_all'],
      im_late: !!this.state.events['im_late'],
      tik_tok: !!this.state.events['tik_tok'],
      shop_o_haulic: this.userData.isNavVisited('/shop'),
      alchemist: !!this.state.events['alchemist'],
      note_taker: !!this.state.events['note_taker'],
      planner: !!this.state.events['planner'],
      rain_man: this.userData.isNavVisited('/misc/weather'),
      im_walking_here: this.userData.isNavVisited('/map/nyc-subway'),
      circumnavigator: this.allVisited(MAP_ROUTES),
      my_style: !!this.state.events['my_style'],
      journalist: this.countVisited(NEWS_ROUTES) >= 1,
      millionaire: !!this.state.events['millionaire'],
      snake_eyes: !!this.state.events['snake_eyes'],
      high_roller: !!this.state.events['high_roller'],
      forced: !!this.state.events['forced'],
      whoops: !!this.state.events['whoops'],
      high_five: !!this.state.events['high_five'],
      speed_racer: !!this.state.events['speed_racer'],
      three_musketeers: !!this.state.events['three_musketeers'],
      huh: !!this.state.events['huh'],
      matched: !!this.state.events['matched'],
      albert: !!this.state.events['albert'] || this.userData.getHighScore('math') >= 60,
      adder: !!this.state.events['adder'] || this.userData.getHighScore('math') >= 30,
      psychic: !!this.state.events['psychic'],
      its_a_match: (this.state.counts?.['matching_puzzles'] ?? 0) >= 20,
      flash:
        !!this.state.events['flash'] ||
        (this.userData.getBestReactionTime('color') ?? 9999) < 300 ||
        (this.userData.getBestReactionTime('sound') ?? 9999) < 300 ||
        (this.userData.getBestReactionTime('random') ?? 9999) < 300,
      traveler: !!this.state.events['traveler'],
      geographer: !!this.state.events['geographer'],
      site_secured: !!this.state.events['site_secured'],
      wiz: !!this.state.events['wiz'],
      tile_2048: !!this.state.events['tile_2048'],
      combo: !!this.state.events['combo'],
      rug: !!this.state.events['rug'] || this.userData.getStat('rogueWins') >= 1,
      survivor: !!this.state.events['survivor'],
      vroom: !!this.state.events['vroom'] || this.userData.getStat('trafficCleared') >= 20,
      flappy: !!this.state.events['flappy'],
      cold_as_ice: !!this.state.events['cold_as_ice'],
      clear: !!this.state.events['clear'],
      ssss: !!this.state.events['ssss'],
      tuck_and_roll: !!this.state.events['tuck_and_roll'],
      take_a_chance: (this.state.counts?.['random_page'] ?? 0) >= 20
    };

    let changed = false;
    const views = ACHIEVEMENTS_LIST.map((def) => {
      const unlocked = !!this.state.unlocked[def.id] || !!checks[def.id];
      if (unlocked && !this.state.unlocked[def.id]) {
        this.state.unlocked[def.id] = true;
        changed = true;
      }
      return { ...def, unlocked };
    });

    if (changed) {
      this.save();
    }
    return views;
  }
}
