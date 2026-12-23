import { Injectable } from '@angular/core';
import { ARTICLES } from '../main_page/media-page/writing-page/articles-page/articles-page.component';
import { POEMS } from '../main_page/media-page/writing-page/poems-page/poems-page.component';
import { QUOTES } from '../main_page/media-page/writing-page/quotes-page/quotes-page.component';
import { SHORT_STORIES } from '../main_page/media-page/writing-page/short-stories-page/short-stories-page.component';
import { BOOKS } from '../main_page/media-page/writing-page/books-page/books.data';

export interface SearchItem {
  title: string;
  route: string;
  displayPath: string;
}

@Injectable({ providedIn: 'root' })
export class SearchService {
  readonly items: SearchItem[] = [
    // Main nav-bar pages
    { title: 'Home', route: '/', displayPath: 'home' },
    { title: 'Media', route: '/media', displayPath: 'home/media' },
    { title: 'Links', route: '/links', displayPath: 'home/media/links' },
    { title: 'About', route: '/about', displayPath: 'home/about' },
    { title: 'About Jay', route: '/about/jay', displayPath: 'home/about/jay' },
    { title: 'About The Site', route: '/about/site', displayPath: 'home/about/site' },
    { title: 'Privacy Policy', route: '/privacy', displayPath: 'home/privacy' },
    { title: 'Terms of Use', route: '/terms', displayPath: 'home/terms' },
    { title: 'Animation', route: '/animation', displayPath: 'home/animation' },
    { title: 'Carnival', route: '/animation/carnival', displayPath: 'home/animation/carnival' },
    { title: 'Circus', route: '/animation/circus', displayPath: 'home/animation/circus' },
    { title: 'Conway', route: '/animation/conway', displayPath: 'home/animation/conway' },
    { title: 'Cyber', route: '/animation/cyber', displayPath: 'home/animation/cyber' },
    { title: 'Eyeball', route: '/animation/eyeball', displayPath: 'home/animation/eyeball' },
    { title: 'Fire', route: '/animation/fire', displayPath: 'home/animation/fire' },
    { title: 'Flower', route: '/animation/flower', displayPath: 'home/animation/flower' },
    { title: 'Galaxy', route: '/animation/galaxy', displayPath: 'home/animation/galaxy' },
    { title: 'Loading', route: '/animation/loading', displayPath: 'home/animation/loading' },
    { title: 'Marble Run', route: '/animation/marble-run', displayPath: 'home/animation/marble-run' },
    { title: 'Mesh', route: '/animation/mesh', displayPath: 'home/animation/mesh' },
    { title: 'Farm', route: '/animation/farm', displayPath: 'home/animation/farm' },
    { title: 'Aquarium', route: '/animation/aquarium', displayPath: 'home/animation/aquarium' },
    { title: 'Savanna', route: '/animation/savanna', displayPath: 'home/animation/savanna' },
    { title: 'Village', route: '/animation/village', displayPath: 'home/animation/village' },
    { title: 'Neon', route: '/animation/neon', displayPath: 'home/animation/neon' },
    { title: 'Rain', route: '/animation/rain', displayPath: 'home/animation/rain' },
    { title: 'Snowy Cabin', route: '/animation/snowy-cabin', displayPath: 'home/animation/snowy-cabin' },
    { title: 'Kitten', route: '/animation/kitten', displayPath: 'home/animation/kitten' },
    { title: 'Fall', route: '/animation/fall', displayPath: 'home/animation/fall' },
    { title: 'Highway', route: '/animation/highway', displayPath: 'home/animation/highway' },
    { title: 'Games', route: '/games', displayPath: 'home/games' },
    { title: 'Rogue', route: '/games/rogue', displayPath: 'home/games/rogue' },
    { title: 'Adventure', route: '/games/adventure', displayPath: 'home/games/arcade/adventure' },
    { title: 'Aim Trainer', route: '/games/aim-trainer', displayPath: 'home/games/aim-trainer' },
    { title: 'Kitchen Adventure', route: '/games/adventure/kitchen', displayPath: 'home/games/arcade/adventure/kitchen' },
    { title: 'Maze Adventure', route: '/games/adventure/maze', displayPath: 'home/games/arcade/adventure/maze' },
    { title: 'Forest Adventure', route: '/games/adventure/forest', displayPath: 'home/games/arcade/adventure/forest' },
    { title: '2048', route: '/games/2048', displayPath: 'home/games/2048' },
    { title: 'Sand Sift', route: '/games/sand-sift', displayPath: 'home/games/sand-sift' },
    { title: 'Math', route: '/games/math', displayPath: 'home/games/math' },
    { title: 'Minesweeper', route: '/games/minesweeper', displayPath: 'home/games/minesweeper' },
    { title: 'Coin Flip', route: '/games/coin-flip', displayPath: 'home/games/coin-flip' },
    { title: 'Dice', route: '/games/dice', displayPath: 'home/games/dice' },
    { title: 'Sushi Maze', route: '/games/sushi-maze', displayPath: 'home/games/sushi-maze' },
    { title: 'Penguin Fly', route: '/games/penguin-fly', displayPath: 'home/games/penguin-fly' },
    { title: 'Parkour', route: '/games/parkour', displayPath: 'home/games/parkour' },
    { title: 'Platformer', route: '/games/platformer', displayPath: 'home/games/platformer' },
    { title: 'Pizza Shop', route: '/games/pizza-shop', displayPath: 'home/games/pizza-shop' },
    { title: 'Flamethrower', route: '/games/flamethrower', displayPath: 'home/games/flamethrower' },
    { title: 'Infection', route: '/games/infection', displayPath: 'home/games/infection' },
    { title: 'Penguin Slide', route: '/games/penguin-slide', displayPath: 'home/games/penguin-slide' },
    { title: 'Pokedex', route: '/games/pokedex', displayPath: 'home/games/pokedex' },
    { title: 'Reaction', route: '/games/reaction', displayPath: 'home/games/reaction' },
    { title: 'Snake', route: '/games/snake', displayPath: 'home/games/snake' },
    { title: 'Block Drop', route: '/games/block-drop', displayPath: 'home/games/block-drop' },
    { title: 'Match', route: '/games/match', displayPath: 'home/games/match' },
    { title: 'Paint', route: '/games/paint', displayPath: 'home/games/paint' },
    { title: 'Tower Defense', route: '/games/tower-defense', displayPath: 'home/games/tower-defense' },
    { title: 'Traffic', route: '/games/traffic', displayPath: 'home/games/traffic' },
    { title: 'Tic-Tac-Toe', route: '/games/tic-tac-toe', displayPath: 'home/games/tic-tac-toe' },
    { title: '8-Ball Pool', route: '/games/8-ball-pool', displayPath: 'home/games/8-ball-pool' },
    { title: 'Chess', route: '/games/chess', displayPath: 'home/games/chess' },
    { title: 'Blackjack', route: '/games/blackjack', displayPath: 'home/games/blackjack' },
    { title: 'Slot Machine', route: '/games/slot-machine', displayPath: 'home/games/slot-machine' },
    { title: 'Sudoku', route: '/games/sudoku', displayPath: 'home/games/sudoku' },
    { title: 'Trivia', route: '/games/trivia', displayPath: 'home/games/trivia' },
    { title: 'Matching', route: '/games/matching', displayPath: 'home/games/matching' },
    { title: 'Puzzle', route: '/games/puzzle', displayPath: 'home/games/puzzle' },
    { title: 'Memory', route: '/games/memory', displayPath: 'home/games/memory' },
    { title: 'State Guesser', route: '/games/state-guesser', displayPath: 'home/games/state-guesser' },
    { title: 'Country Guesser', route: '/games/country-guesser', displayPath: 'home/games/country-guesser' },
    { title: 'Connect 4', route: '/games/connect-4', displayPath: 'home/games/connect-4' },
    { title: 'Mancala', route: '/games/mancala', displayPath: 'home/games/mancala' },
    { title: 'Racing', route: '/games/racing', displayPath: 'home/games/racing' },
    { title: 'Shootout', route: '/games/shootout', displayPath: 'home/games/shootout' },
    { title: 'Rock Paper Scissors', route: '/games/rock-paper-scissors', displayPath: 'home/games/rock-paper-scissors' },
    { title: 'Summoner', route: '/games/summoner', displayPath: 'home/games/summoner' },
    { title: 'Roulette', route: '/games/roulette', displayPath: 'home/games/roulette' },
    { title: 'Lottery', route: '/games/lottery', displayPath: 'home/games/lottery' },
    { title: 'Solitaire', route: '/games/solitaire', displayPath: 'home/games/solitaire' },
    { title: 'Word Guesser', route: '/games/word-guesser', displayPath: 'home/games/word-guesser' },
    { title: 'Map', route: '/map', displayPath: 'home/misc/map' },
    { title: 'Search', route: '/misc/search', displayPath: 'home/misc/search' },
    { title: 'LeafletJS Map', route: '/map/leafletjs', displayPath: 'home/misc/map/leafletjs' },
    { title: 'NYC Subway', route: '/map/nyc-subway', displayPath: 'home/misc/map/nyc-subway' },
    { title: 'USA AmCharts', route: '/map/amcharts', displayPath: 'home/misc/map/amcharts' },
    { title: 'World Capitals AmCharts', route: '/map/world-capitals-amcharts', displayPath: 'home/misc/map/world-capitals-amcharts' },
    { title: 'Space AmCharts', route: '/map/solar-system', displayPath: 'home/misc/map/solar-system' },
    { title: 'Globe AmCharts', route: '/map/globe-amcharts', displayPath: 'home/misc/map/solar-system/globe' },
    { title: 'Moon', route: '/map/solar-system/moon', displayPath: 'home/misc/map/solar-system/moon' },
    { title: 'Saturn', route: '/map/solar-system/saturn', displayPath: 'home/misc/map/solar-system/saturn' },
    { title: 'Jupiter', route: '/map/solar-system/jupiter', displayPath: 'home/misc/map/solar-system/jupiter' },
    { title: 'Mars', route: '/map/solar-system/mars', displayPath: 'home/misc/map/solar-system/mars' },
    { title: 'Misc', route: '/misc', displayPath: 'home/misc' },
    { title: 'Music', route: '/music', displayPath: 'home/music' },
    { title: 'Finance', route: '/finance', displayPath: 'home/finance' },
    { title: 'Crypto', route: '/finance/crypto', displayPath: 'home/finance/crypto' },
    { title: 'Economy', route: '/finance/economy', displayPath: 'home/finance/economy' },
    { title: 'Exchange Rates', route: '/finance/exchange-rates', displayPath: 'home/finance/exchange-rates' },
    { title: 'Indexes', route: '/finance/indexes', displayPath: 'home/finance/indexes' },
    { title: 'Stocks', route: '/finance/stocks', displayPath: 'home/finance/stocks' },
    { title: 'Calculator', route: '/misc/calculator', displayPath: 'home/misc/calculator' },
    { title: 'Calendar', route: '/misc/calendar', displayPath: 'home/misc/calendar' },
    { title: 'Clock', route: '/misc/clock', displayPath: 'home/misc/clock' },
    { title: 'Conversions', route: '/misc/conversions', displayPath: 'home/misc/conversions' },
    { title: 'Dictionary', route: '/misc/dictionary', displayPath: 'home/misc/dictionary' },
    { title: 'Note Pad', route: '/misc/notepad', displayPath: 'home/misc/notepad' },
    { title: 'Schedule', route: '/misc/schedule', displayPath: 'home/misc/schedule' },
    { title: 'Faith', route: '/faith', displayPath: 'home/media/faith' },
    { title: 'Astrology', route: '/faith/astrology', displayPath: 'home/media/faith/astrology' },
    { title: 'Buddhism', route: '/faith/buddhism', displayPath: 'home/media/faith/buddhism' },
    { title: 'Christianity', route: '/faith/christianity', displayPath: 'home/media/faith/christianity' },
    { title: 'Hinduism', route: '/faith/hinduism', displayPath: 'home/media/faith/hinduism' },
    { title: 'Islam', route: '/faith/islam', displayPath: 'home/media/faith/islam' },
    { title: 'Judaism', route: '/faith/judaism', displayPath: 'home/media/faith/judaism' },
    { title: 'Tarot', route: '/faith/tarot', displayPath: 'home/media/faith/tarot' },
    { title: 'Weather', route: '/misc/weather', displayPath: 'home/misc/weather' },
    { title: 'Photos', route: '/photos', displayPath: 'home/photos' },
    { title: 'Art Photos', route: '/photos/art', displayPath: 'home/photos/art' },
    { title: 'Buildings Photos', route: '/photos/buildings', displayPath: 'home/photos/buildings' },
    { title: 'Flowers Photos', route: '/photos/flowers', displayPath: 'home/photos/flowers' },
    { title: 'Instagram Photos', route: '/photos/instagram', displayPath: 'home/photos/instagram' },
    { title: 'Museums', route: '/photos/museums', displayPath: 'home/photos/museums' },
    { title: 'Cleveland', route: '/photos/museums/cleveland', displayPath: 'home/photos/museums/cleveland' },
    { title: 'The Met', route: '/photos/museums/met', displayPath: 'home/photos/museums/met' },
    { title: 'Victoria Albert', route: '/photos/museums/vam', displayPath: 'home/photos/museums/vam' },
    { title: 'Open Library', route: '/writing/open-library', displayPath: 'home/writing/open-library' },
    { title: 'News', route: '/news', displayPath: 'home/media/news' },
    { title: 'Hacker News', route: '/news/hacker-news', displayPath: 'home/media/news/hacker-news' },
    { title: 'On This Day', route: '/news/on-this-day', displayPath: 'home/media/news/on-this-day' },
    { title: 'Reddit News', route: '/news/reddit', displayPath: 'home/media/news/reddit' },
    { title: 'BBC-NPR-NYT', route: '/news/bbc-npr-nyt', displayPath: 'home/media/news/bbc-npr-nyt' },
    { title: 'Wikipedia', route: '/wikipedia', displayPath: 'home/media/wikipedia' },
    { title: 'Sports', route: '/sports', displayPath: 'home/media/sports' },
    { title: 'Soccer', route: '/sports/soccer', displayPath: 'home/media/sports/soccer' },
    { title: 'Football', route: '/sports/football', displayPath: 'home/media/sports/football' },
    { title: 'Basketball', route: '/sports/basketball', displayPath: 'home/media/sports/basketball' },
    { title: 'Baseball', route: '/sports/baseball', displayPath: 'home/media/sports/baseball' },
    { title: 'Shop', route: '/shop', displayPath: 'home/shop' },
    { title: 'Writing', route: '/writing', displayPath: 'home/writing' },
    { title: 'Articles', route: '/writing/articles', displayPath: 'home/writing/articles' },
    { title: 'Books', route: '/writing/books', displayPath: 'home/writing/books' },
    { title: 'Poems', route: '/writing/poems', displayPath: 'home/writing/poems' },
    { title: 'Quotes', route: '/writing/quotes', displayPath: 'home/writing/quotes' },
    { title: 'Short Stories', route: '/writing/short-stories', displayPath: 'home/writing/short-stories' },
    // Writing content-row items
    ...ARTICLES.map((a, idx) => ({
      title: a.title,
      route: `/writing/articles/${idx}`,
      displayPath: `home/writing/articles/${a.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`
    })),
    ...POEMS.map((p, idx) => ({
      title: p.title,
      route: `/writing/poems/${idx}`,
      displayPath: `home/writing/poems/${p.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`
    })),
    ...QUOTES.map((q, idx) => ({
      title: q.title,
      route: `/writing/quotes/${idx}`,
      displayPath: `home/writing/quotes/${q.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`
    })),
    ...SHORT_STORIES.map((s, idx) => ({
      title: s.title,
      route: `/writing/short-stories/${idx}`,
      displayPath: `home/writing/short-stories/${s.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`
    })),
    ...BOOKS.map((b, idx) => ({
      title: b.title,
      route: `/writing/books/${idx}`,
      displayPath: `home/writing/books/${b.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`
    }))
  ];

  search(query: string): SearchItem[] {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return this.items.filter(
      item => item.title.toLowerCase().includes(q) || item.displayPath.toLowerCase().includes(q)
    );
  }

  getRandomItem(excludeRoute?: string): SearchItem {
    const pool = excludeRoute
      ? this.items.filter((i) => i.route !== excludeRoute)
      : this.items;
    const list = pool.length > 0 ? pool : this.items;
    return list[Math.floor(Math.random() * list.length)];
  }
}
