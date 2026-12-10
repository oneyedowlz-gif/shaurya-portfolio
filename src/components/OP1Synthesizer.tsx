import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type WheelEvent } from 'react';

interface OP1SynthesizerProps {
  focused: boolean;
  onToggleFocus: () => void;
  shadeMode?: 1 | 2 | 3 | 4;
}

type EngineMode = 'SYNTH' | 'BELL' | 'PULSE' | 'DRUM';
type KnobKey = 'blue' | 'green' | 'grey' | 'red';

interface KeySpec {
  id: string;
  note: string;
  freq: number;
  isBlack: boolean;
  kbd: string;
  whiteIndex?: number;
  drumName?: string;
}

const WHITE_KEYS: KeySpec[] = [
  { id: 'F3', note: 'F3', freq: 174.61, isBlack: false, kbd: 'z', drumName: 'KICK' },
  { id: 'G3', note: 'G3', freq: 196.0, isBlack: false, kbd: 'x', drumName: 'SUB' },
  { id: 'A3', note: 'A3', freq: 220.0, isBlack: false, kbd: 'c', drumName: 'SNARE' },
  { id: 'B3', note: 'B3', freq: 246.94, isBlack: false, kbd: 'v', drumName: 'CLAP' },
  { id: 'C4', note: 'C4', freq: 261.63, isBlack: false, kbd: 'a', drumName: 'CHAT' },
  { id: 'D4', note: 'D4', freq: 293.66, isBlack: false, kbd: 's', drumName: 'OHAT' },
  { id: 'E4', note: 'E4', freq: 329.63, isBlack: false, kbd: 'd', drumName: 'RIM' },
  { id: 'F4', note: 'F4', freq: 349.23, isBlack: false, kbd: 'f', drumName: 'TOM1' },
  { id: 'G4', note: 'G4', freq: 392.0, isBlack: false, kbd: 'g', drumName: 'TOM2' },
  { id: 'A4', note: 'A4', freq: 440.0, isBlack: false, kbd: 'h', drumName: 'PERC' },
  { id: 'B4', note: 'B4', freq: 493.88, isBlack: false, kbd: 'j', drumName: 'SHKR' },
  { id: 'C5', note: 'C5', freq: 523.25, isBlack: false, kbd: 'k', drumName: 'BELL' },
  { id: 'D5', note: 'D5', freq: 587.33, isBlack: false, kbd: 'l', drumName: 'ZAP' },
  { id: 'E5', note: 'E5', freq: 659.25, isBlack: false, kbd: ';', drumName: 'PING' },
];

const BLACK_KEYS: KeySpec[] = [
  { id: 'F#3', note: 'F#3', freq: 185.0, isBlack: true, kbd: '1', whiteIndex: 0.5, drumName: 'KICK2' },
  { id: 'G#3', note: 'G#3', freq: 207.65, isBlack: true, kbd: '2', whiteIndex: 1.5, drumName: 'LO-TM' },
  { id: 'A#3', note: 'A#3', freq: 233.08, isBlack: true, kbd: '3', whiteIndex: 2.5, drumName: 'SNAP' },
  { id: 'C#4', note: 'C#4', freq: 277.18, isBlack: true, kbd: 'w', whiteIndex: 4.5, drumName: 'CH2' },
  { id: 'D#4', note: 'D#4', freq: 311.13, isBlack: true, kbd: 'e', whiteIndex: 5.5, drumName: 'CRASH' },
  { id: 'F#4', note: 'F#4', freq: 369.99, isBlack: true, kbd: 't', whiteIndex: 7.5, drumName: 'COWB' },
  { id: 'G#4', note: 'G#4', freq: 415.3, isBlack: true, kbd: 'y', whiteIndex: 8.5, drumName: 'CLAV' },
  { id: 'A#4', note: 'A#4', freq: 466.16, isBlack: true, kbd: 'u', whiteIndex: 9.5, drumName: 'BLIP' },
  { id: 'C#5', note: 'C#5', freq: 554.37, isBlack: true, kbd: 'o', whiteIndex: 11.5, drumName: 'CHIME' },
  { id: 'D#5', note: 'D#5', freq: 622.25, isBlack: true, kbd: 'p', whiteIndex: 12.5, drumName: 'SPARK' },
];

const ALL_KEYS = [...WHITE_KEYS, ...BLACK_KEYS];
const DEMO_LOOP = ['C4', 'E4', 'G4', 'B4', 'A4', 'E4', 'F4', 'A4', 'C5', 'G4', 'D4', 'F#4'];

const KNOB_META: { key: KnobKey; label: string; color: string; rim: string; glow: string }[] = [
  { key: 'blue', label: 'CUT', color: '#2458e6', rim: '#60a5fa', glow: 'rgba(37,99,235,0.45)' },
  { key: 'green', label: 'REL', color: '#1a9e48', rim: '#4ade80', glow: 'rgba(22,163,74,0.45)' },
  { key: 'grey', label: 'DET', color: '#52525b', rim: '#a1a1aa', glow: 'rgba(82,82,91,0.4)' },
  { key: 'red', label: 'ECH', color: '#d93226', rim: '#f87171', glow: 'rgba(220,38,38,0.45)' },
];

interface FloatingNote {
  id: number;
  label: string;
  leftPct: number;
  color: string;
}

const NOTE_COLORS = ['#38bdf8', '#60a5fa', '#a78bfa', '#4ade80', '#f87171'];

