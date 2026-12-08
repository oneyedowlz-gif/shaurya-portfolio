import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { GraphicItem } from '../data/portfolio';
import type { LightboxImage } from './Lightbox';
import { TiltCard } from './TiltCard';

interface OpheliaBentoCardProps {
  item: GraphicItem;
  onPreviewImage: (image: LightboxImage) => void;
}

interface BentoTileSpec {
  id: string;
  src: string;
  title: string;
  subtitle: string;
  delayMs: number;
  shimmer?: boolean;
}

const BENTO_TILES: Record<
  'velvet' | 'monogram' | 'clearspace' | 'bag' | 'social' | 'variations' | 'stationery' | 'voice',
  BentoTileSpec
> = {
  velvet: {
    id: 'velvet',
    src: '/ophelia/velvet.jpg',
    title: 'Ophelia · Gold Foil on Velvet',
    subtitle: 'Primary metallic foil logo application on deep plum velvet',
    delayMs: 30,
    shimmer: true,
  },
  bag: {
    id: 'bag',
    src: '/ophelia/bag.jpg',
    title: 'Ophelia · Boutique Shopping Bag',
    subtitle: 'Packaging design with warm champagne satin ribbon handle',
    delayMs: 80,
  },
  variations: {
    id: 'variations',
    src: '/ophelia/variations.jpg',
    title: 'Ophelia · Logo Variations',
    subtitle: 'Primary · Gold on Plum · Reversed brand lockups',
    delayMs: 125,
  },
  monogram: {
    id: 'monogram',
    src: '/ophelia/monogram.jpg',
    title: 'Ophelia · Monogram Pattern',
    subtitle: 'Signature calligraphic O pattern with celestial gold stars',
    delayMs: 170,
  },
  clearspace: {
    id: 'clearspace',
    src: '/ophelia/clearspace.jpg',
    title: 'Ophelia · Clear Space Guidelines',
    subtitle: 'Minimum width 120 px · 25 mm proportional margin rules',
    delayMs: 210,
  },
  social: {
    id: 'social',
    src: '/ophelia/social.jpg',
    title: 'Ophelia · Editorial Social 4:5 Post',
    subtitle: 'The Heirloom Edit — Crafted to be treasured',
    delayMs: 250,
  },
  stationery: {
    id: 'stationery',
    src: '/ophelia/stationery.jpg',
    title: 'Ophelia · Fine Jewellery Stationery',
    subtitle: 'Textured cotton & deep plum foil-stamped business cards',
    delayMs: 285,
  },
  voice: {
    id: 'voice',
    src: '/ophelia/voice.jpg',
    title: 'Ophelia · Brand Voice',
    subtitle: 'Graceful · Timeless · Luminous',
    delayMs: 325,
  },
};

function BentoTile({
  tile,
  className = '',
  onInspect,
}: {
  tile: BentoTileSpec;
  className?: string;
  onInspect: (tile: BentoTileSpec) => void;
}) {
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onInspect(tile);
      }}
      style={{ animationDelay: `${tile.delayMs}ms` }}
      aria-label={`Inspect ${tile.title}`}
      className={`animate-bento-tile group/tile relative block h-full w-full cursor-pointer overflow-hidden rounded-[18px] bg-[#f7f2ec] text-left shadow-[0_6px_22px_rgba(45,20,38,0.08)] ring-1 ring-[#4a253b]/10 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:z-10 hover:-translate-y-1 hover:scale-[1.022] hover:shadow-[0_18px_36px_rgba(61,27,50,0.22)] hover:ring-[#d4af7a]/75 focus:outline-none ${className}`}
    >
      <img
        src={tile.src}
        alt={tile.title}
        decoding="async"
        draggable={false}
        className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover/tile:scale-[1.035]"
      />

      {/* Sweeping champagne-gold metallic highlight on the hero velvet tile */}
      {tile.shimmer && (
        <span
          aria-hidden="true"
          className="animate-gold-sheen pointer-events-none absolute inset-y-0 left-0 w-[44%] bg-gradient-to-r from-transparent via-[#f6dfb7]/35 to-transparent"
        />
      )}

      {/* Hover inspect pill */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-2.5 bottom-2.5 inline-flex translate-y-1.5 items-center gap-1 rounded-full border border-[#f2d6a7]/45 bg-[#2a1322]/85 px-2.5 py-1 text-[11px] font-medium tracking-tight text-[#f8e7c9] opacity-0 shadow-md backdrop-blur-sm transition-all duration-200 group-hover/tile:translate-y-0 group-hover/tile:opacity-100"
      >
        <span>Inspect</span>
        <span>&#8599;</span>
      </span>
    </button>
  );
}

