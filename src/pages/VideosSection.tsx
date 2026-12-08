import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Reveal } from '../components/Reveal';
import { TiltCard } from '../components/TiltCard';
import { VIDEO_ITEMS, type VideoItem } from '../data/portfolio';

type VideoFilter = 'All' | VideoItem['category'];

const FILTERS: VideoFilter[] = ['All', 'Reels & Ads', 'Motion Graphics', 'AI Videos'];

interface ReelCardProps {
  video: VideoItem;
  onOpenCinema: (video: VideoItem) => void;
}

function ReelCard({ video, onOpenCinema }: ReelCardProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [hoverPlaying, setHoverPlaying] = useState(false);

  const handleEnter = () => {
    setHoverPlaying(true);
    const el = videoRef.current;
    if (el) {
      el.play().catch(() => {});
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
    <TiltCard
      onClick={() => onOpenCinema(video)}
      maxTilt={5}
      className="group flex flex-col overflow-hidden rounded-2xl border border-black/10 bg-white transition-colors hover:border-black/30"
    >
      <div
        onMouseEnter={handleEnter}
        onMouseLeave={handleLeave}
        className="relative aspect-[4/5] w-full overflow-hidden bg-[#0c0c0f]"
      >
        <video
          ref={videoRef}
          src={video.src}
          muted
          loop
          playsInline
          preload="metadata"
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />

        {/* Subtle Dark Cinema Gradient Overlay */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-black/15 transition-opacity duration-300"
        />

        {/* Live Preview Indicator on Hover */}
        <div className="pointer-events-none absolute left-3 top-3 flex items-center gap-1.5 rounded-full border border-white/25 bg-black/55 px-2.5 py-1 text-[11px] text-white backdrop-blur-md">
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              hoverPlaying ? 'bg-[#4ade80] animate-pulse' : 'bg-white/60'
            }`}
          />
          <span>{hoverPlaying ? 'Previewing' : video.category}</span>
        </div>

        {/* Center Floating Liquid Glass Play Pill */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <span
            className={`inline-flex items-center gap-2 rounded-full border border-white/50 bg-white/20 px-4 py-2 text-[13px] font-medium text-white shadow-lg backdrop-blur-md transition-all duration-300 ${
              hoverPlaying ? 'scale-105 bg-white/30' : 'scale-95 opacity-85'
            }`}
          >
            <span>&#9654;</span>
            <span>Watch reel</span>
          </span>
        </div>
      </div>

      <div className="flex items-start justify-between gap-3 p-5">
        <div>
          <h3
            className="text-[18px] tracking-tight text-[#0a0a0a]"
            style={{ fontFamily: 'var(--font-heading)' }}
          >
            {video.title}
          </h3>
          <p className="mt-1 text-[14px] text-black/55">{video.subtitle}</p>
        </div>
        <span className="shrink-0 rounded-full border border-black/10 bg-[#f7f7f7] px-2.5 py-0.5 text-[12px] text-black/65">
          {video.category}
        </span>
      </div>
    </TiltCard>
  );
}

export function VideosSection() {
  const [filter, setFilter] = useState<VideoFilter>('All');
  const [cinemaVideo, setCinemaVideo] = useState<VideoItem | null>(null);

  const visibleVideos =
    filter === 'All' ? VIDEO_ITEMS : VIDEO_ITEMS.filter((v) => v.category === filter);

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
      className="scroll-mt-20 border-t border-black/10 bg-[#fefefe] py-20 text-[#0a0a0a] sm:py-28"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8 md:px-10">
        {/* Header */}
        <Reveal>
          <div className="grid gap-8 md:grid-cols-12 md:items-end">
            <div className="md:col-span-8">
              <p className="mb-4 text-[13px] uppercase tracking-[0.14em] text-black/45">
                02 · Video Gallery · Edits, Motion &amp; AI
              </p>
              <h2
                className="tracking-tight text-[#0a0a0a]"
                style={{
                  fontFamily: 'var(--font-heading)',
                  fontSize: 'clamp(34px, 5.5vw, 60px)',
                  lineHeight: 1.05,
                }}
              >
                High-retention reels, motion graphics, and AI commercials.
              </h2>
            </div>
            <div className="md:col-span-4">
              <p className="text-[17px] leading-relaxed text-black/60">
                Hover any reel for an instant motion preview, or click to screen it in full cinema
                mode with audio.
              </p>
            </div>
          </div>
        </Reveal>

        {/* Filter Pills */}
        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-b border-black/10 pb-6">
          <div className="flex flex-wrap gap-2">
            {FILTERS.map((tab) => {
              const count =
                tab === 'All'
                  ? VIDEO_ITEMS.length
                  : VIDEO_ITEMS.filter((v) => v.category === tab).length;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFilter(tab)}
                  className={`cursor-pointer rounded-full border px-4 py-1.5 text-[14px] transition-all duration-200 ${
                    filter === tab
                      ? 'border-[#0a0a0a] bg-[#0a0a0a] text-white shadow-sm'
                      : 'border-black/15 bg-white text-[#0a0a0a] hover:border-[#0a0a0a]'
                  }`}
                >
                  {tab} ({count})
                </button>
              );
            })}
          </div>
          <span className="text-[14px] text-black/45">
            Hover to preview · Click to watch full screen
          </span>
        </div>

        {/* Video Grid */}
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {visibleVideos.map((video, idx) => (
            <Reveal key={video.id} delayMs={(idx % 3) * 65}>
              <ReelCard video={video} onOpenCinema={setCinemaVideo} />
            </Reveal>
          ))}
        </div>
      </div>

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
              className="relative flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-white/15 bg-[#0a0a0c] shadow-2xl"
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
                <span className="rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-[12px] text-white/85">
                  {cinemaVideo.category}
                </span>
              </div>
            </div>
          </div>,
          document.body
        )}
    </section>
  );
}
