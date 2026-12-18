import { Injectable } from '@angular/core';
import * as Tone from 'tone';
import { AchievementsService } from './achievements.service';

export type Genre = 'Lo-Fi' | 'Jazz' | 'Orchestra' | 'Rock' | 'Electronic' | 'Dance';

export interface Song {
  id: number;
  genre: Genre;
  title: string;
  bpm: number;
  swing: number;
  chords: string[][];
  bass: string[];
  melody: string[];
  melodySteps?: (string | null)[];
  bassSteps?: (string | null)[];
  chordPattern?: number[];
  kickPattern: number[];
  snarePattern: number[];
  hatPattern: number[];
}

@Injectable({ providedIn: 'root' })
export class MusicService {
  readonly genres: Genre[] = ['Lo-Fi', 'Jazz', 'Orchestra', 'Rock', 'Electronic', 'Dance'];

  constructor(private achievements: AchievementsService) {}

  readonly songs: Song[] = [
    // Lo-Fi (0..3)
    {
      id: 0,
      genre: 'Lo-Fi',
      title: 'Midnight Rain',
      bpm: 68,
      swing: 0.16,
      // D Dorian: Dm9 - G13 - Cmaj9 - A7alt
      chords: [['D4', 'F4', 'A4', 'E5'], ['G3', 'B3', 'F4', 'E5'], ['C4', 'E4', 'G4', 'D5'], ['A3', 'C#4', 'G4', 'F5']],
      bass: ['D2', 'G1', 'C2', 'A1'],
      melody: ['A4', 'C5', 'F4', 'E4', 'D4', 'G4', 'E4', 'C4'],
      chordPattern: [0, 5],
      bassSteps: [
        'D2', null, null, 'A2', null, 'D2', null, null,
        'G1', null, null, 'D2', null, 'G1', null, 'B1',
        'C2', null, null, 'G2', null, 'C2', null, null,
        'A1', null, null, 'E2', null, 'G1', null, null
      ],
      melodySteps: [
        'E5', null, 'C5', null, 'A4', 'C5', 'D5', null,
        null, 'F5', 'E5', null, 'D5', null, 'B4', null,
        'G4', 'B4', 'D5', null, 'E5', null, 'C5', null,
        null, 'G4', 'A4', 'C#5', null, 'E5', 'D5', null
      ],
      kickPattern: [0, 5],
      snarePattern: [4],
      hatPattern: [0, 2, 4, 6]
    },
    {
      id: 1,
      genre: 'Lo-Fi',
      title: 'Warm Coffee',
      bpm: 84,
      swing: 0.28,
      // F Major neo-soul: Fmaj9 - E7#9 - Am11 - D9
      chords: [['F3', 'A3', 'E4', 'G4'], ['E3', 'G#3', 'D4', 'G4'], ['A3', 'C4', 'E4', 'G4'], ['D3', 'F#3', 'C4', 'E4']],
      bass: ['F2', 'E2', 'A1', 'D2'],
      melody: ['C5', 'A4', 'G4', 'E4', 'G4', 'B4', 'A4', 'F4'],
      chordPattern: [0, 3, 6],
      bassSteps: [
        'F1', null, 'F2', null, null, 'C2', 'F1', null,
        'E1', null, 'E2', null, null, 'B1', 'E1', null,
        'A1', null, 'A2', null, 'E2', null, 'G1', null,
        'D2', null, 'A2', null, 'C2', null, 'D2', null
      ],
      melodySteps: [
        'A4', null, 'C5', 'E5', null, 'G5', 'E5', null,
        'D5', null, 'B4', 'G#4', null, 'E4', null, null,
        'C5', 'E5', null, 'G5', 'A5', null, 'E5', null,
        'F#5', null, 'E5', 'C5', null, 'A4', null, null
      ],
      kickPattern: [0, 2, 3, 6],
      snarePattern: [2, 6],
      hatPattern: [1, 3, 5, 7]
    },
    {
      id: 2,
      genre: 'Lo-Fi',
      title: 'Cloudy Window',
      bpm: 62,
      swing: 0.12,
      // Eb Major dreamy: Ebmaj9 - Cm9 - Abmaj7#11 - Bb13sus4
      chords: [['Eb4', 'G4', 'D5', 'F5'], ['C4', 'Eb4', 'Bb4', 'D5'], ['Ab3', 'C4', 'G4', 'D5'], ['Bb3', 'Eb4', 'Ab4', 'G5']],
      bass: ['Eb2', 'C2', 'Ab1', 'Bb1'],
      melody: ['Bb4', 'G5', 'Eb5', 'D5', 'C5', 'Bb4', 'Ab4', 'G4'],
      chordPattern: [0],
      bassSteps: [
        'Eb2', null, null, null, 'Bb1', null, null, null,
        'C2', null, null, null, 'G1', null, null, null,
        'Ab1', null, null, null, 'Eb2', null, null, null,
        'Bb1', null, null, null, 'F2', null, 'Bb1', null
      ],
      melodySteps: [
        'G5', null, null, 'F5', 'D5', null, 'Bb4', null,
        'Eb5', null, 'D5', null, 'C5', null, null, null,
        'G4', 'Bb4', 'D5', null, 'C5', null, 'Ab4', null,
        'F5', null, 'Eb5', 'D5', null, 'Bb4', null, null
      ],
      kickPattern: [0],
      snarePattern: [4],
      hatPattern: [2, 6]
    },
    {
      id: 3,
      genre: 'Lo-Fi',
      title: 'Late Night Study',
      bpm: 92,
      swing: 0.2,
      // A Minor study beat: Am9 - Dm9 - G13 - Em7
      chords: [['A3', 'C4', 'G4', 'B4'], ['D4', 'F4', 'A4', 'E5'], ['G3', 'B3', 'F4', 'E5'], ['E3', 'G3', 'B3', 'D4']],
      bass: ['A1', 'D2', 'G1', 'E1'],
      melody: ['E5', 'C5', 'A4', 'B4', 'C5', 'E5', 'D5', 'B4'],
      chordPattern: [0, 3, 6],
      bassSteps: [
        'A1', null, 'E2', null, 'A1', null, 'G1', null,
        'D2', null, 'A2', null, 'D2', null, 'C2', null,
        'G1', null, 'D2', null, 'G1', null, 'F1', null,
        'E1', null, 'B1', null, 'D2', null, 'E2', null
      ],
      melodySteps: [
        'B4', 'C5', 'E5', null, 'G5', null, 'E5', 'D5',
        'F5', null, 'E5', 'C5', null, 'A4', null, null,
        'D5', 'E5', 'G5', null, 'F5', null, 'D5', 'B4',
        'E5', null, 'D5', 'B4', 'G4', null, 'A4', null
      ],
      kickPattern: [0, 3, 4, 6],
      snarePattern: [2, 5, 7],
      hatPattern: [0, 1, 2, 3, 4, 5, 6, 7]
    },
    // Jazz (4..7)
    {
      id: 4,
      genre: 'Jazz',
      title: 'Blue Note Swing',
      bpm: 124,
      swing: 0.36,
      // C7 Bebop: C13 - F9 - Dm7 - G7alt
      chords: [['C4', 'E4', 'Bb4', 'A5'], ['F3', 'A3', 'Eb4', 'G4'], ['D4', 'F4', 'A4', 'C5'], ['G3', 'B3', 'F4', 'Eb5']],
      bass: ['C2', 'F2', 'D2', 'G1'],
      melody: ['E5', 'G5', 'Bb5', 'A5', 'G5', 'Eb5', 'D5', 'C5'],
      chordPattern: [0, 3, 5],
      bassSteps: [
        'C2', null, 'E2', null, 'G2', null, 'Bb2', null,
        'F2', null, 'A2', null, 'C3', null, 'Eb2', null,
        'D2', null, 'F2', null, 'A2', null, 'C2', null,
        'G1', null, 'B1', null, 'D2', null, 'F2', null
      ],
      melodySteps: [
        'G5', 'Bb5', null, 'A5', 'G5', 'E5', null, 'C5',
        'Eb5', null, 'G5', 'F5', null, 'Eb5', 'C5', null,
        'D5', 'F5', 'A5', null, 'C6', 'A5', 'F5', null,
        'F5', 'Eb5', 'D5', null, 'B4', 'G4', null, null
      ],
      kickPattern: [0, 4],
      snarePattern: [2, 6],
      hatPattern: [0, 2, 3, 4, 6, 7]
    },
    {
      id: 5,
      genre: 'Jazz',
      title: 'Velvet Sax',
      bpm: 72,
      swing: 0.24,
      // G Minor Ballad: Gm9 - C13 - Fmaj9 - D7#9
      chords: [['G3', 'Bb3', 'F4', 'A4'], ['C4', 'E4', 'Bb4', 'A5'], ['F3', 'A3', 'E4', 'G4'], ['D4', 'F#4', 'C5', 'F5']],
      bass: ['G1', 'C2', 'F1', 'D2'],
      melody: ['D5', 'F5', 'G5', 'Bb5', 'A5', 'G5', 'F5', 'D5'],
      chordPattern: [0, 4],
      bassSteps: [
        'G1', null, null, 'D2', 'G2', null, 'F2', null,
        'C2', null, null, 'G2', 'Bb2', null, 'E2', null,
        'F1', null, null, 'C2', 'F2', null, 'E2', null,
        'D2', null, null, 'A2', 'C2', null, 'F#1', null
      ],
      melodySteps: [
        'D5', null, 'F5', 'A5', null, 'G5', 'F5', null,
        'E5', null, 'G5', 'Bb5', null, 'A5', null, null,
        'C5', 'E5', 'G5', null, 'A5', null, 'F5', null,
        'F#5', null, 'E5', 'D5', null, 'C5', 'Bb4', null
      ],
      kickPattern: [0, 6],
      snarePattern: [3, 7],
      hatPattern: [1, 3, 5, 7]
    },
    {
      id: 6,
      genre: 'Jazz',
      title: 'Bossa Sunset',
      bpm: 132,
      swing: 0.04,
      // F Major Bossa: Fmaj9 - G13 - Gm7 - C9b9
      chords: [['F3', 'A3', 'E4', 'G4'], ['G3', 'B3', 'F4', 'E5'], ['G3', 'Bb3', 'D4', 'F4'], ['C4', 'E4', 'Bb4', 'Db5']],
      bass: ['F2', 'G2', 'G1', 'C2'],
      melody: ['C5', 'E5', 'G5', 'B5', 'A5', 'G5', 'E5', 'C5'],
      chordPattern: [0, 3, 6],
      bassSteps: [
        'F2', null, null, 'C2', 'F2', null, 'C2', null,
        'G2', null, null, 'D2', 'G2', null, 'D2', null,
        'G1', null, null, 'D2', 'G1', null, 'D2', null,
        'C2', null, null, 'G1', 'C2', null, 'E2', null
      ],
      melodySteps: [
        'A5', null, 'G5', 'E5', null, 'C5', 'E5', null,
        'F5', null, 'E5', 'D5', null, 'B4', null, null,
        'Bb4', 'D5', 'F5', null, 'G5', null, 'F5', 'D5',
        'E5', null, 'Db5', 'Bb4', null, 'G4', 'A4', null
      ],
      kickPattern: [0, 3, 4, 7],
      snarePattern: [2, 5, 7],
      hatPattern: [0, 2, 4, 6]
    },
    {
      id: 7,
      genre: 'Jazz',
      title: 'Smoky Lounge',
      bpm: 66,
      swing: 0.32,
      // Eb Noir Jazz: Ebmaj9 - Ab13 - Fm9 - Bb7b13
      chords: [['Eb4', 'G4', 'D5', 'F5'], ['Ab3', 'C4', 'Gb4', 'F5'], ['F3', 'Ab3', 'Eb4', 'G4'], ['Bb3', 'D4', 'Ab4', 'Gb5']],
      bass: ['Eb2', 'Ab1', 'F1', 'Bb1'],
      melody: ['G4', 'Bb4', 'C5', 'Eb5', 'D5', 'C5', 'Bb4', 'G4'],
      chordPattern: [0, 5],
      bassSteps: [
        'Eb2', null, null, 'Bb1', 'Eb2', null, 'G1', null,
        'Ab1', null, null, 'Eb2', 'Ab1', null, 'Gb1', null,
        'F1', null, null, 'C2', 'F1', null, 'Eb2', null,
        'Bb1', null, null, 'F2', 'Ab1', null, 'D2', null
      ],
      melodySteps: [
        'G4', 'Bb4', null, 'D5', 'F5', null, 'Eb5', null,
        'C5', null, 'Gb5', 'F5', null, 'Eb5', null, null,
        'Ab4', 'C5', 'Eb5', null, 'G5', null, 'Eb5', 'C5',
        'D5', null, 'Gb5', 'F5', null, 'D5', 'Bb4', null
      ],
      kickPattern: [0],
      snarePattern: [4],
      hatPattern: [2, 6]
    },
    // Orchestra (8..11)
    {
      id: 8,
      genre: 'Orchestra',
      title: 'Dawn Overdrive',
      bpm: 116,
      swing: 0,
      // C Minor Cinematic: Cm - Abmaj7 - Fm9 - Gsus4
      chords: [['C4', 'Eb4', 'G4'], ['Ab3', 'C4', 'Eb4', 'G4'], ['F3', 'Ab3', 'C4', 'G4'], ['G3', 'C4', 'D4', 'G4']],
      bass: ['C2', 'Ab1', 'F1', 'G1'],
      melody: ['G4', 'C5', 'Eb5', 'G5', 'F5', 'Eb5', 'D5', 'C5'],
      chordPattern: [0, 2, 4, 6],
      bassSteps: [
        'C2', 'C2', 'G2', 'C2', 'C2', 'G2', 'Eb2', 'G2',
        'Ab1', 'Ab1', 'Eb2', 'Ab1', 'Ab1', 'Eb2', 'C2', 'Eb2',
        'F1', 'F1', 'C2', 'F1', 'F1', 'C2', 'Ab1', 'C2',
        'G1', 'G1', 'D2', 'G1', 'G1', 'D2', 'F2', 'D2'
      ],
      melodySteps: [
        'C5', null, 'G5', null, 'Eb5', 'F5', 'G5', null,
        'Ab5', null, 'G5', 'Eb5', null, 'C5', null, null,
        'F5', null, 'G5', 'Ab5', null, 'C6', 'G5', null,
        'G5', null, 'F5', 'D5', null, 'C5', 'B4', null
      ],
      kickPattern: [0, 2, 4, 6],
      snarePattern: [4],
      hatPattern: []
    },
    {
      id: 9,
      genre: 'Orchestra',
      title: 'Moonlight Strings',
      bpm: 64,
      swing: 0,
      // A Minor Nocturne: Am9 - Fmaj7 - Dm9 - E7sus4
      chords: [['A3', 'C4', 'E4', 'B4'], ['F3', 'A3', 'C4', 'E4'], ['D4', 'F4', 'A4', 'E5'], ['E3', 'A3', 'B3', 'D4']],
      bass: ['A1', 'F1', 'D2', 'E1'],
      melody: ['E5', 'D5', 'C5', 'B4', 'A4', 'C5', 'E5', 'A5'],
      chordPattern: [0],
      bassSteps: [
        'A1', null, 'E2', null, 'C2', null, 'E2', null,
        'F1', null, 'C2', null, 'A1', null, 'C2', null,
        'D2', null, 'A2', null, 'F2', null, 'A2', null,
        'E1', null, 'B1', null, 'G#1', null, 'B1', null
      ],
      melodySteps: [
        'E5', 'A5', 'B5', null, 'C6', null, 'B5', 'A5',
        'A5', 'F5', 'C5', null, 'E5', null, null, null,
        'D5', 'F5', 'A5', null, 'E6', null, 'C6', 'A5',
        'B5', null, 'G#5', 'E5', null, 'B4', null, null
      ],
      kickPattern: [0],
      snarePattern: [],
      hatPattern: []
    },
    {
      id: 10,
      genre: 'Orchestra',
      title: 'Royal Fanfare',
      bpm: 134,
      swing: 0,
      // D Major Fanfare: D - A/C# - Bm7 - Gmaj7
      chords: [['D4', 'F#4', 'A4'], ['C#4', 'E4', 'A4'], ['B3', 'D4', 'F#4', 'A4'], ['G3', 'B3', 'D4', 'F#4']],
      bass: ['D2', 'C#2', 'B1', 'G1'],
      melody: ['D5', 'F#5', 'A5', 'D6', 'C#6', 'B5', 'A5', 'F#5'],
      chordPattern: [0, 2, 3, 6],
      bassSteps: [
        'D2', null, 'D2', 'D2', 'A2', null, 'D2', null,
        'C#2', null, 'C#2', 'C#2', 'A2', null, 'C#2', null,
        'B1', null, 'B1', 'B1', 'F#2', null, 'B1', null,
        'G1', null, 'G1', 'G1', 'D2', null, 'A1', null
      ],
      melodySteps: [
        'D5', 'D5', 'F#5', null, 'A5', null, 'D6', null,
        'C#6', null, 'A5', 'E5', null, 'A5', 'C#6', null,
        'B5', 'B5', 'D6', null, 'F#5', null, 'A5', null,
        'G5', null, 'B5', 'D6', null, 'A5', null, null
      ],
      kickPattern: [0, 2, 4, 6],
      snarePattern: [2, 6],
      hatPattern: []
    },
    {
      id: 11,
      genre: 'Orchestra',
      title: 'Winter Waltz',
      bpm: 96,
      swing: 0,
      // G Major Waltz: G - Em7 - Am9 - D9sus4
      chords: [['G3', 'B3', 'D4'], ['E3', 'G3', 'B3', 'D4'], ['A3', 'C4', 'E4', 'B4'], ['D4', 'G4', 'A4', 'C5']],
      bass: ['G1', 'E1', 'A1', 'D2'],
      melody: ['B4', 'D5', 'G5', 'F#5', 'E5', 'D5', 'C5', 'B4'],
      chordPattern: [0, 3, 6],
      bassSteps: [
        'G1', null, null, 'D2', null, null, 'B1', null,
        'E1', null, null, 'B1', null, null, 'G1', null,
        'A1', null, null, 'E2', null, null, 'C2', null,
        'D2', null, null, 'A2', null, null, 'F#2', null
      ],
      melodySteps: [
        'D5', null, 'G5', 'B5', null, null, 'A5', null,
        'G5', null, 'E5', 'B4', null, null, 'D5', null,
        'C5', null, 'E5', 'A5', null, 'B5', 'G5', null,
        'F#5', null, 'D5', 'A4', null, 'C5', 'B4', null
      ],
      kickPattern: [0],
      snarePattern: [],
      hatPattern: [2, 4]
    },
    // Rock (12..15)
    {
      id: 12,
      genre: 'Rock',
      title: 'Neon Riff',
      bpm: 134,
      swing: 0,
      // E Mixolydian: E5 - D5 - A5 - B5
      chords: [['E3', 'B3', 'E4'], ['D3', 'A3', 'D4'], ['A3', 'E4', 'A4'], ['B3', 'F#4', 'B4']],
      bass: ['E2', 'D2', 'A1', 'B1'],
      melody: ['E5', 'G#5', 'B5', 'D5', 'C#5', 'A4', 'B4', 'E5'],
      chordPattern: [0, 3, 6],
      bassSteps: [
        'E2', 'E2', null, 'E2', 'E2', null, 'E2', 'G2',
        'D2', 'D2', null, 'D2', 'D2', null, 'D2', 'F#2',
        'A1', 'A1', null, 'A1', 'A1', null, 'A1', 'C#2',
        'B1', 'B1', null, 'B1', 'B1', 'D2', 'E2', null
      ],
      melodySteps: [
        'E5', null, 'G#5', 'A5', null, 'B5', 'D6', null,
        'D6', 'C#6', 'A5', null, 'G#5', null, 'E5', null,
        'A5', null, 'C#6', 'E6', null, 'D6', 'C#6', 'B5',
        'B5', null, 'F#5', 'G#5', 'B5', null, 'E5', null
      ],
      kickPattern: [0, 3, 4],
      snarePattern: [2, 6],
      hatPattern: [0, 1, 2, 3, 4, 5, 6, 7]
    },
    {
      id: 13,
      genre: 'Rock',
      title: 'Garage Anthem',
      bpm: 142,
      swing: 0,
      // A Dorian surf-garage: Am7 - D7 - Fmaj7 - E7
      chords: [['A3', 'C4', 'E4', 'G4'], ['D3', 'F#3', 'A3', 'C4'], ['F3', 'A3', 'C4', 'E4'], ['E3', 'G#3', 'B3', 'D4']],
      bass: ['A1', 'D2', 'F1', 'E1'],
      melody: ['A4', 'C5', 'D5', 'F#5', 'E5', 'C5', 'G#4', 'E4'],
      chordPattern: [0, 2, 5],
      bassSteps: [
        'A1', null, 'A2', 'A1', null, 'G1', 'A1', null,
        'D2', null, 'D3', 'D2', null, 'C2', 'D2', null,
        'F1', null, 'F2', 'F1', null, 'E1', 'F1', null,
        'E1', 'G#1', 'B1', null, 'E2', null, 'D2', 'B1'
      ],
      melodySteps: [
        'A4', 'B4', 'C5', null, 'E5', null, 'C5', 'D5',
        'F#5', null, 'D5', 'C5', 'A4', null, null, null,
        'F5', 'E5', 'C5', null, 'A4', 'C5', 'E5', null,
        'G#5', null, 'E5', 'D5', 'B4', null, 'E5', null
      ],
      kickPattern: [0, 2, 4, 5],
      snarePattern: [2, 6],
      hatPattern: [0, 2, 4, 6]
    },
    {
      id: 14,
      genre: 'Rock',
      title: 'Highway Thunder',
      bpm: 118,
      swing: 0.04,
      // D Minor blues-rock: Dm - Bb - C - A7
      chords: [['D3', 'A3', 'D4'], ['Bb2', 'F3', 'Bb3'], ['C3', 'G3', 'C4'], ['A2', 'E3', 'G3', 'C#4']],
      bass: ['D2', 'Bb1', 'C2', 'A1'],
      melody: ['D5', 'F5', 'G5', 'Ab5', 'G5', 'F5', 'D5', 'C#5'],
      chordPattern: [0, 4],
      bassSteps: [
        'D2', null, null, 'D2', 'F2', null, 'G2', null,
        'Bb1', null, null, 'Bb1', 'D2', null, 'F2', null,
        'C2', null, null, 'C2', 'E2', null, 'G2', null,
        'A1', null, 'C#2', null, 'E2', null, 'G2', null
      ],
      melodySteps: [
        'D5', null, 'F5', null, 'G5', 'Ab5', 'G5', 'F5',
        'D5', null, null, 'Bb4', 'D5', 'F5', null, null,
        'E5', 'G5', null, 'C5', 'D5', 'E5', 'G5', null,
        'A5', null, 'G5', 'E5', 'C#5', null, 'A4', null
      ],
      kickPattern: [0, 3, 4, 7],
      snarePattern: [2, 6],
      hatPattern: [0, 1, 2, 3, 4, 5, 6, 7]
    },
    {
      id: 15,
      genre: 'Rock',
      title: 'Sunset Stadium',
      bpm: 110,
      swing: 0,
      // G Major arena: G - D/F# - Em7 - Cadd9
      chords: [['G3', 'B3', 'D4'], ['F#3', 'A3', 'D4'], ['E3', 'G3', 'B3', 'D4'], ['C3', 'G3', 'D4', 'E4']],
      bass: ['G1', 'F#1', 'E1', 'C2'],
      melody: ['D5', 'G5', 'A5', 'B5', 'A5', 'G5', 'E5', 'D5'],
      chordPattern: [0, 3, 4, 6],
      bassSteps: [
        'G1', 'G1', 'G1', null, 'G1', 'G1', 'B1', 'D2',
        'F#1', 'F#1', 'F#1', null, 'F#1', 'F#1', 'A1', 'D2',
        'E1', 'E1', 'E1', null, 'E1', 'E1', 'G1', 'B1',
        'C2', 'C2', 'C2', null, 'C2', 'D2', 'E2', null
      ],
      melodySteps: [
        'B5', null, null, 'A5', 'G5', null, 'D5', null,
        'A5', null, null, 'G5', 'F#5', null, 'D5', null,
        'G5', null, 'A5', 'B5', null, 'D6', 'B5', null,
        'E5', 'G5', 'D6', null, 'C6', 'B5', 'G5', null
      ],
      kickPattern: [0, 4, 5],
      snarePattern: [2, 6],
      hatPattern: [0, 2, 4, 6]
    },
    // Electronic (16..19)
    {
      id: 16,
      genre: 'Electronic',
      title: 'Cyber Pulse',
      bpm: 122,
      swing: 0,
      // F Phrygian dark electro: Fm - GbMaj7 - Eb - Fm
      chords: [['F3', 'Ab3', 'C4'], ['Gb3', 'Bb3', 'Db4', 'F4'], ['Eb3', 'G3', 'Bb3'], ['F3', 'C4', 'Eb4']],
      bass: ['F1', 'Gb1', 'Eb1', 'F1'],
      melody: ['F5', 'Gb5', 'Ab5', 'C6', 'Bb5', 'Gb5', 'F5', 'Eb5'],
      chordPattern: [0, 6],
      bassSteps: [
        'F1', null, 'F2', 'F1', 'F1', null, 'F2', null,
        'Gb1', null, 'Gb2', 'Gb1', 'Gb1', null, 'Gb2', null,
        'Eb1', null, 'Eb2', 'Eb1', 'Eb1', null, 'Eb2', null,
        'F1', 'F2', null, 'C2', 'Eb2', null, 'F2', null
      ],
      melodySteps: [
        'C5', null, 'F5', 'Gb5', null, 'F5', 'C5', null,
        'Db5', 'Gb5', null, 'Bb5', 'Ab5', 'Gb5', 'F5', null,
        'Eb5', null, 'G5', 'Bb5', null, 'G5', 'Eb5', null,
        'F5', 'Ab5', 'C6', null, 'Gb5', null, 'F5', null
      ],
      kickPattern: [0, 3, 4, 6],
      snarePattern: [2, 6],
      hatPattern: [1, 3, 5, 7]
    },
    {
      id: 17,
      genre: 'Electronic',
      title: 'Analog Horizon',
      bpm: 104,
      swing: 0,
      // D Lydian synthwave: Dmaj7 - E/D - Bm7 - A6
      chords: [['D3', 'F#3', 'A3', 'C#4'], ['D3', 'G#3', 'B3', 'E4'], ['B2', 'D3', 'F#3', 'A3'], ['A2', 'C#3', 'E3', 'F#3']],
      bass: ['D2', 'D2', 'B1', 'A1'],
      melody: ['F#5', 'G#5', 'A5', 'C#6', 'B5', 'A5', 'F#5', 'E5'],
      chordPattern: [0],
      bassSteps: [
        'D2', null, 'D2', null, 'A2', null, 'D2', null,
        'D2', null, 'D2', null, 'B2', null, 'E2', null,
        'B1', null, 'B1', null, 'F#2', null, 'B1', null,
        'A1', null, 'A1', null, 'E2', null, 'C#2', null
      ],
      melodySteps: [
        'A5', null, null, 'F#5', 'G#5', null, 'A5', null,
        'E5', null, 'G#5', 'B5', null, null, 'E6', null,
        'D6', null, 'C#6', 'B5', 'A5', null, 'F#5', null,
        'E5', null, 'F#5', null, 'C#5', null, null, null
      ],
      kickPattern: [0, 4],
      snarePattern: [2, 6],
      hatPattern: [0, 1, 2, 3, 4, 5, 6, 7]
    },
    {
      id: 18,
      genre: 'Electronic',
      title: 'Modular Drift',
      bpm: 128,
      swing: 0.06,
      // B Minor modular IDM: Bm9 - Gmaj7#11 - Em9 - F#m7
      chords: [['B3', 'D4', 'F#4', 'C#5'], ['G3', 'B3', 'D4', 'C#5'], ['E3', 'G3', 'B3', 'F#4'], ['F#3', 'A3', 'C#4', 'E4']],
      bass: ['B1', 'G1', 'E1', 'F#1'],
      melody: ['F#5', 'C#5', 'D5', 'B4', 'G5', 'F#5', 'E5', 'C#5'],
      chordPattern: [0, 5],
      bassSteps: [
        'B1', null, null, 'F#2', null, 'B1', null, 'D2',
        'G1', null, null, 'D2', null, 'G1', null, 'B1',
        'E1', null, null, 'B1', null, 'E2', null, 'G1',
        'F#1', null, 'C#2', null, 'E2', null, 'F#2', null
      ],
      melodySteps: [
        'B5', 'F#5', null, 'C#5', 'D5', null, 'F#5', 'B4',
        'G5', null, 'D5', 'C#5', null, 'B4', 'G4', null,
        'E5', 'G5', null, 'B5', 'F#5', null, 'E5', null,
        'C#5', null, 'A5', 'F#5', null, 'E5', 'C#5', null
      ],
      kickPattern: [0, 2, 5],
      snarePattern: [4],
      hatPattern: [0, 1, 3, 4, 5, 7]
    },
    {
      id: 19,
      genre: 'Electronic',
      title: 'Digital Mirage',
      bpm: 136,
      swing: 0,
      // C# Minor future-electro: C#m7 - Aadd9 - B6 - G#m7
      chords: [['C#3', 'E3', 'G#3', 'B3'], ['A2', 'C#3', 'E3', 'B3'], ['B2', 'D#3', 'F#3', 'G#3'], ['G#2', 'B2', 'D#3', 'F#3']],
      bass: ['C#2', 'A1', 'B1', 'G#1'],
      melody: ['G#5', 'B5', 'C#6', 'E6', 'D#6', 'B5', 'G#5', 'F#5'],
      chordPattern: [0, 3, 6],
      bassSteps: [
        'C#2', null, 'C#3', null, 'G#2', null, 'B2', null,
        'A1', null, 'A2', null, 'E2', null, 'B2', null,
        'B1', null, 'B2', null, 'F#2', null, 'G#2', null,
        'G#1', null, 'G#2', null, 'D#2', null, 'F#2', null
      ],
      melodySteps: [
        'E5', 'G#5', 'B5', null, 'C#6', null, 'B5', 'G#5',
        'A5', null, 'E5', 'B5', null, 'A5', 'E5', null,
        'D#5', 'F#5', 'B5', null, 'G#5', null, 'F#5', 'D#5',
        'B4', null, 'D#5', 'F#5', null, 'G#5', null, null
      ],
      kickPattern: [0, 3, 6],
      snarePattern: [2, 6],
      hatPattern: [0, 1, 2, 3, 4, 5, 6, 7]
    },
    // Dance (20..23)
    {
      id: 20,
      genre: 'Dance',
      title: 'Club Mirage',
      bpm: 124,
      swing: 0,
      // C Minor classic house: Cm9 - Fm7 - Abmaj7 - G7sus4
      chords: [['C4', 'Eb4', 'G4', 'D5'], ['F3', 'Ab3', 'C4', 'Eb4'], ['Ab3', 'C4', 'Eb4', 'G4'], ['G3', 'C4', 'D4', 'F4']],
      bass: ['C2', 'F1', 'Ab1', 'G1'],
      melody: ['G5', 'Eb5', 'D5', 'C5', 'F5', 'Eb5', 'D5', 'G4'],
      chordPattern: [0, 3, 6],
      bassSteps: [
        'C2', null, 'C3', null, 'C2', 'G2', 'Bb2', null,
        'F1', null, 'F2', null, 'F1', 'C2', 'Eb2', null,
        'Ab1', null, 'Ab2', null, 'Ab1', 'Eb2', 'G2', null,
        'G1', null, 'G2', null, 'D2', 'F2', 'G2', null
      ],
      melodySteps: [
        'G5', null, 'Eb5', 'D5', 'C5', null, null, 'D5',
        'Eb5', null, 'F5', null, 'C5', null, null, null,
        'Ab5', null, 'G5', 'Eb5', 'C5', null, 'Eb5', 'G5',
        'F5', null, 'D5', null, 'C5', null, 'G4', null
      ],
      kickPattern: [0, 2, 4, 6],
      snarePattern: [2, 6],
      hatPattern: [1, 3, 5, 7]
    },
    {
      id: 21,
      genre: 'Dance',
      title: 'Disco Fever',
      bpm: 118,
      swing: 0.08,
      // F Major nu-disco: Fmaj7 - Dm7 - Gm9 - C9sus4
      chords: [['F3', 'A3', 'C4', 'E4'], ['D3', 'F3', 'A3', 'C4'], ['G3', 'Bb3', 'D4', 'A4'], ['C4', 'F4', 'G4', 'Bb4']],
      bass: ['F2', 'D2', 'G1', 'C2'],
      melody: ['C5', 'E5', 'F5', 'A5', 'G5', 'F5', 'D5', 'C5'],
      chordPattern: [1, 3, 5, 7],
      bassSteps: [
        'F1', 'F2', null, 'F1', 'F2', null, 'E2', 'F2',
        'D2', 'D3', null, 'D2', 'D3', null, 'C2', 'D2',
        'G1', 'G2', null, 'G1', 'G2', null, 'A1', 'Bb1',
        'C2', 'C3', null, 'C2', 'Bb1', 'A1', 'G1', null
      ],
      melodySteps: [
        'A5', null, 'F5', null, 'C5', 'D5', 'E5', null,
        'F5', 'A5', null, 'G5', 'F5', null, 'D5', null,
        'D5', 'F5', 'A5', null, 'G5', null, 'D5', null,
        'F5', null, 'E5', 'D5', 'C5', null, null, null
      ],
      kickPattern: [0, 2, 4, 6],
      snarePattern: [2, 6],
      hatPattern: [1, 3, 5, 7]
    },
    {
      id: 22,
      genre: 'Dance',
      title: 'Starlight Floor',
      bpm: 134,
      swing: 0,
      // A Minor uplifting trance: Am - F - C - G
      chords: [['A3', 'C4', 'E4'], ['F3', 'A3', 'C4'], ['C4', 'E4', 'G4'], ['G3', 'B3', 'D4']],
      bass: ['A1', 'F1', 'C2', 'G1'],
      melody: ['E5', 'A5', 'B5', 'C6', 'B5', 'G5', 'E5', 'D5'],
      chordPattern: [0, 2, 4, 6],
      bassSteps: [
        'A1', 'A2', 'A2', 'A1', 'A2', 'A2', 'A1', 'A2',
        'F1', 'F2', 'F2', 'F1', 'F2', 'F2', 'F1', 'F2',
        'C2', 'C3', 'C3', 'C2', 'C3', 'C3', 'C2', 'C3',
        'G1', 'G2', 'G2', 'G1', 'G2', 'G2', 'G1', 'G2'
      ],
      melodySteps: [
        'E5', null, 'A5', null, 'B5', 'C6', null, 'B5',
        'A5', null, 'F5', null, 'C6', null, 'A5', null,
        'G5', null, 'E5', null, 'C5', 'D5', 'E5', 'G5',
        'D6', null, 'B5', null, 'G5', null, 'D5', null
      ],
      kickPattern: [0, 2, 4, 6],
      snarePattern: [2, 6],
      hatPattern: [1, 3, 5, 7]
    },
    {
      id: 23,
      genre: 'Dance',
      title: 'Midnight Bassline',
      bpm: 130,
      swing: 0.14,
      // G Minor UK Garage: Gm7 - Cm7 - Ebmaj7 - D7#9
      chords: [['G3', 'Bb3', 'D4', 'F4'], ['C4', 'Eb4', 'G4', 'Bb4'], ['Eb3', 'G3', 'Bb3', 'D4'], ['D3', 'F#3', 'C4', 'F4']],
      bass: ['G1', 'C2', 'Eb1', 'D1'],
      melody: ['D5', 'G5', 'Bb5', 'A5', 'G5', 'Eb5', 'D5', 'F#4'],
      chordPattern: [0, 3],
      bassSteps: [
        'G1', null, 'G2', 'Bb1', null, 'D2', 'F2', null,
        'C2', null, 'C3', 'Eb2', null, 'G2', 'Bb2', null,
        'Eb1', null, 'Eb2', 'G1', null, 'Bb1', 'D2', null,
        'D1', null, 'D2', 'F#1', null, 'A1', 'C2', null
      ],
      melodySteps: [
        'Bb5', null, 'G5', 'D5', null, 'F5', 'G5', null,
        'Eb5', 'G5', null, 'C6', 'Bb5', null, 'G5', null,
        'G5', null, 'Eb5', 'Bb4', null, 'D5', 'Eb5', null,
        'F5', null, 'D5', 'C5', null, 'A4', 'F#4', null
      ],
      kickPattern: [0, 3, 6],
      snarePattern: [2, 6],
      hatPattern: [1, 3, 5, 7]
    }
  ];

