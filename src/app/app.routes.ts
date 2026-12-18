import { Routes } from '@angular/router';
import { AppComponent } from './app.component';
import { AboutPageComponent } from './main_page/about-page/about-page.component';
import { AboutSiteComponent } from './main_page/about-page/about-site/about-site.component';
import { AboutJayComponent } from './main_page/about-page/about-jay/about-jay.component';
import { PhotosPageComponent } from './main_page/media-page/photos-page/photos-page.component';
import { WritingPageComponent } from './main_page/media-page/writing-page/writing-page.component';
import { GamesPageComponent } from './main_page/media-page/games-page/games-page.component';
import { HomePageComponent } from './main_page/home-page/home-page.component';
import { MapPageComponent } from './main_page/misc-page/map-page/map-page.component';
import { SolarSystemComponent } from './main_page/misc-page/map-page/solar-system/solar-system.component';
import { ShopPageComponent } from './main_page/shop-page/shop-page.component';
import { ArticlesPageComponent } from './main_page/media-page/writing-page/articles-page/articles-page.component';
import { ArticleComponent } from './main_page/media-page/writing-page/article/article.component';
import { ShortStoriesPageComponent } from './main_page/media-page/writing-page/short-stories-page/short-stories-page.component';
import { ShortStoryComponent } from './main_page/media-page/writing-page/short-story/short-story.component';
import { MiscPageComponent } from './main_page/misc-page/misc-page.component';
import { NotepadComponent } from './main_page/misc-page/notepad/notepad.component';
import { WeatherComponent } from './main_page/misc-page/weather/weather.component';
import { ClockComponent } from './main_page/misc-page/clock/clock.component';
import { CalendarComponent } from './main_page/misc-page/calendar/calendar.component';
import { PoemsPageComponent } from './main_page/media-page/writing-page/poems-page/poems-page.component';
import { PoemComponent } from './main_page/media-page/writing-page/poem/poem.component';
import { AnimationPageComponent } from './main_page/media-page/animation-page/animation-page.component';
import { SnowyCabinComponent } from './main_page/media-page/animation-page/snowy-cabin/snowy-cabin.component';
import { FireComponent } from './main_page/media-page/animation-page/fire/fire.component';
import { RainComponent } from './main_page/media-page/animation-page/rain/rain.component';
import { GalaxyComponent } from './main_page/media-page/animation-page/galaxy/galaxy.component';
import { NeonComponent } from './main_page/media-page/animation-page/neon/neon.component';
import { ConwayComponent } from './main_page/media-page/animation-page/conway/conway.component';
import { LoadingComponent } from './main_page/media-page/animation-page/loading/loading.component';
import { MeshComponent } from './main_page/media-page/animation-page/mesh/mesh.component';
import { MusicPageComponent } from './main_page/media-page/music-page/music-page.component';
import { FinancePageComponent } from './main_page/finance-page/finance-page.component';
import { MediaPageComponent } from './main_page/media-page/media-page.component';

