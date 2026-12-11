import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type WheelEvent,
} from 'react';
import type { VideoItem } from '../data/portfolio';

interface VideoCinemaDeckProps {
  videos: VideoItem[];
  variant: 'vertical' | 'widescreen';
  activeIndex: number;
  onActiveIndexChange: (nextIndex: number) => void;
  ratios: Record<string, number>;
  onMeasureRatio: (id: string, ratio: number) => void;
  onOpenCinema: (video: VideoItem) => void;
}

const pad2 = (n: number) => String(n).padStart(2, '0');

/** Computes crisp, uniform card dimensions tailored to either the Vertical (9:16) or Widescreen (16:9) deck */
function getCardSize(
  variant: 'vertical' | 'widescreen',
  ratio: number | undefined,
  isCenter: boolean,
  compact: boolean,
) {
  if (variant === 'widescreen') {
    const r = ratio && Number.isFinite(ratio) && ratio > 1.15 && ratio < 2.6 ? ratio : 16 / 9;
    if (isCenter) {
      const w = compact ? 316 : 564;
      const h = Math.round(w / r);
      return { width: w, height: h };
    }
    const w = compact ? 236 : 408;
    const h = Math.round(w / r);
    return { width: w, height: h };
  }

  // Vertical 9:16 Reel Deck
  const r = ratio && Number.isFinite(ratio) && ratio > 0.35 && ratio <= 1.15 ? ratio : 9 / 16;
  if (isCenter) {
    const maxH = compact ? 380 : 472;
    const w = Math.max(compact ? 214 : 264, Math.min(compact ? 260 : 340, Math.round(maxH * r)));
    return { width: w, height: maxH };
  }
  const maxH = compact ? 356 : 440;
  const w = Math.max(compact ? 198 : 244, Math.min(compact ? 240 : 310, Math.round(maxH * r)));
  return { width: w, height: maxH };
}

