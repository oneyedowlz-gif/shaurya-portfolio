import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type WheelEvent,
} from 'react';
import type { GraphicItem } from '../data/portfolio';
import type { LightboxImage } from './Lightbox';

interface SocialSpatialCorridorProps {
  items: GraphicItem[];
  onPreviewImage: (item: LightboxImage) => void;
}

interface SpatialKeyframe {
  offset: number;
  x: number;
  y: number;
  z: number;
  rotX: number;
  rotY: number;
  rotZ: number;
  scale: number;
  opacity: number;
  blur: number;
}

// Smoothly choreographed 3D Z-depth corridor spline with subtle pitch/roll poise that levels cleanly at center
const CORRIDOR_KEYFRAMES: SpatialKeyframe[] = [
  { offset: -2.8, x: -475, y: 36, z: -440, rotX: 3.5, rotY: 24, rotZ: -2.5, scale: 0.34, opacity: 0, blur: 2.2 },
  { offset: -2, x: -422, y: 22, z: -310, rotX: 2.5, rotY: 18, rotZ: -1.8, scale: 0.48, opacity: 0.26, blur: 1.2 },
  { offset: -1, x: -342, y: -12, z: -155, rotX: 1.5, rotY: 14, rotZ: -1.1, scale: 0.71, opacity: 0.9, blur: 0 },
  { offset: 0, x: -168, y: -6, z: 86, rotX: 0, rotY: 6.5, rotZ: 0, scale: 1.0, opacity: 1, blur: 0 },
  { offset: 1, x: 204, y: -116, z: -130, rotX: -2.8, rotY: -10, rotZ: 1.3, scale: 0.67, opacity: 0.95, blur: 0 },
  { offset: 2, x: 374, y: 78, z: -265, rotX: 2.4, rotY: -14, rotZ: -1.2, scale: 0.52, opacity: 0.88, blur: 0.2 },
  { offset: 3, x: 432, y: -48, z: -385, rotX: -2.2, rotY: -17, rotZ: 1.6, scale: 0.4, opacity: 0.56, blur: 0.8 },
  { offset: 4, x: 468, y: 18, z: -480, rotX: 1.8, rotY: -19, rotZ: -1.4, scale: 0.3, opacity: 0.14, blur: 1.6 },
  { offset: 4.8, x: 495, y: 34, z: -560, rotX: 2.2, rotY: -22, rotZ: 0, scale: 0.24, opacity: 0, blur: 2.4 },
];

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

function sampleCorridorPose(offset: number): Omit<SpatialKeyframe, 'offset'> {
  if (offset <= CORRIDOR_KEYFRAMES[0].offset) {
    const k = CORRIDOR_KEYFRAMES[0];
    return {
      x: k.x,
      y: k.y,
      z: k.z,
      rotX: k.rotX,
      rotY: k.rotY,
      rotZ: k.rotZ,
      scale: k.scale,
      opacity: k.opacity,
      blur: k.blur,
    };
  }
  const last = CORRIDOR_KEYFRAMES[CORRIDOR_KEYFRAMES.length - 1];
  if (offset >= last.offset) {
    return {
      x: last.x,
      y: last.y,
      z: last.z,
      rotX: last.rotX,
      rotY: last.rotY,
      rotZ: last.rotZ,
      scale: last.scale,
      opacity: last.opacity,
      blur: last.blur,
    };
  }
  for (let i = 0; i < CORRIDOR_KEYFRAMES.length - 1; i++) {
    const a = CORRIDOR_KEYFRAMES[i];
    const b = CORRIDOR_KEYFRAMES[i + 1];
    if (offset >= a.offset && offset <= b.offset) {
      const t = (offset - a.offset) / (b.offset - a.offset);
      return {
        x: lerp(a.x, b.x, t),
        y: lerp(a.y, b.y, t),
        z: lerp(a.z, b.z, t),
        rotX: lerp(a.rotX, b.rotX, t),
        rotY: lerp(a.rotY, b.rotY, t),
        rotZ: lerp(a.rotZ, b.rotZ, t),
        scale: lerp(a.scale, b.scale, t),
        opacity: lerp(a.opacity, b.opacity, t),
        blur: lerp(a.blur, b.blur, t),
      };
    }
  }
  return { x: 0, y: 0, z: 0, rotX: 0, rotY: 0, rotZ: 0, scale: 1, opacity: 1, blur: 0 };
}

