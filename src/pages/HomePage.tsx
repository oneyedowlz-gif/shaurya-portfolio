import { useCallback, useEffect, useRef, useState } from 'react';
import { PROFILE } from '../data/portfolio';
import { useTypewriter } from '../hooks/useTypewriter';
import type { SectionId } from '../routes';

const VIDEO_SRC = '/hero-video-4.mp4';
const SENSITIVITY = 0.8;

interface HeroSectionProps {
  onScrollToSection: (section: SectionId) => void;
}

export function HeroSection({ onScrollToSection }: HeroSectionProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const scrubBarRef = useRef<HTMLSpanElement | null>(null);
  const scrubTextRef = useRef<HTMLSpanElement | null>(null);
  const prevXRef = useRef<number | null>(null);
  const targetTimeRef = useRef<number>(0);
  const lastSeekRequestedRef = useRef<number>(0);
  const isSeekingRef = useRef<boolean>(false);

  const [pillsVisible, setPillsVisible] = useState(false);
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const { displayed, done } = useTypewriter(PROFILE.heroTypewriter, 38, 600);

  // Reveal action pills 400ms after page load, independent of typewriter completion
  useEffect(() => {
    const timer = setTimeout(() => {
      setPillsVisible(true);
    }, 400);

    return () => clearTimeout(timer);
  }, []);

  // Hide the fixed full-screen hero <video> layer once scrolled past the fold so lower sections scroll at 60/120fps
  useEffect(() => {
    let lastHidden = false;
    const syncVideoVisibility = () => {
      const hidden = window.scrollY > window.innerHeight + 60;
      if (hidden !== lastHidden && videoRef.current) {
        lastHidden = hidden;
        videoRef.current.style.visibility = hidden ? 'hidden' : 'visible';
      }
    };
    syncVideoVisibility();
    window.addEventListener('scroll', syncVideoVisibility, { passive: true });
    return () => window.removeEventListener('scroll', syncVideoVisibility);
  }, []);

  // Mouse-scrubbed video control (active while hero is in view, zero React re-renders!)
  useEffect(() => {
    const handleMouseMove = (event: MouseEvent) => {
      if (window.scrollY > window.innerHeight) {
        prevXRef.current = event.clientX;
        return;
      }

      const video = videoRef.current;
      if (!video || !Number.isFinite(video.duration) || video.duration <= 0) {
        prevXRef.current = event.clientX;
        return;
      }

      if (prevXRef.current === null) {
        prevXRef.current = event.clientX;
        return;
      }

      const delta = event.clientX - prevXRef.current;
      prevXRef.current = event.clientX;

      if (delta === 0) return;

      const offset = (delta / window.innerWidth) * SENSITIVITY * video.duration;
      const clamped = Math.max(0, Math.min(video.duration, targetTimeRef.current + offset));
      targetTimeRef.current = clamped;
      const pct = Math.round((clamped / video.duration) * 100);
      if (scrubBarRef.current) {
        scrubBarRef.current.style.width = `${Math.max(8, pct)}%`;
      }
      if (scrubTextRef.current) {
        scrubTextRef.current.textContent = `${pct}%`;
      }

      if (!isSeekingRef.current && Math.abs(clamped - lastSeekRequestedRef.current) > 0.001) {
        isSeekingRef.current = true;
        lastSeekRequestedRef.current = clamped;
        video.currentTime = clamped;
      }
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  const handleSeeked = useCallback(() => {
    const video = videoRef.current;
    if (!video) {
      isSeekingRef.current = false;
      return;
    }

    if (Math.abs(targetTimeRef.current - lastSeekRequestedRef.current) > 0.001) {
      lastSeekRequestedRef.current = targetTimeRef.current;
      video.currentTime = targetTimeRef.current;
    } else {
      isSeekingRef.current = false;
    }
  }, []);

  const handleLoadedMetadata = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    video.pause();
    targetTimeRef.current = video.currentTime;
    lastSeekRequestedRef.current = video.currentTime;
  }, []);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== undefined) {
        clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const handleCopyEmail = useCallback(() => {
    navigator.clipboard
      .writeText(PROFILE.email)
      .then(() => {
        setCopied(true);
        if (copyTimerRef.current !== undefined) {
          clearTimeout(copyTimerRef.current);
        }
        copyTimerRef.current = setTimeout(() => {
          setCopied(false);
        }, 1500);
      })
      .catch(() => {});
  }, []);

  const actionPills: { label: string; onClick: () => void }[] = [
    { label: 'View graphic work', onClick: () => onScrollToSection('graphics') },
    { label: 'Watch video reels', onClick: () => onScrollToSection('videos') },
    { label: 'Explore 3D art', onClick: () => onScrollToSection('3d-art') },
    { label: 'About & experience', onClick: () => onScrollToSection('about') },
  ];

  return (
    <section className="relative h-screen w-full overflow-hidden">
      {/* Background Video (mouse-scrub controlled) */}
      <video
        ref={videoRef}
        src={VIDEO_SRC}
        muted
        playsInline
        preload="auto"
        onSeeked={handleSeeked}
        onLoadedMetadata={handleLoadedMetadata}
        className="fixed inset-0 z-0 h-full w-full object-cover md:translate-x-[22%]"
        style={{
          objectPosition: 'center center',
          WebkitMaskImage: 'linear-gradient(to right, transparent 0%, black 10%)',
          maskImage: 'linear-gradient(to right, transparent 0%, black 10%)',
        }}
      />

      {/* Hero Content */}
      <div className="relative z-[1] flex h-screen flex-col justify-end overflow-hidden px-5 pb-16 sm:px-8 md:justify-center md:px-10 md:pb-0">
        <div className="relative z-10 max-w-xl">
          {/* 1. Blurred intro label */}
          <p
            className="pointer-events-none mb-5 select-none sm:mb-6"
            style={{
              fontSize: 'clamp(18px, 4vw, 26px)',
              lineHeight: 1.3,
              fontWeight: 400,
              color: '#0a0a0a',
              filter: 'blur(4px)',
            }}
          >
            Hey there, I&apos;m {PROFILE.name},
            <br />
            {PROFILE.role}
          </p>

          {/* 2. Typewriter text */}
          <p
            className="mb-5 text-[#0a0a0a] sm:mb-6"
            style={{
              fontSize: 'clamp(18px, 4vw, 26px)',
              lineHeight: 1.35,
              fontWeight: 400,
              minHeight: '54px',
            }}
          >
            {displayed}
            {!done && (
              <span
                className="animate-blink ml-[2px] inline-block h-[1.1em] w-[2px] bg-[#0a0a0a] align-middle"
                aria-hidden="true"
              />
            )}
          </p>

          {/* 3. Action pill buttons */}
          <div
            className="flex flex-wrap gap-y-1"
            style={{
              opacity: pillsVisible ? 1 : 0,
              transform: pillsVisible ? 'translateY(0)' : 'translateY(8px)',
              transition: 'opacity 0.4s ease, transform 0.4s ease',
            }}
          >
            {actionPills.map((pill) => (
              <button
                key={pill.label}
                type="button"
                onClick={pill.onClick}
                className="mx-[0.2em] mb-[0.4em] inline-flex cursor-pointer items-center justify-center whitespace-nowrap rounded-full border border-black/15 bg-white/90 px-4 py-[0.3em] text-[13px] text-black backdrop-blur-xs transition-all duration-200 hover:-translate-y-0.5 hover:bg-black hover:text-white hover:shadow-md sm:px-5 sm:text-[15px]"
              >
                {pill.label}
              </button>
            ))}

            <button
              type="button"
              onClick={handleCopyEmail}
              title={copied ? 'Copied!' : `Copy ${PROFILE.email}`}
              aria-label={
                copied
                  ? `Copied ${PROFILE.email} to clipboard`
                  : `Copy ${PROFILE.email} to clipboard`
              }
              className="mx-[0.2em] mb-[0.4em] inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full border border-[#0a0a0a] bg-white/50 px-4 py-[0.3em] text-[13px] text-[#0a0a0a] backdrop-blur-xs transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#0a0a0a] hover:text-white hover:shadow-md sm:gap-3 sm:px-5 sm:text-[15px]"
            >
              <span>
                {copied ? (
                  'Copied email!'
                ) : (
                  <>
                    Reach me:{' '}
                    <span className="underline underline-offset-1">{PROFILE.email}</span>
                  </>
                )}
              </span>
              <svg
                width="12"
                height="12"
                viewBox="0 0 12 12"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
                className="shrink-0"
              >
                <rect
                  x="4"
                  y="4"
                  width="6.5"
                  height="6.5"
                  rx="1"
                  stroke="currentColor"
                  strokeWidth="1.2"
                />
                <path
                  d="M8 4V2.5C8 1.94772 7.55228 1.5 7 1.5H2.5C1.94772 1.5 1.5 1.94772 1.5 2.5V7C1.5 7.55228 1.94772 8 2.5 8H4"
                  stroke="currentColor"
                  strokeWidth="1.2"
                />
              </svg>
            </button>
          </div>
        </div>

        {/* Sleek Bottom Interactive Scrub & Scroll HUD */}
        <div className="pointer-events-none absolute inset-x-0 bottom-5 z-10 hidden items-center justify-between px-5 sm:px-8 md:flex md:px-10">
          <div className="flex items-center gap-3 rounded-full border border-black/10 bg-white/75 px-3.5 py-1.5 text-[11px] font-mono text-black/60 backdrop-blur-md">
            <span className="tracking-wider uppercase">Move cursor to scrub</span>
            <span className="relative h-1 w-20 overflow-hidden rounded-full bg-black/10">
              <span
                ref={scrubBarRef}
                className="absolute inset-y-0 left-0 rounded-full bg-[#273ff5] transition-[width] duration-75"
                style={{ width: '8%' }}
              />
            </span>
            <span ref={scrubTextRef} className="w-7 text-right text-black/80">
              0%
            </span>
          </div>

          <button
            type="button"
            onClick={() => onScrollToSection('about')}
            className="pointer-events-auto inline-flex cursor-pointer items-center gap-2 rounded-full border border-black/12 bg-white/75 px-4 py-1.5 text-[12px] text-[#0a0a0a] backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#0a0a0a] hover:text-white"
          >
            <span>Explore portfolio</span>
            <span className="inline-block animate-bounce" aria-hidden="true">
              &#8595;
            </span>
          </button>
        </div>
      </div>
    </section>
  );
}
