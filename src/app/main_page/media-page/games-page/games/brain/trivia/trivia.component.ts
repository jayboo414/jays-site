import { Component, HostListener, OnInit } from '@angular/core';
import { GameInstructionsComponent } from '../../../../../../misc/game-instructions/game-instructions.component';
import { MuteButtonComponent } from '../../../../../../misc/mute-button/mute-button.component';
import { SoundEffectsService } from '../../../../../../services/sound-effects.service';
import { UserDataService } from '../../../../../../services/user-data.service';

export type TriviaDifficulty = 'easy' | 'medium' | 'hard';
export type TriviaCategoryId = 'science' | 'history' | 'film' | 'video_games' | 'geography';

export interface TriviaCategoryOption {
  id: TriviaCategoryId;
  label: string;
  apiId: number;
}

export interface TriviaQuestion {
  question: string;
  answers: string[];
  correctAnswer: string;
  category: TriviaCategoryId;
  difficulty: TriviaDifficulty;
}

export interface TriviaBucketStats {
  total: number;
  correct: number;
}

export type TriviaStatsMap = Record<TriviaCategoryId, Record<TriviaDifficulty, TriviaBucketStats>>;

interface OpenTdbResponse {
  response_code: number;
  results: Array<{
    question: string;
    correct_answer: string;
    incorrect_answers: string[];
  }>;
}

const STATS_STORAGE_KEY = 'jays_site_trivia_stats_v1';

export const TRIVIA_CATEGORIES: TriviaCategoryOption[] = [
  { id: 'science', label: 'Science', apiId: 17 },
  { id: 'history', label: 'History', apiId: 23 },
  { id: 'film', label: 'Film', apiId: 11 },
  { id: 'video_games', label: 'Video Games', apiId: 15 },
  { id: 'geography', label: 'Geography', apiId: 22 }
];

export const TRIVIA_DIFFICULTIES: Array<{ id: TriviaDifficulty; label: string }> = [
  { id: 'easy', label: 'Easy' },
  { id: 'medium', label: 'Medium' },
  { id: 'hard', label: 'Hard' }
];

@Component({
  selector: 'app-trivia',
  standalone: true,
  imports: [GameInstructionsComponent, MuteButtonComponent],
  templateUrl: './trivia.component.html',
  styleUrl: './trivia.component.scss'
})
export class TriviaComponent implements OnInit {
  readonly categories = TRIVIA_CATEGORIES;
  readonly difficulties = TRIVIA_DIFFICULTIES;

  showInstructions = true;
  showStats = false;

  selectedCategory: TriviaCategoryId = 'science';
  selectedDifficulty: TriviaDifficulty = 'medium';

  currentQuestion: TriviaQuestion | null = null;
  selectedAnswer: string | null = null;
  loading = false;
  errorMessage = '';

  stats: TriviaStatsMap;

  private questionCache = new Map<string, TriviaQuestion[]>();

  constructor(
    private userData: UserDataService,
    private sfx: SoundEffectsService
  ) {
    this.showInstructions = !this.userData.shouldSkipInstructions('trivia');
    this.stats = this.loadStats();
  }

  ngOnInit(): void {
    if (!this.showInstructions) {
      void this.loadNextQuestion();
    }
  }

  onInstructionsStart(): void {
    this.showInstructions = false;
    if (!this.currentQuestion && !this.loading) {
      void this.loadNextQuestion();
    }
  }

  @HostListener('window:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent): void {
    if (this.showInstructions || this.showStats || !this.currentQuestion) return;

    if (this.selectedAnswer !== null) {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        void this.loadNextQuestion();
      }
      return;
    }

