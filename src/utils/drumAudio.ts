// Studio-Grade Web Audio API 6-Piece Acoustic Drum Kit Synthesizer
// Mapped across the 6 "Skills & abilities" pills beside the 12 guitar chips:
// 0 Kick | 1 Snare | 2 Closed Hi-Hat | 3 Open Hi-Hat | 4 Floor Tom | 5 Crash Cymbal

let drumCtx: AudioContext | null = null;
let drumComp: DynamicsCompressorNode | null = null;
let drumMaster: GainNode | null = null;
let noiseBuffer: AudioBuffer | null = null;
let openHatGain: GainNode | null = null;
let listenersBound = false;

function getDrumGraph() {
  if (typeof window === 'undefined') return null;
  if (!drumCtx) {
    const AC =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    drumCtx = new AC();

    drumComp = drumCtx.createDynamicsCompressor();
    drumComp.threshold.value = -12;
    drumComp.knee.value = 10;
    drumComp.ratio.value = 4;
    drumComp.attack.value = 0.002;
    drumComp.release.value = 0.12;

    drumMaster = drumCtx.createGain();
    drumMaster.gain.value = 0.55;

    drumComp.connect(drumMaster);
    drumMaster.connect(drumCtx.destination);

    // Pre-generate a clean 1s white-noise buffer once for snare wires & cymbals
    const len = drumCtx.sampleRate;
    noiseBuffer = drumCtx.createBuffer(1, len, drumCtx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
  }

  return { ctx: drumCtx, dest: drumComp!, noise: noiseBuffer! };
}

/** Pre-unlocks drum AudioContext on first user gesture anywhere on the page */
export function primeDrumAudio() {
  if (typeof window === 'undefined' || listenersBound) return;
  listenersBound = true;
  const unlock = () => {
    const g = getDrumGraph();
    if (g && g.ctx.state === 'suspended') {
      void g.ctx.resume().catch(() => {});
    }
  };
  window.addEventListener('pointerdown', unlock, { passive: true });
  window.addEventListener('keydown', unlock, { passive: true });
  window.addEventListener('touchstart', unlock, { passive: true });
}

function triggerKick(ctx: AudioContext, dest: AudioNode, now: number) {
  // Deep punchy maple kick shell
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(152, now);
  osc.frequency.exponentialRampToValueAtTime(52, now + 0.065);
  osc.frequency.exponentialRampToValueAtTime(38, now + 0.24);

  gain.gain.setValueAtTime(0.95, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);

  osc.connect(gain);
  gain.connect(dest);
  osc.start(now);
  osc.stop(now + 0.3);

  // Subtle felt beater click
  const click = ctx.createOscillator();
  const clickGain = ctx.createGain();
  click.type = 'triangle';
  click.frequency.setValueAtTime(1250, now);
  click.frequency.exponentialRampToValueAtTime(180, now + 0.018);
  clickGain.gain.setValueAtTime(0.28, now);
  clickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.022);

  click.connect(clickGain);
  clickGain.connect(dest);
  click.start(now);
  click.stop(now + 0.028);
}

function triggerSnare(ctx: AudioContext, dest: AudioNode, noise: AudioBuffer, now: number) {
  // Snare wire burst
  const src = ctx.createBufferSource();
  src.buffer = noise;
  const hp = ctx.createBiquadFilter();
  hp.type = 'highpass';
  hp.frequency.value = 1350;
  const bp = ctx.createBiquadFilter();
  bp.type = 'peaking';
  bp.frequency.value = 3200;
  bp.gain.value = 3.5;

  const nGain = ctx.createGain();
  nGain.gain.setValueAtTime(0.62, now);
  nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.165);

  src.connect(hp);
  hp.connect(bp);
  bp.connect(nGain);
  nGain.connect(dest);
  src.start(now);
  src.stop(now + 0.18);

  // Crisp wood shell snap
  const body = ctx.createOscillator();
  const bGain = ctx.createGain();
  body.type = 'triangle';
  body.frequency.setValueAtTime(215, now);
  body.frequency.exponentialRampToValueAtTime(124, now + 0.065);
  bGain.gain.setValueAtTime(0.54, now);
  bGain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);

  body.connect(bGain);
  bGain.connect(dest);
  body.start(now);
  body.stop(now + 0.12);
}

