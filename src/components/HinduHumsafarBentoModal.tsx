import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import type { LightboxImage } from './Lightbox';

interface HinduHumsafarTileSpec {
  id: string;
  src: string;
  title: string;
  subtitle: string;
  delayMs: number;
  shimmer?: boolean;
}

const HINDU_HUMSAFAR_TILES: Record<
  'hero' | 'promise' | 'typography' | 'bride' | 'bond' | 'colour' | 'monogram' | 'together' | 'social',
  HinduHumsafarTileSpec
> = {
  hero: {
    id: 'hero',
    src: '/hindu-humsafar/hero.jpg',
    title: 'Hindu Humsafar · Primary Brand Identity',
    subtitle: '2026 Interlocking Double-H Monogram & Wordmark — Hindu Matrimony · Trusted matches · For life',
    delayMs: 30,
    shimmer: true,
  },
  promise: {
    id: 'promise',
    src: '/hindu-humsafar/promise.jpg',
    title: 'Hindu Humsafar · Our Promise',
    subtitle: 'हमसफ़र — Two souls. One journey. Trusted Hindu matchmaking for a companion for life',
    delayMs: 75,
  },
  typography: {
    id: 'typography',
    src: '/hindu-humsafar/typography.jpg',
    title: 'Hindu Humsafar · Typography System',
    subtitle: 'Bodoni MT — Classic high-contrast editorial serif for wordmark & headlines',
    delayMs: 115,
  },
  bride: {
    id: 'bride',
    src: '/hindu-humsafar/bride.jpg',
    title: 'Hindu Humsafar · The Bride',
    subtitle: 'Warm heritage bridal photography direction in sindoor crimson & antique gold',
    delayMs: 155,
  },
  bond: {
    id: 'bond',
    src: '/hindu-humsafar/bond.jpg',
    title: 'Hindu Humsafar · The Bond',
    subtitle: 'Intimate wedding ceremony storytelling — tradition, warmth & lifelong union',
    delayMs: 195,
  },
  colour: {
    id: 'colour',
    src: '/hindu-humsafar/colour.jpg',
    title: 'Hindu Humsafar · Colour Palette',
    subtitle:
      'Sindoor #73172F · Deep Wine #4A0E20 · Champagne #D7B68C · Antique #B8925A · Ivory #FAF4EA',
    delayMs: 235,
  },
  monogram: {
    id: 'monogram',
    src: '/hindu-humsafar/monogram.jpg',
    title: 'Hindu Humsafar · Interlocking H Monogram',
    subtitle: 'Champagne gold dual-H emblem symbolizing two souls intertwined on Sindoor wine',
    delayMs: 275,
  },
  together: {
    id: 'together',
    src: '/hindu-humsafar/together.jpg',
    title: 'Hindu Humsafar · Together',
    subtitle: 'Couple portrait art direction celebrating timeless heritage matrimony',
    delayMs: 315,
  },
  social: {
    id: 'social',
    src: '/hindu-humsafar/social.jpg',
    title: 'Hindu Humsafar · Social Posts',
    subtitle: 'Hindi + English campaign templates designed for warm community trust',
    delayMs: 355,
  },
};