  currentIndex = -1;
  isPlaying = false;
  isOverlayOpen = false;

  private loop?: Tone.Sequence;
  private activeNodes: Tone.ToneAudioNode[] = [];

  get currentSong(): Song | null {
    return this.currentIndex >= 0 ? this.songs[this.currentIndex] : null;
  }

  songsByGenre(genre: Genre): Song[] {
    return this.songs.filter((s) => s.genre === genre);
  }

  private disposeNodes(): void {
    this.loop?.dispose();
    this.loop = undefined;
    for (const node of this.activeNodes) {
      node.dispose();
    }
    this.activeNodes = [];
  }

  private createTrackRig(index: number) {
    const filter = new Tone.Filter(index >= 8 ? 2200 : 1200, 'lowpass').toDestination();
    const delay = new Tone.PingPongDelay('8n', 0.25).connect(filter);
    delay.wet.value = 0.22;

    const kick = new Tone.MembraneSynth({
      pitchDecay: index >= 8 ? 0.08 : 0.05,
      octaves: 4,
      envelope: { attack: 0.004, decay: index >= 8 ? 0.4 : 0.22, sustain: 0 }
    }).toDestination();
    kick.volume.value = -7;

    const snare = new Tone.NoiseSynth({
      noise: { type: index % 2 === 1 ? 'white' : 'pink' },
      envelope: { attack: 0.002, decay: 0.14, sustain: 0 }
    }).connect(filter);
    snare.volume.value = -15;

    const hat = new Tone.MetalSynth({
      envelope: { attack: 0.001, decay: 0.05, release: 0.01 },
      harmonicity: 5.1,
      modulationIndex: 20,
      resonance: 3200,
      octaves: 1
    }).connect(filter);
    hat.volume.value = -24;

    this.activeNodes.push(filter, delay, kick, snare, hat);

    // Lo-Fi (index 0..3): 4 distinct warm, dusty, chill rigs
    if (index === 0) {
      // Midnight Rain: AutoFilter + Chorus Rhodes EP + Sine Sub + Kalimba Pluck
      const autoFilter = new Tone.AutoFilter('2n', 280, 2.5).toDestination().start();
      const chorus = new Tone.Chorus(1.6, 2.5, 0.45).connect(autoFilter).start();

      const chords = new Tone.PolySynth(Tone.FMSynth, {
        harmonicity: 1,
        modulationIndex: 1.8,
        envelope: { attack: 0.03, decay: 0.5, sustain: 0.4, release: 0.8 }
      }).connect(chorus);
      chords.volume.value = -11;

      const bass = new Tone.MonoSynth({
        oscillator: { type: 'sine' },
        envelope: { attack: 0.02, decay: 0.4, sustain: 0.45, release: 0.4 }
      }).toDestination();
      bass.volume.value = -8;

      const lead = new Tone.PluckSynth({ dampening: 2400, resonance: 0.94 }).connect(delay);
      lead.volume.value = -9;

      this.activeNodes.push(autoFilter, chorus, chords, bass, lead);
      return { chords, bass, lead, kick, snare, hat };
    }

    if (index === 1) {
      // Warm Coffee: BitCrushed Tape AMSynth Chords + Warm FM Bass + DuoSynth Neo-Soul Lead
      const crusher = new Tone.BitCrusher(7).connect(filter);
      const chorus = new Tone.Chorus(2.2, 2.5, 0.5).connect(crusher).start();
      const vibrato = new Tone.Vibrato(4, 0.14).connect(delay);

      const chords = new Tone.PolySynth(Tone.AMSynth, {
        harmonicity: 1.5,
        envelope: { attack: 0.02, decay: 0.4, sustain: 0.35, release: 0.6 }
      }).connect(chorus);
      chords.volume.value = -12;

      const bass = new Tone.FMSynth({
        harmonicity: 1.5,
        modulationIndex: 2.2,
        envelope: { attack: 0.01, decay: 0.35, sustain: 0.35, release: 0.3 }
      }).toDestination();
      bass.volume.value = -9;

      const lead = new Tone.DuoSynth({
        vibratoAmount: 0.18,
        harmonicity: 1,
        voice0: { oscillator: { type: 'triangle' } },
        voice1: { oscillator: { type: 'sine' } }
      }).connect(vibrato);
      lead.volume.value = -15;

      this.activeNodes.push(crusher, chorus, vibrato, chords, bass, lead);
      return { chords, bass, lead, kick, snare, hat };
    }

    if (index === 2) {
      // Cloudy Window: Phaser Ambient Sine Pad + Triangle Sub + Glassy FM Bell Lead
      const phaser = new Tone.Phaser({ frequency: 0.35, octaves: 2.5, baseFrequency: 320 }).connect(filter);

      const chords = new Tone.PolySynth(Tone.Synth, {
        oscillator: { type: 'sine' },
        envelope: { attack: 0.25, decay: 0.5, sustain: 0.65, release: 1.4 }
      }).connect(phaser);
      chords.volume.value = -9;

      const bass = new Tone.Synth({
        oscillator: { type: 'triangle' },
        envelope: { attack: 0.03, decay: 0.45, sustain: 0.5, release: 0.5 }
      }).toDestination();
      bass.volume.value = -9;

      const lead = new Tone.FMSynth({
        harmonicity: 4,
        modulationIndex: 5.5,
        envelope: { attack: 0.01, decay: 0.35, sustain: 0.2, release: 0.6 }
      }).connect(delay);
      lead.volume.value = -14;

      this.activeNodes.push(phaser, chords, bass, lead);
      return { chords, bass, lead, kick, snare, hat };
    }

    if (index === 3) {
      // Late Night Study: Tremolo Dusty Keys + Filtered Saw Bass + Soft Chip-LoFi Square Lead
      const tremolo = new Tone.Tremolo(4.5, 0.4).connect(filter).start();
      const crusher = new Tone.BitCrusher(6).connect(delay);

      const chords = new Tone.PolySynth(Tone.Synth, {
        oscillator: { type: 'triangle' },
        envelope: { attack: 0.015, decay: 0.3, sustain: 0.35, release: 0.5 }
      }).connect(tremolo);
      chords.volume.value = -11;

      const bass = new Tone.MonoSynth({
        oscillator: { type: 'sawtooth' },
        envelope: { attack: 0.01, decay: 0.25, sustain: 0.35, release: 0.25 }
      }).connect(filter);
      bass.volume.value = -10;

      const lead = new Tone.Synth({
        oscillator: { type: 'square' },
        envelope: { attack: 0.01, decay: 0.2, sustain: 0.3, release: 0.3 }
      }).connect(crusher);
      lead.volume.value = -16;

      this.activeNodes.push(tremolo, crusher, chords, bass, lead);
      return { chords, bass, lead, kick, snare, hat };
    }

    // Jazz (index 4..7): 4 distinct jazz combo rigs
    if (index === 4) {
      // Blue Note Swing: Hollow-Body Guitar + Walking Upright Bass + Alto Sax (FM + Vibrato)
      const jazzFilter = new Tone.Filter(1900, 'lowpass').toDestination();
      const vibrato = new Tone.Vibrato(4.8, 0.14).connect(jazzFilter);

      const chords = new Tone.PolySynth(Tone.Synth, {
        oscillator: { type: 'triangle' },
        envelope: { attack: 0.012, decay: 0.35, sustain: 0.2, release: 0.45 }
      }).connect(jazzFilter);
      chords.volume.value = -10;

      const bass = new Tone.MonoSynth({
        oscillator: { type: 'triangle' },
        envelope: { attack: 0.008, decay: 0.3, sustain: 0.25, release: 0.25 }
      }).connect(jazzFilter);
      bass.volume.value = -7;

      const lead = new Tone.FMSynth({
        harmonicity: 1.5,
        modulationIndex: 3.2,
        envelope: { attack: 0.05, decay: 0.28, sustain: 0.5, release: 0.35 }
      }).connect(vibrato);
      lead.volume.value = -11;

      this.activeNodes.push(jazzFilter, vibrato, chords, bass, lead);
      return { chords, bass, lead, kick, snare, hat };
    }

    if (index === 5) {
      // Velvet Sax: Chorus Rhodes Ballad + Deep Sine Upright + Warm DuoSynth Tenor Sax
      const jazzFilter = new Tone.Filter(1650, 'lowpass').toDestination();
      const chorus = new Tone.Chorus(2, 2.5, 0.45).connect(jazzFilter).start();
      const vibrato = new Tone.Vibrato(4.2, 0.15).connect(delay);

      const chords = new Tone.PolySynth(Tone.FMSynth, {
        harmonicity: 1,
        modulationIndex: 2,
        envelope: { attack: 0.025, decay: 0.55, sustain: 0.4, release: 0.9 }
      }).connect(chorus);
      chords.volume.value = -11;

      const bass = new Tone.MonoSynth({
        oscillator: { type: 'sine' },
        envelope: { attack: 0.015, decay: 0.4, sustain: 0.35, release: 0.35 }
      }).toDestination();
      bass.volume.value = -8;

      const lead = new Tone.DuoSynth({
        vibratoAmount: 0.2,
        harmonicity: 1.5,
        voice0: { oscillator: { type: 'sawtooth' } },
        voice1: { oscillator: { type: 'triangle' } }
      }).connect(vibrato);
      lead.volume.value = -15;

      this.activeNodes.push(jazzFilter, chorus, vibrato, chords, bass, lead);
      return { chords, bass, lead, kick, snare, hat };
    }

    if (index === 6) {
      // Bossa Sunset: Acoustic Bossa Comp + Root-5th Upright + Nylon Guitar PluckSynth
      const bossaFilter = new Tone.Filter(2100, 'lowpass').toDestination();

      const chords = new Tone.PolySynth(Tone.Synth, {
        oscillator: { type: 'triangle' },
        envelope: { attack: 0.008, decay: 0.28, sustain: 0.15, release: 0.3 }
      }).connect(bossaFilter);
      chords.volume.value = -10;

      const bass = new Tone.MonoSynth({
        oscillator: { type: 'triangle' },
        envelope: { attack: 0.01, decay: 0.3, sustain: 0.25, release: 0.25 }
      }).connect(bossaFilter);
      bass.volume.value = -8;

      const lead = new Tone.PluckSynth({ dampening: 2800, resonance: 0.95 }).connect(delay);
      lead.volume.value = -8;

      this.activeNodes.push(bossaFilter, chords, bass, lead);
      return { chords, bass, lead, kick, snare, hat };
    }

    if (index === 7) {
      // Smoky Lounge: Phaser Lounge Piano + Upright Bass + Muted Trumpet/Clarinet FM Lead
      const loungeFilter = new Tone.Filter(1600, 'lowpass').toDestination();
      const phaser = new Tone.Phaser({ frequency: 0.4, octaves: 2, baseFrequency: 350 }).connect(loungeFilter);
      const vibrato = new Tone.Vibrato(5, 0.12).connect(delay);

      const chords = new Tone.PolySynth(Tone.AMSynth, {
        harmonicity: 2,
        envelope: { attack: 0.02, decay: 0.45, sustain: 0.3, release: 0.7 }
      }).connect(phaser);
      chords.volume.value = -11;

      const bass = new Tone.MonoSynth({
        oscillator: { type: 'triangle' },
        envelope: { attack: 0.012, decay: 0.38, sustain: 0.3, release: 0.35 }
      }).connect(loungeFilter);
      bass.volume.value = -8;

      const lead = new Tone.FMSynth({
        harmonicity: 2,
        modulationIndex: 4.2,
        envelope: { attack: 0.04, decay: 0.3, sustain: 0.45, release: 0.45 }
      }).connect(vibrato);
      lead.volume.value = -12;

      this.activeNodes.push(loungeFilter, phaser, vibrato, chords, bass, lead);
      return { chords, bass, lead, kick, snare, hat };
    }

    // Orchestra (index 8..11): 4 distinct orchestral ensemble rigs
    if (index === 8) {
      // Dawn Overdrive: Chorus Cinematic Strings + Low-Passed Contrabass + Heroic French Horn FM Lead
      const orchFilter = new Tone.Filter(1750, 'lowpass').toDestination();
      const chorus = new Tone.Chorus(2, 2.5, 0.45).connect(orchFilter).start();
      const vibrato = new Tone.Vibrato(4.5, 0.12).connect(orchFilter);

      const chords = new Tone.PolySynth(Tone.Synth, {
        oscillator: { type: 'sawtooth' },
        envelope: { attack: 0.08, decay: 0.3, sustain: 0.6, release: 0.7 }
      }).connect(chorus);
      chords.volume.value = -14;

      const bass = new Tone.MonoSynth({
        oscillator: { type: 'sawtooth' },
        envelope: { attack: 0.04, decay: 0.3, sustain: 0.5, release: 0.4 }
      }).connect(orchFilter);
      bass.volume.value = -9;

      const lead = new Tone.FMSynth({
        harmonicity: 1,
        modulationIndex: 2.5,
        envelope: { attack: 0.06, decay: 0.25, sustain: 0.6, release: 0.45 }
      }).connect(vibrato);
      lead.volume.value = -10;

      this.activeNodes.push(orchFilter, chorus, vibrato, chords, bass, lead);
      return { chords, bass, lead, kick, snare, hat };
    }

    if (index === 9) {
      // Moonlight Strings: AutoFilter + Chorus Nocturnal Fatsawtooth Strings + Cello + Concert Harp
      const autoFilter = new Tone.AutoFilter('1n', 300, 2.5).toDestination().start();
      const chorus = new Tone.Chorus(1.6, 2.8, 0.5).connect(autoFilter).start();

      const chords = new Tone.PolySynth(Tone.Synth, {
        oscillator: { type: 'fatsawtooth', count: 3, spread: 18 },
        envelope: { attack: 0.22, decay: 0.5, sustain: 0.75, release: 1.3 }
      }).connect(chorus);
      chords.volume.value = -15;

      const bass = new Tone.MonoSynth({
        oscillator: { type: 'triangle' },
        envelope: { attack: 0.1, decay: 0.45, sustain: 0.65, release: 0.8 }
      }).toDestination();
      bass.volume.value = -8;

      const lead = new Tone.PluckSynth({ dampening: 3400, resonance: 0.96 }).connect(delay);
      lead.volume.value = -8;

      this.activeNodes.push(autoFilter, chorus, chords, bass, lead);
      return { chords, bass, lead, kick, snare, hat };
    }

    if (index === 10) {
      // Royal Fanfare: Brass Ensemble Chords + Contrabass/Timpani + Bright Trumpet/Oboe Lead
      const brassFilter = new Tone.Filter(2400, 'lowpass').toDestination();
      const vibrato = new Tone.Vibrato(5, 0.12).connect(brassFilter);

      const chords = new Tone.PolySynth(Tone.FMSynth, {
        harmonicity: 1,
        modulationIndex: 3.5,
        envelope: { attack: 0.03, decay: 0.25, sustain: 0.5, release: 0.4 }
      }).connect(brassFilter);
      chords.volume.value = -12;

      const bass = new Tone.Synth({
        oscillator: { type: 'sawtooth' },
        envelope: { attack: 0.02, decay: 0.28, sustain: 0.45, release: 0.35 }
      }).connect(brassFilter);
      bass.volume.value = -9;

      const lead = new Tone.Synth({
        oscillator: { type: 'square' },
        envelope: { attack: 0.03, decay: 0.2, sustain: 0.55, release: 0.35 }
      }).connect(vibrato);
      lead.volume.value = -14;

      this.activeNodes.push(brassFilter, vibrato, chords, bass, lead);
      return { chords, bass, lead, kick, snare, hat };
    }

    if (index === 11) {
      // Winter Waltz: Chorus String/Woodwind Waltz Bed + Cello + Sparkling Celesta/Glockenspiel
      const waltzFilter = new Tone.Filter(1800, 'lowpass').toDestination();
      const chorus = new Tone.Chorus(2.2, 2.5, 0.45).connect(waltzFilter).start();

      const chords = new Tone.PolySynth(Tone.Synth, {
        oscillator: { type: 'triangle' },
        envelope: { attack: 0.06, decay: 0.35, sustain: 0.45, release: 0.65 }
      }).connect(chorus);
      chords.volume.value = -10;

      const bass = new Tone.MonoSynth({
        oscillator: { type: 'triangle' },
        envelope: { attack: 0.04, decay: 0.35, sustain: 0.4, release: 0.5 }
      }).connect(waltzFilter);
      bass.volume.value = -8;

      const lead = new Tone.FMSynth({
        harmonicity: 4,
        modulationIndex: 3,
        envelope: { attack: 0.005, decay: 0.35, sustain: 0.2, release: 0.55 }
      }).connect(delay);
      lead.volume.value = -11;

      this.activeNodes.push(waltzFilter, chorus, chords, bass, lead);
      return { chords, bass, lead, kick, snare, hat };
    }

    // Rock (index 12..15): 4 distinct guitar/amp/synth rigs
    if (index === 12) {
      // Neon Riff: Overdriven Power Chords + Screaming DuoSynth Guitar Lead
      const dist = new Tone.Distortion(0.45).toDestination();
      const rockFilter = new Tone.Filter(2600, 'lowpass').connect(dist);
      const vibrato = new Tone.Vibrato(5.5, 0.18).connect(dist);

      const chords = new Tone.PolySynth(Tone.Synth, {
        oscillator: { type: 'sawtooth' },
        envelope: { attack: 0.006, decay: 0.22, sustain: 0.3, release: 0.25 }
      }).connect(rockFilter);
      chords.volume.value = -13;

      const bass = new Tone.MonoSynth({
        oscillator: { type: 'sawtooth' },
        envelope: { attack: 0.008, decay: 0.18, sustain: 0.35, release: 0.2 }
      }).connect(rockFilter);
      bass.volume.value = -9;

      const lead = new Tone.DuoSynth({
        vibratoAmount: 0.25,
        harmonicity: 1.5,
        voice0: { oscillator: { type: 'sawtooth' } },
        voice1: { oscillator: { type: 'square' } }
      }).connect(vibrato);
      lead.volume.value = -15;

      this.activeNodes.push(dist, rockFilter, vibrato, chords, bass, lead);
      return { chords, bass, lead, kick, snare, hat };
    }

    if (index === 13) {
      // Garage Anthem: Chebyshev Fuzz Organ Chords + PluckSynth Surf-Garage Guitar
      const fuzz = new Tone.Chebyshev(15).toDestination();
      const garageFilter = new Tone.Filter(2400, 'lowpass').connect(fuzz);

      const chords = new Tone.PolySynth(Tone.AMSynth, {
        harmonicity: 2,
        envelope: { attack: 0.01, decay: 0.2, sustain: 0.3, release: 0.25 }
      }).connect(garageFilter);
      chords.volume.value = -12;

      const bass = new Tone.FMSynth({
        harmonicity: 1,
        modulationIndex: 3,
        envelope: { attack: 0.008, decay: 0.2, sustain: 0.4, release: 0.2 }
      }).connect(garageFilter);
      bass.volume.value = -9;

      const lead = new Tone.PluckSynth({
        dampening: 3600,
        resonance: 0.94
      }).connect(delay);
      lead.volume.value = -8;

      this.activeNodes.push(fuzz, garageFilter, chords, bass, lead);
      return { chords, bass, lead, kick, snare, hat };
    }

    if (index === 14) {
      // Highway Thunder: AutoWah Hard-Rock Chords + Harmonized FM Lead Guitar
      const autoWah = new Tone.AutoWah(140, 4, -18).toDestination();
      const dist = new Tone.Distortion(0.35).connect(autoWah);
      const chorus = new Tone.Chorus(3, 2.5, 0.45).connect(dist).start();

      const chords = new Tone.PolySynth(Tone.Synth, {
        oscillator: { type: 'square' },
        envelope: { attack: 0.01, decay: 0.3, sustain: 0.45, release: 0.35 }
      }).connect(autoWah);
      chords.volume.value = -14;

      const bass = new Tone.MonoSynth({
        oscillator: { type: 'triangle' },
        envelope: { attack: 0.01, decay: 0.28, sustain: 0.5, release: 0.25 }
      }).toDestination();
      bass.volume.value = -7;

      const lead = new Tone.FMSynth({
        harmonicity: 2.5,
        modulationIndex: 6,
        envelope: { attack: 0.015, decay: 0.22, sustain: 0.45, release: 0.35 }
      }).connect(chorus);
      lead.volume.value = -13;

      this.activeNodes.push(autoWah, dist, chorus, chords, bass, lead);
      return { chords, bass, lead, kick, snare, hat };
    }

    if (index === 15) {
      // Sunset Stadium: Chorus Arena Keys/Guitars + Soaring Fatsawtooth Lead
      const stadiumFilter = new Tone.Filter(3000, 'lowpass').toDestination();
      const chorus = new Tone.Chorus(2.2, 3.2, 0.55).connect(stadiumFilter).start();
      const vibrato = new Tone.Vibrato(4.5, 0.14).connect(delay);

      const chords = new Tone.PolySynth(Tone.FMSynth, {
        harmonicity: 1.5,
        modulationIndex: 2.5,
        envelope: { attack: 0.02, decay: 0.35, sustain: 0.5, release: 0.6 }
      }).connect(chorus);
      chords.volume.value = -11;

      const bass = new Tone.Synth({
        oscillator: { type: 'sawtooth' },
        envelope: { attack: 0.01, decay: 0.25, sustain: 0.45, release: 0.3 }
      }).connect(stadiumFilter);
      bass.volume.value = -9;

      const lead = new Tone.Synth({
        oscillator: { type: 'fatsawtooth', count: 3, spread: 24 },
        envelope: { attack: 0.03, decay: 0.25, sustain: 0.55, release: 0.5 }
      }).connect(vibrato);
      lead.volume.value = -13;

      this.activeNodes.push(stadiumFilter, chorus, vibrato, chords, bass, lead);
      return { chords, bass, lead, kick, snare, hat };
    }

    // Electronic (index 16..19): 4 distinct synth & FX rigs
    if (index === 16) {
      // Cyber Pulse: BitCrushed Stabs + Resonant Acid Bass + Metallic FM Cyber Lead
      const crusher = new Tone.BitCrusher(6).toDestination();
      const elFilter = new Tone.Filter(2400, 'lowpass').connect(crusher);

      const chords = new Tone.PolySynth(Tone.Synth, {
        oscillator: { type: 'square' },
        envelope: { attack: 0.01, decay: 0.25, sustain: 0.3, release: 0.4 }
      }).connect(elFilter);
      chords.volume.value = -15;

      const bass = new Tone.MonoSynth({
        oscillator: { type: 'sawtooth' },
        filter: { Q: 6, type: 'lowpass', rolloff: -24 },
        filterEnvelope: { attack: 0.01, decay: 0.16, sustain: 0.2, baseFrequency: 110, octaves: 3.5 },
        envelope: { attack: 0.005, decay: 0.22, sustain: 0.25, release: 0.18 }
      }).toDestination();
      bass.volume.value = -8;

      const lead = new Tone.FMSynth({
        harmonicity: 3.5,
        modulationIndex: 7,
        envelope: { attack: 0.008, decay: 0.2, sustain: 0.25, release: 0.35 }
      }).connect(delay);
      lead.volume.value = -12;

      this.activeNodes.push(crusher, elFilter, chords, bass, lead);
      return { chords, bass, lead, kick, snare, hat };
    }

    if (index === 17) {
      // Analog Horizon: AutoFilter Synthwave Pad + Warm Moog Bass + Brassy DuoSynth Lead
      const autoFilter = new Tone.AutoFilter('1n', 350, 3).toDestination().start();
      const chorus = new Tone.Chorus(2.5, 3, 0.5).connect(autoFilter).start();
      const vibrato = new Tone.Vibrato(4, 0.12).connect(delay);

      const chords = new Tone.PolySynth(Tone.Synth, {
        oscillator: { type: 'fatsawtooth', count: 3, spread: 20 },
        envelope: { attack: 0.12, decay: 0.5, sustain: 0.65, release: 1.0 }
      }).connect(chorus);
      chords.volume.value = -13;

      const bass = new Tone.MonoSynth({
        oscillator: { type: 'triangle' },
        envelope: { attack: 0.01, decay: 0.3, sustain: 0.45, release: 0.3 }
      }).toDestination();
      bass.volume.value = -7;

      const lead = new Tone.DuoSynth({
        vibratoAmount: 0.18,
        harmonicity: 2,
        voice0: { oscillator: { type: 'sawtooth' } },
        voice1: { oscillator: { type: 'triangle' } }
      }).connect(vibrato);
      lead.volume.value = -15;

      this.activeNodes.push(autoFilter, chorus, vibrato, chords, bass, lead);
      return { chords, bass, lead, kick, snare, hat };
    }

    if (index === 18) {
      // Modular Drift: Phaser AMSynth Chords + Rubbery FM Bass + PluckSynth Modular Lead
      const phaser = new Tone.Phaser({ frequency: 0.6, octaves: 3, baseFrequency: 400 }).toDestination();

      const chords = new Tone.PolySynth(Tone.AMSynth, {
        harmonicity: 2.5,
        envelope: { attack: 0.05, decay: 0.35, sustain: 0.45, release: 0.7 }
      }).connect(phaser);
      chords.volume.value = -12;

      const bass = new Tone.FMSynth({
        harmonicity: 1.5,
        modulationIndex: 4.5,
        envelope: { attack: 0.005, decay: 0.2, sustain: 0.3, release: 0.2 }
      }).toDestination();
      bass.volume.value = -8;

      const lead = new Tone.PluckSynth({
        dampening: 4200,
        resonance: 0.97
      }).connect(delay);
      lead.volume.value = -7;

      this.activeNodes.push(phaser, chords, bass, lead);
      return { chords, bass, lead, kick, snare, hat };
    }

    if (index === 19) {
      // Digital Mirage: Tremolo Supersaw Chords + Square Sub Bass + Crystal Chiptune Lead
      const tremolo = new Tone.Tremolo(8, 0.55).toDestination().start();
      const crusher = new Tone.BitCrusher(7).connect(delay);

      const chords = new Tone.PolySynth(Tone.Synth, {
        oscillator: { type: 'sawtooth' },
        envelope: { attack: 0.02, decay: 0.3, sustain: 0.5, release: 0.5 }
      }).connect(tremolo);
      chords.volume.value = -12;

      const bass = new Tone.MonoSynth({
        oscillator: { type: 'square' },
        envelope: { attack: 0.005, decay: 0.2, sustain: 0.35, release: 0.2 }
      }).toDestination();
      bass.volume.value = -9;

      const lead = new Tone.Synth({
        oscillator: { type: 'triangle' },
        envelope: { attack: 0.005, decay: 0.16, sustain: 0.25, release: 0.25 }
      }).connect(crusher);
      lead.volume.value = -11;

      this.activeNodes.push(tremolo, crusher, chords, bass, lead);
      return { chords, bass, lead, kick, snare, hat };
    }

    // Dance (index 20..23): 4 distinct club/disco/trance/UKG rigs
    if (index === 20) {
      // Club Mirage: M1-style FM House Organ/Piano + Punchy Saw Bass + Airy Sine Lead
      const danceFilter = new Tone.Filter(3200, 'lowpass').toDestination();
      const chorus = new Tone.Chorus(3.5, 2.5, 0.45).connect(danceFilter).start();
      const vibrato = new Tone.Vibrato(5, 0.12).connect(delay);

      const chords = new Tone.PolySynth(Tone.FMSynth, {
        harmonicity: 2,
        modulationIndex: 3.2,
        envelope: { attack: 0.005, decay: 0.22, sustain: 0.15, release: 0.25 }
      }).connect(chorus);
      chords.volume.value = -10;

      const bass = new Tone.MonoSynth({
        oscillator: { type: 'sawtooth' },
        envelope: { attack: 0.005, decay: 0.16, sustain: 0.25, release: 0.15 }
      }).connect(danceFilter);
      bass.volume.value = -8;

      const lead = new Tone.Synth({
        oscillator: { type: 'sine' },
        envelope: { attack: 0.02, decay: 0.2, sustain: 0.4, release: 0.3 }
      }).connect(vibrato);
      lead.volume.value = -9;

      this.activeNodes.push(danceFilter, chorus, vibrato, chords, bass, lead);
      return { chords, bass, lead, kick, snare, hat };
    }

    if (index === 21) {
      // Disco Fever: AutoWah Clav/Guitar Chops + Octave Square Bass + Bright AMSynth Strings
      const autoWah = new Tone.AutoWah(180, 3.5, -16).toDestination();
      const chorus = new Tone.Chorus(4, 2.8, 0.5).connect(delay).start();

      const chords = new Tone.PolySynth(Tone.Synth, {
        oscillator: { type: 'triangle' },
        envelope: { attack: 0.004, decay: 0.14, sustain: 0.1, release: 0.15 }
      }).connect(autoWah);
      chords.volume.value = -9;

      const bass = new Tone.MonoSynth({
        oscillator: { type: 'square' },
        envelope: { attack: 0.004, decay: 0.18, sustain: 0.25, release: 0.15 }
      }).toDestination();
      bass.volume.value = -9;

      const lead = new Tone.AMSynth({
        harmonicity: 2,
        envelope: { attack: 0.03, decay: 0.25, sustain: 0.45, release: 0.35 }
      }).connect(chorus);
      lead.volume.value = -10;

      this.activeNodes.push(autoWah, chorus, chords, bass, lead);
      return { chords, bass, lead, kick, snare, hat };
    }

    if (index === 22) {
      // Starlight Floor: Euphoric Trance Fatsawtooth Chords + Rolling Saw Bass + DuoSynth Supersaw Lead
      const tranceFilter = new Tone.Filter(3600, 'lowpass').toDestination();
      const chorus = new Tone.Chorus(4.5, 3, 0.55).connect(tranceFilter).start();

      const chords = new Tone.PolySynth(Tone.Synth, {
        oscillator: { type: 'fatsawtooth', count: 3, spread: 25 },
        envelope: { attack: 0.01, decay: 0.22, sustain: 0.25, release: 0.3 }
      }).connect(chorus);
      chords.volume.value = -12;

      const bass = new Tone.MonoSynth({
        oscillator: { type: 'sawtooth' },
        envelope: { attack: 0.004, decay: 0.14, sustain: 0.2, release: 0.12 }
      }).connect(tranceFilter);
      bass.volume.value = -8;

      const lead = new Tone.DuoSynth({
        vibratoAmount: 0.15,
        harmonicity: 1,
        voice0: { oscillator: { type: 'sawtooth' } },
        voice1: { oscillator: { type: 'fatsawtooth' } }
      }).connect(delay);
      lead.volume.value = -14;

      this.activeNodes.push(tranceFilter, chorus, chords, bass, lead);
      return { chords, bass, lead, kick, snare, hat };
    }

    if (index === 23) {
      // Midnight Bassline: Phaser UKG Chords + Wobbly Sub-FM Bass + PluckSynth Marimba Lead
      const phaser = new Tone.Phaser({ frequency: 0.8, octaves: 2.5, baseFrequency: 350 }).toDestination();

      const chords = new Tone.PolySynth(Tone.AMSynth, {
        harmonicity: 1.5,
        envelope: { attack: 0.01, decay: 0.24, sustain: 0.2, release: 0.28 }
      }).connect(phaser);
      chords.volume.value = -11;

      const bass = new Tone.FMSynth({
        harmonicity: 0.5,
        modulationIndex: 8,
        envelope: { attack: 0.008, decay: 0.25, sustain: 0.35, release: 0.2 }
      }).toDestination();
      bass.volume.value = -7;

      const lead = new Tone.PluckSynth({
        dampening: 3800,
        resonance: 0.92
      }).connect(delay);
      lead.volume.value = -7;

      this.activeNodes.push(phaser, chords, bass, lead);
      return { chords, bass, lead, kick, snare, hat };
    }

    const variant = index % 4;
    if (variant === 0) {
      const chords = new Tone.PolySynth(Tone.FMSynth).connect(delay);
      chords.volume.value = -12;
      const bass = new Tone.MonoSynth({ oscillator: { type: 'sine' } }).toDestination();
      bass.volume.value = -9;
      const lead = new Tone.PluckSynth({ dampening: 2400 }).connect(delay);
      lead.volume.value = -10;
      this.activeNodes.push(chords, bass, lead);
      return { chords, bass, lead, kick, snare, hat };
    }
    if (variant === 1) {
      const chorus = new Tone.Chorus(2.5, 2.5, 0.5).connect(filter).start();
      const chords = new Tone.PolySynth(Tone.AMSynth).connect(chorus);
      chords.volume.value = -12;
      const bass = new Tone.FMSynth({ harmonicity: 1.5 }).toDestination();
      bass.volume.value = -9;
      const lead = new Tone.DuoSynth({ vibratoAmount: 0.2 }).connect(delay);
      lead.volume.value = -16;
      this.activeNodes.push(chorus, chords, bass, lead);
      return { chords, bass, lead, kick, snare, hat };
    }
    if (variant === 2) {
      const autoFilter = new Tone.AutoFilter('2n').connect(delay).start();
      const chords = new Tone.PolySynth(Tone.Synth, {
        oscillator: { type: 'sine' },
        envelope: { attack: 0.25, decay: 0.5, sustain: 0.6, release: 1.4 }
      }).connect(autoFilter);
      chords.volume.value = -10;
      const bass = new Tone.Synth({ oscillator: { type: 'triangle' } }).toDestination();
      bass.volume.value = -10;
      const lead = new Tone.FMSynth({ harmonicity: 4, modulationIndex: 6 }).connect(delay);
      lead.volume.value = -16;
      this.activeNodes.push(autoFilter, chords, bass, lead);
      return { chords, bass, lead, kick, snare, hat };
    }

    const crusher = new Tone.BitCrusher(index >= 8 ? 8 : 5).connect(filter);
    const chords = new Tone.PolySynth(Tone.Synth, {
      oscillator: { type: 'sawtooth' },
      envelope: { attack: 0.04, decay: 0.3, sustain: 0.45, release: 0.7 }
    }).connect(crusher);
    chords.volume.value = -15;
    const bass = new Tone.MonoSynth({ oscillator: { type: 'sawtooth' } }).connect(filter);
    bass.volume.value = -11;
    const lead = new Tone.Synth({ oscillator: { type: index >= 8 ? 'triangle' : 'square' } }).connect(delay);
    lead.volume.value = -17;
    this.activeNodes.push(crusher, chords, bass, lead);
    return { chords, bass, lead, kick, snare, hat };
  }

