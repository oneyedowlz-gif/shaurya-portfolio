import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import type { LightboxImage } from './Lightbox';

interface BreakfastTileSpec {
  id: string;
  src: string;
  title: string;
  subtitle: string;
  delayMs: number;
  shimmer?: boolean;
}

const BREAKFAST_TILES: Record<
  'hero' | 'promise' | 'typography' | 'spread' | 'takeaway' | 'palette' | 'icon' | 'latte' | 'pattern',
  BreakfastTileSpec
> = {
  hero: {
    id: 'hero',
    src: '/breakfast-club/hero.jpg',
    title: 'The Breakfast Club · Primary Brand Identity',
    subtitle: 'Wordmark & sunny-egg emblem lockup — Breakfast · Brunch · Coffee',
    delayMs: 30,
    shimmer: true,
  },
  spread: {
    id: 'spread',
    src: '/breakfast-club/spread.jpg',
    title: 'The Breakfast Club · The Morning Spread',
    subtitle: 'Editorial flat-lay art direction on deep forest linen',
    delayMs: 75,
  },
  palette: {
    id: 'palette',
    src: '/breakfast-club/palette.jpg',
    title: 'The Breakfast Club · Colour Palette',
    subtitle: 'Forest #0E3B26 · Sunny Yolk #FFD04F · Honey #EDB536 · Charcoal #333333 · Oat Milk #F4EFE6',
    delayMs: 115,
  },
  promise: {
    id: 'promise',
    src: '/breakfast-club/promise.jpg',
    title: 'The Breakfast Club · Our Promise',
    subtitle: 'Rise & Dine — Good mornings start here: slow coffee, warm plates, good company',
    delayMs: 155,
  },
  typography: {
    id: 'typography',
    src: '/breakfast-club/typography.jpg',
    title: 'The Breakfast Club · Typography System',
    subtitle: 'Kalnia display serif paired with Sacramento accent script',
    delayMs: 195,
  },
  icon: {
    id: 'icon',
    src: '/breakfast-club/icon.jpg',
    title: 'The Breakfast Club · Sunny Yolk Icon',
    subtitle: 'Playful egg, spoon & fork monogram on warm Sunny Yolk yellow',
    delayMs: 235,
  },
  latte: {
    id: 'latte',
    src: '/breakfast-club/latte.jpg',
    title: 'The Breakfast Club · Morning Coffee Mood',
    subtitle: 'Warm cafe atmosphere & ceramic latte art direction',
    delayMs: 270,
  },
  takeaway: {
    id: 'takeaway',
    src: '/breakfast-club/takeaway.jpg',
    title: 'The Breakfast Club · Takeaway Packaging',
    subtitle: 'Kraft pastry bag & embossed ceramic-white coffee cup mockup',
    delayMs: 305,
  },
  pattern: {
    id: 'pattern',
    src: '/breakfast-club/pattern.jpg',
    title: 'The Breakfast Club · Pattern & Packaging',
    subtitle: 'Seamless Forest green icon pattern with honey-gold framed badge',
    delayMs: 340,
  },
};

