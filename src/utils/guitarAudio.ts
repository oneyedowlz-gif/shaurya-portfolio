// Authentic Karplus-Strong Physical Plucked Acoustic Guitar Synthesizer (Web Audio API)
// Tuned to Lalo Schifrin's original G Minor "Mission: Impossible" Theme in 5/4 time,
// using all 12 Software Expertise buttons (G3..Eb5) with synchronized spy bass punch!

export interface MissionNoteSpec {
  symbol: string;
  freq: number;
}

export const MISSION_NOTES: readonly MissionNoteSpec[] = [
  { symbol: 'G3', freq: 196.0 }, // 00 After Effects
  { symbol: 'Bb3', freq: 233.08 }, // 01 Premiere Pro
  { symbol: 'C4', freq: 261.63 }, // 02 Photoshop
  { symbol: 'C#4', freq: 277.18 }, // 03 Illustrator
  { symbol: 'D4', freq: 293.66 }, // 04 Blender
  { symbol: 'Eb4', freq: 311.13 }, // 05 Figma
  { symbol: 'F4', freq: 349.23 }, // 06 Higgsfield
  { symbol: 'F#4', freq: 369.99 }, // 07 Flow
  { symbol: 'G4', freq: 392.0 }, // 08 ChatGPT
  { symbol: 'Bb4', freq: 466.16 }, // 09 Claude
  { symbol: 'C5', freq: 523.25 }, // 10 Magnific
  { symbol: 'Eb5', freq: 622.25 }, // 11 Antigravity
] as const;

export interface MissionSongStep {
  noteIdx: number;
  tag: string;
  section: string;
  durationMs: number;
  /** Optional deep acoustic spy bass note (Hz) struck underneath */
  bassHz?: number;
  /** Optional subtle wooden rim/percussion pulse */
  percAccent?: boolean;
}

// Original G Minor Mission: Impossible Theme (authentic 5/4 groove: 1.5 + 1.5 + 1 + 1 beats!)
export const MISSION_SONG: readonly MissionSongStep[] = [
  // === Intro: Iconic 5/4 Spy Riff (2 bars) ===
  { noteIdx: 8, tag: 'G4', section: '5/4 Spy Riff', durationMs: 480, bassHz: 98.0, percAccent: true },
  { noteIdx: 8, tag: 'G4', section: '5/4 Spy Riff', durationMs: 480, bassHz: 98.0 },
  { noteIdx: 9, tag: 'Bb4', section: '5/4 Spy Riff', durationMs: 320, bassHz: 116.54, percAccent: true },
  { noteIdx: 10, tag: 'C5', section: '5/4 Spy Riff', durationMs: 320, bassHz: 130.81 },

  { noteIdx: 8, tag: 'G4', section: '5/4 Spy Riff', durationMs: 480, bassHz: 98.0, percAccent: true },
  { noteIdx: 8, tag: 'G4', section: '5/4 Spy Riff', durationMs: 480, bassHz: 98.0 },
  { noteIdx: 6, tag: 'F4', section: '5/4 Spy Riff', durationMs: 320, bassHz: 87.31, percAccent: true },
  { noteIdx: 7, tag: 'F#4', section: '5/4 Spy Riff', durationMs: 320, bassHz: 92.5 },

  // === Phrase 1: Descending Chromatic Spy Lead (Bb–G–D / Bb–G–C# / Bb–G–C / Bb–C) ===
  { noteIdx: 9, tag: 'Bb4', section: 'Main Spy Lead', durationMs: 170, bassHz: 98.0, percAccent: true },
  { noteIdx: 8, tag: 'G4', section: 'Main Spy Lead', durationMs: 170 },
  { noteIdx: 4, tag: 'D4', section: 'Main Spy Lead', durationMs: 880, bassHz: 146.83 },

  { noteIdx: 9, tag: 'Bb4', section: 'Main Spy Lead', durationMs: 170, bassHz: 98.0, percAccent: true },
  { noteIdx: 8, tag: 'G4', section: 'Main Spy Lead', durationMs: 170 },
  { noteIdx: 3, tag: 'C#4', section: 'Main Spy Lead', durationMs: 880, bassHz: 138.59 },

  { noteIdx: 9, tag: 'Bb4', section: 'Main Spy Lead', durationMs: 170, bassHz: 98.0, percAccent: true },
  { noteIdx: 8, tag: 'G4', section: 'Main Spy Lead', durationMs: 170 },
  { noteIdx: 2, tag: 'C4', section: 'Main Spy Lead', durationMs: 820, bassHz: 130.81 },

  { noteIdx: 1, tag: 'Bb3', section: 'Main Spy Lead', durationMs: 190, bassHz: 116.54 },
  { noteIdx: 2, tag: 'C4', section: 'Main Spy Lead', durationMs: 520, bassHz: 130.81, percAccent: true },

  // === Phrase 2: High Dramatic Climax (Eb–C–G / Eb–C–F# / Eb–C–F / Eb–F) ===
  { noteIdx: 11, tag: 'Eb5', section: 'High Climax', durationMs: 170, bassHz: 130.81, percAccent: true },
  { noteIdx: 10, tag: 'C5', section: 'High Climax', durationMs: 170 },
  { noteIdx: 8, tag: 'G4', section: 'High Climax', durationMs: 880, bassHz: 98.0 },

  { noteIdx: 11, tag: 'Eb5', section: 'High Climax', durationMs: 170, bassHz: 130.81, percAccent: true },
  { noteIdx: 10, tag: 'C5', section: 'High Climax', durationMs: 170 },
  { noteIdx: 7, tag: 'F#4', section: 'High Climax', durationMs: 880, bassHz: 92.5 },

  { noteIdx: 11, tag: 'Eb5', section: 'High Climax', durationMs: 170, bassHz: 130.81, percAccent: true },
  { noteIdx: 10, tag: 'C5', section: 'High Climax', durationMs: 170 },
  { noteIdx: 6, tag: 'F4', section: 'High Climax', durationMs: 820, bassHz: 87.31 },

  { noteIdx: 5, tag: 'Eb4', section: 'High Climax', durationMs: 190, bassHz: 155.56 },
  { noteIdx: 6, tag: 'F4', section: 'High Climax', durationMs: 520, bassHz: 174.61, percAccent: true },

  // === Outro: Final 5/4 Stamp -> Gm Resolution ===
  { noteIdx: 8, tag: 'G4', section: 'Finale Stamp', durationMs: 440, bassHz: 98.0, percAccent: true },
  { noteIdx: 8, tag: 'G4', section: 'Finale Stamp', durationMs: 440, bassHz: 98.0 },
  { noteIdx: 9, tag: 'Bb4', section: 'Finale Stamp', durationMs: 300, bassHz: 116.54, percAccent: true },
  { noteIdx: 10, tag: 'C5', section: 'Finale Stamp', durationMs: 300, bassHz: 130.81 },
  { noteIdx: 0, tag: 'G3', section: 'Finale Stamp', durationMs: 740, bassHz: 98.0, percAccent: true },
] as const;

