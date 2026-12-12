import { Injectable } from '@angular/core';
import { ARTICLES } from '../main_page/media-page/writing-page/articles-page/articles-page.component';
import { POEMS } from '../main_page/media-page/writing-page/poems-page/poems-page.component';
import { SHORT_STORIES } from '../main_page/media-page/writing-page/short-stories-page/short-stories-page.component';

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
    { title: 'About', route: '/about', displayPath: 'home/about' },
    { title: 'About Jay', route: '/about/jay', displayPath: 'home/about/jay' },
    { title: 'About The Site', route: '/about/site', displayPath: 'home/about/site' },
    { title: 'Animation', route: '/animation', displayPath: 'home/animation' },
    { title: 'Conway', route: '/animation/conway', displayPath: 'home/animation/conway' },
    { title: 'Fire', route: '/animation/fire', displayPath: 'home/animation/fire' },
    { title: 'Galaxy', route: '/animation/galaxy', displayPath: 'home/animation/galaxy' },
    { title: 'Loading', route: '/animation/loading', displayPath: 'home/animation/loading' },
    { title: 'Mesh', route: '/animation/mesh', displayPath: 'home/animation/mesh' },
    { title: 'Farm', route: '/animation/farm', displayPath: 'home/animation/farm' },
    { title: 'Aquarium', route: '/animation/aquarium', displayPath: 'home/animation/aquarium' },
    { title: 'Savanna', route: '/animation/savanna', displayPath: 'home/animation/savanna' },
    { title: 'Village', route: '/animation/village', displayPath: 'home/animation/village' },
    { title: 'Neon', route: '/animation/neon', displayPath: 'home/animation/neon' },
    { title: 'Rain', route: '/animation/rain', displayPath: 'home/animation/rain' },
    { title: 'Snowy Cabin', route: '/animation/snowy-cabin', displayPath: 'home/animation/snowy-cabin' },
    { title: 'Games', route: '/games', displayPath: 'home/games' },
    { title: '2048', route: '/games/2048', displayPath: 'home/games/2048' },
    { title: 'Math', route: '/games/math', displayPath: 'home/games/math' },
    { title: 'Minesweeper', route: '/games/minesweeper', displayPath: 'home/games/minesweeper' },
    { title: 'Coin Flip', route: '/games/coin-flip', displayPath: 'home/games/coin-flip' },
    { title: 'Sushi Maze', route: '/games/sushi-maze', displayPath: 'home/games/sushi-maze' },
    { title: 'Penguin Fly', route: '/games/penguin-fly', displayPath: 'home/games/penguin-fly' },
    { title: 'Reaction', route: '/games/reaction', displayPath: 'home/games/reaction' },
    { title: 'Snake', route: '/games/snake', displayPath: 'home/games/snake' },
    { title: 'Block Drop', route: '/games/block-drop', displayPath: 'home/games/block-drop' },
    { title: 'Match', route: '/games/match', displayPath: 'home/games/match' },
    { title: 'Tower Defense', route: '/games/tower-defense', displayPath: 'home/games/tower-defense' },
    { title: 'Tic-Tac-Toe', route: '/games/tic-tac-toe', displayPath: 'home/games/tic-tac-toe' },
    { title: '8-Ball Pool', route: '/games/8-ball-pool', displayPath: 'home/games/8-ball-pool' },
    { title: 'Chess', route: '/games/chess', displayPath: 'home/games/chess' },
    { title: 'Blackjack', route: '/games/blackjack', displayPath: 'home/games/blackjack' },
    { title: 'Slot Machine', route: '/games/slot-machine', displayPath: 'home/games/slot-machine' },
    { title: 'Sudoku', route: '/games/sudoku', displayPath: 'home/games/sudoku' },
    { title: 'Connect 4', route: '/games/connect-4', displayPath: 'home/games/connect-4' },
    { title: 'Racing', route: '/games/racing', displayPath: 'home/games/racing' },
    { title: 'Roulette', route: '/games/roulette', displayPath: 'home/games/roulette' },
    { title: 'Lottery', route: '/games/lottery', displayPath: 'home/games/lottery' },
    { title: 'Word Guesser', route: '/games/word-guesser', displayPath: 'home/games/word-guesser' },
    { title: 'Map', route: '/map', displayPath: 'home/misc/map' },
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
    { title: 'Calculator', route: '/misc/calculator', displayPath: 'home/misc/calculator' },
    { title: 'Calendar', route: '/misc/calendar', displayPath: 'home/misc/calendar' },
    { title: 'Clock', route: '/misc/clock', displayPath: 'home/misc/clock' },
    { title: 'Note Pad', route: '/misc/notepad', displayPath: 'home/misc/notepad' },
    { title: 'Weather', route: '/misc/weather', displayPath: 'home/misc/weather' },
    { title: 'Photos', route: '/photos', displayPath: 'home/photos' },
    { title: 'Art Photos', route: '/photos/art', displayPath: 'home/photos/art' },
    { title: 'Buildings Photos', route: '/photos/buildings', displayPath: 'home/photos/buildings' },
    { title: 'Flowers Photos', route: '/photos/flowers', displayPath: 'home/photos/flowers' },
    { title: 'Shop', route: '/shop', displayPath: 'home/shop' },
    { title: 'Writing', route: '/writing', displayPath: 'home/writing' },
    { title: 'Articles', route: '/writing/articles', displayPath: 'home/writing/articles' },
    { title: 'Poems', route: '/writing/poems', displayPath: 'home/writing/poems' },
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
    ...SHORT_STORIES.map((s, idx) => ({
      title: s.title,
      route: `/writing/short-stories/${idx}`,
      displayPath: `home/writing/short-stories/${s.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`
    }))
  ];

  search(query: string): SearchItem[] {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return this.items.filter(
      item => item.title.toLowerCase().includes(q) || item.displayPath.toLowerCase().includes(q)
    );
  }
}