    const index = ['1', '2', '3', '4'].indexOf(event.key);
    if (index !== -1 && this.currentQuestion.answers[index]) {
      event.preventDefault();
      this.selectAnswer(this.currentQuestion.answers[index]);
    }
  }

  selectCategory(category: TriviaCategoryId): void {
    if (this.selectedCategory === category) return;
    this.sfx.playClick();
    this.selectedCategory = category;
    this.selectedAnswer = null;
    this.currentQuestion = null;
    void this.loadNextQuestion();
  }

  selectDifficulty(difficulty: TriviaDifficulty): void {
    if (this.selectedDifficulty === difficulty) return;
    this.sfx.playClick();
    this.selectedDifficulty = difficulty;
    this.selectedAnswer = null;
    this.currentQuestion = null;
    void this.loadNextQuestion();
  }

  selectAnswer(answer: string): void {
    if (!this.currentQuestion || this.selectedAnswer !== null) return;

    this.selectedAnswer = answer;
    const isCorrect = answer === this.currentQuestion.correctAnswer;

    const bucket = this.stats[this.currentQuestion.category][this.currentQuestion.difficulty];
    bucket.total += 1;
    if (isCorrect) {
      bucket.correct += 1;
      this.sfx.playScore();
    } else {
      this.sfx.playMove();
    }
    this.saveStats();
  }

  toggleStats(): void {
    this.sfx.playClick();
    this.showStats = !this.showStats;
  }

  resetStats(): void {
    this.sfx.playClick();
    this.stats = this.createEmptyStats();
    this.saveStats();
  }

  get currentBucketStats(): TriviaBucketStats {
    return this.stats[this.selectedCategory][this.selectedDifficulty];
  }

  get overallStats(): TriviaBucketStats {
    let total = 0;
    let correct = 0;
    for (const cat of this.categories) {
      for (const diff of this.difficulties) {
        total += this.stats[cat.id][diff.id].total;
        correct += this.stats[cat.id][diff.id].correct;
      }
    }
    return { total, correct };
  }

  getCategoryTotal(category: TriviaCategoryId): TriviaBucketStats {
    let total = 0;
    let correct = 0;
    for (const diff of this.difficulties) {
      total += this.stats[category][diff.id].total;
      correct += this.stats[category][diff.id].correct;
    }
    return { total, correct };
  }

  getAccuracy(bucket: TriviaBucketStats): string {
    if (bucket.total === 0) return '—';
    return `${Math.round((bucket.correct / bucket.total) * 100)}%`;
  }

  async loadNextQuestion(): Promise<void> {
    if (this.loading) return;

    const category = this.selectedCategory;
    const difficulty = this.selectedDifficulty;
    const cacheKey = `${category}:${difficulty}`;

    this.selectedAnswer = null;
    this.errorMessage = '';

    const cached = this.questionCache.get(cacheKey);
    if (cached && cached.length > 0) {
      this.currentQuestion = cached.shift() ?? null;
      return;
    }

    this.loading = true;
    try {
      const catOption = this.categories.find(c => c.id === category)!;
      const questions = await this.fetchBatch(catOption.apiId, category, difficulty);
      if (this.selectedCategory !== category || this.selectedDifficulty !== difficulty) {
        this.questionCache.set(cacheKey, questions);
        return;
      }
      this.currentQuestion = questions.shift() ?? null;
      this.questionCache.set(cacheKey, questions);
    } catch (err) {
      this.errorMessage =
        err instanceof Error ? err.message : 'Unable to load trivia questions. Please try again.';
    } finally {
      this.loading = false;
    }
  }

  private async fetchBatch(
    apiCategoryId: number,
    category: TriviaCategoryId,
    difficulty: TriviaDifficulty
  ): Promise<TriviaQuestion[]> {
    const url = `https://opentdb.com/api.php?amount=10&category=${apiCategoryId}&difficulty=${difficulty}&type=multiple&encode=url3986`;
    const res = await fetch(url);
    if (!res.ok) {
      if (res.status === 429) {
        throw new Error('Trivia API is cooling down (rate limit). Wait a few seconds and tap Retry.');
      }
      throw new Error(`Trivia API error (${res.status}).`);
    }

    const data = (await res.json()) as OpenTdbResponse;
    if (data.response_code === 5) {
      throw new Error('Trivia API rate limit reached. Wait 5 seconds and tap Retry.');
    }
    if (data.response_code !== 0 || !data.results?.length) {
      throw new Error('No questions returned for this category/difficulty right now. Try again.');
    }

    return data.results.map(item => {
      const correct = this.decodeText(item.correct_answer);
      const answers = this.shuffle([
        correct,
        ...item.incorrect_answers.map(ans => this.decodeText(ans))
      ]);
      return {
        question: this.decodeText(item.question),
        answers,
        correctAnswer: correct,
        category,
        difficulty
      };
    });
  }

  private decodeText(value: string): string {
    try {
      return decodeURIComponent(value);
    } catch {
      return value;
    }
  }

  private shuffle(items: string[]): string[] {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  private createEmptyStats(): TriviaStatsMap {
    return {
      science: { easy: { total: 0, correct: 0 }, medium: { total: 0, correct: 0 }, hard: { total: 0, correct: 0 } },
      history: { easy: { total: 0, correct: 0 }, medium: { total: 0, correct: 0 }, hard: { total: 0, correct: 0 } },
      film: { easy: { total: 0, correct: 0 }, medium: { total: 0, correct: 0 }, hard: { total: 0, correct: 0 } },
      video_games: { easy: { total: 0, correct: 0 }, medium: { total: 0, correct: 0 }, hard: { total: 0, correct: 0 } },
      geography: { easy: { total: 0, correct: 0 }, medium: { total: 0, correct: 0 }, hard: { total: 0, correct: 0 } }
    };
  }

  private loadStats(): TriviaStatsMap {
    const empty = this.createEmptyStats();
    try {
      const raw = localStorage.getItem(STATS_STORAGE_KEY);
      if (!raw) return empty;
      const parsed = JSON.parse(raw) as Partial<TriviaStatsMap>;
      for (const cat of this.categories) {
        const catStats = parsed?.[cat.id];
        if (!catStats) continue;
        for (const diff of this.difficulties) {
          const bucket = catStats[diff.id];
          if (bucket && typeof bucket.total === 'number' && typeof bucket.correct === 'number') {
            empty[cat.id][diff.id] = {
              total: Math.max(0, bucket.total),
              correct: Math.max(0, bucket.correct)
            };
          }
        }
      }
      return empty;
    } catch {
      return empty;
    }
  }

  private saveStats(): void {
    try {
      localStorage.setItem(STATS_STORAGE_KEY, JSON.stringify(this.stats));
    } catch {
      // Ignore storage errors in restricted environments
    }
  }
}
