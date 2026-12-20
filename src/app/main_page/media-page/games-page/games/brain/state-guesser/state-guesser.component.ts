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
import am5geodata_usaLow from '@amcharts/amcharts5-geodata/usaLow';
import { GameInstructionsComponent } from '../../../../../../misc/game-instructions/game-instructions.component';
import { MuteButtonComponent } from '../../../../../../misc/mute-button/mute-button.component';
import { SoundEffectsService } from '../../../../../../services/sound-effects.service';
import { UserDataService } from '../../../../../../services/user-data.service';
import { AchievementsService } from '../../../../../../services/achievements.service';

export type GuesserMode = 'type' | 'click';

interface StateEntry {
  id: string;
  code: string;
  name: string;
}

const US_STATES: StateEntry[] = [
  { id: 'US-AL', code: 'AL', name: 'Alabama' },
  { id: 'US-AK', code: 'AK', name: 'Alaska' },
  { id: 'US-AZ', code: 'AZ', name: 'Arizona' },
  { id: 'US-AR', code: 'AR', name: 'Arkansas' },
  { id: 'US-CA', code: 'CA', name: 'California' },
  { id: 'US-CO', code: 'CO', name: 'Colorado' },
  { id: 'US-CT', code: 'CT', name: 'Connecticut' },
  { id: 'US-DE', code: 'DE', name: 'Delaware' },
  { id: 'US-FL', code: 'FL', name: 'Florida' },
  { id: 'US-GA', code: 'GA', name: 'Georgia' },
  { id: 'US-HI', code: 'HI', name: 'Hawaii' },
  { id: 'US-ID', code: 'ID', name: 'Idaho' },
  { id: 'US-IL', code: 'IL', name: 'Illinois' },
  { id: 'US-IN', code: 'IN', name: 'Indiana' },
  { id: 'US-IA', code: 'IA', name: 'Iowa' },
  { id: 'US-KS', code: 'KS', name: 'Kansas' },
  { id: 'US-KY', code: 'KY', name: 'Kentucky' },
  { id: 'US-LA', code: 'LA', name: 'Louisiana' },
  { id: 'US-ME', code: 'ME', name: 'Maine' },
  { id: 'US-MD', code: 'MD', name: 'Maryland' },
  { id: 'US-MA', code: 'MA', name: 'Massachusetts' },
  { id: 'US-MI', code: 'MI', name: 'Michigan' },
  { id: 'US-MN', code: 'MN', name: 'Minnesota' },
  { id: 'US-MS', code: 'MS', name: 'Mississippi' },
  { id: 'US-MO', code: 'MO', name: 'Missouri' },
  { id: 'US-MT', code: 'MT', name: 'Montana' },
  { id: 'US-NE', code: 'NE', name: 'Nebraska' },
  { id: 'US-NV', code: 'NV', name: 'Nevada' },
  { id: 'US-NH', code: 'NH', name: 'New Hampshire' },
  { id: 'US-NJ', code: 'NJ', name: 'New Jersey' },
  { id: 'US-NM', code: 'NM', name: 'New Mexico' },
  { id: 'US-NY', code: 'NY', name: 'New York' },
  { id: 'US-NC', code: 'NC', name: 'North Carolina' },
  { id: 'US-ND', code: 'ND', name: 'North Dakota' },
  { id: 'US-OH', code: 'OH', name: 'Ohio' },
  { id: 'US-OK', code: 'OK', name: 'Oklahoma' },
  { id: 'US-OR', code: 'OR', name: 'Oregon' },
  { id: 'US-PA', code: 'PA', name: 'Pennsylvania' },
  { id: 'US-RI', code: 'RI', name: 'Rhode Island' },
  { id: 'US-SC', code: 'SC', name: 'South Carolina' },
  { id: 'US-SD', code: 'SD', name: 'South Dakota' },
  { id: 'US-TN', code: 'TN', name: 'Tennessee' },
  { id: 'US-TX', code: 'TX', name: 'Texas' },
  { id: 'US-UT', code: 'UT', name: 'Utah' },
  { id: 'US-VT', code: 'VT', name: 'Vermont' },
  { id: 'US-VA', code: 'VA', name: 'Virginia' },
  { id: 'US-WA', code: 'WA', name: 'Washington' },
  { id: 'US-WV', code: 'WV', name: 'West Virginia' },
  { id: 'US-WI', code: 'WI', name: 'Wisconsin' },
  { id: 'US-WY', code: 'WY', name: 'Wyoming' }
];

const COLOR_DEFAULT = 0x8e1c98;
const COLOR_HOVER = 0xae2206;
const COLOR_HIGHLIGHT = 0xffd54f;
const COLOR_CORRECT = 0x2ecc71;
const COLOR_WRONG = 0xe74c3c;

