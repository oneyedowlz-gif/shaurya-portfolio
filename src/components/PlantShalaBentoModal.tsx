import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import type { LightboxImage } from './Lightbox';

interface PlantShalaTileSpec {
  id: string;
  src: string;
  title: string;
  subtitle: string;
  delayMs: number;
  shimmer?: boolean;
}

const PLANT_SHALA_TILES: Record<
  | 'hero'
  | 'promise'
  | 'typography'
  | 'nursery'
  | 'grow'
  | 'colour'
  | 'icon'
  | 'seed'
  | 'packaging',
  PlantShalaTileSpec
> = {
  hero: {
    id: 'hero',
    src: '/plant-shala/hero.jpg',
    title: 'The Plant Shala · Primary Brand Identity',
    subtitle: '2026 Botanical Wordmark — Plants · Workshops · Green living',
    delayMs: 30,
    shimmer: true,
  },
  promise: {
    id: 'promise',
    src: '/plant-shala/promise.jpg',
    title: 'The Plant Shala · Our Promise',
    subtitle: 'Learn. Grow. Bloom. — A plant school for every home, from first sprout to full bloom',
    delayMs: 75,
  },
  typography: {
    id: 'typography',
    src: '/plant-shala/typography.jpg',
    title: 'The Plant Shala · Typography System',
    subtitle: 'Arial Rounded MT Bold — Organic, friendly wordmark & headline display lettering',
    delayMs: 115,
  },
  nursery: {
    id: 'nursery',
    src: '/plant-shala/nursery.jpg',
    title: 'The Plant Shala · Our Nursery',
    subtitle: 'Warm daylight studio & curated indoor botanical collection',
    delayMs: 155,
  },
  grow: {
    id: 'grow',
    src: '/plant-shala/grow.jpg',
    title: 'The Plant Shala · Grow With Us',
    subtitle: 'Sunlit propagation trays & everyday home gardening workshops',
    delayMs: 195,
  },
  colour: {
    id: 'colour',
    src: '/plant-shala/colour.jpg',
    title: 'The Plant Shala · Colour Palette',
    subtitle:
      'Forest Leaf #2E6C3C · Fresh Sprout #6BC34A · Terracotta #C8693F · Rich Soil #594636 · Rice Paper #F7F3E8',
    delayMs: 235,
  },
  icon: {
    id: 'icon',
    src: '/plant-shala/icon.jpg',
    title: 'The Plant Shala · Sprout Emblem Icon',
    subtitle: 'Minimal twin-leaf botanical brand mark on Forest Leaf green',
    delayMs: 275,
  },
  seed: {
    id: 'seed',
    src: '/plant-shala/seed.jpg',
    title: 'The Plant Shala · From Seed',
    subtitle: 'Hands-on propagation & mindful green living photography',
    delayMs: 315,
  },
  packaging: {
    id: 'packaging',
    src: '/plant-shala/packaging.jpg',
    title: 'The Plant Shala · Pattern & Packaging',
    subtitle: 'Repeating sprout leaf motif with framed primary lockup for bags & wrap',
    delayMs: 355,
  },
};

