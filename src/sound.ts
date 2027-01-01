import { AppleType, GameStage } from './types';
import openingUrl from './assets/audio/orchard-opening.mp3';

// 「りんご畑の朝のフライト」: two 8-bar arrangements at 120 BPM.
const openingOffsets = { LOBBY: 0, TITLE: 16 } as const;
type OpeningSection = keyof typeof openingOffsets;

export type BgmTrack = Exclude<GameStage, 'KING'> | 'BOSS' | 'URA_BOSS' | 'ENDING';

interface NoteStep {
  lead?: number; // MIDI note number
  bass?: number; // MIDI note number
  leadDuration?: number; // in steps
}

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

// 100% original cheerful chiptune melodies composed specifically for this game
const BGM_TRACKS: Record<
  BgmTrack,
  {
    tempo: number; // BPM (eighth-note steps = 2 per beat)
    leadWave: OscillatorType;
    bassWave: OscillatorType;
    leadVolume: number;
    bassVolume: number;
    pattern: NoteStep[];
  }
> = {
  // Spring: Bright, playful C-major orchard stroll
  SPRING: {
    tempo: 132,
    leadWave: 'triangle',
    bassWave: 'sine',
    leadVolume: 0.14,
    bassVolume: 0.11,
    pattern: [
      { lead: 72, bass: 48 }, // C5
      { lead: 76 },           // E5
      { lead: 79, bass: 55 }, // G5
      { lead: 76 },           // E5
      { lead: 81, bass: 53 }, // A5
      { lead: 79 },           // G5
      { lead: 76, bass: 55 }, // E5
      {},
      { lead: 74, bass: 50 }, // D5
      { lead: 77 },           // F5
      { lead: 81, bass: 53 }, // A5
      { lead: 79 },           // G5
      { lead: 76, bass: 48 }, // E5
      { lead: 74 },           // D5
      { lead: 72, bass: 55 }, // C5
      {},
      { lead: 76, bass: 48 }, // E5
      { lead: 79 },           // G5
      { lead: 84, bass: 55 }, // C6
      { lead: 81 },           // A5
      { lead: 79, bass: 53 }, // G5
      { lead: 76 },           // E5
      { lead: 74, bass: 50 }, // D5
      { lead: 76 },           // E5
      { lead: 77, bass: 53 }, // F5
      { lead: 79 },           // G5
      { lead: 81, bass: 55 }, // A5
      { lead: 79 },           // G5
      { lead: 74, bass: 55 }, // D5
      { lead: 76 },           // E5
      { lead: 72, bass: 48, leadDuration: 2 }, // C5
      {},
    ],
  },

  // Summer: Sunny, bouncy G-major adventure
  SUMMER: {
    tempo: 146,
    leadWave: 'square',
    bassWave: 'triangle',
    leadVolume: 0.065,
    bassVolume: 0.11,
    pattern: [
      { lead: 79, bass: 55 }, // G5
      { lead: 81 },           // A5
      { lead: 83, bass: 50 }, // B5
      { lead: 79 },           // G5
      { lead: 86, bass: 55 }, // D6
      {},
      { lead: 83, bass: 59 }, // B5
      { lead: 81 },           // A5
      { lead: 79, bass: 48 }, // G5
      { lead: 76 },           // E5
      { lead: 79, bass: 52 }, // G5
      { lead: 81 },           // A5
      { lead: 83, bass: 50, leadDuration: 2 }, // B5
      {},
      { lead: 74, bass: 57 }, // D5
      {},
      { lead: 76, bass: 48 }, // E5
      { lead: 79 },           // G5
      { lead: 84, bass: 55 }, // C6
      { lead: 83 },           // B5
      { lead: 81, bass: 50 }, // A5
      { lead: 79 },           // G5
      { lead: 78, bass: 54 }, // F#5
      { lead: 81 },           // A5
      { lead: 83, bass: 55 }, // B5
      { lead: 86 },           // D6
      { lead: 83, bass: 50 }, // B5
      { lead: 81 },           // A5
      { lead: 79, bass: 55, leadDuration: 2 }, // G5
      {},
      { bass: 50 },
      {},
    ],
  },

  // Autumn: Warm, lively D-major harvest rhythm
  AUTUMN: {
    tempo: 138,
    leadWave: 'triangle',
    bassWave: 'triangle',
    leadVolume: 0.15,
    bassVolume: 0.1,
    pattern: [
      { lead: 74, bass: 50 }, // D5
      { lead: 78 },           // F#5
      { lead: 81, bass: 57 }, // A5
      { lead: 81 },           // A5
      { lead: 83, bass: 55 }, // B5
      { lead: 81 },           // A5
      { lead: 78, bass: 50 }, // F#5
      {},
      { lead: 76, bass: 52 }, // E5
      { lead: 79 },           // G5
      { lead: 83, bass: 55 }, // B5
      { lead: 81 },           // A5
      { lead: 79, bass: 57 }, // G5
      { lead: 76 },           // E5
      { lead: 78, bass: 50 }, // F#5
      {},
      { lead: 81, bass: 50 }, // A5
      { lead: 83 },           // B5
      { lead: 86, bass: 57 }, // D6
      { lead: 83 },           // B5
      { lead: 81, bass: 55 }, // A5
      { lead: 78 },           // F#5
      { lead: 79, bass: 52 }, // G5
      { lead: 81 },           // A5
      { lead: 79, bass: 55 }, // G5
      { lead: 76 },           // E5
      { lead: 74, bass: 57 }, // D5
      { lead: 76 },           // E5
      { lead: 78, bass: 57 }, // F#5
      { lead: 76 },           // E5
      { lead: 74, bass: 50, leadDuration: 2 }, // D5
      {},
    ],
  },

  // Final: Heroic A-minor storm dash
  FINAL: {
    tempo: 154,
    leadWave: 'square',
    bassWave: 'sawtooth',
    leadVolume: 0.06,
    bassVolume: 0.055,
    pattern: [
      { lead: 69, bass: 45 }, // A4
      { lead: 72 },           // C5
      { lead: 76, bass: 52 }, // E5
      { lead: 79 },           // G5
      { lead: 81, bass: 45 }, // A5
      { lead: 79 },           // G5
      { lead: 76, bass: 52 }, // E5
      { lead: 72 },           // C5
      { lead: 74, bass: 50 }, // D5
      { lead: 77 },           // F5
      { lead: 81, bass: 57 }, // A5
      { lead: 79 },           // G5
      { lead: 76, bass: 52, leadDuration: 2 }, // E5
      {},
      { lead: 79, bass: 55 }, // G5
      {},
      { lead: 81, bass: 48 }, // A5
      { lead: 84 },           // C6
      { lead: 83, bass: 55 }, // B5
      { lead: 79 },           // G5
      { lead: 77, bass: 53 }, // F5
      { lead: 76 },           // E5
      { lead: 74, bass: 50 }, // D5
      { lead: 76 },           // E5
      { lead: 72, bass: 48 }, // C5
      { lead: 74 },           // D5
      { lead: 76, bass: 52 }, // E5
      { lead: 79 },           // G5
      { lead: 76, bass: 52 }, // E5
      { lead: 74 },           // D5
      { lead: 69, bass: 45, leadDuration: 2 }, // A4
      {},
    ],
  },

  // Boss: Exciting D-minor showdown
  BOSS: {
    tempo: 164,
    leadWave: 'square',
    bassWave: 'sawtooth',
    leadVolume: 0.065,
    bassVolume: 0.06,
    pattern: [
      { lead: 74, bass: 50 }, // D5
      { lead: 74, bass: 50 },
      { lead: 77, bass: 53 }, // F5
      { lead: 81, bass: 50 }, // A5
      { lead: 80, bass: 56 }, // G#5
      { lead: 79, bass: 55 }, // G5
      { lead: 77, bass: 53 }, // F5
      { lead: 76, bass: 52 }, // E5
      { lead: 74, bass: 50 }, // D5
      { lead: 77, bass: 50 }, // F5
      { lead: 81, bass: 57 }, // A5
      { lead: 86, bass: 50 }, // D6
      { lead: 84, bass: 48 }, // C6
      { lead: 81, bass: 53 }, // A5
      { lead: 82, bass: 46 }, // Bb5
      { lead: 79, bass: 55 }, // G5
      { lead: 81, bass: 45 }, // A5
      { lead: 79, bass: 45 }, // G5
      { lead: 77, bass: 50 }, // F5
      { lead: 76, bass: 52 }, // E5
      { lead: 74, bass: 50 }, // D5
      { lead: 76, bass: 52 }, // E5
      { lead: 77, bass: 53 }, // F5
      { lead: 81, bass: 57 }, // A5
      { lead: 82, bass: 46 }, // Bb5
      { lead: 81, bass: 45 }, // A5
      { lead: 79, bass: 55 }, // G5
      { lead: 77, bass: 53 }, // F5
      { lead: 76, bass: 45 }, // E5
      { lead: 73, bass: 49 }, // C#5
      { lead: 74, bass: 50, leadDuration: 2 }, // D5
      { bass: 57 },
    ],
  },

  // Ura Spring: Mystical moonlit firefly forest (E-minor sparkle)
  URA_SPRING: {
    tempo: 144,
    leadWave: 'triangle',
    bassWave: 'sine',
    leadVolume: 0.14,
    bassVolume: 0.11,
    pattern: [
      { lead: 76, bass: 52 }, // E5
      { lead: 79 },           // G5
      { lead: 83, bass: 59 }, // B5
      { lead: 79 },           // G5
      { lead: 86, bass: 55 }, // D6
      { lead: 83 },           // B5
      { lead: 81, bass: 57 }, // A5
      {},
      { lead: 79, bass: 48 }, // G5
      { lead: 83 },           // B5
      { lead: 84, bass: 55 }, // C6
      { lead: 83 },           // B5
      { lead: 79, bass: 50 }, // G5
      { lead: 78 },           // F#5
      { lead: 76, bass: 52, leadDuration: 2 }, // E5
      {},
      { lead: 83, bass: 52 }, // B5
      { lead: 86 },           // D6
      { lead: 88, bass: 59 }, // E6
      { lead: 86 },           // D6
      { lead: 84, bass: 48 }, // C6
      { lead: 83 },           // B5
      { lead: 81, bass: 57 }, // A5
      { lead: 79 },           // G5
      { lead: 78, bass: 50 }, // F#5
      { lead: 81 },           // A5
      { lead: 83, bass: 59 }, // B5
      { lead: 79 },           // G5
      { lead: 76, bass: 52, leadDuration: 2 }, // E5
      {},
      { bass: 59 },
      {},
    ],
  },

  // Ura Summer: Adventurous sunlit desert dash (D-dorian groove)
  URA_SUMMER: {
    tempo: 156,
    leadWave: 'square',
    bassWave: 'triangle',
    leadVolume: 0.06,
    bassVolume: 0.11,
    pattern: [
      { lead: 74, bass: 50 }, // D5
      { lead: 77 },           // F5
      { lead: 79, bass: 57 }, // G5
      { lead: 81 },           // A5
      { lead: 83, bass: 50 }, // B5
      { lead: 81 },           // A5
      { lead: 79, bass: 55 }, // G5
      { lead: 77 },           // F5
      { lead: 76, bass: 48 }, // E5
      { lead: 79 },           // G5
      { lead: 81, bass: 55 }, // A5
      { lead: 79 },           // G5
      { lead: 74, bass: 50, leadDuration: 2 }, // D5
      {},
      { lead: 77, bass: 53 }, // F5
      {},
      { lead: 81, bass: 50 }, // A5
      { lead: 84 },           // C6
      { lead: 86, bass: 57 }, // D6
      { lead: 84 },           // C6
      { lead: 81, bass: 53 }, // A5
      { lead: 79 },           // G5
      { lead: 77, bass: 55 }, // F5
      { lead: 79 },           // G5
      { lead: 81, bass: 57 }, // A5
      { lead: 79 },           // G5
      { lead: 77, bass: 53 }, // F5
      { lead: 76 },           // E5
      { lead: 74, bass: 50, leadDuration: 2 }, // D5
      {},
      { bass: 57 },
      {},
    ],
  },

  // Ura Autumn: Enchanted moonlit magic night (C-minor waltz-pulse)
  URA_AUTUMN: {
    tempo: 158,
    leadWave: 'triangle',
    bassWave: 'sawtooth',
    leadVolume: 0.14,
    bassVolume: 0.055,
    pattern: [
      { lead: 72, bass: 48 }, // C5
      { lead: 75 },           // Eb5
      { lead: 79, bass: 55 }, // G5
      { lead: 84 },           // C6
      { lead: 83, bass: 55 }, // B5
      { lead: 79 },           // G5
      { lead: 75, bass: 48 }, // Eb5
      { lead: 79 },           // G5
      { lead: 77, bass: 53 }, // F5
      { lead: 80 },           // Ab5
      { lead: 84, bass: 56 }, // C6
      { lead: 82 },           // Bb5
      { lead: 79, bass: 55, leadDuration: 2 }, // G5
      {},
      { lead: 75, bass: 51 }, // Eb5
      {},
      { lead: 80, bass: 56 }, // Ab5
      { lead: 84 },           // C6
      { lead: 86, bass: 58 }, // D6
      { lead: 84 },           // C6
      { lead: 82, bass: 55 }, // Bb5
      { lead: 79 },           // G5
      { lead: 77, bass: 53 }, // F5
      { lead: 75 },           // Eb5
      { lead: 74, bass: 50 }, // D5
      { lead: 77 },           // F5
      { lead: 79, bass: 55 }, // G5
      { lead: 83 },           // B5
      { lead: 84, bass: 48, leadDuration: 2 }, // C6
      {},
      { bass: 55 },
      {},
    ],
  },

  // Ura Final: Dragon Castle Sky Charge (F#-minor heroic sprint)
  URA_FINAL: {
    tempo: 168,
    leadWave: 'square',
    bassWave: 'sawtooth',
    leadVolume: 0.06,
    bassVolume: 0.06,
    pattern: [
      { lead: 78, bass: 54 }, // F#5
      { lead: 78 },           // F#5
      { lead: 81, bass: 57 }, // A5
      { lead: 85 },           // C#6
      { lead: 83, bass: 59 }, // B5
      { lead: 81 },           // A5
      { lead: 80, bass: 56 }, // G#5
      { lead: 78 },           // F#5
      { lead: 76, bass: 52 }, // E5
      { lead: 80 },           // G#5
      { lead: 83, bass: 59 }, // B5
      { lead: 81 },           // A5
      { lead: 80, bass: 56, leadDuration: 2 }, // G#5
      {},
      { lead: 85, bass: 61 }, // C#6
      {},
      { lead: 86, bass: 50 }, // D6
      { lead: 85 },           // C#6
      { lead: 83, bass: 59 }, // B5
      { lead: 81 },           // A5
      { lead: 80, bass: 56 }, // G#5
      { lead: 81 },           // A5
      { lead: 83, bass: 59 }, // B5
      { lead: 85 },           // C#6
      { lead: 88, bass: 52 }, // E6
      { lead: 85 },           // C#6
      { lead: 83, bass: 59 }, // B5
      { lead: 80 },           // G#5
      { lead: 78, bass: 54, leadDuration: 2 }, // F#5
      {},
      { bass: 61 },
      {},
    ],
  },

  // Ura Boss: Epic Grand Finale Climax (E-minor rapid boss anthem)
  URA_BOSS: {
    tempo: 174,
    leadWave: 'square',
    bassWave: 'sawtooth',
    leadVolume: 0.065,
    bassVolume: 0.065,
    pattern: [
      { lead: 76, bass: 52 }, // E5
      { lead: 76, bass: 52 },
      { lead: 79, bass: 55 }, // G5
      { lead: 83, bass: 52 }, // B5
      { lead: 82, bass: 58 }, // Bb5
      { lead: 81, bass: 57 }, // A5
      { lead: 79, bass: 55 }, // G5
      { lead: 78, bass: 54 }, // F#5
      { lead: 76, bass: 52 }, // E5
      { lead: 79, bass: 52 }, // G5
      { lead: 83, bass: 59 }, // B5
      { lead: 88, bass: 52 }, // E6
      { lead: 86, bass: 50 }, // D6
      { lead: 84, bass: 48 }, // C6
      { lead: 83, bass: 59 }, // B5
      { lead: 81, bass: 57 }, // A5
      { lead: 84, bass: 48 }, // C6
      { lead: 83, bass: 48 }, // B5
      { lead: 81, bass: 57 }, // A5
      { lead: 79, bass: 55 }, // G5
      { lead: 78, bass: 54 }, // F#5
      { lead: 79, bass: 55 }, // G5
      { lead: 81, bass: 57 }, // A5
      { lead: 83, bass: 59 }, // B5
      { lead: 84, bass: 48 }, // C6
      { lead: 83, bass: 59 }, // B5
      { lead: 81, bass: 57 }, // A5
      { lead: 79, bass: 55 }, // G5
      { lead: 78, bass: 54 }, // F#5
      { lead: 75, bass: 51 }, // D#5
      { lead: 76, bass: 52, leadDuration: 2 }, // E5
      { bass: 59 },
    ],
  },

  // Ending: Warm, joyful, heartwarming orchard celebration theme (C-major)
  ENDING: {
    tempo: 116,
    leadWave: 'triangle',
    bassWave: 'sine',
    leadVolume: 0.16,
    bassVolume: 0.12,
    pattern: [
      // Phrase 1: Gentle sunrise over the orchard (C -> G -> Am -> Em)
      { lead: 76, bass: 48, leadDuration: 2 }, // E5
      {},
      { lead: 79, bass: 55 },                  // G5
      { lead: 84 },                            // C6
      { lead: 83, bass: 55, leadDuration: 2 }, // B5
      {},
      { lead: 79, bass: 50 },                  // G5
      { lead: 76 },                            // E5
      { lead: 81, bass: 57, leadDuration: 2 }, // A5
      {},
      { lead: 79, bass: 52 },                  // G5
      { lead: 76 },                            // E5
      { lead: 79, bass: 52, leadDuration: 3 }, // G5
      {},
      {},
      { lead: 76 },                            // E5
      // Phrase 2: Harvest festival smile (F -> C -> Dm -> G)
      { lead: 77, bass: 53, leadDuration: 2 }, // F5
      {},
      { lead: 81, bass: 53 },                  // A5
      { lead: 84 },                            // C6
      { lead: 79, bass: 48, leadDuration: 2 }, // G5
      {},
      { lead: 76, bass: 55 },                  // E5
      { lead: 72 },                            // C5
      { lead: 74, bass: 50, leadDuration: 2 }, // D5
      {},
      { lead: 77, bass: 50 },                  // F5
      { lead: 81 },                            // A5
      { lead: 79, bass: 55, leadDuration: 3 }, // G5
      {},
      {},
      { lead: 79 },                            // G5
      // Phrase 3: Soaring into the starry sky (F -> G -> Em -> Am)
      { lead: 81, bass: 53, leadDuration: 2 }, // A5
      {},
      { lead: 84, bass: 53 },                  // C6
      { lead: 86 },                            // D6
      { lead: 83, bass: 55, leadDuration: 2 }, // B5
      {},
      { lead: 79, bass: 55 },                  // G5
      { lead: 83 },                            // B5
      { lead: 84, bass: 52, leadDuration: 2 }, // C6
      {},
      { lead: 83, bass: 52 },                  // B5
      { lead: 79 },                            // G5
      { lead: 81, bass: 57, leadDuration: 3 }, // A5
      {},
      {},
      { lead: 76 },                            // E5
      // Phrase 4: Warm resolution home (F -> G -> C)
      { lead: 77, bass: 53, leadDuration: 2 }, // F5
      {},
      { lead: 79, bass: 53 },                  // G5
      { lead: 81 },                            // A5
      { lead: 83, bass: 55, leadDuration: 2 }, // B5
      {},
      { lead: 86, bass: 55 },                  // D6
      { lead: 83 },                            // B5
      { lead: 84, bass: 48, leadDuration: 4 }, // C6
      {},
      { bass: 55 },
      {},
      { lead: 79, bass: 48, leadDuration: 2 }, // G5
      {},
      { lead: 72, bass: 48, leadDuration: 2 }, // C5
      {},
    ],
  },
};