interface OpheliaBentoModalProps {
  open: boolean;
  closing: boolean;
  onClose: () => void;
  onBoardEnter: () => void;
  onBoardLeave: () => void;
  onPreviewImage: (image: LightboxImage) => void;
}

export function OpheliaBentoModal({
  open,
  closing,
  onClose,
  onBoardEnter,
  onBoardLeave,
  onPreviewImage,
}: OpheliaBentoModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const inspectTile = (tile: BentoTileSpec) => {
    onClose();
    onPreviewImage({
      src: tile.src,
      title: tile.title,
      subtitle: tile.subtitle,
    });
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Ophelia Brand Identity Bento Showcase"
      onClick={onClose}
      className={`fixed inset-0 z-[55] flex items-center justify-center p-4 sm:p-6 md:p-8 transition-opacity duration-200 ${
        closing ? 'opacity-0' : 'opacity-100'
      }`}
      style={{
        background:
          'radial-gradient(circle at 50% 45%, rgba(44, 19, 36, 0.56) 0%, rgba(16, 8, 14, 0.72) 100%)',
        backdropFilter: 'blur(10px)',
        WebkitBackdropFilter: 'blur(10px)',
      }}
    >
      <div
        onMouseEnter={onBoardEnter}
        onMouseLeave={onBoardLeave}
        onClick={(e) => e.stopPropagation()}
        className={`animate-bento-stage relative w-full max-w-[1080px] overflow-hidden rounded-[28px] border border-[#e8d5bc]/65 bg-[#fcfaf7]/98 p-3.5 shadow-[0_32px_90px_rgba(24,9,20,0.48),0_0_0_1px_rgba(255,255,255,0.65)] transition-transform duration-200 sm:p-5 ${
          closing ? 'scale-95 opacity-0' : ''
        }`}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -left-24 h-64 w-64 rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(217,178,124,0.22) 0%, transparent 70%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -bottom-24 h-72 w-72 rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(92,43,72,0.14) 0%, transparent 70%)',
          }}
        />

        <div className="relative z-10 mb-3 flex flex-wrap items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-[#4d243d] to-[#2e1224] text-[11px] text-[#f0cfa0] shadow-xs">
              &#10022;
            </span>
            <span
              className="text-[15px] font-medium tracking-tight text-[#2a1322]"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              Ophelia — Brand Identity System
            </span>
            <span className="hidden text-[12px] text-[#5e4655] sm:inline">
              · Hover any card · Click to inspect full size
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                onPreviewImage({
                  src: '/ophelia/bento-full.jpg',
                  title: 'Ophelia — Complete Brand Bento Sheet',
                  subtitle: 'Gold Foil · Packaging · Stationery · Monogram · Brand Voice',
                });
              }}
              className="cursor-pointer rounded-full border border-[#4a253b]/20 bg-white px-3 py-1 text-[12px] font-medium text-[#3b1b2f] transition-colors hover:border-[#4a253b] hover:bg-[#3b1b2f] hover:text-[#f8e7c9]"
            >
              Full Sheet &#8599;
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Ophelia brand bento"
              className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-[#4a253b]/20 bg-white text-[14px] text-[#3b1b2f] transition-colors hover:bg-[#3b1b2f] hover:text-white"
            >
              &#215;
            </button>
          </div>
        </div>

        <div className="relative z-10 grid gap-2.5 sm:gap-3 md:grid-cols-[1.88fr_1fr_1.6fr]">
          <div className="flex flex-col gap-2.5 sm:gap-3">
            <div className="aspect-[406/251] w-full">
              <BentoTile tile={BENTO_TILES.velvet} onInspect={inspectTile} />
            </div>
            <div className="grid flex-1 grid-cols-2 gap-2.5 sm:gap-3">
              <div className="aspect-[198/274] w-full">
                <BentoTile tile={BENTO_TILES.monogram} onInspect={inspectTile} />
              </div>
              <div className="aspect-[199/274] w-full">
                <BentoTile tile={BENTO_TILES.clearspace} onInspect={inspectTile} />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:gap-3 md:flex md:flex-col">
            <div className="aspect-[215/267] w-full md:flex-[267]">
              <BentoTile tile={BENTO_TILES.bag} onInspect={inspectTile} />
            </div>
            <div className="aspect-[215/258] w-full md:flex-[258]">
              <BentoTile tile={BENTO_TILES.social} onInspect={inspectTile} />
            </div>
          </div>

          <div className="flex flex-col gap-2.5 sm:gap-3">
            <div className="aspect-[344/160] w-full">
              <BentoTile tile={BENTO_TILES.variations} onInspect={inspectTile} />
            </div>
            <div className="aspect-[344/215] w-full">
              <BentoTile tile={BENTO_TILES.stationery} onInspect={inspectTile} />
            </div>
            <div className="aspect-[344/140] w-full">
              <BentoTile tile={BENTO_TILES.voice} onInspect={inspectTile} />
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}

