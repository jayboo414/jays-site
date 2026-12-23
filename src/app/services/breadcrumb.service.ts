import { Injectable, signal } from '@angular/core';

export interface BreadcrumbItem {
  label: string;
  link: string;
  action?: () => void;
}

const ARCADE_GAMES = new Set([
  'adventure', 'aim-trainer', 'block-drop', 'flamethrower', 'infection',
  'match', 'paint', 'parkour', 'penguin-fly', 'penguin-slide', 'pizza-shop',
  'platformer', 'pokedex', 'snake', 'sushi-maze', 'tower-defense', 'traffic'
]);

const BRAIN_GAMES = new Set([
  '2048', 'country-guesser', 'matching', 'math', 'memory', 'minesweeper',
  'puzzle', 'reaction', 'sand-sift', 'state-guesser', 'sudoku', 'trivia', 'word-guesser'
]);

const CASINO_GAMES = new Set([
  'blackjack', 'coin-flip', 'dice', 'lottery', 'roulette', 'slot-machine', 'solitaire'
]);

const MULTIPLAYER_GAMES = new Set([
  '8-ball-pool', 'chess', 'connect-4', 'mancala', 'racing', 'rock-paper-scissors',
  'shootout', 'summoner', 'tic-tac-toe'
]);

const MEDIA_SECTIONS = new Set([
  'animation', 'faith', 'games', 'links', 'music', 'news', 'photos', 'sports', 'wikipedia', 'writing'
]);

function formatSegment(seg: string): string {
  return decodeURIComponent(seg)
    .replace(/[-_]+/g, ' ')
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

@Injectable({ providedIn: 'root' })
export class BreadcrumbService {
  readonly subPath = signal<BreadcrumbItem[]>([]);

  setSubPath(items: BreadcrumbItem[]): void {
    this.subPath.set(items);
  }

  clearSubPath(): void {
    if (this.subPath().length > 0) {
      this.subPath.set([]);
    }
  }

  buildTrail(rawUrl: string): BreadcrumbItem[] {
    const clean = rawUrl.split('?')[0].split('#')[0];
    const parts = clean.split('/').filter(Boolean);
    const trail: BreadcrumbItem[] = [{ label: 'Home', link: '/' }];

    if (parts.length === 0) {
      return trail;
    }

    const first = parts[0];

    // Insert logical parent "Media" for media sections
    if (MEDIA_SECTIONS.has(first)) {
      trail.push({ label: 'Media', link: '/media' });
    }

    // Insert logical parent "Misc" for /map/*
    if (first === 'map') {
      trail.push({ label: 'Misc', link: '/misc' });
    }

    // Games category nesting (arcade / brain / casino / multiplayer)
    if (first === 'games' && parts.length >= 2) {
      trail.push({ label: 'Games', link: '/games' });
      const second = parts[1];
      if (ARCADE_GAMES.has(second)) {
        trail.push({ label: 'Arcade', link: '/games/arcade' });
      } else if (BRAIN_GAMES.has(second)) {
        trail.push({ label: 'Brain', link: '/games/brain' });
      } else if (CASINO_GAMES.has(second)) {
        trail.push({ label: 'Casino', link: '/games/casino' });
      } else if (MULTIPLAYER_GAMES.has(second)) {
        trail.push({ label: 'Multiplayer', link: '/games/multiplayer' });
      }

      let acc = '/games';
      for (let i = 1; i < parts.length; i++) {
        acc += `/${parts[i]}`;
        trail.push({ label: formatSegment(parts[i]), link: acc });
      }
      return [...trail, ...this.subPath()];
    }

    // Standard segment trail
    let acc = '';
    for (const part of parts) {
      acc += `/${part}`;
      trail.push({ label: formatSegment(part), link: acc });
    }

    return [...trail, ...this.subPath()];
  }
}