@Component({
  selector: 'app-state-guesser',
  standalone: true,
  imports: [CommonModule, FormsModule, GameInstructionsComponent, MuteButtonComponent],
  templateUrl: './state-guesser.component.html',
  styleUrl: './state-guesser.component.scss'
})
export class StateGuesserComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('chartDiv') chartDiv!: ElementRef<HTMLDivElement>;
  @ViewChild('guessInputEl') guessInputEl?: ElementRef<HTMLInputElement>;

  showInstructions = true;
  mode: GuesserMode = 'type';
  currentState: StateEntry | null = null;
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
  private stateSeries?: am5map.MapPolygonSeries;
  private mapReady = false;
  private nextRoundTimer: ReturnType<typeof setTimeout> | null = null;
  private readonly isBrowser: boolean;
  private readonly stateById = new Map<string, StateEntry>(US_STATES.map((s) => [s.id, s]));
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
    this.showInstructions = !this.userData.shouldSkipInstructions('stateGuesser');
    this.totalPlayed = this.userData.getStat('stateGuesserPlayed');
    this.totalTypeRight = this.userData.getStat('stateGuesserTypeRight');
    this.totalTypeWrong = this.userData.getStat('stateGuesserTypeWrong');
    this.totalClickRight = this.userData.getStat('stateGuesserClickRight');
    this.totalClickWrong = this.userData.getStat('stateGuesserClickWrong');
  }

  ngAfterViewInit(): void {
    if (!this.isBrowser) {
      return;
    }
    this.initMap();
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
    if (!this.currentState) {
      this.pickNextState();
    } else {
      this.focusInputSoon();
    }
  }

  setMode(newMode: GuesserMode): void {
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
    this.pickNextState();
  }

  resetZoom(): void {
    this.chart?.goHome();
  }

  submitGuess(): void {
    if (this.showInstructions || this.mode !== 'type' || this.isTransitioning || !this.currentState) {
      return;
    }
    const normalized = this.normalizeInput(this.guessText);
    if (!normalized) {
      return;
    }

    const expectedName = this.normalizeInput(this.currentState.name);
    const expectedCode = this.currentState.code.toLowerCase();
    const isCorrect = normalized === expectedName || normalized === expectedCode;

    this.totalPlayed = this.userData.incrementStat('stateGuesserPlayed');
    this.isTransitioning = true;

    if (isCorrect) {
      this.sessionTypeRight++;
      this.totalTypeRight = this.userData.incrementStat('stateGuesserTypeRight');
      this.feedbackType = 'correct';
      this.feedbackMessage = `Correct! That's ${this.currentState.name}.`;
      this.soundEffects.playWin();
      this.setStateFill(this.currentState.id, COLOR_CORRECT);
      this.scheduleNextRound(900);
    } else {
      this.sessionTypeWrong++;
      this.totalTypeWrong = this.userData.incrementStat('stateGuesserTypeWrong');
      this.feedbackType = 'wrong';
      this.feedbackMessage = `Wrong! That was ${this.currentState.name}.`;
      this.soundEffects.playDeath();
      this.setStateFill(this.currentState.id, COLOR_WRONG);
      this.scheduleNextRound(1400);
    }
  }

  skipState(): void {
    if (this.showInstructions || this.isTransitioning || !this.currentState) {
      return;
    }
    this.totalPlayed = this.userData.incrementStat('stateGuesserPlayed');
    this.isTransitioning = true;

    if (this.mode === 'type') {
      this.sessionTypeWrong++;
      this.totalTypeWrong = this.userData.incrementStat('stateGuesserTypeWrong');
      this.setStateFill(this.currentState.id, COLOR_WRONG);
    } else {
      this.sessionClickWrong++;
      this.clickStreak = 0;
      this.totalClickWrong = this.userData.incrementStat('stateGuesserClickWrong');
      this.setStateFill(this.currentState.id, COLOR_HIGHLIGHT);
    }

    this.feedbackType = 'wrong';
    this.feedbackMessage = `Skipped — that was ${this.currentState.name}.`;
    this.soundEffects.playDeath();
    this.scheduleNextRound(1300);
  }

  private initMap(): void {
    const root = am5.Root.new(this.chartDiv.nativeElement);
    this.root = root;

    root.setThemes([am5themes_Animated.new(root)]);

    const chart = root.container.children.push(
      am5map.MapChart.new(root, {
        panX: 'translateX',
        panY: 'translateY',
        projection: am5map.geoAlbersUsa()
      })
    );
    this.chart = chart;

    chart.set('zoomControl', am5map.ZoomControl.new(root, {}));

    const stateSeries = chart.series.push(
      am5map.MapPolygonSeries.new(root, {
        geoJSON: am5geodata_usaLow,
        exclude: ['US-DC']
      })
    );
    this.stateSeries = stateSeries;

    stateSeries.mapPolygons.template.setAll({
      tooltipText: '',
      interactive: true,
      fill: am5.color(COLOR_DEFAULT),
      stroke: am5.color(0xffffff),
      strokeWidth: 1.5
    });

    stateSeries.mapPolygons.template.states.create('hover', {
      fill: am5.color(COLOR_HOVER)
    });

    stateSeries.mapPolygons.template.events.on('click', (ev) => {
      const dataItem = ev.target.dataItem;
      if (!dataItem) {
        return;
      }
      const dataContext = dataItem.dataContext as { id?: string; name?: string };
      if (!dataContext?.id) {
        return;
      }
      this.ngZone.run(() => {
        this.handleStateClick(dataContext.id!);
      });
    });

    stateSeries.events.on('datavalidated', () => {
      this.ngZone.run(() => {
        this.mapReady = true;
        this.updatePolygonInteractivity();
        this.pickNextState();
      });
    });
  }

  private handleStateClick(clickedId: string): void {
    if (this.showInstructions || this.mode !== 'click' || this.isTransitioning || !this.currentState) {
      return;
    }

    const clickedState = this.stateById.get(clickedId);
    if (!clickedState) {
      return;
    }

    this.totalPlayed = this.userData.incrementStat('stateGuesserPlayed');
    this.isTransitioning = true;

    if (clickedId === this.currentState.id) {
      this.sessionClickRight++;
      this.clickStreak++;
      if (this.clickStreak >= 50) this.achievements.trackEvent('traveler');
      this.totalClickRight = this.userData.incrementStat('stateGuesserClickRight');
      this.feedbackType = 'correct';
      this.feedbackMessage = `Correct! You found ${this.currentState.name}.`;
      this.soundEffects.playWin();
      this.setStateFill(clickedId, COLOR_CORRECT);
      this.scheduleNextRound(900);
    } else {
      this.sessionClickWrong++;
      this.clickStreak = 0;
      this.totalClickWrong = this.userData.incrementStat('stateGuesserClickWrong');
      this.feedbackType = 'wrong';
      this.feedbackMessage = `Wrong! You clicked ${clickedState.name}. ${this.currentState.name} is highlighted in gold.`;
      this.soundEffects.playDeath();
      this.setStateFill(clickedId, COLOR_WRONG);
      this.setStateFill(this.currentState.id, COLOR_HIGHLIGHT);
      this.scheduleNextRound(1500);
    }
  }

  private pickNextState(): void {
    const prevId = this.currentState?.id;
    let next = US_STATES[Math.floor(Math.random() * US_STATES.length)];
    if (US_STATES.length > 1) {
      while (next.id === prevId) {
        next = US_STATES[Math.floor(Math.random() * US_STATES.length)];
      }
    }

    this.currentState = next;
    this.guessText = '';
    this.feedbackMessage = '';
    this.feedbackType = null;
    this.isTransitioning = false;

    this.resetAllFills();
    if (this.mode === 'type') {
      this.setStateFill(next.id, COLOR_HIGHLIGHT);
      this.focusInputSoon();
    }
  }

  private updatePolygonInteractivity(): void {
    if (!this.stateSeries) {
      return;
    }
    const clickable = this.mode === 'click';
    this.stateSeries.mapPolygons.each((polygon) => {
      polygon.set('interactive', clickable);
      polygon.set('cursorOverStyle', clickable ? 'pointer' : 'default');
    });
  }

  private resetAllFills(): void {
    if (!this.stateSeries || !this.mapReady) {
      return;
    }
    this.stateSeries.mapPolygons.each((polygon) => {
      polygon.set('fill', am5.color(COLOR_DEFAULT));
      polygon.set('strokeWidth', 1.5);
      polygon.states.create('hover', {
        fill: am5.color(COLOR_HOVER)
      });
    });
  }

  private setStateFill(stateId: string, hexColor: number): void {
    if (!this.stateSeries || !this.mapReady) {
      return;
    }
    const dataItem = this.stateSeries.getDataItemById(stateId);
    const polygon = dataItem?.get('mapPolygon');
    if (polygon) {
      polygon.set('fill', am5.color(hexColor));
      polygon.set('strokeWidth', 2.5);
      polygon.states.create('hover', {
        fill: am5.color(hexColor)
      });
    }
  }

  private scheduleNextRound(delayMs: number): void {
    this.clearNextRoundTimer();
    this.nextRoundTimer = setTimeout(() => {
      this.ngZone.run(() => {
        this.pickNextState();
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
    return value.trim().toLowerCase().replace(/\s+/g, ' ');
  }
}