export function VideoCinemaDeck({
  videos,
  variant,
  activeIndex,
  onActiveIndexChange,
  ratios,
  onMeasureRatio,
  onOpenCinema,
}: VideoCinemaDeckProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const centerVideoRef = useRef<HTMLVideoElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const wheelLockRef = useRef<number>(0);
  const inViewRef = useRef<boolean>(true);
  const dragStartXRef = useRef<number | null>(null);
  const draggedRef = useRef<boolean>(false);

  const [hoveredSideIdx, setHoveredSideIdx] = useState<number | null>(null);
  const [isMuted, setIsMuted] = useState<boolean>(true);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [progress, setProgress] = useState<number>(0);
  const [dragDeltaPx, setDragDeltaPx] = useState<number>(0);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [stageWidth, setStageWidth] = useState<number>(1120);

  // Measure container width so fanned spacing adapts fluidly across desktop/tablet/mobile
  useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const measure = () => setStageWidth(el.getBoundingClientRect().width || 1120);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Pause active video automatically when scrolled offscreen (0% idle CPU)
  useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      (entries) => {
        const visible = Boolean(entries[0]?.isIntersecting);
        inViewRef.current = visible;
        const vid = centerVideoRef.current;
        if (!vid) return;
        if (visible && !isPaused) {
          void vid.play().catch(() => {});
        } else if (!visible) {
          vid.pause();
        }
      },
      { rootMargin: '80px', threshold: 0.1 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [isPaused]);

  // Whisper-soft tactile click SFX on manual card change
  const playDeckTick = useCallback((dir: 1 | -1 = 1) => {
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
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(dir > 0 ? 1140 : 940, now);
    osc.frequency.exponentialRampToValueAtTime(410, now + 0.018);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.045, now + 0.0025);
    g.gain.exponentialRampToValueAtTime(0.0006, now + 0.022);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.024);
  }, []);

  const total = videos.length;
  const safeActive = total > 0 ? ((activeIndex % total) + total) % total : 0;
  const activeVideo = videos[safeActive];

  // Auto-play newly centered reel when activeIndex changes
  useEffect(() => {
    const vid = centerVideoRef.current;
    if (!vid) return;
    vid.muted = isMuted;
    setProgress(0);
    if (!isPaused && inViewRef.current) {
      void vid.play().catch(() => {});
    }
  }, [safeActive, activeVideo?.src, isMuted, isPaused]);

  const goTo = useCallback(
    (nextIdx: number, dir: 1 | -1 = 1) => {
      if (total <= 0) return;
      const normalized = ((nextIdx % total) + total) % total;
      if (normalized !== safeActive) {
        playDeckTick(dir);
      }
      onActiveIndexChange(normalized);
      setIsPaused(false);
    },
    [total, safeActive, playDeckTick, onActiveIndexChange],
  );

  const step = useCallback(
    (dir: 1 | -1) => {
      if (total <= 1) return;
      playDeckTick(dir);
      onActiveIndexChange((safeActive + dir + total) % total);
      setIsPaused(false);
    },
    [total, safeActive, playDeckTick, onActiveIndexChange],
  );

  // Drag-to-scrub horizontally across the 3D fanned deck
  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button[data-control="true"]')) return;
    dragStartXRef.current = e.clientX;
    draggedRef.current = false;
    setDragDeltaPx(0);
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (dragStartXRef.current === null) return;
    const dx = e.clientX - dragStartXRef.current;
    if (!draggedRef.current && Math.abs(dx) > 10) {
      draggedRef.current = true;
      setIsDragging(true);
    }
    if (!draggedRef.current) return;

    const STEP_PX = 145;
    if (Math.abs(dx) >= STEP_PX) {
      step(dx < 0 ? 1 : -1);
      dragStartXRef.current = e.clientX;
      setDragDeltaPx(0);
    } else {
      setDragDeltaPx(dx);
    }
  };

  const finishDrag = () => {
    if (dragStartXRef.current !== null && Math.abs(dragDeltaPx) > 48) {
      step(dragDeltaPx < 0 ? 1 : -1);
    }
    dragStartXRef.current = null;
    setIsDragging(false);
    setDragDeltaPx(0);
  };

  // Trackpad horizontal swipe or Shift + Wheel smoothly rotates the deck
  const handleWheel = (e: WheelEvent<HTMLDivElement>) => {
    const horiz = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.shiftKey ? e.deltaY : 0;
    if (Math.abs(horiz) < 12) return;
    e.preventDefault();
    const now = performance.now();
    if (now - wheelLockRef.current < 260) return;
    wheelLockRef.current = now;
    step(horiz > 0 ? 1 : -1);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      step(1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      step(-1);
    } else if (e.key === 'Enter' && activeVideo) {
      e.preventDefault();
      onOpenCinema(activeVideo);
    } else if (e.key.toLowerCase() === 'm') {
      setIsMuted((m) => !m);
    }
  };

  if (total === 0) return null;

  // Responsive fan spread tailored cleanly to Vertical (9:16) vs Widescreen (16:9) decks
  const isCompact = stageWidth < 640;
  const isMedium = stageWidth >= 640 && stageWidth < 960;
  const isWide = variant === 'widescreen';

  const spread1 = isWide
    ? isCompact
      ? 195
      : isMedium
        ? 275
        : 356
    : isCompact
      ? 162
      : isMedium
        ? 230
        : 278;
  const spread2 = isWide
    ? isCompact
      ? 315
      : isMedium
        ? 445
        : 558
    : isCompact
      ? 270
      : isMedium
        ? 398
        : 492;
  const fractionalDrag = dragDeltaPx / 210;

  return (
    <div className="relative mt-4 select-none sm:mt-6">
      {/* 3D Perspective Fanned Glass Reels Stage */}
      <div
        ref={stageRef}
        tabIndex={0}
        role="region"
        aria-label={
          isWide ? '3D Widescreen Films Cinema Deck' : '3D Vertical Reels Cinema Deck'
        }
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        onPointerLeave={() => {
          finishDrag();
          setHoveredSideIdx(null);
        }}
        onWheel={handleWheel}
        onKeyDown={handleKeyDown}
        className={`relative mx-auto flex w-full max-w-[1240px] cursor-grab items-center justify-center overflow-visible focus:outline-none active:cursor-grabbing ${
          isWide
            ? 'h-[260px] sm:h-[368px] md:h-[396px]'
            : 'h-[455px] sm:h-[520px] md:h-[548px]'
        }`}
        style={{ perspective: '1450px' }}
      >
        {videos.map((video, idx) => {
          let rawOffset = idx - safeActive;
          if (rawOffset > total / 2) rawOffset -= total;
          if (rawOffset < -total / 2) rawOffset += total;

          const absRaw = Math.abs(rawOffset);
          if (absRaw > 3) return null;

          const offset = rawOffset + fractionalDrag;
          const abs = Math.abs(offset);
          const sign = offset === 0 ? 0 : Math.sign(offset);
          const isCenter = rawOffset === 0;
          const isSideHovered = !isCenter && hoveredSideIdx === idx;
          const cardSize = getCardSize(variant, ratios[video.id], isCenter, isCompact);

          let translateX = 0;
          if (abs <= 1) {
            translateX = sign * abs * spread1;
          } else if (abs <= 2) {
            translateX = sign * (spread1 + (abs - 1) * (spread2 - spread1));
          } else {
            translateX = sign * (spread2 + (abs - 2) * 145);
          }

          const baseRotateY =
            abs < 0.01 ? 0 : -sign * (Math.min(1, abs) * 20 + Math.max(0, abs - 1) * 10);
          const rotateY = isSideHovered ? baseRotateY * 0.72 : baseRotateY;

          const scale =
            abs < 0.01
              ? 1
              : Math.max(0.68, 1 - Math.min(1, abs) * 0.13 - Math.max(0, abs - 1) * 0.11) +
                (isSideHovered ? 0.032 : 0);

          const translateY = isCenter ? -10 : isSideHovered ? -12 : Math.min(2, abs) * 5;
          const opacity = abs > 2.45 ? 0 : isCenter ? 1 : abs <= 1.2 ? 0.96 : 0.88;
          const zIndex = isCenter ? 40 : 30 - Math.round(abs * 6) + (isSideHovered ? 3 : 0);

          return (
            <div
              key={video.id}
              onMouseEnter={() => {
                if (!isCenter) setHoveredSideIdx(idx);
              }}
              onMouseLeave={() => {
                if (!isCenter) setHoveredSideIdx((cur) => (cur === idx ? null : cur));
              }}
              style={{
                transform: `translate3d(${translateX.toFixed(1)}px, ${translateY.toFixed(1)}px, 0) rotateY(${rotateY.toFixed(2)}deg) scale(${scale.toFixed(3)})`,
                opacity,
                zIndex,
                pointerEvents: abs > 2.4 ? 'none' : 'auto',
                transition: isDragging
                  ? 'opacity 140ms ease'
                  : 'transform 600ms cubic-bezier(0.22, 1, 0.36, 1), opacity 420ms ease',
              }}
              className="absolute flex flex-col items-center"
            >
              {/* Adaptive-Ratio Double-Bezel Electric Cobalt Glass Frame */}
              <div
                onClick={() => {
                  if (draggedRef.current) {
                    draggedRef.current = false;
                    return;
                  }
                  if (isCenter) {
                    onOpenCinema(video);
                  } else {
                    goTo(idx, rawOffset > 0 ? 1 : -1);
                  }
                }}
                role="button"
                tabIndex={isCenter ? 0 : -1}
                aria-label={
                  isCenter
                    ? `Watch ${video.title} in fullscreen cinema`
                    : `Bring ${video.title} to center`
                }
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    if (isCenter) onOpenCinema(video);
                    else goTo(idx, rawOffset > 0 ? 1 : -1);
                  }
                }}
                className={`group relative cursor-pointer transition-all duration-400 focus:outline-none ${
                  isCenter
                    ? 'rounded-[28px] border-[1.5px] border-[#273ff5]/70 bg-white/85 p-[5px] shadow-[0_26px_64px_rgba(39,63,245,0.16),0_14px_34px_rgba(15,23,42,0.14)] backdrop-blur-md'
                    : isSideHovered
                      ? 'rounded-[24px] border border-[#273ff5]/45 bg-white/70 p-[2px] shadow-[0_22px_48px_rgba(15,23,42,0.18)]'
                      : 'rounded-[24px] border border-black/8 bg-transparent p-0 shadow-[0_18px_40px_rgba(15,23,42,0.14)]'
                }`}
              >
                <div
                  style={{
                    width: `${cardSize.width}px`,
                    height: `${cardSize.height}px`,
                    transition: 'width 420ms cubic-bezier(0.22, 1, 0.36, 1), height 420ms cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                  className="relative overflow-hidden rounded-[22px] bg-[#0c0c10]"
                >
                  {/* Video Surface: object-contain inside exact-ratio frame => 100% uncropped! */}
                  <video
                    ref={isCenter ? centerVideoRef : undefined}
                    src={`${video.src}#t=0.5`}
                    muted={isCenter ? isMuted : true}
                    loop={isCenter}
                    playsInline
                    preload={absRaw <= 2 ? 'metadata' : 'none'}
                    onLoadedMetadata={(e) => {
                      const vw = e.currentTarget.videoWidth;
                      const vh = e.currentTarget.videoHeight;
                      if (vw > 0 && vh > 0) {
                        onMeasureRatio(video.id, vw / vh);
                      }
                    }}
                    onTimeUpdate={
                      isCenter
                        ? (e) => {
                            const dur = e.currentTarget.duration;
                            if (Number.isFinite(dur) && dur > 0) {
                              setProgress(e.currentTarget.currentTime / dur);
                            }
                          }
                        : undefined
                    }
                    className={`h-full w-full object-contain transition-transform duration-500 ease-out ${
                      isCenter
                        ? ''
                        : isSideHovered
                          ? 'brightness-95'
                          : 'brightness-[0.84] saturate-[0.94]'
                    }`}
                  />

                  {/* Soft Scrims for Crisp Glass Pill Legibility */}
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-0 transition-opacity duration-300 ${
                      isCenter
                        ? 'bg-gradient-to-b from-black/38 via-transparent to-black/62'
                        : 'bg-gradient-to-b from-black/22 via-transparent to-black/52'
                    }`}
                  />

                  {/* SIDE CARD WHITE NUMBER BADGE */}
                  {!isCenter && (
                    <span
                      className={`pointer-events-none absolute top-3.5 inline-flex items-center justify-center rounded-full bg-white/95 px-2.5 py-0.5 font-mono text-[11px] font-semibold tracking-tight text-[#0a0a0a] shadow-[0_4px_12px_rgba(0,0,0,0.2)] ${
                        rawOffset < 0 ? 'left-3.5' : 'right-3.5'
                      }`}
                    >
                      {pad2(idx + 1)}
                    </span>
                  )}

                  {/* SIDE CARD HOVER PEEK TITLE */}
                  {!isCenter && (
                    <div
                      className={`pointer-events-none absolute inset-x-3 bottom-3.5 flex items-center justify-between gap-2 rounded-full border border-white/22 bg-black/62 px-3 py-1.5 text-[11.5px] font-medium text-white backdrop-blur-md transition-all duration-250 ${
                        isSideHovered ? 'translate-y-0 opacity-100' : 'translate-y-1.5 opacity-0'
                      }`}
                    >
                      <span className="truncate">{video.title}</span>
                      <span aria-hidden="true" className="shrink-0 text-white/75">
                        {rawOffset > 0 ? '←' : '→'}
                      </span>
                    </div>
                  )}

                  {/* CENTER CARD FLOATING LIQUID-GLASS CONTROLS (Sound Off/On + Fullscreen ↗) */}
                  {isCenter && (
                    <div className="absolute inset-x-3 top-3 z-20 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        data-control="true"
                        onClick={(e) => {
                          e.stopPropagation();
                          playDeckTick(-1);
                          setIsMuted((m) => !m);
                        }}
                        aria-label={isMuted ? 'Turn sound on' : 'Mute sound'}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/30 bg-black/48 px-3 py-1 text-[11.5px] font-medium text-white shadow-sm backdrop-blur-md transition-all duration-200 hover:bg-white hover:text-[#0a0a0a]"
                      >
                        <span className="inline-flex h-2.5 items-end gap-[2px]" aria-hidden="true">
                          <span
                            className={`w-[2px] rounded-full bg-current transition-all ${
                              isMuted ? 'h-1 opacity-50' : 'h-2.5 animate-pulse'
                            }`}
                          />
                          <span
                            className={`w-[2px] rounded-full bg-current transition-all ${
                              isMuted ? 'h-1.5 opacity-50' : 'h-1.5 animate-pulse'
                            }`}
                            style={{ animationDelay: '120ms' }}
                          />
                          <span
                            className={`w-[2px] rounded-full bg-current transition-all ${
                              isMuted ? 'h-1 opacity-50' : 'h-2 animate-pulse'
                            }`}
                            style={{ animationDelay: '240ms' }}
                          />
                        </span>
                        <span>{isMuted ? 'Sound Off' : 'Sound On'}</span>
                      </button>

                      <button
                        type="button"
                        data-control="true"
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenCinema(video);
                        }}
                        aria-label={`Watch ${video.title} fullscreen`}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-white/30 bg-black/48 px-3 py-1 text-[11.5px] font-medium text-white shadow-sm backdrop-blur-md transition-all duration-200 hover:bg-white hover:text-[#0a0a0a]"
                      >
                        <span>Fullscreen</span>
                        <span aria-hidden="true">&#8599;</span>
                      </button>
                    </div>
                  )}

                  {/* CENTER CARD BOTTOM GLASS CAPTION PILL + COBALT PROGRESS HAIRLINE */}
                  {isCenter && (
                    <div className="pointer-events-none absolute inset-x-3 bottom-3.5 z-20 flex flex-col items-center gap-2">
                      <div className="inline-flex max-w-full items-center gap-2 rounded-full border border-white/25 bg-black/52 px-3.5 py-1.5 text-[12px] font-medium tracking-tight text-white shadow-md backdrop-blur-md">
                        <span className="truncate">{video.title}</span>
                      </div>

                      <div className="h-[2.5px] w-[72%] overflow-hidden rounded-full bg-white/22">
                        <div
                          className="h-full rounded-full bg-[#273ff5] transition-[width] duration-150"
                          style={{
                            width: `${Math.min(100, Math.max(4, progress * 100)).toFixed(1)}%`,
                          }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Soft Neutral Gallery Floor Cast Shadow */}
              <div
                aria-hidden="true"
                className="pointer-events-none mt-4 h-[18px] w-[78%] rounded-full"
                style={{
                  background: isCenter
                    ? 'radial-gradient(ellipse at center, rgba(15,23,42,0.22) 0%, rgba(15,23,42,0.08) 46%, transparent 74%)'
                    : 'radial-gradient(ellipse at center, rgba(15,23,42,0.16) 0%, rgba(15,23,42,0.05) 48%, transparent 74%)',
                }}
              />
            </div>
          );
        })}
      </div>

      {/* Bottom Minimalist Dotted Chevron Scrubber + Subtle Active Metadata */}
      <div className="mt-2 flex flex-col items-center gap-3">
        <div className="flex items-center gap-3.5">
          <button
            type="button"
            data-control="true"
            onClick={() => step(-1)}
            aria-label="Previous video reel"
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-black/12 bg-white text-[18px] text-[#0a0a0a] shadow-[0_4px_12px_rgba(15,23,42,0.06)] transition-all duration-200 hover:scale-105 hover:border-black/30 hover:bg-[#fafafa]"
          >
            &#8249;
          </button>

          <div role="tablist" aria-label="Select video reel" className="flex items-center gap-2 px-1">
            {videos.map((v, idx) => {
              const active = idx === safeActive;
              return (
                <button
                  key={v.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-label={`Jump to ${v.title}`}
                  title={v.title}
                  onClick={() => goTo(idx, idx >= safeActive ? 1 : -1)}
                  className={`cursor-pointer rounded-full transition-all duration-300 ${
                    active
                      ? 'h-2 w-2.5 scale-125 bg-[#273ff5] shadow-[0_0_10px_rgba(39,63,245,0.45)]'
                      : 'h-2 w-2 bg-black/16 hover:scale-125 hover:bg-black/42'
                  }`}
                />
              );
            })}
          </div>

          <button
            type="button"
            data-control="true"
            onClick={() => step(1)}
            aria-label="Next video reel"
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-black/12 bg-white text-[18px] text-[#0a0a0a] shadow-[0_4px_12px_rgba(15,23,42,0.06)] transition-all duration-200 hover:scale-105 hover:border-black/30 hover:bg-[#fafafa]"
          >
            &#8250;
          </button>
        </div>

        {/* Crisp Editorial Readout for Active Reel */}
        {activeVideo && (
          <div className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-[13px] tracking-tight text-[#0a0a0a]">
            <span className="font-mono text-[11.5px] text-[#273ff5]">
              {pad2(safeActive + 1)} / {pad2(total)}
            </span>
            <span className="font-medium">{activeVideo.title}</span>
            <span className="text-black/25">·</span>
            <span className="text-black/52">{activeVideo.subtitle}</span>
            <span className="hidden text-black/25 sm:inline">·</span>
            <span className="hidden rounded-full border border-black/10 bg-[#f6f6f8] px-2.5 py-0.5 text-[11.5px] text-black/62 sm:inline-block">
              {activeVideo.category}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
