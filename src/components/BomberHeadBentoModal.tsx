import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import type { LightboxImage } from './Lightbox';

interface BomberTileSpec {
  id: string;
  src: string;
  title: string;
  subtitle: string;
  delayMs: number;
  shimmer?: boolean;
}

const BOMBER_TILES: Record<
  'hero' | 'promise' | 'services' | 'countdown' | 'instagram' | 'reels' | 'colour' | 'typography',
  BomberTileSpec
> = {
  hero: {
    id: 'hero',
    src: '/bomber-head/hero.jpg',
    title: 'Bomber Head · Primary Creative Agency Mark',
    subtitle: 'Halftone Fuse Spark orange identity emblem — Social · Video · Beauty & Fashion',
    delayMs: 30,
    shimmer: true,
  },
  promise: {
    id: 'promise',
    src: '/bomber-head/promise.jpg',
    title: 'Bomber Head · Our Promise',
    subtitle: 'Ideas that go off — Social & video for beauty and fashion brands',
    delayMs: 75,
  },
  instagram: {
    id: 'instagram',
    src: '/bomber-head/instagram.jpg',
    title: 'Bomber Head · Social Feed Direction',
    subtitle: '@bomberhead curated Instagram grid & brand art direction',
    delayMs: 115,
  },
  services: {
    id: 'services',
    src: '/bomber-head/services.jpg',
    title: 'Bomber Head · What We Do',
    subtitle: 'Social Media · Product Videos · Beauty Campaigns · Fashion Shoots · Brand Strategy',
    delayMs: 155,
  },
  countdown: {
    id: 'countdown',
    src: '/bomber-head/countdown.jpg',
    title: 'Bomber Head · The Countdown — BOOM.',
    subtitle: '3 · 2 · 1 lit fuse graphic motif — Content that lands with impact',
    delayMs: 195,
  },
  reels: {
    id: 'reels',
    src: '/bomber-head/reels.jpg',
    title: 'Bomber Head · Product Films & Reels',
    subtitle: 'Beauty & Fashion campaign storyboard strip and pacing timeline',
    delayMs: 240,
  },
  colour: {
    id: 'colour',
    src: '/bomber-head/colour.jpg',
    title: 'Bomber Head · Colour System',
    subtitle: 'Fuse Spark #FF5A1F · Jet Black #0C0C0C · Graphite #2B2B2B · Smoke #8C8C8C · Paper #F5F5F2',
    delayMs: 280,
  },
  typography: {
    id: 'typography',
    src: '/bomber-head/typography.jpg',
    title: 'Bomber Head · Typography System',
    subtitle: 'Palatino Linotype — Regular & expressive Italic display headlines',
    delayMs: 320,
  },
};

