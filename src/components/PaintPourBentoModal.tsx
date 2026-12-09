import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import type { LightboxImage } from './Lightbox';

interface PaintPourTileSpec {
  id: string;
  src: string;
  title: string;
  subtitle: string;
  delayMs: number;
  shimmer?: boolean;
}

const PAINT_POUR_TILES: Record<
  'hero' | 'experience' | 'typography' | 'night' | 'merch' | 'palette' | 'icon' | 'pour' | 'ticket',
  PaintPourTileSpec
> = {
  hero: {
    id: 'hero',
    src: '/paint-pour/hero.jpg',
    title: 'Paint & Pour · Primary Brand Identity',
    subtitle: 'Cocktail-swirl emblem & Perpetua Titling wordmark — Paint · Sip · Create',
    delayMs: 30,
    shimmer: true,
  },
  night: {
    id: 'night',
    src: '/paint-pour/night.jpg',
    title: 'Paint & Pour · Sip & Paint Night',
    subtitle: 'Warm candlelit studio atmosphere & creative social evenings',
    delayMs: 75,
  },
  palette: {
    id: 'palette',
    src: '/paint-pour/palette.jpg',
    title: 'Paint & Pour · Colour Palette',
    subtitle: 'Peach Bellini #E8CBA8 · Blush Pour #D9B3A8 · Rose Mauve #A86C84 · Merlot #5A2A3C · Canvas #FAF4EE',
    delayMs: 115,
  },
  experience: {
    id: 'experience',
    src: '/paint-pour/experience.jpg',
    title: 'Paint & Pour · The Experience',
    subtitle: 'Sip, Paint, Repeat & make memories — signature Rose Mauve card',
    delayMs: 155,
  },
  typography: {
    id: 'typography',
    src: '/paint-pour/typography.jpg',
    title: 'Paint & Pour · Typography System',
    subtitle: 'Perpetua Titling MT Light paired with Edwardian Script ITC',
    delayMs: 195,
  },
  icon: {
    id: 'icon',
    src: '/paint-pour/icon.jpg',
    title: 'Paint & Pour · Merlot Cocktail Icon',
    subtitle: 'Minimal hand-drawn swirl & glass emblem on deep Merlot',
    delayMs: 235,
  },
  pour: {
    id: 'pour',
    src: '/paint-pour/pour.jpg',
    title: 'Paint & Pour · Studio Mood',
    subtitle: 'Sunlit blush bellini, paintbrushes & ceramic palette art direction',
    delayMs: 270,
  },
  merch: {
    id: 'merch',
    src: '/paint-pour/merch.jpg',
    title: 'Paint & Pour · Merch Canvas Tote',
    subtitle: 'Natural cotton studio tote bag & artist apron collateral',
    delayMs: 305,
  },
  ticket: {
    id: 'ticket',
    src: '/paint-pour/ticket.jpg',
    title: 'Paint & Pour · Event Ticket',
    subtitle: 'Perforated Admit One invitation — Sip & Paint Night, Friday 7 PM',
    delayMs: 340,
  },
};

