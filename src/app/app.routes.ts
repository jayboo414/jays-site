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
import { LeafletMapComponent } from './main_page/misc-page/map-page/leaflet-map/leaflet-map.component';
import { AmchartsMapComponent } from './main_page/misc-page/map-page/USA-amcharts-map/amcharts-map.component';
import { WorldCapitalsAmchartsComponent } from './main_page/misc-page/map-page/world-capitals-amcharts/world-capitals-amcharts.component';
import { RotatingGlobeComponent } from './main_page/misc-page/map-page/globe-amcharts/globe-amcharts.component';
import { SolarSystemComponent } from './main_page/misc-page/map-page/solar-system/solar-system.component';
import { RotatingMoonComponent } from './main_page/misc-page/map-page/solar-system/moon-amcharts/moon-amcharts.component';
import { SaturnAndItsRingsComponent } from './main_page/misc-page/map-page/solar-system/saturn-amcharts/saturn-amcharts.component';
import { JupiterAndItsMoonsComponent } from './main_page/misc-page/map-page/solar-system/jupiter-amcharts/jupiter-amcharts.component';
import { MarsLandingSitesComponent } from './main_page/misc-page/map-page/solar-system/mars-amcharts/mars-amcharts.component';
import { ShopPageComponent } from './main_page/shop-page/shop-page.component';
import { ArticlesPageComponent } from './main_page/media-page/writing-page/articles-page/articles-page.component';
import { ArticleComponent } from './main_page/media-page/writing-page/article/article.component';
import { ShortStoriesPageComponent } from './main_page/media-page/writing-page/short-stories-page/short-stories-page.component';
import { ShortStoryComponent } from './main_page/media-page/writing-page/short-story/short-story.component';
import { TicTacToeComponent } from './main_page/media-page/games-page/games/multiplayer/tic-tac-toe/tic-tac-toe.component';
import { WordGuesserComponent } from './main_page/media-page/games-page/games/brain/word-guesser/word-guesser.component';
import { PenguinFlyComponent } from './main_page/media-page/games-page/games/arcade/penguin-fly/penguin-fly.component';
import { CoinFlipComponent } from './main_page/media-page/games-page/games/casino/coin-flip/coin-flip.component';
import { Game2048Component } from './main_page/media-page/games-page/games/brain/game-2048/game-2048.component';
import { ReactionGameComponent } from './main_page/media-page/games-page/games/brain/reaction-game/reaction-game.component';
import { SushiMazeComponent } from './main_page/media-page/games-page/games/arcade/sushi-maze/sushi-maze.component';
import { BlockDropComponent } from './main_page/media-page/games-page/games/arcade/block-drop/block-drop.component';
import { SnakeComponent } from './main_page/media-page/games-page/games/arcade/snake/snake.component';
import { EightBallPoolComponent } from './main_page/media-page/games-page/games/multiplayer/eight-ball-pool/eight-ball-pool.component';
import { ChessComponent } from './main_page/media-page/games-page/games/multiplayer/chess/chess.component';
import { BlackjackComponent } from './main_page/media-page/games-page/games/casino/blackjack/blackjack.component';
import { SlotMachineComponent } from './main_page/media-page/games-page/games/casino/slot-machine/slot-machine.component';
import { SudokuComponent } from './main_page/media-page/games-page/games/brain/sudoku/sudoku.component';
import { Connect4Component } from './main_page/media-page/games-page/games/multiplayer/connect-4/connect-4.component';
import { RouletteComponent } from './main_page/media-page/games-page/games/casino/roulette/roulette.component';
import { MiscPageComponent } from './main_page/misc-page/misc-page.component';
import { CalculatorComponent } from './main_page/misc-page/calculator/calculator.component';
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
  { path: 'photos/:category', component: PhotosPageComponent },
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
  { path: 'music', component: MusicPageComponent },
  { path: 'finance', component: FinancePageComponent },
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
  { path: 'games', component: GamesPageComponent },
  { path: 'games/arcade', component: GamesPageComponent, data: { category: 'arcade' } },
  { path: 'games/brain', component: GamesPageComponent, data: { category: 'brain' } },
  { path: 'games/casino', component: GamesPageComponent, data: { category: 'casino' } },
  { path: 'games/multiplayer', component: GamesPageComponent, data: { category: 'multiplayer' } },
  { path: 'games/tic-tac-toe', component: TicTacToeComponent },
  { path: 'games/8-ball-pool', component: EightBallPoolComponent },
  { path: 'games/chess', component: ChessComponent },
  { path: 'games/blackjack', component: BlackjackComponent },
  { path: 'games/slot-machine', component: SlotMachineComponent },
  { path: 'games/sudoku', component: SudokuComponent },
  { path: 'games/state-guesser', loadComponent: () => import('./main_page/media-page/games-page/games/brain/state-guesser/state-guesser.component').then(m => m.StateGuesserComponent) },
  { path: 'games/country-guesser', loadComponent: () => import('./main_page/media-page/games-page/games/brain/country-guesser/country-guesser.component').then(m => m.CountryGuesserComponent) },
  { path: 'games/math', loadComponent: () => import('./main_page/media-page/games-page/games/brain/math/math.component').then(m => m.MathComponent) },
  { path: 'games/minesweeper', loadComponent: () => import('./main_page/media-page/games-page/games/brain/minesweeper/minesweeper.component').then(m => m.MinesweeperComponent) },
  { path: 'games/connect-4', component: Connect4Component },
  { path: 'games/mancala', loadComponent: () => import('./main_page/media-page/games-page/games/multiplayer/mancala/mancala.component').then(m => m.MancalaComponent) },
  { path: 'games/racing', loadComponent: () => import('./main_page/media-page/games-page/games/multiplayer/racing/racing.component').then(m => m.RacingComponent) },
  { path: 'games/shootout', loadComponent: () => import('./main_page/media-page/games-page/games/multiplayer/shootout/shootout.component').then(m => m.ShootoutComponent) },
  { path: 'games/summoner', loadComponent: () => import('./main_page/media-page/games-page/games/multiplayer/summoner/summoner.component').then(m => m.SummonerComponent) },
  { path: 'games/roulette', component: RouletteComponent },
  { path: 'games/lottery', loadComponent: () => import('./main_page/media-page/games-page/games/casino/lottery/lottery.component').then(m => m.LotteryComponent) },
  { path: 'games/solitaire', loadComponent: () => import('./main_page/media-page/games-page/games/casino/solitaire/solitaire.component').then(m => m.SolitaireComponent) },
  { path: 'games/word-guesser', component: WordGuesserComponent },
  { path: 'games/penguin-fly', component: PenguinFlyComponent },
  { path: 'games/penguin-slide', loadComponent: () => import('./main_page/media-page/games-page/games/arcade/penguin-slide/penguin-slide.component').then(m => m.PenguinSlideComponent) },
  { path: 'games/coin-flip', component: CoinFlipComponent },
  { path: 'games/dice', loadComponent: () => import('./main_page/media-page/games-page/games/casino/dice/dice.component').then(m => m.DiceComponent) },
  { path: 'games/2048', component: Game2048Component },
  { path: 'games/reaction', component: ReactionGameComponent },
  { path: 'games/sushi-maze', component: SushiMazeComponent },
  { path: 'games/block-drop', component: BlockDropComponent },
  { path: 'games/match', loadComponent: () => import('./main_page/media-page/games-page/games/arcade/match/match.component').then(m => m.MatchComponent) },
  { path: 'games/paint', loadComponent: () => import('./main_page/media-page/games-page/games/arcade/paint/paint.component').then(m => m.PaintComponent) },
  { path: 'games/tower-defense', loadComponent: () => import('./main_page/media-page/games-page/games/arcade/tower-defense/tower-defense.component').then(m => m.TowerDefenseComponent) },
  { path: 'games/snake', component: SnakeComponent },
  { path: 'misc', component: MiscPageComponent },
  { path: 'misc/calculator', component: CalculatorComponent },
  { path: 'misc/notepad', component: NotepadComponent },
  { path: 'misc/weather', component: WeatherComponent },
  { path: 'misc/clock', component: ClockComponent },
  { path: 'misc/calendar', component: CalendarComponent },
  { path: 'misc/conversions', loadComponent: () => import('./main_page/misc-page/conversions/conversions.component').then(m => m.ConversionsComponent) },
  { path: 'misc/dictionary', loadComponent: () => import('./main_page/misc-page/dictionary/dictionary.component').then(m => m.DictionaryComponent) },
  { path: 'map', component: MapPageComponent },
  { path: 'map/leafletjs', component: LeafletMapComponent },
  { path: 'map/nyc-subway', loadComponent: () => import('./main_page/misc-page/map-page/nyc-subway/nyc-subway.component').then(m => m.NycSubwayComponent) },
  { path: 'map/amcharts', component: AmchartsMapComponent },
  { path: 'map/world-capitals-amcharts', component: WorldCapitalsAmchartsComponent },
  { path: 'map/globe-amcharts', component: RotatingGlobeComponent },
  { path: 'map/solar-system', component: SolarSystemComponent },
  { path: 'map/solar-system/moon', component: RotatingMoonComponent },
  { path: 'map/solar-system/saturn', component: SaturnAndItsRingsComponent },
  { path: 'map/solar-system/jupiter', component: JupiterAndItsMoonsComponent },
  { path: 'map/solar-system/mars', component: MarsLandingSitesComponent },
  { path: 'shop', component: ShopPageComponent }
];
