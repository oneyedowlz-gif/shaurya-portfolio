import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Reveal } from '../components/Reveal';
import { VideoCinemaDeck } from '../components/VideoCinemaDeck';
import { VIDEO_ITEMS, type VideoItem } from '../data/portfolio';

type VideoFilter = 'All' | VideoItem['category'];

const FILTERS: VideoFilter[] = ['All', 'Reels & Ads', 'Motion Graphics', 'AI Videos'];
const pad2 = (n: number) => String(n).padStart(2, '0');

// Verified native aspect ratios for instant zero-shift rendering (auto-refined on metadata load)
const INITIAL_VIDEO_RATIOS: Record<string, number> = {
  'vid-efabnation': 9 / 16,
  'vid-paint-pour': 16 / 9,
  'vid-news': 16 / 9,
  'vid-commercial-1': 9 / 16,
  'vid-commercial-2': 9 / 16,
  'vid-reel-1': 9 / 16,
  'vid-mograph-1': 9 / 16,
  'vid-mograph-2': 9 / 16,
  'vid-mograph-3': 16 / 9,
  'vid-mograph-4': 16 / 9,
  'vid-ai-reequil': 16 / 9,
  'vid-ai-smalltalk': 16 / 9,
  'vid-ai-flower': 9 / 16,
  'vid-ai-mishuuu': 9 / 16,
  'vid-ai-concept': 9 / 16,
};

function getRatioLabel(ratio: number | undefined): string {
  if (!ratio || !Number.isFinite(ratio)) return 'Original';
  if (ratio > 1.55) return '16:9';
  if (ratio > 1.15) return '4:3';
  if (ratio >= 0.92 && ratio <= 1.15) return '1:1';
  if (ratio >= 0.72) return '4:5';
  return '9:16';
}

interface NativeRatioVideoCardProps {
  video: VideoItem;
  index: number;
  ratio?: number;
  isSpotlighted: boolean;
  onMeasureRatio: (id: string, ratio: number) => void;
  onSpotlightInDeck: (index: number) => void;
  onOpenCinema: (video: VideoItem) => void;
}

