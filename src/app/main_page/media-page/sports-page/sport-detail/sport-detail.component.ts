import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { AchievementsService } from '../../../../services/achievements.service';

export type SportKey = 'soccer' | 'football' | 'basketball' | 'baseball' | 'hockey' | 'tennis';
export type StandingsScope = 'division' | 'league' | 'overall';
export type MlbTab = 'standings' | 'schedule' | 'stats';
export type SeasonChoice = 'current' | 'last';
export type TeamTab = 'roster' | 'stats' | 'schedule';

export interface RosterPlayer {
  id: number;
  name: string;
  jersey: string;
  position: string;
  status: string;
}

export interface TeamStatItem {
  label: string;
  value: string;
}

interface LeagueInfo {
  id: string;
  name: string;
  region: string;
  teams: string;
  summary: string;
  highlights: string[];
}

interface SportInfo {
  title: string;
  icon: string;
  leagues: LeagueInfo[];
}

export interface StandingRow {
  teamId: string;
  name: string;
  shortName: string;
  abbr: string;
  logo: string;
  wins: number;
  losses: number;
  winPct: number;
  winPctDisplay: string;
  gb: string;
  rs: string;
  ra: string;
  diff: string;
  home: string;
  away: string;
  l10: string;
  streak: string;
  pts?: string;
}

export interface StandingGroup {
  title: string;
  rows: StandingRow[];
}

export interface ScheduleGame {
  gamePk: number;
  dateLabel: string;
  timeLabel: string;
  status: string;
  isPastOrLive: boolean;
  awayName: string;
  awayRecord: string;
  awayScore?: number;
  awayWinner?: boolean;
  homeName: string;
  homeRecord: string;
  homeScore?: number;
  homeWinner?: boolean;
  venue: string;
}

export interface StatLeaderRow {
  rank: number;
  name: string;
  team: string;
  value: string;
}

export interface StatCategory {
  key: string;
  label: string;
  group: 'Hitting' | 'Pitching';
  leaders: StatLeaderRow[];
}

export interface TennisRankingRow {
  rank: number;
  previous: number;
  trend: string;
  points: number;
  id: string;
  name: string;
  flag: string;
  country: string;
  countryCode: string;
  headshot: string;
  age: number | null;
}

interface EspnStat {
  name: string;
  value?: number;
  displayValue?: string;
}

interface EspnEntry {
  team?: {
    id?: string;
    displayName?: string;
    shortDisplayName?: string;
    abbreviation?: string;
    logos?: Array<{ href?: string }>;
  };
  stats?: EspnStat[];
}

interface EspnNode {
  name?: string;
  shortName?: string;
  children?: EspnNode[];
  standings?: { entries?: EspnEntry[] };
}

interface MlbScheduleResponse {
  dates?: Array<{
    date: string;
    games?: Array<{
      gamePk: number;
      gameDate: string;
      status?: { abstractGameState?: string; detailedState?: string };
      venue?: { name?: string };
      teams?: {
        away?: {
          team?: { name?: string };
          leagueRecord?: { wins?: number; losses?: number };
          score?: number;
          isWinner?: boolean;
        };
        home?: {
          team?: { name?: string };
          leagueRecord?: { wins?: number; losses?: number };
          score?: number;
          isWinner?: boolean;
        };
      };
    }>;
  }>;
}

interface MlbLeadersResponse {
  leagueLeaders?: Array<{
    leaderCategory?: string;
    statGroup?: string;
    leaders?: Array<{
      rank?: number;
      value?: string;
      person?: { fullName?: string };
      team?: { name?: string };
    }>;
  }>;
}

const HITTING_CATS: Array<{ key: string; label: string }> = [
  { key: 'homeRuns', label: 'Home Runs' },
  { key: 'battingAverage', label: 'Batting Avg' },
  { key: 'runsBattedIn', label: 'RBI' },
  { key: 'hits', label: 'Hits' },
  { key: 'runs', label: 'Runs' },
  { key: 'stolenBases', label: 'Stolen Bases' },
  { key: 'onBasePlusSlugging', label: 'OPS' }
];

const PITCHING_CATS: Array<{ key: string; label: string }> = [
  { key: 'earnedRunAverage', label: 'ERA' },
  { key: 'strikeouts', label: 'Strikeouts' },
  { key: 'wins', label: 'Wins' },
  { key: 'saves', label: 'Saves' },
  { key: 'whip', label: 'WHIP' }
];

const SOCCER_ESPN_CODES: Record<string, string> = {
  epl: 'eng.1',
  laliga: 'esp.1',
  ucl: 'uefa.champions',
  uel: 'uefa.europa',
  mls: 'usa.1',
  bundesliga: 'ger.1',
  seriea: 'ita.1',
  ligue1: 'fra.1',
  'usa.nwsl': 'usa.nwsl',
  'eng.w.1': 'eng.w.1',
  'esp.w.1': 'esp.w.1',
  'fra.w.1': 'fra.w.1',
  'ger.w.1': 'ger.w.1'
};

const SPORT_DATA: Record<SportKey, SportInfo> = {
  baseball: {
    title: 'BASEBALL',
    icon: '⚾',
    leagues: [
      {
        id: 'mlb',
        name: 'MLB',
        region: 'United States & Canada',
        teams: '30 Teams (AL & NL)',
        summary: 'Major League Baseball',
        highlights: []
      }
    ]
  },
  basketball: {
    title: 'BASKETBALL',
    icon: '🏀',
    leagues: [
      {
        id: 'nba',
        name: 'NBA',
        region: 'United States & Canada',
        teams: '30 Teams (East & West)',
        summary:
          'The National Basketball Association features 30 franchises across the Eastern and Western Conferences competing for the Larry O’Brien Trophy.',
        highlights: [
          'Game Format: Four 12-minute quarters with a 24-second shot clock',
          'Regular Season: 82 games plus the in-season NBA Cup',
          'Postseason: Play-In Tournament followed by four rounds of best-of-7 series'
        ]
      },
      {
        id: 'wnba',
        name: 'WNBA',
        region: 'United States & Canada',
        teams: '13+ Teams',
        summary:
          'The Women’s National Basketball Association showcases the world’s top women’s basketball players in a high-intensity summer season.',
        highlights: [
          'Game Format: Four 10-minute quarters with a 24-second shot clock',
          'Regular Season: 44-game schedule running May through September',
          'Postseason: Best-of-3 first round, best-of-5 semis, and best-of-7 Finals'
        ]
      }
    ]
  },
  football: {
    title: 'FOOTBALL',
    icon: '🏈',
    leagues: [
      {
        id: 'nfl',
        name: 'NFL',
        region: 'United States',
        teams: '32 Teams (AFC & NFC)',
        summary:
          'The National Football League is the top professional American football league, divided into the AFC and NFC with 4 divisions each.',
        highlights: [
          'Regular Season: 17 games per team across 18 weeks (Sept – early Jan)',
          'Playoffs: 14-team single-elimination bracket ending with the Super Bowl',
          'Scoring: Touchdown (6), Extra Point (1) / 2-Pt (2), Field Goal (3), Safety (2)'
        ]
      },
      {
        id: 'ncaaf',
        name: 'NCAAF',
        region: 'United States (NCAA)',
        teams: 'FBS (130+ Schools)',
        summary: 'NCAA Division I FBS College Football',
        highlights: []
      }
    ]
  },
  soccer: {
    title: 'SOCCER',
    icon: '⚽',
    leagues: [
      {
        id: 'epl',
        name: 'Premier League',
        region: 'England',
        teams: '20 Clubs',
        summary:
          'England’s top flight and the most-watched domestic football league globally, renowned for physical intensity and depth.',
        highlights: [
          'Season: 38 matches per club (home & away round-robin, Aug – May)',
          'Qualification: Top 4–5 qualify for UEFA Champions League',
          'Relegation: Bottom 3 clubs drop to the EFL Championship'
        ]
      },
      {
        id: 'laliga',
        name: 'La Liga',
        region: 'Spain',
        teams: '20 Clubs',
        summary:
          'Spain’s premier division, celebrated for technical ball control, tactical nuance, and historic clubs like Real Madrid and Barcelona.',
        highlights: [
          'Season: 38 matches per club (Aug – May)',
          'Tiebreaker: Head-to-head record takes priority over overall goal difference',
          'Relegation: Bottom 3 clubs drop to Segunda División'
        ]
      },
      {
        id: 'ucl',
        name: 'Champions League',
        region: 'Europe (UEFA)',
        teams: '36 Clubs (League Phase)',
        summary:
          'Europe’s elite annual club competition bringing together the top-finishing teams from domestic leagues across the continent.',
        highlights: [
          'League Phase: 36 clubs in a single table playing 8 matches each',
          'Knockouts: Top 8 advance directly to Round of 16; seeds 9–24 play a two-legged playoff',
          'Final: Single-match championship held at a neutral European stadium'
        ]
      },
      {
        id: 'uel',
        name: 'Europa League',
        region: 'Europe (UEFA)',
        teams: '36 Clubs (League Phase)',
        summary:
          'UEFA’s second-tier continental club tournament featuring competitive European sides battling for silverware and a Champions League berth.',
        highlights: [
          'Format: 36-team League Phase (8 games each) followed by two-legged knockouts',
          'Reward: Winner earns automatic qualification into next season’s Champions League',
          'Schedule: Matches primarily played on Thursday nights'
        ]
      },
      {
        id: 'mls',
        name: 'MLS',
        region: 'United States & Canada',
        teams: '30 Clubs (East & West)',
        summary:
          'Major League Soccer is the top-tier North American league, running a spring-to-autumn calendar ending with the MLS Cup Playoffs.',
        highlights: [
          'Regular Season: 34 matches per club (Feb – Oct) across two conferences',
          'Supporters’ Shield: Awarded to the club with the best regular-season record',
          'Playoffs: Best-of-3 Round One followed by single-elimination rounds to MLS Cup'
        ]
      },
      {
        id: 'bundesliga',
        name: 'Bundesliga',
        region: 'Germany',
        teams: '18 Clubs',
        summary:
          'Germany’s top division, famous for high-scoring attacking football, fan-owned 50+1 club culture, and packed stadiums.',
        highlights: [
          'Season: 34 matches per club (shortest of Europe’s big five leagues)',
          'Winter Break: Traditional pause between late December and mid-January',
          'Relegation: Bottom 2 drop directly; 16th plays a two-legged relegation playoff'
        ]
      },
      {
        id: 'seriea',
        name: 'Serie A',
        region: 'Italy',
        teams: '20 Clubs',
        summary:
          'Italy’s top-flight league, steeped in tactical mastery, defensive organization, and iconic rivalries across Milan, Turin, Rome, and Naples.',
        highlights: [
          'Season: 38 matches per club competing for the Scudetto',
          'Tiebreaker: Championship or relegation ties are settled by a one-off playoff match',
          'Relegation: Bottom 3 clubs drop to Serie B'
        ]
      },
      {
        id: 'ligue1',
        name: 'Ligue 1',
        region: 'France',
        teams: '18 Clubs',
        summary:
          'France’s top professional division, renowned as a premier talent pipeline producing world-class young players.',
        highlights: [
          'Season: 34 matches per club (Aug – May)',
          'Qualification: Top clubs earn spots in UEFA Champions League & Europa League',
          'Relegation: Bottom 2 drop directly; 16th enters a promotion/relegation playoff'
        ]
      },
      {
        id: 'usa.nwsl',
        name: 'NWSL',
        region: 'USA',
        teams: '14+ Clubs',
        summary:
          'The National Women’s Soccer League (NWSL) is the top-tier professional women’s soccer league in the United States (alongside the Division I USL Super League).',
        highlights: [
          'Official Name: National Women’s Soccer League (NWSL)',
          'ESPN API Code: usa.nwsl',
          'Format: Regular-season table leading into the NWSL Championship Playoffs'
        ]
      },
      {
        id: 'eng.w.1',
        name: 'WSL',
        region: 'England',
        teams: '12 Clubs',
        summary:
          'The Women’s Super League (Barclays WSL) is the highest tier of women’s club football in England.',
        highlights: [
          'Official Name: Women’s Super League (WSL / Barclays WSL)',
          'ESPN API Code: eng.w.1',
          'Qualification: Top 3 qualify for the UEFA Women’s Champions League'
        ]
      },
      {
        id: 'esp.w.1',
        name: 'Liga F',
        region: 'Spain',
        teams: '16 Clubs',
        summary:
          'Liga F (Primera División Femenina) is Spain’s premier women’s professional football league.',
        highlights: [
          'Official Name: Liga F (Primera División Femenina)',
          'ESPN API Code: esp.w.1',
          'Season: 30 matches per club (home & away round-robin)'
        ]
      },
      {
        id: 'fra.w.1',
        name: 'Première Ligue',
        region: 'France',
        teams: '12 Clubs',
        summary:
          'Arkema Première Ligue (formerly Division 1 Féminine) is the top division of women’s football in France.',
        highlights: [
          'Official Name: Première Ligue (Arkema Première Ligue)',
          'ESPN API Code: fra.w.1',
          'Postseason: Top 4 advance to a knockout playoff for the French title'
        ]
      },
      {
        id: 'ger.w.1',
        name: 'Frauen-Bundesliga',
        region: 'Germany',
        teams: '12 Clubs',
        summary:
          'The Frauen-Bundesliga (Google Pixel Frauen-Bundesliga) is the highest level of women’s club football in Germany.',
        highlights: [
          'Official Name: Frauen-Bundesliga (Google Pixel Frauen-Bundesliga)',
          'ESPN API Code: ger.w.1',
          'Qualification: Top 3 qualify for the UEFA Women’s Champions League'
        ]
      }
    ]
  },
  hockey: {
    title: 'HOCKEY',
    icon: '🏒',
    leagues: [
      {
        id: 'nhl',
        name: 'NHL',
        region: 'United States & Canada',
        teams: '32 Teams (East & West)',
        summary: 'National Hockey League',
        highlights: []
      }
    ]
  },
  tennis: {
    title: 'TENNIS',
    icon: '🎾',
    leagues: [
      {
        id: 'atp',
        name: "Men's Singles (ATP)",
        region: 'Worldwide',
        teams: 'Top 150 Singles',
        summary: 'ATP Tour official men’s singles world rankings.',
        highlights: []
      },
      {
        id: 'wta',
        name: "Women's Singles (WTA)",
        region: 'Worldwide',
        teams: 'Top 150 Singles',
        summary: 'WTA Tour official women’s singles world rankings.',
        highlights: []
      }
    ]
  }
};

