import type { SongId } from "../types/gift";

interface SongBar {
  chord: [string, string, string, string];
  melody: Array<[string, number]>;
}

interface SongArrangement {
  id: SongId;
  title: string;
  bpm: number;
  beatsPerBar: number;
  bars: SongBar[];
}

const NOTE_SEMITONES: Record<string, number> = {
  C: 0,
  "C#": 1,
  Db: 1,
  D: 2,
  "D#": 3,
  Eb: 3,
  E: 4,
  F: 5,
  "F#": 6,
  Gb: 6,
  G: 7,
  "G#": 8,
  Ab: 8,
  A: 9,
  "A#": 10,
  Bb: 10,
  B: 11
};

function noteToFreq(note: string): number {
  const match = /^([A-G][#b]?)(-?\d)$/.exec(note);
  if (!match) return 440;
  const semitone = NOTE_SEMITONES[match[1]];
  const octave = Number(match[2]);
  const midi = (octave + 1) * 12 + semitone;
  return 440 * Math.pow(2, (midi - 69) / 12);
}

// Gentle, dreamy 3/4 waltz music-box arrangement of "Happy Birthday To You" in F Major
const BIRTHDAY_ARRANGEMENT: SongArrangement = {
  id: "birthday",
  title: "Happy Birthday",
  bpm: 84,
  beatsPerBar: 3,
  bars: [
    // Warm pickup / intro shimmer
    {
      chord: ["F3", "A3", "C4", "E4"],
      melody: [["-", 2], ["C4", 0.75], ["C4", 0.25]]
    },
    // Happy birth-day to you
    {
      chord: ["F3", "A3", "C4", "F4"],
      melody: [["D4", 1], ["C4", 1], ["F4", 1]]
    },
    {
      chord: ["C3", "G3", "Bb3", "E4"],
      melody: [["E4", 2], ["C4", 0.75], ["C4", 0.25]]
    },
    // Happy birth-day to you
    {
      chord: ["C3", "G3", "Bb3", "E4"],
      melody: [["D4", 1], ["C4", 1], ["G4", 1]]
    },
    {
      chord: ["F3", "A3", "C4", "F4"],
      melody: [["F4", 2], ["C4", 0.75], ["C4", 0.25]]
    },
    // Happy birth-day dear Nidhu
    {
      chord: ["F3", "A3", "C4", "A4"],
      melody: [["C5", 1], ["A4", 1], ["F4", 1]]
    },
    {
      chord: ["Bb2", "F3", "Bb3", "D4"],
      melody: [["E4", 1], ["D4", 1.25], ["Bb4", 0.5], ["Bb4", 0.25]]
    },
    // Happy birth-day to you
    {
      chord: ["C3", "F3", "A3", "C4"],
      melody: [["A4", 1], ["F4", 1], ["G4", 1]]
    },
    {
      chord: ["F3", "A3", "C4", "F4"],
      melody: [["F4", 2.5], ["-", 0.5]]
    },
    // Gentle celestial interlude bar
    {
      chord: ["D3", "A3", "D4", "F4"],
      melody: [["A4", 1], ["G4", 1], ["F4", 1]]
    },
    {
      chord: ["Bb2", "F3", "Bb3", "D4"],
      melody: [["G4", 1.5], ["F4", 1.5]]
    },
    {
      chord: ["C3", "G3", "C4", "E4"],
      melody: [["E4", 2], ["-", 1]]
    }
  ]
};

// Smooth acoustic instrumental arrangement of "Khat" (Navjot Ahuja) in E Major
const KHAT_ARRANGEMENT: SongArrangement = {
  id: "khat",
  title: "Khat",
  bpm: 90,
  beatsPerBar: 4,
  bars: [
    {
      chord: ["C#3", "G#3", "C#4", "E4"],
      melody: [["G#4", 1], ["B4", 1], ["C#5", 1], ["B4", 1]]
    },
    {
      chord: ["E3", "B3", "E4", "G#4"],
      melody: [["A4", 1], ["G#4", 1], ["F#4", 1], ["E4", 1]]
    },
    {
      chord: ["C#3", "G#3", "C#4", "E4"],
      melody: [["B4", 0.5], ["C#5", 0.5], ["B4", 0.5], ["A4", 0.5], ["G#4", 0.5], ["A4", 0.5], ["G#4", 0.5], ["A4", 0.5]]
    },
    {
      chord: ["E3", "B3", "E4", "G#4"],
      melody: [["G#4", 0.5], ["E4", 0.5], ["A4", 0.5], ["G#4", 1.0], ["G#4", 0.5], ["A4", 0.5], ["G#4", 0.5]]
    },
    {
      chord: ["B2", "F#3", "B3", "D#4"],
      melody: [["G#4", 0.5], ["F#4", 0.5], ["E4", 0.5], ["A4", 0.5], ["G#4", 0.5], ["F#4", 1.5]]
    },
    {
      chord: ["E3", "B3", "E4", "G#4"],
      melody: [["E4", 0.5], ["F#4", 0.5], ["F#4", 0.5], ["E4", 0.5], ["F#4", 0.5], ["E4", 0.5], ["D#4", 0.5], ["E4", 0.5]]
    },
    {
      chord: ["B2", "F#3", "B3", "D#4"],
      melody: [["F#4", 1.0], ["B4", 0.5], ["B4", 0.5], ["C#5", 0.5], ["B4", 0.5], ["G#4", 0.5], ["F#4", 0.5]]
    },
    {
      chord: ["E3", "B3", "E4", "G#4"],
      melody: [["E4", 0.5], ["A4", 0.5], ["G#4", 2.0], ["E4", 1.0]]
    },
    {
      chord: ["A2", "E3", "A3", "C#4"],
      melody: [["G#4", 0.5], ["B4", 0.5], ["C#5", 0.5], ["B4", 0.5], ["C#5", 0.5], ["B4", 0.5], ["C#5", 0.5], ["B4", 0.5]]
    },
    {
      chord: ["E3", "B3", "E4", "G#4"],
      melody: [["G#4", 0.5], ["F#4", 0.5], ["G#4", 1.5], ["G#4", 0.5], ["B4", 0.5], ["C#5", 0.5]]
    },
    {
      chord: ["A2", "E3", "A3", "C#4"],
      melody: [["B4", 0.5], ["C#5", 0.5], ["C#5", 0.5], ["B4", 0.5], ["C#5", 0.5], ["B4", 0.5], ["G#4", 0.5], ["F#4", 0.5]]
    },
    {
      chord: ["G#2", "D#3", "G#3", "B3"],
      melody: [["G#4", 1.5], ["G#4", 0.5], ["A4", 0.5], ["B4", 0.5], ["C#5", 0.5], ["B4", 0.5]]
    },
    {
      chord: ["A2", "E3", "A3", "C#4"],
      melody: [["A4", 0.5], ["G#4", 1.0], ["G#4", 0.5], ["A4", 0.5], ["B4", 0.5], ["A4", 0.5], ["G#4", 0.5]]
    },
    {
      chord: ["B2", "F#3", "B3", "D#4"],
      melody: [["F#4", 0.5], ["E4", 0.5], ["F#4", 1.0], ["E4", 2.0]]
    }
  ]
};

// Mysterious, dreamy nocturnal music-box motif in A minor to build suspense before the main reveal
const SUSPENSE_ARRANGEMENT: SongArrangement = {
  id: "suspense",
  title: "Midnight Mystery",
  bpm: 74,
  beatsPerBar: 4,
  bars: [
    {
      chord: ["A2", "E3", "A3", "C4"],
      melody: [["E4", 1], ["A4", 1], ["B4", 1], ["C5", 1]]
    },
    {
      chord: ["F2", "C3", "F3", "A3"],
      melody: [["B4", 1.5], ["A4", 0.5], ["E4", 2]]
    },
    {
      chord: ["D3", "A3", "D4", "F4"],
      melody: [["F4", 1], ["A4", 1], ["D5", 1], ["C5", 1]]
    },
    {
      chord: ["E2", "B2", "E3", "G#3"],
      melody: [["B4", 1.5], ["G#4", 0.5], ["E4", 2]]
    },
    {
      chord: ["A2", "E3", "B3", "C4"],
      melody: [["A4", 1], ["C5", 1], ["E5", 1], ["B4", 1]]
    },
    {
      chord: ["F2", "C3", "G3", "A3"],
      melody: [["C5", 1], ["A4", 1], ["G4", 1], ["E4", 1]]
    },
    {
      chord: ["D3", "A3", "E4", "F4"],
      melody: [["F4", 1], ["G4", 1], ["A4", 1.5], ["B4", 0.5]]
    },
    {
      chord: ["E2", "B2", "E3", "G#3"],
      melody: [["G#4", 2], ["E4", 1], ["-", 1]]
    }
  ]
};

const ARRANGEMENTS: Record<SongId, SongArrangement> = {
  birthday: BIRTHDAY_ARRANGEMENT,
  khat: KHAT_ARRANGEMENT,
  suspense: SUSPENSE_ARRANGEMENT
};

const BLUSH_SCALE = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];

class BirthdaySoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicBus: GainNode | null = null;
  private musicWarmFilter: BiquadFilterNode | null = null;
  private musicReverbSend: GainNode | null = null;
  private reverbBus: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private timer: number | null = null;

  private barIdx = 0;
  private nextBarTime = 0;
  private activeSongId: SongId = "birthday";

  private customAudioUrl = "";
  private customAudioEl: HTMLAudioElement | null = null;

  public isMusicPlaying = false;
  public isMuted = false;

  public configure(opts: {
    songId?: SongId;
    customAudioUrl?: string;
    customAudioTitle?: string;
  }) {
    if (opts.songId) {
      this.activeSongId = opts.songId;
    }
    const nextUrl = (opts.customAudioUrl ?? "").trim();
    if (nextUrl !== this.customAudioUrl) {
      this.teardownCustomAudio();
      this.customAudioUrl = nextUrl;
    }
  }

  public get songId(): SongId {
    return this.activeSongId;
  }

  public setSong(songId: SongId) {
    if (this.activeSongId === songId) return;
    this.activeSongId = songId;
    this.barIdx = 0;
    if (this.isMusicPlaying && !this.customAudioUrl) {
      this.clearMusicTimer();
      this.resetMusicBus();
      if (this.ctx && this.ctx.state === "running") {
        this.nextBarTime = this.ctx.currentTime + 0.06;
        this.scheduleLookahead();
      }
    }
  }

  private ensureContext(): AudioContext | null {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.isMuted ? 0 : 0.85;
      this.masterGain.connect(this.ctx.destination);

      this.musicWarmFilter = this.ctx.createBiquadFilter();
      this.musicWarmFilter.type = "lowpass";
      this.musicWarmFilter.frequency.value = 1400;
      this.musicWarmFilter.Q.value = 0.45;
      this.musicWarmFilter.connect(this.masterGain);

      const delay = this.ctx.createDelay(1.2);
      delay.delayTime.value = 0.36;
      const feedback = this.ctx.createGain();
      feedback.gain.value = 0.34;
      const wetFilter = this.ctx.createBiquadFilter();
      wetFilter.type = "lowpass";
      wetFilter.frequency.value = 980;
      const wetGain = this.ctx.createGain();
      wetGain.gain.value = 0.42;

      this.reverbBus = this.ctx.createGain();
      this.reverbBus.connect(delay);
      delay.connect(wetFilter);
      wetFilter.connect(feedback);
      feedback.connect(delay);
      wetFilter.connect(wetGain);
      wetGain.connect(this.masterGain);

      this.connectNewMusicBus();

      const len = Math.floor(this.ctx.sampleRate * 0.65);
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 1.8);
      }
      this.noiseBuffer = buf;
    }

    if (this.ctx.state === "suspended") {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private connectNewMusicBus() {
    if (!this.ctx || !this.musicWarmFilter) return;
    const now = this.ctx.currentTime;
    const bus = this.ctx.createGain();
    bus.gain.setValueAtTime(1, now);
    bus.connect(this.musicWarmFilter);

    if (this.reverbBus) {
      const send = this.ctx.createGain();
      send.gain.setValueAtTime(0.46, now);
      bus.connect(send);
      send.connect(this.reverbBus);
      this.musicReverbSend = send;
    }
    this.musicBus = bus;
  }

  private resetMusicBus() {
    if (!this.ctx || !this.musicWarmFilter) return;
    const prev = this.musicBus;
    const prevSend = this.musicReverbSend;
    const now = this.ctx.currentTime;
    if (prev) {
      prev.gain.setValueAtTime(prev.gain.value, now);
      prev.gain.linearRampToValueAtTime(0.0001, now + 0.08);
      window.setTimeout(() => {
        try {
          prev.disconnect();
          prevSend?.disconnect();
        } catch {
          // ignore already-disconnected node
        }
      }, 110);
    }
    this.connectNewMusicBus();
  }

  private clearMusicTimer() {
    if (this.timer !== null) {
      clearTimeout(this.timer);
      this.timer = null;
    }
  }

  private teardownCustomAudio() {
    if (this.customAudioEl) {
      this.customAudioEl.pause();
      this.customAudioEl.src = "";
      this.customAudioEl = null;
    }
  }

  public unlock() {
    this.ensureContext();
  }

  public async unlockAndResumeMusic(): Promise<void> {
    if (this.customAudioUrl && this.isMusicPlaying) {
      this.playCustomAudio();
      return;
    }
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (ctx.state === "suspended") {
      try {
        await ctx.resume();
      } catch {
        return;
      }
    }
    if (this.isMusicPlaying && !this.isMuted && ctx.state === "running" && this.timer === null) {
      this.nextBarTime = ctx.currentTime + 0.06;
      this.scheduleLookahead();
    }
  }

  public setMuted(muted: boolean): boolean {
    this.isMuted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.85, this.ctx.currentTime, 0.06);
    }
    if (this.customAudioEl) {
      this.customAudioEl.muted = muted;
    }
    return this.isMuted;
  }

  public toggleMute(): boolean {
    return this.setMuted(!this.isMuted);
  }

  private scheduleStringPad(freqs: number[], startTime: number, barDurationSec: number) {
    if (!this.ctx || !this.musicBus || this.isMuted) return;

    const fadeIn = Math.min(0.85, barDurationSec * 0.3);
    const fadeOut = 1.05;
    const endTime = startTime + barDurationSec + fadeOut;

    const padGain = this.ctx.createGain();
    padGain.gain.setValueAtTime(0.0001, startTime);
    padGain.gain.linearRampToValueAtTime(0.016, startTime + fadeIn);
    padGain.gain.setValueAtTime(0.015, startTime + barDurationSec);
    padGain.gain.exponentialRampToValueAtTime(0.0001, endTime);
    padGain.connect(this.musicBus);

    for (const freq of freqs) {
      const osc = this.ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, startTime);
      osc.connect(padGain);
      osc.start(startTime);
      osc.stop(endTime + 0.05);
    }

    const rootFreq = freqs[0] >= 160 ? freqs[0] * 0.5 : freqs[0];
    const bassOsc = this.ctx.createOscillator();
    const bassGain = this.ctx.createGain();
    bassOsc.type = "sine";
    bassOsc.frequency.setValueAtTime(rootFreq, startTime);
    bassGain.gain.setValueAtTime(0.0001, startTime);
    bassGain.gain.linearRampToValueAtTime(0.016, startTime + fadeIn);
    bassGain.gain.setValueAtTime(0.014, startTime + barDurationSec);
    bassGain.gain.exponentialRampToValueAtTime(0.0001, endTime);
    bassOsc.connect(bassGain);
    bassGain.connect(this.musicBus);
    bassOsc.start(startTime);
    bassOsc.stop(endTime + 0.05);
  }

  private scheduleLegatoLead(freq: number, startTime: number, noteDurationSec: number) {
    if (!this.ctx || !this.musicBus || this.isMuted) return;

    const isMusicBox = this.activeSongId === "birthday" || this.activeSongId === "suspense";
    const isSuspense = this.activeSongId === "suspense";
    const attack = isMusicBox ? 0.03 : Math.min(0.095, noteDurationSec * 0.28);
    const release = isSuspense ? 0.65 : isMusicBox ? 0.45 : 0.34;
    const stopTime = startTime + noteDurationSec + release;

    const oscSine = this.ctx.createOscillator();
    const oscWarm = this.ctx.createOscillator();
    const warmGain = this.ctx.createGain();
    const voiceFilter = this.ctx.createBiquadFilter();
    const env = this.ctx.createGain();

    oscSine.type = "sine";
    oscSine.frequency.setValueAtTime(freq, startTime);

    oscWarm.type = isMusicBox ? "sine" : "triangle";
    oscWarm.frequency.setValueAtTime(isMusicBox ? freq * 2 : freq, startTime);
    warmGain.gain.setValueAtTime(isSuspense ? 0.1 : isMusicBox ? 0.14 : 0.22, startTime);

    voiceFilter.type = "lowpass";
    voiceFilter.frequency.setValueAtTime(isSuspense ? 1320 : isMusicBox ? 1650 : 1080, startTime);

    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(isSuspense ? 0.034 : isMusicBox ? 0.038 : 0.036, startTime + attack);
    env.gain.linearRampToValueAtTime(isMusicBox ? 0.021 : 0.031, startTime + noteDurationSec);
    env.gain.exponentialRampToValueAtTime(0.0001, stopTime);

    oscSine.connect(voiceFilter);
    oscWarm.connect(warmGain);
    warmGain.connect(voiceFilter);
    voiceFilter.connect(env);
    env.connect(this.musicBus);

    oscSine.start(startTime);
    oscWarm.start(startTime);
    oscSine.stop(stopTime + 0.05);
    oscWarm.stop(stopTime + 0.05);
  }

  private scheduleBar(bar: SongBar, barStartTime: number, beatSec: number, beatsPerBar: number) {
    const chordFreqs = bar.chord.map(noteToFreq);
    this.scheduleStringPad(chordFreqs, barStartTime, beatSec * beatsPerBar);

    let beatCursor = 0;
    for (const [noteName, beats] of bar.melody) {
      if (noteName !== "-") {
        this.scheduleLegatoLead(
          noteToFreq(noteName),
          barStartTime + beatCursor * beatSec,
          beats * beatSec
        );
      }
      beatCursor += beats;
    }
  }

  private scheduleLookahead() {
    if (!this.isMusicPlaying || !this.ctx || this.ctx.state !== "running") return;

    const arrangement = ARRANGEMENTS[this.activeSongId] ?? BIRTHDAY_ARRANGEMENT;
    const beatSec = 60 / arrangement.bpm;
    const barDurationSec = beatSec * arrangement.beatsPerBar;
    const lookaheadSec = 0.35;

    while (this.nextBarTime < this.ctx.currentTime + lookaheadSec) {
      if (!this.isMuted) {
        const bar = arrangement.bars[this.barIdx % arrangement.bars.length];
        this.scheduleBar(bar, this.nextBarTime, beatSec, arrangement.beatsPerBar);
      }
      this.nextBarTime += barDurationSec;
      this.barIdx = (this.barIdx + 1) % arrangement.bars.length;
    }

    this.timer = window.setTimeout(() => {
      this.scheduleLookahead();
    }, 180);
  }

  private playCustomAudio(): boolean {
    if (!this.customAudioUrl) return false;
    if (!this.customAudioEl) {
      const audio = new Audio(this.customAudioUrl);
      audio.loop = true;
      audio.volume = 0.65;
      audio.muted = this.isMuted;
      this.customAudioEl = audio;
    }
    this.customAudioEl.muted = this.isMuted;
    void this.customAudioEl.play().catch(() => {
      // Browser autoplay policy will allow play on first user gesture
    });
    return true;
  }

  public startMusic(): boolean {
    if (this.customAudioUrl) {
      this.isMusicPlaying = true;
      this.playCustomAudio();
      return true;
    }
    const ctx = this.ensureContext();
    if (!ctx) return false;
    if (this.isMusicPlaying) {
      if (this.timer === null && ctx.state === "running") {
        this.nextBarTime = ctx.currentTime + 0.06;
        this.scheduleLookahead();
      }
      return true;
    }
    this.isMusicPlaying = true;
    this.clearMusicTimer();
    this.resetMusicBus();
    this.nextBarTime = ctx.currentTime + 0.06;
    if (ctx.state === "running") {
      this.scheduleLookahead();
    }
    return true;
  }

  public stopMusic() {
    this.isMusicPlaying = false;
    this.clearMusicTimer();
    this.resetMusicBus();
    if (this.customAudioEl) {
      this.customAudioEl.pause();
    }
  }

  public toggleMusic(): boolean {
    if (this.isMusicPlaying) {
      this.stopMusic();
      return false;
    }
    if (this.isMuted) this.setMuted(false);
    return this.startMusic();
  }

  private playHarpBellNote(freq: number, peak = 0.032, duration = 1.9, shimmer = false) {
    if (!this.ctx || !this.masterGain || this.isMuted) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const overtone = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const overGain = this.ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);

    overtone.type = "sine";
    overtone.frequency.setValueAtTime(freq * 2, now);
    overGain.gain.setValueAtTime(shimmer ? 0.1 : 0.06, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peak, now + 0.035);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    overtone.connect(overGain);
    overGain.connect(gain);

    gain.connect(this.masterGain);
    if (this.reverbBus) gain.connect(this.reverbBus);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + duration + 0.05);
    overtone.stop(now + duration + 0.05);
  }

  public playBlushTap(stepIndex: number) {
    const ctx = this.ensureContext();
    if (!ctx || this.isMuted) return;
    const base = BLUSH_SCALE[stepIndex % BLUSH_SCALE.length];
    this.playHarpBellNote(base, 0.034, 1.4, true);
    window.setTimeout(() => {
      this.playHarpBellNote(base * 1.5, 0.016, 1.2, false);
    }, 95);
  }

  public playGrandCelebration() {
    const ctx = this.ensureContext();
    if (!ctx || this.isMuted) return;
    const fanfare = [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.51];
    fanfare.forEach((freq, i) => {
      window.setTimeout(() => {
        this.playHarpBellNote(freq, 0.034, 2.3, i >= 3);
      }, i * 95);
    });
  }

  public playCandleBlowChime(remainingCount: number) {
    const ctx = this.ensureContext();
    if (!ctx || this.isMuted) return;
    const now = ctx.currentTime;
    if (this.noiseBuffer) {
      const noise = this.ctx!.createBufferSource();
      noise.buffer = this.noiseBuffer;
      const filter = this.ctx!.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(650, now);
      const gain = this.ctx!.createGain();
      gain.gain.setValueAtTime(0.025, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain!);
      noise.start(now);
      noise.stop(now + 0.3);
    }
    const pitch = BLUSH_SCALE[(5 - Math.max(0, remainingCount)) % BLUSH_SCALE.length];
    this.playHarpBellNote(pitch, 0.028, 1.4, true);
  }

  public playCakeCelebration() {
    const ctx = this.ensureContext();
    if (!ctx || this.isMuted) return;
    const notes = [523.25, 587.33, 659.25, 783.99, 1046.5, 1318.51, 1567.98];
    notes.forEach((freq, i) => {
      window.setTimeout(() => {
        this.playHarpBellNote(freq, 0.034, 2.4, true);
      }, i * 85);
    });
  }

  public playFireworkLaunch() {
    if (!this.ctx || !this.masterGain || this.isMuted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(980, now + 0.35);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.014, now + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.38);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.4);
  }

  public playFireworkBurst(isHeart: boolean) {
    if (!this.ctx || !this.masterGain || this.isMuted) return;
    const now = this.ctx.currentTime;

    const bass = this.ctx.createOscillator();
    const bassGain = this.ctx.createGain();
    bass.type = "sine";
    bass.frequency.setValueAtTime(115, now);
    bass.frequency.exponentialRampToValueAtTime(42, now + 0.28);
    bassGain.gain.setValueAtTime(0.065, now);
    bassGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.32);
    bass.connect(bassGain);
    bassGain.connect(this.masterGain);
    bass.start(now);
    bass.stop(now + 0.35);

    if (this.noiseBuffer) {
      const noise = this.ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(isHeart ? 2400 : 1800, now);
      filter.Q.value = 0.8;
      const nGain = this.ctx.createGain();
      nGain.gain.setValueAtTime(0.036, now);
      nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
      noise.connect(filter);
      filter.connect(nGain);
      nGain.connect(this.masterGain);
      if (this.reverbBus) nGain.connect(this.reverbBus);
      noise.start(now);
      noise.stop(now + 0.5);
    }

    const sparkleNotes = isHeart ? [783.99, 987.77, 1174.66] : [880.0, 1174.66];
    sparkleNotes.forEach((f, idx) => {
      window.setTimeout(() => {
        this.playHarpBellNote(f, 0.018, 1.3, false);
      }, idx * 60);
    });
  }

  public playKeepsakeChime() {
    const ctx = this.ensureContext();
    if (!ctx || this.isMuted) return;
    this.playHarpBellNote(659.25, 0.03, 1.4, false);
    window.setTimeout(() => this.playHarpBellNote(987.77, 0.025, 1.6, true), 85);
  }

  public playLanternRelease() {
    const ctx = this.ensureContext();
    if (!ctx || this.isMuted) return;
    [392.0, 587.33, 783.99, 987.77].forEach((freq, i) => {
      window.setTimeout(() => this.playHarpBellNote(freq, 0.028, 2.2, true), i * 115);
    });
  }
}

export const soundEngine = new BirthdaySoundEngine();