export const routes: Routes = [
  { path: '', component: HomePageComponent },
  { path: 'about', component: AboutPageComponent },
  { path: 'about/jay', component: AboutJayComponent },
  { path: 'about/site', component: AboutSiteComponent },
  { path: 'photos', component: PhotosPageComponent },
  { path: 'photos/museums', loadComponent: () => import('./main_page/media-page/photos-page/museums-page/museums-page.component').then(m => m.MuseumsPageComponent) },
  { path: 'photos/museums/met', loadComponent: () => import('./main_page/media-page/photos-page/met-photos/met-photos.component').then(m => m.MetPhotosComponent) },
  { path: 'photos/museums/cleveland', loadComponent: () => import('./main_page/media-page/photos-page/museum-gallery/museum-gallery.component').then(m => m.MuseumGalleryComponent), data: { museum: 'cleveland' } },
  { path: 'photos/museums/vam', loadComponent: () => import('./main_page/media-page/photos-page/museum-gallery/museum-gallery.component').then(m => m.MuseumGalleryComponent), data: { museum: 'vam' } },
  { path: 'photos/met', redirectTo: 'photos/museums/met', pathMatch: 'full' },
  { path: 'photos/:category', component: PhotosPageComponent },
  { path: 'library', redirectTo: 'writing', pathMatch: 'full' },
  { path: 'library/open-library', redirectTo: 'writing/open-library', pathMatch: 'full' },
  { path: 'writing/open-library', loadComponent: () => import('./main_page/media-page/library-page/open-library/open-library.component').then(m => m.OpenLibraryComponent) },
  { path: 'news', loadComponent: () => import('./main_page/media-page/news-page/news-page.component').then(m => m.NewsPageComponent) },
  { path: 'news/hacker-news', loadComponent: () => import('./main_page/media-page/news-page/hacker-news/hacker-news.component').then(m => m.HackerNewsComponent) },
  { path: 'news/on-this-day', loadComponent: () => import('./main_page/media-page/news-page/on-this-day/on-this-day.component').then(m => m.OnThisDayComponent) },
  { path: 'news/reddit', loadComponent: () => import('./main_page/media-page/news-page/reddit-news/reddit-news.component').then(m => m.RedditNewsComponent) },
  { path: 'news/bbc-npr-nyt', loadComponent: () => import('./main_page/media-page/news-page/rss-news/rss-news.component').then(m => m.RssNewsComponent), data: { source: 'all' } },
  { path: 'sports', loadComponent: () => import('./main_page/media-page/sports-page/sports-page.component').then(m => m.SportsPageComponent) },
  { path: 'sports/soccer', loadComponent: () => import('./main_page/media-page/sports-page/sport-detail/sport-detail.component').then(m => m.SportDetailComponent), data: { sport: 'soccer' } },
  { path: 'sports/football', loadComponent: () => import('./main_page/media-page/sports-page/sport-detail/sport-detail.component').then(m => m.SportDetailComponent), data: { sport: 'football' } },
  { path: 'sports/basketball', loadComponent: () => import('./main_page/media-page/sports-page/sport-detail/sport-detail.component').then(m => m.SportDetailComponent), data: { sport: 'basketball' } },
  { path: 'sports/baseball', loadComponent: () => import('./main_page/media-page/sports-page/sport-detail/sport-detail.component').then(m => m.SportDetailComponent), data: { sport: 'baseball' } },
  { path: 'sports/hockey', loadComponent: () => import('./main_page/media-page/sports-page/sport-detail/sport-detail.component').then(m => m.SportDetailComponent), data: { sport: 'hockey' } },
  { path: 'sports/tennis', loadComponent: () => import('./main_page/media-page/sports-page/sport-detail/sport-detail.component').then(m => m.SportDetailComponent), data: { sport: 'tennis' } },
  { path: 'wikipedia', loadComponent: () => import('./main_page/media-page/wikipedia-page/wikipedia-page.component').then(m => m.WikipediaPageComponent) },
  { path: 'animation', component: AnimationPageComponent },
  { path: 'animation/snowy-cabin', component: SnowyCabinComponent },
  { path: 'animation/fire', component: FireComponent },
  { path: 'animation/rain', component: RainComponent },
  { path: 'animation/galaxy', component: GalaxyComponent },
  { path: 'animation/neon', component: NeonComponent },
  { path: 'animation/conway', component: ConwayComponent },
  { path: 'animation/loading', component: LoadingComponent },
  { path: 'animation/mesh', component: MeshComponent },
  { path: 'animation/farm', loadComponent: () => import('./main_page/media-page/animation-page/farm/farm.component').then(m => m.FarmComponent) },
  { path: 'animation/aquarium', loadComponent: () => import('./main_page/media-page/animation-page/aquarium/aquarium.component').then(m => m.AquariumComponent) },
  { path: 'animation/savanna', loadComponent: () => import('./main_page/media-page/animation-page/savanna/savanna.component').then(m => m.SavannaComponent) },
  { path: 'animation/village', loadComponent: () => import('./main_page/media-page/animation-page/village/village.component').then(m => m.VillageComponent) },
  { path: 'animation/cyber', loadComponent: () => import('./main_page/media-page/animation-page/cyber/cyber.component').then(m => m.CyberComponent) },
  { path: 'animation/marble-run', loadComponent: () => import('./main_page/media-page/animation-page/marble-run/marble-run.component').then(m => m.MarbleRunComponent) },
  { path: 'animation/eyeball', loadComponent: () => import('./main_page/media-page/animation-page/eyeball/eyeball.component').then(m => m.EyeballComponent) },
  { path: 'animation/circus', loadComponent: () => import('./main_page/media-page/animation-page/circus/circus.component').then(m => m.CircusComponent) },
  { path: 'animation/flower', loadComponent: () => import('./main_page/media-page/animation-page/flower/flower.component').then(m => m.FlowerComponent) },
  { path: 'animation/kitten', loadComponent: () => import('./main_page/media-page/animation-page/kitten/kitten.component').then(m => m.KittenComponent) },
  { path: 'animation/fall', loadComponent: () => import('./main_page/media-page/animation-page/fall/fall.component').then(m => m.FallComponent) },
  { path: 'animation/highway', loadComponent: () => import('./main_page/media-page/animation-page/highway/highway.component').then(m => m.HighwayComponent) },
  { path: 'music', component: MusicPageComponent },
  { path: 'finance', component: FinancePageComponent },
  { path: 'finance/exchange-rates', loadComponent: () => import('./main_page/finance-page/exchange-rates/exchange-rates.component').then(m => m.ExchangeRatesComponent) },
  { path: 'finance/crypto', loadComponent: () => import('./main_page/finance-page/crypto-charts/crypto-charts.component').then(m => m.CryptoChartsComponent) },
  { path: 'finance/indexes', loadComponent: () => import('./main_page/finance-page/indexes/indexes.component').then(m => m.IndexesComponent) },
  { path: 'finance/stocks', loadComponent: () => import('./main_page/finance-page/stocks/stocks.component').then(m => m.StocksComponent) },
  { path: 'finance/economy', loadComponent: () => import('./main_page/finance-page/economy/economy.component').then(m => m.EconomyComponent) },
  { path: 'media', component: MediaPageComponent },
  { path: 'faith', loadComponent: () => import('./main_page/media-page/faith-page/faith-page.component').then(m => m.FaithPageComponent) },
  { path: 'faith/astrology', loadComponent: () => import('./main_page/media-page/faith-page/astrology/astrology.component').then(m => m.AstrologyComponent) },
  { path: 'faith/buddhism', loadComponent: () => import('./main_page/media-page/faith-page/buddhism/buddhism.component').then(m => m.BuddhismComponent) },
  { path: 'faith/christianity', loadComponent: () => import('./main_page/media-page/faith-page/christianity/christianity.component').then(m => m.ChristianityComponent) },
  { path: 'faith/hinduism', loadComponent: () => import('./main_page/media-page/faith-page/hinduism/hinduism.component').then(m => m.HinduismComponent) },
  { path: 'faith/islam', loadComponent: () => import('./main_page/media-page/faith-page/islam/islam.component').then(m => m.IslamComponent) },
  { path: 'faith/judaism', loadComponent: () => import('./main_page/media-page/faith-page/judaism/judaism.component').then(m => m.JudaismComponent) },
  { path: 'faith/tarot', loadComponent: () => import('./main_page/media-page/faith-page/tarot/tarot.component').then(m => m.TarotComponent) },
  { path: 'writing', component: WritingPageComponent },
  { path: 'writing/articles', component: ArticlesPageComponent },
  { path: 'writing/articles/:id', component: ArticleComponent },
  { path: 'writing/short-stories', component: ShortStoriesPageComponent },
  { path: 'writing/short-stories/:id', component: ShortStoryComponent },
  { path: 'writing/poems', component: PoemsPageComponent },
  { path: 'writing/poems/:id', component: PoemComponent },
  { path: 'writing/quotes', loadComponent: () => import('./main_page/media-page/writing-page/quotes-page/quotes-page.component').then(m => m.QuotesPageComponent) },
  { path: 'writing/quotes/:id', loadComponent: () => import('./main_page/media-page/writing-page/quote/quote.component').then(m => m.QuoteComponent) },
  { path: 'games', component: GamesPageComponent },
  { path: 'games/arcade', component: GamesPageComponent, data: { category: 'arcade' } },
  { path: 'games/adventure', loadComponent: () => import('./main_page/media-page/games-page/games/arcade/adventure/adventure-page.component').then(m => m.AdventurePageComponent) },
  { path: 'games/adventure/:id', loadComponent: () => import('./main_page/media-page/games-page/games/arcade/adventure/adventure-story.component').then(m => m.AdventureStoryComponent) },
  { path: 'games/brain', component: GamesPageComponent, data: { category: 'brain' } },
  { path: 'games/casino', component: GamesPageComponent, data: { category: 'casino' } },
  { path: 'games/multiplayer', component: GamesPageComponent, data: { category: 'multiplayer' } },
  { path: 'games/tic-tac-toe', loadComponent: () => import('./main_page/media-page/games-page/games/multiplayer/tic-tac-toe/tic-tac-toe.component').then(m => m.TicTacToeComponent) },
  { path: 'games/8-ball-pool', loadComponent: () => import('./main_page/media-page/games-page/games/multiplayer/eight-ball-pool/eight-ball-pool.component').then(m => m.EightBallPoolComponent) },
  { path: 'games/chess', loadComponent: () => import('./main_page/media-page/games-page/games/multiplayer/chess/chess.component').then(m => m.ChessComponent) },
  { path: 'games/blackjack', loadComponent: () => import('./main_page/media-page/games-page/games/casino/blackjack/blackjack.component').then(m => m.BlackjackComponent) },
  { path: 'games/slot-machine', loadComponent: () => import('./main_page/media-page/games-page/games/casino/slot-machine/slot-machine.component').then(m => m.SlotMachineComponent) },
  { path: 'games/sudoku', loadComponent: () => import('./main_page/media-page/games-page/games/brain/sudoku/sudoku.component').then(m => m.SudokuComponent) },
  { path: 'games/trivia', loadComponent: () => import('./main_page/media-page/games-page/games/brain/trivia/trivia.component').then(m => m.TriviaComponent) },
  { path: 'games/state-guesser', loadComponent: () => import('./main_page/media-page/games-page/games/brain/state-guesser/state-guesser.component').then(m => m.StateGuesserComponent) },
  { path: 'games/country-guesser', loadComponent: () => import('./main_page/media-page/games-page/games/brain/country-guesser/country-guesser.component').then(m => m.CountryGuesserComponent) },
  { path: 'games/math', loadComponent: () => import('./main_page/media-page/games-page/games/brain/math/math.component').then(m => m.MathComponent) },
  { path: 'games/matching', loadComponent: () => import('./main_page/media-page/games-page/games/brain/matching/matching.component').then(m => m.MatchingComponent) },
  { path: 'games/puzzle', loadComponent: () => import('./main_page/media-page/games-page/games/brain/puzzle/puzzle.component').then(m => m.PuzzleComponent) },
  { path: 'games/memory', loadComponent: () => import('./main_page/media-page/games-page/games/brain/memory/memory.component').then(m => m.MemoryComponent) },
  { path: 'games/minesweeper', loadComponent: () => import('./main_page/media-page/games-page/games/brain/minesweeper/minesweeper.component').then(m => m.MinesweeperComponent) },
  { path: 'games/connect-4', loadComponent: () => import('./main_page/media-page/games-page/games/multiplayer/connect-4/connect-4.component').then(m => m.Connect4Component) },
  { path: 'games/mancala', loadComponent: () => import('./main_page/media-page/games-page/games/multiplayer/mancala/mancala.component').then(m => m.MancalaComponent) },
  { path: 'games/racing', loadComponent: () => import('./main_page/media-page/games-page/games/multiplayer/racing/racing.component').then(m => m.RacingComponent) },
  { path: 'games/shootout', loadComponent: () => import('./main_page/media-page/games-page/games/multiplayer/shootout/shootout.component').then(m => m.ShootoutComponent) },
  { path: 'games/rock-paper-scissors', loadComponent: () => import('./main_page/media-page/games-page/games/multiplayer/rock-paper-scissors/rock-paper-scissors.component').then(m => m.RockPaperScissorsComponent) },
  { path: 'games/summoner', loadComponent: () => import('./main_page/media-page/games-page/games/multiplayer/summoner/summoner.component').then(m => m.SummonerComponent) },
  { path: 'games/roulette', loadComponent: () => import('./main_page/media-page/games-page/games/casino/roulette/roulette.component').then(m => m.RouletteComponent) },
  { path: 'games/lottery', loadComponent: () => import('./main_page/media-page/games-page/games/casino/lottery/lottery.component').then(m => m.LotteryComponent) },
  { path: 'games/solitaire', loadComponent: () => import('./main_page/media-page/games-page/games/casino/solitaire/solitaire.component').then(m => m.SolitaireComponent) },
  { path: 'games/word-guesser', loadComponent: () => import('./main_page/media-page/games-page/games/brain/word-guesser/word-guesser.component').then(m => m.WordGuesserComponent) },
  { path: 'games/penguin-fly', loadComponent: () => import('./main_page/media-page/games-page/games/arcade/penguin-fly/penguin-fly.component').then(m => m.PenguinFlyComponent) },
  { path: 'games/parkour', loadComponent: () => import('./main_page/media-page/games-page/games/arcade/parkour/parkour.component').then(m => m.ParkourComponent) },
  { path: 'games/infection', loadComponent: () => import('./main_page/media-page/games-page/games/arcade/infection/infection.component').then(m => m.InfectionComponent) },
  { path: 'games/traffic', loadComponent: () => import('./main_page/media-page/games-page/games/arcade/traffic/traffic.component').then(m => m.TrafficComponent) },
  { path: 'games/penguin-slide', loadComponent: () => import('./main_page/media-page/games-page/games/arcade/penguin-slide/penguin-slide.component').then(m => m.PenguinSlideComponent) },
  { path: 'games/pokedex', loadComponent: () => import('./main_page/media-page/games-page/games/arcade/pokedex/pokedex.component').then(m => m.PokedexComponent) },
  { path: 'games/coin-flip', loadComponent: () => import('./main_page/media-page/games-page/games/casino/coin-flip/coin-flip.component').then(m => m.CoinFlipComponent) },
  { path: 'games/dice', loadComponent: () => import('./main_page/media-page/games-page/games/casino/dice/dice.component').then(m => m.DiceComponent) },
  { path: 'games/2048', loadComponent: () => import('./main_page/media-page/games-page/games/brain/game-2048/game-2048.component').then(m => m.Game2048Component) },
  { path: 'games/reaction', loadComponent: () => import('./main_page/media-page/games-page/games/brain/reaction-game/reaction-game.component').then(m => m.ReactionGameComponent) },
  { path: 'games/sushi-maze', loadComponent: () => import('./main_page/media-page/games-page/games/arcade/sushi-maze/sushi-maze.component').then(m => m.SushiMazeComponent) },
  { path: 'games/block-drop', loadComponent: () => import('./main_page/media-page/games-page/games/arcade/block-drop/block-drop.component').then(m => m.BlockDropComponent) },
  { path: 'games/match', loadComponent: () => import('./main_page/media-page/games-page/games/arcade/match/match.component').then(m => m.MatchComponent) },
  { path: 'games/paint', loadComponent: () => import('./main_page/media-page/games-page/games/arcade/paint/paint.component').then(m => m.PaintComponent) },
  { path: 'games/tower-defense', loadComponent: () => import('./main_page/media-page/games-page/games/arcade/tower-defense/tower-defense.component').then(m => m.TowerDefenseComponent) },
  { path: 'games/snake', loadComponent: () => import('./main_page/media-page/games-page/games/arcade/snake/snake.component').then(m => m.SnakeComponent) },
  { path: 'misc', component: MiscPageComponent },
  { path: 'misc/calculator', loadComponent: () => import('./main_page/misc-page/calculator/calculator.component').then(m => m.CalculatorComponent) },
  { path: 'misc/notepad', component: NotepadComponent },
  { path: 'misc/weather', component: WeatherComponent },
  { path: 'misc/clock', component: ClockComponent },
  { path: 'misc/calendar', component: CalendarComponent },
  { path: 'misc/conversions', loadComponent: () => import('./main_page/misc-page/conversions/conversions.component').then(m => m.ConversionsComponent) },
  { path: 'misc/dictionary', loadComponent: () => import('./main_page/misc-page/dictionary/dictionary.component').then(m => m.DictionaryComponent) },
  { path: 'misc/schedule', loadComponent: () => import('./main_page/misc-page/schedule/schedule.component').then(m => m.ScheduleComponent) },
  { path: 'map', component: MapPageComponent },
  { path: 'map/leafletjs', loadComponent: () => import('./main_page/misc-page/map-page/leaflet-map/leaflet-map.component').then(m => m.LeafletMapComponent) },
  { path: 'map/nyc-subway', loadComponent: () => import('./main_page/misc-page/map-page/nyc-subway/nyc-subway.component').then(m => m.NycSubwayComponent) },
  { path: 'map/amcharts', loadComponent: () => import('./main_page/misc-page/map-page/USA-amcharts-map/amcharts-map.component').then(m => m.AmchartsMapComponent) },
  { path: 'map/world-capitals-amcharts', loadComponent: () => import('./main_page/misc-page/map-page/world-capitals-amcharts/world-capitals-amcharts.component').then(m => m.WorldCapitalsAmchartsComponent) },
  { path: 'map/globe-amcharts', loadComponent: () => import('./main_page/misc-page/map-page/globe-amcharts/globe-amcharts.component').then(m => m.RotatingGlobeComponent) },
  { path: 'map/solar-system', component: SolarSystemComponent },
  { path: 'map/solar-system/moon', loadComponent: () => import('./main_page/misc-page/map-page/solar-system/moon-amcharts/moon-amcharts.component').then(m => m.RotatingMoonComponent) },
  { path: 'map/solar-system/saturn', loadComponent: () => import('./main_page/misc-page/map-page/solar-system/saturn-amcharts/saturn-amcharts.component').then(m => m.SaturnAndItsRingsComponent) },
  { path: 'map/solar-system/jupiter', loadComponent: () => import('./main_page/misc-page/map-page/solar-system/jupiter-amcharts/jupiter-amcharts.component').then(m => m.JupiterAndItsMoonsComponent) },
  { path: 'map/solar-system/mars', loadComponent: () => import('./main_page/misc-page/map-page/solar-system/mars-amcharts/mars-amcharts.component').then(m => m.MarsLandingSitesComponent) },
  { path: 'shop', component: ShopPageComponent }
];