function BreakfastTile({
  tile,
  className = '',
  onInspect,
}: {
  tile: BreakfastTileSpec;
  className?: string;
  onInspect: (tile: BreakfastTileSpec) => void;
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
      className={`animate-bento-tile group/tile relative block h-full w-full cursor-pointer overflow-hidden rounded-[18px] bg-[#f4efe6] text-left shadow-[0_6px_22px_rgba(14,59,38,0.09)] ring-1 ring-[#0e3b26]/10 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:z-10 hover:-translate-y-1 hover:scale-[1.022] hover:shadow-[0_18px_36px_rgba(14,59,38,0.22)] hover:ring-[#edb536]/80 focus:outline-none ${className}`}
    >
      <img
        src={tile.src}
        alt={tile.title}
        decoding="async"
        draggable={false}
        className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover/tile:scale-[1.035]"
      />

      {/* Soft morning-gold highlight sweep on the primary hero tile */}
      {tile.shimmer && (
        <span
          aria-hidden="true"
          className="animate-gold-sheen pointer-events-none absolute inset-y-0 left-0 w-[44%] bg-gradient-to-r from-transparent via-[#ffd04f]/32 to-transparent"
        />
      )}

      {/* Hover inspect pill */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-2.5 bottom-2.5 inline-flex translate-y-1.5 items-center gap-1 rounded-full border border-[#ffd04f]/50 bg-[#0e3b26]/88 px-2.5 py-1 text-[11px] font-medium tracking-tight text-[#fff5d6] opacity-0 shadow-md backdrop-blur-sm transition-all duration-200 group-hover/tile:translate-y-0 group-hover/tile:opacity-100"
      >
        <span>Inspect</span>
        <span>&#8599;</span>
      </span>
    </button>
  );
}

interface BreakfastClubBentoModalProps {
  open: boolean;
  closing: boolean;
  onClose: () => void;
  onBoardEnter: () => void;
  onBoardLeave: () => void;
  onPreviewImage: (image: LightboxImage) => void;
}

export function BreakfastClubBentoModal({
  open,
  closing,
  onClose,
  onBoardEnter,
  onBoardLeave,
  onPreviewImage,
}: BreakfastClubBentoModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const inspectTile = (tile: BreakfastTileSpec) => {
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
      aria-label="The Breakfast Club Brand Identity Bento Showcase"
      onClick={onClose}
      className={`fixed inset-0 z-[55] flex items-center justify-center p-4 sm:p-6 md:p-8 transition-opacity duration-200 ${
        closing ? 'opacity-0' : 'opacity-100'
      }`}
      style={{
        background:
          'radial-gradient(circle at 50% 45%, rgba(14, 59, 38, 0.56) 0%, rgba(10, 24, 17, 0.74) 100%)',
        backdropFilter: 'blur(10px)',
        WebkitBackdropFilter: 'blur(10px)',
      }}
    >
      <div
        onMouseEnter={onBoardEnter}
        onMouseLeave={onBoardLeave}
        onClick={(e) => e.stopPropagation()}
        className={`animate-bento-stage relative w-full max-w-[1080px] overflow-hidden rounded-[28px] border border-[#e3d9c3]/80 bg-[#f6f1e7]/98 p-3.5 shadow-[0_32px_90px_rgba(8,28,18,0.48),0_0_0_1px_rgba(255,255,255,0.7)] transition-transform duration-200 sm:p-5 ${
          closing ? 'scale-95 opacity-0' : ''
        }`}
      >
        {/* Soft Sunny-Yolk & Forest ambient inner glows */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -left-24 h-64 w-64 rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(255, 208, 79, 0.24) 0%, transparent 70%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -bottom-24 h-72 w-72 rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(14, 59, 38, 0.16) 0%, transparent 70%)',
          }}
        />

        {/* Editorial Header Bar */}
        <div className="relative z-10 mb-3 flex flex-wrap items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-[#0e3b26] to-[#082417] text-[11px] text-[#ffd04f] shadow-xs">
              &#10022;
            </span>
            <span
              className="text-[15px] font-medium tracking-tight text-[#0e3b26]"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              The Breakfast Club — Brand Identity System
            </span>
            <span className="hidden text-[12px] text-[#3f574b] sm:inline">
              · Hover any card · Click to inspect full size
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                onPreviewImage({
                  src: '/breakfast-club/bento-full.jpg',
                  title: 'The Breakfast Club — Complete Brand Bento Sheet',
                  subtitle: 'Identity · Colour Palette · Typography · Morning Spread · Packaging',
                });
              }}
              className="cursor-pointer rounded-full border border-[#0e3b26]/20 bg-white px-3 py-1 text-[12px] font-medium text-[#0e3b26] transition-colors hover:border-[#0e3b26] hover:bg-[#0e3b26] hover:text-[#ffd04f]"
            >
              Full Sheet &#8599;
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close The Breakfast Club brand bento"
              className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-[#0e3b26]/20 bg-white text-[14px] text-[#0e3b26] transition-colors hover:bg-[#0e3b26] hover:text-white"
            >
              &#215;
            </button>
          </div>
        </div>

        {/* Exact 3-Column 9-Tile Brand Identity Bento Grid matching sheet proportions */}
        <div className="relative z-10 grid gap-2.5 sm:gap-3 md:grid-cols-[1.46fr_1fr_1.01fr]">
          {/* COLUMN 1: Hero Identity Card (top) + Our Promise & Typography (bottom 2-up) */}
          <div className="flex flex-col gap-2.5 sm:gap-3">
            <div className="aspect-[404/250] w-full">
              <BreakfastTile tile={BREAKFAST_TILES.hero} onInspect={inspectTile} />
            </div>
            <div className="grid flex-1 grid-cols-2 gap-2.5 sm:gap-3">
              <div className="aspect-[196/272] w-full">
                <BreakfastTile tile={BREAKFAST_TILES.promise} onInspect={inspectTile} />
              </div>
              <div className="aspect-[196/272] w-full">
                <BreakfastTile tile={BREAKFAST_TILES.typography} onInspect={inspectTile} />
              </div>
            </div>
          </div>

          {/* COLUMN 2: The Morning Spread (top tall) + Takeaway Packaging (bottom) */}
          <div className="grid grid-cols-2 gap-2.5 sm:gap-3 md:flex md:flex-col">
            <div className="aspect-[276/351] w-full md:flex-[351]">
              <BreakfastTile tile={BREAKFAST_TILES.spread} onInspect={inspectTile} />
            </div>
            <div className="aspect-[276/170] w-full md:flex-[170]">
              <BreakfastTile tile={BREAKFAST_TILES.takeaway} onInspect={inspectTile} />
            </div>
          </div>

          {/* COLUMN 3: Colour Palette (top) + Icon & Latte (middle 2-up) + Pattern Packaging (bottom) */}
          <div className="flex flex-col gap-2.5 sm:gap-3">
            <div className="aspect-[278/159] w-full">
              <BreakfastTile tile={BREAKFAST_TILES.palette} onInspect={inspectTile} />
            </div>
            <div className="grid flex-1 grid-cols-2 gap-2.5 sm:gap-3">
              <div className="aspect-[133/179] w-full">
                <BreakfastTile tile={BREAKFAST_TILES.icon} onInspect={inspectTile} />
              </div>
              <div className="aspect-[132/179] w-full">
                <BreakfastTile tile={BREAKFAST_TILES.latte} onInspect={inspectTile} />
              </div>
            </div>
            <div className="aspect-[278/170] w-full">
              <BreakfastTile tile={BREAKFAST_TILES.pattern} onInspect={inspectTile} />
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
