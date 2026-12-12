import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import type { LightboxImage } from './Lightbox';

interface MalibuTileSpec {
  id: string;
  src: string;
  title: string;
  subtitle: string;
  delayMs: number;
  shimmer?: boolean;
}

const MALIBU_TILES: Record<
  'website' | 'mobile' | 'colour' | 'icon' | 'promise' | 'uikit' | 'typography' | 'poolside',
  MalibuTileSpec
> = {
  website: {
    id: 'website',
    src: '/malibu-suites/website.jpg',
    title: 'The Malibu Suites · Desktop Homepage Design',
    subtitle: 'themalibusuites.com — "Wake up to the Pacific." hero, booking bar & ocean-view suites',
    delayMs: 30,
    shimmer: true,
  },
  mobile: {
    id: 'mobile',
    src: '/malibu-suites/mobile.jpg',
    title: 'The Malibu Suites · Mobile Booking Experience',
    subtitle: 'Responsive, booking-first iOS flow — "Sunsets, slower." with sticky Book button',
    delayMs: 75,
  },
  colour: {
    id: 'colour',
    src: '/malibu-suites/colour.jpg',
    title: 'The Malibu Suites · Coastal Colour Tokens',
    subtitle:
      'Pacific #153E4E · Sea Glass #8DB8B0 · Malibu Sand #E9DCC6 · Sunset Clay #CD704E · Shell #FFFDF9',
    delayMs: 115,
  },
  icon: {
    id: 'icon',
    src: '/malibu-suites/icon.jpg',
    title: 'The Malibu Suites · Coastal Arch Mark & App Icons',
    subtitle: 'Monoline palm-and-horizon emblem scaled across app icon & favicon sizes',
    delayMs: 155,
  },
  promise: {
    id: 'promise',
    src: '/malibu-suites/promise.jpg',
    title: 'The Malibu Suites · Our Promise',
    subtitle: '"Where the sun sets slower." — Sunset Clay brand statement & horizon emblem',
    delayMs: 195,
  },
  uikit: {
    id: 'uikit',
    src: '/malibu-suites/uikit.jpg',
    title: 'The Malibu Suites · Web UI Kit',
    subtitle: 'Buttons, date & guest booking inputs, suite tags & 4.9 guest review badge',
    delayMs: 235,
  },
  typography: {
    id: 'typography',
    src: '/malibu-suites/typography.jpg',
    title: 'The Malibu Suites · Typography System',
    subtitle: 'Kalnia editorial serif headlines (H1–H3) paired with Helvetica Now body & UI controls',
    delayMs: 275,
  },
  poolside: {
    id: 'poolside',
    src: '/malibu-suites/poolside.jpg',
    title: 'The Malibu Suites · Poolside Photography Direction',
    subtitle: '"Poolside, all day" — warm, natural California golden-hour editorial photography',
    delayMs: 315,
  },
};