class SoundManager {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private bgmGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private muted: boolean = false;
  private currentTrack: BgmTrack | null = null;
  private openingBuffer: Promise<AudioBuffer> | null = null;
  private opening: { section: OpeningSection; source: AudioBufferSourceNode; gain: GainNode } | null = null;
  private bgmPaused: boolean = false;
  private schedulerTimer: number | null = null;
  private nextNoteTime: number = 0;
  private currentStep: number = 0;
  private lastHitSoundTime: number = 0;
  private isPageHidden: boolean = false;

  constructor() {
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', this.handleVisibilityChange);
    }
  }

  private handleVisibilityChange = () => {
    this.isPageHidden = document.hidden;
    if (!this.ctx || !this.masterGain) return;
    if (document.hidden) {
      this.ctx.suspend().catch(() => {});
    } else if (!this.muted) {
      this.ctx.resume().catch(() => {});
    }
  };

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;

    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;

      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.bgmGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();

      this.masterGain.gain.value = this.muted ? 0 : 0.75;
      this.bgmGain.gain.value = 0.55;
      this.sfxGain.gain.value = 0.9;

      this.bgmGain.connect(this.masterGain);
      this.sfxGain.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);

      // Pre-build a short white-noise buffer for pop/explosion SFX
      const sampleRate = this.ctx.sampleRate;
      const buffer = this.ctx.createBuffer(1, sampleRate * 0.4, sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buffer;
    }

    if (this.ctx.state !== 'running' && !this.isPageHidden) {
      this.ctx.resume().catch(() => {});
    }

    return this.ctx;
  }

  public unlock() {
    this.ensureContext();
  }

  public setMuted(mute: boolean) {
    this.muted = mute;
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(mute ? 0 : 0.75, now, 0.02);
      if (!mute && this.ctx.state === 'suspended' && !this.isPageHidden) {
        this.ctx.resume().catch(() => {});
      }
    }
  }

  public toggleMute(): boolean {
    const next = !this.muted;
    this.setMuted(next);
    if (!next) {
      this.ensureContext();
      this.playButtonClick();
    }
    return next;
  }

  public async startOpening(section: OpeningSection) {
    if (this.opening?.section === section) return;
    this.stopBgm();
    const ctx = this.ensureContext();
    if (!ctx || !this.bgmGain) return;

    const source = ctx.createBufferSource();
    const gain = ctx.createGain();
    this.opening = { section, source, gain };
    try {
      this.openingBuffer ??= fetch(openingUrl).then(async response => {
        if (!response.ok) throw new Error('Opening music: ' + response.status);
        return ctx.decodeAudioData(await response.arrayBuffer());
      });
      const buffer = await this.openingBuffer;
      // Decoding can finish after the player has already taken off.
      if (this.opening?.source !== source) return;
      source.buffer = buffer;
      source.loop = true;
      source.loopStart = openingOffsets[section];
      source.loopEnd = source.loopStart + 16;
      source.connect(gain);
      gain.connect(this.bgmGain);
      const now = ctx.currentTime;
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.3, now + 0.06);
      source.start(now, source.loopStart);
    } catch (error) {
      this.openingBuffer = null;
      if (this.opening?.source === source) this.opening = null;
      console.warn('オープニング曲を再生できませんでした', error);
    }
  }

  public startBgm(track: BgmTrack) {
    if (this.currentTrack === track) {
      if (this.bgmPaused) {
        this.resumeBgm();
        return;
      }
      if (this.schedulerTimer !== null) return;
    }

    this.stopBgm();
    this.currentTrack = track;
    this.bgmPaused = false;

    const ctx = this.ensureContext();
    if (!ctx) return;

    this.currentStep = 0;
    this.nextNoteTime = ctx.currentTime + 0.05;

    this.schedulerTimer = window.setInterval(() => {
      this.scheduleBgmNotes();
    }, 35);
  }

  public pauseBgm() {
    if (!this.currentTrack || this.bgmPaused) return;
    this.bgmPaused = true;
    if (this.schedulerTimer !== null) {
      clearInterval(this.schedulerTimer);
      this.schedulerTimer = null;
    }
  }

  public resumeBgm() {
    if (!this.currentTrack || !this.bgmPaused) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.bgmPaused = false;
    this.nextNoteTime = ctx.currentTime + 0.05;
    if (this.schedulerTimer === null) {
      this.schedulerTimer = window.setInterval(() => {
        this.scheduleBgmNotes();
      }, 35);
    }
  }

  public stopBgm() {
    if (this.opening) {
      const { source, gain } = this.opening;
      this.opening = null;
      if (source.buffer) {
        const now = source.context.currentTime;
        gain.gain.cancelScheduledValues(now);
        gain.gain.setTargetAtTime(0, now, 0.018);
        source.stop(now + 0.1);
      }
    }
    if (this.schedulerTimer !== null) {
      clearInterval(this.schedulerTimer);
      this.schedulerTimer = null;
    }
    this.currentTrack = null;
    this.bgmPaused = false;
  }

  private scheduleBgmNotes() {
    if (!this.ctx || !this.bgmGain || !this.currentTrack) return;
    if (this.ctx.state !== 'running') {
      this.nextNoteTime = this.ctx.currentTime + 0.05;
      return;
    }

    const track = BGM_TRACKS[this.currentTrack];
    const stepDuration = 60 / track.tempo / 2; // Eighth note
    const lookahead = 0.14;

    // If tab was suspended and time jumped far ahead, re-sync
    if (this.nextNoteTime < this.ctx.currentTime - 0.5) {
      this.nextNoteTime = this.ctx.currentTime + 0.05;
    }

    while (this.nextNoteTime < this.ctx.currentTime + lookahead) {
      const step = track.pattern[this.currentStep % track.pattern.length];
      const time = this.nextNoteTime;

      if (step.lead !== undefined) {
        const dur = stepDuration * (step.leadDuration ?? 0.85);
        this.scheduleSynthNote(
          midiToFreq(step.lead),
          time,
          dur,
          track.leadWave,
          track.leadVolume,
          this.bgmGain,
          2600
        );
      }

      if (step.bass !== undefined) {
        this.scheduleSynthNote(
          midiToFreq(step.bass),
          time,
          stepDuration * 0.9,
          track.bassWave,
          track.bassVolume,
          this.bgmGain,
          900
        );
      }

      this.nextNoteTime += stepDuration;
      this.currentStep = (this.currentStep + 1) % track.pattern.length;
    }
  }

  private scheduleSynthNote(
    freq: number,
    startTime: number,
    duration: number,
    wave: OscillatorType,
    volume: number,
    destination: AudioNode,
    cutoffHz?: number
  ) {
    if (!this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = wave;
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(volume, startTime + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + Math.max(0.04, duration));

    if (cutoffHz) {
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(cutoffHz, startTime);
      osc.connect(filter);
      filter.connect(gain);
    } else {
      osc.connect(gain);
    }

    gain.connect(destination);
    osc.start(startTime);
    osc.stop(startTime + Math.max(0.05, duration) + 0.02);
  }

  // --- Sound Effects ---

  public playButtonClick() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.06);

    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.09);
  }

  public playShoot(weaponLevel: number) {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || ctx.state !== 'running') return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    // Soft, gentle pop so auto-fire sounds cute and non-fatiguing
    osc.type = 'triangle';
    const baseFreq = 680 + Math.min(5, weaponLevel) * 55;
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(280, now + 0.045);

    gain.gain.setValueAtTime(0.055, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.055);
  }

  public playEnemyHit() {
    if (this.muted) return;
    const nowMs = performance.now();
    if (nowMs - this.lastHitSoundTime < 55) return;
    this.lastHitSoundTime = nowMs;

    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || ctx.state !== 'running') return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(190, now + 0.04);

    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.05);
  }

  public playEnemyDefeat() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || ctx.state !== 'running') return;

    const now = ctx.currentTime;

    // Pop sweep
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(90, now + 0.14);
    oscGain.gain.setValueAtTime(0.18, now);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    osc.connect(oscGain);
    oscGain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.16);

    // Soft filtered noise puff
    if (this.noiseBuffer) {
      const noise = ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(900, now);
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.12, now);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);

      noise.connect(filter);
      filter.connect(nGain);
      nGain.connect(this.sfxGain);
      noise.start(now);
      noise.stop(now + 0.12);
    }
  }

  public playBossAppear() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;

    const now = ctx.currentTime;
    const notes = [330, 330, 262];
    const times = [0, 0.16, 0.34];
    const durs = [0.12, 0.12, 0.38];

    notes.forEach((freq, i) => {
      this.scheduleSynthNote(freq, now + times[i], durs[i], 'sawtooth', 0.14, this.sfxGain!, 1400);
    });
  }

  public playBossDefeat() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;

    const now = ctx.currentTime;

    // Three celebratory pops
    [0, 0.12, 0.24].forEach((offset, idx) => {
      const t = now + offset;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(260 - idx * 40, t);
      osc.frequency.exponentialRampToValueAtTime(55, t + 0.22);
      gain.gain.setValueAtTime(0.18, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
      osc.connect(gain);
      gain.connect(this.sfxGain!);
      osc.start(t);
      osc.stop(t + 0.25);

      if (this.noiseBuffer) {
        const noise = ctx.createBufferSource();
        noise.buffer = this.noiseBuffer;
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1100, t);
        const nGain = ctx.createGain();
        nGain.gain.setValueAtTime(0.18, t);
        nGain.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
        noise.connect(filter);
        filter.connect(nGain);
        nGain.connect(this.sfxGain!);
        noise.start(t);
        noise.stop(t + 0.22);
      }
    });
  }

  public playAppleCollect(type: AppleType) {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;

    const now = ctx.currentTime;

    if (type !== 'PEACH' && type !== 'ORIN') {
      // Warm healing chime
      const notes = [72, 79, 84]; // C5 G5 C6
      notes.forEach((m, i) => {
        this.scheduleSynthNote(midiToFreq(m), now + i * 0.06, 0.14, 'sine', 0.22, this.sfxGain!);
      });
    } else if (type === 'ORIN') {
      // Weapon power-up arpeggio
      const notes = [72, 76, 79, 84]; // C5 E5 G5 C6
      notes.forEach((m, i) => {
        this.scheduleSynthNote(
          midiToFreq(m),
          now + i * 0.055,
          0.16,
          'triangle',
          0.22,
          this.sfxGain!
        );
      });
    } else {
      // Peach: Swift sparkly speed boost!
      const notes = [79, 83, 86, 91]; // G5 B5 D6 G6
      notes.forEach((m, i) => {
        this.scheduleSynthNote(
          midiToFreq(m),
          now + i * 0.045,
          0.18,
          'sine',
          0.24,
          this.sfxGain!
        );
      });
    }
  }

  public playLevelUp() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;

    const now = ctx.currentTime;
    const notes = [72, 76, 79, 83, 84]; // C5 E5 G5 B5 C6
    notes.forEach((m, i) => {
      const dur = i === notes.length - 1 ? 0.34 : 0.11;
      this.scheduleSynthNote(
        midiToFreq(m),
        now + i * 0.065,
        dur,
        'triangle',
        0.26,
        this.sfxGain!
      );
    });
  }

  public playRevive() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;

    const now = ctx.currentTime;
    const notes = [67, 72, 76, 79, 84, 88]; // G4 C5 E5 G5 C6 E6
    notes.forEach((m, i) => {
      const dur = i === notes.length - 1 ? 0.42 : 0.1;
      this.scheduleSynthNote(
        midiToFreq(m),
        now + i * 0.065,
        dur,
        'triangle',
        0.26,
        this.sfxGain!
      );
    });
  }

  public playPlayerHit() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(190, now);
    osc.frequency.exponentialRampToValueAtTime(75, now + 0.2);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(700, now);

    gain.gain.setValueAtTime(0.24, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.24);
  }

  public playStageClear() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;

    const now = ctx.currentTime;
    const melody = [
      { m: 72, t: 0.0, d: 0.13 },
      { m: 76, t: 0.13, d: 0.13 },
      { m: 79, t: 0.26, d: 0.13 },
      { m: 84, t: 0.40, d: 0.45 },
    ];
    melody.forEach(note => {
      this.scheduleSynthNote(
        midiToFreq(note.m),
        now + note.t,
        note.d,
        'triangle',
        0.24,
        this.sfxGain!
      );
    });
  }

  public playGrandFanfare() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;

    const now = ctx.currentTime;
    const melody = [
      { m: 72, t: 0.0, d: 0.14 },  // C5
      { m: 76, t: 0.12, d: 0.14 }, // E5
      { m: 79, t: 0.24, d: 0.14 }, // G5
      { m: 84, t: 0.38, d: 0.26 }, // C6
      { m: 79, t: 0.66, d: 0.14 }, // G5
      { m: 84, t: 0.80, d: 0.62 }, // C6
    ];
    const harmony = [
      { m: 60, t: 0.0, d: 0.34 },  // C4
      { m: 64, t: 0.38, d: 0.36 }, // E4
      { m: 67, t: 0.80, d: 0.62 }, // G4
      { m: 76, t: 0.80, d: 0.62 }, // E5
    ];

    melody.forEach(note => {
      this.scheduleSynthNote(
        midiToFreq(note.m),
        now + note.t,
        note.d,
        'triangle',
        0.24,
        this.sfxGain!
      );
    });
    harmony.forEach(note => {
      this.scheduleSynthNote(
        midiToFreq(note.m),
        now + note.t,
        note.d,
        'sine',
        0.14,
        this.sfxGain!
      );
    });
  }

  public playFirework() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || ctx.state !== 'running') return;

    const now = ctx.currentTime;

    // Gentle sparkle pop
    const sparkleNotes = [84, 88, 91, 96];
    sparkleNotes.forEach((m, i) => {
      this.scheduleSynthNote(
        midiToFreq(m),
        now + i * 0.035,
        0.16,
        'sine',
        0.13,
        this.sfxGain!
      );
    });

    if (this.noiseBuffer) {
      const noise = ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1400, now);
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.11, now);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      noise.connect(filter);
      filter.connect(nGain);
      nGain.connect(this.sfxGain);
      noise.start(now);
      noise.stop(now + 0.19);
    }
  }

  public playShopBuy() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;

    const now = ctx.currentTime;
    const notes = [76, 81, 88]; // E5 A5 E6 cheerful register chime
    notes.forEach((m, i) => {
      this.scheduleSynthNote(
        midiToFreq(m),
        now + i * 0.055,
        i === 2 ? 0.28 : 0.1,
        'triangle',
        0.22,
        this.sfxGain!
      );
    });
  }

  /** Bright high-then-low chime: "pin-pon!" */
  public playCorrect() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;

    const now = ctx.currentTime;
    this.scheduleSynthNote(midiToFreq(88), now, 0.16, 'sine', 0.3, this.sfxGain); // E6
    this.scheduleSynthNote(midiToFreq(84), now + 0.14, 0.38, 'sine', 0.3, this.sfxGain); // C6
  }

  /** Two soft low buzzes. Overtones keep them audible on phone speakers. */
  public playWrong() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;

    const now = ctx.currentTime;
    this.scheduleSynthNote(midiToFreq(55), now, 0.11, 'square', 0.13, this.sfxGain); // G3
    this.scheduleSynthNote(midiToFreq(51), now + 0.15, 0.32, 'square', 0.13, this.sfxGain); // Eb3
  }

  public playShieldBlock() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, now);
    osc.frequency.exponentialRampToValueAtTime(1480, now + 0.12);
    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.16);
  }

  public playBomb() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;

    const now = ctx.currentTime;
    // Deep heroic shockwave
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(48, now + 0.45);
    gain.gain.setValueAtTime(0.24, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.5);

    if (this.noiseBuffer) {
      const noise = ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1600, now);
      filter.frequency.exponentialRampToValueAtTime(260, now + 0.38);
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.24, now);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
      noise.connect(filter);
      filter.connect(nGain);
      nGain.connect(this.sfxGain);
      noise.start(now);
      noise.stop(now + 0.4);
    }

    // Sparkling finish
    [79, 84, 91].forEach((m, i) => {
      this.scheduleSynthNote(midiToFreq(m), now + 0.12 + i * 0.05, 0.2, 'triangle', 0.16, this.sfxGain!);
    });
  }

  public playFeverStart() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;

    const now = ctx.currentTime;
    const notes = [72, 76, 79, 84, 88, 91, 96]; // Sparkling rainbow C-major run
    notes.forEach((m, i) => {
      this.scheduleSynthNote(
        midiToFreq(m),
        now + i * 0.045,
        i === notes.length - 1 ? 0.4 : 0.12,
        'triangle',
        0.24,
        this.sfxGain!
      );
    });
  }

  public playBugMilestone() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;

    const now = ctx.currentTime;
    // Crisp energetic arcade fanfare for every 15 bugs defeated
    const notes = [74, 78, 81, 86]; // D5-F#5-A5-D6
    notes.forEach((m, i) => {
      this.scheduleSynthNote(
        midiToFreq(m),
        now + i * 0.055,
        i === notes.length - 1 ? 0.32 : 0.11,
        'triangle',
        0.24,
        this.sfxGain!
      );
    });
  }

  public playGameOver() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;

    const now = ctx.currentTime;
    const melody = [
      { m: 67, t: 0.0, d: 0.18 },  // G4
      { m: 66, t: 0.20, d: 0.18 }, // F#4
      { m: 65, t: 0.40, d: 0.18 }, // F4
      { m: 64, t: 0.60, d: 0.22 }, // E4
      { m: 60, t: 0.85, d: 0.48 }, // C4
    ];
    melody.forEach(note => {
      this.scheduleSynthNote(
        midiToFreq(note.m),
        now + note.t,
        note.d,
        'triangle',
        0.2,
        this.sfxGain!
      );
    });
  }
}

export const soundManager = new SoundManager();
