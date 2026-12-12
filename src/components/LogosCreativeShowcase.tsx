import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type WheelEvent,
} from 'react';
import type { GraphicItem } from '../data/portfolio';
import { BomberHeadBentoModal } from './BomberHeadBentoModal';
import { BreakfastClubBentoModal } from './BreakfastClubBentoModal';
import { HinduHumsafarBentoModal } from './HinduHumsafarBentoModal';
import { KidVentureBentoModal } from './KidVentureBentoModal';
import type { LightboxImage } from './Lightbox';
import { MalibuSuitesBentoModal } from './MalibuSuitesBentoModal';
import { OpheliaBentoModal } from './OpheliaBentoCard';
import { PaintPourBentoModal } from './PaintPourBentoModal';
import { PlantShalaBentoModal } from './PlantShalaBentoModal';

type BentoBrandKey =
  | 'ophelia'
  | 'breakfast-club'
  | 'paint-pour'
  | 'plant-shala'
  | 'kid-venture'
  | 'bomber-head'
  | 'malibu-suites'
  | 'hindu-humsafar';

interface LogosCreativeShowcaseProps {
  logos: GraphicItem[];
  onPreviewImage: (item: LightboxImage) => void;
}

interface CoverBrandMeta {
  sector: string;
  aura: string;
  palette: [string, string, string];
}

const BRAND_META: Record<string, CoverBrandMeta> = {
  'logo-ophelia': {
    sector: 'Fine Jewelry',
    aura: 'rgba(138, 66, 108, 0.16)',
    palette: ['#3D1B30', '#D4AF7A', '#F6EFE7'],
  },
  'logo-breakfast-club': {
    sector: 'Cafe & Brunch',
    aura: 'rgba(237, 181, 54, 0.2)',
    palette: ['#0E3B26', '#FFD04F', '#F4EFE6'],
  },
  'logo-paint-pour': {
    sector: 'Art & Lounge',
    aura: 'rgba(168, 108, 132, 0.2)',
    palette: ['#5A2A3C', '#A86C84', '#E8CBA8'],
  },
  'logo-plant-shack': {
    sector: 'Botanical Studio',
    aura: 'rgba(74, 184, 72, 0.16)',
    palette: ['#166534', '#74C63B', '#F4F8F2'],
  },
  'logo-kid-venture': {
    sector: 'Kids & Play',
    aura: 'rgba(255, 206, 54, 0.22)',
    palette: ['#FA1F17', '#FFCE36', '#0257CA'],
  },
  'logo-bomber-head': {
    sector: 'Creative Agency',
    aura: 'rgba(255, 90, 31, 0.17)',
    palette: ['#FF5A1F', '#0C0C0C', '#F5F5F2'],
  },
  'logo-malibu-suites': {
    sector: 'Boutique Hotel',
    aura: 'rgba(21, 62, 78, 0.17)',
    palette: ['#153E4E', '#8DB8B0', '#CD704E'],
  },
  'logo-hind-hum': {
    sector: 'Heritage & Matrimony',
    aura: 'rgba(180, 122, 56, 0.18)',
    palette: ['#6B1D2C', '#C89B54', '#F8F2E7'],
  },
};

const DEFAULT_META: CoverBrandMeta = {
  sector: 'Brand Identity',
  aura: 'rgba(15, 23, 42, 0.1)',
  palette: ['#111112', '#71717A', '#F4F4F5'],
};

const padIndex = (i: number) => String(i + 1).padStart(2, '0');

