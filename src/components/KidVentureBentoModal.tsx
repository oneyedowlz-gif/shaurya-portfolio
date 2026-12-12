import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import type { LightboxImage } from './Lightbox';

interface KidVentureTileSpec {
  id: string;
  src: string;
  title: string;
  subtitle: string;
  delayMs: number;
  shimmer?: boolean;
}

const KID_VENTURE_TILES: Record<
  'hero' | 'adventure' | 'colour' | 'moments' | 'activities' | 'promise' | 'merch' | 'typography',
  KidVentureTileSpec
> = {
  hero: {
    id: 'hero',
    src: '/kid-venture/hero.jpg',
    title: 'Kid Venture · Primary Hand-Lettered Wordmark',
    subtitle: '2026 Sunshine Yellow sunburst & playful multi-colour bubble wordmark identity',
    delayMs: 30,
    shimmer: true,
  },
  adventure: {
    id: 'adventure',
    src: '/kid-venture/adventure.jpg',
    title: 'Kid Venture · Adventure Days',
    subtitle: 'Scalloped sky-blue photography frame capturing outdoor play & joyful teamwork',
    delayMs: 75,
  },
  colour: {
    id: 'colour',
    src: '/kid-venture/colour.jpg',
    title: 'Kid Venture · Colour Box',
    subtitle:
      'Cherry #FA1F17 · Tangerine #FC9501 · Sunshine #FFCE36 · Jungle #028F66 · Royal #0257CA',
    delayMs: 115,
  },
  moments: {
    id: 'moments',
    src: '/kid-venture/moments.jpg',
    title: 'Kid Venture · Little Moments',
    subtitle: 'Taped Polaroid scrapbook storytelling — big smiles, create & messy = magic',
    delayMs: 155,
  },
  activities: {
    id: 'activities',
    src: '/kid-venture/activities.jpg',
    title: 'Kid Venture · What We Do',
    subtitle: 'Four core activity badges: Art · Build · Outdoors · Music',
    delayMs: 195,
  },
  promise: {
    id: 'promise',
    src: '/kid-venture/promise.jpg',
    title: 'Kid Venture · Brand Promise',
    subtitle: 'Every day is an adventure! — kidventure · play · learn · explore',
    delayMs: 235,
  },
  merch: {
    id: 'merch',
    src: '/kid-venture/merch.jpg',
    title: 'Kid Venture · Merch',
    subtitle: "Kids' tee in Sunshine Yellow featuring the playful custom hand-lettered mark",
    delayMs: 275,
  },
  typography: {
    id: 'typography',
    src: '/kid-venture/typography.jpg',
    title: 'Kid Venture · Typography System',
    subtitle:
      'Cooper Black display headlines · Arial Rounded body copy · Segoe Print playful doodles',
    delayMs: 315,
  },
};

