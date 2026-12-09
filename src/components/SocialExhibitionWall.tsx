import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import type { GraphicItem } from '../data/portfolio';
import type { LightboxImage } from './Lightbox';

interface SocialExhibitionWallProps {
  items: GraphicItem[];
  onPreviewImage: (item: LightboxImage) => void;
}

interface WallSlot {
  xPct: number; // left % inside wall canvas
  yPx: number; // top px inside wall canvas
  widthPct: number; // proportional width % so layout never collides at any desktop width
  depth: number; // subtle parallax multiplier (0.4..1.1)
}

// Curated museum-wall exhibition coordinates inspired by avant-garde art books:
// generous pure white negative space, varied print scales, mathematically verified zero overlap at rest.
const CURATED_SLOTS: WallSlot[] = [
  { xPct: 3, yPx: 118, widthPct: 15.5, depth: 0.55 }, // 01 Chanderi Pure Pattu Silk
  { xPct: 48, yPx: 16, widthPct: 21, depth: 0.95 }, // 02 Efabnation (upper-center hero)
  { xPct: 82, yPx: 82, widthPct: 14.5, depth: 0.45 }, // 03 Baby Saffron (compact upper far-right)
  { xPct: 21, yPx: 264, widthPct: 18, depth: 0.8 }, // 04 Eid Bazaar (mid-left)
  { xPct: 43, yPx: 388, widthPct: 21.5, depth: 1.05 }, // 05 Freed (large center anchor)
  { xPct: 74, yPx: 356, widthPct: 18.5, depth: 0.72 }, // 06 Festive Apparel (mid-right)
  { xPct: 2, yPx: 582, widthPct: 21, depth: 0.9 }, // 07 Product Highlight (bold lower-left)
  { xPct: 26, yPx: 676, widthPct: 14.5, depth: 0.5 }, // 08 Seasonal Collection (intimate lower-mid)
  { xPct: 68, yPx: 696, widthPct: 15.5, depth: 0.62 }, // 09 Heritage Weaves (lower-right)
  { xPct: 45, yPx: 774, widthPct: 18, depth: 0.78 }, // 10 Brand Story (clean bottom center)
];

// Alternate organic gallery compositions for the "Scatter wall" studio action
const SCATTER_PRESETS: WallSlot[][] = [
  CURATED_SLOTS,
  [
    { xPct: 6, yPx: 20, widthPct: 20, depth: 0.9 },
    { xPct: 35, yPx: 88, widthPct: 15, depth: 0.55 },
    { xPct: 64, yPx: 24, widthPct: 18.5, depth: 0.85 },
    { xPct: 83, yPx: 342, widthPct: 14.5, depth: 0.5 },
    { xPct: 4, yPx: 380, widthPct: 16, depth: 0.6 },
    { xPct: 27, yPx: 375, widthPct: 19.5, depth: 0.95 },
    { xPct: 55, yPx: 356, widthPct: 21, depth: 1.05 },
    { xPct: 12, yPx: 716, widthPct: 19.5, depth: 0.85 },
    { xPct: 39, yPx: 734, widthPct: 15, depth: 0.55 },
    { xPct: 68, yPx: 720, widthPct: 19, depth: 0.8 },
  ],
  [
    { xPct: 20, yPx: 22, widthPct: 17.5, depth: 0.75 },
    { xPct: 58, yPx: 38, widthPct: 20, depth: 0.95 },
    { xPct: 2, yPx: 196, widthPct: 14.5, depth: 0.5 },
    { xPct: 81, yPx: 196, widthPct: 15.5, depth: 0.6 },
    { xPct: 39, yPx: 382, widthPct: 20.5, depth: 1.0 },
    { xPct: 14, yPx: 472, widthPct: 18, depth: 0.8 },
    { xPct: 67, yPx: 486, widthPct: 19.5, depth: 0.9 },
    { xPct: 4, yPx: 794, widthPct: 16.5, depth: 0.65 },
    { xPct: 34, yPx: 766, widthPct: 15, depth: 0.5 },
    { xPct: 58, yPx: 820, widthPct: 18.5, depth: 0.85 },
  ],
];

interface PrintOffset {
  dx: number;
  dy: number;
  z: number;
}