export function LogosCreativeShowcase({ logos, onPreviewImage }: LogosCreativeShowcaseProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const wheelLockRef = useRef<number>(0);
  const inViewRef = useRef<boolean>(true);
  const hoveringCenterRef = useRef<boolean>(false);

  // Active centered index — starts on Ophelia (0)
  const [coverIndex, setCoverIndex] = useState<number>(0);
  const [hoveredSideIdx, setHoveredSideIdx] = useState<number | null>(null);

  // Live continuous drag state (fractional card offset for silky physical scrubbing!)
  const [dragDeltaPx, setDragDeltaPx] = useState<number>(0);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const dragStartXRef = useRef<number | null>(null);
  const draggedRef = useRef<boolean>(false);

  // Live 3D magnetic tilt + specular sheen for the centered hero card & subtle camera parallax
  const [centerTilt, setCenterTilt] = useState<{ rx: number; ry: number; gx: number; gy: number }>({
    rx: 0,
    ry: 0,
    gx: 50,
    gy: 40,
  });
  const [stageParallaxX, setStageParallaxX] = useState<number>(0);

  // Brand Bento modal state (click-to-open for Ophelia, The Breakfast Club & Paint & Pour)
  const [activeBento, setActiveBento] = useState<BentoBrandKey | null>(null);
  const [bentoClosing, setBentoClosing] = useState(false);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const bentoOpen = activeBento !== null;

  // Unlock Web Audio cleanly on first user gesture so permanent Click SFX works immediately
  useEffect(() => {
    const unlockAudio = () => {
      if (typeof window === 'undefined') return;
      if (!audioCtxRef.current) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (AudioCtx) {
          audioCtxRef.current = new AudioCtx();
        }
      }
      if (audioCtxRef.current?.state === 'suspended') {
        void audioCtxRef.current.resume().catch(() => {});
      }
    };
    window.addEventListener('pointerdown', unlockAudio, { passive: true });
    window.addEventListener('keydown', unlockAudio, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', unlockAudio);
      window.removeEventListener('keydown', unlockAudio);
    };
  }, []);

  // Track viewport visibility so 4s auto-scroll & SFX pause gracefully when scrolled away
  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(
      (entries) => {
        inViewRef.current = Boolean(entries[0]?.isIntersecting);
      },
      { rootMargin: '80px' },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  // Permanent whisper-soft Cover-Flow tactile click-wheel tick via Web Audio API
  const playTick = useCallback((dir: 1 | -1 = 1, onlyIfUnlocked = false) => {
    if (typeof window === 'undefined') return;
    if (!audioCtxRef.current) {
      if (onlyIfUnlocked) return;
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      audioCtxRef.current = new AudioCtx();
    }
    const ctx = audioCtxRef.current;
    if (ctx.state === 'suspended') {
      if (onlyIfUnlocked) return;
      void ctx.resume().catch(() => {});
    }
    if (ctx.state !== 'running') return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(dir > 0 ? 1180 : 980, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.018);
    gain.gain.setValueAtTime(0.0008, now);
    gain.gain.linearRampToValueAtTime(0.055, now + 0.0025);
    gain.gain.exponentialRampToValueAtTime(0.0006, now + 0.022);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.025);
  }, []);

  const clearTimers = useCallback(() => {
    if (closeTimerRef.current !== undefined) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = undefined;
    }
  }, []);

  const openBentoNow = useCallback(
    (brand: BentoBrandKey) => {
      clearTimers();
      setBentoClosing(false);
      setActiveBento(brand);
    },
    [clearTimers],
  );

  const closeBento = useCallback(() => {
    clearTimers();
    setBentoClosing(true);
    closeTimerRef.current = setTimeout(() => {
      setActiveBento(null);
      setBentoClosing(false);
    }, 220);
  }, [clearTimers]);

  useEffect(() => clearTimers, [clearTimers]);

  const goToIndex = useCallback(
    (nextIdx: number, dir: 1 | -1 = 1) => {
      const safe = ((nextIdx % logos.length) + logos.length) % logos.length;
      setCoverIndex((prev) => {
        if (prev !== safe) playTick(dir);
        return safe;
      });
      setCenterTilt({ rx: 0, ry: 0, gx: 50, gy: 40 });
    },
    [logos.length, playTick],
  );

  const stepCover = useCallback(
    (dir: 1 | -1) => {
      playTick(dir);
      setCoverIndex((prev) => (prev + dir + logos.length) % logos.length);
      setCenterTilt({ rx: 0, ry: 0, gx: 50, gy: 40 });
    },
    [logos.length, playTick],
  );

  // Permanent smooth Auto-Scroll every 4 seconds (silent — SFX plays only on manual interaction!)
  useEffect(() => {
    if (bentoOpen || isDragging) return;
    const timer = window.setInterval(() => {
      if (!inViewRef.current || hoveringCenterRef.current) return;
      setCoverIndex((prev) => (prev + 1) % logos.length);
    }, 4000);
    return () => window.clearInterval(timer);
  }, [bentoOpen, isDragging, coverIndex, logos.length]);

  const inspectLogo = useCallback(
    (item: GraphicItem) => {
      if (item.id === 'logo-ophelia') {
        openBentoNow('ophelia');
        return;
      }
      if (item.id === 'logo-breakfast-club') {
        openBentoNow('breakfast-club');
        return;
      }
      if (item.id === 'logo-paint-pour') {
        openBentoNow('paint-pour');
        return;
      }
      if (item.id === 'logo-plant-shack') {
        openBentoNow('plant-shala');
        return;
      }
      if (item.id === 'logo-kid-venture') {
        openBentoNow('kid-venture');
        return;
      }
      if (item.id === 'logo-bomber-head') {
        openBentoNow('bomber-head');
        return;
      }
      if (item.id === 'logo-malibu-suites') {
        openBentoNow('malibu-suites');
        return;
      }
      if (item.id === 'logo-hind-hum') {
        openBentoNow('hindu-humsafar');
        return;
      }
      onPreviewImage({
        src: item.image,
        title: item.title,
        subtitle: `${item.category} · ${item.subtitle}`,
      });
    },
    [onPreviewImage, openBentoNow],
  );

  // Continuous fluid drag-to-scrub on the 3D horizon (engages past 10px so clicks open Bento instantly!)
  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button[data-nav="true"]')) return;
    dragStartXRef.current = e.clientX;
    draggedRef.current = false;
    setDragDeltaPx(0);
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    // Subtle 3D horizon camera parallax when gliding mouse horizontally
    const stage = stageRef.current;
    if (stage) {
      const rect = stage.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5) * 2;
      setStageParallaxX(nx);
    }

    if (dragStartXRef.current === null) return;
    const dx = e.clientX - dragStartXRef.current;
    if (!draggedRef.current && Math.abs(dx) > 10) {
      draggedRef.current = true;
      setIsDragging(true);
    }
    if (!draggedRef.current) return;

    // Live fractional scrub; step smoothly each 135px dragged!
    const STEP_PX = 135;
    if (Math.abs(dx) >= STEP_PX) {
      const dir: 1 | -1 = dx < 0 ? 1 : -1;
      stepCover(dir);
      dragStartXRef.current = e.clientX;
      setDragDeltaPx(0);
    } else {
      setDragDeltaPx(dx);
    }
  };

  const finishDrag = () => {
    if (dragStartXRef.current !== null) {
      if (Math.abs(dragDeltaPx) > 45) {
        stepCover(dragDeltaPx < 0 ? 1 : -1);
      }
    }
    dragStartXRef.current = null;
    setIsDragging(false);
    setDragDeltaPx(0);
  };

  // Horizontal trackpad swipe (or Shift + Wheel) glides smoothly through the Cover-Flow
  const handleWheel = (e: WheelEvent<HTMLDivElement>) => {
    const horiz = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.shiftKey ? e.deltaY : 0;
    if (Math.abs(horiz) < 12) return;
    e.preventDefault();
    const now = performance.now();
    if (now - wheelLockRef.current < 240) return;
    wheelLockRef.current = now;
    stepCover(horiz > 0 ? 1 : -1);
  };

  // Keyboard arrow navigation when stage is focused
  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      stepCover(1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      stepCover(-1);
    } else if (e.key === 'Enter' && centeredLogo) {
      e.preventDefault();
      inspectLogo(centeredLogo);
    }
  };

  // Live 3D tilt + specular sheen when moving pointer over the centered hero card
  const handleCenterCardMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (isDragging) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / Math.max(rect.width, 1);
    const py = (e.clientY - rect.top) / Math.max(rect.height, 1);
    setCenterTilt({
      rx: (0.5 - py) * 14,
      ry: (px - 0.5) * 16,
      gx: px * 100,
      gy: py * 100,
    });
  };

  const centeredLogo = logos[coverIndex] ?? logos[0];
  const activeMeta = (centeredLogo && BRAND_META[centeredLogo.id]) || DEFAULT_META;
  const fractionalDrag = dragDeltaPx / 180; // smooth continuous offset while dragging!

  return (
    <div
      ref={containerRef}
      className="relative overflow-clip rounded-[28px] bg-[#fefefe] py-6 sm:py-8"
    >
      {/* Whisper-Soft Ambient Brand-Tinted Radial Halo behind the Centered Hero Card */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-1/2 mx-auto h-[420px] w-[720px] -translate-y-1/2 rounded-full transition-all duration-700"
        style={{
          background: `radial-gradient(ellipse at center, ${activeMeta.aura} 0%, transparent 68%)`,
        }}
      />

      {/* Minimal Top Utility Bar: Archival Counter + Clean Interaction Hint */}
      <div className="relative z-10 mb-2 flex flex-wrap items-center justify-between gap-3 px-1">
        <div className="flex items-center gap-2.5">
          <span className="font-mono text-[11.5px] tracking-[0.18em] text-black/45 uppercase">
            Logos · {padIndex(coverIndex)} / {padIndex(logos.length - 1)}
          </span>
          <span className="hidden h-px w-8 bg-black/12 sm:inline-block" aria-hidden="true" />
          <span className="hidden text-[12px] text-black/42 sm:inline">
            Drag, swipe, or click any mark · Click featured marks for Brand Bento
          </span>
        </div>
      </div>

      {/* Delicate Centered Calligraphic Editorial Heading */}
      <div className="relative z-10 mb-5 text-center sm:mb-7">
        <h3
          className="font-normal tracking-[0.01em] text-[#1d2b4f]"
          style={{
            fontFamily: "'Pinyon Script', Georgia, 'Times New Roman', serif",
            fontSize: 'clamp(40px, 5vw, 60px)',
            lineHeight: 1.08,
          }}
        >
          Selected Brand Identities
        </h3>
      </div>

      {/* Interactive 3D Perspective Cover-Flow Horizon Stage */}
      <div
        ref={stageRef}
        tabIndex={0}
        role="region"
        aria-label="Interactive 3D Brand Logos Cover-Flow"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        onPointerLeave={() => {
          finishDrag();
          setStageParallaxX(0);
          setHoveredSideIdx(null);
        }}
        onWheel={handleWheel}
        onKeyDown={handleKeyDown}
        className="relative mx-auto flex h-[350px] w-full max-w-[1160px] cursor-grab items-center justify-center select-none focus:outline-none active:cursor-grabbing sm:h-[410px] md:h-[440px]"
        style={{
          perspective: '1380px',
          perspectiveOrigin: `${50 + stageParallaxX * 5.5}% 48%`,
        }}
      >
        {/* Subtle Left / Right Horizon Navigation Chevrons */}
        <button
          type="button"
          data-nav="true"
          onClick={() => stepCover(-1)}
          aria-label="Previous logo"
          className="absolute left-2 z-40 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-black/10 bg-white/88 text-[22px] text-[#0a0a0a] shadow-[0_8px_22px_rgba(15,23,42,0.08)] backdrop-blur-md transition-all duration-200 hover:scale-110 hover:bg-white sm:left-4"
        >
          &#8249;
        </button>
        <button
          type="button"
          data-nav="true"
          onClick={() => stepCover(1)}
          aria-label="Next logo"
          className="absolute right-2 z-40 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-black/10 bg-white/88 text-[22px] text-[#0a0a0a] shadow-[0_8px_22px_rgba(15,23,42,0.08)] backdrop-blur-md transition-all duration-200 hover:scale-110 hover:bg-white sm:right-4"
        >
          &#8250;
        </button>

        {/* The 8 Circular 3D Cover-Flow Cards + Interactive Hover Peek + Floor Reflections */}
        {logos.map((item, idx) => {
          const total = logos.length;
          let rawOffset = idx - coverIndex;
          if (rawOffset > total / 2) rawOffset -= total;
          if (rawOffset < -total / 2) rawOffset += total;

          // Combine discrete index offset with live continuous drag delta!
          const offset = rawOffset + fractionalDrag;
          const abs = Math.abs(offset);
          const isCenter = rawOffset === 0;
          const bentoKey: BentoBrandKey | null =
            item.id === 'logo-ophelia'
              ? 'ophelia'
              : item.id === 'logo-breakfast-club'
                ? 'breakfast-club'
                : item.id === 'logo-paint-pour'
                  ? 'paint-pour'
                  : item.id === 'logo-plant-shack'
                    ? 'plant-shala'
                    : item.id === 'logo-kid-venture'
                      ? 'kid-venture'
                      : item.id === 'logo-bomber-head'
                        ? 'bomber-head'
                        : item.id === 'logo-malibu-suites'
                          ? 'malibu-suites'
                          : item.id === 'logo-hind-hum'
                            ? 'hindu-humsafar'
                            : null;
          const isSideHovered = !isCenter && hoveredSideIdx === idx;

          const sign = offset === 0 ? 0 : Math.sign(offset);
          const translateX =
            abs < 0.01
              ? 0
              : sign * (Math.min(1, abs) * 212 + Math.max(0, abs - 1) * 116);
          const translateZ =
            abs < 0.01
              ? 68
              : 68 - Math.min(1, abs) * 124 - Math.max(0, abs - 1) * 58 + (isSideHovered ? 24 : 0);
          const baseRotateY =
            abs < 0.01 ? 0 : -sign * Math.min(54, Math.min(1, abs) * 43 + Math.max(0, abs - 1) * 4);
          const rotateY = isCenter
            ? centerTilt.ry
            : isSideHovered
              ? baseRotateY * 0.78
              : baseRotateY;
          const rotateX = isCenter ? centerTilt.rx : 0;
          const scale =
            abs < 0.01
              ? 1
              : Math.max(0.62, 1 - Math.min(1, abs) * 0.16 - Math.max(0, abs - 1) * 0.08) +
                (isSideHovered ? 0.035 : 0);
          const translateY = isCenter ? -16 : isSideHovered ? -11 : 0;
          const opacity =
            abs > 3.2 ? 0 : isCenter ? 1 : Math.max(0.32, 0.9 - Math.max(0, abs - 1) * 0.22);
          const zIndex = isCenter ? 35 : 30 - Math.round(abs) + (isSideHovered ? 2 : 0);

          return (
            <div
              key={item.id}
              onMouseEnter={() => {
                if (isCenter) {
                  hoveringCenterRef.current = true;
                } else {
                  setHoveredSideIdx(idx);
                }
              }}
              onMouseLeave={() => {
                if (isCenter) {
                  hoveringCenterRef.current = false;
                  setCenterTilt({ rx: 0, ry: 0, gx: 50, gy: 40 });
                } else {
                  setHoveredSideIdx((curr) => (curr === idx ? null : curr));
                }
              }}
              style={{
                transform: `translate3d(${translateX.toFixed(1)}px, ${translateY}px, ${translateZ.toFixed(1)}px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale(${scale.toFixed(3)})`,
                opacity,
                zIndex,
                pointerEvents: abs > 3.2 ? 'none' : 'auto',
                transition: isDragging
                  ? 'opacity 120ms ease'
                  : 'transform 540ms cubic-bezier(0.22, 1, 0.36, 1), opacity 420ms ease',
              }}
              className="absolute flex flex-col items-center"
            >
              {/* Hand-Drawn Sketchbook Clickable Doodle resting in clean open whitespace pointing onto Bento-enabled cards */}
              {isCenter && bentoKey && !bentoOpen && (
                <div className="animate-doodle-float pointer-events-none absolute -top-[56px] right-0 z-40 flex flex-col items-start select-none sm:-top-[20px] sm:-right-[198px]">
                  <button
                    type="button"
                    data-nav="true"
                    onClick={(e) => {
                      e.stopPropagation();
                      playTick(1);
                      openBentoNow(bentoKey);
                    }}
                    aria-label={`Open ${item.title} Brand Bento`}
                    className={`pointer-events-auto relative flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 transition-all duration-200 hover:scale-105 active:scale-95 focus:outline-none ${
                      bentoKey === 'breakfast-club'
                        ? 'border-[#0e3b26]/22 bg-[#f7f3ea]/96 shadow-[0_8px_22px_rgba(14,59,38,0.12)] hover:border-[#0e3b26]/55 hover:shadow-[0_12px_28px_rgba(14,59,38,0.2)]'
                        : bentoKey === 'paint-pour'
                          ? 'border-[#5a2a3c]/22 bg-[#faf4ee]/96 shadow-[0_8px_22px_rgba(90,42,60,0.12)] hover:border-[#5a2a3c]/55 hover:shadow-[0_12px_28px_rgba(90,42,60,0.2)]'
                          : bentoKey === 'plant-shala'
                            ? 'border-[#2e6c3c]/26 bg-[#f7f3e8]/96 shadow-[0_8px_22px_rgba(46,108,60,0.14)] hover:border-[#2e6c3c]/60 hover:shadow-[0_12px_28px_rgba(46,108,60,0.22)]'
                            : bentoKey === 'kid-venture'
                              ? 'border-[#0257ca]/26 bg-[#fff7e2]/96 shadow-[0_8px_22px_rgba(2,87,202,0.14)] hover:border-[#fa1f17]/65 hover:shadow-[0_12px_28px_rgba(250,31,23,0.22)]'
                              : bentoKey === 'bomber-head'
                              ? 'border-[#ff5a1f]/35 bg-[#f5f5f2]/96 shadow-[0_8px_22px_rgba(255,90,31,0.15)] hover:border-[#ff5a1f]/75 hover:shadow-[0_12px_28px_rgba(255,90,31,0.25)]'
                              : bentoKey === 'malibu-suites'
                                ? 'border-[#153e4e]/26 bg-[#f5efe4]/96 shadow-[0_8px_22px_rgba(21,62,78,0.14)] hover:border-[#cd704e]/65 hover:shadow-[0_12px_28px_rgba(21,62,78,0.22)]'
                                : bentoKey === 'hindu-humsafar'
                                ? 'border-[#73172f]/26 bg-[#faf4ea]/96 shadow-[0_8px_22px_rgba(115,23,47,0.14)] hover:border-[#73172f]/60 hover:shadow-[0_12px_28px_rgba(115,23,47,0.24)]'
                                : 'border-[#4a253b]/20 bg-[#fcf8f3]/96 shadow-[0_8px_22px_rgba(74,37,59,0.12)] hover:border-[#4a253b]/55 hover:shadow-[0_12px_28px_rgba(74,37,59,0.2)]'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`text-[11px] ${
                        bentoKey === 'breakfast-club'
                          ? 'text-[#edb536]'
                          : bentoKey === 'paint-pour'
                            ? 'text-[#a86c84]'
                            : bentoKey === 'plant-shala'
                              ? 'text-[#6bc34a]'
                              : bentoKey === 'kid-venture'
                                ? 'text-[#fa1f17]'
                                : bentoKey === 'bomber-head'
                                ? 'text-[#ff5a1f]'
                                : bentoKey === 'malibu-suites'
                                  ? 'text-[#cd704e]'
                                  : bentoKey === 'hindu-humsafar'
                                  ? 'text-[#b8925a]'
                                  : 'text-[#c89d66]'
                      }`}
                    >
                      &#10022;
                    </span>
                    <span
                      className={`text-[22px] leading-none sm:text-[24px] ${
                        bentoKey === 'breakfast-club'
                          ? 'text-[#0e3b26]'
                          : bentoKey === 'paint-pour'
                            ? 'text-[#5a2a3c]'
                            : bentoKey === 'plant-shala'
                              ? 'text-[#2e6c3c]'
                              : bentoKey === 'kid-venture'
                                ? 'text-[#0257ca]'
                                : bentoKey === 'bomber-head'
                                ? 'text-[#0c0c0c]'
                                : bentoKey === 'malibu-suites'
                                  ? 'text-[#153e4e]'
                                  : bentoKey === 'hindu-humsafar'
                                  ? 'text-[#73172f]'
                                  : 'text-[#2d1424]'
                      }`}
                      style={{
                        fontFamily: "'Pinyon Script', Georgia, 'Times New Roman', serif",
                      }}
                    >
                      Click for bento
                    </span>
                    <span
                      aria-hidden="true"
                      className={`text-[10px] ${
                        bentoKey === 'breakfast-club'
                          ? 'text-[#edb536]'
                          : bentoKey === 'paint-pour'
                            ? 'text-[#a86c84]'
                            : bentoKey === 'plant-shala'
                              ? 'text-[#6bc34a]'
                              : bentoKey === 'kid-venture'
                                ? 'text-[#fa1f17]'
                                : bentoKey === 'bomber-head'
                                ? 'text-[#ff5a1f]'
                                : bentoKey === 'malibu-suites'
                                  ? 'text-[#cd704e]'
                                  : bentoKey === 'hindu-humsafar'
                                  ? 'text-[#b8925a]'
                                  : 'text-[#c89d66]'
                      }`}
                    >
                      &#10022;
                    </span>
                  </button>

                  {/* Hand-drawn looping sketchy arrow curving cleanly left onto the card's upper-right edge */}
                  <svg
                    aria-hidden="true"
                    width="96"
                    height="44"
                    viewBox="0 0 96 44"
                    fill="none"
                    className="pointer-events-none -mt-1 -ml-8 hidden sm:block"
                  >
                    <path
                      d="M84 4 C 74 20, 56 26, 48 15 C 43 8, 55 5, 53 16 C 50 28, 30 34, 9 32"
                      stroke={
                        bentoKey === 'breakfast-club'
                          ? '#0e3b26'
                          : bentoKey === 'paint-pour'
                            ? '#5a2a3c'
                            : bentoKey === 'plant-shala'
                              ? '#2e6c3c'
                              : bentoKey === 'kid-venture'
                                ? '#0257ca'
                                : bentoKey === 'bomber-head'
                                ? '#0c0c0c'
                                : bentoKey === 'malibu-suites'
                                  ? '#153e4e'
                                  : bentoKey === 'hindu-humsafar'
                                  ? '#73172f'
                                  : '#3b1b2f'
                      }
                      strokeWidth="1.9"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M18 25 C 14 28.5, 11 30.5, 7.5 32 C 11.5 34, 15.5 36.2, 19.5 38.5"
                      stroke={
                        bentoKey === 'breakfast-club'
                          ? '#0e3b26'
                          : bentoKey === 'paint-pour'
                            ? '#5a2a3c'
                            : bentoKey === 'plant-shala'
                              ? '#2e6c3c'
                              : bentoKey === 'kid-venture'
                                ? '#0257ca'
                                : bentoKey === 'bomber-head'
                                ? '#0c0c0c'
                                : bentoKey === 'malibu-suites'
                                  ? '#153e4e'
                                  : bentoKey === 'hindu-humsafar'
                                  ? '#73172f'
                                  : '#3b1b2f'
                      }
                      strokeWidth="1.9"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M87 22 L 88.3 25.4 L 91.7 26.7 L 88.3 28 L 87 31.4 L 85.7 28 L 82.3 26.7 L 85.7 25.4 Z"
                      fill={
                        bentoKey === 'breakfast-club'
                          ? '#edb536'
                          : bentoKey === 'paint-pour'
                            ? '#a86c84'
                            : bentoKey === 'plant-shala'
                              ? '#6bc34a'
                              : bentoKey === 'kid-venture'
                                ? '#fa1f17'
                                : bentoKey === 'bomber-head'
                                ? '#ff5a1f'
                                : bentoKey === 'malibu-suites'
                                  ? '#cd704e'
                                  : bentoKey === 'hindu-humsafar'
                                  ? '#b8925a'
                                  : '#c89d66'
                      }
                    />
                  </svg>
                </div>
              )}

              {/* Main Square Artwork Card */}
              <button
                type="button"
                onMouseMove={isCenter ? handleCenterCardMouseMove : undefined}
                onClick={() => {
                  if (draggedRef.current) {
                    draggedRef.current = false;
                    return;
                  }
                  if (isCenter) {
                    inspectLogo(item);
                  } else {
                    goToIndex(idx, rawOffset > 0 ? 1 : -1);
                  }
                }}
                aria-label={
                  isCenter ? `Inspect ${item.title}` : `Bring ${item.title} to center`
                }
                className={`group relative h-[235px] w-[235px] cursor-pointer overflow-hidden rounded-[22px] border bg-white text-left transition-shadow duration-400 focus:outline-none sm:h-[290px] sm:w-[290px] md:h-[312px] md:w-[312px] ${
                  isCenter
                    ? 'border-black/14 shadow-[0_28px_70px_rgba(15,23,42,0.2)]'
                    : isSideHovered
                      ? 'border-black/25 shadow-[0_18px_40px_rgba(15,23,42,0.16)]'
                      : 'border-black/8 shadow-[0_14px_34px_rgba(15,23,42,0.1)]'
                }`}
              >
                <img
                  src={item.image}
                  alt={item.title}
                  decoding="async"
                  draggable={false}
                  className={`h-full w-full object-cover transition-transform duration-600 ${
                    isCenter
                      ? 'group-hover:scale-[1.045]'
                      : isSideHovered
                        ? 'brightness-100'
                        : 'brightness-[0.94]'
                  }`}
                />

                {/* Live Cursor-Tracking Specular Studio Glare on Centered Card */}
                {isCenter && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                    style={{
                      background: `radial-gradient(280px circle at ${centerTilt.gx}% ${centerTilt.gy}%, rgba(255,255,255,0.3) 0%, rgba(255,255,255,0.06) 42%, transparent 72%)`,
                    }}
                  />
                )}

                {/* Top-Right Brand Bento Pill (when any Bento-enabled brand is centered) */}
                {isCenter && bentoKey && (
                  <span
                    className={`absolute top-3.5 right-3.5 inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium shadow-sm backdrop-blur-sm ${
                      bentoKey === 'breakfast-club'
                        ? 'border-[#ffd04f]/65 bg-[#0e3b26]/90 text-[#fff3cc]'
                        : bentoKey === 'paint-pour'
                          ? 'border-[#e8cba8]/65 bg-[#5a2a3c]/90 text-[#faf4ee]'
                          : bentoKey === 'plant-shala'
                            ? 'border-[#6bc34a]/75 bg-[#1e4b28]/92 text-[#f7f3e8]'
                            : bentoKey === 'kid-venture'
                              ? 'border-[#ffce36]/85 bg-[#0257ca]/92 text-[#fff8dc]'
                              : bentoKey === 'bomber-head'
                              ? 'border-[#ff5a1f]/75 bg-[#0c0c0c]/92 text-[#ff8659]'
                              : bentoKey === 'malibu-suites'
                                ? 'border-[#e9dcc6]/75 bg-[#153e4e]/92 text-[#fffdf9]'
                                : bentoKey === 'hindu-humsafar'
                                ? 'border-[#d7b68c]/75 bg-[#4a0e20]/92 text-[#faf4ea]'
                                : 'border-[#f2d6a7]/55 bg-[#2a1222]/88 text-[#f8e7c9]'
                    }`}
                  >
                    <span aria-hidden="true">&#10022;</span>
                    <span>Brand Bento</span>
                  </span>
                )}

                {/* Side Card Hover Peek Label */}
                {isSideHovered && (
                  <span className="pointer-events-none absolute inset-x-3 bottom-3 flex items-center justify-between rounded-xl border border-white/25 bg-black/75 px-3 py-1.5 text-[11.5px] font-medium text-white backdrop-blur-sm">
                    <span className="truncate">{item.title}</span>
                    <span aria-hidden="true">{rawOffset > 0 ? '←' : '→'}</span>
                  </span>
                )}

                {/* Centered Card Hover Inspect Pill */}
                {isCenter && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute right-3.5 bottom-3.5 translate-y-1.5 rounded-full border border-white/30 bg-black/74 px-3 py-1 text-[11.5px] font-medium text-white opacity-0 backdrop-blur-sm transition-all duration-250 group-hover:translate-y-0 group-hover:opacity-100"
                  >
                    {bentoKey ? 'Open Brand Bento ↗' : 'Inspect Full Size ↗'}
                  </span>
                )}
              </button>

              {/* Soft Mirrored Gallery Floor Reflection */}
              <div
                aria-hidden="true"
                className="pointer-events-none mt-2 h-[54px] w-[235px] overflow-hidden rounded-[22px] opacity-[0.17] sm:w-[290px] md:w-[312px]"
                style={{
                  transform: 'scaleY(-1)',
                  WebkitMaskImage:
                    'linear-gradient(to top, rgba(0,0,0,0.6) 0%, transparent 88%)',
                  maskImage: 'linear-gradient(to top, rgba(0,0,0,0.6) 0%, transparent 88%)',
                }}
              >
                <img
                  src={item.image}
                  alt=""
                  aria-hidden="true"
                  className="h-[235px] w-full object-cover sm:h-[290px] md:h-[312px]"
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Minimal Interactive Dotted Horizon Scrubber + Active Brand DNA Readout */}
      <div className="relative z-10 mt-1 flex flex-col items-center gap-3">
        <div className="flex items-center gap-2.5" role="tablist" aria-label="Select logo">
          {logos.map((item, idx) => {
            const active = idx === coverIndex;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                aria-label={`Jump to ${item.title}`}
                title={item.title}
                onClick={() => goToIndex(idx, idx >= coverIndex ? 1 : -1)}
                className={`cursor-pointer rounded-full transition-all duration-300 ${
                  active
                    ? 'h-2 w-8 bg-[#0a0a0a]'
                    : 'h-2 w-2 bg-black/18 hover:scale-125 hover:bg-black/48'
                }`}
              />
            );
          })}
        </div>

        {centeredLogo && (
          <div className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-[13.5px] tracking-tight text-[#0a0a0a]">
            <span className="font-mono text-[12px] text-black/42">{padIndex(coverIndex)}</span>
            <span className="font-medium">{centeredLogo.title}</span>
            <span className="text-black/25">·</span>
            <span className="text-black/55">{activeMeta.sector}</span>
            <span className="hidden text-black/25 sm:inline">·</span>
            <span className="hidden items-center gap-1 sm:inline-flex" aria-hidden="true">
              {activeMeta.palette.map((hex) => (
                <span
                  key={hex}
                  className="h-2.5 w-2.5 rounded-full ring-1 ring-black/12 transition-colors duration-300"
                  style={{ backgroundColor: hex }}
                />
              ))}
            </span>
          </div>
        )}
      </div>

      {/* Choreographed 8-Tile Ophelia Brand Bento Modal (Click-to-open, closes via × / backdrop / Esc) */}
      <OpheliaBentoModal
        open={activeBento === 'ophelia'}
        closing={bentoClosing}
        onClose={closeBento}
        onBoardEnter={() => {}}
        onBoardLeave={() => {}}
        onPreviewImage={onPreviewImage}
      />

      {/* Choreographed 9-Tile The Breakfast Club Brand Bento Modal */}
      <BreakfastClubBentoModal
        open={activeBento === 'breakfast-club'}
        closing={bentoClosing}
        onClose={closeBento}
        onBoardEnter={() => {}}
        onBoardLeave={() => {}}
        onPreviewImage={onPreviewImage}
      />

      {/* Choreographed 9-Tile Paint & Pour Brand Bento Modal */}
      <PaintPourBentoModal
        open={activeBento === 'paint-pour'}
        closing={bentoClosing}
        onClose={closeBento}
        onBoardEnter={() => {}}
        onBoardLeave={() => {}}
        onPreviewImage={onPreviewImage}
      />

      {/* Choreographed 9-Tile The Plant Shala Brand Bento Modal */}
      <PlantShalaBentoModal
        open={activeBento === 'plant-shala'}
        closing={bentoClosing}
        onClose={closeBento}
        onPreviewImage={onPreviewImage}
      />

      {/* Choreographed 8-Tile Bomber Head Brand Bento Modal */}
      <BomberHeadBentoModal
        open={activeBento === 'bomber-head'}
        closing={bentoClosing}
        onClose={closeBento}
        onPreviewImage={onPreviewImage}
      />

      {/* Choreographed 8-Tile Kid Venture Brand Bento Modal */}
      <KidVentureBentoModal
        open={activeBento === 'kid-venture'}
        closing={bentoClosing}
        onClose={closeBento}
        onPreviewImage={onPreviewImage}
      />

      {/* Choreographed 8-Tile The Malibu Suites Brand Bento Modal */}
      <MalibuSuitesBentoModal
        open={activeBento === 'malibu-suites'}
        closing={bentoClosing}
        onClose={closeBento}
        onPreviewImage={onPreviewImage}
      />

      {/* Choreographed 9-Tile Hindu Humsafar Brand Bento Modal */}
      <HinduHumsafarBentoModal
        open={activeBento === 'hindu-humsafar'}
        closing={bentoClosing}
        onClose={closeBento}
        onPreviewImage={onPreviewImage}
      />
    </div>
  );
}