export function OP1Synthesizer({ focused, onToggleFocus, shadeMode = 1 }: OP1SynthesizerProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const sheenRef = useRef<HTMLDivElement | null>(null);
  const oledCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const loopTimerRef = useRef<ReturnType<typeof setInterval> | undefined>(undefined);
  const isPointerDownRef = useRef(false);
  const draggingKnobRef = useRef<{ key: KnobKey; startY: number; startVal: number } | null>(null);
  const noteIdRef = useRef(0);

  const [engine, setEngine] = useState<EngineMode>('SYNTH');
  const [octave, setOctave] = useState<number>(0);
  const [activeKeys, setActiveKeys] = useState<Set<string>>(() => new Set());
  const [lastNote, setLastNote] = useState<string>('READY');
  const [isPlayingDemo, setIsPlayingDemo] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [reelAngle, setReelAngle] = useState(0);
  const [hoveredKeyId, setHoveredKeyId] = useState<string | null>(null);
  const [floatingNotes, setFloatingNotes] = useState<FloatingNote[]>([]);

  const [knobs, setKnobs] = useState<Record<KnobKey, number>>({
    blue: 68,
    green: 48,
    grey: 35,
    red: 42,
  });

  const knobsRef = useRef(knobs);
  const engineRef = useRef(engine);
  const octaveRef = useRef(octave);

  useEffect(() => {
    knobsRef.current = knobs;
  }, [knobs]);
  useEffect(() => {
    engineRef.current = engine;
  }, [engine]);
  useEffect(() => {
    octaveRef.current = octave;
  }, [octave]);

  // Global pointer-up listener for silky drag-across-keys glissando & vertical knob dragging
  useEffect(() => {
    const handlePointerUp = () => {
      isPointerDownRef.current = false;
      draggingKnobRef.current = null;
    };
    const handlePointerMove = (e: PointerEvent) => {
      const drag = draggingKnobRef.current;
      if (!drag) return;
      const dy = drag.startY - e.clientY;
      const nextVal = Math.max(0, Math.min(100, Math.round(drag.startVal + dy * 0.75)));
      setKnobs((prev) => ({ ...prev, [drag.key]: nextVal }));
      setLastNote(`${drag.key.toUpperCase()} ${nextVal}%`);
    };

    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    return () => {
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointermove', handlePointerMove);
    };
  }, []);

  const getAudioOutput = useCallback(() => {
    if (!audioCtxRef.current) {
      const AudioContextCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioContextCtor();
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 128;
      analyser.smoothingTimeConstant = 0.78;
      analyser.connect(ctx.destination);
      audioCtxRef.current = ctx;
      analyserRef.current = analyser;
    }
    if (audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume().catch(() => {});
    }
    return { ctx: audioCtxRef.current, dest: analyserRef.current ?? audioCtxRef.current.destination };
  }, []);

  const playSound = useCallback(
    (key: KeySpec) => {
      const { ctx, dest } = getAudioOutput();
      const now = ctx.currentTime;
      const { blue, green, grey, red } = knobsRef.current;
      const mode = engineRef.current;

      setLastNote(mode === 'DRUM' ? key.drumName ?? key.note : key.note);

      if (mode === 'DRUM') {
        const idx = ALL_KEYS.findIndex((k) => k.id === key.id);
        const master = ctx.createGain();
        master.gain.setValueAtTime(0.32, now);
        master.connect(dest);

        if (idx % 4 === 0) {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(145, now);
          osc.frequency.exponentialRampToValueAtTime(42, now + 0.14);
          g.gain.setValueAtTime(0.95, now);
          g.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
          osc.connect(g).connect(master);
          osc.start(now);
          osc.stop(now + 0.26);
        } else if (idx % 4 === 2) {
          const buf = ctx.createBuffer(1, ctx.sampleRate * 0.18, ctx.sampleRate);
          const data = buf.getChannelData(0);
          for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
          const noise = ctx.createBufferSource();
          noise.buffer = buf;
          const filter = ctx.createBiquadFilter();
          filter.type = 'bandpass';
          filter.frequency.value = 1400 + blue * 18;
          const g = ctx.createGain();
          g.gain.setValueAtTime(0.65, now);
          g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
          noise.connect(filter).connect(g).connect(master);
          noise.start(now);
        } else {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = idx % 2 === 0 ? 'triangle' : 'square';
          osc.frequency.setValueAtTime(320 + idx * 55, now);
          osc.frequency.exponentialRampToValueAtTime(120 + idx * 20, now + 0.09);
          g.gain.setValueAtTime(0.42, now);
          g.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
          osc.connect(g).connect(master);
          osc.start(now);
          osc.stop(now + 0.12);
        }
        return;
      }

      const freq = key.freq * Math.pow(2, octaveRef.current);
      const release = 0.18 + (green / 100) * 1.15;
      const cutoff = 420 + (blue / 100) * 6200;
      const detune = (grey / 100) * 18;
      const echoWet = (red / 100) * 0.38;

      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const amp = ctx.createGain();

      if (mode === 'SYNTH') {
        osc1.type = 'sawtooth';
        osc2.type = 'triangle';
      } else if (mode === 'BELL') {
        osc1.type = 'sine';
        osc2.type = 'triangle';
        osc2.frequency.setValueAtTime(freq * 2, now);
      } else {
        osc1.type = 'square';
        osc2.type = 'sawtooth';
      }

      osc1.frequency.setValueAtTime(freq, now);
      if (mode !== 'BELL') {
        osc2.frequency.setValueAtTime(freq, now);
      }
      osc1.detune.setValueAtTime(-detune, now);
      osc2.detune.setValueAtTime(detune, now);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(Math.min(12000, cutoff * 1.4), now);
      filter.frequency.exponentialRampToValueAtTime(cutoff, now + 0.18);
      filter.Q.setValueAtTime(2.6, now);

      amp.gain.setValueAtTime(0.001, now);
      amp.gain.linearRampToValueAtTime(0.18, now + 0.015);
      amp.gain.exponentialRampToValueAtTime(0.0008, now + release);

      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(amp);
      amp.connect(dest);

      if (echoWet > 0.04) {
        const delay = ctx.createDelay();
        delay.delayTime.setValueAtTime(0.24, now);
        const fb = ctx.createGain();
        fb.gain.setValueAtTime(echoWet, now);
        amp.connect(delay);
        delay.connect(fb);
        fb.connect(dest);
      }

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + release + 0.08);
      osc2.stop(now + release + 0.08);
    },
    [getAudioOutput]
  );

  const pressKey = useCallback(
    (key: KeySpec, silent = false) => {
      setActiveKeys((prev) => {
        const next = new Set(prev);
        next.add(key.id);
        return next;
      });
      if (!silent) {
        playSound(key);
        const whiteIdx = key.isBlack
          ? (key.whiteIndex ?? 4) + 0.5
          : WHITE_KEYS.findIndex((k) => k.id === key.id) + 0.5;
        const leftPct = Math.max(5, Math.min(95, (whiteIdx / WHITE_KEYS.length) * 100));
        const nid = ++noteIdRef.current;
        const symbol = nid % 2 === 0 ? '♪' : '♫';
        const label = `${symbol} ${engineRef.current === 'DRUM' ? key.drumName ?? key.note : key.note}`;
        setFloatingNotes((prev) => [
          ...prev.slice(-10),
          { id: nid, label, leftPct, color: NOTE_COLORS[nid % NOTE_COLORS.length] },
        ]);
        window.setTimeout(() => {
          setFloatingNotes((prev) => prev.filter((n) => n.id !== nid));
        }, 960);
      }
      window.setTimeout(() => {
        setActiveKeys((prev) => {
          const next = new Set(prev);
          next.delete(key.id);
          return next;
        });
      }, 220);
    },
    [playSound]
  );

  // Computer keyboard playback when OP-1 is in front
  useEffect(() => {
    if (!focused) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      if (e.key === 'Escape') {
        onToggleFocus();
        return;
      }
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA'].includes(target.tagName)) return;
      const lower = e.key.toLowerCase();
      const matched = ALL_KEYS.find((k) => k.kbd === lower);
      if (matched) {
        e.preventDefault();
        pressKey(matched);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [focused, onToggleFocus, pressKey]);

  // Built-in Demo Tape Loop Playback (`▶`) + gentle silent ambient animation in background
  useEffect(() => {
    if (loopTimerRef.current !== undefined) {
      clearInterval(loopTimerRef.current);
      loopTimerRef.current = undefined;
    }

    if (isPlayingDemo) {
      let step = 0;
      loopTimerRef.current = setInterval(() => {
        const noteId = DEMO_LOOP[step % DEMO_LOOP.length];
        const found = ALL_KEYS.find((k) => k.id === noteId);
        if (found) pressKey(found, false);
        step += 1;
      }, 290);
    } else if (!focused) {
      let step = 0;
      loopTimerRef.current = setInterval(() => {
        const noteId = DEMO_LOOP[step % DEMO_LOOP.length];
        const found = ALL_KEYS.find((k) => k.id === noteId);
        if (found) pressKey(found, true);
        step += 1;
      }, 650);
    }

    return () => {
      if (loopTimerRef.current !== undefined) {
        clearInterval(loopTimerRef.current);
        loopTimerRef.current = undefined;
      }
    };
  }, [isPlayingDemo, focused, pressKey]);

  // High-quality 3D perspective studio tilt + metallic aluminum specular sheen tracking mouse
  useEffect(() => {
    let rafId = 0;
    let targetX = 0;
    let targetY = 0;
    let curX = 0;
    let curY = 0;

    const handleMove = (e: MouseEvent) => {
      targetX = (e.clientX / window.innerWidth - 0.5) * 2;
      targetY = (e.clientY / window.innerHeight - 0.5) * 2;
    };

    const tick = (now: number) => {
      curX += (targetX - curX) * 0.065;
      curY += (targetY - curY) * 0.065;

      if (stageRef.current) {
        if (focused) {
          // Crisp ergonomic studio 3D angle showing machined aluminum thickness & extruded key depth
          const rx = 18 - curY * 5.5;
          const ry = curX * 7.5;
          const floatY = Math.sin(now * 0.0011) * 3;
          stageRef.current.style.transform = `translate3d(0, ${floatY.toFixed(1)}px, 40px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) rotateZ(0deg) scale(1)`;
        } else {
          // Dramatic tilted floating 3D background posture
          const floatY = Math.sin(now * 0.00085) * 9;
          const rx = 42 - curY * 4 + Math.sin(now * 0.00055) * 1.4;
          const ry = -14 + curX * 5;
          const rz = -15 + Math.cos(now * 0.0005) * 1.2;
          stageRef.current.style.transform = `translate3d(0, ${floatY.toFixed(1)}px, -60px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg) scale(0.98)`;
        }
      }

      if (sheenRef.current) {
        const sx = 50 + curX * 36;
        const sy = 38 + curY * 28;
        sheenRef.current.style.background = `radial-gradient(ellipse 60% 55% at ${sx.toFixed(1)}% ${sy.toFixed(1)}%, rgba(255,255,255,0.48) 0%, rgba(255,255,255,0.12) 45%, transparent 75%)`;
      }

      if (isPlayingDemo || !focused) {
        setReelAngle((now * (isPlayingDemo ? 0.14 : 0.035)) % 360);
      }

      // Draw live Web Audio Oscilloscope inside the OP-1 glass OLED screen
      const oled = oledCanvasRef.current;
      if (oled) {
        const octx = oled.getContext('2d');
        if (octx) {
          const ow = oled.width;
          const oh = oled.height;
          octx.clearRect(0, 0, ow, oh);
          octx.beginPath();
          const analyser = analyserRef.current;
          if (analyser) {
            const buf = new Uint8Array(analyser.frequencyBinCount);
            analyser.getByteTimeDomainData(buf);
            for (let i = 0; i < buf.length; i++) {
              const x = (i / (buf.length - 1)) * ow;
              const v = (buf[i] - 128) / 128;
              const y = oh / 2 + v * (oh * 0.44);
              if (i === 0) octx.moveTo(x, y);
              else octx.lineTo(x, y);
            }
          } else {
            for (let i = 0; i <= 32; i++) {
              const x = (i / 32) * ow;
              const y = oh / 2 + Math.sin(i * 0.45 + now * 0.004) * 2.2;
              if (i === 0) octx.moveTo(x, y);
              else octx.lineTo(x, y);
            }
          }
          octx.strokeStyle = '#38bdf8';
          octx.lineWidth = 1.8;
          octx.shadowColor = '#38bdf8';
          octx.shadowBlur = 5;
          octx.stroke();
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener('mousemove', handleMove, { passive: true });
    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.removeEventListener('mousemove', handleMove);
      window.cancelAnimationFrame(rafId);
    };
  }, [focused, isPlayingDemo]);

  const handleKnobPointerDown = (key: KnobKey, e: ReactPointerEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    draggingKnobRef.current = { key, startY: e.clientY, startVal: knobs[key] };
  };

  const handleKnobClick = (key: KnobKey) => {
    setKnobs((prev) => {
      const next = (prev[key] + 15) % 105;
      setLastNote(`${key.toUpperCase()} ${next}%`);
      return { ...prev, [key]: next };
    });
  };

  const handleKnobWheel = (key: KnobKey, e: WheelEvent<HTMLButtonElement>) => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 6 : -6;
    setKnobs((prev) => {
      const next = Math.max(0, Math.min(100, prev[key] + delta));
      setLastNote(`${key.toUpperCase()} ${next}%`);
      return { ...prev, [key]: next };
    });
  };

  // True 3D slab depth in pixels
  const DEPTH = 22;

  return (
    <div
      className={`absolute inset-0 flex items-center justify-center overflow-hidden transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        focused ? 'z-20 pointer-events-auto' : 'z-0 pointer-events-none'
      }`}
    >
      {/* Subtle studio lighting backdrop when OP-1 is in front */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 transition-all duration-700 ${
          focused && shadeMode === 4 ? 'backdrop-blur-md' : ''
        }`}
        style={{
          opacity: focused ? (shadeMode === 4 ? 1 : 0.92) : shadeMode === 1 || shadeMode === 3 ? 0 : 0.7,
          background: focused
            ? shadeMode === 4
              ? 'radial-gradient(ellipse 78% 68% at 50% 48%, rgba(16,18,24,0.72) 0%, rgba(6,8,12,0.84) 76%)'
              : 'radial-gradient(ellipse 75% 65% at 50% 48%, rgba(241,245,249,0.72) 0%, rgba(255,255,255,0.88) 70%)'
            : 'radial-gradient(circle at 65% 42%, rgba(226,232,240,0.42) 0%, rgba(255,255,255,0.92) 78%)',
        }}
      />

      {/* 3D Perspective Hardware Stage */}
      <div
        className="relative flex w-full flex-col items-center justify-center px-4"
        style={{ perspective: '1350px' }}
      >
        <div
          ref={stageRef}
          className="relative select-none will-change-transform"
          style={{
            transformStyle: 'preserve-3d',
            opacity: focused ? 1 : shadeMode === 3 ? 0.28 : shadeMode === 1 || shadeMode === 2 ? 0.25 : 0.2,
            transition: 'opacity 550ms ease',
            width: 'min(94vw, 980px)',
          }}
        >
          {/* Grounded Studio Contact Ambient Occlusion Shadow beneath the 3D slab */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-4 -bottom-6 h-12 rounded-[26px]"
            style={{
              background: 'rgba(15, 23, 42, 0.34)',
              filter: 'blur(26px)',
              transform: `translateZ(-${DEPTH + 14}px) scaleX(0.96)`,
              opacity: focused ? 0.85 : 0.45,
            }}
          />

          {/* === SEAMLESS 14-LAYER CNC-MILLED ROUNDED ALUMINUM UNIBODY (zero protruding corner edges) === */}
          {Array.from({ length: 14 }, (_, i) => {
            const z = -((14 - i) * (DEPTH / 14));
            const t = i / 13;
            const lumTop = Math.round(126 + t * 88);
            const lumBot = Math.round(112 + t * 86);
            const inset = i === 0 ? 1.5 : i === 1 ? 0.75 : 0;
            return (
              <div
                key={i}
                aria-hidden="true"
                className="pointer-events-none absolute rounded-[20px]"
                style={{
                  inset: `${inset}px`,
                  transform: `translateZ(${z.toFixed(2)}px)`,
                  background: `linear-gradient(180deg, rgb(${lumTop},${lumTop + 3},${lumTop + 7}) 0%, rgb(${lumBot},${lumBot + 3},${lumBot + 7}) 100%)`,
                  boxShadow: i === 0 ? '0 8px 18px rgba(15,23,42,0.28)' : undefined,
                }}
              />
            );
          })}

          {/* Flush Hardware Engraving & Rubber Feet on Front Rim */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-[24px] bottom-0 left-[24px] flex items-center justify-between px-6"
            style={{
              height: `${DEPTH}px`,
              transformOrigin: 'bottom center',
              transform: 'rotateX(90deg)',
            }}
          >
            <span className="h-1.5 w-8 rounded-full bg-black/35" />
            <span className="font-mono text-[8px] tracking-[0.28em] text-black/45">
              TEENAGE ENGINEERING · OP-1 FIELD
            </span>
            <span className="h-1.5 w-8 rounded-full bg-black/35" />
          </div>

          {/* === TOP MACHINED BRUSHED ANODIZED ALUMINUM FACE === */}
          <div
            className="relative rounded-[20px] p-3.5 sm:p-4"
            style={{
              transformStyle: 'preserve-3d',
              background:
                'linear-gradient(175deg, #eceef1 0%, #dcdfe4 44%, #cfd3da 100%)',
              border: '1.5px solid rgba(255, 255, 255, 0.95)',
              boxShadow:
                'inset 0 2px 3px rgba(255,255,255,0.95), inset 0 -2px 6px rgba(15,23,42,0.12)',
            }}
          >
            {/* Dynamic Mouse-Tracking Brushed Aluminum Specular Sheen */}
            <div
              ref={sheenRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-10 rounded-[20px] mix-blend-soft-light"
            />

            <div className="relative z-20 flex items-stretch gap-2.5" style={{ transformStyle: 'preserve-3d' }}>
              {/* Main OP-1 Grid Deck */}
              <div className="flex flex-1 flex-col gap-2" style={{ transformStyle: 'preserve-3d' }}>
                {/* TOP ROW: Speaker Grille + Volume + Glass OLED Screen + 4 Extruded 3D Color Knobs + Mode Keys */}
                <div className="grid grid-cols-12 gap-1.5" style={{ transformStyle: 'preserve-3d' }}>
                  {/* Machined Perforated Speaker Grille */}
                  <div className="col-span-2 flex items-center justify-center rounded-lg border border-black/12 bg-[#d5d9df] p-2 shadow-[inset_0_2px_6px_rgba(0,0,0,0.16)]">
                    <div className="grid grid-cols-7 gap-[3px]">
                      {Array.from({ length: 49 }, (_, i) => {
                        const r = Math.floor(i / 7) - 3;
                        const c = (i % 7) - 3;
                        const inside = r * r + c * c <= 10.5;
                        return (
                          <span
                            key={i}
                            className="h-[3.5px] w-[3.5px] rounded-full"
                            style={{
                              backgroundColor: inside ? '#141417' : 'transparent',
                              boxShadow: inside ? 'inset 0 1px 1px rgba(0,0,0,0.9)' : 'none',
                            }}
                          />
                        );
                      })}
                    </div>
                  </div>

                  {/* Volume Knob + Synth Quick Button */}
                  <div className="col-span-1 flex flex-col justify-between gap-1.5" style={{ transformStyle: 'preserve-3d' }}>
                    <div className="flex flex-1 items-center justify-center rounded-lg border border-black/12 bg-[#dfe2e7] shadow-[inset_0_2px_4px_rgba(0,0,0,0.1)]">
                      <span
                        className="h-6 w-6 rounded-full border border-black/20 bg-gradient-to-br from-white via-[#e2e8f0] to-[#94a3b8]"
                        style={{
                          transform: 'translateZ(7px)',
                          boxShadow: '0 4px 6px rgba(0,0,0,0.28), inset 0 1px 2px #fff',
                        }}
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setEngine('SYNTH');
                        setLastNote('SYNTH');
                      }}
                      title="Warm Polysynth"
                      className="flex flex-1 cursor-pointer items-center justify-center rounded-lg border border-black/15 bg-gradient-to-b from-[#f8f9fb] to-[#e5e7eb] text-[10px] font-bold text-[#18181b] shadow-[0_3px_0_#b2b7c0,inset_0_1px_1px_#fff] transition-all hover:from-white active:translate-y-[2px] active:shadow-[0_1px_0_#b2b7c0]"
                    >
                      &#x1F4AC;
                    </button>
                  </div>

                  {/* Recessed Laminated Glass OLED Screen */}
                  <div className="col-span-4 relative flex flex-col justify-between overflow-hidden rounded-lg border-2 border-[#18181b] bg-[#07080a] px-3 py-2 text-white shadow-[inset_0_4px_14px_rgba(0,0,0,0.98),0_1px_0_rgba(255,255,255,0.65)]">
                    {/* Subtle diagonal OLED glass reflection */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0"
                      style={{
                        background:
                          'linear-gradient(125deg, rgba(255,255,255,0.12) 0%, rgba(255,255,255,0.03) 34%, transparent 35%)',
                      }}
                    />
                    <div className="relative z-10 flex items-center justify-between font-mono text-[10px] tracking-wider">
                      <span className="text-[#f87171]">
                        {isPlayingDemo
                          ? 'PLAY ● TAPE'
                          : `${engine} · OCT ${octave >= 0 ? `+${octave}` : octave}`}
                      </span>
                      <span className="text-[#38bdf8]">{lastNote}</span>
                    </div>

                    {/* Dual Spinning Tape Reels */}
                    <div className="relative z-10 my-1 flex items-center justify-around">
                      {[0, 1].map((reelIdx) => (
                        <svg
                          key={reelIdx}
                          viewBox="0 0 36 36"
                          className="h-9 w-9"
                          style={{
                            transform: `rotate(${reelAngle + reelIdx * 40}deg)`,
                          }}
                        >
                          <circle cx="18" cy="18" r="15" stroke="#52525b" strokeWidth="1.2" fill="none" />
                          <circle cx="18" cy="18" r="9.2" stroke="#a1a1aa" strokeWidth="1" fill="none" />
                          <circle cx="18" cy="18" r="3" fill="#e4e4e7" />
                          <line x1="18" y1="6" x2="18" y2="12" stroke="#e4e4e7" strokeWidth="1.4" />
                          <line x1="8" y1="24" x2="13" y2="21" stroke="#e4e4e7" strokeWidth="1.4" />
                          <line x1="28" y1="24" x2="23" y2="21" stroke="#e4e4e7" strokeWidth="1.4" />
                        </svg>
                      ))}
                    </div>

                    {/* Live Real-Time Web Audio Oscilloscope Waveform */}
                    <canvas
                      ref={oledCanvasRef}
                      width={240}
                      height={22}
                      className="relative z-10 h-5 w-full"
                    />
                  </div>

                  {/* 4 Tall 3D Extruded Color Encoders (Drag up/down, Scroll wheel, or Click!) */}
                  {KNOB_META.map((knob) => {
                    const val = knobs[knob.key];
                    const deg = -135 + (val / 100) * 270;
                    return (
                      <button
                        key={knob.key}
                        type="button"
                        onPointerDown={(e) => handleKnobPointerDown(knob.key, e)}
                        onClick={() => handleKnobClick(knob.key)}
                        onWheel={(e) => handleKnobWheel(knob.key, e)}
                        title={`Drag vertically, scroll, or click to adjust ${knob.label} (${val}%)`}
                        className="group col-span-1 flex cursor-ns-resize flex-col items-center justify-center gap-1 rounded-lg border border-black/12 bg-[#dfe2e7] p-1.5 shadow-[inset_0_2px_5px_rgba(0,0,0,0.12)] transition-colors hover:bg-[#e8ebef]"
                        style={{ transformStyle: 'preserve-3d' }}
                      >
                        {/* Recessed aluminum well */}
                        <div
                          className="relative flex h-11 w-11 items-center justify-center rounded-full border border-black/22 bg-gradient-to-b from-[#cbd5e1] to-[#f1f5f9] shadow-[inset_0_3px_6px_rgba(0,0,0,0.22)]"
                          style={{ transformStyle: 'preserve-3d' }}
                        >
                          {/* 3D Extruded Cylindrical Stem rising Z+12px out of the deck! */}
                          <div
                            className="flex h-7 w-7 items-center justify-center rounded-full transition-transform duration-150 group-hover:scale-105"
                            style={{
                              backgroundColor: knob.color,
                              transform: `translateZ(12px) rotate(${deg}deg)`,
                              boxShadow: `0 7px 0 rgba(15,23,42,0.32), 0 11px 14px rgba(15,23,42,0.34), inset 0 2px 3px rgba(255,255,255,0.5), 0 0 0 2px ${knob.rim}`,
                            }}
                          >
                            <span className="h-2.5 w-[2.2px] -translate-y-1.5 rounded-full bg-white shadow-xs" />
                          </div>
                        </div>
                        <span className="font-mono text-[8px] font-semibold tracking-wider text-black/60">
                          {knob.label} {val}
                        </span>
                      </button>
                    );
                  })}

                  {/* Top-Right Close / Stop Keys */}
                  <div className="col-span-1 flex flex-col justify-between gap-1.5">
                    <button
                      type="button"
                      onClick={onToggleFocus}
                      title={focused ? 'Send OP-1 back to background' : 'Bring OP-1 to front'}
                      className="flex flex-1 cursor-pointer items-center justify-center rounded-lg border border-black/15 bg-gradient-to-b from-[#f8f9fb] to-[#e5e7eb] font-mono text-[9px] font-bold text-[#18181b] shadow-[0_3px_0_#b2b7c0,inset_0_1px_1px_#fff] transition-all hover:from-white active:translate-y-[2px]"
                    >
                      {focused ? 'BACK' : 'PLAY'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsPlayingDemo(false);
                        setLastNote('STOP');
                      }}
                      title="Stop tape loop"
                      className="flex flex-1 cursor-pointer items-center justify-center rounded-lg border border-black/15 bg-gradient-to-b from-[#f8f9fb] to-[#e5e7eb] font-mono text-[8px] font-bold text-black/70 shadow-[0_3px_0_#b2b7c0,inset_0_1px_1px_#fff] transition-all hover:from-white active:translate-y-[2px]"
                    >
                      STOP
                    </button>
                  </div>
                </div>

                {/* SECOND ROW: 3D Tactile Mode Buttons, Presets 1-4, Transport & Octave */}
                <div className="grid grid-cols-12 gap-1.5" style={{ transformStyle: 'preserve-3d' }}>
                  {(
                    [
                      { mode: 'SYNTH', symbol: '∿', color: '#2458e6', title: 'Warm Polysynth' },
                      { mode: 'DRUM', symbol: '◎', color: '#1a9e48', title: 'OP-1 Drum Kit' },
                      { mode: 'BELL', symbol: '➿', color: '#d93226', title: 'FM Bell Tape' },
                      { mode: 'PULSE', symbol: '▮', color: '#18181b', title: 'Analog Pulse' },
                    ] as const
                  ).map((btn) => (
                    <button
                      key={btn.mode}
                      type="button"
                      onClick={() => {
                        setEngine(btn.mode);
                        setLastNote(btn.mode);
                      }}
                      title={btn.title}
                      className={`col-span-1 flex h-9 cursor-pointer items-center justify-center rounded-lg border text-[15px] font-bold transition-all ${
                        engine === btn.mode
                          ? 'translate-y-[2px] border-black/30 bg-white shadow-[0_1px_0_#9ca3af,inset_0_2px_4px_rgba(0,0,0,0.12)]'
                          : 'border-black/15 bg-gradient-to-b from-[#f8f9fb] to-[#e5e7eb] shadow-[0_4px_0_#afb5bf,0_6px_8px_rgba(0,0,0,0.12),inset_0_1px_1px_#fff] hover:from-white active:translate-y-[3px]'
                      }`}
                      style={{ color: btn.color }}
                    >
                      {btn.symbol}
                    </button>
                  ))}

                  {(['1', '2', '3', '4'] as const).map((num, i) => {
                    const modes: EngineMode[] = ['SYNTH', 'BELL', 'PULSE', 'DRUM'];
                    const isSel = engine === modes[i];
                    return (
                      <button
                        key={num}
                        type="button"
                        onClick={() => {
                          setEngine(modes[i]);
                          setLastNote(`PRESET ${num}`);
                        }}
                        className={`col-span-1 flex h-9 cursor-pointer items-center justify-center rounded-lg border font-mono text-[13px] font-semibold transition-all ${
                          isSel
                            ? 'translate-y-[2px] border-black/35 bg-white text-[#0a0a0a] shadow-[0_1px_0_#9ca3af,inset_0_2px_4px_rgba(0,0,0,0.12)]'
                            : 'border-black/15 bg-gradient-to-b from-[#f8f9fb] to-[#e5e7eb] text-black/75 shadow-[0_4px_0_#afb5bf,0_6px_8px_rgba(0,0,0,0.12),inset_0_1px_1px_#fff] hover:from-white active:translate-y-[3px]'
                        }`}
                      >
                        {num}
                      </button>
                    );
                  })}

                  <button
                    type="button"
                    onClick={() => setIsRecording((r) => !r)}
                    title="Toggle Record indicator"
                    className={`col-span-1 flex h-9 cursor-pointer items-center justify-center rounded-lg border transition-all ${
                      isRecording
                        ? 'translate-y-[2px] border-[#dc2626] bg-[#ef4444] text-white shadow-[0_1px_0_#991b1b]'
                        : 'border-black/15 bg-gradient-to-b from-[#f8f9fb] to-[#e5e7eb] text-[#dc2626] shadow-[0_4px_0_#afb5bf,0_6px_8px_rgba(0,0,0,0.12),inset_0_1px_1px_#fff] hover:from-white active:translate-y-[3px]'
                    }`}
                  >
                    ●
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      getAudioOutput();
                      setIsPlayingDemo((p) => !p);
                    }}
                    title="Play / Pause built-in OP-1 tape loop"
                    className={`col-span-1 flex h-9 cursor-pointer items-center justify-center rounded-lg border text-[12px] transition-all ${
                      isPlayingDemo
                        ? 'translate-y-[2px] border-[#0a0a0a] bg-[#0a0a0a] text-white shadow-[0_1px_0_#000]'
                        : 'border-black/15 bg-gradient-to-b from-[#f8f9fb] to-[#e5e7eb] text-[#18181b] shadow-[0_4px_0_#afb5bf,0_6px_8px_rgba(0,0,0,0.12),inset_0_1px_1px_#fff] hover:from-white active:translate-y-[3px]'
                    }`}
                  >
                    {isPlayingDemo ? '❚❚' : '▶'}
                  </button>

                  <button
                    type="button"
                    onClick={() => setOctave((o) => Math.max(-1, o - 1))}
                    title="Octave down"
                    className="col-span-1 flex h-9 cursor-pointer items-center justify-center rounded-lg border border-black/15 bg-gradient-to-b from-[#f8f9fb] to-[#e5e7eb] font-mono text-[13px] font-bold text-[#18181b] shadow-[0_4px_0_#afb5bf,0_6px_8px_rgba(0,0,0,0.12),inset_0_1px_1px_#fff] hover:from-white active:translate-y-[3px]"
                  >
                    &lt;
                  </button>

                  <button
                    type="button"
                    onClick={() => setOctave((o) => Math.min(2, o + 1))}
                    title="Octave up"
                    className="col-span-1 flex h-9 cursor-pointer items-center justify-center rounded-lg border border-black/15 bg-gradient-to-b from-[#f8f9fb] to-[#e5e7eb] font-mono text-[13px] font-bold text-[#18181b] shadow-[0_4px_0_#afb5bf,0_6px_8px_rgba(0,0,0,0.12),inset_0_1px_1px_#fff] hover:from-white active:translate-y-[3px]"
                  >
                    &gt;
                  </button>
                </div>

                {/* RECESSED 3D KEYBED CAVITY (Supports Click + Drag-Across Glissando!) */}
                <div
                  className="relative rounded-xl border border-black/15 bg-[#c8cdd5]/75 p-1.5 shadow-[inset_0_3px_8px_rgba(0,0,0,0.18)]"
                  style={{ transformStyle: 'preserve-3d' }}
                >
                  {/* Floating Musical Note Particles rising out of pressed keys */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 z-30 h-0 overflow-visible"
                  >
                    {floatingNotes.map((n) => (
                      <span
                        key={n.id}
                        className="animate-note-float absolute whitespace-nowrap rounded-full bg-[#0a0a0a]/85 px-2 py-0.5 font-mono text-[10px] font-bold shadow-md"
                        style={{
                          left: `${n.leftPct}%`,
                          color: n.color,
                        }}
                      >
                        {n.label}
                      </span>
                    ))}
                  </div>
                  {/* 10 Extruded Circular Black Sharp/Flat Keys */}
                  <div className="relative mb-2 h-10 w-full" style={{ transformStyle: 'preserve-3d' }}>
                    {BLACK_KEYS.map((key) => {
                      const isPressed = activeKeys.has(key.id);
                      const isHovered = hoveredKeyId === key.id;
                      const leftPct = (((key.whiteIndex ?? 0) + 0.5) / WHITE_KEYS.length) * 100;
                      return (
                        <button
                          key={key.id}
                          type="button"
                          onPointerDown={(e) => {
                            e.stopPropagation();
                            isPointerDownRef.current = true;
                            pressKey(key);
                          }}
                          onPointerEnter={() => {
                            setHoveredKeyId(key.id);
                            if (isPointerDownRef.current) pressKey(key);
                          }}
                          onPointerLeave={() => setHoveredKeyId((cur) => (cur === key.id ? null : cur))}
                          title={`${key.note} (drag across keys or press ${key.kbd.toUpperCase()})`}
                          style={{ left: `${leftPct}%`, transformStyle: 'preserve-3d' }}
                          className="absolute top-0 flex h-10 w-[6.5%] -translate-x-1/2 cursor-pointer items-center justify-center rounded-lg border border-black/15 bg-[#e6e9ee] p-1 shadow-[0_3px_0_#adb3bd,inset_0_1px_1px_#fff]"
                        >
                          <span
                            className={`flex h-7 w-7 items-center justify-center rounded-full font-mono text-[8px] transition-all duration-75 ${
                              isPressed
                                ? 'bg-[#2458e6] text-white'
                                : isHovered
                                  ? 'bg-[#27272a] text-white'
                                  : 'bg-[#111114] text-white/65'
                            }`}
                            style={{
                              transform: isPressed ? 'translateZ(1px) scale(0.92)' : 'translateZ(6px)',
                              boxShadow: isPressed
                                ? '0 1px 2px rgba(0,0,0,0.5), 0 0 12px rgba(36,88,230,0.75)'
                                : '0 4px 0 #09090b, 0 6px 8px rgba(0,0,0,0.4), inset 0 2px 3px rgba(255,255,255,0.22)',
                            }}
                          >
                            {focused ? key.kbd.toUpperCase() : ''}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* 14 Extruded 3D Elongated White Pill Keys */}
                  <div className="grid grid-cols-14 gap-1" style={{ transformStyle: 'preserve-3d' }}>
                    {WHITE_KEYS.map((key) => {
                      const isPressed = activeKeys.has(key.id);
                      const isHovered = hoveredKeyId === key.id;
                      return (
                        <button
                          key={key.id}
                          type="button"
                          onPointerDown={(e) => {
                            e.stopPropagation();
                            isPointerDownRef.current = true;
                            pressKey(key);
                          }}
                          onPointerEnter={() => {
                            setHoveredKeyId(key.id);
                            if (isPointerDownRef.current) pressKey(key);
                          }}
                          onPointerLeave={() => setHoveredKeyId((cur) => (cur === key.id ? null : cur))}
                          title={`${key.note} (click, drag across keys, or press ${key.kbd.toUpperCase()})`}
                          className={`group flex h-24 cursor-pointer flex-col items-center justify-end rounded-[12px] border pb-2 transition-all duration-75 sm:h-28 ${
                            isPressed
                              ? 'border-[#2458e6]/65 bg-gradient-to-b from-[#dbeafe] to-[#bfdbfe]'
                              : isHovered
                                ? 'border-black/25 bg-gradient-to-b from-[#ffffff] via-[#f8fafc] to-[#e9edf3]'
                                : 'border-black/15 bg-gradient-to-b from-[#fbfcfd] via-[#f0f2f5] to-[#dfe3ea]'
                          }`}
                          style={{
                            transform: isPressed
                              ? 'translateY(5px) translateZ(1px)'
                              : isHovered
                                ? 'translateY(-1px) translateZ(8px)'
                                : 'translateY(0) translateZ(6px)',
                            boxShadow: isPressed
                              ? '0 1px 0 #93c5fd, inset 0 2px 6px rgba(36,88,230,0.28)'
                              : '0 6px 0 #a9b0bc, 0 9px 12px rgba(15,23,42,0.18), inset 0 2px 2px #ffffff',
                          }}
                        >
                          <span className="font-mono text-[9px] font-semibold text-black/45 group-hover:text-black/85">
                            {focused ? key.kbd.toUpperCase() : key.note.replace(/\d/, '')}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Right-Side Engraved OP-1 Crosshair & Live Signal Meter */}
              <div className="hidden w-7 flex-col items-center justify-between py-2 sm:flex">
                <span className="h-1.5 w-1.5 rounded-full bg-black/70" />
                <div className="flex flex-col items-center gap-1">
                  <span className="h-[1px] w-4 bg-black/35" />
                  <span className="h-6 w-[1px] bg-black/35" />
                  <div className="flex flex-col gap-[3px]">
                    {Array.from({ length: 6 }, (_, idx) => (
                      <span
                        key={idx}
                        className="h-[2.5px] w-[2.5px] rounded-full transition-colors"
                        style={{
                          backgroundColor:
                            activeKeys.size > 0 && idx >= 2 ? '#2458e6' : 'rgba(0,0,0,0.28)',
                        }}
                      />
                    ))}
                  </div>
                </div>
                <span className="font-mono text-[7px] tracking-widest text-black/40 [writing-mode:vertical-rl]">
                  OP-1
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Mouse-Friendly Quick-Jam Bar when OP-1 is in Front */}
        <div
          className="mt-8 flex flex-wrap items-center justify-center gap-2 rounded-full border border-black/10 bg-white/90 px-3 py-1.5 text-[12px] text-black/70 shadow-sm backdrop-blur-md transition-all duration-500"
          style={{
            opacity: focused ? 1 : 0,
            transform: focused ? 'translateY(0)' : 'translateY(10px)',
            pointerEvents: focused ? 'auto' : 'none',
          }}
        >
          <button
            type="button"
            onClick={() => {
              getAudioOutput();
              setIsPlayingDemo((p) => !p);
            }}
            className={`cursor-pointer rounded-full px-3 py-1 text-[11px] font-semibold transition-colors ${
              isPlayingDemo
                ? 'bg-[#ef4444] text-white'
                : 'bg-[#0a0a0a] text-white hover:opacity-85'
            }`}
          >
            {isPlayingDemo ? '❚❚ Stop Loop' : '▶ Play Lo-Fi Loop'}
          </button>
          {(
            [
              { id: 'SYNTH', label: 'Warm Synth' },
              { id: 'BELL', label: 'Dreamy Bell' },
              { id: 'DRUM', label: 'Drum Kit' },
            ] as const
          ).map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => {
                setEngine(preset.id);
                setLastNote(preset.id);
              }}
              className={`cursor-pointer rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                engine === preset.id
                  ? 'border-[#2458e6] bg-[#2458e6] text-white'
                  : 'border-black/12 bg-white text-[#0a0a0a] hover:border-black/40'
              }`}
            >
              {preset.label}
            </button>
          ))}
          <span className="hidden pl-1 text-black/50 sm:inline">
            · Drag across keys or press <kbd className="rounded bg-black/8 px-1 font-mono">A–L</kbd>
          </span>
        </div>
      </div>
    </div>
  );
}