  play(index: number): void {
    if (Tone.getContext().state !== 'running') {
      void Tone.start();
    }
    Tone.getContext().lookAhead = 0.01;

    const transport = Tone.getTransport();
    transport.stop();
    this.disposeNodes();

    this.currentIndex = index;
    this.isOverlayOpen = true;
    this.isPlaying = true;

    const song = this.songs[index];
    this.achievements.trackSong(song.id);
    const rig = this.createTrackRig(index);
    transport.bpm.value = song.bpm;
    transport.swing = song.swing;

    let step = 0;
    this.loop = new Tone.Sequence(
      (time, beat) => {
        const bar = Math.floor(step / 8) % song.chords.length;
        const chordBeats = song.chordPattern ?? [0];
        if (chordBeats.includes(beat)) {
          rig.chords.triggerAttackRelease(song.chords[bar], chordBeats.length > 1 ? '8n' : '2n', time);
        }
        if (song.bassSteps) {
          const bassNote = song.bassSteps[step % song.bassSteps.length];
          if (bassNote) {
            rig.bass.triggerAttackRelease(bassNote, '8n', time);
          }
        } else if (beat === 0) {
          rig.bass.triggerAttackRelease(song.bass[bar], '2n', time);
        }
        if (song.melodySteps) {
          const note = song.melodySteps[step % song.melodySteps.length];
          if (note) {
            rig.lead.triggerAttackRelease(note, '8n', time);
          }
        } else if (beat % 2 === 0) {
          const note = song.melody[(step / 2) % song.melody.length];
          rig.lead.triggerAttackRelease(note, '8n', time);
        }
        if (song.kickPattern.includes(beat)) {
          rig.kick.triggerAttackRelease('C1', '8n', time);
        }
        if (song.snarePattern.includes(beat)) {
          rig.snare.triggerAttackRelease('16n', time);
        }
        if (song.hatPattern.includes(beat)) {
          rig.hat.triggerAttackRelease('32n', time);
        }
        step++;
      },
      [0, 1, 2, 3, 4, 5, 6, 7],
      '8n'
    ).start(0);

    transport.start('+0');
  }

  togglePlay(): void {
    if (this.currentIndex < 0) return;
    if (Tone.getContext().state !== 'running') {
      void Tone.start();
    }
    const transport = Tone.getTransport();
    if (this.isPlaying) {
      transport.pause('+0');
      this.isPlaying = false;
    } else {
      transport.start('+0');
      this.isPlaying = true;
    }
  }

  next(): void {
    const nextIndex = (this.currentIndex + 1) % this.songs.length;
    this.play(nextIndex);
  }

  close(): void {
    Tone.getTransport().stop('+0');
    this.disposeNodes();
    this.isPlaying = false;
    this.isOverlayOpen = false;
  }
}