function BomberTile({
  tile,
  className = '',
  onInspect,
}: {
  tile: BomberTileSpec;
  className?: string;
  onInspect: (tile: BomberTileSpec) => void;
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
      className={`animate-bento-tile group/tile relative block h-full w-full cursor-pointer overflow-hidden rounded-[18px] bg-[#161617] text-left shadow-[0_8px_26px_rgba(0,0,0,0.42)] ring-1 ring-white/10 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:z-10 hover:-translate-y-1 hover:scale-[1.022] hover:shadow-[0_18px_38px_rgba(255,90,31,0.24)] hover:ring-[#ff5a1f]/75 focus:outline-none ${className}`}
    >
      <img
        src={tile.src}
        alt={tile.title}
        decoding="async"
        draggable={false}
        className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover/tile:scale-[1.035]"
      />

      {/* Sweeping electric Fuse-Spark highlight on the hero emblem tile */}
      {tile.shimmer && (
        <span
          aria-hidden="true"
          className="animate-gold-sheen pointer-events-none absolute inset-y-0 left-0 w-[44%] bg-gradient-to-r from-transparent via-white/25 to-transparent"
        />
      )}

      {/* Hover inspect pill */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-2.5 bottom-2.5 inline-flex translate-y-1.5 items-center gap-1 rounded-full border border-[#ff5a1f]/55 bg-[#0c0c0c]/90 px-2.5 py-1 text-[11px] font-medium tracking-tight text-[#fff1eb] opacity-0 shadow-md backdrop-blur-sm transition-all duration-200 group-hover/tile:translate-y-0 group-hover/tile:opacity-100"
      >
        <span>Inspect</span>
        <span>&#8599;</span>
      </span>
    </button>
  );
}

interface BomberHeadBentoModalProps {
  open: boolean;
  closing: boolean;
  onClose: () => void;
  onPreviewImage: (image: LightboxImage) => void;
}

export function BomberHeadBentoModal({
  open,
  closing,
  onClose,
  onPreviewImage,
}: BomberHeadBentoModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const inspectTile = (tile: BomberTileSpec) => {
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
      aria-label="Bomber Head Brand Identity Bento Showcase"
      onClick={onClose}
      className={`fixed inset-0 z-[55] flex items-center justify-center p-4 sm:p-6 md:p-8 transition-opacity duration-200 ${
        closing ? 'opacity-0' : 'opacity-100'
      }`}
      style={{
        background:
          'radial-gradient(circle at 50% 45%, rgba(28, 15, 10, 0.72) 0%, rgba(8, 8, 9, 0.86) 100%)',
        backdropFilter: 'blur(10px)',
        WebkitBackdropFilter: 'blur(10px)',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`animate-bento-stage relative w-full max-w-[1080px] overflow-hidden rounded-[28px] border border-white/12 bg-[#111112]/98 p-3.5 shadow-[0_32px_90px_rgba(0,0,0,0.68),0_0_0_1px_rgba(255,90,31,0.16)] transition-transform duration-200 sm:p-5 ${
          closing ? 'scale-95 opacity-0' : ''
        }`}
      >
        {/* Subtle Fuse-Spark Orange Ambient Glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -left-24 h-64 w-64 rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(255, 90, 31, 0.2) 0%, transparent 70%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -bottom-24 h-72 w-72 rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(255, 90, 31, 0.12) 0%, transparent 70%)',
          }}
        />

        {/* Sleek Dark-Studio Editorial Header Bar */}
        <div className="relative z-10 mb-3 flex flex-wrap items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-[#ff5a1f] to-[#d93d07] text-[11px] text-white shadow-xs">
              &#10022;
            </span>
            <span
              className="text-[15px] font-medium tracking-tight text-[#f5f5f2]"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              Bomber Head — Creative Agency Identity
            </span>
            <span className="hidden text-[12px] text-white/50 sm:inline">
              · Ideas that go off · Click any tile to inspect full size
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                onPreviewImage({
                  src: '/bomber-head/bento-full.jpg',
                  title: 'Bomber Head — Complete Brand Bento Sheet',
                  subtitle: 'Identity · Ideas That Go Off · Services · Reels · Colour · Typography',
                });
              }}
              className="cursor-pointer rounded-full border border-white/18 bg-white/8 px-3 py-1 text-[12px] font-medium text-[#f5f5f2] transition-colors hover:border-[#ff5a1f] hover:bg-[#ff5a1f] hover:text-white"
            >
              Full Sheet &#8599;
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Bomber Head brand bento"
              className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-white/18 bg-white/8 text-[14px] text-[#f5f5f2] transition-colors hover:border-[#ff5a1f] hover:bg-[#ff5a1f] hover:text-white"
            >
              &#215;
            </button>
          </div>
        </div>

        {/* Exact 2-Band 8-Tile Bomber Head Bento Grid matching board proportions */}
        <div className="relative z-10 flex flex-col gap-2.5 sm:gap-3">
          {/* TOP BAND: Hero Emblem (Left) + Promise / Services & Countdown (Middle) + Instagram Phone (Right) */}
          <div className="grid gap-2.5 sm:gap-3 md:grid-cols-[1.72fr_2.28fr_1fr]">
            <div className="aspect-[329/339] w-full">
              <BomberTile tile={BOMBER_TILES.hero} onInspect={inspectTile} />
            </div>

            <div className="flex flex-col gap-2.5 sm:gap-3">
              <div className="aspect-[436/158] w-full">
                <BomberTile tile={BOMBER_TILES.promise} onInspect={inspectTile} />
              </div>
              <div className="grid flex-1 grid-cols-2 gap-2.5 sm:gap-3">
                <div className="aspect-[212/169] w-full">
                  <BomberTile tile={BOMBER_TILES.services} onInspect={inspectTile} />
                </div>
                <div className="aspect-[213/169] w-full">
                  <BomberTile tile={BOMBER_TILES.countdown} onInspect={inspectTile} />
                </div>
              </div>
            </div>

            <div className="aspect-[191/339] w-full">
              <BomberTile tile={BOMBER_TILES.instagram} onInspect={inspectTile} />
            </div>
          </div>

          {/* BOTTOM BAND: Product Films & Reels (Left) + Colour Swatches (Middle) + Typography (Right) */}
          <div className="grid gap-2.5 sm:gap-3 md:grid-cols-[2.22fr_1fr_1.54fr]">
            <div className="aspect-[446/180] w-full">
              <BomberTile tile={BOMBER_TILES.reels} onInspect={inspectTile} />
            </div>
            <div className="aspect-[201/180] w-full">
              <BomberTile tile={BOMBER_TILES.colour} onInspect={inspectTile} />
            </div>
            <div className="aspect-[309/180] w-full">
              <BomberTile tile={BOMBER_TILES.typography} onInspect={inspectTile} />
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
