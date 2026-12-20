import { CommonModule, isPlatformBrowser } from '@angular/common';
import {
  AfterViewInit,
  Component,
  ElementRef,
  Inject,
  NgZone,
  OnDestroy,
  OnInit,
  PLATFORM_ID,
  ViewChild
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import * as am5 from '@amcharts/amcharts5';
import * as am5map from '@amcharts/amcharts5/map';
import am5themes_Animated from '@amcharts/amcharts5/themes/Animated';
import am5geodata_worldLow from '@amcharts/amcharts5-geodata/worldLow';
import { GameInstructionsComponent } from '../../../../../../misc/game-instructions/game-instructions.component';
import { MuteButtonComponent } from '../../../../../../misc/mute-button/mute-button.component';
import { SoundEffectsService } from '../../../../../../services/sound-effects.service';
import { UserDataService } from '../../../../../../services/user-data.service';
import { AchievementsService } from '../../../../../../services/achievements.service';

export type GlobeGuesserMode = 'type' | 'click';

interface CountryEntry {
  id: string;
  name: string;
  aliases: string[];
  area: number;
}

// Territories and sub-pixel micro-islands excluded from the random quiz pool
// (still rendered on the globe so clicking them gives accurate feedback).
const EXCLUDED_QUIZ_IDS = new Set<string>([
  'AQ', 'BV', 'HM', 'GS', 'TF', 'UM-DQ', 'UM-FQ', 'UM-HQ', 'UM-JQ', 'UM-MQ', 'UM-WQ',
  'GO', 'JU', 'IO', 'GI', 'TK', 'CC', 'NF', 'PN', 'BL', 'MO', 'HK', 'MF', 'MS', 'VG',
  'SX', 'CK', 'SH', 'WF', 'GG', 'MP', 'AI', 'AS', 'TC', 'BM', 'KY', 'CX', 'VI', 'JE',
  'AW', 'NU', 'BQ', 'PM', 'GU', 'YT', 'GP', 'PF', 'IM', 'FO', 'CW', 'MQ', 'AX', 'RE',
  'PR', 'FK', 'NC', 'GF', 'GL', 'EH', 'SJ',
  'VA', 'NR', 'MC', 'TV', 'MV', 'MH', 'SM', 'LI', 'SC', 'KI', 'AG', 'GD', 'TO', 'FM',
  'MT', 'VC', 'LC', 'KN', 'PW', 'BB', 'AD', 'BH', 'SG', 'ST', 'DM', 'KM', 'CV', 'WS', 'MU'
]);

const DISPLAY_NAME_OVERRIDES: Record<string, string> = {
  LA: 'Laos',
  TR: 'Turkey',
  CI: 'Ivory Coast',
  PS: 'Palestine'
};

const COUNTRY_ALIASES: Record<string, string[]> = {
  US: ['usa', 'us', 'u.s.', 'u.s.a.', 'united states of america', 'america'],
  GB: ['uk', 'u.k.', 'great britain', 'britain', 'england'],
  AE: ['uae', 'u.a.e.', 'emirates'],
  LA: ['laos', "lao people's democratic republic", 'lao pdr'],
  TR: ['turkey', 'turkiye', 'türkiye'],
  CI: ['ivory coast', "cote d'ivoire", 'cote divoire'],
  CD: ['drc', 'dr congo', 'democratic republic of the congo', 'congo-kinshasa', 'congo kinshasa'],
  CG: ['congo', 'republic of the congo', 'congo-brazzaville', 'congo brazzaville'],
  CZ: ['czech republic', 'czechia'],
  SZ: ['swaziland', 'eswatini'],
  TL: ['east timor', 'timor leste', 'timor-leste'],
  MM: ['burma', 'myanmar'],
  MK: ['macedonia', 'north macedonia'],
  BA: ['bosnia', 'bosnia & herzegovina', 'bosnia and herzegovina'],
  TT: ['trinidad', 'trinidad & tobago', 'trinidad and tobago'],
  PG: ['png', 'papua new guinea'],
  CF: ['car', 'central african republic'],
  ZA: ['rsa', 'south africa'],
  NL: ['holland', 'the netherlands', 'netherlands'],
  BS: ['the bahamas', 'bahamas'],
  GM: ['the gambia', 'gambia'],
  PH: ['the philippines', 'philippines'],
  KR: ['republic of korea', 's korea', 'south korea'],
  KP: ['dprk', 'n korea', 'north korea'],
  RU: ['russian federation', 'russia'],
  IR: ['islamic republic of iran', 'iran'],
  SY: ['syrian arab republic', 'syria'],
  VN: ['viet nam', 'vietnam'],
  MD: ['republic of moldova', 'moldova'],
  TZ: ['united republic of tanzania', 'tanzania'],
  VE: ['bolivarian republic of venezuela', 'venezuela'],
  BO: ['plurinational state of bolivia', 'bolivia'],
  BN: ['brunei darussalam', 'brunei'],
  PS: ['palestine', 'palestinian territories'],
  GW: ['guinea bissau', 'guinea-bissau']
};

const COLOR_OCEAN = 0x0b1d3a;
const COLOR_LAND_TINT = 0x8e1c98;
const COLOR_HOVER = 0xae2206;
const COLOR_HIGHLIGHT = 0xffd54f;
const COLOR_CORRECT = 0x2ecc71;
const COLOR_WRONG = 0xe74c3c;

@Component({
  selector: 'app-country-guesser',
  standalone: true,
  imports: [CommonModule, FormsModule, GameInstructionsComponent, MuteButtonComponent],
  templateUrl: './country-guesser.component.html',
  styleUrl: './country-guesser.component.scss'
})
export class CountryGuesserComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('chartDiv') chartDiv!: ElementRef<HTMLDivElement>;
  @ViewChild('guessInputEl') guessInputEl?: ElementRef<HTMLInputElement>;

  showInstructions = true;
  mode: GlobeGuesserMode = 'type';
  currentCountry: CountryEntry | null = null;
  guessText = '';

  feedbackMessage = '';
  feedbackType: 'correct' | 'wrong' | null = null;
  isTransitioning = false;

  // Per-session counts
  sessionTypeRight = 0;
  sessionTypeWrong = 0;
  sessionClickRight = 0;
  sessionClickWrong = 0;

  // Persistent all-time stats
  totalPlayed = 0;
  totalTypeRight = 0;
  totalTypeWrong = 0;
  totalClickRight = 0;
  totalClickWrong = 0;

  private root?: am5.Root;
  private chart?: am5map.MapChart;
  private polygonSeries?: am5map.MapPolygonSeries;
  private mapReady = false;
  private quizCountries: CountryEntry[] = [];
  private allNamesById = new Map<string, string>();
  private nextRoundTimer: ReturnType<typeof setTimeout> | null = null;
  private readonly isBrowser: boolean;
  private clickStreak = 0;

  constructor(
    @Inject(PLATFORM_ID) platformId: Object,
    private ngZone: NgZone,
    private soundEffects: SoundEffectsService,
    private userData: UserDataService,
    private achievements: AchievementsService
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  ngOnInit(): void {
    this.showInstructions = !this.userData.shouldSkipInstructions('countryGuesser');
    this.totalPlayed = this.userData.getStat('countryGuesserPlayed');
    this.totalTypeRight = this.userData.getStat('countryGuesserTypeRight');
    this.totalTypeWrong = this.userData.getStat('countryGuesserTypeWrong');
    this.totalClickRight = this.userData.getStat('countryGuesserClickRight');
    this.totalClickWrong = this.userData.getStat('countryGuesserClickWrong');
  }

  ngAfterViewInit(): void {
    if (!this.isBrowser) {
      return;
    }
    this.initGlobe();
  }

  ngOnDestroy(): void {
    this.clearNextRoundTimer();
    this.root?.dispose();
  }

  get activeRight(): number {
    return this.mode === 'type' ? this.sessionTypeRight : this.sessionClickRight;
  }

  get activeWrong(): number {
    return this.mode === 'type' ? this.sessionTypeWrong : this.sessionClickWrong;
  }

  get activeAllTimeRight(): number {
    return this.mode === 'type' ? this.totalTypeRight : this.totalClickRight;
  }

  get activeAllTimeWrong(): number {
    return this.mode === 'type' ? this.totalTypeWrong : this.totalClickWrong;
  }

  onInstructionsStart(): void {
    this.showInstructions = false;
    if (!this.currentCountry && this.mapReady) {
      this.pickNextCountry();
    } else {
      this.focusInputSoon();
    }
  }

  setMode(newMode: GlobeGuesserMode): void {
    if (this.mode === newMode) {
      return;
    }
    this.clearNextRoundTimer();
    this.mode = newMode;
    this.feedbackMessage = '';
    this.feedbackType = null;
    this.isTransitioning = false;
    this.guessText = '';
    this.updatePolygonInteractivity();
    if (newMode === 'click') {
      this.resetZoom();
    }
    this.pickNextCountry();
  }

  resetZoom(): void {
    if (!this.chart) {
      return;
    }
    this.chart.animate({
      key: 'zoomLevel',
      to: 0.95,
      duration: 500,
      easing: am5.ease.out(am5.ease.cubic)
    });
  }

  centerHighlighted(): void {
    if (this.mode === 'type' && this.currentCountry) {
      this.rotateToCountry(this.currentCountry.id, true);
    }
  }

  submitGuess(): void {
    if (this.showInstructions || this.mode !== 'type' || this.isTransitioning || !this.currentCountry) {
      return;
    }
    const normalized = this.normalizeInput(this.guessText);
    if (!normalized) {
      return;
    }

    const isCorrect = this.currentCountry.aliases.includes(normalized);
    this.totalPlayed = this.userData.incrementStat('countryGuesserPlayed');
    this.isTransitioning = true;

    if (isCorrect) {
      this.sessionTypeRight++;
      this.totalTypeRight = this.userData.incrementStat('countryGuesserTypeRight');
      this.feedbackType = 'correct';
      this.feedbackMessage = `Correct! That's ${this.currentCountry.name}.`;
      this.soundEffects.playWin();
      this.setCountryFill(this.currentCountry.id, COLOR_CORRECT);
      this.scheduleNextRound(1000);
    } else {
      this.sessionTypeWrong++;
      this.totalTypeWrong = this.userData.incrementStat('countryGuesserTypeWrong');
      this.feedbackType = 'wrong';
      this.feedbackMessage = `Wrong! That was ${this.currentCountry.name}.`;
      this.soundEffects.playDeath();
      this.setCountryFill(this.currentCountry.id, COLOR_WRONG);
      this.scheduleNextRound(1500);
    }
  }

  skipCountry(): void {
    if (this.showInstructions || this.isTransitioning || !this.currentCountry) {
      return;
    }
    this.totalPlayed = this.userData.incrementStat('countryGuesserPlayed');
    this.isTransitioning = true;

    if (this.mode === 'type') {
      this.sessionTypeWrong++;
      this.totalTypeWrong = this.userData.incrementStat('countryGuesserTypeWrong');
      this.setCountryFill(this.currentCountry.id, COLOR_WRONG);
    } else {
      this.sessionClickWrong++;
      this.clickStreak = 0;
      this.totalClickWrong = this.userData.incrementStat('countryGuesserClickWrong');
      this.setCountryFill(this.currentCountry.id, COLOR_HIGHLIGHT);
      this.rotateToCountry(this.currentCountry.id, true);
    }

    this.feedbackType = 'wrong';
    this.feedbackMessage = `Skipped — that was ${this.currentCountry.name}.`;
    this.soundEffects.playDeath();
    this.scheduleNextRound(1600);
  }

  private initGlobe(): void {
    const root = am5.Root.new(this.chartDiv.nativeElement);
    this.root = root;

    root.setThemes([am5themes_Animated.new(root)]);

    const chart = root.container.children.push(
      am5map.MapChart.new(root, {
        panX: 'rotateX',
        panY: 'rotateY',
        projection: am5map.geoOrthographic(),
        minZoomLevel: 0.6,
        maxZoomLevel: 16,
        zoomLevel: 0.95,
        homeZoomLevel: 0.95,
        animationDuration: 700,
        background: am5.Rectangle.new(root, {
          fill: am5.color(0x101318),
          fillOpacity: 1
        })
      })
    );
    this.chart = chart;

    // Ocean globe sphere fallback beneath satellite imagery
    const backgroundSeries = chart.series.push(am5map.MapPolygonSeries.new(root, {}));
    backgroundSeries.mapPolygons.template.setAll({
      fill: am5.color(COLOR_OCEAN),
      fillOpacity: 1,
      strokeOpacity: 0
    });
    backgroundSeries.data.push({
      geometry: am5map.getGeoRectangle(90, 180, -90, -180)
    });

    // Satellite Earth texture from /map/globe-amcharts
    chart.series.push(
      am5map.MapRasterSeries.new(root, {
        src: 'https://cdn.amcharts.com/lib/5/geodata/images/earthDay2048.jpg',
        affectsBounds: false
      })
    );

    const graticuleSeries = chart.series.push(am5map.GraticuleSeries.new(root, {}));
    graticuleSeries.mapLines.template.setAll({
      strokeOpacity: 0.12,
      stroke: am5.color(0xffffff)
    });

    const polygonSeries = chart.series.push(
      am5map.MapPolygonSeries.new(root, {
        geoJSON: am5geodata_worldLow
      })
    );
    this.polygonSeries = polygonSeries;

    polygonSeries.mapPolygons.template.setAll({
      tooltipText: '',
      interactive: true,
      fill: am5.color(COLOR_LAND_TINT),
      fillOpacity: 0.14,
      stroke: am5.color(0xffffff),
      strokeOpacity: 0.78,
      strokeWidth: 0.85
    });

    polygonSeries.mapPolygons.template.states.create('hover', {
      fill: am5.color(COLOR_HOVER),
      fillOpacity: 0.72
    });

    const zoomControl = chart.set('zoomControl', am5map.ZoomControl.new(root, {}));
    zoomControl.homeButton.set('visible', true);

    chart.children.push(
      am5.Label.new(root, {
        text: 'Imagery: NASA Earth Observatory',
        fontSize: 11,
        fill: am5.color(0xffffff),
        fillOpacity: 0.55,
        x: am5.p100,
        centerX: am5.p100,
        dx: -12,
        y: am5.p100,
        centerY: am5.p100,
        dy: -8
      })
    );

    polygonSeries.mapPolygons.template.events.on('click', (ev) => {
      const dataItem = ev.target.dataItem;
      if (!dataItem) {
        return;
      }
      const dataContext = dataItem.dataContext as { id?: string; name?: string };
      if (!dataContext?.id) {
        return;
      }
      this.ngZone.run(() => {
        this.handleCountryClick(dataContext.id!);
      });
    });

    polygonSeries.events.on('datavalidated', () => {
      this.buildQuizPool();
      this.ngZone.run(() => {
        this.mapReady = true;
        this.updatePolygonInteractivity();
        this.pickNextCountry();
      });
    });
  }

  private buildQuizPool(): void {
    if (!this.polygonSeries) {
      return;
    }
    const pool: CountryEntry[] = [];
    this.allNamesById.clear();

    this.polygonSeries.dataItems.forEach((dataItem) => {
      const ctx = dataItem.dataContext as { id?: string; name?: string };
      const id = ctx?.id;
      const rawName = ctx?.name;
      if (!id || !rawName) {
        return;
      }
      const displayName = DISPLAY_NAME_OVERRIDES[id] ?? rawName;
      this.allNamesById.set(id, displayName);

      if (EXCLUDED_QUIZ_IDS.has(id)) {
        return;
      }

      const polygon = dataItem.get('mapPolygon');
      const geom = polygon?.get('geometry');
      const area = geom ? am5map.getGeoArea(geom) : 1;

      const aliasSet = new Set<string>();
      aliasSet.add(this.normalizeInput(displayName));
      aliasSet.add(this.normalizeInput(rawName));
      const extras = COUNTRY_ALIASES[id] ?? [];
      for (const extra of extras) {
        aliasSet.add(this.normalizeInput(extra));
      }

      pool.push({
        id,
        name: displayName,
        aliases: Array.from(aliasSet),
        area
      });
    });

    this.quizCountries = pool;
  }

  private handleCountryClick(clickedId: string): void {
    if (this.showInstructions || this.mode !== 'click' || this.isTransitioning || !this.currentCountry) {
      return;
    }

    const clickedName = this.allNamesById.get(clickedId) ?? clickedId;
    this.totalPlayed = this.userData.incrementStat('countryGuesserPlayed');
    this.isTransitioning = true;

    if (clickedId === this.currentCountry.id) {
      this.sessionClickRight++;
      this.clickStreak++;
      if (this.clickStreak >= 100) this.achievements.trackEvent('geographer');
      this.totalClickRight = this.userData.incrementStat('countryGuesserClickRight');
      this.feedbackType = 'correct';
      this.feedbackMessage = `Correct! You found ${this.currentCountry.name}.`;
      this.soundEffects.playWin();
      this.setCountryFill(clickedId, COLOR_CORRECT);
      this.scheduleNextRound(1000);
    } else {
      this.sessionClickWrong++;
      this.clickStreak = 0;
      this.totalClickWrong = this.userData.incrementStat('countryGuesserClickWrong');
      this.feedbackType = 'wrong';
      this.feedbackMessage = `Wrong! You clicked ${clickedName}. Rotating to ${this.currentCountry.name} (gold).`;
      this.soundEffects.playDeath();
      this.setCountryFill(clickedId, COLOR_WRONG);
      this.setCountryFill(this.currentCountry.id, COLOR_HIGHLIGHT);
      this.rotateToCountry(this.currentCountry.id, true);
      this.scheduleNextRound(1900);
    }
  }

  private pickNextCountry(): void {
    if (this.quizCountries.length === 0) {
      return;
    }
    const prevId = this.currentCountry?.id;
    let next = this.quizCountries[Math.floor(Math.random() * this.quizCountries.length)];
    if (this.quizCountries.length > 1) {
      while (next.id === prevId) {
        next = this.quizCountries[Math.floor(Math.random() * this.quizCountries.length)];
      }
    }

    this.currentCountry = next;
    this.guessText = '';
    this.feedbackMessage = '';
    this.feedbackType = null;
    this.isTransitioning = false;

    this.resetAllFills();
    if (this.mode === 'type') {
      this.setCountryFill(next.id, COLOR_HIGHLIGHT);
      this.rotateToCountry(next.id, true);
      this.focusInputSoon();
    }
  }

  private rotateToCountry(countryId: string, adjustZoom: boolean): void {
    if (!this.chart || !this.polygonSeries) {
      return;
    }
    const dataItem = this.polygonSeries.getDataItemById(countryId);
    const polygon = dataItem?.get('mapPolygon');
    const geom = polygon?.get('geometry');
    if (!geom) {
      return;
    }

    const centroid = am5map.getGeoCentroid(geom);
    const targetRotX = -centroid.longitude;
    const targetRotY = -centroid.latitude;

    // Normalize current rotationX so the globe takes the shortest spin path
    const currentRotX = this.chart.get('rotationX') ?? 0;
    const normalizedStart = targetRotX + ((((currentRotX - targetRotX) % 360) + 540) % 360) - 180;
    this.chart.set('rotationX', normalizedStart);

    this.chart.animate({
      key: 'rotationX',
      to: targetRotX,
      duration: 750,
      easing: am5.ease.out(am5.ease.cubic)
    });
    this.chart.animate({
      key: 'rotationY',
      to: targetRotY,
      duration: 750,
      easing: am5.ease.out(am5.ease.cubic)
    });

    if (adjustZoom) {
      const entry = this.quizCountries.find((c) => c.id === countryId);
      const area = entry ? entry.area : am5map.getGeoArea(geom);
      // am5map.getGeoArea returns spherical steradians (Earth total ~ 12.56; smaller countries < 0.002)
      let targetZoom = 1.05;
      if (area < 0.0004) {
        targetZoom = 3.6;
      } else if (area < 0.002) {
        targetZoom = 2.4;
      } else if (area < 0.01) {
        targetZoom = 1.55;
      }
      this.chart.animate({
        key: 'zoomLevel',
        to: targetZoom,
        duration: 750,
        easing: am5.ease.out(am5.ease.cubic)
      });
    }
  }

  private updatePolygonInteractivity(): void {
    if (!this.polygonSeries) {
      return;
    }
    const clickable = this.mode === 'click';
    this.polygonSeries.mapPolygons.each((polygon) => {
      polygon.set('interactive', clickable);
      polygon.set('cursorOverStyle', clickable ? 'pointer' : 'default');
    });
  }

  private resetAllFills(): void {
    if (!this.polygonSeries || !this.mapReady) {
      return;
    }
    this.polygonSeries.mapPolygons.each((polygon) => {
      polygon.setAll({
        fill: am5.color(COLOR_LAND_TINT),
        fillOpacity: 0.14,
        stroke: am5.color(0xffffff),
        strokeOpacity: 0.78,
        strokeWidth: 0.85
      });
      polygon.states.create('hover', {
        fill: am5.color(COLOR_HOVER),
        fillOpacity: 0.72
      });
    });
  }

  private setCountryFill(countryId: string, hexColor: number): void {
    if (!this.polygonSeries || !this.mapReady) {
      return;
    }
    const dataItem = this.polygonSeries.getDataItemById(countryId);
    const polygon = dataItem?.get('mapPolygon');
    if (polygon) {
      polygon.setAll({
        fill: am5.color(hexColor),
        fillOpacity: 0.9,
        stroke: am5.color(0xffffff),
        strokeOpacity: 1,
        strokeWidth: 2
      });
      polygon.states.create('hover', {
        fill: am5.color(hexColor),
        fillOpacity: 0.9
      });
    }
  }

  private scheduleNextRound(delayMs: number): void {
    this.clearNextRoundTimer();
    this.nextRoundTimer = setTimeout(() => {
      this.ngZone.run(() => {
        this.pickNextCountry();
      });
    }, delayMs);
  }

  private clearNextRoundTimer(): void {
    if (this.nextRoundTimer !== null) {
      clearTimeout(this.nextRoundTimer);
      this.nextRoundTimer = null;
    }
  }

  private focusInputSoon(): void {
    if (!this.isBrowser || this.showInstructions || this.mode !== 'type') {
      return;
    }
    setTimeout(() => {
      this.guessInputEl?.nativeElement.focus();
    }, 0);
  }

  private normalizeInput(value: string): string {
    return value
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim()
      .toLowerCase()
      .replace(/['’]/g, "'")
      .replace(/\s+/g, ' ');
  }
}
