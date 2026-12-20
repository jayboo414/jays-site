/**
 * 16-bit dungeon-themed chiptune music synthesizer for Rogue (one song per floor).
 * Uses Web Audio API square + triangle oscillators with zero external audio files.
 */
interface StepNote {
  lead: number; // MIDI note, 0 = rest
  bass: number; // MIDI note, 0 = rest
}

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

// Floor 1 (Mossy Crypt): Classic minor-key dungeon delve (120 BPM)
const FLOOR_1_SONG: StepNote[] = [
  { lead: 64, bass: 40 }, { lead: 0, bass: 52 }, { lead: 67, bass: 47 }, { lead: 71, bass: 52 },
  { lead: 69, bass: 45 }, { lead: 67, bass: 52 }, { lead: 66, bass: 47 }, { lead: 64, bass: 52 },
  { lead: 60, bass: 36 }, { lead: 0, bass: 48 }, { lead: 64, bass: 43 }, { lead: 67, bass: 48 },
  { lead: 66, bass: 47 }, { lead: 0, bass: 52 }, { lead: 63, bass: 47 }, { lead: 0, bass: 52 },

  { lead: 64, bass: 40 }, { lead: 0, bass: 52 }, { lead: 67, bass: 47 }, { lead: 71, bass: 52 },
  { lead: 72, bass: 48 }, { lead: 71, bass: 55 }, { lead: 69, bass: 48 }, { lead: 67, bass: 55 },
  { lead: 66, bass: 47 }, { lead: 64, bass: 52 }, { lead: 62, bass: 43 }, { lead: 66, bass: 50 },
  { lead: 64, bass: 40 }, { lead: 0, bass: 47 }, { lead: 0, bass: 40 }, { lead: 0, bass: 0 }
];

// Floor 2 (Crystal Vault): Eerie echoing subterranean dungeon arpeggios (116 BPM)
const FLOOR_2_SONG: StepNote[] = [
  { lead: 62, bass: 38 }, { lead: 65, bass: 50 }, { lead: 69, bass: 45 }, { lead: 74, bass: 50 },
  { lead: 72, bass: 38 }, { lead: 69, bass: 50 }, { lead: 65, bass: 45 }, { lead: 64, bass: 50 },
  { lead: 61, bass: 37 }, { lead: 64, bass: 49 }, { lead: 69, bass: 45 }, { lead: 73, bass: 49 },
  { lead: 72, bass: 38 }, { lead: 69, bass: 50 }, { lead: 65, bass: 45 }, { lead: 0, bass: 50 },

  { lead: 58, bass: 34 }, { lead: 62, bass: 46 }, { lead: 65, bass: 41 }, { lead: 70, bass: 46 },
  { lead: 69, bass: 45 }, { lead: 65, bass: 53 }, { lead: 64, bass: 49 }, { lead: 61, bass: 52 },
  { lead: 62, bass: 38 }, { lead: 65, bass: 50 }, { lead: 69, bass: 45 }, { lead: 64, bass: 49 },
  { lead: 62, bass: 38 }, { lead: 0, bass: 45 }, { lead: 0, bass: 38 }, { lead: 0, bass: 0 }
];

// Floor 3 (Obsidian Citadel): Dark, tense final dungeon castle march (136 BPM)
const FLOOR_3_SONG: StepNote[] = [
  { lead: 59, bass: 35 }, { lead: 59, bass: 47 }, { lead: 62, bass: 35 }, { lead: 66, bass: 47 },
  { lead: 67, bass: 36 }, { lead: 66, bass: 48 }, { lead: 62, bass: 36 }, { lead: 59, bass: 48 },
  { lead: 58, bass: 34 }, { lead: 59, bass: 46 }, { lead: 62, bass: 34 }, { lead: 66, bass: 46 },
  { lead: 65, bass: 41 }, { lead: 64, bass: 47 }, { lead: 61, bass: 42 }, { lead: 59, bass: 47 },

  { lead: 66, bass: 35 }, { lead: 67, bass: 47 }, { lead: 71, bass: 42 }, { lead: 70, bass: 47 },
  { lead: 67, bass: 36 }, { lead: 66, bass: 48 }, { lead: 64, bass: 40 }, { lead: 62, bass: 47 },
  { lead: 61, bass: 42 }, { lead: 62, bass: 49 }, { lead: 66, bass: 42 }, { lead: 67, bass: 49 },
  { lead: 66, bass: 35 }, { lead: 0, bass: 42 }, { lead: 59, bass: 35 }, { lead: 0, bass: 0 }
];

export class RogueChiptunePlayer {
  private ctx: AudioContext | null = null;
  private timer: ReturnType<typeof setInterval> | null = null;
  private stepIndex = 0;
  private currentFloor: 1 | 2 | 3 = 1;
  private paused = false;

  constructor(private readonly isMuted: () => boolean) {}

  start(floor: 1 | 2 | 3): void {
    if (typeof window === 'undefined') return;
    if (this.currentFloor !== floor) {
      this.currentFloor = floor;
      this.stepIndex = 0;
    }
    this.paused = false;

    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    this.restartLoop();
  }

  setFloor(floor: 1 | 2 | 3): void {
    if (this.currentFloor === floor && this.timer !== null) return;
    this.currentFloor = floor;
    this.stepIndex = 0;
    if (this.timer !== null) {
      this.restartLoop();
    }
  }

  setPaused(paused: boolean): void {
    this.paused = paused;
  }

  stop(): void {
    if (this.timer !== null) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  destroy(): void {
    this.stop();
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
  }

  private restartLoop(): void {
    this.stop();
    const stepMs = this.currentFloor === 1 ? 245 : this.currentFloor === 2 ? 255 : 215;
    this.timer = setInterval(() => this.tick(), stepMs);
  }

  private tick(): void {
    if (this.paused || this.isMuted() || !this.ctx || this.ctx.state !== 'running') return;
    const song =
      this.currentFloor === 1
        ? FLOOR_1_SONG
        : this.currentFloor === 2
          ? FLOOR_2_SONG
          : FLOOR_3_SONG;
    const note = song[this.stepIndex % song.length];
    this.stepIndex++;

    const now = this.ctx.currentTime;
    if (note.lead > 0) {
      this.playTone(midiToFreq(note.lead), 'square', 0.03, now, 0.19);
    }
    if (note.bass > 0) {
      this.playTone(midiToFreq(note.bass), 'triangle', 0.05, now, 0.21);
    }
  }

  private playTone(
    freq: number,
    type: OscillatorType,
    volume: number,
    startTime: number,
    duration: number
  ): void {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);
    gain.gain.setValueAtTime(volume, startTime);
    gain.gain.exponentialRampToValueAtTime(0.0008, startTime + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }
}
