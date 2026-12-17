import { Injectable } from '@angular/core';
import * as Tone from 'tone';

@Injectable({ providedIn: 'root' })
export class SoundEffectsService {
  isMuted = false;

  private synth?: Tone.Synth;
  private membrane?: Tone.MembraneSynth;
  private metal?: Tone.MetalSynth;
  private buzzer?: Tone.Synth;
  private noise?: Tone.NoiseSynth;
  private flapFilter?: Tone.Filter;
  private wakaFlip = false;

  toggleMute(): void {
    this.isMuted = !this.isMuted;
  }

  private ensureReady(): boolean {
    if (this.isMuted) return false;
    if (Tone.getContext().state !== 'running') {
      void Tone.start();
    }
    Tone.getContext().lookAhead = 0.01;

    if (!this.synth) {
      this.synth = new Tone.Synth({
        oscillator: { type: 'triangle' },
        envelope: { attack: 0.005, decay: 0.1, sustain: 0.05, release: 0.1 }
      }).toDestination();
      this.synth.volume.value = -10;
    }

    if (!this.membrane) {
      this.membrane = new Tone.MembraneSynth({
        pitchDecay: 0.04,
        octaves: 3,
        envelope: { attack: 0.002, decay: 0.15, sustain: 0 }
      }).toDestination();
      this.membrane.volume.value = -8;
    }

    if (!this.metal) {
      this.metal = new Tone.MetalSynth({
        envelope: { attack: 0.001, decay: 0.14, release: 0.05 },
        harmonicity: 5.1,
        modulationIndex: 32,
        resonance: 5500,
        octaves: 1.5
      }).toDestination();
      this.metal.volume.value = -14;
    }

    if (!this.buzzer) {
      this.buzzer = new Tone.Synth({
        oscillator: { type: 'sawtooth' },
        envelope: { attack: 0.005, decay: 0.2, sustain: 0.35, release: 0.25 }
      }).toDestination();
      this.buzzer.volume.value = -10;
    }

    if (!this.noise) {
      this.flapFilter = new Tone.Filter(500, 'lowpass').toDestination();
      this.noise = new Tone.NoiseSynth({
        noise: { type: 'white' },
        envelope: { attack: 0.045, decay: 0.18, sustain: 0 }
      }).connect(this.flapFilter);
      this.noise.volume.value = -12;
    }

    return true;
  }

  playClick(): void {
    if (!this.ensureReady()) return;
    this.synth?.triggerAttackRelease('C5', '32n');
  }

  playMove(): void {
    if (!this.ensureReady()) return;
    this.synth?.triggerAttackRelease('E4', '32n');
  }

  playScore(): void {
    if (!this.ensureReady()) return;
    try {
      const now = Tone.now();
      this.synth?.triggerAttackRelease('C5', '16n', now);
      this.synth?.triggerAttackRelease('G5', '16n', now + 0.06);
    } catch {
      // Ignore overlapping Tone.js schedule collisions
    }
  }

  playWoosh(): void {
    if (!this.ensureReady()) return;
    const now = Tone.now();
    this.flapFilter?.frequency.setValueAtTime(350, now);
    this.flapFilter?.frequency.linearRampToValueAtTime(1400, now + 0.06);
    this.flapFilter?.frequency.linearRampToValueAtTime(300, now + 0.2);
    this.noise?.triggerAttackRelease('8n', now);
  }

  playCorrectness(score: number): void {
    if (!this.ensureReady() || !this.synth) return;
    // +1 whole step (2 semitones) per green, +1/2 step (1 semitone) per yellow from C4
    const semitones = Math.max(0, Math.min(12, Math.round(score * 2)));
    const note = Tone.Frequency('C4').transpose(semitones).toNote();
    this.synth.triggerAttackRelease(note, '16n');
  }

  playDigitalCheck(): void {
    if (!this.ensureReady()) return;
    const now = Tone.now();
    this.synth?.triggerAttackRelease('G5', '32n', now);
    this.synth?.triggerAttackRelease('C6', '16n', now + 0.055);
  }

  playCrunch(): void {
    if (!this.ensureReady()) return;
    const now = Tone.now();
    this.membrane?.triggerAttackRelease('D2', '32n', now);
    this.flapFilter?.frequency.setValueAtTime(1600, now);
    this.noise?.triggerAttackRelease('32n', now);
    this.noise?.triggerAttackRelease('32n', now + 0.045);
  }

  playJump(): void {
    if (!this.ensureReady()) return;
    this.membrane?.triggerAttackRelease('G2', '16n');
  }

  playFlip(): void {
    if (!this.ensureReady()) return;
    const now = Tone.now();
    this.metal?.triggerAttackRelease('C6', '32n', now);
    this.metal?.triggerAttackRelease('G6', '32n', now + 0.06);
  }

  playWin(): void {
    if (!this.ensureReady()) return;
    try {
      const now = Tone.now();
      this.synth?.triggerAttackRelease('C5', '16n', now);
      this.synth?.triggerAttackRelease('E5', '16n', now + 0.08);
      this.synth?.triggerAttackRelease('G5', '8n', now + 0.16);
    } catch {
      // Ignore overlapping Tone.js schedule collisions
    }
  }

  playDeath(): void {
    if (!this.ensureReady()) return;
    try {
      const now = Tone.now() + 0.02;
      ['C5', 'A4', 'F4', 'D4'].forEach((n, i) => {
        this.synth?.triggerAttackRelease(n, '16n', now + i * 0.07);
      });
    } catch {
      // Ignore overlapping Tone.js schedule collisions
    }
  }

  playGameOver(): void {
    if (!this.ensureReady()) return;
    try {
      const now = Tone.now() + 0.05;
      const notes = ['F3', 'E3', 'Eb3', 'D3', 'C3', 'B2'];
      notes.forEach((n, i) => {
        this.buzzer?.triggerAttackRelease(n, i === 5 ? '2n' : '16n', now + i * 0.11);
      });
    } catch {
      // Ignore overlapping Tone.js schedule collisions
    }
  }

  playWaka(): void {
    if (!this.ensureReady()) return;
    this.wakaFlip = !this.wakaFlip;
    this.synth?.triggerAttackRelease(this.wakaFlip ? 'C5' : 'G4', '32n');
  }

  playPowerUp(): void {
    if (!this.ensureReady()) return;
    try {
      const now = Tone.now() + 0.02;
      ['C5', 'E5', 'G5', 'C6'].forEach((n, i) => {
        this.synth?.triggerAttackRelease(n, '16n', now + i * 0.06);
      });
    } catch {
      // Ignore overlapping Tone.js schedule collisions
    }
  }

  playMerge(value: number): void {
    if (!this.ensureReady() || !this.synth) return;
    try {
      const level = Math.max(2, Math.min(11, Math.round(Math.log2(value))));
      const notes = ['C4', 'D4', 'E4', 'G4', 'A4', 'C5', 'D5', 'E5', 'G5', 'C6'];
      const note = notes[level - 2] ?? 'C6';
      const prevVol = this.synth.volume.value;
      this.synth.volume.value = -26 + level * 2.4;
      this.synth.triggerAttackRelease(note, level >= 7 ? '8n' : '16n');
      this.synth.volume.value = prevVol;
    } catch {
      // Ignore overlapping Tone.js schedule collisions
    }
  }
}
