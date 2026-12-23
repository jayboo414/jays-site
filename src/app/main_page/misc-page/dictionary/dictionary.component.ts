import { isPlatformBrowser } from '@angular/common';
import { Component, Inject, OnDestroy, OnInit, PLATFORM_ID } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { AchievementsService } from '../../../services/achievements.service';

interface Phonetic {
  text?: string;
  audio?: string;
}

interface DefinitionItem {
  definition: string;
  example?: string;
  synonyms: string[];
  antonyms: string[];
}

interface MeaningItem {
  partOfSpeech: string;
  definitions: DefinitionItem[];
  synonyms: string[];
  antonyms: string[];
}

export interface DictionaryEntry {
  word: string;
  phonetic?: string;
  phonetics: Phonetic[];
  origin?: string;
  meanings: MeaningItem[];
  sourceUrls?: string[];
}

const FEATURED_WORDS = [
  'serendipity',
  'ephemeral',
  'luminous',
  'resilience',
  'eloquent',
  'ubiquitous',
  'paradox',
  'fortitude',
  'ethos',
  'catalyst',
  'altruism',
  'zenith',
  'sagacious',
  'ineffable',
  'solitude'
];

const HISTORY_STORAGE_KEY = 'jays_site_dictionary_history';

@Component({
  selector: 'app-dictionary',
  standalone: true,
  imports: [FormsModule, TranslatePipe],
  templateUrl: './dictionary.component.html',
  styleUrl: './dictionary.component.scss'
})
export class DictionaryComponent implements OnInit, OnDestroy {
  query = 'serendipity';
  entries: DictionaryEntry[] = [];
  loading = false;
  error = '';
  notFoundWord = '';
  recentWords: string[] = [];
  playingAudioUrl = '';

  private audioEl: HTMLAudioElement | null = null;
  private abortController: AbortController | null = null;
  private readonly isBrowser: boolean;

  constructor(
    @Inject(PLATFORM_ID) platformId: Object,
    private achievements: AchievementsService
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  ngOnInit(): void {
    if (!this.isBrowser) return;

    try {
      const saved = localStorage.getItem(HISTORY_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          this.recentWords = parsed.filter((w) => typeof w === 'string').slice(0, 12);
        }
      }
    } catch {
      this.recentWords = [];
    }

    void this.lookupWord(this.query);
  }

  ngOnDestroy(): void {
    this.abortController?.abort();
    this.stopAudio();
  }

  onSearchSubmit(): void {
    const clean = this.query.trim();
    if (!clean) return;
    this.achievements.trackEvent('know_it_all');
    void this.lookupWord(clean);
  }

  lookupRelated(word: string): void {
    this.achievements.trackEvent('know_it_all');
    this.query = word;
    void this.lookupWord(word);
  }

  randomWord(): void {
    this.achievements.trackEvent('know_it_all');
    const candidates = FEATURED_WORDS.filter((w) => w.toLowerCase() !== this.query.trim().toLowerCase());
    const pick = candidates[Math.floor(Math.random() * candidates.length)] ?? FEATURED_WORDS[0];
    this.query = pick;
    void this.lookupWord(pick);
  }

  getPhoneticText(entry: DictionaryEntry): string {
    if (entry.phonetic) return entry.phonetic;
    const found = entry.phonetics?.find((p) => p.text);
    return found?.text ?? '';
  }

  getAudioUrl(entry: DictionaryEntry): string {
    const found = entry.phonetics?.find((p) => p.audio && p.audio.trim().length > 0);
    return found?.audio ?? '';
  }

  playAudio(url: string): void {
    if (!this.isBrowser || !url) return;
    this.stopAudio();
    const audio = new Audio(url);
    this.audioEl = audio;
    this.playingAudioUrl = url;
    audio.onended = () => {
      this.playingAudioUrl = '';
    };
    audio.onerror = () => {
      this.playingAudioUrl = '';
    };
    void audio.play().catch(() => {
      this.playingAudioUrl = '';
    });
  }

  private stopAudio(): void {
    if (this.audioEl) {
      this.audioEl.pause();
      this.audioEl = null;
    }
    this.playingAudioUrl = '';
  }

  private async lookupWord(rawWord: string): Promise<void> {
    if (!this.isBrowser) return;

    const word = rawWord.trim().toLowerCase();
    if (!word) return;

    this.abortController?.abort();
    this.abortController = new AbortController();

    this.loading = true;
    this.error = '';
    this.notFoundWord = '';
    this.stopAudio();

    try {
      const response = await fetch(
        `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`,
        { signal: this.abortController.signal }
      );

      if (response.status === 404) {
        this.entries = [];
        this.notFoundWord = rawWord.trim();
        this.loading = false;
        return;
      }

      if (!response.ok) {
        throw new Error(`Lookup failed (${response.status})`);
      }

      const data = (await response.json()) as DictionaryEntry[];
      this.entries = Array.isArray(data) ? data : [];
      this.recordHistory(data[0]?.word ?? word);
    } catch (err) {
      if ((err as Error)?.name === 'AbortError') {
        return;
      }
      this.entries = [];
      this.error = 'Unable to reach dictionaryapi.dev right now. Please check your connection and try again.';
    } finally {
      this.loading = false;
    }
  }

  private recordHistory(word: string): void {
    const clean = word.trim();
    if (!clean) return;
    this.recentWords = [clean, ...this.recentWords.filter((w) => w.toLowerCase() !== clean.toLowerCase())].slice(0, 12);
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(this.recentWords));
    } catch {
      // Ignore storage quota errors
    }
  }
}
