import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import type { GraphicItem } from '../data/portfolio';
import type { LightboxImage } from './Lightbox';
import { OpheliaBentoModal } from './OpheliaBentoCard';

interface LogosCreativeShowcaseProps {
  logos: GraphicItem[];
  onPreviewImage: (item: LightboxImage) => void;
}

type ShowcaseConcept = 'accordion' | 'coverflow';

const SECTORS: Record<string, string> = {
  'logo-ophelia': 'Fine Jewelry',
  'logo-breakfast-club': 'Cafe & Brunch',
  'logo-paint-pour': 'Art & Lounge',
  'logo-plant-shack': 'Botanical Studio',
  'logo-kid-venture': 'Kids & Toys',
  'logo-bomber-head': 'Streetwear',
  'logo-malibu-suites': 'Boutique Hotel',
  'logo-hind-hum': 'Heritage',
};

const padIndex = (i: number) => String(i + 1).padStart(2, '0');

export function LogosCreativeShowcase({ logos, onPreviewImage }: LogosCreativeShowcaseProps) {
  const [concept, setConcept] = useState<ShowcaseConcept>('accordion');

  // Concept 2 (Accordion Strips) active expanded index — starts on Ophelia (0)
  const [accordionActive, setAccordionActive] = useState<number>(0);

  // Concept 4 (3D Cover-Flow Horizon) active centered index — starts on Ophelia (0)
  const [coverIndex, setCoverIndex] = useState<number>(0);
  const dragStartXRef = useRef<number | null>(null);
  const draggedRef = useRef<boolean>(false);

  // Shared Ophelia 8-Tile Brand Bento modal state
  const [bentoOpen, setBentoOpen] = useState(false);
  const [bentoClosing, setBentoClosing] = useState(false);
  const openTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const enteredBoardRef = useRef(false);

  const clearTimers = useCallback(() => {
    if (openTimerRef.current !== undefined) {
      clearTimeout(openTimerRef.current);
      openTimerRef.current = undefined;
    }
    if (closeTimerRef.current !== undefined) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = undefined;
    }
  }, []);

  const openBentoNow = useCallback(() => {
    clearTimers();
    setBentoClosing(false);
    setBentoOpen(true);
  }, [clearTimers]);

  const scheduleBentoOpen = useCallback(
    (delayMs = 420) => {
      clearTimers();
      setBentoClosing(false);
      openTimerRef.current = setTimeout(() => {
        setBentoOpen(true);
      }, delayMs);
    },
    [clearTimers],
  );

  const cancelPendingBentoOpen = useCallback(() => {
    if (openTimerRef.current !== undefined) {
      clearTimeout(openTimerRef.current);
      openTimerRef.current = undefined;
    }
  }, []);

  const closeBento = useCallback(() => {
    clearTimers();
    setBentoClosing(true);
    closeTimerRef.current = setTimeout(() => {
      setBentoOpen(false);
      setBentoClosing(false);
      enteredBoardRef.current = false;
    }, 220);
  }, [clearTimers]);

  useEffect(() => clearTimers, [clearTimers]);

  const inspectLogo = useCallback(
    (item: GraphicItem) => {
      if (item.id === 'logo-ophelia') {
        openBentoNow();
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

  // Drag-to-scrub support for 3D Cover-Flow Horizon
  const handleCoverPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    dragStartXRef.current = e.clientX;
    draggedRef.current = false;
  };

  const handleCoverPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (dragStartXRef.current === null) return;
    const dx = e.clientX - dragStartXRef.current;
    if (Math.abs(dx) > 48) {
      draggedRef.current = true;
      const step = dx < 0 ? 1 : -1;
      setCoverIndex((prev) => (prev + step + logos.length) % logos.length);
      dragStartXRef.current = e.clientX;
    }
  };

  const handleCoverPointerUp = () => {
    dragStartXRef.current = null;
  };

  const centeredLogo = logos[coverIndex] ?? logos[0];

  return (
    <div className="relative bg-[#fefefe] py-4 sm:py-6">
      {/* Minimal Header Row: Archival Eyebrow + Concept 2 / Concept 4 Comparison Switcher */}
      <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="font-mono text-[12px] tracking-[0.18em] text-black/45 uppercase">
            Logos · 01 — {padIndex(logos.length - 1)}
          </span>
          <span className="hidden h-px w-10 bg-black/12 sm:inline-block" aria-hidden="true" />
          <span className="hidden text-[12.5px] text-black/45 sm:inline">
            {concept === 'accordion'
              ? 'Hover any strip to expand · Ophelia blooms Brand Bento'
              : 'Click, drag, or scrub horizon · Ophelia blooms Brand Bento'}
          </span>
        </div>

        {/* Clean Minimal Switcher to Compare Concept 2 vs Concept 4 Live */}
        <div
          role="tablist"
          aria-label="Logo showcase layout styles"
          className="inline-flex items-center rounded-full border border-black/10 bg-[#f5f5f6] p-1 text-[12.5px]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={concept === 'accordion'}
            onClick={() => {
              cancelPendingBentoOpen();
              setConcept('accordion');
            }}
            className={`cursor-pointer rounded-full px-3.5 py-1.5 font-medium tracking-tight transition-all duration-250 ${
              concept === 'accordion'
                ? 'bg-[#0a0a0a] text-white shadow-xs'
                : 'text-black/55 hover:text-[#0a0a0a]'
            }`}
          >
            02 · Accordion Strips
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={concept === 'coverflow'}
            onClick={() => {
              cancelPendingBentoOpen();
              setConcept('coverflow');
            }}
            className={`cursor-pointer rounded-full px-3.5 py-1.5 font-medium tracking-tight transition-all duration-250 ${
              concept === 'coverflow'
                ? 'bg-[#0a0a0a] text-white shadow-xs'
                : 'text-black/55 hover:text-[#0a0a0a]'
            }`}
          >
            04 · 3D Cover-Flow
          </button>
        </div>
      </div>

      {/* =====================================================================
          CONCEPT 2: HORIZONTAL ACCORDION STRIPS (EXPAND-ON-HOVER FILMSTRIP)
         ===================================================================== */}
      {concept === 'accordion' ? (
        <div className="w-full">
          {/* Desktop & Tablet: Single Horizontal Row of 8 Expanding Vertical Strips */}
          <div
            className="hidden h-[400px] w-full items-stretch gap-2.5 sm:flex md:h-[440px] lg:h-[470px]"
            role="list"
            aria-label="Horizontal accordion brand logos"
          >
            {logos.map((item, idx) => {
              const isExpanded = idx === accordionActive;
              const isOphelia = item.id === 'logo-ophelia';
              const sector = SECTORS[item.id] ?? item.subtitle;

              return (
                <button
                  key={item.id}
                  type="button"
                  role="listitem"
                  onMouseEnter={() => {
                    setAccordionActive(idx);
                    if (isOphelia) {
                      scheduleBentoOpen(480);
                    } else {
                      cancelPendingBentoOpen();
                    }
                  }}
                  onMouseLeave={() => {
                    if (isOphelia) {
                      cancelPendingBentoOpen();
                    }
                  }}
                  onFocus={() => setAccordionActive(idx)}
                  onClick={() => inspectLogo(item)}
                  aria-label={`${padIndex(idx)} ${item.title} — ${item.subtitle}`}
                  aria-expanded={isExpanded}
                  className="group relative flex h-full min-w-0 cursor-pointer overflow-hidden rounded-[22px] border border-black/10 bg-[#141417] text-left shadow-[0_8px_24px_rgba(15,23,42,0.06)] transition-[flex-grow,box-shadow,border-color] duration-600 ease-[cubic-bezier(0.22,1,0.36,1)] focus:outline-none"
                  style={{
                    flexGrow: isExpanded ? 5.2 : 0.85,
                    flexBasis: 0,
                    boxShadow: isExpanded
                      ? '0 22px 48px rgba(15, 23, 42, 0.14)'
                      : '0 4px 14px rgba(15, 23, 42, 0.05)',
                  }}
                >
                  {/* Full-Bleed Artwork with Smooth Monochrome-to-Color Reveal */}
                  <img
                    src={item.image}
                    alt={item.title}
                    decoding="async"
                    draggable={false}
                    className={`h-full w-full object-cover transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isExpanded
                        ? 'scale-[1.01] grayscale-0 brightness-100 saturate-100'
                        : 'scale-[1.08] grayscale-[82%] brightness-[0.86] saturate-[0.35] group-hover:grayscale-[35%]'
                    }`}
                  />

                  {/* Subtle Editorial Bottom Scrim for Legible Caption */}
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-0 transition-opacity duration-500 ${
                      isExpanded
                        ? 'bg-gradient-to-t from-black/72 via-black/12 to-transparent opacity-100'
                        : 'bg-gradient-to-t from-black/60 via-black/10 to-black/10 opacity-85'
                    }`}
                  />

                  {/* Top-Right Ophelia Interactive Brand Bento Pill (when expanded) */}
                  {isOphelia && (
                    <span
                      className={`absolute top-4 right-4 inline-flex items-center gap-1.5 rounded-full border border-[#f2d6a7]/50 bg-[#2a1222]/86 px-3 py-1 text-[11.5px] font-medium text-[#f8e7c9] shadow-sm backdrop-blur-sm transition-all duration-400 ${
                        isExpanded
                          ? 'translate-y-0 opacity-100'
                          : 'pointer-events-none -translate-y-2 opacity-0'
                      }`}
                    >
                      <span aria-hidden="true">&#10022;</span>
                      <span>Brand Bento</span>
                    </span>
                  )}

                  {/* Collapsed Strip Minimal Numbering at Bottom Center */}
                  <span
                    aria-hidden={isExpanded}
                    className={`pointer-events-none absolute inset-x-0 bottom-4 text-center font-mono text-[12px] tracking-[0.14em] text-white/90 transition-opacity duration-250 ${
                      isExpanded ? 'opacity-0' : 'opacity-100'
                    }`}
                  >
                    {padIndex(idx)}
                  </span>

                  {/* Expanded Minimal Caption Footer */}
                  <div
                    className={`pointer-events-none absolute inset-x-5 bottom-5 flex items-end justify-between gap-4 transition-all duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isExpanded
                        ? 'translate-y-0 opacity-100 delay-100'
                        : 'translate-y-3 opacity-0'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="font-mono text-[11px] tracking-[0.16em] text-white/70 uppercase">
                        {padIndex(idx)} · {sector}
                      </p>
                      <h3
                        className="mt-0.5 truncate text-[22px] tracking-tight text-white md:text-[25px]"
                        style={{ fontFamily: 'var(--font-heading)' }}
                      >
                        {item.title}
                      </h3>
                    </div>

                    <span className="shrink-0 rounded-full border border-white/30 bg-white/18 px-3 py-1 text-[12px] font-medium text-white backdrop-blur-sm">
                      {isOphelia ? 'Open Bento ↗' : 'Inspect ↗'}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Mobile Accordion Fallback: Clean Tap-to-Expand Horizontal Scroll */}
          <div className="flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2 sm:hidden">
            {logos.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => inspectLogo(item)}
                className="relative h-64 w-56 shrink-0 snap-center overflow-hidden rounded-2xl border border-black/10 bg-[#141417] text-left"
              >
                <img
                  src={item.image}
                  alt={item.title}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent p-3.5">
                  <p className="font-mono text-[10px] tracking-widest text-white/70">
                    {padIndex(idx)}
                  </p>
                  <p className="text-[15px] font-medium text-white">{item.title}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      ) : (
        /* =====================================================================
            CONCEPT 4: INTERACTIVE 3D COVER-FLOW HORIZON
           ===================================================================== */
        <div className="relative overflow-clip py-2 sm:py-4">
          {/* Delicate Centered Calligraphic Editorial Heading */}
          <div className="mb-3 text-center">
            <h3
              className="font-normal tracking-[0.01em] text-[#1d2b4f]"
              style={{
                fontFamily: "'Pinyon Script', Georgia, 'Times New Roman', serif",
                fontSize: 'clamp(38px, 4.8vw, 58px)',
                lineHeight: 1.08,
              }}
            >
              Selected Brand Identities
            </h3>
          </div>

          {/* 3D Perspective Cover-Flow Horizon Stage */}
          <div
            onPointerDown={handleCoverPointerDown}
            onPointerMove={handleCoverPointerMove}
            onPointerUp={handleCoverPointerUp}
            onPointerCancel={handleCoverPointerUp}
            onPointerLeave={handleCoverPointerUp}
            className="relative mx-auto flex h-[340px] w-full max-w-[1140px] cursor-grab items-center justify-center select-none active:cursor-grabbing sm:h-[400px] md:h-[430px]"
            style={{ perspective: '1350px' }}
          >
            {/* Subtle Left / Right Horizon Navigation Chevrons (infinite circular loop) */}
            <button
              type="button"
              onClick={() => {
                cancelPendingBentoOpen();
                setCoverIndex((i) => (i - 1 + logos.length) % logos.length);
              }}
              aria-label="Previous logo"
              className="absolute left-2 z-40 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-black/10 bg-white/85 text-[20px] text-[#0a0a0a] shadow-sm backdrop-blur-md transition-all duration-200 hover:scale-105 hover:bg-white sm:left-4"
            >
              &#8249;
            </button>
            <button
              type="button"
              onClick={() => {
                cancelPendingBentoOpen();
                setCoverIndex((i) => (i + 1) % logos.length);
              }}
              aria-label="Next logo"
              className="absolute right-2 z-40 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-black/10 bg-white/85 text-[20px] text-[#0a0a0a] shadow-sm backdrop-blur-md transition-all duration-200 hover:scale-105 hover:bg-white sm:right-4"
            >
              &#8250;
            </button>

            {/* The 8 3D Cover-Flow Cards + Soft Gallery Floor Reflections (symmetrical circular horizon!) */}
            {logos.map((item, idx) => {
              const total = logos.length;
              let offset = idx - coverIndex;
              if (offset > total / 2) offset -= total;
              if (offset < -total / 2) offset += total;
              const abs = Math.abs(offset);
              const isCenter = offset === 0;
              const isOphelia = item.id === 'logo-ophelia';

              // Symmetrical Apple Cover-Flow geometry: balanced wings on both left & right!
              const sign = Math.sign(offset);
              const translateX = isCenter
                ? 0
                : sign * (210 + (abs - 1) * 116);
              const translateZ = isCenter ? 60 : -55 - (abs - 1) * 58;
              const rotateY = isCenter ? 0 : -sign * Math.min(54, 42 + (abs - 1) * 4);
              const scale = isCenter ? 1 : Math.max(0.62, 0.84 - (abs - 1) * 0.08);
              const opacity = abs > 3 ? 0 : isCenter ? 1 : Math.max(0.32, 0.88 - (abs - 1) * 0.22);
              const zIndex = 30 - abs;

              return (
                <div
                  key={item.id}
                  onMouseEnter={() => {
                    if (isCenter && isOphelia) {
                      scheduleBentoOpen(460);
                    }
                  }}
                  onMouseLeave={() => {
                    if (isOphelia) {
                      cancelPendingBentoOpen();
                    }
                  }}
                  style={{
                    transform: `translate3d(${translateX}px, ${isCenter ? -14 : 0}px, ${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`,
                    opacity,
                    zIndex,
                    pointerEvents: abs > 3 ? 'none' : 'auto',
                  }}
                  className="absolute flex flex-col items-center transition-all duration-550 ease-[cubic-bezier(0.22,1,0.36,1)]"
                >
                  {/* Main Square Artwork Card */}
                  <button
                    type="button"
                    onClick={() => {
                      if (draggedRef.current) return;
                      if (isCenter) {
                        inspectLogo(item);
                      } else {
                        cancelPendingBentoOpen();
                        setCoverIndex(idx);
                      }
                    }}
                    aria-label={
                      isCenter
                        ? `Inspect ${item.title}`
                        : `Bring ${item.title} to center`
                    }
                    className={`group relative h-[230px] w-[230px] cursor-pointer overflow-hidden rounded-[22px] border bg-white text-left transition-shadow duration-500 focus:outline-none sm:h-[285px] sm:w-[285px] md:h-[305px] md:w-[305px] ${
                      isCenter
                        ? 'border-black/12 shadow-[0_26px_65px_rgba(15,23,42,0.18)]'
                        : 'border-black/8 shadow-[0_14px_34px_rgba(15,23,42,0.1)] hover:border-black/25'
                    }`}
                  >
                    <img
                      src={item.image}
                      alt={item.title}
                      decoding="async"
                      draggable={false}
                      className={`h-full w-full object-cover transition-transform duration-700 ${
                        isCenter ? 'group-hover:scale-[1.04]' : 'brightness-[0.94]'
                      }`}
                    />

                    {/* Subtle Top-Right Brand Bento Pill on Centered Ophelia */}
                    {isCenter && isOphelia && (
                      <span className="absolute top-3.5 right-3.5 inline-flex items-center gap-1 rounded-full border border-[#f2d6a7]/50 bg-[#2a1222]/88 px-2.5 py-0.5 text-[11px] font-medium text-[#f8e7c9] shadow-sm backdrop-blur-sm">
                        <span aria-hidden="true">&#10022;</span>
                        <span>Brand Bento</span>
                      </span>
                    )}

                    {/* Subtle Center Hover Inspect Pill */}
                    {isCenter && (
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute right-3.5 bottom-3.5 translate-y-1.5 rounded-full border border-white/30 bg-black/72 px-3 py-1 text-[11.5px] font-medium text-white opacity-0 backdrop-blur-sm transition-all duration-250 group-hover:translate-y-0 group-hover:opacity-100"
                      >
                        {isOphelia ? 'Open Bento ↗' : 'Inspect ↗'}
                      </span>
                    )}
                  </button>

                  {/* Delicate Soft Gallery Floor Reflection Beneath Card */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none mt-2 h-[54px] w-[230px] overflow-hidden rounded-[22px] opacity-[0.18] sm:w-[285px] md:w-[305px]"
                    style={{
                      transform: 'scaleY(-1)',
                      WebkitMaskImage:
                        'linear-gradient(to top, rgba(0,0,0,0.6) 0%, transparent 88%)',
                      maskImage:
                        'linear-gradient(to top, rgba(0,0,0,0.6) 0%, transparent 88%)',
                    }}
                  >
                    <img
                      src={item.image}
                      alt=""
                      aria-hidden="true"
                      className="h-[230px] w-full object-cover sm:h-[285px] md:h-[305px]"
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Minimal Centered Dotted Horizon Scrubber + Active Brand Readout */}
          <div className="mt-1 flex flex-col items-center gap-3">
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
                    onClick={() => {
                      cancelPendingBentoOpen();
                      setCoverIndex(idx);
                    }}
                    className={`cursor-pointer rounded-full transition-all duration-300 ${
                      active
                        ? 'h-2 w-7 bg-[#0a0a0a]'
                        : 'h-2 w-2 bg-black/18 hover:bg-black/45'
                    }`}
                  />
                );
              })}
            </div>

            {centeredLogo && (
              <p className="inline-flex items-center gap-2 text-[13.5px] tracking-tight text-[#0a0a0a]">
                <span className="font-mono text-[12px] text-black/45">
                  {padIndex(coverIndex)}
                </span>
                <span className="font-medium">{centeredLogo.title}</span>
                <span className="text-black/25">·</span>
                <span className="text-black/55">{centeredLogo.subtitle}</span>
              </p>
            )}
          </div>
        </div>
      )}

      {/* Choreographed 8-Tile Ophelia Brand Bento Modal (works in BOTH Concept 2 & Concept 4!) */}
      <OpheliaBentoModal
        open={bentoOpen}
        closing={bentoClosing}
        onClose={closeBento}
        onBoardEnter={() => {
          enteredBoardRef.current = true;
          clearTimers();
          setBentoClosing(false);
        }}
        onBoardLeave={() => {
          enteredBoardRef.current = false;
          clearTimers();
          closeTimerRef.current = setTimeout(() => {
            closeBento();
          }, 240);
        }}
        onPreviewImage={onPreviewImage}
      />
    </div>
  );
}