function MalibuTile({
  tile,
  className = '',
  onInspect,
}: {
  tile: MalibuTileSpec;
  className?: string;
  onInspect: (tile: MalibuTileSpec) => void;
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
      className={`animate-bento-tile group/tile relative block h-full w-full cursor-pointer overflow-hidden rounded-[18px] bg-[#fffdf9] text-left shadow-[0_8px_24px_rgba(21,62,78,0.13)] ring-1 ring-[#153e4e]/12 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:z-10 hover:-translate-y-1 hover:scale-[1.022] hover:shadow-[0_18px_38px_rgba(21,62,78,0.22)] hover:ring-[#cd704e]/75 focus:outline-none ${className}`}
    >
      <img
        src={tile.src}
        alt={tile.title}
        decoding="async"
        draggable={false}
        className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover/tile:scale-[1.035]"
      />

      {/* Subtle golden coastal sheen on the homepage hero tile */}
      {tile.shimmer && (
        <span
          aria-hidden="true"
          className="animate-gold-sheen pointer-events-none absolute inset-y-0 left-0 w-[44%] bg-gradient-to-r from-transparent via-white/22 to-transparent"
        />
      )}

      {/* Hover inspect pill */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-2.5 bottom-2.5 inline-flex translate-y-1.5 items-center gap-1 rounded-full border border-[#e9dcc6]/70 bg-[#153e4e]/92 px-2.5 py-1 text-[11px] font-medium tracking-tight text-[#fffdf9] opacity-0 shadow-md backdrop-blur-sm transition-all duration-200 group-hover/tile:translate-y-0 group-hover/tile:opacity-100"
      >
        <span>Inspect</span>
        <span>&#8599;</span>
      </span>
    </button>
  );
}

interface MalibuSuitesBentoModalProps {
  open: boolean;
  closing: boolean;
  onClose: () => void;
  onPreviewImage: (image: LightboxImage) => void;
}

export function MalibuSuitesBentoModal({
  open,
  closing,
  onClose,
  onPreviewImage,
}: MalibuSuitesBentoModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const inspectTile = (tile: MalibuTileSpec) => {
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
      aria-label="The Malibu Suites Brand & Web Identity Bento Showcase"
      onClick={onClose}
      className={`fixed inset-0 z-[55] flex items-center justify-center p-4 sm:p-6 md:p-8 transition-opacity duration-200 ${
        closing ? 'opacity-0' : 'opacity-100'
      }`}
      style={{
        background:
          'radial-gradient(circle at 50% 45%, rgba(21, 62, 78, 0.62) 0%, rgba(10, 24, 32, 0.84) 100%)',
        backdropFilter: 'blur(10px)',
        WebkitBackdropFilter: 'blur(10px)',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`animate-bento-stage relative w-full max-w-[1090px] overflow-hidden rounded-[28px] border border-[#153e4e]/16 bg-[#eee8dc]/98 p-3.5 shadow-[0_32px_90px_rgba(12,34,44,0.46),0_0_0_1px_rgba(141,184,176,0.3)] transition-transform duration-200 sm:p-5 ${
          closing ? 'scale-95 opacity-0' : ''
        }`}
      >
        {/* Subtle Coastal Sea Glass & Sunset Clay Ambient Glows */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -left-24 h-64 w-64 rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(141, 184, 176, 0.28) 0%, transparent 70%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -bottom-24 h-72 w-72 rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(205, 112, 78, 0.18) 0%, transparent 70%)',
          }}
        />

        {/* Coastal Editorial Header Bar */}
        <div className="relative z-10 mb-3 flex flex-wrap items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-[#153e4e] to-[#8db8b0] text-[11px] text-[#fffdf9] shadow-xs">
              &#10022;
            </span>
            <span
              className="text-[15px] font-medium tracking-tight text-[#153e4e]"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              The Malibu Suites — Boutique Hotel Brand &amp; Web Identity
            </span>
            <span className="hidden text-[12px] text-[#153e4e]/68 sm:inline">
              · Where the sun sets slower · Click any tile to inspect full size
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                onPreviewImage({
                  src: '/malibu-suites/bento-full.jpg',
                  title: 'The Malibu Suites — Complete Brand & Web Bento Sheet',
                  subtitle:
                    'Homepage · Mobile Booking · Colour Tokens · App Icons · Our Promise · UI Kit · Typography · Poolside',
                });
              }}
              className="cursor-pointer rounded-full border border-[#153e4e]/24 bg-[#fffdf9]/88 px-3 py-1 text-[12px] font-medium text-[#153e4e] transition-colors hover:border-[#153e4e] hover:bg-[#153e4e] hover:text-[#fffdf9]"
            >
              Full Sheet &#8599;
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close The Malibu Suites brand bento"
              className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-[#153e4e]/24 bg-[#fffdf9]/88 text-[14px] text-[#153e4e] transition-colors hover:border-[#cd704e] hover:bg-[#cd704e] hover:text-[#fffdf9]"
            >
              &#215;
            </button>
          </div>
        </div>

        {/* Exact 2-Band 8-Tile Malibu Suites Bento Grid matching board proportions */}
        <div className="relative z-10 flex flex-col gap-2.5 sm:gap-3">
          {/* TOP BAND: Desktop Website (Wide Left) + Mobile Mockup (Center) + [Colour Tokens / App Icons] (Right) */}
          <div className="grid gap-2.5 sm:gap-3 md:grid-cols-[3.98fr_1fr_1.08fr]">
            <div className="aspect-[625/370] w-full">
              <MalibuTile tile={MALIBU_TILES.website} onInspect={inspectTile} />
            </div>

            <div className="aspect-[157/370] w-full">
              <MalibuTile tile={MALIBU_TILES.mobile} onInspect={inspectTile} />
            </div>

            <div className="flex flex-col gap-2.5 sm:gap-3">
              <div className="aspect-[169/177] w-full">
                <MalibuTile tile={MALIBU_TILES.colour} onInspect={inspectTile} />
              </div>
              <div className="aspect-[169/180] w-full flex-1">
                <MalibuTile tile={MALIBU_TILES.icon} onInspect={inspectTile} />
              </div>
            </div>
          </div>

          {/* BOTTOM BAND: Our Promise + UI Kit + Typography + Poolside Photography */}
          <div className="grid gap-2.5 sm:gap-3 md:grid-cols-[1fr_1.24fr_1fr_1.02fr]">
            <div className="aspect-[219/147] w-full">
              <MalibuTile tile={MALIBU_TILES.promise} onInspect={inspectTile} />
            </div>
            <div className="aspect-[272/147] w-full">
              <MalibuTile tile={MALIBU_TILES.uikit} onInspect={inspectTile} />
            </div>
            <div className="aspect-[220/147] w-full">
              <MalibuTile tile={MALIBU_TILES.typography} onInspect={inspectTile} />
            </div>
            <div className="aspect-[223/147] w-full">
              <MalibuTile tile={MALIBU_TILES.poolside} onInspect={inspectTile} />
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
