// Authentic Karplus-Strong Physical Plucked Acoustic Guitar Chord Synthesizer (Web Audio API)
// Maps all 12 Software Expertise chips to iconic real open acoustic guitar chords
// with staggered pick downstroke strumming, warm wooden body resonance, and natural fret-switch damping.

export interface GuitarChordSpec {
  symbol: string;
  fullName: string;
  /** Standard guitar string pitches from lowest bass string to highest treble string (Hz) */
  freqs: readonly number[];
}

export const GUITAR_CHORDS: readonly GuitarChordSpec[] = [
  {
    // 01 After Effects — Open G Major (3-2-0-0-0-3): G2, B2, D3, G3, B3, G4
    symbol: 'G',
    fullName: 'G Major',
    freqs: [98.0, 123.47, 146.83, 196.0, 246.94, 392.0],
  },
  {
    // 02 Premiere Pro — Open E Minor (0-2-2-0-0-0): E2, B2, E3, G3, B3, E4
    symbol: 'Em',
    fullName: 'E Minor',
    freqs: [82.41, 123.47, 164.81, 196.0, 246.94, 329.63],
  },
  {
    // 03 Photoshop — Open C Major (x-3-2-0-1-0): C3, E3, G3, C4, E4
    symbol: 'C',
    fullName: 'C Major',
    freqs: [130.81, 164.81, 196.0, 261.63, 329.63],
  },
  {
    // 04 Illustrator — Open D Major (x-x-0-2-3-2): D3, A3, D4, F#4
    symbol: 'D',
    fullName: 'D Major',
    freqs: [146.83, 220.0, 293.66, 369.99],
  },
  {
    // 05 Blender — Open A Minor (x-0-2-2-1-0): A2, E3, A3, C4, E4
    symbol: 'Am',
    fullName: 'A Minor',
    freqs: [110.0, 164.81, 220.0, 261.63, 329.63],
  },
  {
    // 06 Figma — Acoustic F Major (1-3-3-2-1-1): F2, C3, F3, A3, C4, F4
    symbol: 'F',
    fullName: 'F Major',
    freqs: [87.31, 130.81, 174.61, 220.0, 261.63, 349.23],
  },
  {
    // 07 Higgsfield — B Minor (x-2-4-4-3-2): B2, F#3, B3, D4, F#4
    symbol: 'Bm',
    fullName: 'B Minor',
    freqs: [123.47, 185.0, 246.94, 293.66, 369.99],
  },
  {
    // 08 Flow — Open E Major (0-2-2-1-0-0): E2, B2, E3, G#3, B3, E4
    symbol: 'E',
    fullName: 'E Major',
    freqs: [82.41, 123.47, 164.81, 207.65, 246.94, 329.63],
  },
  {
    // 09 ChatGPT — Open A Major (x-0-2-2-2-0): A2, E3, A3, C#4, E4
    symbol: 'A',
    fullName: 'A Major',
    freqs: [110.0, 164.81, 220.0, 277.18, 329.63],
  },
  {
    // 10 Claude — Open D Minor (x-x-0-2-3-1): D3, A3, D4, F4
    symbol: 'Dm',
    fullName: 'D Minor',
    freqs: [146.83, 220.0, 293.66, 349.23],
  },
  {
    // 11 Magnific — Open Cadd9 (x-3-2-0-3-3): C3, E3, G3, D4, G4
    symbol: 'Cadd9',
    fullName: 'C add9',
    freqs: [130.81, 164.81, 196.0, 293.66, 392.0],
  },
  {
    // 12 Antigravity — Dreamy Gmaj7 (3-2-0-0-0-2): G2, B2, D3, G3, B3, F#4
    symbol: 'Gmaj7',
    fullName: 'G Major 7',
    freqs: [98.0, 123.47, 146.83, 196.0, 246.94, 369.99],
  },
] as const;

let sharedCtx: AudioContext | null = null;
let bodyFilter: BiquadFilterNode | null = null;
let sparkleFilter: BiquadFilterNode | null = null;
let warmthFilter: BiquadFilterNode | null = null;
let compressor: DynamicsCompressorNode | null = null;
let masterGain: GainNode | null = null;
let activeChordGain: GainNode | null = null;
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

    // Warm wooden acoustic guitar body resonance (~210Hz boost + gentle pick sparkle + silky top rolloff)
    bodyFilter = sharedCtx.createBiquadFilter();
    bodyFilter.type = 'peaking';
    bodyFilter.frequency.value = 210;
    bodyFilter.Q.value = 1.25;
    bodyFilter.gain.value = 3.8;

    sparkleFilter = sharedCtx.createBiquadFilter();
    sparkleFilter.type = 'highshelf';
    sparkleFilter.frequency.value = 2600;
    sparkleFilter.gain.value = 1.6;

    warmthFilter = sharedCtx.createBiquadFilter();
    warmthFilter.type = 'lowpass';
    warmthFilter.frequency.value = 4300;
    warmthFilter.Q.value = 0.65;

    // Gentle studio compressor so full 6-string chords ring richly without ever clipping
    compressor = sharedCtx.createDynamicsCompressor();
    compressor.threshold.value = -14;
    compressor.knee.value = 14;
    compressor.ratio.value = 4;
    compressor.attack.value = 0.004;
    compressor.release.value = 0.16;

    masterGain = sharedCtx.createGain();
    masterGain.gain.value = 0.44;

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