export function OpheliaBentoCard({ item, onPreviewImage }: OpheliaBentoCardProps) {
  const [bentoOpen, setBentoOpen] = useState(false);
  const [closing, setClosing] = useState(false);
  const openTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const enteredOverlayRef = useRef(false);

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

  const openBento = useCallback(() => {
    clearTimers();
    setClosing(false);
    setBentoOpen(true);
  }, [clearTimers]);

  const closeBento = useCallback(() => {
    clearTimers();
    setClosing(true);
    closeTimerRef.current = setTimeout(() => {
      setBentoOpen(false);
      setClosing(false);
      enteredOverlayRef.current = false;
    }, 220);
  }, [clearTimers]);

  const handleCardMouseEnter = () => {
    clearTimers();
    setClosing(false);
    openTimerRef.current = setTimeout(() => {
      setBentoOpen(true);
    }, 110);
  };

  const handleCardMouseLeave = () => {
    if (openTimerRef.current !== undefined) {
      clearTimeout(openTimerRef.current);
      openTimerRef.current = undefined;
    }
    if (bentoOpen && !enteredOverlayRef.current) {
      closeTimerRef.current = setTimeout(() => {
        if (!enteredOverlayRef.current) {
          closeBento();
        }
      }, 280);
    }
  };

  const handleBoardMouseEnter = () => {
    enteredOverlayRef.current = true;
    clearTimers();
    setClosing(false);
  };

  const handleBoardMouseLeave = () => {
    enteredOverlayRef.current = false;
    clearTimers();
    closeTimerRef.current = setTimeout(() => {
      closeBento();
    }, 240);
  };

  useEffect(() => {
    if (!bentoOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeBento();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [bentoOpen, closeBento]);

  useEffect(() => clearTimers, [clearTimers]);

  const inspectTile = (tile: BentoTileSpec) => {
    closeBento();
    onPreviewImage({
      src: tile.src,
      title: tile.title,
      subtitle: tile.subtitle,
    });
  };

  return (
    <>
      {/* Trigger Card in Graphics / Logos Grid (Position #1 Hero) */}
      <div
        onMouseEnter={handleCardMouseEnter}
        onMouseLeave={handleCardMouseLeave}
        className="h-full"
      >
        <TiltCard
          onClick={openBento}
          className="group relative flex h-full flex-col overflow-hidden rounded-[22px] border border-[#4a253b]/20 bg-white text-left transition-all duration-300 hover:border-[#c89d66]/70 hover:shadow-[0_22px_48px_rgba(74,37,59,0.18)]"
        >
          <div className="relative aspect-square w-full flex-1 overflow-hidden bg-[#2b1424]">
            <img
              src={item.image}
              alt={item.title}
              loading="eager"
              decoding="async"
              className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06]"
            />

            {/* Soft luxury plum-gold sheen overlay on hover */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#2a1222]/60 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
            />

            <div className="absolute top-3.5 left-3.5 flex items-center gap-1.5">
              <span className="rounded-full bg-black/75 px-2.5 py-0.5 font-mono text-[10.5px] font-medium tracking-wider text-white backdrop-blur-xs">
                01
              </span>
              <span className="rounded-full bg-white/92 px-2.5 py-0.5 text-[11px] font-medium text-[#0a0a0a] shadow-xs">
                Fine Jewelry
              </span>
            </div>

            {/* Interactive Brand Bento indicator badge */}
            <span className="absolute top-3.5 right-3.5 inline-flex items-center gap-1 rounded-full border border-[#f2d6a7]/55 bg-[#2d1424]/90 px-3 py-1 text-[11.5px] font-medium text-[#f6dfb7] shadow-sm transition-transform duration-300 group-hover:scale-105">
              <span aria-hidden="true">&#10022;</span>
              <span>Brand Bento</span>
            </span>

            {/* Bottom hover prompt */}
            <span className="pointer-events-none absolute inset-x-4 bottom-4 flex items-center justify-between rounded-xl border border-[#f2d6a7]/35 bg-[#24101d]/84 px-3.5 py-2 text-[12px] font-medium text-[#f8e7c9] opacity-95 backdrop-blur-xs transition-all duration-300 group-hover:bg-[#24101d]/95">
              <span>Hover to bloom 8-piece identity bento</span>
              <span aria-hidden="true">&#8599;</span>
            </span>
          </div>

          <div className="flex items-center justify-between gap-3 px-5 py-4">
            <div>
              <h3
                className="text-[19px] tracking-tight text-[#0a0a0a]"
                style={{ fontFamily: 'var(--font-heading)' }}
              >
                {item.title}
              </h3>
              <p className="mt-0.5 text-[13px] text-black/55">{item.subtitle}</p>
            </div>
            <div className="flex items-center gap-1.5">
              {['#3D1B30', '#D4AF7A', '#F6EFE7'].map((hex) => (
                <span
                  key={hex}
                  className="h-3 w-3 rounded-full ring-1 ring-black/10"
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>
          </div>
        </TiltCard>
      </div>

      {/* Choreographed 8-Tile Ophelia Brand Bento Showcase (Portaled cleanly above navbar) */}
      {bentoOpen &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Ophelia Brand Identity Bento Showcase"
            onClick={closeBento}
            className={`fixed inset-0 z-[55] flex items-center justify-center p-4 sm:p-6 md:p-8 transition-opacity duration-200 ${
              closing ? 'opacity-0' : 'opacity-100'
            }`}
            style={{
              background:
                'radial-gradient(circle at 50% 45%, rgba(44, 19, 36, 0.56) 0%, rgba(16, 8, 14, 0.72) 100%)',
              backdropFilter: 'blur(10px)',
              WebkitBackdropFilter: 'blur(10px)',
            }}
          >
            <div
              onMouseEnter={handleBoardMouseEnter}
              onMouseLeave={handleBoardMouseLeave}
              onClick={(e) => e.stopPropagation()}
              className={`animate-bento-stage relative w-full max-w-[1080px] overflow-hidden rounded-[28px] border border-[#e8d5bc]/65 bg-[#fcfaf7]/98 p-3.5 shadow-[0_32px_90px_rgba(24,9,20,0.48),0_0_0_1px_rgba(255,255,255,0.65)] transition-transform duration-200 sm:p-5 ${
                closing ? 'scale-95 opacity-0' : ''
              }`}
            >
              {/* Soft warm champagne-plum inner ambient aura */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 -left-24 h-64 w-64 rounded-full"
                style={{
                  background:
                    'radial-gradient(circle, rgba(217,178,124,0.22) 0%, transparent 70%)',
                }}
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-24 -bottom-24 h-72 w-72 rounded-full"
                style={{
                  background:
                    'radial-gradient(circle, rgba(92,43,72,0.14) 0%, transparent 70%)',
                }}
              />

              {/* Sleek Editorial Header Bar */}
              <div className="relative z-10 mb-3 flex flex-wrap items-center justify-between gap-2 px-1">
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-[#4d243d] to-[#2e1224] text-[11px] text-[#f0cfa0] shadow-xs">
                    &#10022;
                  </span>
                  <span
                    className="text-[15px] font-medium tracking-tight text-[#2a1322]"
                    style={{ fontFamily: 'var(--font-heading)' }}
                  >
                    Ophelia — Brand Identity System
                  </span>
                  <span className="hidden text-[12px] text-[#5e4655] sm:inline">
                    · Hover any card · Click to inspect full size
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      closeBento();
                      onPreviewImage({
                        src: '/ophelia/bento-full.jpg',
                        title: 'Ophelia — Complete Brand Bento Sheet',
                        subtitle: 'Gold Foil · Packaging · Stationery · Monogram · Brand Voice',
                      });
                    }}
                    className="cursor-pointer rounded-full border border-[#4a253b]/20 bg-white px-3 py-1 text-[12px] font-medium text-[#3b1b2f] transition-colors hover:border-[#4a253b] hover:bg-[#3b1b2f] hover:text-[#f8e7c9]"
                  >
                    Full Sheet &#8599;
                  </button>
                  <button
                    type="button"
                    onClick={closeBento}
                    aria-label="Close Ophelia brand bento"
                    className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-[#4a253b]/20 bg-white text-[14px] text-[#3b1b2f] transition-colors hover:bg-[#3b1b2f] hover:text-white"
                  >
                    &#215;
                  </button>
                </div>
              </div>

              {/* Exact 3-Column 8-Tile Luxury Bento Grid matching reference proportions */}
              <div className="relative z-10 grid gap-2.5 sm:gap-3 md:grid-cols-[1.88fr_1fr_1.6fr]">
                {/* COLUMN 1: Velvet Gold Foil (top) + Monogram & Clear Space (bottom 2-up) */}
                <div className="flex flex-col gap-2.5 sm:gap-3">
                  <div className="aspect-[406/251] w-full">
                    <BentoTile tile={BENTO_TILES.velvet} onInspect={inspectTile} />
                  </div>
                  <div className="grid flex-1 grid-cols-2 gap-2.5 sm:gap-3">
                    <div className="aspect-[198/274] w-full">
                      <BentoTile tile={BENTO_TILES.monogram} onInspect={inspectTile} />
                    </div>
                    <div className="aspect-[199/274] w-full">
                      <BentoTile tile={BENTO_TILES.clearspace} onInspect={inspectTile} />
                    </div>
                  </div>
                </div>

                {/* COLUMN 2: Shopping Bag (top) + Social 4:5 Post (bottom) */}
                <div className="grid grid-cols-2 gap-2.5 sm:gap-3 md:flex md:flex-col">
                  <div className="aspect-[215/267] w-full md:flex-[267]">
                    <BentoTile tile={BENTO_TILES.bag} onInspect={inspectTile} />
                  </div>
                  <div className="aspect-[215/258] w-full md:flex-[258]">
                    <BentoTile tile={BENTO_TILES.social} onInspect={inspectTile} />
                  </div>
                </div>

                {/* COLUMN 3: Logo Variations (top) + Stationery (middle) + Brand Voice (bottom) */}
                <div className="flex flex-col gap-2.5 sm:gap-3">
                  <div className="aspect-[344/160] w-full">
                    <BentoTile tile={BENTO_TILES.variations} onInspect={inspectTile} />
                  </div>
                  <div className="aspect-[344/215] w-full">
                    <BentoTile tile={BENTO_TILES.stationery} onInspect={inspectTile} />
                  </div>
                  <div className="aspect-[344/140] w-full">
                    <BentoTile tile={BENTO_TILES.voice} onInspect={inspectTile} />
                  </div>
                </div>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
