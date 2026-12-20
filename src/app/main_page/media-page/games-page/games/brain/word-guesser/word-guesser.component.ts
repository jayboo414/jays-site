import { Component, HostListener } from '@angular/core';
import { UserDataService } from '../../../../../../services/user-data.service';
import { AchievementsService } from '../../../../../../services/achievements.service';
import { MuteButtonComponent } from '../../../../../../misc/mute-button/mute-button.component';
import { SoundEffectsService } from '../../../../../../services/sound-effects.service';
import { GameInstructionsComponent } from '../../../../../../misc/game-instructions/game-instructions.component';

type LetterState = 'empty' | 'tbd' | 'correct' | 'present' | 'absent';

interface Tile {
  letter: string;
  state: LetterState;
}

@Component({
  selector: 'app-word-guesser',
  standalone: true,
  imports: [GameInstructionsComponent, MuteButtonComponent],
  templateUrl: './word-guesser.component.html',
  styleUrl: './word-guesser.component.scss'
})
export class WordGuesserComponent {
  private readonly wordList = [
    'ABROAD', 'ACCEPT', 'ACCESS', 'ACROSS', 'ACTING', 'ACTION', 'ACTIVE', 'ACTUAL',
    'ADVICE', 'ADVISE', 'AFFECT', 'AFFORD', 'AFRAID', 'AGENCY', 'AGENDA', 'ALMOST',
    'ALWAYS', 'AMOUNT', 'ANIMAL', 'ANNUAL', 'ANSWER', 'ANYONE', 'ANYWAY', 'APPEAL',
    'APPEAR', 'AROUND', 'ARRIVE', 'ARTIST', 'ASPECT', 'ASSESS', 'ASSIST', 'ASSUME',
    'ATTACK', 'ATTEND', 'AUTHOR', 'AVENUE', 'BACKED', 'BARELY', 'BARREL', 'BASKET',
    'BATTLE', 'BEAUTY', 'BECAME', 'BECOME', 'BEFORE', 'BEHALF', 'BEHIND', 'BELIEF',
    'BELONG', 'BERLIN', 'BETTER', 'BEYOND', 'BISHOP', 'BORDER', 'BOTTLE', 'BOTTOM',
    'BOUGHT', 'BRANCH', 'BREATH', 'BRIDGE', 'BRIGHT', 'BROKEN', 'BUDGET', 'BURDEN',
    'BUREAU', 'BUTTON', 'CAMERA', 'CANCER', 'CANNOT', 'CARBON', 'CAREER', 'CASTLE',
    'CASUAL', 'CAUGHT', 'CENTER', 'CENTRE', 'CHANCE', 'CHANGE', 'CHARGE', 'CHOICE',
    'CHOOSE', 'CHOSEN', 'CHURCH', 'CIRCLE', 'CLIENT', 'CLOSED', 'CLOSER', 'COFFEE',
    'COLUMN', 'COMBAT', 'COMING', 'COMMON', 'COMPLY', 'COPPER', 'CORNER', 'COSTLY',
    'COUNTY', 'COUPLE', 'COURSE', 'COVERS', 'CREATE', 'CREDIT', 'CRISIS', 'CUSTOM',
    'DAMAGE', 'DANGER', 'DEALER', 'DEBATE', 'DECADE', 'DECIDE', 'DEFEAT', 'DEFEND',
    'DEFINE', 'DEGREE', 'DEMAND', 'DEPEND', 'DEPUTY', 'DESERT', 'DESIGN', 'DESIRE',
    'DETAIL', 'DETECT', 'DEVICE', 'DIFFER', 'DINNER', 'DIRECT', 'DOCTOR', 'DOLLAR',
    'DOMAIN', 'DOUBLE', 'DRIVEN', 'DRIVER', 'DURING', 'EASILY', 'EATING', 'EDITOR',
    'EFFECT', 'EFFORT', 'EIGHTH', 'EITHER', 'ELEVEN', 'EMERGE', 'EMPIRE', 'EMPLOY',
    'ENABLE', 'ENDING', 'ENERGY', 'ENGAGE', 'ENGINE', 'ENOUGH', 'ENSURE', 'ENTIRE',
    'ENTITY', 'EQUITY', 'ESCAPE', 'ESTATE', 'ETHNIC', 'EXCEED', 'EXCEPT', 'EXCESS',
    'EXPAND', 'EXPECT', 'EXPERT', 'EXPORT', 'EXTEND', 'EXTENT', 'FABRIC', 'FACING',
    'FACTOR', 'FAILED', 'FAIRLY', 'FALLEN', 'FAMILY', 'FAMOUS', 'FATHER', 'FELLOW',
    'FEMALE', 'FIGURE', 'FILING', 'FINGER', 'FINISH', 'FISCAL', 'FLIGHT', 'FLYING',
    'FOLLOW', 'FORCED', 'FOREST', 'FORGET', 'FORMAL', 'FORMAT', 'FORMER', 'FOSTER',
    'FOUGHT', 'FOURTH', 'FRENCH', 'FRIEND', 'FUTURE', 'GARDEN', 'GATHER', 'GENDER',
    'GERMAN', 'GLOBAL', 'GOLDEN', 'GROUND', 'GROWTH', 'GUILTY', 'HANDED', 'HANDLE',
    'HAPPEN', 'HARDLY', 'HEADED', 'HEALTH', 'HEIGHT', 'HIDDEN', 'HOLDER', 'HONEST',
    'IMPACT', 'IMPORT', 'INCOME', 'INDEED', 'INJURY', 'INSIDE', 'INTEND', 'INTENT',
    'INVEST', 'ISLAND', 'ITSELF', 'JERSEY', 'JOSEPH', 'JUNIOR', 'KILLED', 'LABOUR',
    'LATEST', 'LATTER', 'LAUNCH', 'LAWYER', 'LEADER', 'LEAGUE', 'LEAVES', 'LEGACY',
    'LENGTH', 'LESSON', 'LETTER', 'LIGHTS', 'LIKELY', 'LINKED', 'LIQUID', 'LISTEN',
    'LITTLE', 'LIVING', 'LOSING', 'LUCIAN', 'LUXURY', 'MAINLY', 'MAKING', 'MANAGE',
    'MANNER', 'MANUAL', 'MARGIN', 'MARINE', 'MARKED', 'MARKET', 'MARTIN', 'MASTER',
    'MATTER', 'MATURE', 'MEDIUM', 'MEMBER', 'MEMORY', 'MENTAL', 'MERELY', 'MERGER',
    'METHOD', 'MIDDLE', 'MILLER', 'MINING', 'MINUTE', 'MIRROR', 'MOBILE', 'MODERN',
    'MODEST', 'MODULE', 'MOMENT', 'MORRIS', 'MOSTLY', 'MOTHER', 'MOTION', 'MOVING',
    'MURDER', 'MUSEUM', 'MUTUAL', 'MYSELF', 'NARROW', 'NATION', 'NATIVE', 'NATURE',
    'NEARBY', 'NEARLY', 'NIGHTS', 'NOBODY', 'NORMAL', 'NOTICE', 'NOTION', 'NUMBER',
    'OBJECT', 'OBTAIN', 'OFFICE', 'OFFSET', 'ONLINE', 'OPTION', 'ORANGE', 'ORIGIN',
    'OUTPUT', 'OXFORD', 'PACKED', 'PALACE', 'PARENT', 'PARTLY', 'PATENT', 'PEOPLE',
    'PERIOD', 'PERMIT', 'PERSON', 'PHRASE', 'PICKED', 'PLANET', 'PLAYER', 'PLEASE',
    'PLENTY', 'POCKET', 'POLICE', 'POLICY', 'PREFER', 'PRETTY', 'PRINCE', 'PRISON',
    'PROFIT', 'PROPER', 'PROVEN', 'PUBLIC', 'PURSUE', 'RAISED', 'RANDOM', 'RARELY',
    'RATHER', 'RATING', 'READER', 'REALLY', 'REASON', 'RECALL', 'RECENT', 'RECORD',
    'REDUCE', 'REFORM', 'REGARD', 'REGIME', 'REGION', 'RELATE', 'RELIEF', 'REMAIN',
    'REMOTE', 'REMOVE', 'REPAIR', 'REPEAT', 'REPLAY', 'REPORT', 'RESCUE', 'RESORT',
    'RESULT', 'RETAIL', 'RETAIN', 'RETURN', 'REVEAL', 'REVIEW', 'REWARD', 'RIDING',
    'RISING', 'ROBUST', 'RULING', 'SAFETY', 'SALARY', 'SAMPLE', 'SAVING', 'SAYING',
    'SCHEME', 'SCHOOL', 'SCREEN', 'SEARCH', 'SEASON', 'SECOND', 'SECRET', 'SECTOR',
    'SECURE', 'SEEING', 'SELECT', 'SELLER', 'SENIOR', 'SERIES', 'SERVER', 'SETTLE',
    'SEVERE', 'SEXUAL', 'SHOULD', 'SIGNAL', 'SIGNED', 'SILENT', 'SILVER', 'SIMPLE',
    'SIMPLY', 'SINGLE', 'SISTER', 'SLIGHT', 'SMOOTH', 'SOCIAL', 'SOLELY', 'SOUGHT',
    'SOURCE', 'SOVIET', 'SPEECH', 'SPIRIT', 'SPOKEN', 'SPREAD', 'SPRING', 'SQUARE',
    'STABLE', 'STATUS', 'STEADY', 'STOLEN', 'STRAIN', 'STREAM', 'STREET', 'STRESS',
    'STRICT', 'STRIKE', 'STRING', 'STRONG', 'STRUCK', 'STUDIO', 'SUBMIT', 'SUDDEN',
    'SUFFER', 'SUMMER', 'SUMMIT', 'SUPPLY', 'SURELY', 'SURVEY', 'SWITCH', 'SYMBOL',
    'SYSTEM', 'TAKING', 'TALENT', 'TARGET', 'TAUGHT', 'TENANT', 'TENNIS', 'TENDER',
    'THANKS', 'THEORY', 'THIRTY', 'THOUGH', 'THREAT', 'THROWN', 'TICKET', 'TIMELY',
    'TIMING', 'TISSUE', 'TOWARD', 'TRAVEL', 'TREATY', 'TRYING', 'TWELVE', 'TWENTY',
    'UNABLE', 'UNIQUE', 'UNITED', 'UNLESS', 'UNLIKE', 'UPDATE', 'USEFUL', 'VALLEY',
    'VARIED', 'VENDOR', 'VERSUS', 'VICTIM', 'VISION', 'VISUAL', 'VOLUME', 'WALKER',
    'WEALTH', 'WEEKLY', 'WEIGHT', 'WHOLLY', 'WINDOW', 'WINNER', 'WINTER', 'WITHIN',
    'WONDER', 'WORKER', 'WRITER', 'YELLOW'
  ];

