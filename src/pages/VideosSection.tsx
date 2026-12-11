import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { Reveal } from '../components/Reveal';
import { VideoCinemaDeck } from '../components/VideoCinemaDeck';
import { VIDEO_ITEMS, type VideoItem } from '../data/portfolio';

type VideoFilter = 'All' | VideoItem['category'];

const FILTERS: VideoFilter[] = ['All', 'Reels & Ads', 'Motion Graphics', 'AI Videos'];

export function VideosSection() {
  const [filter, setFilter] = useState<VideoFilter>('All');
  const [cinemaVideo, setCinemaVideo] = useState<VideoItem | null>(null);

  const visibleVideos = useMemo(
    () => (filter === 'All' ? VIDEO_ITEMS : VIDEO_ITEMS.filter((v) => v.category === filter)),
    [filter],
  );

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
                Drag, swipe, or click any fanned reel to bring it into the spotlight — toggle live
                audio or screen it in full cinema mode.
              </p>
            </div>
          </div>
        </Reveal>

        {/* Minimalist Concept 06 Cobalt Filter Pills */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2.5" role="tablist" aria-label="Filter video categories">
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
            Drag or click side reels · Click center for Fullscreen
          </span>
        </div>
      </div>

      {/* Full-Bleed-Friendly 3D Perspective Cinema Deck (5 Fanned Glass Reels) */}
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
        <VideoCinemaDeck videos={visibleVideos} onOpenCinema={setCinemaVideo} />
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
          document.body,
        )}
    </section>
  );
}
