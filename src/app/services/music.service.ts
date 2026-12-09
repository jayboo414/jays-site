import { Injectable } from '@angular/core';
import * as Tone from 'tone';

export interface LofiSong {
  id: number;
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
  readonly songs: LofiSong[] = [
    {
      id: 0,
      title: 'Midnight Rain',
      bpm: 64,
      swing: 0.1,
      chords: [
        ['D4', 'F4', 'A4', 'C5'],
        ['G3', 'B3', 'D4', 'F4'],
        ['C4', 'E4', 'G4', 'B4'],
        ['A3', 'C4', 'E4', 'G4']
      ],
      bass: ['D2', 'G1', 'C2', 'A1'],
      melody: ['A4', 'C5', 'F4', 'E4', 'D4', 'G4', 'E4', 'C4'],
      kickPattern: [0, 5],
      snarePattern: [4],
      hatPattern: [0, 2, 4, 6]
    },
    {
      id: 1,
      title: 'Warm Coffee',
      bpm: 84,
      swing: 0.28,
      chords: [
        ['F3', 'A3', 'C4', 'E4'],
        ['E3', 'G3', 'B3', 'D4'],
        ['A3', 'C4', 'E4', 'G4'],
        ['D3', 'F3', 'A3', 'C4']
      ],
      bass: ['F2', 'E2', 'A1', 'D2'],
      melody: ['C5', 'A4', 'G4', 'E4', 'G4', 'B4', 'A4', 'F4'],
      kickPattern: [0, 2, 3, 6],
      snarePattern: [2, 6],
      hatPattern: [1, 3, 5, 7]
    },
    {
      id: 2,
      title: 'Cloudy Window',
      bpm: 58,
      swing: 0,
      chords: [
        ['Eb4', 'G4', 'Bb4', 'D5'],
        ['C4', 'Eb4', 'G4', 'Bb4'],
        ['Ab3', 'C4', 'Eb4', 'G4'],
        ['Bb3', 'D4', 'F4', 'Ab4']
      ],
      bass: ['Eb2', 'C2', 'Ab1', 'Bb1'],
      melody: ['Bb4', 'G5', 'Eb5', 'D5', 'C5', 'Bb4', 'Ab4', 'G4'],
      kickPattern: [0],
      snarePattern: [4],
      hatPattern: [2, 6]
    },
    {
      id: 3,
      title: 'Late Night Study',
      bpm: 94,
      swing: 0.15,
      chords: [
        ['A3', 'C4', 'E4', 'G4'],
        ['F3', 'A3', 'C4', 'E4'],
        ['C4', 'E4', 'G4', 'B4'],
        ['G3', 'B3', 'D4', 'F4']
      ],
      bass: ['A1', 'F1', 'C2', 'G1'],
      melody: ['E5', 'C5', 'A4', 'B4', 'C5', 'E5', 'D5', 'B4'],
      kickPattern: [0, 3, 4, 6],
      snarePattern: [2, 5, 7],
      hatPattern: [0, 1, 2, 3, 4, 5, 6, 7]
    }
  ];

  currentIndex = -1;
  isPlaying = false;
  isOverlayOpen = false;

  private loop?: Tone.Sequence;
  private activeNodes: Tone.ToneAudioNode[] = [];

  get currentSong(): LofiSong | null {
    return this.currentIndex >= 0 ? this.songs[this.currentIndex] : null;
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
    const filter = new Tone.Filter(1200, 'lowpass').toDestination();
    const delay = new Tone.PingPongDelay('8n', 0.25).connect(filter);
    delay.wet.value = 0.22;

    const kick = new Tone.MembraneSynth({
      pitchDecay: 0.05,
      octaves: 4,
      envelope: { attack: 0.002, decay: 0.22, sustain: 0 }
    }).toDestination();
    kick.volume.value = -7;

    const snare = new Tone.NoiseSynth({
      noise: { type: index === 1 ? 'white' : index === 2 ? 'brown' : 'pink' },
      envelope: { attack: 0.002, decay: index === 2 ? 0.2 : 0.12, sustain: 0 }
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

    if (index === 0) {
      // Midnight Rain: FM Rhodes + MonoSynth sub-bass + PluckSynth harp
      const chords = new Tone.PolySynth(Tone.FMSynth).connect(delay);
      chords.volume.value = -12;
      const bass = new Tone.MonoSynth({ oscillator: { type: 'sine' } }).toDestination();
      bass.volume.value = -9;
      const lead = new Tone.PluckSynth({ dampening: 2400 }).connect(delay);
      lead.volume.value = -10;
      this.activeNodes.push(chords, bass, lead);
      return { chords, bass, lead, kick, snare, hat };
    }

    if (index === 1) {
      // Warm Coffee: AMSynth organ + Chorus + FM bass + DuoSynth jazz lead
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

    if (index === 2) {
      // Cloudy Window: Sine glass pad + AutoFilter + Triangle drone + Bell FMSynth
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

    // Late Night Study: Sawtooth + BitCrusher tape chords + Sawtooth bass + Square lead
    const crusher = new Tone.BitCrusher(5).connect(filter);
    const chords = new Tone.PolySynth(Tone.Synth, {
      oscillator: { type: 'sawtooth' },
      envelope: { attack: 0.02, decay: 0.3, sustain: 0.4, release: 0.6 }
    }).connect(crusher);
    chords.volume.value = -15;
    const bass = new Tone.MonoSynth({ oscillator: { type: 'sawtooth' } }).connect(filter);
    bass.volume.value = -11;
    const lead = new Tone.Synth({ oscillator: { type: 'square' } }).connect(delay);
    lead.volume.value = -18;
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