let sharedCtx: AudioContext | null = null;
let bodyFilter: BiquadFilterNode | null = null;
let sparkleFilter: BiquadFilterNode | null = null;
let warmthFilter: BiquadFilterNode | null = null;
let compressor: DynamicsCompressorNode | null = null;
let masterGain: GainNode | null = null;
let listenersBound = false;
const bufferCache = new Map<number, AudioBuffer>();

function getAudioGraph() {
  if (typeof window === 'undefined') return null;
  if (!sharedCtx) {
    const AC =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    sharedCtx = new AC();

    bodyFilter = sharedCtx.createBiquadFilter();
    bodyFilter.type = 'peaking';
    bodyFilter.frequency.value = 215;
    bodyFilter.Q.value = 1.3;
    bodyFilter.gain.value = 4.2;

    sparkleFilter = sharedCtx.createBiquadFilter();
    sparkleFilter.type = 'highshelf';
    sparkleFilter.frequency.value = 2400;
    sparkleFilter.gain.value = 2.2;

    warmthFilter = sharedCtx.createBiquadFilter();
    warmthFilter.type = 'lowpass';
    warmthFilter.frequency.value = 4500;
    warmthFilter.Q.value = 0.68;

    compressor = sharedCtx.createDynamicsCompressor();
    compressor.threshold.value = -14;
    compressor.knee.value = 14;
    compressor.ratio.value = 4;
    compressor.attack.value = 0.004;
    compressor.release.value = 0.16;

    masterGain = sharedCtx.createGain();
    masterGain.gain.value = 0.46;

    bodyFilter.connect(sparkleFilter);
    sparkleFilter.connect(warmthFilter);
    warmthFilter.connect(compressor);
    compressor.connect(masterGain);
    masterGain.connect(sharedCtx.destination);
  }
  return { ctx: sharedCtx, input: bodyFilter! };
}

/** Pre-unlocks Web Audio cleanly on the user's very first pointer/key gesture anywhere on the page */
export function primeGuitarAudio() {
  if (typeof window === 'undefined' || listenersBound) return;
  listenersBound = true;
  const unlock = () => {
    const graph = getAudioGraph();
    if (graph && graph.ctx.state === 'suspended') {
      void graph.ctx.resume().catch(() => {});
    }
  };
  window.addEventListener('pointerdown', unlock, { passive: true });
  window.addEventListener('keydown', unlock, { passive: true });
  window.addEventListener('touchstart', unlock, { passive: true });
}