const padIndex = (i: number) => String(i + 1).padStart(2, '0');

export function SocialSpatialCorridor({ items, onPreviewImage }: SocialSpatialCorridorProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const wheelLockRef = useRef<number>(0);
  const inViewRef = useRef<boolean>(true);
  const hoveringCardRef = useRef<boolean>(false);

  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [hoveredBgIdx, setHoveredBgIdx] = useState<number | null>(null);
  const [isPausedByHover, setIsPausedByHover] = useState<boolean>(false);
  const [dragDeltaPx, setDragDeltaPx] = useState<number>(0);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [cameraParallax, setCameraParallax] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [heroTilt, setHeroTilt] = useState<{ rx: number; ry: number; gx: number; gy: number }>({
    rx: 0,
    ry: 0,
    gx: 50,
    gy: 40,
  });

  const dragStartXRef = useRef<number | null>(null);
  const draggedRef = useRef<boolean>(false);

  // Track viewport visibility so 4s auto-shuffle pauses gracefully when scrolled offscreen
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

  // Silent 4-second auto-shuffle through the 3D corridor (pauses while hovering a card or dragging)
  useEffect(() => {
    if (items.length <= 1 || isDragging || isPausedByHover) return;
    const timer = window.setInterval(() => {
      if (!inViewRef.current || hoveringCardRef.current) return;
      setActiveIndex((prev) => (prev + 1) % items.length);
      setHeroTilt({ rx: 0, ry: 0, gx: 50, gy: 40 });
    }, 4000);
    return () => window.clearInterval(timer);
  }, [items.length, isDragging, isPausedByHover, activeIndex]);

  // Subtle tactile Web Audio tick strictly on manual user interactions
  const playStepSound = useCallback((dir: 1 | -1 = 1) => {
    if (typeof window === 'undefined') return;
    if (!audioCtxRef.current) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return;
      audioCtxRef.current = new AC();
    }
    const ctx = audioCtxRef.current;
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }
    if (ctx.state !== 'running') return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(dir > 0 ? 920 : 760, now);
    osc.frequency.exponentialRampToValueAtTime(340, now + 0.022);
    gain.gain.setValueAtTime(0.0008, now);
    gain.gain.linearRampToValueAtTime(0.042, now + 0.003);
    gain.gain.exponentialRampToValueAtTime(0.0005, now + 0.028);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.032);
  }, []);

  const goToIndex = useCallback(
    (nextIdx: number, dir: 1 | -1 = 1) => {
      if (items.length === 0) return;
      const safe = ((nextIdx % items.length) + items.length) % items.length;
      setHoveredBgIdx(null);
      setActiveIndex((prev) => {
        if (prev !== safe) playStepSound(dir);
        return safe;
      });
      setHeroTilt({ rx: 0, ry: 0, gx: 50, gy: 40 });
    },
    [items.length, playStepSound],
  );

  const stepCorridor = useCallback(
    (dir: 1 | -1) => {
      if (items.length === 0) return;
      playStepSound(dir);
      setActiveIndex((prev) => (prev + dir + items.length) % items.length);
      setHeroTilt({ rx: 0, ry: 0, gx: 50, gy: 40 });
    },
    [items.length, playStepSound],
  );

  // Clean pointer drag-to-glide through the 3D Z-corridor (only enters drag state after 10px movement so clicks stay instant!)
  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    if ((e.target as HTMLElement).closest('button[data-rail="true"]')) return;
    dragStartXRef.current = e.clientX;
    draggedRef.current = false;
    setDragDeltaPx(0);
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const stage = stageRef.current;
    if (stage && !isDragging) {
      const rect = stage.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5) * 2;
      setCameraParallax({ x: nx, y: ny });
    }

    if (dragStartXRef.current === null) return;
    const dx = e.clientX - dragStartXRef.current;
    if (!draggedRef.current && Math.abs(dx) > 10) {
      draggedRef.current = true;
      setIsDragging(true);
    }
    if (!draggedRef.current) return;

    const STEP_PX = 150;
    if (Math.abs(dx) >= STEP_PX) {
      const dir: 1 | -1 = dx < 0 ? 1 : -1;
      stepCorridor(dir);
      dragStartXRef.current = e.clientX;
      setDragDeltaPx(0);
    } else {
      setDragDeltaPx(dx);
    }
  };

  const finishDrag = () => {
    if (dragStartXRef.current !== null && Math.abs(dragDeltaPx) > 48) {
      stepCorridor(dragDeltaPx < 0 ? 1 : -1);
    }
    dragStartXRef.current = null;
    setIsDragging(false);
    setDragDeltaPx(0);
  };

  // Horizontal trackpad swipe (or Shift + Wheel) glides through the spatial corridor
  const handleWheel = (e: WheelEvent<HTMLDivElement>) => {
    const horiz = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.shiftKey ? e.deltaY : 0;
    if (Math.abs(horiz) < 12) return;
    e.preventDefault();
    const now = performance.now();
    if (now - wheelLockRef.current < 260) return;
    wheelLockRef.current = now;
    stepCorridor(horiz > 0 ? 1 : -1);
  };

  // Keyboard navigation when focused
  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      stepCorridor(1);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      stepCorridor(-1);
    } else if (e.key === 'Enter' && items[activeIndex]) {
      e.preventDefault();
      const item = items[activeIndex];
      onPreviewImage({
        src: item.image,
        title: item.title,
        subtitle: `${item.category} · ${item.subtitle}`,
      });
    }
  };

  // Release pointer capture gracefully if cursor leaves window while dragging
  useEffect(() => {
    if (!isDragging) return;
    const onWinUp = () => finishDrag();
    window.addEventListener('pointerup', onWinUp);
    window.addEventListener('pointercancel', onWinUp);
    return () => {
      window.removeEventListener('pointerup', onWinUp);
      window.removeEventListener('pointercancel', onWinUp);
    };
  });

  const activeItem = items[activeIndex] ?? items[0];
  const fractionalDrag = dragDeltaPx / 185; // dragging left advances positive items forward

  const handleHeroMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (isDragging) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const lx = (e.clientX - rect.left) / Math.max(rect.width, 1);
    const ly = (e.clientY - rect.top) / Math.max(rect.height, 1);
    setHeroTilt({
      rx: (0.5 - ly) * 9,
      ry: (lx - 0.5) * 10,
      gx: lx * 100,
      gy: ly * 100,
    });
  };

  if (!activeItem) return null;

  return (
    <div ref={containerRef} className="relative bg-[#ffffff]">
      {/* Minimal Studio Header Strip */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3 border-b border-black/8 pb-3">
        <div className="flex items-center gap-3">
          <p className="font-mono text-[11.5px] uppercase tracking-[0.18em] text-black/50">
            Social Posts · {padIndex(activeIndex)} / {padIndex(items.length - 1)}
          </p>
          {/* Subtle 4-second live auto-shuffle progress hairline */}
          <span
            aria-hidden="true"
            className="hidden h-[2px] w-12 overflow-hidden rounded-full bg-black/10 sm:inline-block"
          >
            {!isPausedByHover && !isDragging && (
              <span
                key={`prog-${activeIndex}`}
                className="animate-corridor-timer block h-full w-full bg-[#273ff5]"
              />
            )}
          </span>
          <span className="hidden text-[12px] text-black/42 sm:inline">
            Auto-shuffles every 4s · Click any print or drag to glide
          </span>
        </div>

        <div className="hidden items-center gap-1.5 md:flex">
          <button
            type="button"
            onClick={() => stepCorridor(-1)}
            aria-label="Previous social post"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-black/10 bg-white text-[16px] text-[#0a0a0a] transition-all duration-200 hover:border-[#273ff5] hover:text-[#273ff5]"
          >
            &#8249;
          </button>
          <button
            type="button"
            onClick={() => stepCorridor(1)}
            aria-label="Next social post"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-black/10 bg-white text-[16px] text-[#0a0a0a] transition-all duration-200 hover:border-[#273ff5] hover:text-[#273ff5]"
          >
            &#8250;
          </button>
        </div>
      </div>

      {/* === DESKTOP: 3D FLOATING SPATIAL DEPTH CORRIDOR === */}
      <div
        ref={stageRef}
        tabIndex={0}
        role="region"
        aria-label="3D Floating Spatial Depth Corridor — Social Posts"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishDrag}
        onPointerLeave={() => {
          setCameraParallax({ x: 0, y: 0 });
          setHoveredBgIdx(null);
          hoveringCardRef.current = false;
          setIsPausedByHover(false);
        }}
        onWheel={handleWheel}
        onKeyDown={handleKeyDown}
        className="relative hidden h-[585px] w-full cursor-grab overflow-clip bg-[#ffffff] select-none focus:outline-none active:cursor-grabbing md:block"
        style={{
          perspective: '1380px',
          perspectiveOrigin: `${50 + cameraParallax.x * 4.5}% ${48 + cameraParallax.y * 3.5}%`,
        }}
      >
        {/* Whisper-subtle atmospheric gallery glow behind foreground poster */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-[36%] h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(39, 63, 245, 0.045) 0%, rgba(255,255,255,0) 70%)',
          }}
        />

        {/* Staggered 3D Floating Poster Planes (perspective on stage + zIndex stacking ensures 100% reliable 2D/3D hit-testing on every depth card!) */}
        <div
          className="absolute inset-0 flex items-center justify-center"
          style={{ perspective: '1380px', perspectiveOrigin: `${50 + cameraParallax.x * 4.5}% ${48 + cameraParallax.y * 3.5}%` }}
        >
          {items.map((item, idx) => {
            const total = items.length;
            // Circular shortest signed offset biased slightly toward upcoming (+1..+4) and past (-1..-2)
            let rawOffset = idx - activeIndex;
            if (rawOffset > 4) rawOffset -= total;
            if (rawOffset < -total + 5) rawOffset += total;

            const offset = rawOffset + fractionalDrag;
            const pose = sampleCorridorPose(offset);
            const isHero = rawOffset === 0;
            const isVisible = pose.opacity > 0.03;
            const isBgHovered = !isHero && hoveredBgIdx === idx;

            // Subtle depth-layered camera parallax (deeper cards drift slightly less)
            const depthFactor = Math.max(0.18, 1 - Math.abs(offset) * 0.22);
            const camX = -cameraParallax.x * 14 * depthFactor;
            const camY = -cameraParallax.y * 10 * depthFactor;

            const finalX = pose.x + camX;
            const finalY = pose.y + camY + (isBgHovered ? -10 : 0);
            const finalZ = pose.z + (isBgHovered ? 52 : 0);
            const finalRotX = isHero
              ? pose.rotX + heroTilt.rx * 0.72
              : isBgHovered
                ? pose.rotX * 0.4
                : pose.rotX;
            const finalRotY = isHero
              ? pose.rotY + heroTilt.ry * 0.72
              : isBgHovered
                ? pose.rotY * 0.62
                : pose.rotY;
            const finalRotZ = isHero ? 0 : isBgHovered ? 0 : pose.rotZ;
            const finalScale = pose.scale * (isBgHovered ? 1.07 : 1);
            const zIndex = isHero ? 40 : Math.max(2, 34 - Math.round(Math.abs(offset) * 6)) + (isBgHovered ? 5 : 0);

            return (
              <div
                key={item.id}
                onMouseEnter={() => {
                  hoveringCardRef.current = true;
                  setIsPausedByHover(true);
                  if (!isHero && !isDragging) setHoveredBgIdx(idx);
                }}
                onMouseLeave={() => {
                  hoveringCardRef.current = false;
                  setIsPausedByHover(false);
                  if (!isHero) setHoveredBgIdx((curr) => (curr === idx ? null : curr));
                }}
                style={{
                  transform: `translate3d(${finalX.toFixed(1)}px, ${finalY.toFixed(1)}px, ${finalZ.toFixed(1)}px) rotateX(${finalRotX.toFixed(2)}deg) rotateY(${finalRotY.toFixed(2)}deg) rotateZ(${finalRotZ.toFixed(2)}deg) scale(${finalScale.toFixed(3)})`,
                  opacity: isBgHovered ? Math.min(1, pose.opacity + 0.18) : pose.opacity,
                  filter: pose.blur > 0.05 && !isBgHovered ? `blur(${pose.blur.toFixed(2)}px)` : 'none',
                  zIndex,
                  pointerEvents: isVisible ? 'auto' : 'none',
                  willChange: 'transform, opacity',
                  transition: isDragging
                    ? 'opacity 140ms ease'
                    : 'transform 900ms cubic-bezier(0.16, 1, 0.3, 1), opacity 680ms cubic-bezier(0.22, 1, 0.36, 1), filter 680ms ease',
                }}
                className="absolute flex flex-col items-center"
              >
                <button
                  type="button"
                  onMouseMove={isHero ? handleHeroMouseMove : undefined}
                  onMouseLeave={
                    isHero ? () => setHeroTilt({ rx: 0, ry: 0, gx: 50, gy: 40 }) : undefined
                  }
                  onClick={() => {
                    if (draggedRef.current) {
                      draggedRef.current = false;
                      return;
                    }
                    if (isHero) {
                      onPreviewImage({
                        src: item.image,
                        title: item.title,
                        subtitle: `${item.category} · ${item.subtitle}`,
                      });
                    } else {
                      goToIndex(idx, rawOffset > 0 ? 1 : -1);
                    }
                  }}
                  aria-label={
                    isHero
                      ? `Inspect ${item.title} full size`
                      : `Bring ${item.title} to foreground`
                  }
                  className={`group relative aspect-[4/5] w-[295px] cursor-pointer overflow-hidden rounded-[14px] bg-[#f4f4f2] text-left transition-all duration-300 active:scale-[0.97] focus:outline-none lg:w-[310px] ${
                    isHero
                      ? 'ring-1 ring-black/8 shadow-[0_32px_70px_rgba(15,23,42,0.18)]'
                      : isBgHovered
                        ? 'ring-2 ring-[#273ff5]/65 shadow-[0_28px_58px_rgba(39,63,245,0.22)]'
                        : 'ring-1 ring-black/6 shadow-[0_20px_46px_rgba(15,23,42,0.12)]'
                  }`}
                >
                  <img
                    src={item.image}
                    alt={item.title}
                    decoding="async"
                    draggable={false}
                    className={`h-full w-full object-cover transition-transform duration-600 ease-out ${
                      isHero ? 'group-hover:scale-[1.035]' : ''
                    }`}
                  />

                  {/* Subtle overhead gallery specular sheen on foreground hero poster */}
                  {isHero && (
                    <span
                      aria-hidden="true"
                      style={{
                        background: `radial-gradient(280px circle at ${heroTilt.gx}% ${heroTilt.gy}%, rgba(255,255,255,0.26) 0%, rgba(255,255,255,0) 68%)`,
                      }}
                      className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                    />
                  )}

                  {/* Subtle white atmospheric mist veil for deeper background posters */}
                  {!isHero && Math.abs(offset) > 1.5 && (
                    <span
                      aria-hidden="true"
                      style={{
                        opacity: Math.min(0.42, (Math.abs(offset) - 1.5) * 0.16),
                      }}
                      className="pointer-events-none absolute inset-0 bg-white transition-opacity duration-300 group-hover:opacity-0"
                    />
                  )}

                  {/* Subtle Hover Pill */}
                  {isHero ? (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute right-3 bottom-3 translate-y-1.5 rounded-full border border-white/25 bg-black/72 px-3 py-1 text-[11px] font-medium text-white opacity-0 backdrop-blur-sm transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100"
                    >
                      Inspect Full Size &#8599;
                    </span>
                  ) : (
                    isBgHovered && (
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-3 bottom-3 flex items-center justify-between rounded-full border border-white/25 bg-[#0a0a0a]/82 px-3 py-1.5 text-[11px] font-medium text-white shadow-md backdrop-blur-sm"
                      >
                        <span className="truncate">
                          {padIndex(idx)} · {item.title}
                        </span>
                        <span className="ml-1.5 text-[#8ea0ff]">&#8599;</span>
                      </span>
                    )
                  )}
                </button>

                {/* Soft Realistic Elliptical Floating Gallery Floor Shadow */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none mt-4 h-[16px] w-[76%] rounded-full"
                  style={{
                    background:
                      'radial-gradient(ellipse at center, rgba(15,23,42,0.18) 0%, rgba(15,23,42,0.05) 48%, transparent 76%)',
                    filter: 'blur(5px)',
                    opacity: isHero ? 0.9 : 0.55,
                  }}
                />
              </div>
            );
          })}
        </div>

        {/* Floating Editorial Campaign Typography Placard beside the Foreground Hero Poster */}
        <div
          key={activeItem.id}
          onMouseEnter={() => {
            hoveringCardRef.current = true;
            setIsPausedByHover(true);
          }}
          onMouseLeave={() => {
            hoveringCardRef.current = false;
            setIsPausedByHover(false);
          }}
          className="animate-placard-in pointer-events-auto absolute bottom-[106px] left-[calc(50%+6px)] z-45 max-w-[186px] lg:left-[calc(50%+12px)] lg:max-w-[196px]"
        >
          <p className="font-mono text-[22px] font-semibold tracking-tight text-[#273ff5]">
            {padIndex(activeIndex)}
          </p>
          <h3
            className="mt-1.5 text-[20px] leading-[1.12] font-semibold tracking-[-0.025em] text-[#0a0a0a] uppercase lg:text-[22px]"
            style={{ fontFamily: 'var(--font-heading)' }}
          >
            {activeItem.title}
          </h3>
          <p className="mt-2 font-mono text-[10px] leading-relaxed tracking-[0.11em] text-black/48 uppercase">
            {activeItem.subtitle} &mdash; Social Campaign
          </p>
          <button
            type="button"
            data-rail="true"
            onClick={() =>
              onPreviewImage({
                src: activeItem.image,
                title: activeItem.title,
                subtitle: `${activeItem.category} · ${activeItem.subtitle}`,
              })
            }
            className="mt-3 inline-flex cursor-pointer items-center gap-1.5 text-[11.5px] font-medium text-[#273ff5] transition-colors hover:text-[#1d2ed1]"
          >
            <span>Open full print</span>
            <span aria-hidden="true">&#8599;</span>
          </button>
        </div>

        {/* Right-Edge Vertical Floating Index Rail (01 — 10) matching Design 5 */}
        <nav
          aria-label="Social Posts Corridor Index"
          className="absolute top-1/2 right-2 z-50 flex -translate-y-1/2 flex-col items-end gap-1.5 lg:right-3"
        >
          {items.map((item, idx) => {
            const active = idx === activeIndex;
            return (
              <button
                key={item.id}
                type="button"
                data-rail="true"
                onClick={() => goToIndex(idx, idx >= activeIndex ? 1 : -1)}
                aria-current={active ? 'true' : undefined}
                aria-label={`Jump to ${padIndex(idx)} ${item.title}`}
                title={item.title}
                className="group/rail flex cursor-pointer items-center gap-2 py-0.5 focus:outline-none"
              >
                <span
                  className={`font-mono transition-all duration-200 ${
                    active
                      ? 'text-[12px] font-semibold text-[#0a0a0a]'
                      : 'text-[10.5px] text-black/35 group-hover/rail:text-[#0a0a0a]'
                  }`}
                >
                  {padIndex(idx)}
                </span>
                <span
                  className={`block h-[1.5px] transition-all duration-300 ${
                    active
                      ? 'w-5 bg-[#273ff5]'
                      : 'w-2.5 bg-black/15 group-hover/rail:w-4 group-hover/rail:bg-black/45'
                  }`}
                />
                <span
                  className={`block h-1.5 w-1.5 rounded-full transition-all duration-300 ${
                    active ? 'scale-100 bg-[#273ff5]' : 'scale-0 bg-transparent'
                  }`}
                />
              </button>
            );
          })}
        </nav>

        {/* Subtle Bottom-Center Glide Hint */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-4 z-40 flex flex-col items-center gap-1"
        >
          <span className="text-[11.5px] tracking-[0.02em] text-black/42">
            Drag or swipe to glide through gallery
          </span>
          <span className="text-[13px] leading-none text-black/28">&#8594;</span>
        </div>
      </div>

      {/* === MOBILE & SMALL TABLET: CLEAN INTERACTIVE CORRIDOR CARD + SWIPE RAIL === */}
      <div className="flex flex-col items-center py-4 md:hidden">
        <button
          type="button"
          onClick={() =>
            onPreviewImage({
              src: activeItem.image,
              title: activeItem.title,
              subtitle: `${activeItem.category} · ${activeItem.subtitle}`,
            })
          }
          className="relative aspect-[4/5] w-full max-w-[320px] overflow-hidden rounded-[16px] bg-[#f4f4f2] shadow-[0_22px_50px_rgba(15,23,42,0.16)] ring-1 ring-black/8"
        >
          <img
            src={activeItem.image}
            alt={activeItem.title}
            decoding="async"
            className="h-full w-full object-cover"
          />
        </button>

        <div className="mt-5 w-full max-w-[320px] text-left">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[16px] font-semibold text-[#273ff5]">
              {padIndex(activeIndex)}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => stepCorridor(-1)}
                aria-label="Previous social post"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-black/12 bg-white text-[15px]"
              >
                &#8249;
              </button>
              <button
                type="button"
                onClick={() => stepCorridor(1)}
                aria-label="Next social post"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-black/12 bg-white text-[15px]"
              >
                &#8250;
              </button>
            </div>
          </div>
          <h3
            className="mt-1 text-[19px] font-semibold tracking-tight text-[#0a0a0a] uppercase"
            style={{ fontFamily: 'var(--font-heading)' }}
          >
            {activeItem.title}
          </h3>
          <p className="mt-1 font-mono text-[10px] tracking-[0.12em] text-black/48 uppercase">
            {activeItem.subtitle}
          </p>
        </div>

        <div className="mt-5 flex flex-wrap justify-center gap-2">
          {items.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => goToIndex(idx, idx >= activeIndex ? 1 : -1)}
              className={`rounded-full px-2.5 py-1 font-mono text-[11px] transition-colors ${
                idx === activeIndex
                  ? 'bg-[#273ff5] text-white'
                  : 'bg-black/5 text-black/55'
              }`}
            >
              {padIndex(idx)}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