function PaintPourTile({
  tile,
  className = '',
  onInspect,
}: {
  tile: PaintPourTileSpec;
  className?: string;
  onInspect: (tile: PaintPourTileSpec) => void;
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
      className={`animate-bento-tile group/tile relative block h-full w-full cursor-pointer overflow-hidden rounded-[18px] bg-[#faf4ee] text-left shadow-[0_6px_22px_rgba(90,42,60,0.09)] ring-1 ring-[#5a2a3c]/10 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:z-10 hover:-translate-y-1 hover:scale-[1.022] hover:shadow-[0_18px_36px_rgba(90,42,60,0.22)] hover:ring-[#a86c84]/75 focus:outline-none ${className}`}
    >
      <img
        src={tile.src}
        alt={tile.title}
        decoding="async"
        draggable={false}
        className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover/tile:scale-[1.035]"
      />

      {/* Soft blush-champagne highlight sweep on the primary hero tile */}
      {tile.shimmer && (
        <span
          aria-hidden="true"
          className="animate-gold-sheen pointer-events-none absolute inset-y-0 left-0 w-[44%] bg-gradient-to-r from-transparent via-[#e8cba8]/36 to-transparent"
        />
      )}

      {/* Hover inspect pill */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-2.5 bottom-2.5 inline-flex translate-y-1.5 items-center gap-1 rounded-full border border-[#e8cba8]/50 bg-[#5a2a3c]/88 px-2.5 py-1 text-[11px] font-medium tracking-tight text-[#faf4ee] opacity-0 shadow-md backdrop-blur-sm transition-all duration-200 group-hover/tile:translate-y-0 group-hover/tile:opacity-100"
      >
        <span>Inspect</span>
        <span>&#8599;</span>
      </span>
    </button>
  );
}

interface PaintPourBentoModalProps {
  open: boolean;
  closing: boolean;
  onClose: () => void;
  onBoardEnter: () => void;
  onBoardLeave: () => void;
  onPreviewImage: (image: LightboxImage) => void;
}

export function PaintPourBentoModal({
  open,
  closing,
  onClose,
  onBoardEnter,
  onBoardLeave,
  onPreviewImage,
}: PaintPourBentoModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const inspectTile = (tile: PaintPourTileSpec) => {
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
      aria-label="Paint & Pour Brand Identity Bento Showcase"
      onClick={onClose}
      className={`fixed inset-0 z-[55] flex items-center justify-center p-4 sm:p-6 md:p-8 transition-opacity duration-200 ${
        closing ? 'opacity-0' : 'opacity-100'
      }`}
      style={{
        background:
          'radial-gradient(circle at 50% 45%, rgba(90, 42, 60, 0.56) 0%, rgba(28, 13, 19, 0.74) 100%)',
        backdropFilter: 'blur(10px)',
        WebkitBackdropFilter: 'blur(10px)',
      }}
    >
      <div
        onMouseEnter={onBoardEnter}
        onMouseLeave={onBoardLeave}
        onClick={(e) => e.stopPropagation()}
        className={`animate-bento-stage relative w-full max-w-[1080px] overflow-hidden rounded-[28px] border border-[#e3cec3]/80 bg-[#faf4ee]/98 p-3.5 shadow-[0_32px_90px_rgba(38,14,24,0.48),0_0_0_1px_rgba(255,255,255,0.7)] transition-transform duration-200 sm:p-5 ${
          closing ? 'scale-95 opacity-0' : ''
        }`}
      >
        {/* Soft Peach-Bellini & Rose-Mauve ambient inner glows */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -left-24 h-64 w-64 rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(232, 203, 168, 0.28) 0%, transparent 70%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -bottom-24 h-72 w-72 rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(168, 108, 132, 0.18) 0%, transparent 70%)',
          }}
        />

        {/* Editorial Header Bar */}
        <div className="relative z-10 mb-3 flex flex-wrap items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-[#5a2a3c] to-[#3a1825] text-[11px] text-[#e8cba8] shadow-xs">
              &#10022;
            </span>
            <span
              className="text-[15px] font-medium tracking-tight text-[#5a2a3c]"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              Paint &amp; Pour — Brand Identity System
            </span>
            <span className="hidden text-[12px] text-[#7c5665] sm:inline">
              · Hover any card · Click to inspect full size
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                onPreviewImage({
                  src: '/paint-pour/bento-full.jpg',
                  title: 'Paint & Pour — Complete Brand Bento Sheet',
                  subtitle: 'Identity · Colour Palette · Typography · Sip & Paint Night · Event Ticket',
                });
              }}
              className="cursor-pointer rounded-full border border-[#5a2a3c]/20 bg-white px-3 py-1 text-[12px] font-medium text-[#5a2a3c] transition-colors hover:border-[#5a2a3c] hover:bg-[#5a2a3c] hover:text-[#faf4ee]"
            >
              Full Sheet &#8599;
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Paint & Pour brand bento"
              className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-[#5a2a3c]/20 bg-white text-[14px] text-[#5a2a3c] transition-colors hover:bg-[#5a2a3c] hover:text-white"
            >
              &#215;
            </button>
          </div>
        </div>

        {/* Exact 3-Column 9-Tile Brand Identity Bento Grid matching sheet proportions */}
        <div className="relative z-10 grid gap-2.5 sm:gap-3 md:grid-cols-[1.46fr_1fr_1.01fr]">
          {/* COLUMN 1: Hero Identity Card (top) + The Experience & Typography (bottom 2-up) */}
          <div className="flex flex-col gap-2.5 sm:gap-3">
            <div className="aspect-[404/250] w-full">
              <PaintPourTile tile={PAINT_POUR_TILES.hero} onInspect={inspectTile} />
            </div>
            <div className="grid flex-1 grid-cols-2 gap-2.5 sm:gap-3">
              <div className="aspect-[196/272] w-full">
                <PaintPourTile tile={PAINT_POUR_TILES.experience} onInspect={inspectTile} />
              </div>
              <div className="aspect-[196/272] w-full">
                <PaintPourTile tile={PAINT_POUR_TILES.typography} onInspect={inspectTile} />
              </div>
            </div>
          </div>

          {/* COLUMN 2: Sip & Paint Night (top tall) + Merch Canvas Tote (bottom) */}
          <div className="grid grid-cols-2 gap-2.5 sm:gap-3 md:flex md:flex-col">
            <div className="aspect-[276/351] w-full md:flex-[351]">
              <PaintPourTile tile={PAINT_POUR_TILES.night} onInspect={inspectTile} />
            </div>
            <div className="aspect-[276/170] w-full md:flex-[170]">
              <PaintPourTile tile={PAINT_POUR_TILES.merch} onInspect={inspectTile} />
            </div>
          </div>

          {/* COLUMN 3: Colour Palette (top) + Merlot Icon & Pour Mood (middle 2-up) + Event Ticket (bottom) */}
          <div className="flex flex-col gap-2.5 sm:gap-3">
            <div className="aspect-[278/159] w-full">
              <PaintPourTile tile={PAINT_POUR_TILES.palette} onInspect={inspectTile} />
            </div>
            <div className="grid flex-1 grid-cols-2 gap-2.5 sm:gap-3">
              <div className="aspect-[133/179] w-full">
                <PaintPourTile tile={PAINT_POUR_TILES.icon} onInspect={inspectTile} />
              </div>
              <div className="aspect-[132/179] w-full">
                <PaintPourTile tile={PAINT_POUR_TILES.pour} onInspect={inspectTile} />
              </div>
            </div>
            <div className="aspect-[278/170] w-full">
              <PaintPourTile tile={PAINT_POUR_TILES.ticket} onInspect={inspectTile} />
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