@Component({
  selector: 'app-sport-detail',
  standalone: true,
  imports: [TranslatePipe],
  templateUrl: './sport-detail.component.html',
  styleUrl: './sport-detail.component.scss'
})
export class SportDetailComponent implements OnInit {
  sportKey: SportKey = 'soccer';
  info: SportInfo = SPORT_DATA.soccer;
  selectedLeague!: LeagueInfo;

  readonly currentYear = new Date().getFullYear();
  readonly lastYear = this.currentYear - 1;
  seasonChoice: SeasonChoice = 'current';
  mlbTab: MlbTab = 'standings';
  standingsScope: StandingsScope = 'division';

  standingsLoading = false;
  standingsError = '';
  private mlbDivisions: StandingGroup[] = [];
  private mlbLeagues: StandingGroup[] = [];
  private mlbOverall: StandingGroup[] = [];

  scheduleLoading = false;
  scheduleError = '';
  scheduleGames: ScheduleGame[] = [];

  statsLoading = false;
  statsError = '';
  statCategories: StatCategory[] = [];
  selectedStatKey = 'homeRuns';

  // Tennis Rankings state
  tennisLoading = false;
  tennisError = '';
  tennisRankings: TennisRankingRow[] = [];
  tennisSubtitle = '';
  private ncaafRawLeaders = new Map<
    string,
    Array<{ value: string; athleteUrl: string; teamUrl: string }>
  >();
  private refNameCache = new Map<string, string>();

  // Selected Team Detail state
  selectedTeam: StandingRow | null = null;
  teamTab: TeamTab = 'roster';
  teamLoading = false;
  teamError = '';
  teamRoster: RosterPlayer[] = [];
  teamHittingStats: TeamStatItem[] = [];
  teamPitchingStats: TeamStatItem[] = [];
  teamSchedule: ScheduleGame[] = [];
  private mlbTeamsCache: Array<{ id: number; name: string; abbreviation: string }> = [];

  constructor(
    private route: ActivatedRoute,
    private achievements: AchievementsService
  ) { }

  ngOnInit(): void {
    const key = this.route.snapshot.data['sport'] as SportKey | undefined;
    this.sportKey = key ?? 'soccer';
    this.info = SPORT_DATA[this.sportKey];
    this.selectedLeague = this.info.leagues[0];
    this.achievements.trackSportLeague(this.selectedLeague.id);

    if (this.sportKey === 'tennis') {
      void this.loadTennisRankings();
    } else if (this.hasLiveMlb) {
      void this.loadActiveMlbTab();
    }
  }

  get activeYear(): number {
    if (this.selectedLeague?.id === 'nba' || this.selectedLeague?.id === 'nhl') {
      // NBA & NHL 2026-27 season is ESPN season 2027; last season (2025-26) is 2026
      const winterCurrent = this.currentYear + 1;
      return this.seasonChoice === 'current' ? winterCurrent : winterCurrent - 1;
    }
    return this.seasonChoice === 'current' ? this.currentYear : this.lastYear;
  }

  get seasonDisplayLabel(): string {
    if (this.selectedLeague?.id === 'nba' || this.selectedLeague?.id === 'nhl') {
      const endYr = this.activeYear;
      return `${endYr - 1}-${String(endYr).slice(-2)}`;
    }
    return String(this.activeYear);
  }

  get soccerCode(): string | null {
    return this.sportKey === 'soccer' ? (SOCCER_ESPN_CODES[this.selectedLeague?.id] ?? null) : null;
  }

  get hasLiveMlb(): boolean {
    return (
      this.selectedLeague?.id === 'mlb' ||
      this.selectedLeague?.id === 'nba' ||
      this.selectedLeague?.id === 'wnba' ||
      this.selectedLeague?.id === 'nfl' ||
      this.selectedLeague?.id === 'ncaaf' ||
      this.selectedLeague?.id === 'nhl' ||
      !!this.soccerCode
    );
  }

  get activeGroups(): StandingGroup[] {
    if (this.standingsScope === 'division') return this.mlbDivisions;
    if (this.standingsScope === 'league') return this.mlbLeagues;
    return this.mlbOverall;
  }

  get activeStatCategory(): StatCategory | null {
    return this.statCategories.find((c) => c.key === this.selectedStatKey) ?? this.statCategories[0] ?? null;
  }

  selectLeague(league: LeagueInfo): void {
    if (this.selectedLeague?.id === league.id) return;
    this.selectedLeague = league;
    this.achievements.trackSportLeague(league.id);
    this.selectedTeam = null;
    this.mlbDivisions = [];
    this.mlbLeagues = [];
    this.mlbOverall = [];
    this.scheduleGames = [];
    this.statCategories = [];
    this.standingsError = '';
    this.scheduleError = '';
    this.statsError = '';
    this.tennisRankings = [];
    this.tennisError = '';
    if (this.sportKey === 'tennis') {
      void this.loadTennisRankings();
    } else if (this.hasLiveMlb) {
      void this.loadActiveMlbTab();
    }
  }

  setMlbTab(tab: MlbTab): void {
    this.selectedTeam = null;
    this.mlbTab = tab;
    void this.loadActiveMlbTab();
  }

  setSeason(choice: SeasonChoice): void {
    if (this.seasonChoice === choice) return;
    this.seasonChoice = choice;
    this.mlbDivisions = [];
    this.mlbLeagues = [];
    this.mlbOverall = [];
    this.scheduleGames = [];
    this.statCategories = [];
    if (this.selectedTeam) {
      void this.loadSelectedTeamData();
    } else {
      void this.loadActiveMlbTab();
    }
  }

  openTeam(row: StandingRow): void {
    this.selectedTeam = row;
    this.teamTab = 'roster';
    void this.loadSelectedTeamData();
  }

  closeTeam(): void {
    this.selectedTeam = null;
    this.teamError = '';
  }

  setTeamTab(tab: TeamTab): void {
    this.teamTab = tab;
  }

  async loadSelectedTeamData(): Promise<void> {
    if (!this.selectedTeam) return;
    this.teamLoading = true;
    this.teamError = '';
    this.teamRoster = [];
    this.teamHittingStats = [];
    this.teamPitchingStats = [];
    this.teamSchedule = [];

    try {
      if (this.selectedLeague.id === 'nba' || this.selectedLeague.id === 'wnba') {
        await this.loadSelectedBasketballTeamData(
          this.selectedTeam.teamId,
          this.selectedLeague.id
        );
        return;
      }

      if (this.selectedLeague.id === 'nhl') {
        await this.loadSelectedHockeyTeamData(this.selectedTeam.teamId);
        return;
      }

      if (this.selectedLeague.id === 'nfl' || this.selectedLeague.id === 'ncaaf') {
        await this.loadSelectedFootballTeamData(
          this.selectedTeam.teamId,
          this.selectedLeague.id === 'nfl' ? 'nfl' : 'college-football'
        );
        return;
      }

      if (this.soccerCode) {
        if (this.soccerCode === 'ger.w.1') {
          await this.loadOpenLigaTeamData(this.selectedTeam);
          return;
        }
        await this.loadSelectedSoccerTeamData(this.soccerCode, this.selectedTeam);
        return;
      }

      const mlbTeamId = await this.resolveMlbTeamId(this.selectedTeam);
      if (!mlbTeamId) {
        throw new Error(`Could not match ${this.selectedTeam.name} in MLB Stats API.`);
      }

      const year = this.activeYear;
      const schedRange =
        this.seasonChoice === 'current'
          ? `startDate=${year}-09-01&endDate=${year + 1}-04-15`
          : `season=${year}`;

      const [rosterRes, statsRes, schedRes] = await Promise.all([
        fetch(`https://statsapi.mlb.com/api/v1/teams/${mlbTeamId}/roster?season=${year}`),
        fetch(`https://statsapi.mlb.com/api/v1/teams/${mlbTeamId}/stats?stats=season&group=hitting,pitching&season=${year}`),
        fetch(`https://statsapi.mlb.com/api/v1/schedule?sportId=1&teamId=${mlbTeamId}&${schedRange}`)
      ]);

      if (rosterRes.ok) {
        const rJson = (await rosterRes.json()) as {
          roster?: Array<{
            jerseyNumber?: string;
            person?: { id?: number; fullName?: string };
            position?: { abbreviation?: string };
            status?: { description?: string };
          }>;
        };
        this.teamRoster = (rJson.roster ?? []).map((p, idx) => ({
          id: p.person?.id ?? idx,
          name: p.person?.fullName ?? 'Unknown',
          jersey: p.jerseyNumber || '-',
          position: p.position?.abbreviation || '-',
          status: p.status?.description || 'Active'
        }));
      }

      if (statsRes.ok) {
        const sJson = (await statsRes.json()) as {
          stats?: Array<{
            group?: { displayName?: string };
            splits?: Array<{ stat?: Record<string, string | number> }>;
          }>;
        };
        const hitStat = sJson.stats?.find((s) => s.group?.displayName === 'hitting')?.splits?.[0]?.stat;
        const pitchStat = sJson.stats?.find((s) => s.group?.displayName === 'pitching')?.splits?.[0]?.stat;

        if (hitStat) {
          this.teamHittingStats = [
            { label: 'AVG', value: String(hitStat['avg'] ?? '-') },
            { label: 'OBP', value: String(hitStat['obp'] ?? '-') },
            { label: 'SLG', value: String(hitStat['slg'] ?? '-') },
            { label: 'OPS', value: String(hitStat['ops'] ?? '-') },
            { label: 'Runs', value: String(hitStat['runs'] ?? '-') },
            { label: 'Hits', value: String(hitStat['hits'] ?? '-') },
            { label: 'HR', value: String(hitStat['homeRuns'] ?? '-') },
            { label: 'RBI', value: String(hitStat['rbi'] ?? '-') },
            { label: 'SB', value: String(hitStat['stolenBases'] ?? '-') }
          ];
        }

        if (pitchStat) {
          this.teamPitchingStats = [
            { label: 'ERA', value: String(pitchStat['era'] ?? '-') },
            { label: 'WHIP', value: String(pitchStat['whip'] ?? '-') },
            { label: 'Wins', value: String(pitchStat['wins'] ?? '-') },
            { label: 'Losses', value: String(pitchStat['losses'] ?? '-') },
            { label: 'Saves', value: String(pitchStat['saves'] ?? '-') },
            { label: 'Strikeouts', value: String(pitchStat['strikeOuts'] ?? '-') },
            { label: 'IP', value: String(pitchStat['inningsPitched'] ?? '-') },
            { label: 'AVG Against', value: String(pitchStat['avg'] ?? '-') }
          ];
        }
      }

      if (schedRes.ok) {
        const scJson = (await schedRes.json()) as MlbScheduleResponse;
        this.teamSchedule = this.parseScheduleResponse(scJson);
      }
    } catch (err) {
      this.teamError =
        err instanceof Error ? err.message : 'Failed to load team details.';
    } finally {
      this.teamLoading = false;
    }
  }

