// Authentic Karplus-Strong Physical Plucked Acoustic Guitar Synthesizer (Web Audio API)
// Tuned to the exact 12-note A-Minor Spider-Man Theme fingerstyle guitar scale (A3..C5)
// so all 12 Software Expertise chips perform the classic 1967 Spider-Man Theme!

export interface SpiderNoteSpec {
  symbol: string;
  freq: number;
}

export const SPIDER_NOTES: readonly SpiderNoteSpec[] = [
  { symbol: 'A3', freq: 220.0 }, // 00 After Effects
  { symbol: 'B3', freq: 246.94 }, // 01 Premiere Pro
  { symbol: 'C4', freq: 261.63 }, // 02 Photoshop
  { symbol: 'D4', freq: 293.66 }, // 03 Illustrator
  { symbol: 'D#4', freq: 311.13 }, // 04 Blender
  { symbol: 'E4', freq: 329.63 }, // 05 Figma
  { symbol: 'F4', freq: 349.23 }, // 06 Higgsfield
  { symbol: 'G4', freq: 392.0 }, // 07 Flow
  { symbol: 'G#4', freq: 415.3 }, // 08 ChatGPT
  { symbol: 'A4', freq: 440.0 }, // 09 Claude
  { symbol: 'B4', freq: 493.88 }, // 10 Magnific
  { symbol: 'C5', freq: 523.25 }, // 11 Antigravity
] as const;

export interface SpiderSongStep {
  noteIdx: number;
  syllable: string;
  line: string;
  durationMs: number;
  /** Optional fingerstyle acoustic bass root (Hz) struck gently underneath the melody */
  bassHz?: number;
}

// Classic 1967 Spider-Man Theme melody in A Minor (exact phrasing & bluesy D#/G# swing)
export const SPIDERMAN_SONG: readonly SpiderSongStep[] = [
  // "Spider-Man, Spider-Man"
  { noteIdx: 0, syllable: 'Spi-', line: 'Spider-Man, Spider-Man', durationMs: 240, bassHz: 110.0 },
  { noteIdx: 2, syllable: 'der-', line: 'Spider-Man, Spider-Man', durationMs: 240 },
  { noteIdx: 5, syllable: 'Man,', line: 'Spider-Man, Spider-Man', durationMs: 520, bassHz: 164.81 },
  { noteIdx: 4, syllable: 'Spi-', line: 'Spider-Man, Spider-Man', durationMs: 240, bassHz: 110.0 },
  { noteIdx: 2, syllable: 'der-', line: 'Spider-Man, Spider-Man', durationMs: 240 },
  { noteIdx: 0, syllable: 'Man!', line: 'Spider-Man, Spider-Man', durationMs: 560, bassHz: 164.81 },

  // "Does whatever a spider can"
  { noteIdx: 0, syllable: 'Does', line: 'Does whatever a spider can', durationMs: 230, bassHz: 110.0 },
  { noteIdx: 2, syllable: 'what-', line: 'Does whatever a spider can', durationMs: 220 },
  { noteIdx: 5, syllable: 'ev-', line: 'Does whatever a spider can', durationMs: 240, bassHz: 164.81 },
  { noteIdx: 6, syllable: 'er', line: 'Does whatever a spider can', durationMs: 220 },
  { noteIdx: 5, syllable: 'a', line: 'Does whatever a spider can', durationMs: 220, bassHz: 110.0 },
  { noteIdx: 3, syllable: 'spi-', line: 'Does whatever a spider can', durationMs: 230 },
  { noteIdx: 2, syllable: 'der', line: 'Does whatever a spider can', durationMs: 230 },
  { noteIdx: 0, syllable: 'can.', line: 'Does whatever a spider can', durationMs: 600, bassHz: 110.0 },

  // "Spins a web, any size"
  { noteIdx: 3, syllable: 'Spins', line: 'Spins a web, any size', durationMs: 240, bassHz: 146.83 },
  { noteIdx: 6, syllable: 'a', line: 'Spins a web, any size', durationMs: 240 },
  { noteIdx: 9, syllable: 'web,', line: 'Spins a web, any size', durationMs: 520, bassHz: 110.0 },
  { noteIdx: 8, syllable: 'a-', line: 'Spins a web, any size', durationMs: 240, bassHz: 146.83 },
  { noteIdx: 6, syllable: 'ny', line: 'Spins a web, any size', durationMs: 240 },
  { noteIdx: 3, syllable: 'size,', line: 'Spins a web, any size', durationMs: 540, bassHz: 110.0 },

  // "Catches thieves, just like flies"
  { noteIdx: 0, syllable: 'Cat-', line: 'Catches thieves, just like flies', durationMs: 240, bassHz: 110.0 },
  { noteIdx: 2, syllable: 'ches', line: 'Catches thieves, just like flies', durationMs: 240 },
  { noteIdx: 5, syllable: 'thieves,', line: 'Catches thieves, just like flies', durationMs: 500, bassHz: 164.81 },
  { noteIdx: 4, syllable: 'just', line: 'Catches thieves, just like flies', durationMs: 240, bassHz: 110.0 },
  { noteIdx: 2, syllable: 'like', line: 'Catches thieves, just like flies', durationMs: 240 },
  { noteIdx: 0, syllable: 'flies.', line: 'Catches thieves, just like flies', durationMs: 540, bassHz: 164.81 },

  // "Look out! Here comes the Spider-Man!"
  { noteIdx: 6, syllable: 'Look', line: 'Look out! Here comes the Spider-Man!', durationMs: 280, bassHz: 87.31 },
  { noteIdx: 5, syllable: 'out!', line: 'Look out! Here comes the Spider-Man!', durationMs: 540, bassHz: 82.41 },
  { noteIdx: 5, syllable: 'Here', line: 'Look out! Here comes the Spider-Man!', durationMs: 220, bassHz: 164.81 },
  { noteIdx: 3, syllable: 'comes', line: 'Look out! Here comes the Spider-Man!', durationMs: 220 },
  { noteIdx: 2, syllable: 'the', line: 'Look out! Here comes the Spider-Man!', durationMs: 220, bassHz: 123.47 },
  { noteIdx: 1, syllable: 'Spi-', line: 'Look out! Here comes the Spider-Man!', durationMs: 220 },
  { noteIdx: 2, syllable: 'der-', line: 'Look out! Here comes the Spider-Man!', durationMs: 220 },
  { noteIdx: 0, syllable: 'Man!', line: 'Look out! Here comes the Spider-Man!', durationMs: 760, bassHz: 110.0 },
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
    bodyFilter.frequency.value = 225;
    bodyFilter.Q.value = 1.3;
    bodyFilter.gain.value = 4.0;

    sparkleFilter = sharedCtx.createBiquadFilter();
    sparkleFilter.type = 'highshelf';
    sparkleFilter.frequency.value = 2500;
    sparkleFilter.gain.value = 2.0;

    warmthFilter = sharedCtx.createBiquadFilter();
    warmthFilter.type = 'lowpass';
    warmthFilter.frequency.value = 4400;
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
  const durationSec = 1.65;
  const totalSamples = Math.floor(sampleRate * durationSec);
  const buffer = ctx.createBuffer(1, totalSamples, sampleRate);
  const out = buffer.getChannelData(0);

  const period = Math.max(2, Math.round(sampleRate / freq));
  const ring = new Float32Array(period);

  // Crisp fingerstyle acoustic pick attack
  let prevNoise = 0;
  for (let i = 0; i < period; i++) {
    const white = Math.random() * 2 - 1;
    prevNoise = 0.64 * white + 0.36 * prevNoise;
    const fundamental = 0.25 * Math.sin((2 * Math.PI * i) / period);
    ring[i] = Math.max(-1, Math.min(1, prevNoise * 0.85 + fundamental));
  }

  const decay = freq < 160 ? 0.9972 : freq < 340 ? 0.996 : 0.9948;
  let ptr = 0;
  for (let i = 0; i < totalSamples; i++) {
    const curr = ring[ptr];
    const next = ring[(ptr + 1) % period];
    const filtered = 0.5 * (curr + next) * decay;
    ring[ptr] = filtered;

    const envIn = i < 84 ? i / 84 : 1;
    const envOut = i > totalSamples - 2600 ? (totalSamples - i) / 2600 : 1;
    out[i] = curr * envIn * envOut;

    ptr = (ptr + 1) % period;
  }

  bufferCache.set(key, buffer);
  return buffer;
}