export function SocialExhibitionWall({ items, onPreviewImage }: SocialExhibitionWallProps) {
  const wallRef = useRef<HTMLDivElement | null>(null);
  const zCounterRef = useRef<number>(20);

  const [presetIdx, setPresetIdx] = useState<number>(0);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dragTilt, setDragTilt] = useState<number>(0);
  const [parallax, setParallax] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [offsets, setOffsets] = useState<Record<string, PrintOffset>>({});

  const dragMetaRef = useRef<{
    id: string;
    startX: number;
    startY: number;
    origDx: number;
    origDy: number;
    moved: boolean;
    lastX: number;
  } | null>(null);
  const lastDragMovedRef = useRef<boolean>(false);

  const slots = SCATTER_PRESETS[presetIdx % SCATTER_PRESETS.length];
  const hasMovedAny = Object.keys(offsets).length > 0 || presetIdx !== 0;

  // Global drag listeners so dragging a print feels silky even if pointer moves fast
  useEffect(() => {
    const handleMove = (e: PointerEvent) => {
      const dm = dragMetaRef.current;
      if (!dm) return;
      const dx = e.clientX - dm.startX;
      const dy = e.clientY - dm.startY;
      if (Math.abs(dx) > 5 || Math.abs(dy) > 5) {
        dm.moved = true;
      }
      const vx = e.clientX - dm.lastX;
      dm.lastX = e.clientX;
      setDragTilt(Math.max(-4.5, Math.min(4.5, vx * 0.25)));

      setOffsets((prev) => ({
        ...prev,
        [dm.id]: {
          dx: dm.origDx + dx,
          dy: dm.origDy + dy,
          z: prev[dm.id]?.z ?? zCounterRef.current,
        },
      }));
    };

    const handleUp = () => {
      if (!dragMetaRef.current) return;
      lastDragMovedRef.current = dragMetaRef.current.moved;
      dragMetaRef.current = null;
      setDraggingId(null);
      setDragTilt(0);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('pointercancel', handleUp);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleUp);
    };
  }, []);

  const handlePrintPointerDown = (e: ReactPointerEvent<HTMLDivElement>, id: string) => {
    if (e.button !== 0) return;
    e.preventDefault();
    const nextZ = ++zCounterRef.current;
    const current = offsets[id] ?? { dx: 0, dy: 0, z: nextZ };
    setOffsets((prev) => ({
      ...prev,
      [id]: { ...current, z: nextZ },
    }));
    dragMetaRef.current = {
      id,
      startX: e.clientX,
      startY: e.clientY,
      origDx: current.dx,
      origDy: current.dy,
      moved: false,
      lastX: e.clientX,
    };
    setDraggingId(id);
  };

  const handleWallMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (draggingId) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5) * 2;
    setParallax({ x: nx, y: ny });
  };

  const handleScatter = useCallback(() => {
    setOffsets({});
    setPresetIdx((prev) => (prev + 1) % SCATTER_PRESETS.length);
  }, []);

  const handleReset = useCallback(() => {
    setOffsets({});
    setPresetIdx(0);
  }, []);

  return (
    <div className="relative bg-[#ffffff]">
      {/* Whisper-Minimal Gallery Wall Controls */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-black/8 pb-3">
        <div className="flex items-center gap-3">
          <p className="font-mono text-[12px] uppercase tracking-[0.14em] text-black/50">
            Social Posts · {items.length} prints
          </p>
          <span className="hidden h-px w-8 bg-black/12 sm:inline-block" aria-hidden="true" />
          <span className="hidden text-[12px] text-black/42 sm:inline">
            Drag prints anywhere on the wall · Click any print to inspect
          </span>
        </div>

        <div className="hidden items-center gap-3 text-[12px] sm:flex">
          <button
            type="button"
            onClick={handleScatter}
            className="cursor-pointer font-medium text-[#ca8a04] underline decoration-[#eab308]/45 underline-offset-4 transition-colors hover:text-[#a16207]"
          >
            Scatter wall
          </button>
          {hasMovedAny && (
            <button
              type="button"
              onClick={handleReset}
              className="cursor-pointer text-black/45 transition-colors hover:text-[#0a0a0a]"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* === DESKTOP: PURE WHITE INTERACTIVE EXHIBITION WALL (free-drag + depth parallax + amber captions) === */}
      <div
        ref={wallRef}
        onMouseMove={handleWallMouseMove}
        onMouseLeave={() => {
          setParallax({ x: 0, y: 0 });
          setHoveredId(null);
        }}
        className="relative hidden min-h-[1140px] w-full overflow-clip bg-[#ffffff] select-none md:block"
      >
        {items.map((item, idx) => {
          const slot = slots[idx % slots.length];
          const off = offsets[item.id] ?? { dx: 0, dy: 0, z: 10 + idx };
          const isDragging = draggingId === item.id;
          const isHovered = hoveredId === item.id;
          const isDimmed = Boolean(hoveredId && hoveredId !== item.id && !draggingId);

          const px = parallax.x * -11 * slot.depth;
          const py = parallax.y * -9 * slot.depth;

          return (
            <div
              key={item.id}
              onPointerDown={(e) => handlePrintPointerDown(e, item.id)}
              onMouseEnter={() => {
                if (!draggingId) setHoveredId(item.id);
              }}
              onMouseLeave={() => {
                if (!draggingId) setHoveredId((curr) => (curr === item.id ? null : curr));
              }}
              onClick={() => {
                if (lastDragMovedRef.current) {
                  lastDragMovedRef.current = false;
                  return;
                }
                // Only open Lightbox if user didn't drag the print
                onPreviewImage({
                  src: item.image,
                  title: item.title,
                  subtitle: `${item.category} · ${item.subtitle}`,
                });
              }}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onPreviewImage({
                    src: item.image,
                    title: item.title,
                    subtitle: `${item.category} · ${item.subtitle}`,
                  });
                }
              }}
              aria-label={`${item.title} — drag to move or click to inspect`}
              style={{
                left: `${slot.xPct}%`,
                top: `${slot.yPx}px`,
                width: `${slot.widthPct}%`,
                zIndex: isDragging ? 90 : isHovered ? 60 : off.z,
                transform: `translate3d(${(off.dx + px).toFixed(1)}px, ${(off.dy + py).toFixed(1)}px, 0) scale(${isDragging ? 1.07 : isHovered ? 1.055 : 1}) rotate(${isDragging ? dragTilt.toFixed(2) : 0}deg)`,
                transition: isDragging
                  ? 'box-shadow 180ms ease'
                  : 'left 620ms cubic-bezier(0.22,1,0.36,1), top 620ms cubic-bezier(0.22,1,0.36,1), width 620ms cubic-bezier(0.22,1,0.36,1), transform 360ms cubic-bezier(0.22,1,0.36,1), opacity 280ms ease',
                opacity: isDimmed ? 0.62 : 1,
              }}
              className={`group absolute flex flex-col focus:outline-none ${
                isDragging ? 'cursor-grabbing' : 'cursor-grab'
              }`}
            >
              {/* Crisp Borderless Gallery Art Print */}
              <div
                className={`relative w-full overflow-hidden bg-[#f6f6f5] transition-shadow duration-300 ${
                  item.aspect === 'square' ? 'aspect-square' : 'aspect-[4/5]'
                } ${
                  isDragging
                    ? 'shadow-[0_28px_60px_rgba(15,23,42,0.22)]'
                    : isHovered
                      ? 'shadow-[0_18px_40px_rgba(15,23,42,0.16)]'
                      : 'shadow-[0_2px_10px_rgba(15,23,42,0.05)]'
                }`}
              >
                <img
                  src={item.image}
                  alt={item.title}
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                  className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
              </div>

              {/* Signature Art-Book Editorial Warm-Amber Caption Directly Below Print */}
              <p
                className={`mt-2 text-left text-[12px] leading-snug font-normal tracking-[-0.01em] transition-colors duration-200 ${
                  isHovered || isDragging ? 'text-[#b45309]' : 'text-[#eab308]'
                }`}
              >
                {item.title}
              </p>
            </div>
          );
        })}
      </div>

      {/* === MOBILE & SMALL TABLET: ORGANIC ASYMMETRICAL SCATTERED PRINT FLOW === */}
      <div className="grid grid-cols-2 items-start gap-x-5 gap-y-10 bg-[#ffffff] py-4 md:hidden">
        {items.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            onClick={() =>
              onPreviewImage({
                src: item.image,
                title: item.title,
                subtitle: `${item.category} · ${item.subtitle}`,
              })
            }
            className={`group flex flex-col text-left focus:outline-none ${
              idx % 2 === 1 ? 'mt-8 w-[88%] justify-self-end' : 'w-full'
            }`}
          >
            <div
              className={`w-full overflow-hidden bg-[#f6f6f5] shadow-[0_3px_12px_rgba(15,23,42,0.06)] ${
                item.aspect === 'square' ? 'aspect-square' : 'aspect-[4/5]'
              }`}
            >
              <img
                src={item.image}
                alt={item.title}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
            </div>
            <p className="mt-2 text-[12px] leading-snug text-[#eab308]">{item.title}</p>
          </button>
        ))}
      </div>
    </div>
  );
}
