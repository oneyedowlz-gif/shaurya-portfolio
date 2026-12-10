// Authentic Karplus-Strong Physical Plucked Acoustic Guitar Synthesizer (Web Audio API)
// Tuned across a warm, harmonious 2-octave G Major / E Minor Acoustic Pentatonic scale
// so gliding across all 12 Software Expertise chips sounds like strumming a real acoustic guitar!

export const GUITAR_NOTES = [
  'G3',
  'A3',
  'B3',
  'D4',
  'E4',
  'G4',
  'A4',
  'B4',
  'D5',
  'E5',
  'G5',
  'A5',
] as const;

const GUITAR_SCALE_HZ = [
  196.0, // 01 After Effects — G3
  220.0, // 02 Premiere Pro  — A3
  246.94, // 03 Photoshop    — B3
  293.66, // 04 Illustrator  — D4
  329.63, // 05 Blender      — E4
  392.0, // 06 Figma         — G4
  440.0, // 07 Higgsfield    — A4
  493.88, // 08 Flow         — B4
  587.33, // 09 ChatGPT      — D5
  659.25, // 10 Claude       — E5
  783.99, // 11 Magnific     — G5
  880.0, // 12 Antigravity   — A5
] as const;

let sharedCtx: AudioContext | null = null;
let bodyFilter: BiquadFilterNode | null = null;
let warmthFilter: BiquadFilterNode | null = null;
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

    // Warm wooden acoustic guitar body resonance (~235Hz boost + silky low-pass rolloff)
    bodyFilter = sharedCtx.createBiquadFilter();
    bodyFilter.type = 'peaking';
    bodyFilter.frequency.value = 235;
    bodyFilter.Q.value = 1.4;
    bodyFilter.gain.value = 4.2;

    warmthFilter = sharedCtx.createBiquadFilter();
    warmthFilter.type = 'lowpass';
    warmthFilter.frequency.value = 3900;
    warmthFilter.Q.value = 0.7;

    masterGain = sharedCtx.createGain();
    masterGain.gain.value = 0.42;

    bodyFilter.connect(warmthFilter);
    warmthFilter.connect(masterGain);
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

/** Generates and caches a realistic 1.55s Karplus-Strong plucked acoustic guitar string AudioBuffer */
function getPluckedStringBuffer(ctx: AudioContext, freq: number): AudioBuffer {
  const key = Math.round(freq * 100);
  const cached = bufferCache.get(key);
  if (cached) return cached;

  const sampleRate = ctx.sampleRate;
  const durationSec = 1.55;
  const totalSamples = Math.floor(sampleRate * durationSec);
  const buffer = ctx.createBuffer(1, totalSamples, sampleRate);
  const out = buffer.getChannelData(0);

  const period = Math.max(2, Math.round(sampleRate / freq));
  const ring = new Float32Array(period);

  // Soft pick-exciter noise burst smoothed slightly (realistic nylon/warm-steel plectrum attack)
  let prevNoise = 0;
  for (let i = 0; i < period; i++) {
    const white = Math.random() * 2 - 1;
    // Slight low-pass smoothing for natural finger/pick warmth + gentle sine fundamental body
    prevNoise = 0.62 * white + 0.38 * prevNoise;
    const fundamental = 0.24 * Math.sin((2 * Math.PI * i) / period);
    ring[i] = Math.max(-1, Math.min(1, prevNoise * 0.86 + fundamental));
  }

  // Frequency-dependent decay so bass strings ring warmly and treble strings decay naturally
  const decay = freq < 320 ? 0.9964 : freq < 550 ? 0.9955 : 0.9942;
  let ptr = 0;
  for (let i = 0; i < totalSamples; i++) {
    const curr = ring[ptr];
    const next = ring[(ptr + 1) % period];
    // Classic Karplus-Strong damped low-pass string waveguide
    const filtered = 0.5 * (curr + next) * decay;
    ring[ptr] = filtered;

    // Gentle 2ms attack ramp to eliminate any digital click + smooth tail fade
    const envIn = i < 96 ? i / 96 : 1;
    const envOut = i > totalSamples - 2400 ? (totalSamples - i) / 2400 : 1;
    out[i] = curr * envIn * envOut;

    ptr = (ptr + 1) % period;
  }

  bufferCache.set(key, buffer);
  return buffer;
}

/** Plucks a realistic warm acoustic guitar note mapped to chip index (0..11) */
export function pluckGuitarString(index: number) {
  const graph = getAudioGraph();
  if (!graph) return;
  const { ctx, input } = graph;

  const trigger = () => {
    if (ctx.state !== 'running') return;
    const freq = GUITAR_SCALE_HZ[index % GUITAR_SCALE_HZ.length];
    const buf = getPluckedStringBuffer(ctx, freq);
    const src = ctx.createBufferSource();
    src.buffer = buf;

    // Tiny natural stereo/velocity nuance per pluck
    const noteGain = ctx.createGain();
    noteGain.gain.value = 0.78 + Math.random() * 0.14;
    src.connect(noteGain);
    noteGain.connect(input);
    src.start(ctx.currentTime);
  };

  if (ctx.state === 'suspended') {
    ctx.resume().then(trigger).catch(() => {});
  } else {
    trigger();
  }
}