/** Plucks a Spider-Man acoustic guitar note mapped to chip index (0..11), with optional bass accompaniment */
export function pluckSpiderNote(index: number, bassHz?: number) {
  const graph = getAudioGraph();
  if (!graph) return;
  const { ctx, input } = graph;

  const trigger = () => {
    if (ctx.state !== 'running') return;
    const now = ctx.currentTime;
    const note = SPIDER_NOTES[index % SPIDER_NOTES.length];

    // Main melody string
    const melBuf = getPluckedStringBuffer(ctx, note.freq);
    const melSrc = ctx.createBufferSource();
    melSrc.buffer = melBuf;
    const melGain = ctx.createGain();
    melGain.gain.value = 0.82 + Math.random() * 0.08;
    melSrc.connect(melGain);
    melGain.connect(input);
    melSrc.start(now);

    // Optional warm acoustic bass thumb pluck underneath for full fingerstyle groove
    if (bassHz) {
      const bassBuf = getPluckedStringBuffer(ctx, bassHz);
      const bassSrc = ctx.createBufferSource();
      bassSrc.buffer = bassBuf;
      const bassGain = ctx.createGain();
      bassGain.gain.value = 0.36;
      bassSrc.connect(bassGain);
      bassGain.connect(input);
      bassSrc.start(now);
    }
  };

  if (ctx.state === 'suspended') {
    ctx.resume().then(trigger).catch(() => {});
  } else {
    trigger();
  }
}

/** Iconic dramatic A Minor acoustic chord strum at the finale ("...Spider-Man!") */
export function strumAmFinale() {
  const graph = getAudioGraph();
  if (!graph) return;
  const { ctx, input } = graph;
  if (ctx.state !== 'running') return;

  const now = ctx.currentTime;
  const freqs = [110.0, 164.81, 220.0, 261.63, 329.63, 440.0]; // A2 E3 A3 C4 E4 A4
  freqs.forEach((f, idx) => {
    const buf = getPluckedStringBuffer(ctx, f);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const g = ctx.createGain();
    g.gain.value = 0.28;
    src.connect(g);
    g.connect(input);
    src.start(now + idx * 0.014);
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