  private async loadSelectedBasketballTeamData(
    teamId: string,
    leagueSlug: 'nba' | 'wnba'
  ): Promise<void> {
    const year = this.activeYear;
    const [rosterRes, statsRes, schedRes] = await Promise.all([
      fetch(`https://site.api.espn.com/apis/site/v2/sports/basketball/${leagueSlug}/teams/${teamId}/roster`),
      fetch(`https://site.api.espn.com/apis/site/v2/sports/basketball/${leagueSlug}/teams/${teamId}/statistics?season=${year}`),
      fetch(`https://site.api.espn.com/apis/site/v2/sports/basketball/${leagueSlug}/teams/${teamId}/schedule?season=${year}`)
    ]);

    if (rosterRes.ok) {
      const rJson = (await rosterRes.json()) as {
        athletes?: Array<{
          id?: string;
          fullName?: string;
          jersey?: string;
          position?: { abbreviation?: string };
          status?: { name?: string };
        }>;
      };
      this.teamRoster = (rJson.athletes ?? []).map((a, idx) => ({
        id: Number(a.id) || idx,
        name: a.fullName ?? 'Unknown',
        jersey: a.jersey || '-',
        position: a.position?.abbreviation || '-',
        status: a.status?.name || 'Active'
      }));
    }

    if (statsRes.ok) {
      const sJson = (await statsRes.json()) as {
        results?: {
          stats?: {
            categories?: Array<{
              name?: string;
              stats?: Array<{ name?: string; displayName?: string; displayValue?: string }>;
            }>;
          };
        };
      };
      const cats = sJson.results?.stats?.categories ?? [];
      const off = cats.find((c) => c.name === 'offensive')?.stats ?? [];
      const def = cats.find((c) => c.name === 'defensive')?.stats ?? [];
      const gen = cats.find((c) => c.name === 'general')?.stats ?? [];
      const pick = (arr: typeof off, names: string[]): TeamStatItem[] =>
        names
          .map((n) => arr.find((s) => s.name === n))
          .filter((s): s is NonNullable<typeof s> => Boolean(s))
          .map((s) => ({ label: s.displayName || s.name || '', value: s.displayValue || '-' }));

      this.teamHittingStats = pick(off, [
        'avgPoints',
        'fieldGoalPct',
        'threePointFieldGoalPct',
        'freeThrowPct',
        'avgAssists',
        'avgTurnovers'
      ]);
      this.teamPitchingStats = [
        ...pick(def, ['avgBlocks', 'avgSteals', 'avgDefensiveRebounds']),
        ...pick(gen, ['avgRebounds', 'assistTurnoverRatio'])
      ];
    }

    if (schedRes.ok) {
      const scJson = (await schedRes.json()) as {
        events?: Array<{
          id?: string;
          date?: string;
          competitions?: Array<{
            venue?: { fullName?: string };
            status?: { type?: { state?: string; shortDetail?: string } };
            competitors?: Array<{
              homeAway?: string;
              winner?: boolean;
              score?: { displayValue?: string };
              team?: { displayName?: string };
            }>;
          }>;
        }>;
      };
      this.teamSchedule = (scJson.events ?? []).map((ev, idx) => {
        const comp = ev.competitions?.[0];
        const away = comp?.competitors?.find((c) => c.homeAway === 'away');
        const home = comp?.competitors?.find((c) => c.homeAway === 'home');
        const dt = ev.date ? new Date(ev.date) : new Date();
        const state = comp?.status?.type?.state ?? 'pre';
        const isPastOrLive = state === 'post' || state === 'in';
        return {
          gamePk: Number(ev.id) || idx,
          dateLabel: dt.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }),
          timeLabel: dt.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }),
          status: comp?.status?.type?.shortDetail || state,
          isPastOrLive,
          awayName: away?.team?.displayName ?? 'Away',
          awayRecord: '',
          awayScore: isPastOrLive ? Number(away?.score?.displayValue) : undefined,
          awayWinner: away?.winner,
          homeName: home?.team?.displayName ?? 'Home',
          homeRecord: '',
          homeScore: isPastOrLive ? Number(home?.score?.displayValue) : undefined,
          homeWinner: home?.winner,
          venue: comp?.venue?.fullName ?? ''
        };
      });
    }
  }

  async loadNbaStandings(): Promise<void> {
    this.standingsLoading = true;
    this.standingsError = '';

    try {
      const res = await fetch(
        `https://site.api.espn.com/apis/v2/sports/basketball/nba/standings?level=3&season=${this.activeYear}`
      );
      if (!res.ok) {
        throw new Error(`ESPN NBA standings error (${res.status}).`);
      }

      const data = (await res.json()) as EspnNode;
      const divisions: StandingGroup[] = [];
      const conferences: StandingGroup[] = [];
      const allTeams: StandingRow[] = [];

      for (const confNode of data.children ?? []) {
        const confRows: StandingRow[] = [];
        for (const divNode of confNode.children ?? []) {
          const rows = (divNode.standings?.entries ?? [])
            .map((entry) => this.mapNbaEntry(entry))
            .sort((a, b) => b.winPct - a.winPct || b.wins - a.wins);
          divisions.push({
            title: divNode.name || divNode.shortName || 'Division',
            rows
          });
          confRows.push(...rows);
        }

        const sortedConf = this.withComputedGb(
          [...confRows].sort((a, b) => b.winPct - a.winPct || b.wins - a.wins)
        );
        conferences.push({
          title: confNode.name || confNode.shortName || 'Conference',
          rows: sortedConf
        });
        allTeams.push(...sortedConf);
      }

      const sortedOverall = this.withComputedGb(
        [...allTeams].sort((a, b) => b.winPct - a.winPct || b.wins - a.wins)
      );

      this.mlbDivisions = divisions;
      this.mlbLeagues = conferences;
      this.mlbOverall = [{ title: `NBA Overall (${this.seasonDisplayLabel})`, rows: sortedOverall }];
    } catch (err) {
      this.standingsError =
        err instanceof Error ? err.message : 'Failed to load NBA standings.';
    } finally {
      this.standingsLoading = false;
    }
  }

  private mapNbaEntry(entry: EspnEntry): StandingRow {
    const statMap = new Map<string, EspnStat>();
    for (const s of entry.stats ?? []) {
      statMap.set(s.name, s);
    }
    const getVal = (name: string) => statMap.get(name)?.value ?? 0;
    const getDisp = (name: string, fallback = '-') => statMap.get(name)?.displayValue ?? fallback;

    return {
      teamId: entry.team?.id ?? entry.team?.abbreviation ?? '',
      name: entry.team?.displayName ?? 'Unknown',
      shortName: entry.team?.shortDisplayName ?? entry.team?.displayName ?? 'Unknown',
      abbr: entry.team?.abbreviation ?? '',
      logo: entry.team?.logos?.[0]?.href ?? '',
      wins: getVal('wins'),
      losses: getVal('losses'),
      winPct: getVal('winPercent'),
      winPctDisplay: getDisp('winPercent', '.000'),
      gb: getDisp('gamesBehind', '-'),
      rs: getDisp('avgPointsFor', '0'),
      ra: getDisp('avgPointsAgainst', '0'),
      diff: getDisp('differential', '0'),
      home: getDisp('Home', '-'),
      away: getDisp('Road', '-'),
      l10: getDisp('Last Ten Games', '-'),
      streak: getDisp('streak', '-')
    };
  }

  async loadNbaSchedule(): Promise<void> {
    this.scheduleLoading = true;
    this.scheduleError = '';

    try {
      const dates: string[] = [];
      const baseDate =
        this.seasonChoice === 'current'
          ? new Date()
          : new Date(`${this.activeYear}-04-08T12:00:00Z`);

      for (let offset = -4; offset <= 4; offset++) {
        const d = new Date(baseDate);
        d.setDate(d.getDate() + offset);
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        dates.push(`${y}${m}${day}`);
      }

      const responses = await Promise.all(
        dates.map((dt) =>
          fetch(`https://site.api.espn.com/apis/site/v2/sports/basketball/nba/scoreboard?dates=${dt}`)
        )
      );

      const jsons = (await Promise.all(
        responses.filter((r) => r.ok).map((r) => r.json())
      )) as Array<{
        events?: Array<{
          id?: string;
          date?: string;
          competitions?: Array<{
            venue?: { fullName?: string };
            status?: { type?: { state?: string; shortDetail?: string } };
            competitors?: Array<{
              homeAway?: string;
              winner?: boolean;
              score?: string;
              records?: Array<{ summary?: string }>;
              team?: { displayName?: string };
            }>;
          }>;
        }>;
      }>;

      const games: ScheduleGame[] = [];
      for (const j of jsons) {
        for (const ev of j.events ?? []) {
          const comp = ev.competitions?.[0];
          const away = comp?.competitors?.find((c) => c.homeAway === 'away');
          const home = comp?.competitors?.find((c) => c.homeAway === 'home');
          const dt = ev.date ? new Date(ev.date) : new Date();
          const state = comp?.status?.type?.state ?? 'pre';
          const isPastOrLive = state === 'post' || state === 'in';
          games.push({
            gamePk: Number(ev.id) || games.length,
            dateLabel: dt.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }),
            timeLabel: dt.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }),
            status: comp?.status?.type?.shortDetail || state,
            isPastOrLive,
            awayName: away?.team?.displayName ?? 'Away',
            awayRecord: away?.records?.[0]?.summary ?? '',
            awayScore: isPastOrLive ? Number(away?.score) : undefined,
            awayWinner: away?.winner,
            homeName: home?.team?.displayName ?? 'Home',
            homeRecord: home?.records?.[0]?.summary ?? '',
            homeScore: isPastOrLive ? Number(home?.score) : undefined,
            homeWinner: home?.winner,
            venue: comp?.venue?.fullName ?? ''
          });
        }
      }

      this.scheduleGames = games;
    } catch (err) {
      this.scheduleError =
        err instanceof Error ? err.message : 'Failed to load NBA schedule.';
      this.scheduleGames = [];
    } finally {
      this.scheduleLoading = false;
    }
  }

  async loadNbaStats(): Promise<void> {
    this.statsLoading = true;
    this.statsError = '';

    try {
      let res = await fetch(
        `https://site.api.espn.com/apis/site/v3/sports/basketball/nba/leaders?season=${this.activeYear}&limit=25`
      );
      if (!res.ok) {
        // Fallback to the latest active NBA season if the specific year returns 500/404
        res = await fetch(
          `https://site.api.espn.com/apis/site/v3/sports/basketball/nba/leaders?limit=25`
        );
      }
      if (!res.ok) {
        throw new Error(`ESPN NBA leaders error (${res.status}).`);
      }

      const json = (await res.json()) as {
        leaders?: {
          categories?: Array<{
            name?: string;
            displayName?: string;
            leaders?: Array<{
              displayValue?: string;
              athlete?: { displayName?: string };
              team?: { displayName?: string; abbreviation?: string };
            }>;
          }>;
        };
      };

      const wanted = [
        'pointsPerGame',
        'assistsPerGame',
        'reboundsPerGame',
        'stealsPerGame',
        'blocksPerGame',
        'fieldGoalPercentage',
        '3PointPct',
        'FreeThrowPct',
        '3PointsMadePerGame',
        'minutesPerGame'
      ];

      const allCats = json.leaders?.categories ?? [];
      const filtered = allCats.filter((c) => wanted.includes(c.name ?? ''));
      const cats = filtered.length > 0 ? filtered : allCats;

      this.statCategories = cats.map((c) => ({
        key: c.name || c.displayName || 'stat',
        label: c.displayName || c.name || 'Stat',
        group: 'Hitting',
        leaders: (c.leaders ?? []).slice(0, 25).map((l, idx) => ({
          rank: idx + 1,
          name: l.athlete?.displayName ?? 'Unknown',
          team: l.team?.displayName ?? l.team?.abbreviation ?? '',
          value: l.displayValue ?? '-'
        }))
      }));

      if (!this.statCategories.some((c) => c.key === this.selectedStatKey)) {
        this.selectedStatKey = this.statCategories[0]?.key ?? 'pointsPerGame';
      }
    } catch (err) {
      this.statsError =
        err instanceof Error ? err.message : 'Failed to load NBA stats.';
      this.statCategories = [];
    } finally {
      this.statsLoading = false;
    }
  }

  async loadWnbaStandings(): Promise<void> {
    this.standingsLoading = true;
    this.standingsError = '';

    try {
      const res = await fetch(
        `https://site.api.espn.com/apis/v2/sports/basketball/wnba/standings?level=2&season=${this.activeYear}`
      );
      if (!res.ok) {
        throw new Error(`ESPN WNBA standings error (${res.status}).`);
      }

      const data = (await res.json()) as EspnNode;
      const conferences: StandingGroup[] = [];
      const allTeams: StandingRow[] = [];

      for (const confNode of data.children ?? []) {
        const rows = this.withComputedGb(
          (confNode.standings?.entries ?? [])
            .map((entry) => this.mapNbaEntry(entry))
            .sort((a, b) => b.winPct - a.winPct || b.wins - a.wins)
        );
        conferences.push({
          title: confNode.name || confNode.shortName || 'Conference',
          rows
        });
        allTeams.push(...rows);
      }

      const sortedOverall = this.withComputedGb(
        [...allTeams].sort((a, b) => b.winPct - a.winPct || b.wins - a.wins)
      );

      this.mlbDivisions = conferences;
      this.mlbLeagues = conferences;
      this.mlbOverall = [{ title: `WNBA Overall (${this.seasonDisplayLabel})`, rows: sortedOverall }];
    } catch (err) {
      this.standingsError =
        err instanceof Error ? err.message : 'Failed to load WNBA standings.';
    } finally {
      this.standingsLoading = false;
    }
  }

  async loadWnbaSchedule(): Promise<void> {
    this.scheduleLoading = true;
    this.scheduleError = '';

    try {
      const now = new Date();
      const inSeason = this.seasonChoice === 'current' && now.getMonth() >= 4 && now.getMonth() <= 9;
      const baseDate = inSeason ? now : new Date(`${this.activeYear}-09-08T12:00:00Z`);

      const dates: string[] = [];
      for (let offset = -5; offset <= 5; offset++) {
        const d = new Date(baseDate);
        d.setDate(d.getDate() + offset);
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        dates.push(`${y}${m}${day}`);
      }

      const responses = await Promise.all(
        dates.map((dt) =>
          fetch(`https://site.api.espn.com/apis/site/v2/sports/basketball/wnba/scoreboard?dates=${dt}`)
        )
      );

      const jsons = (await Promise.all(
        responses.filter((r) => r.ok).map((r) => r.json())
      )) as Array<{
        events?: Array<{
          id?: string;
          date?: string;
          competitions?: Array<{
            venue?: { fullName?: string };
            status?: { type?: { state?: string; shortDetail?: string } };
            competitors?: Array<{
              homeAway?: string;
              winner?: boolean;
              score?: string;
              records?: Array<{ summary?: string }>;
              team?: { displayName?: string };
            }>;
          }>;
        }>;
      }>;

      const games: ScheduleGame[] = [];
      for (const j of jsons) {
        for (const ev of j.events ?? []) {
          const comp = ev.competitions?.[0];
          const away = comp?.competitors?.find((c) => c.homeAway === 'away');
          const home = comp?.competitors?.find((c) => c.homeAway === 'home');
          const dt = ev.date ? new Date(ev.date) : new Date();
          const state = comp?.status?.type?.state ?? 'pre';
          const isPastOrLive = state === 'post' || state === 'in';
          games.push({
            gamePk: Number(ev.id) || games.length,
            dateLabel: dt.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }),
            timeLabel: dt.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }),
            status: comp?.status?.type?.shortDetail || state,
            isPastOrLive,
            awayName: away?.team?.displayName ?? 'Away',
            awayRecord: away?.records?.[0]?.summary ?? '',
            awayScore: isPastOrLive ? Number(away?.score) : undefined,
            awayWinner: away?.winner,
            homeName: home?.team?.displayName ?? 'Home',
            homeRecord: home?.records?.[0]?.summary ?? '',
            homeScore: isPastOrLive ? Number(home?.score) : undefined,
            homeWinner: home?.winner,
            venue: comp?.venue?.fullName ?? ''
          });
        }
      }

      this.scheduleGames = games;
    } catch (err) {
      this.scheduleError =
        err instanceof Error ? err.message : 'Failed to load WNBA schedule.';
      this.scheduleGames = [];
    } finally {
      this.scheduleLoading = false;
    }
  }

  async loadWnbaStats(): Promise<void> {
    this.statsLoading = true;
    this.statsError = '';

    try {
      const res = await fetch(
        `https://site.web.api.espn.com/apis/common/v3/sports/basketball/wnba/statistics/byathlete?season=${this.activeYear}&limit=50&sort=offensive.avgPoints:desc`
      );
      if (!res.ok) {
        throw new Error(`ESPN WNBA stats error (${res.status}).`);
      }

      const json = (await res.json()) as {
        athletes?: Array<{
          athlete?: { displayName?: string; teamShortName?: string };
          categories?: Array<{ name?: string; totals?: string[] }>;
        }>;
      };

      const rows = (json.athletes ?? []).map((a) => {
        const gen = a.categories?.find((c) => c.name === 'general')?.totals ?? [];
        const off = a.categories?.find((c) => c.name === 'offensive')?.totals ?? [];
        const def = a.categories?.find((c) => c.name === 'defensive')?.totals ?? [];
        return {
          name: a.athlete?.displayName ?? 'Unknown',
          team: a.athlete?.teamShortName ?? '',
          ppg: off[1] ?? '0',
          rpg: gen[5] ?? '0',
          apg: off[11] ?? '0',
          spg: def[0] ?? '0',
          bpg: def[1] ?? '0',
          fgPct: off[4] ?? '0',
          tpPct: off[7] ?? '0',
          ftPct: off[10] ?? '0'
        };
      });

      const makeTop25 = (
        key: string,
        label: string,
        getter: (r: (typeof rows)[number]) => string
      ): StatCategory => ({
        key,
        label,
        group: 'Hitting',
        leaders: [...rows]
          .sort((a, b) => (parseFloat(getter(b)) || 0) - (parseFloat(getter(a)) || 0))
          .slice(0, 25)
          .map((r, idx) => ({
            rank: idx + 1,
            name: r.name,
            team: r.team,
            value: getter(r)
          }))
      });

      this.statCategories = [
        makeTop25('pointsPerGame', 'Points Per Game', (r) => r.ppg),
        makeTop25('reboundsPerGame', 'Rebounds Per Game', (r) => r.rpg),
        makeTop25('assistsPerGame', 'Assists Per Game', (r) => r.apg),
        makeTop25('stealsPerGame', 'Steals Per Game', (r) => r.spg),
        makeTop25('blocksPerGame', 'Blocks Per Game', (r) => r.bpg),
        makeTop25('fieldGoalPercentage', 'FG%', (r) => r.fgPct),
        makeTop25('3PointPct', '3P%', (r) => r.tpPct),
        makeTop25('FreeThrowPct', 'FT%', (r) => r.ftPct)
      ];

      if (!this.statCategories.some((c) => c.key === this.selectedStatKey)) {
        this.selectedStatKey = 'pointsPerGame';
      }
    } catch (err) {
      this.statsError =
        err instanceof Error ? err.message : 'Failed to load WNBA stats.';
      this.statCategories = [];
    } finally {
      this.statsLoading = false;
    }
  }

  private async loadSelectedFootballTeamData(
    teamId: string,
    leagueSlug: 'nfl' | 'college-football'
  ): Promise<void> {
    const year = this.activeYear;
    const [rosterRes, statsRes, schedRes] = await Promise.all([
      fetch(`https://site.api.espn.com/apis/site/v2/sports/football/${leagueSlug}/teams/${teamId}/roster`),
      fetch(`https://site.api.espn.com/apis/site/v2/sports/football/${leagueSlug}/teams/${teamId}/statistics?season=${year}`),
      fetch(`https://site.api.espn.com/apis/site/v2/sports/football/${leagueSlug}/teams/${teamId}/schedule?season=${year}`)
    ]);

    if (rosterRes.ok) {
      const rJson = (await rosterRes.json()) as {
        athletes?: Array<{
          items?: Array<{
            id?: string;
            fullName?: string;
            jersey?: string;
            position?: { abbreviation?: string };
            status?: { name?: string };
          }>;
        }>;
      };
      const flat = (rJson.athletes ?? []).flatMap((grp) => grp.items ?? []);
      this.teamRoster = flat.map((a, idx) => ({
        id: Number(a.id) || idx,
        name: a.fullName ?? 'Unknown',
        jersey: a.jersey || '-',
        position: a.position?.abbreviation || '-',
        status: a.status?.name || 'Active'
      }));
    }

    if (statsRes.ok) {
      const sJson = (await statsRes.json()) as {
        results?: {
          stats?: {
            categories?: Array<{
              name?: string;
              stats?: Array<{ name?: string; displayName?: string; displayValue?: string }>;
            }>;
          };
        };
      };
      const cats = sJson.results?.stats?.categories ?? [];
      const pass = cats.find((c) => c.name === 'passing')?.stats ?? [];
      const rush = cats.find((c) => c.name === 'rushing')?.stats ?? [];
      const rec = cats.find((c) => c.name === 'receiving')?.stats ?? [];
      const def = cats.find((c) => c.name === 'defensive')?.stats ?? [];
      const defInt = cats.find((c) => c.name === 'defensiveInterceptions')?.stats ?? [];
      const pick = (arr: typeof pass, names: string[]): TeamStatItem[] =>
        names
          .map((n) => arr.find((s) => s.name === n))
          .filter((s): s is NonNullable<typeof s> => Boolean(s))
          .map((s) => ({ label: s.displayName || s.name || '', value: s.displayValue || '-' }));

      this.teamHittingStats = [
        ...pick(pass, ['passingYards', 'passingTouchdowns', 'QBRating']),
        ...pick(rush, ['rushingYards', 'rushingTouchdowns']),
        ...pick(rec, ['receivingYards', 'receivingTouchdowns'])
      ];
      this.teamPitchingStats = [
        ...pick(def, ['totalTackles', 'sacks', 'tacklesForLoss']),
        ...pick(defInt, ['interceptions'])
      ];
    }

    if (schedRes.ok) {
      const scJson = (await schedRes.json()) as {
        events?: Array<{
          id?: string;
          date?: string;
          competitions?: Array<{
            venue?: { fullName?: string };
            status?: { type?: { state?: string; shortDetail?: string } };
            competitors?: Array<{
              homeAway?: string;
              winner?: boolean;
              score?: { displayValue?: string };
              team?: { displayName?: string };
            }>;
          }>;
        }>;
      };
      this.teamSchedule = (scJson.events ?? []).map((ev, idx) => {
        const comp = ev.competitions?.[0];
        const away = comp?.competitors?.find((c) => c.homeAway === 'away');
        const home = comp?.competitors?.find((c) => c.homeAway === 'home');
        const dt = ev.date ? new Date(ev.date) : new Date();
        const state = comp?.status?.type?.state ?? 'pre';
        const isPastOrLive = state === 'post' || state === 'in';
        return {
          gamePk: Number(ev.id) || idx,
          dateLabel: dt.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }),
          timeLabel: dt.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }),
          status: comp?.status?.type?.shortDetail || state,
          isPastOrLive,
          awayName: away?.team?.displayName ?? 'Away',
          awayRecord: '',
          awayScore: isPastOrLive ? Number(away?.score?.displayValue) : undefined,
          awayWinner: away?.winner,
          homeName: home?.team?.displayName ?? 'Home',
          homeRecord: '',
          homeScore: isPastOrLive ? Number(home?.score?.displayValue) : undefined,
          homeWinner: home?.winner,
          venue: comp?.venue?.fullName ?? ''
        };
      });
    }
  }

  async loadNflStandings(): Promise<void> {
    this.standingsLoading = true;
    this.standingsError = '';

    try {
      const res = await fetch(
        `https://site.api.espn.com/apis/v2/sports/football/nfl/standings?level=3&season=${this.activeYear}`
      );
      if (!res.ok) {
        throw new Error(`ESPN NFL standings error (${res.status}).`);
      }

      const data = (await res.json()) as EspnNode;
      const divisions: StandingGroup[] = [];
      const conferences: StandingGroup[] = [];
      const allTeams: StandingRow[] = [];

      for (const confNode of data.children ?? []) {
        const confRows: StandingRow[] = [];
        for (const divNode of confNode.children ?? []) {
          const rows = (divNode.standings?.entries ?? [])
            .map((entry) => this.mapNflEntry(entry))
            .sort((a, b) => b.winPct - a.winPct || b.wins - a.wins);
          divisions.push({
            title: divNode.name || divNode.shortName || 'Division',
            rows
          });
          confRows.push(...rows);
        }

        const sortedConf = [...confRows].sort((a, b) => b.winPct - a.winPct || b.wins - a.wins);
        conferences.push({
          title: confNode.name || confNode.shortName || 'Conference',
          rows: sortedConf
        });
        allTeams.push(...sortedConf);
      }

      const sortedOverall = [...allTeams].sort((a, b) => b.winPct - a.winPct || b.wins - a.wins);

      this.mlbDivisions = divisions;
      this.mlbLeagues = conferences;
      this.mlbOverall = [{ title: `NFL Overall (${this.activeYear})`, rows: sortedOverall }];
    } catch (err) {
      this.standingsError =
        err instanceof Error ? err.message : 'Failed to load NFL standings.';
    } finally {
      this.standingsLoading = false;
    }
  }

  private mapNflEntry(entry: EspnEntry): StandingRow {
    const statMap = new Map<string, EspnStat>();
    for (const s of entry.stats ?? []) {
      statMap.set(s.name, s);
    }
    const getVal = (name: string) => statMap.get(name)?.value ?? 0;
    const getDisp = (name: string, fallback = '-') => statMap.get(name)?.displayValue ?? fallback;
    const ties = getVal('ties');

    return {
      teamId: entry.team?.id ?? entry.team?.abbreviation ?? '',
      name: entry.team?.displayName ?? 'Unknown',
      shortName: entry.team?.shortDisplayName ?? entry.team?.displayName ?? 'Unknown',
      abbr: entry.team?.abbreviation ?? '',
      logo: entry.team?.logos?.[0]?.href ?? '',
      wins: getVal('wins'),
      losses: getVal('losses'),
      winPct: getVal('winPercent'),
      winPctDisplay: getDisp('winPercent', '.000'),
      gb: ties > 0 ? String(ties) : '0',
      rs: getDisp('pointsFor', '0'),
      ra: getDisp('pointsAgainst', '0'),
      diff: getDisp('pointDifferential', '0'),
      home: getDisp('Home', '-'),
      away: getDisp('Road', '-'),
      l10: getDisp('Division', '-'),
      streak: getDisp('streak', '-')
    };
  }

  async loadNflSchedule(): Promise<void> {
    this.scheduleLoading = true;
    this.scheduleError = '';

    try {
      const currentRes = await fetch(
        `https://site.api.espn.com/apis/site/v2/sports/football/nfl/scoreboard`
      );
      const currentJson = currentRes.ok ? ((await currentRes.json()) as { week?: { number?: number } }) : {};
      const centerWeek = this.seasonChoice === 'current' ? (currentJson.week?.number ?? 15) : 17;
      const weeks = [centerWeek - 2, centerWeek - 1, centerWeek, centerWeek + 1, centerWeek + 2].filter(
        (w) => w >= 1 && w <= 18
      );

      const responses = await Promise.all(
        weeks.map((w) =>
          fetch(
            `https://site.api.espn.com/apis/site/v2/sports/football/nfl/scoreboard?seasontype=2&week=${w}&dates=${this.activeYear}`
          )
        )
      );

      const jsons = (await Promise.all(
        responses.filter((r) => r.ok).map((r) => r.json())
      )) as Array<{
        week?: { number?: number };
        events?: Array<{
          id?: string;
          date?: string;
          competitions?: Array<{
            venue?: { fullName?: string };
            status?: { type?: { state?: string; shortDetail?: string } };
            competitors?: Array<{
              homeAway?: string;
              winner?: boolean;
              score?: string;
              records?: Array<{ summary?: string }>;
              team?: { displayName?: string };
            }>;
          }>;
        }>;
      }>;

      const games: ScheduleGame[] = [];
      for (const j of jsons) {
        const wk = j.week?.number ? `Wk ${j.week.number} · ` : '';
        for (const ev of j.events ?? []) {
          const comp = ev.competitions?.[0];
          const away = comp?.competitors?.find((c) => c.homeAway === 'away');
          const home = comp?.competitors?.find((c) => c.homeAway === 'home');
          const dt = ev.date ? new Date(ev.date) : new Date();
          const state = comp?.status?.type?.state ?? 'pre';
          const isPastOrLive = state === 'post' || state === 'in';
          games.push({
            gamePk: Number(ev.id) || games.length,
            dateLabel: `${wk}${dt.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}`,
            timeLabel: dt.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }),
            status: comp?.status?.type?.shortDetail || state,
            isPastOrLive,
            awayName: away?.team?.displayName ?? 'Away',
            awayRecord: away?.records?.[0]?.summary ?? '',
            awayScore: isPastOrLive ? Number(away?.score) : undefined,
            awayWinner: away?.winner,
            homeName: home?.team?.displayName ?? 'Home',
            homeRecord: home?.records?.[0]?.summary ?? '',
            homeScore: isPastOrLive ? Number(home?.score) : undefined,
            homeWinner: home?.winner,
            venue: comp?.venue?.fullName ?? ''
          });
        }
      }

      this.scheduleGames = games;
    } catch (err) {
      this.scheduleError =
        err instanceof Error ? err.message : 'Failed to load NFL schedule.';
      this.scheduleGames = [];
    } finally {
      this.scheduleLoading = false;
    }
  }

  async loadNflStats(): Promise<void> {
    this.statsLoading = true;
    this.statsError = '';

    try {
      const catDefs = [
        { key: 'passingYards', label: 'Passing Yards', sort: 'passing.passingYards:desc', cat: 'passing', idx: 3 },
        { key: 'passingTD', label: 'Passing TDs', sort: 'passing.passingTouchdowns:desc', cat: 'passing', idx: 7 },
        { key: 'rushingYards', label: 'Rushing Yards', sort: 'rushing.rushingYards:desc', cat: 'rushing', idx: 1 },
        { key: 'rushingTD', label: 'Rushing TDs', sort: 'rushing.rushingTouchdowns:desc', cat: 'rushing', idx: 5 },
        { key: 'receivingYards', label: 'Receiving Yards', sort: 'receiving.receivingYards:desc', cat: 'receiving', idx: 2 },
        { key: 'receivingTD', label: 'Receiving TDs', sort: 'receiving.receivingTouchdowns:desc', cat: 'receiving', idx: 4 },
        { key: 'sacks', label: 'Sacks', sort: 'defensive.sacks:desc', cat: 'defensive', idx: 3 },
        { key: 'interceptions', label: 'Interceptions', sort: 'defensiveinterceptions.interceptions:desc', cat: 'defensiveinterceptions', idx: 0 }
      ];

      const responses = await Promise.all(
        catDefs.map((def) =>
          fetch(
            `https://site.web.api.espn.com/apis/common/v3/sports/football/nfl/statistics/byathlete?season=${this.activeYear}&limit=25&sort=${def.sort}`
          )
        )
      );

      const jsons = (await Promise.all(
        responses.map((r) => (r.ok ? r.json() : Promise.resolve({})))
      )) as Array<{
        categories?: Array<{ name?: string; labels?: string[] }>;
        athletes?: Array<{
          athlete?: { displayName?: string; teamShortName?: string };
          categories?: Array<{ name?: string; totals?: string[] }>;
        }>;
      }>;

      this.statCategories = catDefs.map((def, i) => {
        const j = jsons[i];
        const leaders: StatLeaderRow[] = (j.athletes ?? []).slice(0, 25).map((a, idx) => {
          const catData = a.categories?.find((c) => c.name === def.cat);
          return {
            rank: idx + 1,
            name: a.athlete?.displayName ?? 'Unknown',
            team: a.athlete?.teamShortName ?? '',
            value: catData?.totals?.[def.idx] ?? '-'
          };
        });
        return {
          key: def.key,
          label: def.label,
          group: 'Hitting',
          leaders
        };
      });

      if (!this.statCategories.some((c) => c.key === this.selectedStatKey)) {
        this.selectedStatKey = this.statCategories[0]?.key ?? 'passingYards';
      }
    } catch (err) {
      this.statsError =
        err instanceof Error ? err.message : 'Failed to load NFL stats.';
      this.statCategories = [];
    } finally {
      this.statsLoading = false;
    }
  }

  async loadNcaafStandings(): Promise<void> {
    this.standingsLoading = true;
    this.standingsError = '';

    try {
      const res = await fetch(
        `https://site.api.espn.com/apis/v2/sports/football/college-football/standings?level=2&season=${this.activeYear}`
      );
      if (!res.ok) {
        throw new Error(`ESPN NCAAF standings error (${res.status}).`);
      }

      const data = (await res.json()) as EspnNode;
      const conferences: StandingGroup[] = [];
      const allTeams: StandingRow[] = [];

      for (const confNode of data.children ?? []) {
        const rows = (confNode.standings?.entries ?? [])
          .map((entry) => this.mapNcaafEntry(entry))
          .sort((a, b) => b.winPct - a.winPct || b.wins - a.wins);
        conferences.push({
          title: confNode.name || confNode.shortName || 'Conference',
          rows
        });
        allTeams.push(...rows);
      }

      const sortedOverall = [...allTeams].sort((a, b) => b.winPct - a.winPct || b.wins - a.wins);

      this.mlbDivisions = conferences;
      this.mlbLeagues = conferences;
      this.mlbOverall = [{ title: `NCAAF Overall (${this.activeYear})`, rows: sortedOverall }];
    } catch (err) {
      this.standingsError =
        err instanceof Error ? err.message : 'Failed to load NCAAF standings.';
    } finally {
      this.standingsLoading = false;
    }
  }

  private mapNcaafEntry(entry: EspnEntry): StandingRow {
    const statMap = new Map<string, EspnStat>();
    for (const s of entry.stats ?? []) {
      if (!statMap.has(s.name)) {
        statMap.set(s.name, s);
      }
    }
    const getVal = (name: string) => statMap.get(name)?.value ?? 0;
    const getDisp = (name: string, fallback = '-') => statMap.get(name)?.displayValue ?? fallback;

    const overallStr = getDisp('overall', '0-0');
    const parts = overallStr.split('-').map((p) => Number(p));
    const wins = !Number.isNaN(parts[0]) ? parts[0] : getVal('wins');
    const losses = !Number.isNaN(parts[1]) ? parts[1] : getVal('losses');
    const ties = !Number.isNaN(parts[2]) ? parts[2] : 0;
    const games = wins + losses + ties;
    const winPct = games > 0 ? (wins + ties * 0.5) / games : 0;

    return {
      teamId: entry.team?.id ?? entry.team?.abbreviation ?? '',
      name: entry.team?.displayName ?? 'Unknown',
      shortName: entry.team?.shortDisplayName ?? entry.team?.displayName ?? 'Unknown',
      abbr: entry.team?.abbreviation ?? '',
      logo: entry.team?.logos?.[0]?.href ?? '',
      wins,
      losses,
      winPct,
      winPctDisplay: games > 0 ? winPct.toFixed(3).replace(/^0/, '') : '.000',
      gb: ties > 0 ? String(ties) : '0',
      rs: getDisp('pointsFor', '0'),
      ra: getDisp('pointsAgainst', '0'),
      diff: getDisp('pointDifferential', '0'),
      home: getDisp('Home', '-'),
      away: getDisp('Away', '-'),
      l10: getDisp('vs. Conf.', '-'),
      streak: getDisp('streak', '-')
    };
  }

  async loadNcaafSchedule(): Promise<void> {
    this.scheduleLoading = true;
    this.scheduleError = '';

    try {
      const urls =
        this.seasonChoice === 'current'
          ? [
              `https://site.api.espn.com/apis/site/v2/sports/football/college-football/scoreboard?seasontype=2&week=14&dates=${this.activeYear}`,
              `https://site.api.espn.com/apis/site/v2/sports/football/college-football/scoreboard`
            ]
          : [
              `https://site.api.espn.com/apis/site/v2/sports/football/college-football/scoreboard?seasontype=2&week=14&dates=${this.activeYear}`,
              `https://site.api.espn.com/apis/site/v2/sports/football/college-football/scoreboard?seasontype=3&week=1&dates=${this.activeYear}`
            ];

      const responses = await Promise.all(urls.map((u) => fetch(u)));
      const jsons = (await Promise.all(
        responses.filter((r) => r.ok).map((r) => r.json())
      )) as Array<{
        events?: Array<{
          id?: string;
          date?: string;
          competitions?: Array<{
            venue?: { fullName?: string };
            status?: { type?: { state?: string; shortDetail?: string } };
            competitors?: Array<{
              homeAway?: string;
              winner?: boolean;
              score?: string;
              records?: Array<{ summary?: string }>;
              team?: { displayName?: string };
            }>;
          }>;
        }>;
      }>;

      const games: ScheduleGame[] = [];
      for (const j of jsons) {
        for (const ev of j.events ?? []) {
          const comp = ev.competitions?.[0];
          const away = comp?.competitors?.find((c) => c.homeAway === 'away');
          const home = comp?.competitors?.find((c) => c.homeAway === 'home');
          const dt = ev.date ? new Date(ev.date) : new Date();
          const state = comp?.status?.type?.state ?? 'pre';
          const isPastOrLive = state === 'post' || state === 'in';
          games.push({
            gamePk: Number(ev.id) || games.length,
            dateLabel: dt.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }),
            timeLabel: dt.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }),
            status: comp?.status?.type?.shortDetail || state,
            isPastOrLive,
            awayName: away?.team?.displayName ?? 'Away',
            awayRecord: away?.records?.[0]?.summary ?? '',
            awayScore: isPastOrLive ? Number(away?.score) : undefined,
            awayWinner: away?.winner,
            homeName: home?.team?.displayName ?? 'Home',
            homeRecord: home?.records?.[0]?.summary ?? '',
            homeScore: isPastOrLive ? Number(home?.score) : undefined,
            homeWinner: home?.winner,
            venue: comp?.venue?.fullName ?? ''
          });
        }
      }

      this.scheduleGames = games;
    } catch (err) {
      this.scheduleError =
        err instanceof Error ? err.message : 'Failed to load NCAAF schedule.';
      this.scheduleGames = [];
    } finally {
      this.scheduleLoading = false;
    }
  }

  async loadNcaafStats(): Promise<void> {
    this.statsLoading = true;
    this.statsError = '';
    this.ncaafRawLeaders.clear();

    try {
      const res = await fetch(
        `https://sports.core.api.espn.com/v2/sports/football/leagues/college-football/seasons/${this.activeYear}/types/2/leaders`
      );
      if (!res.ok) {
        throw new Error(`ESPN NCAAF leaders error (${res.status}).`);
      }

      const json = (await res.json()) as {
        categories?: Array<{
          name?: string;
          displayName?: string;
          leaders?: Array<{
            displayValue?: string;
            athlete?: { $ref?: string };
            team?: { $ref?: string };
          }>;
        }>;
      };

      const wanted = [
        'passingYards',
        'passingTouchdowns',
        'quarterbackRating',
        'rushingYards',
        'rushingTouchdowns',
        'receivingYards',
        'receivingTouchdowns',
        'receptions',
        'sacks',
        'interceptions',
        'totalTackles'
      ];

      const cats = (json.categories ?? []).filter((c) => wanted.includes(c.name ?? ''));
      this.statCategories = cats.map((c) => {
        const key = c.name || 'stat';
        const items = (c.leaders ?? []).slice(0, 25).map((l) => ({
          value: l.displayValue ?? '-',
          athleteUrl: (l.athlete?.$ref ?? '').replace(/^http:\/\//, 'https://'),
          teamUrl: (l.team?.$ref ?? '').replace(/^http:\/\//, 'https://')
        }));
        this.ncaafRawLeaders.set(key, items);
        return {
          key,
          label: c.displayName || key,
          group: 'Hitting' as const,
          leaders: []
        };
      });

      if (!this.statCategories.some((c) => c.key === this.selectedStatKey)) {
        this.selectedStatKey = this.statCategories[0]?.key ?? 'passingYards';
      }

      if (this.selectedStatKey) {
        await this.resolveNcaafCategoryLeaders(this.selectedStatKey);
      }
    } catch (err) {
      this.statsError =
        err instanceof Error ? err.message : 'Failed to load NCAAF stats.';
      this.statCategories = [];
    } finally {
      this.statsLoading = false;
    }
  }

  private async resolveRefName(url: string, fallback: string): Promise<string> {
    if (!url) return fallback;
    const cached = this.refNameCache.get(url);
    if (cached) return cached;
    try {
      const res = await fetch(url);
      if (!res.ok) return fallback;
      const j = (await res.json()) as {
        displayName?: string;
        fullName?: string;
        shortDisplayName?: string;
      };
      const name = j.displayName || j.fullName || j.shortDisplayName || fallback;
      this.refNameCache.set(url, name);
      return name;
    } catch {
      return fallback;
    }
  }

  private async resolveNcaafCategoryLeaders(key: string): Promise<void> {
    const raw = this.ncaafRawLeaders.get(key);
    const cat = this.statCategories.find((c) => c.key === key);
    if (!raw || !cat) return;

    this.statsLoading = true;
    try {
      const resolved = await Promise.all(
        raw.map(async (item, idx) => {
          const [name, team] = await Promise.all([
            this.resolveRefName(item.athleteUrl, 'Player'),
            this.resolveRefName(item.teamUrl, '')
          ]);
          return {
            rank: idx + 1,
            name,
            team,
            value: item.value
          };
        })
      );
      cat.leaders = resolved;
    } finally {
      this.statsLoading = false;
    }
  }

  private async loadSelectedSoccerTeamData(code: string, row: StandingRow): Promise<void> {
    const year = this.activeYear;
    this.teamHittingStats = [
      { label: 'GP', value: row.winPctDisplay },
      { label: 'W', value: String(row.wins) },
      { label: 'D', value: row.gb },
      { label: 'L', value: String(row.losses) },
      { label: 'PTS', value: row.streak }
    ];
    this.teamPitchingStats = [
      { label: 'GF', value: row.rs },
      { label: 'GA', value: row.ra },
      { label: 'GD', value: row.diff }
    ];

    const [rosterRes, schedRes] = await Promise.all([
      fetch(`https://site.api.espn.com/apis/site/v2/sports/soccer/${code}/teams/${row.teamId}/roster`),
      fetch(`https://site.api.espn.com/apis/site/v2/sports/soccer/${code}/teams/${row.teamId}/schedule?season=${year}`)
    ]);

    if (rosterRes.ok) {
      const rJson = (await rosterRes.json()) as {
        athletes?: Array<{
          id?: string;
          fullName?: string;
          jersey?: string;
          position?: { abbreviation?: string };
          status?: { name?: string };
        }>;
      };
      this.teamRoster = (rJson.athletes ?? []).map((a, idx) => ({
        id: Number(a.id) || idx,
        name: a.fullName ?? 'Unknown',
        jersey: a.jersey || '-',
        position: a.position?.abbreviation || '-',
        status: a.status?.name || 'Active'
      }));
    }

    if (schedRes.ok) {
      const scJson = (await schedRes.json()) as {
        events?: Array<{
          id?: string;
          date?: string;
          competitions?: Array<{
            venue?: { fullName?: string };
            status?: { type?: { state?: string; shortDetail?: string } };
            competitors?: Array<{
              homeAway?: string;
              winner?: boolean;
              score?: { displayValue?: string };
              team?: { displayName?: string };
            }>;
          }>;
        }>;
      };
      this.teamSchedule = (scJson.events ?? []).map((ev, idx) => {
        const comp = ev.competitions?.[0];
        const away = comp?.competitors?.find((c) => c.homeAway === 'away');
        const home = comp?.competitors?.find((c) => c.homeAway === 'home');
        const dt = ev.date ? new Date(ev.date) : new Date();
        const state = comp?.status?.type?.state ?? 'pre';
        const isPastOrLive = state === 'post' || state === 'in';
        return {
          gamePk: Number(ev.id) || idx,
          dateLabel: dt.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }),
          timeLabel: dt.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }),
          status: comp?.status?.type?.shortDetail || state,
          isPastOrLive,
          awayName: away?.team?.displayName ?? 'Away',
          awayRecord: '',
          awayScore: isPastOrLive ? Number(away?.score?.displayValue) : undefined,
          awayWinner: away?.winner,
          homeName: home?.team?.displayName ?? 'Home',
          homeRecord: '',
          homeScore: isPastOrLive ? Number(home?.score?.displayValue) : undefined,
          homeWinner: home?.winner,
          venue: comp?.venue?.fullName ?? ''
        };
      });
    }
  }

  async loadSoccerStandings(code: string): Promise<void> {
    if (code === 'ger.w.1') {
      await this.loadOpenLigaStandings();
      return;
    }

    this.standingsLoading = true;
    this.standingsError = '';

    try {
      let res = await fetch(
        `https://site.api.espn.com/apis/v2/sports/soccer/${code}/standings?season=${this.activeYear}`
      );
      if (res.status === 400 || res.status === 404) {
        res = await fetch(`https://site.api.espn.com/apis/v2/sports/soccer/${code}/standings`);
      }
      if (!res.ok) {
        if (res.status === 400 || res.status === 404) {
          throw new Error(
            `ESPN does not provide live standings for ${this.selectedLeague.name} (${code}).`
          );
        }
        throw new Error(`ESPN soccer standings error (${res.status}).`);
      }

      const data = (await res.json()) as EspnNode;
      const groups: StandingGroup[] = [];
      const allTeams: StandingRow[] = [];

      for (const node of data.children ?? []) {
        const rows = (node.standings?.entries ?? [])
          .map((entry) => this.mapSoccerEntry(entry))
          .sort((a, b) => Number(b.streak) - Number(a.streak) || b.wins - a.wins);
        groups.push({
          title: node.name || node.shortName || this.selectedLeague.name,
          rows
        });
        allTeams.push(...rows);
      }

      const sortedOverall = [...allTeams].sort(
        (a, b) => Number(b.streak) - Number(a.streak) || b.wins - a.wins
      );

      this.mlbDivisions = groups;
      this.mlbLeagues = groups;
      this.mlbOverall = [
        { title: `${this.selectedLeague.name} Overall (${this.activeYear})`, rows: sortedOverall }
      ];
    } catch (err) {
      this.standingsError =
        err instanceof Error ? err.message : 'Failed to load soccer standings.';
    } finally {
      this.standingsLoading = false;
    }
  }

  private mapSoccerEntry(entry: EspnEntry): StandingRow {
    const statMap = new Map<string, EspnStat>();
    for (const s of entry.stats ?? []) {
      if (!statMap.has(s.name)) statMap.set(s.name, s);
    }
    const getVal = (name: string) => statMap.get(name)?.value ?? 0;
    const getDisp = (name: string, fallback = '-') => statMap.get(name)?.displayValue ?? fallback;

    return {
      teamId: entry.team?.id ?? entry.team?.abbreviation ?? '',
      name: entry.team?.displayName ?? 'Unknown',
      shortName: entry.team?.shortDisplayName ?? entry.team?.displayName ?? 'Unknown',
      abbr: entry.team?.abbreviation ?? '',
      logo: entry.team?.logos?.[0]?.href ?? '',
      wins: getVal('wins'),
      losses: getVal('losses'),
      winPct: getVal('points'),
      winPctDisplay: getDisp('gamesPlayed', '0'), // GP
      gb: getDisp('ties', '0'), // D
      rs: getDisp('pointsFor', '0'), // GF
      ra: getDisp('pointsAgainst', '0'), // GA
      diff: getDisp('pointDifferential', '0'), // GD
      home: '-',
      away: '-',
      l10: '-',
      streak: getDisp('points', '0') // PTS
    };
  }

  async loadSoccerSchedule(code: string): Promise<void> {
    if (code === 'ger.w.1') {
      await this.loadOpenLigaSchedule();
      return;
    }

    this.scheduleLoading = true;
    this.scheduleError = '';

    try {
      const baseDate =
        this.seasonChoice === 'current'
          ? new Date()
          : new Date(`${this.activeYear}-05-15T12:00:00Z`);

      const dates: string[] = [];
      for (let offset = -4; offset <= 5; offset++) {
        const d = new Date(baseDate);
        d.setDate(d.getDate() + offset);
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        dates.push(`${y}${m}${day}`);
      }

      const responses = await Promise.all(
        dates.map((dt) =>
          fetch(`https://site.api.espn.com/apis/site/v2/sports/soccer/${code}/scoreboard?dates=${dt}`)
        )
      );

      const jsons = (await Promise.all(
        responses.filter((r) => r.ok).map((r) => r.json())
      )) as Array<{
        events?: Array<{
          id?: string;
          date?: string;
          competitions?: Array<{
            venue?: { fullName?: string };
            status?: { type?: { state?: string; shortDetail?: string } };
            competitors?: Array<{
              homeAway?: string;
              winner?: boolean;
              score?: string;
              records?: Array<{ summary?: string }>;
              team?: { displayName?: string };
            }>;
          }>;
        }>;
      }>;

      const games: ScheduleGame[] = [];
      for (const j of jsons) {
        for (const ev of j.events ?? []) {
          const comp = ev.competitions?.[0];
          const away = comp?.competitors?.find((c) => c.homeAway === 'away');
          const home = comp?.competitors?.find((c) => c.homeAway === 'home');
          const dt = ev.date ? new Date(ev.date) : new Date();
          const state = comp?.status?.type?.state ?? 'pre';
          const isPastOrLive = state === 'post' || state === 'in';
          games.push({
            gamePk: Number(ev.id) || games.length,
            dateLabel: dt.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }),
            timeLabel: dt.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }),
            status: comp?.status?.type?.shortDetail || state,
            isPastOrLive,
            awayName: away?.team?.displayName ?? 'Away',
            awayRecord: away?.records?.[0]?.summary ?? '',
            awayScore: isPastOrLive ? Number(away?.score) : undefined,
            awayWinner: away?.winner,
            homeName: home?.team?.displayName ?? 'Home',
            homeRecord: home?.records?.[0]?.summary ?? '',
            homeScore: isPastOrLive ? Number(home?.score) : undefined,
            homeWinner: home?.winner,
            venue: comp?.venue?.fullName ?? ''
          });
        }
      }

      this.scheduleGames = games;
    } catch (err) {
      this.scheduleError =
        err instanceof Error ? err.message : 'Failed to load soccer schedule.';
      this.scheduleGames = [];
    } finally {
      this.scheduleLoading = false;
    }
  }

  async loadSoccerStats(code: string): Promise<void> {
    if (code === 'ger.w.1') {
      await this.loadOpenLigaStats();
      return;
    }

    this.statsLoading = true;
    this.statsError = '';

    try {
      let res = await fetch(
        `https://site.api.espn.com/apis/site/v2/sports/soccer/${code}/statistics?season=${this.activeYear}`
      );
      if (res.status === 400 || res.status === 404) {
        res = await fetch(`https://site.api.espn.com/apis/site/v2/sports/soccer/${code}/statistics`);
      }
      if (!res.ok) {
        if (res.status === 400 || res.status === 404) {
          throw new Error(
            `ESPN does not provide live player stats for ${this.selectedLeague.name} (${code}).`
          );
        }
        throw new Error(`ESPN soccer stats error (${res.status}).`);
      }

      const json = (await res.json()) as {
        stats?: Array<{
          name?: string;
          displayName?: string;
          leaders?: Array<{
            value?: number;
            displayValue?: string;
            athlete?: {
              displayName?: string;
              team?: { displayName?: string; abbreviation?: string };
            };
            team?: { displayName?: string; abbreviation?: string };
          }>;
        }>;
      };

      this.statCategories = (json.stats ?? []).map((cat) => ({
        key: cat.name || cat.displayName || 'stat',
        label: cat.displayName || cat.name || 'Stat',
        group: 'Hitting' as const,
        leaders: (cat.leaders ?? []).slice(0, 25).map((l, idx) => ({
          rank: idx + 1,
          name: l.athlete?.displayName ?? 'Unknown',
          team:
            l.team?.displayName ??
            l.athlete?.team?.displayName ??
            l.team?.abbreviation ??
            l.athlete?.team?.abbreviation ??
            '',
          value: l.value !== undefined ? String(l.value) : (l.displayValue ?? '-')
        }))
      }));

      if (!this.statCategories.some((c) => c.key === this.selectedStatKey)) {
        this.selectedStatKey = this.statCategories[0]?.key ?? 'goalsLeaders';
      }
    } catch (err) {
      this.statsError =
        err instanceof Error ? err.message : 'Failed to load soccer stats.';
      this.statCategories = [];
    } finally {
      this.statsLoading = false;
    }
  }

  private get openLigaSeasonYear(): number {
    // OpenLigaDB indexes 2025/26 Frauen-Bundesliga under 2025, 2024/25 under 2024
    return this.seasonChoice === 'current' ? 2025 : 2024;
  }

  private async loadOpenLigaStandings(): Promise<void> {
    this.standingsLoading = true;
    this.standingsError = '';

    try {
      const yr = this.openLigaSeasonYear;
      const res = await fetch(`https://api.openligadb.de/getbltable/fbl1/${yr}`);
      if (!res.ok) {
        throw new Error(`OpenLigaDB error (${res.status}).`);
      }
      const rows = (await res.json()) as Array<{
        teamInfoId: number;
        teamName: string;
        shortName?: string;
        teamIconUrl?: string;
        matches: number;
        won: number;
        draw: number;
        lost: number;
        goals: number;
        opponentGoals: number;
        goalDiff: number;
        points: number;
      }>;

      const mapped: StandingRow[] = rows.map((t) => ({
        teamId: String(t.teamInfoId),
        name: t.teamName,
        shortName: t.shortName || t.teamName,
        abbr: (t.shortName || t.teamName).slice(0, 4).toUpperCase(),
        logo: t.teamIconUrl || '',
        wins: t.won,
        losses: t.lost,
        winPct: t.points,
        winPctDisplay: String(t.matches),
        gb: String(t.draw),
        rs: String(t.goals),
        ra: String(t.opponentGoals),
        diff: t.goalDiff > 0 ? `+${t.goalDiff}` : String(t.goalDiff),
        home: '-',
        away: '-',
        l10: '-',
        streak: String(t.points)
      }));

      const group: StandingGroup = {
        title: `Frauen-Bundesliga (${yr}/${String(yr + 1).slice(-2)})`,
        rows: mapped
      };
      this.mlbDivisions = [group];
      this.mlbLeagues = [group];
      this.mlbOverall = [group];
    } catch (err) {
      this.standingsError =
        err instanceof Error ? err.message : 'Failed to load Frauen-Bundesliga standings.';
    } finally {
      this.standingsLoading = false;
    }
  }

  private async loadOpenLigaSchedule(): Promise<void> {
    this.scheduleLoading = true;
    this.scheduleError = '';

    try {
      const yr = this.openLigaSeasonYear;
      const res = await fetch(`https://api.openligadb.de/getmatchdata/fbl1/${yr}`);
      if (!res.ok) {
        throw new Error(`OpenLigaDB schedule error (${res.status}).`);
      }
      const matches = (await res.json()) as Array<{
        matchID: number;
        matchDateTime: string;
        matchIsFinished: boolean;
        team1: { teamId: number; teamName: string };
        team2: { teamId: number; teamName: string };
        matchResults?: Array<{ resultOrderID: number; pointsTeam1: number; pointsTeam2: number }>;
        location?: { locationCity?: string; locationStadium?: string };
      }>;

      this.scheduleGames = matches.slice(-40).map((m) => {
        const dt = new Date(m.matchDateTime);
        const finalRes = m.matchResults?.slice().sort((a, b) => b.resultOrderID - a.resultOrderID)[0];
        const s1 = m.matchIsFinished ? finalRes?.pointsTeam1 : undefined;
        const s2 = m.matchIsFinished ? finalRes?.pointsTeam2 : undefined;
        return {
          gamePk: m.matchID,
          dateLabel: dt.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }),
          timeLabel: dt.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }),
          status: m.matchIsFinished ? 'FT' : 'Scheduled',
          isPastOrLive: m.matchIsFinished,
          awayName: m.team2.teamName,
          awayRecord: '',
          awayScore: s2,
          awayWinner: s1 !== undefined && s2 !== undefined && s2 > s1,
          homeName: m.team1.teamName,
          homeRecord: '',
          homeScore: s1,
          homeWinner: s1 !== undefined && s2 !== undefined && s1 > s2,
          venue: m.location?.locationStadium || m.location?.locationCity || ''
        };
      });
    } catch (err) {
      this.scheduleError =
        err instanceof Error ? err.message : 'Failed to load Frauen-Bundesliga schedule.';
      this.scheduleGames = [];
    } finally {
      this.scheduleLoading = false;
    }
  }

  private async loadOpenLigaStats(): Promise<void> {
    this.statsLoading = true;
    this.statsError = '';

    try {
      const yr = this.openLigaSeasonYear;
      const res = await fetch(`https://api.openligadb.de/getgoalgetters/fbl1/${yr}`);
      if (!res.ok) {
        throw new Error(`OpenLigaDB stats error (${res.status}).`);
      }
      const getters = (await res.json()) as Array<{
        goalGetterName: string;
        goalCount: number;
      }>;

      this.statCategories = [
        {
          key: 'goalsLeaders',
          label: 'Goals',
          group: 'Hitting',
          leaders: getters.slice(0, 25).map((g, idx) => ({
            rank: idx + 1,
            name: g.goalGetterName,
            team: 'Frauen-Bundesliga',
            value: String(g.goalCount)
          }))
        }
      ];
      this.selectedStatKey = 'goalsLeaders';
    } catch (err) {
      this.statsError =
        err instanceof Error ? err.message : 'Failed to load Frauen-Bundesliga stats.';
      this.statCategories = [];
    } finally {
      this.statsLoading = false;
    }
  }

  private async loadOpenLigaTeamData(row: StandingRow): Promise<void> {
    this.teamHittingStats = [
      { label: 'GP', value: row.winPctDisplay },
      { label: 'W', value: String(row.wins) },
      { label: 'D', value: row.gb },
      { label: 'L', value: String(row.losses) },
      { label: 'PTS', value: row.streak }
    ];
    this.teamPitchingStats = [
      { label: 'GF', value: row.rs },
      { label: 'GA', value: row.ra },
      { label: 'GD', value: row.diff }
    ];

    const yr = this.openLigaSeasonYear;
    const res = await fetch(`https://api.openligadb.de/getmatchdata/fbl1/${yr}`);
    if (res.ok) {
      const matches = (await res.json()) as Array<{
        matchID: number;
        matchDateTime: string;
        matchIsFinished: boolean;
        team1: { teamId: number; teamName: string };
        team2: { teamId: number; teamName: string };
        matchResults?: Array<{ resultOrderID: number; pointsTeam1: number; pointsTeam2: number }>;
        location?: { locationCity?: string; locationStadium?: string };
      }>;
      const tid = Number(row.teamId);
      this.teamSchedule = matches
        .filter((m) => m.team1.teamId === tid || m.team2.teamId === tid)
        .map((m) => {
          const dt = new Date(m.matchDateTime);
          const finalRes = m.matchResults?.slice().sort((a, b) => b.resultOrderID - a.resultOrderID)[0];
          const s1 = m.matchIsFinished ? finalRes?.pointsTeam1 : undefined;
          const s2 = m.matchIsFinished ? finalRes?.pointsTeam2 : undefined;
          return {
            gamePk: m.matchID,
            dateLabel: dt.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }),
            timeLabel: dt.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }),
            status: m.matchIsFinished ? 'FT' : 'Scheduled',
            isPastOrLive: m.matchIsFinished,
            awayName: m.team2.teamName,
            awayRecord: '',
            awayScore: s2,
            awayWinner: s1 !== undefined && s2 !== undefined && s2 > s1,
            homeName: m.team1.teamName,
            homeRecord: '',
            homeScore: s1,
            homeWinner: s1 !== undefined && s2 !== undefined && s1 > s2,
            venue: m.location?.locationStadium || m.location?.locationCity || ''
          };
        });
    }
  }

  private async resolveMlbTeamId(row: StandingRow): Promise<number | null> {
    if (this.mlbTeamsCache.length === 0) {
      const res = await fetch('https://statsapi.mlb.com/api/v1/teams?sportId=1');
      if (res.ok) {
        const json = (await res.json()) as {
          teams?: Array<{ id: number; name: string; abbreviation: string }>;
        };
        this.mlbTeamsCache = json.teams ?? [];
      }
    }
    const abbr = row.abbr.toUpperCase();
    const nameLower = row.name.toLowerCase();
    const match = this.mlbTeamsCache.find(
      (t) =>
        t.name.toLowerCase() === nameLower ||
        t.abbreviation.toUpperCase() === abbr ||
        (abbr === 'CHW' && t.abbreviation === 'CWS') ||
        (abbr === 'OAK' && t.abbreviation === 'ATH') ||
        (abbr === 'ATH' && t.abbreviation === 'OAK')
    );
    return match?.id ?? null;
  }

  setScope(scope: StandingsScope): void {
    this.standingsScope = scope;
  }

  selectStatCategory(key: string): void {
    this.selectedStatKey = key;
    if (this.selectedLeague?.id === 'ncaaf' && this.ncaafRawLeaders.has(key)) {
      const cat = this.statCategories.find((c) => c.key === key);
      if (cat && cat.leaders.length === 0) {
        void this.resolveNcaafCategoryLeaders(key);
      }
    }
  }

  loadActiveMlbTab(): Promise<void> {
    if (this.selectedLeague?.id === 'nba') {
      if (this.mlbTab === 'standings') {
        return this.mlbDivisions.length === 0 ? this.loadNbaStandings() : Promise.resolve();
      }
      if (this.mlbTab === 'schedule') {
        return this.scheduleGames.length === 0 ? this.loadNbaSchedule() : Promise.resolve();
      }
      return this.statCategories.length === 0 ? this.loadNbaStats() : Promise.resolve();
    }

    if (this.selectedLeague?.id === 'nhl') {
      if (this.mlbTab === 'standings') {
        return this.mlbDivisions.length === 0 ? this.loadNhlStandings() : Promise.resolve();
      }
      if (this.mlbTab === 'schedule') {
        return this.scheduleGames.length === 0 ? this.loadNhlSchedule() : Promise.resolve();
      }
      return this.statCategories.length === 0 ? this.loadNhlStats() : Promise.resolve();
    }

    if (this.selectedLeague?.id === 'wnba') {
      if (this.mlbTab === 'standings') {
        return this.mlbDivisions.length === 0 ? this.loadWnbaStandings() : Promise.resolve();
      }
      if (this.mlbTab === 'schedule') {
        return this.scheduleGames.length === 0 ? this.loadWnbaSchedule() : Promise.resolve();
      }
      return this.statCategories.length === 0 ? this.loadWnbaStats() : Promise.resolve();
    }

    if (this.selectedLeague?.id === 'nfl') {
      if (this.mlbTab === 'standings') {
        return this.mlbDivisions.length === 0 ? this.loadNflStandings() : Promise.resolve();
      }
      if (this.mlbTab === 'schedule') {
        return this.scheduleGames.length === 0 ? this.loadNflSchedule() : Promise.resolve();
      }
      return this.statCategories.length === 0 ? this.loadNflStats() : Promise.resolve();
    }

    if (this.selectedLeague?.id === 'ncaaf') {
      if (this.mlbTab === 'standings') {
        return this.mlbDivisions.length === 0 ? this.loadNcaafStandings() : Promise.resolve();
      }
      if (this.mlbTab === 'schedule') {
        return this.scheduleGames.length === 0 ? this.loadNcaafSchedule() : Promise.resolve();
      }
      return this.statCategories.length === 0 ? this.loadNcaafStats() : Promise.resolve();
    }

    if (this.soccerCode) {
      const code = this.soccerCode;
      if (this.mlbTab === 'standings') {
        return this.mlbDivisions.length === 0 ? this.loadSoccerStandings(code) : Promise.resolve();
      }
      if (this.mlbTab === 'schedule') {
        return this.scheduleGames.length === 0 ? this.loadSoccerSchedule(code) : Promise.resolve();
      }
      return this.statCategories.length === 0 ? this.loadSoccerStats(code) : Promise.resolve();
    }

    if (this.mlbTab === 'standings') {
      return this.mlbDivisions.length === 0 ? this.loadMlbStandings() : Promise.resolve();
    }
    if (this.mlbTab === 'schedule') {
      return this.scheduleGames.length === 0 ? this.loadMlbSchedule() : Promise.resolve();
    }
    return this.statCategories.length === 0 ? this.loadMlbStats() : Promise.resolve();
  }

  async loadMlbStandings(): Promise<void> {
    this.standingsLoading = true;
    this.standingsError = '';

    try {
      const res = await fetch(
        `https://site.api.espn.com/apis/v2/sports/baseball/mlb/standings?level=3&season=${this.activeYear}`
      );
      if (!res.ok) {
        throw new Error(`ESPN MLB standings error (${res.status}).`);
      }

      const data = (await res.json()) as EspnNode;
      const divisions: StandingGroup[] = [];
      const leagues: StandingGroup[] = [];
      const allTeams: StandingRow[] = [];

      for (const leagueNode of data.children ?? []) {
        const leagueRows: StandingRow[] = [];
        for (const divNode of leagueNode.children ?? []) {
          const rows = (divNode.standings?.entries ?? [])
            .map((entry) => this.mapEspnEntry(entry))
            .sort((a, b) => b.winPct - a.winPct || b.wins - a.wins);
          divisions.push({
            title: divNode.name || divNode.shortName || 'Division',
            rows
          });
          leagueRows.push(...rows);
        }

        const sortedLeague = this.withComputedGb(
          [...leagueRows].sort((a, b) => b.winPct - a.winPct || b.wins - a.wins)
        );
        leagues.push({
          title: leagueNode.name || leagueNode.shortName || 'League',
          rows: sortedLeague
        });
        allTeams.push(...sortedLeague);
      }

      const sortedOverall = this.withComputedGb(
        [...allTeams].sort((a, b) => b.winPct - a.winPct || b.wins - a.wins)
      );

      this.mlbDivisions = divisions;
      this.mlbLeagues = leagues;
      this.mlbOverall = [{ title: `MLB Overall (${this.activeYear})`, rows: sortedOverall }];
    } catch (err) {
      this.standingsError =
        err instanceof Error ? err.message : 'Failed to load MLB standings.';
    } finally {
      this.standingsLoading = false;
    }
  }

  async loadMlbSchedule(): Promise<void> {
    this.scheduleLoading = true;
    this.scheduleError = '';

    try {
      let urls: string[];
      const now = new Date();
      const fmt = (d: Date) => d.toISOString().slice(0, 10);

      if (this.seasonChoice === 'current') {
        if (now.getMonth() >= 2 && now.getMonth() <= 9) {
          const start = new Date(now);
          start.setDate(start.getDate() - 10);
          const end = new Date(now);
          end.setDate(end.getDate() + 14);
          urls = [`https://statsapi.mlb.com/api/v1/schedule?sportId=1&startDate=${fmt(start)}&endDate=${fmt(end)}`];
        } else {
          // Offseason: combine late-season played games + upcoming Spring Training / Opening Day future games
          urls = [
            `https://statsapi.mlb.com/api/v1/schedule?sportId=1&startDate=${this.currentYear}-09-24&endDate=${this.currentYear}-10-05`,
            `https://statsapi.mlb.com/api/v1/schedule?sportId=1&startDate=${fmt(now)}&endDate=${this.currentYear + 1}-04-05`
          ];
        }
      } else {
        urls = [
          `https://statsapi.mlb.com/api/v1/schedule?sportId=1&startDate=${this.lastYear}-09-18&endDate=${this.lastYear}-10-05`
        ];
      }

      const responses = await Promise.all(urls.map((u) => fetch(u)));
      if (responses.some((r) => !r.ok)) {
        throw new Error('MLB schedule error.');
      }

      const jsons = (await Promise.all(responses.map((r) => r.json()))) as MlbScheduleResponse[];
      this.scheduleGames = jsons.flatMap((j) => this.parseScheduleResponse(j));
    } catch (err) {
      this.scheduleError =
        err instanceof Error ? err.message : 'Failed to load MLB schedule.';
      this.scheduleGames = [];
    } finally {
      this.scheduleLoading = false;
    }
  }

  private parseScheduleResponse(json: MlbScheduleResponse): ScheduleGame[] {
    const games: ScheduleGame[] = [];
    for (const dateBlock of json.dates ?? []) {
      for (const g of dateBlock.games ?? []) {
        const dt = new Date(g.gameDate);
        const dateLabel = dt.toLocaleDateString(undefined, {
          weekday: 'short',
          month: 'short',
          day: 'numeric'
        });
        const timeLabel = dt.toLocaleTimeString(undefined, {
          hour: 'numeric',
          minute: '2-digit'
        });
        const abstract = g.status?.abstractGameState ?? 'Preview';
        const isPastOrLive = abstract === 'Final' || abstract === 'Live';
        const awayRec = g.teams?.away?.leagueRecord;
        const homeRec = g.teams?.home?.leagueRecord;

        games.push({
          gamePk: g.gamePk,
          dateLabel,
          timeLabel,
          status: g.status?.detailedState || abstract,
          isPastOrLive,
          awayName: g.teams?.away?.team?.name ?? 'Away',
          awayRecord: awayRec ? `${awayRec.wins ?? 0}-${awayRec.losses ?? 0}` : '',
          awayScore: g.teams?.away?.score,
          awayWinner: awayRec ? g.teams?.away?.isWinner : undefined,
          homeName: g.teams?.home?.team?.name ?? 'Home',
          homeRecord: homeRec ? `${homeRec.wins ?? 0}-${homeRec.losses ?? 0}` : '',
          homeScore: g.teams?.home?.score,
          homeWinner: homeRec ? g.teams?.home?.isWinner : undefined,
          venue: g.venue?.name ?? ''
        });
      }
    }
    return games;
  }

  async loadMlbStats(): Promise<void> {
    this.statsLoading = true;
    this.statsError = '';

    try {
      const hitCats = HITTING_CATS.map((c) => c.key).join(',');
      const pitchCats = PITCHING_CATS.map((c) => c.key).join(',');
      const base = 'https://statsapi.mlb.com/api/v1/stats/leaders';

      const [hitRes, pitchRes] = await Promise.all([
        fetch(`${base}?leaderCategories=${hitCats}&statGroup=hitting&season=${this.activeYear}&limit=25&sportId=1`),
        fetch(`${base}?leaderCategories=${pitchCats}&statGroup=pitching&season=${this.activeYear}&limit=25&sportId=1`)
      ]);

      if (!hitRes.ok || !pitchRes.ok) {
        throw new Error('Failed to fetch MLB stat leaders.');
      }

      const [hitJson, pitchJson] = (await Promise.all([
        hitRes.json(),
        pitchRes.json()
      ])) as [MlbLeadersResponse, MlbLeadersResponse];

      const mapGroup = (
        defs: Array<{ key: string; label: string }>,
        resp: MlbLeadersResponse,
        groupName: 'Hitting' | 'Pitching'
      ): StatCategory[] =>
        defs.map((def) => {
          const found = (resp.leagueLeaders ?? []).find(
            (l) => l.leaderCategory === def.key
          );
          const leaders: StatLeaderRow[] = (found?.leaders ?? []).map((item, idx) => ({
            rank: item.rank ?? idx + 1,
            name: item.person?.fullName ?? 'Unknown',
            team: item.team?.name ?? '',
            value: item.value ?? '-'
          }));
          return {
            key: def.key,
            label: def.label,
            group: groupName,
            leaders
          };
        });

      this.statCategories = [
        ...mapGroup(HITTING_CATS, hitJson, 'Hitting'),
        ...mapGroup(PITCHING_CATS, pitchJson, 'Pitching')
      ];
      if (!this.statCategories.some((c) => c.key === this.selectedStatKey)) {
        this.selectedStatKey = this.statCategories[0]?.key ?? 'homeRuns';
      }
    } catch (err) {
      this.statsError =
        err instanceof Error ? err.message : 'Failed to load MLB stats.';
      this.statCategories = [];
    } finally {
      this.statsLoading = false;
    }
  }

  private getScheduleRange(year: number): { startDate: string; endDate: string } {
    const now = new Date();
    const fmt = (d: Date) => d.toISOString().slice(0, 10);

    if (year === this.currentYear && now.getMonth() >= 2 && now.getMonth() <= 9) {
      const start = new Date(now);
      start.setDate(start.getDate() - 10);
      const end = new Date(now);
      end.setDate(end.getDate() + 10);
      return { startDate: fmt(start), endDate: fmt(end) };
    }

    // Offseason or previous season: show final stretch of regular season + postseason
    return {
      startDate: `${year}-09-18`,
      endDate: `${year}-10-05`
    };
  }

  private mapEspnEntry(entry: EspnEntry): StandingRow {
    const statMap = new Map<string, EspnStat>();
    for (const s of entry.stats ?? []) {
      statMap.set(s.name, s);
    }
    const getVal = (name: string) => statMap.get(name)?.value ?? 0;
    const getDisp = (name: string, fallback = '-') => statMap.get(name)?.displayValue ?? fallback;

    return {
      teamId: entry.team?.id ?? entry.team?.abbreviation ?? '',
      name: entry.team?.displayName ?? 'Unknown',
      shortName: entry.team?.shortDisplayName ?? entry.team?.displayName ?? 'Unknown',
      abbr: entry.team?.abbreviation ?? '',
      logo: entry.team?.logos?.[0]?.href ?? '',
      wins: getVal('wins'),
      losses: getVal('losses'),
      winPct: getVal('winPercent'),
      winPctDisplay: getDisp('winPercent', '.000'),
      gb: getDisp('gamesBehind', '-'),
      rs: getDisp('pointsFor', '0'),
      ra: getDisp('pointsAgainst', '0'),
      diff: getDisp('pointDifferential', '0'),
      home: getDisp('Home', '-'),
      away: getDisp('Road', '-'),
      l10: getDisp('Last Ten Games', '-'),
      streak: getDisp('streak', '-')
    };
  }

  private withComputedGb(rows: StandingRow[]): StandingRow[] {
    if (rows.length === 0) return rows;
    const leader = rows[0];
    return rows.map((r, idx) => {
      if (idx === 0) return { ...r, gb: '-' };
      const gbVal = (leader.wins - r.wins + (r.losses - leader.losses)) / 2;
      return {
        ...r,
        gb: gbVal <= 0 ? '-' : Number.isInteger(gbVal) ? String(gbVal) : gbVal.toFixed(1)
      };
    });
  }

  async loadTennisRankings(): Promise<void> {
    const tour = this.selectedLeague?.id === 'wta' ? 'wta' : 'atp';
    this.tennisLoading = true;
    this.tennisError = '';
    this.tennisRankings = [];
    this.tennisSubtitle = '';

    try {
      const res = await fetch(`https://site.api.espn.com/apis/site/v2/sports/tennis/${tour}/rankings`);
      if (!res.ok) {
        throw new Error(`ESPN tennis rankings error (${res.status}).`);
      }
      const data = (await res.json()) as {
        rankings?: Array<{
          name?: string;
          shortHeadline?: string;
          ranks?: Array<{
            current?: number;
            previous?: number;
            points?: number;
            trend?: string;
            athlete?: {
              id?: string;
              displayName?: string;
              flag?: string;
              flagAltText?: string;
              citizenshipCountry?: string;
              headshot?: string;
              age?: number;
            };
          }>;
        }>;
      };

      const rankingBlock = data.rankings?.[0];
      const rawRanks = (rankingBlock?.ranks ?? []).slice(0, 150);
      this.tennisSubtitle = rankingBlock?.shortHeadline || rankingBlock?.name || '';
      this.tennisRankings = rawRanks.map((entry, idx) => ({
        rank: entry.current ?? idx + 1,
        previous: entry.previous ?? entry.current ?? idx + 1,
        trend: entry.trend ?? '-',
        points: entry.points ?? 0,
        id: entry.athlete?.id ?? String(idx),
        name: entry.athlete?.displayName ?? 'Unknown',
        flag: entry.athlete?.flag ?? '',
        country: entry.athlete?.flagAltText ?? entry.athlete?.citizenshipCountry ?? '',
        countryCode: entry.athlete?.citizenshipCountry ?? '',
        headshot: entry.athlete?.headshot ?? '',
        age: typeof entry.athlete?.age === 'number' ? entry.athlete.age : null
      }));
    } catch (err) {
      this.tennisError = err instanceof Error ? err.message : 'Failed to load tennis rankings.';
    } finally {
      this.tennisLoading = false;
    }
  }

  async loadNhlStandings(): Promise<void> {
    this.standingsLoading = true;
    this.standingsError = '';

    try {
      const res = await fetch(
        `https://site.api.espn.com/apis/v2/sports/hockey/nhl/standings?level=3&season=${this.activeYear}`
      );
      if (!res.ok) {
        throw new Error(`ESPN NHL standings error (${res.status}).`);
      }

      const data = (await res.json()) as EspnNode;
      const divisions: StandingGroup[] = [];
      const conferences: StandingGroup[] = [];
      const allTeams: StandingRow[] = [];

      const byPoints = (a: StandingRow, b: StandingRow) =>
        b.winPct - a.winPct || b.wins - a.wins;

      for (const confNode of data.children ?? []) {
        const confRows: StandingRow[] = [];
        for (const divNode of confNode.children ?? []) {
          const rows = (divNode.standings?.entries ?? [])
            .map((entry) => this.mapNhlEntry(entry))
            .sort(byPoints);
          divisions.push({
            title: divNode.name || divNode.shortName || 'Division',
            rows
          });
          confRows.push(...rows);
        }

        const sortedConf = [...confRows].sort(byPoints);
        conferences.push({
          title: confNode.name || confNode.shortName || 'Conference',
          rows: sortedConf
        });
        allTeams.push(...sortedConf);
      }

      const sortedOverall = [...allTeams].sort(byPoints);

      this.mlbDivisions = divisions;
      this.mlbLeagues = conferences;
      this.mlbOverall = [{ title: `NHL Overall (${this.seasonDisplayLabel})`, rows: sortedOverall }];
    } catch (err) {
      this.standingsError =
        err instanceof Error ? err.message : 'Failed to load NHL standings.';
    } finally {
      this.standingsLoading = false;
    }
  }

  private mapNhlEntry(entry: EspnEntry): StandingRow {
    const statMap = new Map<string, EspnStat>();
    for (const s of entry.stats ?? []) {
      statMap.set(s.name, s);
    }
    const getVal = (name: string) => statMap.get(name)?.value ?? 0;
    const getDisp = (name: string, fallback = '-') => statMap.get(name)?.displayValue ?? fallback;
    const l10Raw = getDisp('Last Ten Games', '-');

    return {
      teamId: entry.team?.id ?? entry.team?.abbreviation ?? '',
      name: entry.team?.displayName ?? 'Unknown',
      shortName: entry.team?.shortDisplayName ?? entry.team?.displayName ?? 'Unknown',
      abbr: entry.team?.abbreviation ?? '',
      logo: entry.team?.logos?.[0]?.href ?? '',
      wins: getVal('wins'),
      losses: getVal('losses'),
      winPct: getVal('points'),
      winPctDisplay: getDisp('gamesPlayed', '0'),
      gb: getDisp('otLosses', '0'),
      rs: getDisp('pointsFor', '0'),
      ra: getDisp('pointsAgainst', '0'),
      diff: getDisp('pointDifferential', '0'),
      home: getDisp('Home', '-'),
      away: getDisp('Road', '-'),
      l10: l10Raw.split(',')[0].trim() || '-',
      streak: getDisp('streak', '-'),
      pts: getDisp('points', '0')
    };
  }

  async loadNhlSchedule(): Promise<void> {
    this.scheduleLoading = true;
    this.scheduleError = '';

    try {
      const dates: string[] = [];
      const baseDate =
        this.seasonChoice === 'current'
          ? new Date()
          : new Date(`${this.activeYear}-04-08T12:00:00Z`);

      for (let offset = -4; offset <= 4; offset++) {
        const d = new Date(baseDate);
        d.setDate(d.getDate() + offset);
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        dates.push(`${y}${m}${day}`);
      }

      const responses = await Promise.all(
        dates.map((dt) =>
          fetch(`https://site.api.espn.com/apis/site/v2/sports/hockey/nhl/scoreboard?dates=${dt}`)
        )
      );

      const jsons = (await Promise.all(
        responses.filter((r) => r.ok).map((r) => r.json())
      )) as Array<{
        events?: Array<{
          id?: string;
          date?: string;
          competitions?: Array<{
            venue?: { fullName?: string };
            status?: { type?: { state?: string; shortDetail?: string } };
            competitors?: Array<{
              homeAway?: string;
              winner?: boolean;
              score?: string;
              records?: Array<{ summary?: string }>;
              team?: { displayName?: string };
            }>;
          }>;
        }>;
      }>;

      const games: ScheduleGame[] = [];
      for (const j of jsons) {
        for (const ev of j.events ?? []) {
          const comp = ev.competitions?.[0];
          const away = comp?.competitors?.find((c) => c.homeAway === 'away');
          const home = comp?.competitors?.find((c) => c.homeAway === 'home');
          const dt = ev.date ? new Date(ev.date) : new Date();
          const state = comp?.status?.type?.state ?? 'pre';
          const isPastOrLive = state === 'post' || state === 'in';
          games.push({
            gamePk: Number(ev.id) || games.length,
            dateLabel: dt.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }),
            timeLabel: dt.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }),
            status: comp?.status?.type?.shortDetail || state,
            isPastOrLive,
            awayName: away?.team?.displayName ?? 'Away',
            awayRecord: away?.records?.[0]?.summary ?? '',
            awayScore: isPastOrLive ? Number(away?.score) : undefined,
            awayWinner: away?.winner,
            homeName: home?.team?.displayName ?? 'Home',
            homeRecord: home?.records?.[0]?.summary ?? '',
            homeScore: isPastOrLive ? Number(home?.score) : undefined,
            homeWinner: home?.winner,
            venue: comp?.venue?.fullName ?? ''
          });
        }
      }

      this.scheduleGames = games;
    } catch (err) {
      this.scheduleError =
        err instanceof Error ? err.message : 'Failed to load NHL schedule.';
      this.scheduleGames = [];
    } finally {
      this.scheduleLoading = false;
    }
  }

  async loadNhlStats(): Promise<void> {
    this.statsLoading = true;
    this.statsError = '';

    try {
      const res = await fetch(
        `https://site.api.espn.com/apis/site/v3/sports/hockey/nhl/leaders?season=${this.activeYear}&limit=25`
      );
      if (!res.ok) {
        throw new Error(`ESPN NHL stats error (${res.status}).`);
      }

      const data = (await res.json()) as {
        leaders?: {
          categories?: Array<{
            name?: string;
            displayName?: string;
            leaders?: Array<{
              displayValue?: string;
              athlete?: { displayName?: string };
              team?: { abbreviation?: string; displayName?: string };
            }>;
          }>;
        };
      };

      const cats = data.leaders?.categories ?? [];
      const mapped: StatCategory[] = cats
        .filter((c) => (c.leaders?.length ?? 0) > 0)
        .map((c) => ({
          key: c.name ?? c.displayName ?? 'stat',
          label: c.displayName ?? c.name ?? 'Stat',
          group: 'Hitting',
          leaders: (c.leaders ?? []).slice(0, 25).map((l, idx) => ({
            rank: idx + 1,
            name: l.athlete?.displayName ?? 'Unknown',
            team: l.team?.abbreviation ?? l.team?.displayName ?? '-',
            value: l.displayValue ?? '-'
          }))
        }));

      this.statCategories = mapped;
      if (mapped.length > 0 && !mapped.some((c) => c.key === this.selectedStatKey)) {
        this.selectedStatKey = mapped[0].key;
      }
    } catch (err) {
      this.statsError =
        err instanceof Error ? err.message : 'Failed to load NHL stats.';
      this.statCategories = [];
    } finally {
      this.statsLoading = false;
    }
  }

  private async loadSelectedHockeyTeamData(teamId: string): Promise<void> {
    const year = this.activeYear;
    const [rosterRes, statsRes, schedRes] = await Promise.all([
      fetch(`https://site.api.espn.com/apis/site/v2/sports/hockey/nhl/teams/${teamId}/roster`),
      fetch(`https://site.api.espn.com/apis/site/v2/sports/hockey/nhl/teams/${teamId}/statistics?season=${year}`),
      fetch(`https://site.api.espn.com/apis/site/v2/sports/hockey/nhl/teams/${teamId}/schedule?season=${year}`)
    ]);

    if (rosterRes.ok) {
      const rJson = (await rosterRes.json()) as {
        athletes?: Array<{
          position?: string;
          items?: Array<{
            id?: string;
            fullName?: string;
            displayName?: string;
            jersey?: string;
            position?: { abbreviation?: string };
            status?: { name?: string };
          }>;
        }>;
      };
      const players: RosterPlayer[] = [];
      for (const grp of rJson.athletes ?? []) {
        for (const a of grp.items ?? []) {
          players.push({
            id: Number(a.id) || players.length,
            name: a.fullName || a.displayName || 'Unknown',
            jersey: a.jersey || '-',
            position: a.position?.abbreviation || grp.position || '-',
            status: a.status?.name || 'Active'
          });
        }
      }
      this.teamRoster = players;
    }

    if (statsRes.ok) {
      const sJson = (await statsRes.json()) as {
        results?: {
          stats?: {
            categories?: Array<{
              name?: string;
              stats?: Array<{ name?: string; displayName?: string; displayValue?: string }>;
            }>;
          };
        };
      };
      const cats = sJson.results?.stats?.categories ?? [];
      const off = cats.find((c) => c.name === 'offensive')?.stats ?? [];
      const def = cats.find((c) => c.name === 'defensive')?.stats ?? [];
      const gen = cats.find((c) => c.name === 'general')?.stats ?? [];
      const pen = cats.find((c) => c.name === 'penalties')?.stats ?? [];
      const mapItems = (arr: typeof off, limit: number): TeamStatItem[] =>
        arr
          .slice(0, limit)
          .map((s) => ({ label: s.displayName || s.name || '', value: s.displayValue || '-' }));

      this.teamHittingStats = mapItems(off, 8);
      this.teamPitchingStats = [...mapItems(def, 6), ...mapItems(gen, 3), ...mapItems(pen, 1)];
    }

    if (schedRes.ok) {
      const scJson = (await schedRes.json()) as {
        events?: Array<{
          id?: string;
          date?: string;
          competitions?: Array<{
            venue?: { fullName?: string };
            status?: { type?: { state?: string; shortDetail?: string } };
            competitors?: Array<{
              homeAway?: string;
              winner?: boolean;
              score?: { displayValue?: string };
              team?: { displayName?: string };
            }>;
          }>;
        }>;
      };
      this.teamSchedule = (scJson.events ?? []).map((ev, idx) => {
        const comp = ev.competitions?.[0];
        const away = comp?.competitors?.find((c) => c.homeAway === 'away');
        const home = comp?.competitors?.find((c) => c.homeAway === 'home');
        const dt = ev.date ? new Date(ev.date) : new Date();
        const state = comp?.status?.type?.state ?? 'pre';
        const isPastOrLive = state === 'post' || state === 'in';
        return {
          gamePk: Number(ev.id) || idx,
          dateLabel: dt.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }),
          timeLabel: dt.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }),
          status: comp?.status?.type?.shortDetail || state,
          isPastOrLive,
          awayName: away?.team?.displayName ?? 'Away',
          awayRecord: '',
          awayScore: isPastOrLive ? Number(away?.score?.displayValue) : undefined,
          awayWinner: away?.winner,
          homeName: home?.team?.displayName ?? 'Home',
          homeRecord: '',
          homeScore: isPastOrLive ? Number(home?.score?.displayValue) : undefined,
          homeWinner: home?.winner,
          venue: comp?.venue?.fullName ?? ''
        };
      });
    }
  }
}
