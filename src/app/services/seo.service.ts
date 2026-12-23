import { DOCUMENT } from '@angular/common';
import { Inject, Injectable } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';

export interface RouteSeoData {
  title: string;
  description: string;
  heading?: string;
  highlights?: string[];
  isGameOrAnimation?: boolean;
}

const SITE_NAME = "Jay's Site";
const BASE_URL = 'https://www.jayboogaert.com';
const DEFAULT_OG_IMAGE = `${BASE_URL}/icons/icon-512x512.png`;

const ROUTE_SEO: Record<string, RouteSeoData> = {
  '/': {
    title: "Jay's Site — Games, Animations, Sports, Writing & Tools",
    description:
      'Explore interactive browser games, custom HTML5 & 3D animations, live sports standings, photo galleries, writing, finance charts, and web utilities.'
  },
  '/about': {
    title: 'About',
    description: 'Learn about Jay van Adrichem Boogaert, the site architecture, and interactive features.'
  },
  '/about/jay': {
    title: 'About Jay',
    description: 'Background, projects, and interests of Jay van Adrichem Boogaert.'
  },
  '/about/site': {
    title: 'About the Site, Site Map & Achievements',
    description: 'Interactive site map, page visit progress, and 70 unlockable achievements across Jay\'s Site.'
  },
  '/privacy': {
    title: 'Privacy Policy',
    description: 'First-party cookies, localStorage usage, and third-party APIs and embeds on Jay\'s Site.'
  },
  '/terms': {
    title: 'Terms of Use',
    description: 'Terms of Use, limitation of liability, governing law, and DMCA contact for Jay\'s Site.'
  },
  '/media': {
    title: 'Media Hub',
    description: 'Browse animations, games, music, photos, news, sports, and writing.'
  },
  '/links': {
    title: 'Links Directory',
    description: 'Curated directory of external links organized by Coding, Social Media, News, and Games.'
  },
  '/games': {
    title: 'Browser Games — Arcade, Brain, Casino & Multiplayer',
    description:
      'Play 40+ free browser games including Rogue, Aim Trainer, Lava Tower Platformer, Pixel Pizza Shop, Flamethrower, Chess, 2048, Sudoku, and more.'
  },
  '/games/arcade': {
    title: 'Arcade Games',
    description:
      'Fast-paced arcade browser games: Rogue, Aim Trainer, Lava Tower Platformer, Pixel Pizza Shop, Flamethrower, Parkour, Snake, and Tower Defense.'
  },
  '/games/brain': {
    title: 'Brain & Puzzle Games',
    description:
      'Challenge your mind with Sudoku, Minesweeper, 2048, Sand Sift, Country & State Guesser, Word Guesser, Math, Memory, and Reaction Time.'
  },
  '/games/sand-sift': {
    title: 'Sand Sift — Pixel Soda Bottle Sorting Puzzle',
    description:
      'Sort 9 vivid sand colors across a 3x3 grid of pixel soda bottles. Pour matching layers, beat the clock, and set your fastest completion time.',
    heading: 'Sand Sift Brain Puzzle',
    highlights: [
      '3x3 grid of pixel-art glass soda bottles with 9 vibrant sand colors',
      'Click-to-select and pour matching top sand layers with undo support',
      'Live completion timer and personal best time high-score tracking'
    ],
    isGameOrAnimation: true
  },
  '/games/casino': {
    title: 'Casino & Card Games',
    description: 'Play Blackjack, Roulette, Slot Machine, Dice, Coin Flip, Lottery, and Solitaire in your browser.'
  },
  '/games/multiplayer': {
    title: 'Multiplayer & 2-Player Games',
    description: 'Play Chess, 8-Ball Pool, Connect 4, Mancala, Tic-Tac-Toe, Racing, Shootout, and Rock Paper Scissors.'
  },
  '/games/aim-trainer': {
    title: 'Aim Trainer — Free Browser Aim Practice',
    description:
      'Practice your mouse accuracy with Easy & Hard target sizes, Free Mouse mode, and Locked Crosshair world-panning mode with hit audio feedback.',
    heading: 'Aim Trainer Browser Game',
    highlights: [
      'Free Mouse mode and Locked Crosshair world-panning mode',
      'Easy (large) and Hard (small) round bullseye targets',
      '30-second rounds tracking hits, accuracy percentage, and average reaction time'
    ],
    isGameOrAnimation: true
  },
  '/games/platformer': {
    title: 'Lava Tower Platformer — Procedural Vertical Climb',
    description:
      'Climb procedurally generated zigzagging steel girders, moving shuttles, bounce pads, and stone tunnels with slippery physics while outrunning rising lava.',
    heading: 'Lava Tower Procedural Platformer',
    highlights: [
      'Randomly generated vertical levels with 6 distinct obstacle patterns',
      'Slippery girder and stone tunnel physics with WASD and Space controls',
      'Fast-rising lava hazard with collectible coins and increasing level speed'
    ],
    isGameOrAnimation: true
  },
  '/games/pizza-shop': {
    title: 'Pixel Pizza Shop — Indie Pizzeria Game',
    description:
      'Take orders from 3 customer windows, roll dough, add sauce, cheese & toppings across 3 prep stations, bake in 3 brick ovens, slice, box, and deliver.',
    heading: 'Pixel Pizza Shop Simulation Game',
    highlights: [
      '3 customer pickup windows with randomized topping and slice orders',
      '3 simultaneous prep & cutting stations for rolling, saucing, topping, and slicing',
      '3 brick oven stations with Golden Bake timing and drag-to-customer pizza box delivery'
    ],
    isGameOrAnimation: true
  },
  '/games/flamethrower': {
    title: 'Flamethrower — Melt Falling Snow & Unlock Upgrades',
    description:
      'Defend the column with an upward flamethrower, melt falling snow chunks before freezing, and burn down wood barrels for Spread, Pressure, and Plasma upgrades.',
    heading: 'Flamethrower Arcade Survival Game',
    highlights: [
      'Side-to-side movement with full-height upward flamethrower stream',
      'Break high-HP wood barrels on the sides to unlock Wide Spread, Pressure, and Blue Plasma upgrades',
      'Gradually ramping snowstorm waves with glacial ice boulders'
    ],
    isGameOrAnimation: true
  },
  '/games/rogue': {
    title: 'Rogue Dungeon Crawler',
    description:
      'Explore 3 procedural dungeon floors with 10 rooms per floor, gold jewel shops, random event rooms, dash ability, and multi-phase bosses.',
    heading: 'Rogue Dungeon Crawler Game',
    highlights: [
      '3 procedural floors with traps, pits, shops, and rare event rooms',
      'WASD movement, click-to-attack combat, and Space dash',
      '9 floor bosses plus a 3-phase bullet-hell final boss'
    ],
    isGameOrAnimation: true
  },
  '/animation': {
    title: 'Interactive Canvas & 3D Animations',
    description:
      'Explore 20+ interactive visual animations including Aquarium, Neon, Eyeball, Savanna, Galaxy, Snowy Cabin, Circus, Fall, Flower, Rain, Kitten, Highway, and Marble Run.'
  },
  '/animation/aquarium': {
    title: 'Aquarium Pixel-Art Animation',
    description:
      'Interactive pixel-art aquarium with surface waves, floating buoys, crocodiles, goldfish, rainbow fish, sharks, whales, and multi-layer coral & seaweed.',
    heading: 'Interactive Pixel-Art Aquarium Animation',
    highlights: [
      'Animated ocean surface waves with floating, clickable buoys and anchor chains',
      'Multi-layer coral reefs and swaying seaweed across the entire seafloor',
      'Swimming crocodiles, goldfish, rainbow fish, sharks, whales, penguins, and crabs'
    ],
    isGameOrAnimation: true
  },
  '/animation/neon': {
    title: 'Neon Synthwave Chaos Animation',
    description:
      'Retro neon canvas featuring infinite terminal rain, fractal lightning, flashing breaking news banners, a giant strutting neon chicken, floating lanterns, and rainbow kitties.',
    heading: 'Neon Synthwave Canvas Animation',
    highlights: [
      'Flashing background breaking-news banners and terminal matrix rain',
      'Giant strutting neon chicken, floating sky lanterns, and rolling koalas',
      'Lasers, fractal lightning, salsa dancers, and Game of Life patterns'
    ],
    isGameOrAnimation: true
  },
  '/animation/eyeball': {
    title: 'Surveillance Eyeballs & Tentacles Animation',
    description:
      'Interactive canvas of multi-style veined eyes with nested eyes inside pupils, tracking security cameras, slithering tentacles, and subtle drifting mist.',
    heading: 'Interactive Eyeballs & Surveillance Animation',
    highlights: [
      'Detailed veined eyes with nested miniature eyes inside every pupil',
      'Cursor-tracking security cameras and inverse-kinematics tentacles',
      'Atmospheric drifting mist and recursive monitor feed'
    ],
    isGameOrAnimation: true
  },
  '/animation/savanna': {
    title: 'African Savanna Pixel-Art Animation',
    description:
      'Interactive pixel-art savanna with 6 grass varieties, acacia & baobab trees, watering pits, waterfall, vultures, kangaroos, hippos, lions, elephants, and giraffes.',
    heading: 'Savanna Wildlife Pixel-Art Animation',
    highlights: [
      'Elephant, Rhodes, Red Oats, Lemon, Bermuda, and Kangaroo grasses',
      'Acacia and bottle-shaped Baobab trees around 6 watering pits',
      'Soaring vultures, hopping kangaroos, hippos, elephants, lions, zebras, and giraffes'
    ],
    isGameOrAnimation: true
  },
  '/animation/galaxy': {
    title: 'Deep Space Galaxy & Aurora Animation',
    description:
      'Spinning spiral galaxy with shimmering aurora borealis curtains, 2 distant red giant suns, black holes pulling stars, planets, and space traffic.',
    heading: 'Deep Space Galaxy & Aurora Borealis Animation',
    highlights: [
      'Shimmering multi-ribbon aurora borealis curtains across the cosmos',
      '2 distant pulsing red giant suns with coronas and solar flares',
      'Rotating spiral arms, dynamic black holes, shaded planets, and starships'
    ],
    isGameOrAnimation: true
  },
  '/animation/snowy-cabin': {
    title: 'Snowy Cabin Winter Night Animation',
    description:
      'Cozy pixel-art winter cabin under two layers of snow-capped mountains with winter foliage, chimney smoke, Christmas tree, and zigzagging moose, foxes, and beavers.',
    heading: 'Snowy Cabin Winter Pixel-Art Animation',
    highlights: [
      'Two-layer snow-capped alpine mountain range beneath a moonlit sky',
      'Snow-dusted bushes, winter brambles, fallen branches, woodshed, and decorated tree',
      'Moose, foxes, and beavers zigzagging across the snowy yard'
    ],
    isGameOrAnimation: true
  },
  '/animation/carnival': {
    title: 'Pixel Carnival Night Animation',
    description:
      'Hand-animated pixel art carnival scene with a roller coaster, ferris wheel, bumper cars, spinning teacups, skee-ball booth, claw machine, bright neon lights, and fluffy grass.',
    heading: 'Pixel Art Carnival Interactive Animation',
    highlights: [
      'Roller coaster with looping track and ferris wheel with chasing neon bulbs',
      'Bumper cars arena with collision sparks, spinning teacups, skee-ball, and claw machine',
      'Click the sky to launch pixel fireworks over the glowing midway and fluffy grass'
    ],
    isGameOrAnimation: true
  },
  '/animation/circus': {
    title: 'Big Top Circus Animation',
    description:
      'Interactive circus canvas with striped Big-Top tent, string lights, ballerinas, silk-ribbon dancers, stage magicians, strongmen, dancing lion, and clickable cannon.',
    heading: 'Big Top Circus Interactive Animation',
    highlights: [
      '4 ballerinas, 2 swirling silk-ribbon dancers, and 5 cheerleaders',
      '2 stage magicians with waving wands, levitating hats, rabbits, and floating cards',
      'Interactive cannon launching an acrobat with cheering bleacher patrons'
    ],
    isGameOrAnimation: true
  },
  '/animation/fall': {
    title: 'The Fall — Classical Sunset Sky Animation',
    description:
      'Painterly sunset sky animation with crepuscular god-rays, 4 cloud types, rising golden motes, and a tumbling angel with wind-billowing gown and wings.',
    heading: 'The Fall Painterly Sunset Animation',
    highlights: [
      'Dramatic sunset gradient with crepuscular god-rays and distant valley meadow',
      '30 multi-layer clouds across cumulus, wispy cirrus, anvil stormheads, and crest clouds',
      'Falling angel with multi-tier wings and a wind-billowing gown'
    ],
    isGameOrAnimation: true
  },
  '/animation/flower': {
    title: 'Morphing Botanical Flower Garden Animation',
    description:
      '36 randomized flowers in 4 distinct styles: Van Gogh impasto morphing blooms, Studio Ghibli cel-shaded flowers, ASCII art flowers, and lifelike veined blooms.',
    heading: '36-Flower Multi-Style Garden Animation',
    highlights: [
      'Impasto morphing blooms, Studio Ghibli pastel flowers, ASCII art flowers, and lifelike botanical flowers',
      'Randomized colors and shapes generated on every visit',
      'Click anywhere to burst drifting petals and sparkles'
    ],
    isGameOrAnimation: true
  },
  '/animation/rain': {
    title: 'Stormy Lake Rain & Crows Animation',
    description:
      'Atmospheric rainy forest lake with 80 multi-type storm clouds, distant flying crows, occasional lightning bolts, fireflies, and expanding lake ripples.',
    heading: 'Stormy Lake Rain & Crows Animation',
    highlights: [
      '80 layered cirrus, altocumulus, stratus, and storm clouds',
      'Flock of distant flying crows gliding across the rainy sky',
      'Multi-depth raindrops, lake surface ripples, lightning, and glowing fireflies'
    ],
    isGameOrAnimation: true
  },
  '/animation/loading': {
    title: '64-Cell Diagonal Loading Grid Animation',
    description:
      '8×8 grid of 64 colorful CSS loading bars, 3D spinners, and cascading diagonal fill animations.',
    heading: '64-Cell Diagonal Fill Loading Animation',
    highlights: [
      '8×8 grid of unique animated spinners and progress bars',
      'Cascading diagonal clip-path fill animation on every cell'
    ],
    isGameOrAnimation: true
  },
  '/animation/kitten': {
    title: 'Ghibli Kitten Playroom Animation',
    description:
      'Cozy sunlit room with 8 chubby kittens playing with yarn, toys, dangling pom-poms, and drinking from a bubbling water cooler.',
    heading: 'Ghibli Kitten Playroom Interactive Animation',
    highlights: [
      '8 chubby kittens with collars, bells, whiskers, and playful jump/roll/drink behaviors',
      'Bubbling pet water cooler that kittens walk up to and lap from',
      'Detailed room with wall clock, bookshelf, bunting flags, potted plants, and braided rug'
    ],
    isGameOrAnimation: true
  },
  '/animation/highway': {
    title: 'Exotic Supercar Highway Animation',
    description:
      '8-lane left-to-right asphalt highway with Rolls-Royce, Lamborghini, and Ferrari supercars, traffic jams, and pixel-art honk speech bubbles.',
    heading: 'Exotic Supercar Highway Animation',
    highlights: [
      'Rolls-Royce, Lamborghini, Ferrari, motorcycles, and semi-trucks',
      'Non-overlapping lane traffic with dynamic traffic jam slowdowns',
      'Pixel-art honk soundwaves and speech bubbles when cars brake in traffic'
    ],
    isGameOrAnimation: true
  },
  '/animation/marble-run': {
    title: '3D Sunset Marble Run & Domino Cascade',
    description:
      'Three.js 3D marble run with a full bird\'s-eye view, 2 mid-air ramp jumps, V-formation eagles, chime bars, domino cascade, and golden finale gong.',
    heading: '3D Marble Run & Domino Cascade Animation',
    highlights: [
      'Full bird\'s-eye view over the 100×100 platform course',
      '2 parabolic marble jumps marked with glowing takeoff and landing hoops',
      '5 eagles flying overhead in V-formation and branching domino finale'
    ],
    isGameOrAnimation: true
  },
  '/sports': {
    title: 'Sports Standings, Stats & Schedules',
    description: 'Live standings, player stats, team rosters, and schedules for MLB, NBA, WNBA, NFL, NCAAF, NHL, Soccer, Tennis, and Golf.'
  },
  '/news': {
    title: 'News Aggregator',
    description: 'Browse BBC, NPR, NYT, Hacker News, Reddit, and On This Day historical events.'
  },
  '/writing': {
    title: 'Writing — Articles, Books, Stories, Poems, Quotes & Open Library',
    description: 'Read original essays, public-domain books in the custom reader, short stories, poems, curated quotes, and search Open Library.'
  },
  '/writing/books': {
    title: 'Books — Custom Book Reader',
    description: 'Read books with continuous scroll, single-page, double-page spread, and instant page jump controls.'
  },
  '/finance': {
    title: 'Finance — Stocks, Crypto, Indexes & Exchange Rates',
    description: 'Track market indexes, stocks, cryptocurrencies, currency exchange rates, and economic indicators.'
  },
  '/faith': {
    title: 'World Faiths & Astrology',
    description: 'Explore overviews of Buddhism, Christianity, Hinduism, Islam, Judaism, Astrology, and Tarot.'
  },
  '/map': {
    title: 'Interactive Maps & Solar System',
    description: 'Explore Leaflet maps, NYC Subway map, US & World maps, 3D Globe, and Solar System planets.'
  },
  '/misc': {
    title: 'Utilities — Calculator, Weather, Clock, Calendar & More',
    description: 'Use the scientific calculator, notepad, weather app, world clock, calendar, unit converter, dictionary, schedule, and web search.'
  },
  '/misc/search': {
    title: 'Search — Google Programmable Search Engine',
    description: 'Search using the embedded Google Programmable Search Engine.'
  },
  '/shop': {
    title: 'Shop',
    description: 'Browse featured items and creations in the Jay\'s Site shop.'
  }
};

