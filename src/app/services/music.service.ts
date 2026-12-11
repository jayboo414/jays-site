import { Injectable } from '@angular/core';
import * as Tone from 'tone';

export type Genre = 'Lo-Fi' | 'Jazz' | 'Orchestra';

export interface Song {
  id: number;
  genre: Genre;
  title: string;
  bpm: number;
  swing: number;
  chords: string[][];
  bass: string[];
  melody: string[];
  kickPattern: number[];
  snarePattern: number[];
  hatPattern: number[];
}

@Injectable({ providedIn: 'root' })
export class MusicService {
  readonly genres: Genre[] = ['Lo-Fi', 'Jazz', 'Orchestra'];

  readonly songs: Song[] = [
    // Lo-Fi (0..3)
    {
      id: 0,
      genre: 'Lo-Fi',
      title: 'Midnight Rain',
      bpm: 64,
      swing: 0.1,
      chords: [['D4', 'F4', 'A4', 'C5'], ['G3', 'B3', 'D4', 'F4'], ['C4', 'E4', 'G4', 'B4'], ['A3', 'C4', 'E4', 'G4']],
      bass: ['D2', 'G1', 'C2', 'A1'],
      melody: ['A4', 'C5', 'F4', 'E4', 'D4', 'G4', 'E4', 'C4'],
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
      chords: [['F3', 'A3', 'C4', 'E4'], ['E3', 'G3', 'B3', 'D4'], ['A3', 'C4', 'E4', 'G4'], ['D3', 'F3', 'A3', 'C4']],
      bass: ['F2', 'E2', 'A1', 'D2'],
      melody: ['C5', 'A4', 'G4', 'E4', 'G4', 'B4', 'A4', 'F4'],
      kickPattern: [0, 2, 3, 6],
      snarePattern: [2, 6],
      hatPattern: [1, 3, 5, 7]
    },
    {
      id: 2,
      genre: 'Lo-Fi',
      title: 'Cloudy Window',
      bpm: 58,
      swing: 0,
      chords: [['Eb4', 'G4', 'Bb4', 'D5'], ['C4', 'Eb4', 'G4', 'Bb4'], ['Ab3', 'C4', 'Eb4', 'G4'], ['Bb3', 'D4', 'F4', 'Ab4']],
      bass: ['Eb2', 'C2', 'Ab1', 'Bb1'],
      melody: ['Bb4', 'G5', 'Eb5', 'D5', 'C5', 'Bb4', 'Ab4', 'G4'],
      kickPattern: [0],
      snarePattern: [4],
      hatPattern: [2, 6]
    },
    {
      id: 3,
      genre: 'Lo-Fi',
      title: 'Late Night Study',
      bpm: 94,
      swing: 0.15,
      chords: [['A3', 'C4', 'E4', 'G4'], ['F3', 'A3', 'C4', 'E4'], ['C4', 'E4', 'G4', 'B4'], ['G3', 'B3', 'D4', 'F4']],
      bass: ['A1', 'F1', 'C2', 'G1'],
      melody: ['E5', 'C5', 'A4', 'B4', 'C5', 'E5', 'D5', 'B4'],
      kickPattern: [0, 3, 4, 6],
      snarePattern: [2, 5, 7],
      hatPattern: [0, 1, 2, 3, 4, 5, 6, 7]
    },
    // Jazz (4..7)
    {
      id: 4,
      genre: 'Jazz',
      title: 'Blue Note Swing',
      bpm: 116,
      swing: 0.35,
      chords: [['C4', 'E4', 'G4', 'Bb4'], ['F3', 'A3', 'C4', 'Eb4'], ['G3', 'B3', 'D4', 'F4'], ['C4', 'E4', 'G4', 'Bb4']],
      bass: ['C2', 'F2', 'G2', 'C2'],
      melody: ['E5', 'G5', 'Bb5', 'A5', 'G5', 'Eb5', 'D5', 'C5'],
      kickPattern: [0, 4],
      snarePattern: [2, 6],
      hatPattern: [0, 2, 3, 4, 6, 7]
    },
    {
      id: 5,
      genre: 'Jazz',
      title: 'Velvet Sax',
      bpm: 74,
      swing: 0.22,
      chords: [['G3', 'Bb3', 'D4', 'F4'], ['C4', 'Eb4', 'G4', 'Bb4'], ['D4', 'F4', 'A4', 'C5'], ['G3', 'Bb3', 'D4', 'F4']],
      bass: ['G1', 'C2', 'D2', 'G1'],
      melody: ['D5', 'F5', 'G5', 'Bb5', 'A5', 'G5', 'F5', 'D5'],
      kickPattern: [0, 6],
      snarePattern: [3, 7],
      hatPattern: [1, 3, 5, 7]
    },
    {
      id: 6,
      genre: 'Jazz',
      title: 'Bossa Sunset',
      bpm: 134,
      swing: 0.05,
      chords: [['F3', 'A3', 'C4', 'E4'], ['G3', 'B3', 'D4', 'F4'], ['E3', 'G3', 'B3', 'D4'], ['A3', 'C4', 'E4', 'G4']],
      bass: ['F2', 'G2', 'E2', 'A1'],
      melody: ['C5', 'E5', 'G5', 'B5', 'A5', 'G5', 'E5', 'C5'],
      kickPattern: [0, 3, 6],
      snarePattern: [2, 5, 7],
      hatPattern: [0, 2, 4, 6]
    },
    {
      id: 7,
      genre: 'Jazz',
      title: 'Smoky Lounge',
      bpm: 68,
      swing: 0.32,
      chords: [['Eb4', 'G4', 'Bb4', 'D5'], ['Ab3', 'C4', 'Eb4', 'G4'], ['F3', 'Ab3', 'C4', 'Eb4'], ['Bb3', 'D4', 'F4', 'Ab4']],
      bass: ['Eb2', 'Ab1', 'F1', 'Bb1'],
      melody: ['G4', 'Bb4', 'C5', 'Eb5', 'D5', 'C5', 'Bb4', 'G4'],
      kickPattern: [0],
      snarePattern: [4],
      hatPattern: [2, 6]
    },
    // Orchestra (8..11)
    {
      id: 8,
      genre: 'Orchestra',
      title: 'Dawn Overdrive',
      bpm: 112,
      swing: 0,
      chords: [['C4', 'Eb4', 'G4'], ['Ab3', 'C4', 'Eb4'], ['Eb4', 'G4', 'Bb4'], ['Bb3', 'D4', 'F4']],
      bass: ['C2', 'Ab1', 'Eb2', 'Bb1'],
      melody: ['G4', 'C5', 'Eb5', 'G5', 'F5', 'Eb5', 'D5', 'C5'],
      kickPattern: [0, 2, 4, 6],
      snarePattern: [4],
      hatPattern: []
    },
    {
      id: 9,
      genre: 'Orchestra',
      title: 'Moonlight Strings',
      bpm: 66,
      swing: 0,
      chords: [['A3', 'C4', 'E4'], ['D4', 'F4', 'A4'], ['E3', 'G#3', 'B3'], ['A3', 'C4', 'E4']],
      bass: ['A1', 'D2', 'E1', 'A1'],
      melody: ['E5', 'D5', 'C5', 'B4', 'A4', 'C5', 'E5', 'A5'],
      kickPattern: [0],
      snarePattern: [],
      hatPattern: []
    },
    {
      id: 10,
      genre: 'Orchestra',
      title: 'Royal Fanfare',
      bpm: 132,
      swing: 0,
      chords: [['D4', 'F#4', 'A4'], ['A3', 'C#4', 'E4'], ['B3', 'D4', 'F#4'], ['G3', 'B3', 'D4']],
      bass: ['D2', 'A1', 'B1', 'G1'],
      melody: ['D5', 'F#5', 'A5', 'D6', 'C#6', 'B5', 'A5', 'F#5'],
      kickPattern: [0, 2, 4, 6],
      snarePattern: [2, 6],
      hatPattern: []
    },
    {
      id: 11,
      genre: 'Orchestra',
      title: 'Winter Waltz',
      bpm: 90,
      swing: 0,
      chords: [['G3', 'B3', 'D4'], ['E3', 'G3', 'B3'], ['C4', 'E4', 'G4'], ['D4', 'F#4', 'A4']],
      bass: ['G1', 'E1', 'C2', 'D2'],
      melody: ['B4', 'D5', 'G5', 'F#5', 'E5', 'D5', 'C5', 'B4'],
      kickPattern: [0],
      snarePattern: [],
      hatPattern: [2, 4]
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

    // Jazz (index 4..7): Guitar, Upright Bass, Saxophone/Clarinet/Brass, & Drums
    if (index >= 4 && index <= 7) {
      const jazzFilter = new Tone.Filter(1800, 'lowpass').toDestination();
      const vibrato = new Tone.Vibrato(4.5, 0.12).connect(jazzFilter);

      // Jazz Guitar chords
      const chords = new Tone.PolySynth(Tone.Synth, {
        oscillator: { type: 'triangle' },
        envelope: { attack: 0.015, decay: 0.45, sustain: 0.25, release: 0.6 }
      }).connect(jazzFilter);
      chords.volume.value = -10;

      // Upright Bass
      const bass = new Tone.MonoSynth({
        oscillator: { type: 'triangle' },
        envelope: { attack: 0.01, decay: 0.35, sustain: 0.2, release: 0.3 }
      }).connect(jazzFilter);
      bass.volume.value = -8;

      // Saxophone / Clarinet / Brass lead
      const lead =
        index === 6
          ? new Tone.PluckSynth({ dampening: 2600 }).connect(delay) // Bossa nylon guitar
          : new Tone.FMSynth({
              harmonicity: index === 4 ? 1.5 : 2,
              modulationIndex: index === 5 ? 3.5 : 2.5,
              envelope: { attack: 0.06, decay: 0.3, sustain: 0.5, release: 0.4 }
            }).connect(vibrato);
      lead.volume.value = -12;

      this.activeNodes.push(jazzFilter, vibrato, chords, bass, lead);
      return { chords, bass, lead, kick, snare, hat };
    }

    // Orchestra (index 8..11): Bowed Strings (Violin/Viola/Cello), Harp, Flute/Woodwinds, Timpani
    if (index >= 8) {
      const orchFilter = new Tone.Filter(1500, 'lowpass').toDestination();
      const chorus = new Tone.Chorus(1.8, 2.5, 0.4).connect(orchFilter).start();
      const vibrato = new Tone.Vibrato(5, 0.14).connect(orchFilter);

      // Bowed String Ensemble (Violin, Viola, Cello)
      const chords = new Tone.PolySynth(Tone.Synth, {
        oscillator: { type: 'sawtooth' },
        envelope: { attack: 0.18, decay: 0.4, sustain: 0.7, release: 1.2 }
      }).connect(chorus);
      chords.volume.value = -14;

      // Cello / Contrabass
      const bass = new Tone.MonoSynth({
        oscillator: { type: 'triangle' },
        envelope: { attack: 0.12, decay: 0.4, sustain: 0.65, release: 0.9 }
      }).connect(orchFilter);
      bass.volume.value = -9;

      // Harp (PluckSynth) or Flute (sine + vibrato)
      const lead =
        index === 9 || index === 11
          ? new Tone.PluckSynth({ dampening: 3200, resonance: 0.96 }).connect(delay)
          : new Tone.Synth({
              oscillator: { type: 'sine' },
              envelope: { attack: 0.08, decay: 0.25, sustain: 0.55, release: 0.5 }
            }).connect(vibrato);
      lead.volume.value = -10;

      this.activeNodes.push(orchFilter, chorus, vibrato, chords, bass, lead);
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
    const rig = this.createTrackRig(index);
    transport.bpm.value = song.bpm;
    transport.swing = song.swing;

    let step = 0;
    this.loop = new Tone.Sequence(
      (time, beat) => {
        const bar = Math.floor(step / 8) % song.chords.length;
        if (beat === 0) {
          rig.chords.triggerAttackRelease(song.chords[bar], '2n', time);
          rig.bass.triggerAttackRelease(song.bass[bar], '2n', time);
        }
        if (beat % 2 === 0) {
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