function PlantShalaTile({
  tile,
  className = '',
  onInspect,
}: {
  tile: PlantShalaTileSpec;
  className?: string;
  onInspect: (tile: PlantShalaTileSpec) => void;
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
      className={`animate-bento-tile group/tile relative block h-full w-full cursor-pointer overflow-hidden rounded-[18px] bg-[#f7f3e8] text-left shadow-[0_8px_24px_rgba(22,60,34,0.12)] ring-1 ring-[#2e6c3c]/12 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:z-10 hover:-translate-y-1 hover:scale-[1.022] hover:shadow-[0_18px_38px_rgba(46,108,60,0.22)] hover:ring-[#6bc34a]/75 focus:outline-none ${className}`}
    >
      <img
        src={tile.src}
        alt={tile.title}
        decoding="async"
        draggable={false}
        className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover/tile:scale-[1.035]"
      />

      {/* Gentle sunlit highlight sweep on the hero wordmark tile */}
      {tile.shimmer && (
        <span
          aria-hidden="true"
          className="animate-gold-sheen pointer-events-none absolute inset-y-0 left-0 w-[44%] bg-gradient-to-r from-transparent via-[#6bc34a]/16 to-transparent"
        />
      )}

      {/* Hover inspect pill */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-2.5 bottom-2.5 inline-flex translate-y-1.5 items-center gap-1 rounded-full border border-[#6bc34a]/55 bg-[#1e4b28]/92 px-2.5 py-1 text-[11px] font-medium tracking-tight text-[#f7f3e8] opacity-0 shadow-md backdrop-blur-sm transition-all duration-200 group-hover/tile:translate-y-0 group-hover/tile:opacity-100"
      >
        <span>Inspect</span>
        <span>&#8599;</span>
      </span>
    </button>
  );
}

interface PlantShalaBentoModalProps {
  open: boolean;
  closing: boolean;
  onClose: () => void;
  onPreviewImage: (image: LightboxImage) => void;
}

export function PlantShalaBentoModal({
  open,
  closing,
  onClose,
  onPreviewImage,
}: PlantShalaBentoModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const inspectTile = (tile: PlantShalaTileSpec) => {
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
      aria-label="The Plant Shala Brand Identity Bento Showcase"
      onClick={onClose}
      className={`fixed inset-0 z-[55] flex items-center justify-center p-4 sm:p-6 md:p-8 transition-opacity duration-200 ${
        closing ? 'opacity-0' : 'opacity-100'
      }`}
      style={{
        background:
          'radial-gradient(circle at 50% 45%, rgba(28, 62, 36, 0.56) 0%, rgba(12, 26, 16, 0.78) 100%)',
        backdropFilter: 'blur(10px)',
        WebkitBackdropFilter: 'blur(10px)',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`animate-bento-stage relative w-full max-w-[1090px] overflow-hidden rounded-[28px] border border-[#2e6c3c]/16 bg-[#edf0e4]/98 p-3.5 shadow-[0_32px_90px_rgba(12,32,18,0.42),0_0_0_1px_rgba(107,195,74,0.2)] transition-transform duration-200 sm:p-5 ${
          closing ? 'scale-95 opacity-0' : ''
        }`}
      >
        {/* Subtle Botanical Forest Leaf & Fresh Sprout Ambient Glows */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -left-24 h-64 w-64 rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(107, 195, 74, 0.22) 0%, transparent 70%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -bottom-24 h-72 w-72 rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(46, 108, 60, 0.16) 0%, transparent 70%)',
          }}
        />

        {/* Editorial Botanical Header Bar */}
        <div className="relative z-10 mb-3 flex flex-wrap items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-[#2e6c3c] to-[#6bc34a] text-[11px] text-[#f7f3e8] shadow-xs">
              &#10022;
            </span>
            <span
              className="text-[15px] font-medium tracking-tight text-[#1c4024]"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              The Plant Shala — Botanical Brand Identity
            </span>
            <span className="hidden text-[12px] text-[#2e6c3c]/70 sm:inline">
              · Learn. Grow. Bloom. · Click any tile to inspect full size
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                onPreviewImage({
                  src: '/plant-shala/bento-full.jpg',
                  title: 'The Plant Shala — Complete Brand Bento Sheet',
                  subtitle:
                    'Plants · Workshops · Green living · Nursery · Colour Palette · Typography · Packaging',
                });
              }}
              className="cursor-pointer rounded-full border border-[#2e6c3c]/25 bg-white/80 px-3 py-1 text-[12px] font-medium text-[#1c4024] transition-colors hover:border-[#2e6c3c] hover:bg-[#2e6c3c] hover:text-[#f7f3e8]"
            >
              Full Sheet &#8599;
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close The Plant Shala brand bento"
              className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-[#2e6c3c]/25 bg-white/80 text-[14px] text-[#1c4024] transition-colors hover:border-[#2e6c3c] hover:bg-[#2e6c3c] hover:text-[#f7f3e8]"
            >
              &#215;
            </button>
          </div>
        </div>

        {/* Exact 3-Column 9-Tile Botanical Bento Grid matching board proportions */}
        <div className="relative z-10 grid gap-2.5 sm:gap-3 md:grid-cols-[1.46fr_1fr_1.01fr]">
          {/* LEFT COLUMN: Hero Brand Identity + [Our Promise | Typography] */}
          <div className="flex flex-col gap-2.5 sm:gap-3">
            <div className="aspect-[401/247] w-full">
              <PlantShalaTile tile={PLANT_SHALA_TILES.hero} onInspect={inspectTile} />
            </div>
            <div className="grid flex-1 grid-cols-2 gap-2.5 sm:gap-3">
              <div className="aspect-[193/268] w-full">
                <PlantShalaTile tile={PLANT_SHALA_TILES.promise} onInspect={inspectTile} />
              </div>
              <div className="aspect-[194/268] w-full">
                <PlantShalaTile tile={PLANT_SHALA_TILES.typography} onInspect={inspectTile} />
              </div>
            </div>
          </div>

          {/* CENTER COLUMN: Our Nursery + Grow With Us */}
          <div className="flex flex-col gap-2.5 sm:gap-3">
            <div className="aspect-[273/348] w-full flex-1">
              <PlantShalaTile tile={PLANT_SHALA_TILES.nursery} onInspect={inspectTile} />
            </div>
            <div className="aspect-[273/167] w-full">
              <PlantShalaTile tile={PLANT_SHALA_TILES.grow} onInspect={inspectTile} />
            </div>
          </div>

          {/* RIGHT COLUMN: Colour Palette + [Icon | From Seed] + Pattern & Packaging */}
          <div className="flex flex-col gap-2.5 sm:gap-3">
            <div className="aspect-[275/156] w-full">
              <PlantShalaTile tile={PLANT_SHALA_TILES.colour} onInspect={inspectTile} />
            </div>
            <div className="grid flex-1 grid-cols-2 gap-2.5 sm:gap-3">
              <div className="aspect-[131/178] w-full">
                <PlantShalaTile tile={PLANT_SHALA_TILES.icon} onInspect={inspectTile} />
              </div>
              <div className="aspect-[130/178] w-full">
                <PlantShalaTile tile={PLANT_SHALA_TILES.seed} onInspect={inspectTile} />
              </div>
            </div>
            <div className="aspect-[275/167] w-full">
              <PlantShalaTile tile={PLANT_SHALA_TILES.packaging} onInspect={inspectTile} />
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