@Injectable({ providedIn: 'root' })
export class SeoService {
  currentSummary: RouteSeoData | null = null;

  constructor(
    private titleService: Title,
    private metaService: Meta,
    @Inject(DOCUMENT) private doc: Document
  ) {}

  updateForUrl(rawUrl: string): void {
    const cleanPath = rawUrl.split('?')[0].split('#')[0] || '/';
    const seo = ROUTE_SEO[cleanPath] ?? this.buildFallback(cleanPath);

    this.currentSummary = seo.isGameOrAnimation ? seo : null;

    const fullTitle = cleanPath === '/' ? seo.title : `${seo.title} | ${SITE_NAME}`;
    const canonicalUrl = `${BASE_URL}${cleanPath === '/' ? '' : cleanPath}`;

    this.titleService.setTitle(fullTitle);
    this.metaService.updateTag({ name: 'description', content: seo.description });
    this.metaService.updateTag({ property: 'og:title', content: fullTitle });
    this.metaService.updateTag({ property: 'og:description', content: seo.description });
    this.metaService.updateTag({ property: 'og:type', content: 'website' });
    this.metaService.updateTag({ property: 'og:url', content: canonicalUrl });
    this.metaService.updateTag({ property: 'og:site_name', content: SITE_NAME });
    this.metaService.updateTag({ property: 'og:image', content: DEFAULT_OG_IMAGE });
    this.metaService.updateTag({ name: 'twitter:card', content: 'summary' });
    this.metaService.updateTag({ name: 'twitter:title', content: fullTitle });
    this.metaService.updateTag({ name: 'twitter:description', content: seo.description });

    this.updateCanonicalLink(canonicalUrl);
  }

  private updateCanonicalLink(href: string): void {
    let link = this.doc.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!link) {
      link = this.doc.createElement('link');
      link.setAttribute('rel', 'canonical');
      this.doc.head.appendChild(link);
    }
    link.setAttribute('href', href);
  }

  private buildFallback(path: string): RouteSeoData {
    const segments = path.split('/').filter(Boolean);
    const last = segments[segments.length - 1] ?? 'Home';
    const label = last
      .split('-')
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ');
    const section = segments[0] ?? '';
    const isGameOrAnimation = section === 'games' || section === 'animation';

    return {
      title: label,
      description: `Explore ${label} on ${SITE_NAME} — interactive browser experiences, games, animations, and tools.`,
      heading: isGameOrAnimation ? `${label} — Interactive ${section === 'games' ? 'Game' : 'Animation'}` : undefined,
      isGameOrAnimation
    };
  }
}