function triggerHiHat(
  ctx: AudioContext,
  dest: AudioNode,
  noise: AudioBuffer,
  now: number,
  open: boolean,
) {
  // Choke any ringing open hi-hat when closed hat is struck
  if (!open && openHatGain) {
    try {
      openHatGain.gain.cancelScheduledValues(now);
      openHatGain.gain.setTargetAtTime(0.0001, now, 0.012);
    } catch {
      // Ignore finished nodes
    }
  }

  const dur = open ? 0.36 : 0.062;
  const src = ctx.createBufferSource();
  src.buffer = noise;

  const hp = ctx.createBiquadFilter();
  hp.type = 'highpass';
  hp.frequency.value = 6800;

  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.value = open ? 9200 : 10400;
  bp.Q.value = 0.85;

  const env = ctx.createGain();
  env.gain.setValueAtTime(open ? 0.36 : 0.34, now);
  env.gain.exponentialRampToValueAtTime(0.001, now + dur);

  src.connect(hp);
  hp.connect(bp);
  bp.connect(env);
  env.connect(dest);
  src.start(now);
  src.stop(now + dur + 0.02);

  if (open) {
    openHatGain = env;
  }
}

function triggerTom(ctx: AudioContext, dest: AudioNode, now: number) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(182, now);
  osc.frequency.exponentialRampToValueAtTime(86, now + 0.22);

  gain.gain.setValueAtTime(0.75, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

  osc.connect(gain);
  gain.connect(dest);
  osc.start(now);
  osc.stop(now + 0.32);

  // Stick head transient
  const atk = ctx.createOscillator();
  const atkGain = ctx.createGain();
  atk.type = 'triangle';
  atk.frequency.setValueAtTime(420, now);
  atk.frequency.exponentialRampToValueAtTime(160, now + 0.024);
  atkGain.gain.setValueAtTime(0.24, now);
  atkGain.gain.exponentialRampToValueAtTime(0.001, now + 0.03);

  atk.connect(atkGain);
  atkGain.connect(dest);
  atk.start(now);
  atk.stop(now + 0.035);
}

function triggerCrash(ctx: AudioContext, dest: AudioNode, noise: AudioBuffer, now: number) {
  const src = ctx.createBufferSource();
  src.buffer = noise;

  const hp = ctx.createBiquadFilter();
  hp.type = 'highpass';
  hp.frequency.value = 4400;

  const peak = ctx.createBiquadFilter();
  peak.type = 'peaking';
  peak.frequency.value = 7200;
  peak.Q.value = 1.1;
  peak.gain.value = 4.5;

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.38, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.85);

  src.connect(hp);
  hp.connect(peak);
  peak.connect(gain);
  gain.connect(dest);
  src.start(now);
  src.stop(now + 0.88);
}

/** Triggers one of 6 acoustic drum kit pieces mapped to Skills pill index (0..5) */
export function hitDrumPiece(index: number) {
  const graph = getDrumGraph();
  if (!graph) return;
  const { ctx, dest, noise } = graph;

  const trigger = () => {
    if (ctx.state !== 'running') return;
    const now = ctx.currentTime;
    switch (index % 6) {
      case 0:
        triggerKick(ctx, dest, now);
        break;
      case 1:
        triggerSnare(ctx, dest, noise, now);
        break;
      case 2:
        triggerHiHat(ctx, dest, noise, now, false);
        break;
      case 3:
        triggerHiHat(ctx, dest, noise, now, true);
        break;
      case 4:
        triggerTom(ctx, dest, now);
        break;
      default:
        triggerCrash(ctx, dest, noise, now);
        break;
    }
  };

  if (ctx.state === 'suspended') {
    ctx.resume().then(trigger).catch(() => {});
  } else {
    trigger();
  }
}