/** Generates and caches a realistic 2.1s Karplus-Strong plucked acoustic guitar string AudioBuffer */
function getPluckedStringBuffer(ctx: AudioContext, freq: number): AudioBuffer {
  const key = Math.round(freq * 100);
  const cached = bufferCache.get(key);
  if (cached) return cached;

  const sampleRate = ctx.sampleRate;
  const durationSec = 2.1;
  const totalSamples = Math.floor(sampleRate * durationSec);
  const buffer = ctx.createBuffer(1, totalSamples, sampleRate);
  const out = buffer.getChannelData(0);

  const period = Math.max(2, Math.round(sampleRate / freq));
  const ring = new Float32Array(period);

  // Soft pick-exciter noise burst smoothed slightly (realistic acoustic plectrum attack)
  let prevNoise = 0;
  for (let i = 0; i < period; i++) {
    const white = Math.random() * 2 - 1;
    prevNoise = 0.6 * white + 0.4 * prevNoise;
    const fundamental = 0.28 * Math.sin((2 * Math.PI * i) / period);
    ring[i] = Math.max(-1, Math.min(1, prevNoise * 0.82 + fundamental));
  }

  // Frequency-dependent damping so low bass strings sustain warmly and treble strings decay naturally
  const decay = freq < 140 ? 0.9978 : freq < 260 ? 0.9968 : 0.9956;
  let ptr = 0;
  for (let i = 0; i < totalSamples; i++) {
    const curr = ring[ptr];
    const next = ring[(ptr + 1) % period];
    const filtered = 0.5 * (curr + next) * decay;
    ring[ptr] = filtered;

    const envIn = i < 88 ? i / 88 : 1;
    const envOut = i > totalSamples - 3200 ? (totalSamples - i) / 3200 : 1;
    out[i] = curr * envIn * envOut;

    ptr = (ptr + 1) % period;
  }

  bufferCache.set(key, buffer);
  return buffer;
}

/** Strums a full, warm acoustic guitar chord mapped to chip index (0..11) */
export function strumGuitarChord(index: number) {
  const graph = getAudioGraph();
  if (!graph) return;
  const { ctx, input } = graph;

  const trigger = () => {
    if (ctx.state !== 'running') return;
    const now = ctx.currentTime;
    const chord = GUITAR_CHORDS[index % GUITAR_CHORDS.length];

    // Smoothly damp any ringing previous chord when switching chords (natural guitarist hand lift)
    if (activeChordGain) {
      const prev = activeChordGain;
      try {
        prev.gain.cancelScheduledValues(now);
        prev.gain.setTargetAtTime(0.0001, now, 0.042);
      } catch {
        // Ignore already-completed audio nodes
      }
    }

    const chordGain = ctx.createGain();
    chordGain.gain.setValueAtTime(1, now);
    chordGain.connect(input);
    activeChordGain = chordGain;

    const stringCount = chord.freqs.length;
    // Natural downstroke sweep across the strings (~13ms per string, ~65ms total)
    const strumSpacing = 0.0135;

    chord.freqs.forEach((freq, sIdx) => {
      const buf = getPluckedStringBuffer(ctx, freq);
      const src = ctx.createBufferSource();
      src.buffer = buf;

      // Balanced string mix: warm bass root + slightly brighter top shimmer
      const stringGain = ctx.createGain();
      const baseLevel = (sIdx === 0 ? 0.34 : 0.28) * (5 / Math.max(4, stringCount));
      const humanVelocity = 0.92 + Math.random() * 0.14;
      stringGain.gain.value = baseLevel * humanVelocity;

      src.connect(stringGain);
      stringGain.connect(chordGain);

      const jitter = Math.random() * 0.0028;
      src.start(now + sIdx * strumSpacing + jitter);
    });
  };

  if (ctx.state === 'suspended') {
    ctx.resume().then(trigger).catch(() => {});
  } else {
    trigger();
  }
}