function HinduHumsafarTile({
  tile,
  className = '',
  onInspect,
}: {
  tile: HinduHumsafarTileSpec;
  className?: string;
  onInspect: (tile: HinduHumsafarTileSpec) => void;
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
      className={`animate-bento-tile group/tile relative block h-full w-full cursor-pointer overflow-hidden rounded-[18px] bg-[#faf4ea] text-left shadow-[0_8px_24px_rgba(74,14,32,0.14)] ring-1 ring-[#73172f]/14 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:z-10 hover:-translate-y-1 hover:scale-[1.022] hover:shadow-[0_18px_38px_rgba(115,23,47,0.24)] hover:ring-[#b8925a]/80 focus:outline-none ${className}`}
    >
      <img
        src={tile.src}
        alt={tile.title}
        decoding="async"
        draggable={false}
        className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover/tile:scale-[1.035]"
      />

      {/* Sweeping warm champagne gold sheen on the hero emblem tile */}
      {tile.shimmer && (
        <span
          aria-hidden="true"
          className="animate-gold-sheen pointer-events-none absolute inset-y-0 left-0 w-[44%] bg-gradient-to-r from-transparent via-[#d7b68c]/22 to-transparent"
        />
      )}

      {/* Hover inspect pill */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-2.5 bottom-2.5 inline-flex translate-y-1.5 items-center gap-1 rounded-full border border-[#d7b68c]/60 bg-[#4a0e20]/92 px-2.5 py-1 text-[11px] font-medium tracking-tight text-[#faf4ea] opacity-0 shadow-md backdrop-blur-sm transition-all duration-200 group-hover/tile:translate-y-0 group-hover/tile:opacity-100"
      >
        <span>Inspect</span>
        <span>&#8599;</span>
      </span>
    </button>
  );
}

interface HinduHumsafarBentoModalProps {
  open: boolean;
  closing: boolean;
  onClose: () => void;
  onPreviewImage: (image: LightboxImage) => void;
}

export function HinduHumsafarBentoModal({
  open,
  closing,
  onClose,
  onPreviewImage,
}: HinduHumsafarBentoModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const inspectTile = (tile: HinduHumsafarTileSpec) => {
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
      aria-label="Hindu Humsafar Brand Identity Bento Showcase"
      onClick={onClose}
      className={`fixed inset-0 z-[55] flex items-center justify-center p-4 sm:p-6 md:p-8 transition-opacity duration-200 ${
        closing ? 'opacity-0' : 'opacity-100'
      }`}
      style={{
        background:
          'radial-gradient(circle at 50% 45%, rgba(74, 14, 32, 0.62) 0%, rgba(28, 6, 13, 0.82) 100%)',
        backdropFilter: 'blur(10px)',
        WebkitBackdropFilter: 'blur(10px)',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`animate-bento-stage relative w-full max-w-[1090px] overflow-hidden rounded-[28px] border border-[#73172f]/18 bg-[#f2eae3]/98 p-3.5 shadow-[0_32px_90px_rgba(38,6,16,0.48),0_0_0_1px_rgba(184,146,90,0.25)] transition-transform duration-200 sm:p-5 ${
          closing ? 'scale-95 opacity-0' : ''
        }`}
      >
        {/* Subtle Heritage Sindoor & Antique Gold Ambient Glows */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -left-24 h-64 w-64 rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(184, 146, 90, 0.22) 0%, transparent 70%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -bottom-24 h-72 w-72 rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(115, 23, 47, 0.16) 0%, transparent 70%)',
          }}
        />

        {/* Editorial Heritage Header Bar */}
        <div className="relative z-10 mb-3 flex flex-wrap items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-[#73172f] to-[#b8925a] text-[11px] text-[#faf4ea] shadow-xs">
              &#10022;
            </span>
            <span
              className="text-[15px] font-medium tracking-tight text-[#4a0e20]"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              Hindu Humsafar — Heritage Matrimony Identity
            </span>
            <span className="hidden text-[12px] text-[#73172f]/72 sm:inline">
              · Two souls. One journey. · Click any tile to inspect full size
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                onPreviewImage({
                  src: '/hindu-humsafar/bento-full.jpg',
                  title: 'Hindu Humsafar — Complete Brand Bento Sheet',
                  subtitle:
                    'Monogram · Our Promise · Typography · Bridal Photography · Colour Palette · Social Posts',
                });
              }}
              className="cursor-pointer rounded-full border border-[#73172f]/25 bg-white/80 px-3 py-1 text-[12px] font-medium text-[#4a0e20] transition-colors hover:border-[#73172f] hover:bg-[#73172f] hover:text-[#faf4ea]"
            >
              Full Sheet &#8599;
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Hindu Humsafar brand bento"
              className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-[#73172f]/25 bg-white/80 text-[14px] text-[#4a0e20] transition-colors hover:border-[#73172f] hover:bg-[#73172f] hover:text-[#faf4ea]"
            >
              &#215;
            </button>
          </div>
        </div>

        {/* Exact 3-Column 9-Tile Hindu Humsafar Bento Grid matching board proportions */}
        <div className="relative z-10 grid gap-2.5 sm:gap-3 md:grid-cols-[1.46fr_1fr_1.01fr]">
          {/* LEFT COLUMN: Hero Brand Identity + [Our Promise | Typography] */}
          <div className="flex flex-col gap-2.5 sm:gap-3">
            <div className="aspect-[401/247] w-full">
              <HinduHumsafarTile tile={HINDU_HUMSAFAR_TILES.hero} onInspect={inspectTile} />
            </div>
            <div className="grid flex-1 grid-cols-2 gap-2.5 sm:gap-3">
              <div className="aspect-[193/268] w-full">
                <HinduHumsafarTile tile={HINDU_HUMSAFAR_TILES.promise} onInspect={inspectTile} />
              </div>
              <div className="aspect-[194/268] w-full">
                <HinduHumsafarTile tile={HINDU_HUMSAFAR_TILES.typography} onInspect={inspectTile} />
              </div>
            </div>
          </div>

          {/* CENTER COLUMN: The Bride + The Bond */}
          <div className="flex flex-col gap-2.5 sm:gap-3">
            <div className="aspect-[273/348] w-full flex-1">
              <HinduHumsafarTile tile={HINDU_HUMSAFAR_TILES.bride} onInspect={inspectTile} />
            </div>
            <div className="aspect-[273/167] w-full">
              <HinduHumsafarTile tile={HINDU_HUMSAFAR_TILES.bond} onInspect={inspectTile} />
            </div>
          </div>

          {/* RIGHT COLUMN: Colour Palette + [Monogram | Together] + Social Posts */}
          <div className="flex flex-col gap-2.5 sm:gap-3">
            <div className="aspect-[275/156] w-full">
              <HinduHumsafarTile tile={HINDU_HUMSAFAR_TILES.colour} onInspect={inspectTile} />
            </div>
            <div className="grid flex-1 grid-cols-2 gap-2.5 sm:gap-3">
              <div className="aspect-[131/178] w-full">
                <HinduHumsafarTile tile={HINDU_HUMSAFAR_TILES.monogram} onInspect={inspectTile} />
              </div>
              <div className="aspect-[130/178] w-full">
                <HinduHumsafarTile tile={HINDU_HUMSAFAR_TILES.together} onInspect={inspectTile} />
              </div>
            </div>
            <div className="aspect-[275/167] w-full">
              <HinduHumsafarTile tile={HINDU_HUMSAFAR_TILES.social} onInspect={inspectTile} />
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