function NativeRatioVideoCard({
  video,
  index,
  ratio,
  isSpotlighted,
  onMeasureRatio,
  onSpotlightInDeck,
  onOpenCinema,
}: NativeRatioVideoCardProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [hoverPlaying, setHoverPlaying] = useState(false);

  const handleEnter = () => {
    setHoverPlaying(true);
    const el = videoRef.current;
    if (el) {
      void el.play().catch(() => {});
    }
  };

  const handleLeave = () => {
    setHoverPlaying(false);
    const el = videoRef.current;
    if (el) {
      el.pause();
    }
  };

  return (
    <article
      onClick={() => onOpenCinema(video)}
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
      className={`group flex h-full cursor-pointer flex-col overflow-hidden rounded-[22px] border bg-white transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 ${
        isSpotlighted
          ? 'border-[#273ff5]/55 shadow-[0_2px_6px_rgba(39,63,245,0.08),0_14px_34px_-6px_rgba(39,63,245,0.16)]'
          : 'border-black/10 shadow-[0_2px_6px_rgba(17,17,20,0.04),0_12px_28px_-8px_rgba(17,17,20,0.1)] hover:border-black/25 hover:shadow-[0_18px_38px_-8px_rgba(17,17,20,0.16)]'
      }`}
    >
      {/* True Native Aspect Ratio Video Frame — 0% Cropping */}
      <div
        className="relative w-full overflow-hidden bg-[#0c0c10]"
        style={ratio ? { aspectRatio: `${ratio}` } : undefined}
      >
        <video
          ref={videoRef}
          src={`${video.src}#t=0.5`}
          muted
          loop
          playsInline
          preload="metadata"
          onLoadedMetadata={(e) => {
            const vw = e.currentTarget.videoWidth;
            const vh = e.currentTarget.videoHeight;
            if (vw > 0 && vh > 0) {
              onMeasureRatio(video.id, vw / vh);
            }
          }}
          className="block h-full w-full object-contain transition-transform duration-500 ease-out group-hover:scale-[1.02]"
        />

        {/* Subtle Top/Bottom Scrims for Crisp Floating Badges */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/35 via-transparent to-black/48 opacity-85 transition-opacity duration-300 group-hover:opacity-100"
        />

        {/* Top-Left Index + Live Preview Status */}
        <div className="pointer-events-none absolute top-3 left-3 flex items-center gap-1.5">
          <span className="inline-flex items-center justify-center rounded-full bg-white/94 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#0a0a0a] shadow-sm">
            {pad2(index + 1)}
          </span>
          {hoverPlaying && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-black/58 px-2.5 py-0.5 text-[10.5px] font-medium text-white backdrop-blur-md">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#4ade80]" />
              <span>Playing</span>
            </span>
          )}
        </div>

        {/* Top-Right Native Aspect Ratio Pill */}
        <span className="pointer-events-none absolute top-3 right-3 rounded-full border border-white/22 bg-black/52 px-2.5 py-0.5 font-mono text-[10.5px] text-white/90 backdrop-blur-md">
          {getRatioLabel(ratio)}
        </span>

        {/* Center Liquid-Glass Play Indicator on Hover */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border border-white/45 bg-black/45 px-3.5 py-1.5 text-[12px] font-medium text-white shadow-lg backdrop-blur-md transition-all duration-250 ${
              hoverPlaying ? 'scale-100 opacity-100' : 'scale-95 opacity-0 group-hover:opacity-100'
            }`}
          >
            <span>&#9654;</span>
            <span>Watch Fullscreen</span>
          </span>
        </div>
      </div>

      {/* Clean Editorial Footer */}
      <div className="flex items-start justify-between gap-3 p-4">
        <div className="min-w-0">
          <h3
            className="truncate text-[16.5px] font-medium tracking-tight text-[#0a0a0a]"
            style={{ fontFamily: 'var(--font-heading)' }}
          >
            {video.title}
          </h3>
          <p className="mt-0.5 truncate text-[13px] text-black/55">{video.subtitle}</p>
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onSpotlightInDeck(index);
          }}
          title="Load this video into the 3D Cinema Deck above"
          className={`shrink-0 cursor-pointer rounded-full border px-2.5 py-1 font-mono text-[10.5px] font-medium transition-colors ${
            isSpotlighted
              ? 'border-[#273ff5] bg-[#273ff5] text-white'
              : 'border-black/12 bg-[#f7f7f9] text-black/65 hover:border-[#273ff5] hover:text-[#273ff5]'
          }`}
        >
          {isSpotlighted ? 'In Deck' : '3D Deck ↑'}
        </button>
      </div>
    </article>
  );
}

export function VideosSection() {
  const verticalDeckRef = useRef<HTMLDivElement | null>(null);
  const widescreenDeckRef = useRef<HTMLDivElement | null>(null);
  const [filter, setFilter] = useState<VideoFilter>('All');
  const [verticalActiveIdx, setVerticalActiveIdx] = useState<number>(0);
  const [widescreenActiveIdx, setWidescreenActiveIdx] = useState<number>(0);
  const [ratios, setRatios] = useState<Record<string, number>>(INITIAL_VIDEO_RATIOS);
  const [cinemaVideo, setCinemaVideo] = useState<VideoItem | null>(null);

  const visibleVideos = useMemo(
    () => (filter === 'All' ? VIDEO_ITEMS : VIDEO_ITEMS.filter((v) => v.category === filter)),
    [filter],
  );

  // Split visible videos cleanly into 2 completely independent format sections:
  // 01 · Vertical Reels (9:16) & 02 · Widescreen Films (16:9)
  const { verticalVideos, widescreenVideos } = useMemo(() => {
    const vertical: VideoItem[] = [];
    const widescreen: VideoItem[] = [];
    visibleVideos.forEach((video) => {
      const r = ratios[video.id] ?? 9 / 16;
      if (r > 1.15) {
        widescreen.push(video);
      } else {
        vertical.push(video);
      }
    });
    return { verticalVideos: vertical, widescreenVideos: widescreen };
  }, [visibleVideos, ratios]);

  // Reset both deck indices cleanly whenever category filter changes
  useEffect(() => {
    setVerticalActiveIdx(0);
    setWidescreenActiveIdx(0);
  }, [filter]);

  const handleMeasureRatio = useCallback((id: string, ratio: number) => {
    setRatios((prev) => {
      if (prev[id] && Math.abs(prev[id] - ratio) < 0.01) return prev;
      return { ...prev, [id]: ratio };
    });
  }, []);

  const handleSpotlightVertical = useCallback((idx: number) => {
    setVerticalActiveIdx(idx);
    verticalDeckRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, []);

  const handleSpotlightWidescreen = useCallback((idx: number) => {
    setWidescreenActiveIdx(idx);
    widescreenDeckRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, []);

  useEffect(() => {
    if (!cinemaVideo) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setCinemaVideo(null);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [cinemaVideo]);

  return (
    <section
      id="videos"
      className="scroll-mt-24 overflow-x-clip border-t border-black/10 bg-[#fefefe] py-20 text-[#0a0a0a] sm:py-28"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8 md:px-10">
        {/* Swiss Editorial Header */}
        <Reveal>
          <div className="grid gap-6 md:grid-cols-12 md:items-end">
            <div className="md:col-span-8">
              <p className="mb-4 font-mono text-[12px] uppercase tracking-[0.16em] text-black/45">
                02 · Video Gallery · Edits, Motion &amp; AI
              </p>
              <h2
                className="tracking-tight text-[#0a0a0a]"
                style={{
                  fontFamily: 'var(--font-heading)',
                  fontSize: 'clamp(34px, 5.2vw, 56px)',
                  lineHeight: 1.06,
                }}
              >
                High-retention reels, motion graphics, and AI commercials.
              </h2>
            </div>
            <div className="md:col-span-4">
              <p className="text-[16px] leading-relaxed text-black/58">
                Explore the 3D spotlight deck or browse every video below in its true original
                aspect ratio — hover to preview or click for full cinema audio.
              </p>
            </div>
          </div>
        </Reveal>

        {/* Minimalist Concept 06 Cobalt Filter Pills */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
          <div
            className="flex flex-wrap items-center gap-2.5"
            role="tablist"
            aria-label="Filter video categories"
          >
            {FILTERS.map((tab) => {
              const count =
                tab === 'All'
                  ? VIDEO_ITEMS.length
                  : VIDEO_ITEMS.filter((v) => v.category === tab).length;
              const active = filter === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(tab)}
                  className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-4 py-1.5 text-[13.5px] font-medium transition-all duration-200 ${
                    active
                      ? 'border-[#273ff5] bg-[#273ff5] text-white shadow-[0_8px_20px_rgba(39,63,245,0.28)]'
                      : 'border-black/14 bg-white text-[#0a0a0a] hover:border-black/40'
                  }`}
                >
                  <span>{tab}</span>
                  <span
                    className={`font-mono text-[11.5px] ${
                      active ? 'text-white/80' : 'text-black/42'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
          <span className="hidden font-mono text-[11.5px] text-black/42 sm:inline">
            Auto-fits 9:16, 4:5 &amp; 16:9 · Zero crop
          </span>
        </div>
      </div>

      {/* ===================================================================
          SECTION 01 · VERTICAL REELS (9:16) — Pure 9:16 3D Deck + All 9:16 Grid
         =================================================================== */}
      {verticalVideos.length > 0 && (
        <div className="mt-12 sm:mt-14">
          <div className="mx-auto max-w-6xl px-5 sm:px-8 md:px-10">
            <div className="flex flex-wrap items-end justify-between gap-3 border-t border-black/10 pt-8">
              <div>
                <p className="font-mono text-[11.5px] uppercase tracking-[0.16em] text-[#273ff5]">
                  01 · Vertical Reels · 9:16 Format ({pad2(verticalVideos.length)})
                </p>
                <h3
                  className="mt-1 text-[24px] tracking-tight text-[#0a0a0a] sm:text-[30px]"
                  style={{ fontFamily: 'var(--font-heading)' }}
                >
                  Portrait Reels &amp; Vertical Edits
                </h3>
              </div>
              <span className="font-mono text-[11.5px] text-black/45">
                Drag or click side reels · Full 9:16 ratio
              </span>
            </div>
          </div>

          <div ref={verticalDeckRef} className="mx-auto max-w-[1280px] px-4 sm:px-6">
            <VideoCinemaDeck
              videos={verticalVideos}
              variant="vertical"
              activeIndex={verticalActiveIdx}
              onActiveIndexChange={setVerticalActiveIdx}
              ratios={ratios}
              onMeasureRatio={handleMeasureRatio}
              onOpenCinema={setCinemaVideo}
            />
          </div>

          <div className="mx-auto mt-12 max-w-6xl px-5 sm:px-8 md:px-10">
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {verticalVideos.map((video, idx) => (
                <NativeRatioVideoCard
                  key={video.id}
                  video={video}
                  index={idx}
                  ratio={ratios[video.id]}
                  isSpotlighted={idx === verticalActiveIdx}
                  onMeasureRatio={handleMeasureRatio}
                  onSpotlightInDeck={handleSpotlightVertical}
                  onOpenCinema={setCinemaVideo}
                />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================
          SECTION 02 · WIDESCREEN FILMS (16:9) — Pure 16:9 3D Deck + All 16:9 Grid
         =================================================================== */}
      {widescreenVideos.length > 0 && (
        <div className="mt-16 sm:mt-24">
          <div className="mx-auto max-w-6xl px-5 sm:px-8 md:px-10">
            <div className="flex flex-wrap items-end justify-between gap-3 border-t border-black/10 pt-10">
              <div>
                <p className="font-mono text-[11.5px] uppercase tracking-[0.16em] text-[#273ff5]">
                  02 · Widescreen Films · 16:9 Format ({pad2(widescreenVideos.length)})
                </p>
                <h3
                  className="mt-1 text-[24px] tracking-tight text-[#0a0a0a] sm:text-[30px]"
                  style={{ fontFamily: 'var(--font-heading)' }}
                >
                  Commercials, Brand Films &amp; Motion Cuts
                </h3>
              </div>
              <span className="font-mono text-[11.5px] text-black/45">
                Drag or click side films · Full 16:9 ratio
              </span>
            </div>
          </div>

          <div ref={widescreenDeckRef} className="mx-auto max-w-[1280px] px-4 sm:px-6">
            <VideoCinemaDeck
              videos={widescreenVideos}
              variant="widescreen"
              activeIndex={widescreenActiveIdx}
              onActiveIndexChange={setWidescreenActiveIdx}
              ratios={ratios}
              onMeasureRatio={handleMeasureRatio}
              onOpenCinema={setCinemaVideo}
            />
          </div>

          <div className="mx-auto mt-12 max-w-6xl px-5 sm:px-8 md:px-10">
            <div className="grid gap-6 md:grid-cols-2">
              {widescreenVideos.map((video, idx) => (
                <NativeRatioVideoCard
                  key={video.id}
                  video={video}
                  index={idx}
                  ratio={ratios[video.id]}
                  isSpotlighted={idx === widescreenActiveIdx}
                  onMeasureRatio={handleMeasureRatio}
                  onSpotlightInDeck={handleSpotlightWidescreen}
                  onOpenCinema={setCinemaVideo}
                />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Fullscreen Cinema Screening Modal (portaled above fixed navbar) */}
      {cinemaVideo &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={cinemaVideo.title}
            onClick={() => setCinemaVideo(null)}
            className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90 p-5 backdrop-blur-xl sm:p-10"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-white/15 bg-[#0a0a0c] shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setCinemaVideo(null)}
                aria-label="Close cinema player"
                className="absolute right-4 top-4 z-10 inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-black/60 text-[20px] text-white backdrop-blur-md transition-colors hover:bg-white hover:text-black"
              >
                &#215;
              </button>

              <div className="flex max-h-[76vh] items-center justify-center bg-black">
                <video
                  src={cinemaVideo.src}
                  controls
                  autoPlay
                  playsInline
                  className="max-h-[76vh] w-full object-contain"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 px-6 py-4 text-white">
                <div>
                  <h3 className="text-[19px]" style={{ fontFamily: 'var(--font-heading)' }}>
                    {cinemaVideo.title}
                  </h3>
                  <p className="text-[14px] text-white/60">{cinemaVideo.subtitle}</p>
                </div>
                <div className="flex items-center gap-2">
                  {ratios[cinemaVideo.id] && (
                    <span className="rounded-full border border-white/15 bg-white/8 px-3 py-1 font-mono text-[11px] text-white/75">
                      {getRatioLabel(ratios[cinemaVideo.id])}
                    </span>
                  )}
                  <span className="rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-[12px] text-white/85">
                    {cinemaVideo.category}
                  </span>
                </div>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </section>
  );
}