function getPluckedStringBuffer(ctx: AudioContext, freq: number): AudioBuffer {
  const key = Math.round(freq * 100);
  const cached = bufferCache.get(key);
  if (cached) return cached;

  const sampleRate = ctx.sampleRate;
  const durationSec = 1.75;
  const totalSamples = Math.floor(sampleRate * durationSec);
  const buffer = ctx.createBuffer(1, totalSamples, sampleRate);
  const out = buffer.getChannelData(0);

  const period = Math.max(2, Math.round(sampleRate / freq));
  const ring = new Float32Array(period);

  // Punchy spy-guitar pick attack (crisp nylon/steel blend)
  let prevNoise = 0;
  for (let i = 0; i < period; i++) {
    const white = Math.random() * 2 - 1;
    prevNoise = 0.68 * white + 0.32 * prevNoise;
    const fundamental = 0.24 * Math.sin((2 * Math.PI * i) / period);
    ring[i] = Math.max(-1, Math.min(1, prevNoise * 0.86 + fundamental));
  }

  const decay = freq < 160 ? 0.9974 : freq < 340 ? 0.9964 : 0.9952;
  let ptr = 0;
  for (let i = 0; i < totalSamples; i++) {
    const curr = ring[ptr];
    const next = ring[(ptr + 1) % period];
    const filtered = 0.5 * (curr + next) * decay;
    ring[ptr] = filtered;

    const envIn = i < 72 ? i / 72 : 1;
    const envOut = i > totalSamples - 2800 ? (totalSamples - i) / 2800 : 1;
    out[i] = curr * envIn * envOut;

    ptr = (ptr + 1) % period;
  }

  bufferCache.set(key, buffer);
  return buffer;
}

/** Plucks a Mission: Impossible acoustic guitar note mapped to chip index (0..11), with optional spy bass & rim pulse */
export function pluckMissionNote(index: number, bassHz?: number, percAccent = false) {
  const graph = getAudioGraph();
  if (!graph) return;
  const { ctx, input } = graph;

  const trigger = () => {
    if (ctx.state !== 'running') return;
    const now = ctx.currentTime;
    const note = MISSION_NOTES[index % MISSION_NOTES.length];

    // Main melody / riff string
    const melBuf = getPluckedStringBuffer(ctx, note.freq);
    const melSrc = ctx.createBufferSource();
    melSrc.buffer = melBuf;
    const melGain = ctx.createGain();
    melGain.gain.value = 0.84 + Math.random() * 0.08;
    melSrc.connect(melGain);
    melGain.connect(input);
    melSrc.start(now);

    // Deep spy bass octave pulse underneath
    if (bassHz) {
      const bassBuf = getPluckedStringBuffer(ctx, bassHz);
      const bassSrc = ctx.createBufferSource();
      bassSrc.buffer = bassBuf;
      const bassGain = ctx.createGain();
      bassGain.gain.value = 0.42;
      bassSrc.connect(bassGain);
      bassGain.connect(input);
      bassSrc.start(now);
    }

    // Subtle wooden guitar-body bongo knock on 5/4 spy downbeats
    if (percAccent) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(195, now);
      osc.frequency.exponentialRampToValueAtTime(76, now + 0.055);
      g.gain.setValueAtTime(0.16, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
      osc.connect(g);
      g.connect(input);
      osc.start(now);
      osc.stop(now + 0.08);
    }
  };

  if (ctx.state === 'suspended') {
    ctx.resume().then(trigger).catch(() => {});
  } else {
    trigger();
  }
}

/** Dramatic final G Minor spy chord stab (G2–D3–G3–Bb3–D4–G4) */
export function strumGmFinale() {
  const graph = getAudioGraph();
  if (!graph) return;
  const { ctx, input } = graph;
  if (ctx.state !== 'running') return;

  const now = ctx.currentTime;
  const freqs = [98.0, 146.83, 196.0, 233.08, 293.66, 392.0];
  freqs.forEach((f, idx) => {
    const buf = getPluckedStringBuffer(ctx, f);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const g = ctx.createGain();
    g.gain.value = 0.3;
    src.connect(g);
    g.connect(input);
    src.start(now + idx * 0.013);
  });
}

/** Subtle palm-muted acoustic string thud when clicking the wrong chip in Play Along mode */
export function playMutedThud() {
  const graph = getAudioGraph();
  if (!graph) return;
  const { ctx, input } = graph;
  if (ctx.state !== 'running') return;

  const now = ctx.currentTime;
  const bufLen = Math.floor(ctx.sampleRate * 0.07);
  const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < bufLen; i++) {
    const env = Math.pow(1 - i / bufLen, 2.6);
    data[i] = (Math.random() * 2 - 1) * env * 0.55;
  }

  const src = ctx.createBufferSource();
  src.buffer = buf;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = 260;
  filter.Q.value = 1.6;

  const gain = ctx.createGain();
  gain.gain.value = 0.42;

  src.connect(filter);
  filter.connect(gain);
  gain.connect(input);
  src.start(now);
}