  readonly keyboardRows = [
    ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
    ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
    ['ENTER', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', '⌫']
  ];

  targetWord = '';
  grid: Tile[][] = [];
  currentRow = 0;
  currentCol = 0;
  gameOver = false;
  message = '';
  letterStates: Record<string, LetterState> = {};
  correctGuesses = 0;
  totalGames = 0;
  showInstructions = true;

  constructor(
    private userData: UserDataService,
    private sfx: SoundEffectsService,
    private achievements: AchievementsService
  ) {
    this.showInstructions = !this.userData.shouldSkipInstructions('wordGuesser');
    this.correctGuesses = this.userData.getStat('wgCorrect');
    this.totalGames = this.userData.getStat('wgTotal');
    this.startNewGame();
  }

  startNewGame(): void {
    this.targetWord = this.wordList[Math.floor(Math.random() * this.wordList.length)];
    this.grid = Array.from({ length: 8 }, () =>
      Array.from({ length: 6 }, () => ({ letter: '', state: 'empty' as LetterState }))
    );
    this.currentRow = 0;
    this.currentCol = 0;
    this.gameOver = false;
    this.message = '';
    this.letterStates = {};
  }

  @HostListener('window:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent): void {
    if (event.ctrlKey || event.metaKey || event.altKey) {
      return;
    }
    if (event.key === 'Enter') {
      this.handleKey('ENTER');
    } else if (event.key === 'Backspace') {
      this.handleKey('⌫');
    } else if (/^[a-zA-Z]$/.test(event.key)) {
      this.handleKey(event.key.toUpperCase());
    }
  }

  handleKey(key: string): void {
    if (this.gameOver) {
      return;
    }

    if (key === '⌫') {
      if (this.currentCol > 0) {
        this.currentCol--;
        this.grid[this.currentRow][this.currentCol] = { letter: '', state: 'empty' };
        this.message = '';
      }
      return;
    }

    if (key === 'ENTER') {
      if (this.currentCol < 6) {
        this.message = 'Not enough letters';
        return;
      }
      this.submitGuess();
      return;
    }

    if (this.currentCol < 6) {
      this.grid[this.currentRow][this.currentCol] = { letter: key, state: 'tbd' };
      this.currentCol++;
      this.message = '';
    }
  }

  private submitGuess(): void {
    const row = this.grid[this.currentRow];
    const guess = row.map((t) => t.letter).join('');
    const targetChars = this.targetWord.split('');
    const result: LetterState[] = Array(6).fill('absent');

    // First pass: exact matches
    for (let i = 0; i < 6; i++) {
      if (guess[i] === targetChars[i]) {
        result[i] = 'correct';
        targetChars[i] = '';
      }
    }

    // Second pass: present in wrong position
    for (let i = 0; i < 6; i++) {
      if (result[i] === 'correct') {
        continue;
      }
      const foundIndex = targetChars.indexOf(guess[i]);
      if (foundIndex !== -1) {
        result[i] = 'present';
        targetChars[foundIndex] = '';
      }
    }

    let correctnessScore = 0;
    for (let i = 0; i < 6; i++) {
      row[i].state = result[i];
      if (result[i] === 'correct') correctnessScore += 1;
      else if (result[i] === 'present') correctnessScore += 0.5;
      this.updateKeyboardState(row[i].letter, result[i]);
    }
    if (guess === this.targetWord) {
      this.gameOver = true;
      if (this.currentRow === 0) this.achievements.trackEvent('psychic');
      this.sfx.playWin();
      this.message = 'You got it!';
      this.correctGuesses = this.userData.incrementStat('wgCorrect');
      this.totalGames = this.userData.incrementStat('wgTotal');
    } else if (this.currentRow === 7) {
      this.gameOver = true;
      this.sfx.playGameOver();
      this.message = `Game Over — Word was ${this.targetWord}`;
      this.totalGames = this.userData.incrementStat('wgTotal');
    } else {
      this.sfx.playCorrectness(correctnessScore);
      this.currentRow++;
      this.currentCol = 0;
    }
  }

  private updateKeyboardState(letter: string, next: LetterState): void {
    const priority: Record<LetterState, number> = {
      empty: 0,
      tbd: 0,
      absent: 1,
      present: 2,
      correct: 3
    };
    const current = this.letterStates[letter] ?? 'empty';
    if (priority[next] > priority[current]) {
      this.letterStates[letter] = next;
    }
  }
}