function KidVentureTile({
  tile,
  className = '',
  onInspect,
}: {
  tile: KidVentureTileSpec;
  className?: string;
  onInspect: (tile: KidVentureTileSpec) => void;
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
      className={`animate-bento-tile group/tile relative block h-full w-full cursor-pointer overflow-hidden rounded-[18px] bg-[#fff9ee] text-left shadow-[0_8px_24px_rgba(2,87,202,0.12)] ring-1 ring-[#0257ca]/12 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:z-10 hover:-translate-y-1 hover:scale-[1.022] hover:shadow-[0_18px_38px_rgba(250,31,23,0.18)] hover:ring-[#fc9501]/80 focus:outline-none ${className}`}
    >
      <img
        src={tile.src}
        alt={tile.title}
        decoding="async"
        draggable={false}
        className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover/tile:scale-[1.035]"
      />

      {/* Sweeping warm sunshine highlight on the hero wordmark tile */}
      {tile.shimmer && (
        <span
          aria-hidden="true"
          className="animate-gold-sheen pointer-events-none absolute inset-y-0 left-0 w-[44%] bg-gradient-to-r from-transparent via-white/35 to-transparent"
        />
      )}

      {/* Hover inspect pill */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-2.5 bottom-2.5 inline-flex translate-y-1.5 items-center gap-1 rounded-full border border-[#ffce36]/75 bg-[#0257ca]/92 px-2.5 py-1 text-[11px] font-medium tracking-tight text-white opacity-0 shadow-md backdrop-blur-sm transition-all duration-200 group-hover/tile:translate-y-0 group-hover/tile:opacity-100"
      >
        <span>Inspect</span>
        <span>&#8599;</span>
      </span>
    </button>
  );
}

interface KidVentureBentoModalProps {
  open: boolean;
  closing: boolean;
  onClose: () => void;
  onPreviewImage: (image: LightboxImage) => void;
}

export function KidVentureBentoModal({
  open,
  closing,
  onClose,
  onPreviewImage,
}: KidVentureBentoModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const inspectTile = (tile: KidVentureTileSpec) => {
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
      aria-label="Kid Venture Brand Identity Bento Showcase"
      onClick={onClose}
      className={`fixed inset-0 z-[55] flex items-center justify-center p-4 sm:p-6 md:p-8 transition-opacity duration-200 ${
        closing ? 'opacity-0' : 'opacity-100'
      }`}
      style={{
        background:
          'radial-gradient(circle at 50% 45%, rgba(2, 54, 130, 0.56) 0%, rgba(16, 20, 36, 0.8) 100%)',
        backdropFilter: 'blur(10px)',
        WebkitBackdropFilter: 'blur(10px)',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`animate-bento-stage relative w-full max-w-[1090px] overflow-hidden rounded-[28px] border border-[#0257ca]/16 bg-[#fff5e0]/98 p-3.5 shadow-[0_32px_90px_rgba(12,28,64,0.42),0_0_0_1px_rgba(255,206,54,0.35)] transition-transform duration-200 sm:p-5 ${
          closing ? 'scale-95 opacity-0' : ''
        }`}
      >
        {/* Playful Sunshine Yellow & Sky Blue Ambient Glows */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -left-24 h-64 w-64 rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(255, 206, 54, 0.34) 0%, transparent 70%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -bottom-24 h-72 w-72 rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(2, 87, 202, 0.14) 0%, transparent 70%)',
          }}
        />

        {/* Playful Editorial Header Bar */}
        <div className="relative z-10 mb-3 flex flex-wrap items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-[#fa1f17] via-[#fc9501] to-[#ffce36] text-[11px] text-white shadow-xs">
              &#10022;
            </span>
            <span
              className="text-[15px] font-medium tracking-tight text-[#12265a]"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              Kid Venture — Playful Kids Brand Identity
            </span>
            <span className="hidden text-[12px] text-[#0257ca]/72 sm:inline">
              · Every day is an adventure! · Click any tile to inspect full size
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                onPreviewImage({
                  src: '/kid-venture/bento-full.jpg',
                  title: 'Kid Venture — Complete Brand Bento Sheet',
                  subtitle:
                    'Wordmark · Adventure Days · Colour Box · Little Moments · Activities · Merch · Typography',
                });
              }}
              className="cursor-pointer rounded-full border border-[#0257ca]/24 bg-white/85 px-3 py-1 text-[12px] font-medium text-[#12265a] transition-colors hover:border-[#0257ca] hover:bg-[#0257ca] hover:text-white"
            >
              Full Sheet &#8599;
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Kid Venture brand bento"
              className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-[#0257ca]/24 bg-white/85 text-[14px] text-[#12265a] transition-colors hover:border-[#fa1f17] hover:bg-[#fa1f17] hover:text-white"
            >
              &#215;
            </button>
          </div>
        </div>

        {/* Exact 2-Band 8-Tile Kid Venture Bento Grid matching board proportions */}
        <div className="relative z-10 flex flex-col gap-2.5 sm:gap-3">
          {/* TOP BAND: Hero Wordmark (Wide Left) + Adventure Days (Center) + Colour Box (Right) */}
          <div className="grid gap-2.5 sm:gap-3 md:grid-cols-[2.08fr_1fr_1.06fr]">
            <div className="aspect-[475/219] w-full">
              <KidVentureTile tile={KID_VENTURE_TILES.hero} onInspect={inspectTile} />
            </div>
            <div className="aspect-[228/219] w-full">
              <KidVentureTile tile={KID_VENTURE_TILES.adventure} onInspect={inspectTile} />
            </div>
            <div className="aspect-[242/219] w-full">
              <KidVentureTile tile={KID_VENTURE_TILES.colour} onInspect={inspectTile} />
            </div>
          </div>

          {/* BOTTOM BAND: Little Moments + [What We Do / Brand Promise] + Merch + Typography */}
          <div className="grid gap-2.5 sm:gap-3 md:grid-cols-[1.37fr_1fr_1.05fr_1.07fr]">
            <div className="aspect-[283/294] w-full">
              <KidVentureTile tile={KID_VENTURE_TILES.moments} onInspect={inspectTile} />
            </div>

            <div className="flex flex-col gap-2.5 sm:gap-3">
              <div className="aspect-[207/154] w-full">
                <KidVentureTile tile={KID_VENTURE_TILES.activities} onInspect={inspectTile} />
              </div>
              <div className="aspect-[207/125] w-full flex-1">
                <KidVentureTile tile={KID_VENTURE_TILES.promise} onInspect={inspectTile} />
              </div>
            </div>

            <div className="aspect-[217/294] w-full">
              <KidVentureTile tile={KID_VENTURE_TILES.merch} onInspect={inspectTile} />
            </div>

            <div className="aspect-[222/294] w-full">
              <KidVentureTile tile={KID_VENTURE_TILES.typography} onInspect={inspectTile} />
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
