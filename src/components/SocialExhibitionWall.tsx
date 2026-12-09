import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import type { GraphicItem } from '../data/portfolio';
import type { LightboxImage } from './Lightbox';

interface SocialExhibitionWallProps {
  items: GraphicItem[];
  onPreviewImage: (item: LightboxImage) => void;
}

type WallMode = 'gallery' | 'drift' | 'contact';

interface WallSlot {
  xPct: number; // left % inside wall canvas
  yPx: number; // top px inside wall canvas
  widthPct: number; // proportional width % so layout never collides at any desktop width
  depth: number; // subtle parallax multiplier (0.45..1.05)
  tiltDeg: number; // subtle hand-hung organic micro-angle at rest (straightens to 0° on hover)
}

// Curated museum-wall exhibition coordinates inspired by avant-garde art books:
// generous pure white negative space, varied print scales, mathematically verified zero overlap at rest.
const CURATED_SLOTS: WallSlot[] = [
  { xPct: 3, yPx: 122, widthPct: 15.5, depth: 0.55, tiltDeg: -1.1 }, // 01 Chanderi Pure Pattu Silk
  { xPct: 48, yPx: 16, widthPct: 21, depth: 0.95, tiltDeg: 0.8 }, // 02 Efabnation (upper-center hero)
  { xPct: 82, yPx: 82, widthPct: 14.5, depth: 0.45, tiltDeg: -0.9 }, // 03 Baby Saffron (compact upper far-right)
  { xPct: 21, yPx: 268, widthPct: 18, depth: 0.8, tiltDeg: 1.2 }, // 04 Eid Bazaar (mid-left)
  { xPct: 43, yPx: 392, widthPct: 21.5, depth: 1.05, tiltDeg: -0.6 }, // 05 Freed (large center anchor)
  { xPct: 74, yPx: 358, widthPct: 18.5, depth: 0.72, tiltDeg: 1.0 }, // 06 Festive Apparel (mid-right)
  { xPct: 2, yPx: 586, widthPct: 21, depth: 0.9, tiltDeg: 0.7 }, // 07 Product Highlight (bold lower-left)
  { xPct: 26, yPx: 680, widthPct: 14.5, depth: 0.5, tiltDeg: -1.3 }, // 08 Seasonal Collection (intimate lower-mid)
  { xPct: 68, yPx: 700, widthPct: 15.5, depth: 0.62, tiltDeg: 0.9 }, // 09 Heritage Weaves (lower-right)
  { xPct: 45, yPx: 778, widthPct: 18, depth: 0.78, tiltDeg: -0.8 }, // 10 Brand Story (clean bottom center)
];

// Alternate organic gallery compositions for the "Scatter wall" studio action
const SCATTER_PRESETS: WallSlot[][] = [
  CURATED_SLOTS,
  [
    { xPct: 6, yPx: 22, widthPct: 20, depth: 0.9, tiltDeg: 0.9 },
    { xPct: 35, yPx: 90, widthPct: 15, depth: 0.55, tiltDeg: -1.2 },
    { xPct: 64, yPx: 24, widthPct: 18.5, depth: 0.85, tiltDeg: 0.7 },
    { xPct: 83, yPx: 344, widthPct: 14.5, depth: 0.5, tiltDeg: -0.8 },
    { xPct: 4, yPx: 382, widthPct: 16, depth: 0.6, tiltDeg: -1.0 },
    { xPct: 27, yPx: 378, widthPct: 19.5, depth: 0.95, tiltDeg: 0.6 },
    { xPct: 55, yPx: 358, widthPct: 21, depth: 1.05, tiltDeg: -0.7 },
    { xPct: 12, yPx: 720, widthPct: 19.5, depth: 0.85, tiltDeg: 1.1 },
    { xPct: 39, yPx: 738, widthPct: 15, depth: 0.55, tiltDeg: -0.9 },
    { xPct: 68, yPx: 724, widthPct: 19, depth: 0.8, tiltDeg: 0.8 },
  ],
  [
    { xPct: 20, yPx: 24, widthPct: 17.5, depth: 0.75, tiltDeg: -0.8 },
    { xPct: 58, yPx: 38, widthPct: 20, depth: 0.95, tiltDeg: 1.0 },
    { xPct: 2, yPx: 198, widthPct: 14.5, depth: 0.5, tiltDeg: 1.2 },
    { xPct: 81, yPx: 198, widthPct: 15.5, depth: 0.6, tiltDeg: -1.1 },
    { xPct: 39, yPx: 384, widthPct: 20.5, depth: 1.0, tiltDeg: 0.5 },
    { xPct: 14, yPx: 474, widthPct: 18, depth: 0.8, tiltDeg: -0.9 },
    { xPct: 67, yPx: 488, widthPct: 19.5, depth: 0.9, tiltDeg: 0.8 },
    { xPct: 4, yPx: 798, widthPct: 16.5, depth: 0.65, tiltDeg: 1.0 },
    { xPct: 34, yPx: 770, widthPct: 15, depth: 0.5, tiltDeg: -1.2 },
    { xPct: 58, yPx: 824, widthPct: 18.5, depth: 0.85, tiltDeg: 0.7 },
  ],
];

// 35mm darkroom / art-book contact sheet coordinates (5 cols × 2 rows, zero overlap)
const CONTACT_SHEET_SLOTS: WallSlot[] = Array.from({ length: 10 }, (_, idx) => {
  const col = idx % 5;
  const row = Math.floor(idx / 5);
  return {
    xPct: 2.5 + col * 19.7,
    yPx: row === 0 ? 54 : 420,
    widthPct: 16.4,
    depth: 0.25,
    tiltDeg: 0,
  };
});

interface PrintOffset {
  dx: number;
  dy: number;
  z: number;
}

// Delicate, museum-grade tactile Web Audio synthesizer (strictly triggered on manual user gestures)
function createGalleryAudio() {
  let ctx: AudioContext | null = null;
  const ensureCtx = () => {
    if (typeof window === 'undefined') return null;
    if (!ctx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  };

  const playPickup = () => {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(580, now + 0.055);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.045, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.08);
  };

  const playDrop = () => {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(105, now + 0.065);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.055, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.085);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.09);
  };

  const playShuffle = () => {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;
    [0, 0.045, 0.09].forEach((delay, i) => {
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'sine';
      const base = 420 + i * 95;
      osc.frequency.setValueAtTime(base, now + delay);
      osc.frequency.exponentialRampToValueAtTime(base * 1.22, now + delay + 0.045);
      gain.gain.setValueAtTime(0.0001, now + delay);
      gain.gain.linearRampToValueAtTime(0.032, now + delay + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + delay + 0.06);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(now + delay);
      osc.stop(now + delay + 0.065);
    });
  };

  const playLoupeClick = () => {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1180, now);
    osc.frequency.exponentialRampToValueAtTime(760, now + 0.03);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.038, now + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.04);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.045);
  };

  return { playPickup, playDrop, playShuffle, playLoupeClick };
}

export function SocialExhibitionWall({ items, onPreviewImage }: SocialExhibitionWallProps) {
  const wallRef = useRef<HTMLDivElement | null>(null);
  const loupeRef = useRef<HTMLDivElement | null>(null);
  const driftWrapperRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const audioRef = useRef<ReturnType<typeof createGalleryAudio> | null>(null);
  const zCounterRef = useRef<number>(20);

  const [mode, setMode] = useState<WallMode>('gallery');
  const [presetIdx, setPresetIdx] = useState<number>(0);
  const [loupeEnabled, setLoupeEnabled] = useState<boolean>(false);
  const [loupeActive, setLoupeActive] = useState<boolean>(false);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dragTilt, setDragTilt] = useState<number>(0);
  const [hoverCardTilt, setHoverCardTilt] = useState<{ rx: number; ry: number; gx: number; gy: number }>({
    rx: 0,
    ry: 0,
    gx: 50,
    gy: 50,
  });
  const [parallax, setParallax] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [offsets, setOffsets] = useState<Record<string, PrintOffset>>({});
  const [wallWidth, setWallWidth] = useState<number>(1072);

  // Track mouse position inside wall for Drift repulsion without triggering React re-renders
  const wallPointerRef = useRef<{ x: number; y: number; inside: boolean }>({
    x: -9999,
    y: -9999,
    inside: false,
  });
  const hoveredIdRef = useRef<string | null>(null);
  const draggingIdRef = useRef<string | null>(null);
  const isWallVisibleRef = useRef<boolean>(true);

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

  useEffect(() => {
    hoveredIdRef.current = hoveredId;
  }, [hoveredId]);

  useEffect(() => {
    draggingIdRef.current = draggingId;
  }, [draggingId]);

  const getAudio = useCallback(() => {
    if (!audioRef.current) audioRef.current = createGalleryAudio();
    return audioRef.current;
  }, []);

  // Measure desktop wall width for exact SVG tether lines & magnetic neighbor repulsion
  useEffect(() => {
    const el = wallRef.current;
    if (!el) return;
    const updateSize = () => {
      if (el.clientWidth > 0) setWallWidth(el.clientWidth);
    };
    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Pause Drift RAF loop automatically whenever the exhibition wall scrolls offscreen
  useEffect(() => {
    const el = wallRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      (entries) => {
        isWallVisibleRef.current = entries[0]?.isIntersecting ?? true;
      },
      { rootMargin: '120px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const slots = useMemo(
    () => (mode === 'contact' ? CONTACT_SHEET_SLOTS : SCATTER_PRESETS[presetIdx % SCATTER_PRESETS.length]),
    [mode, presetIdx],
  );

  const hasMovedAny =
    Object.values(offsets).some((o) => Math.abs(o.dx) > 1 || Math.abs(o.dy) > 1) ||
    presetIdx !== 0 ||
    mode !== 'gallery';

  // Zero-gravity Drift animation loop (GPU transforms via DOM refs, 0 React re-renders per frame!)
  useEffect(() => {
    if (mode !== 'drift') {
      // Clear any leftover drift transforms smoothly
      items.forEach((item) => {
        const node = driftWrapperRefs.current[item.id];
        if (node) node.style.transform = 'translate3d(0px, 0px, 0) rotate(0deg)';
      });
      return;
    }

    let rafId = 0;
    const startTime = performance.now();
    const smoothRepel: Record<string, { x: number; y: number }> = {};

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      if (!isWallVisibleRef.current) return;

      const t = (now - startTime) * 0.001;
      const ptr = wallPointerRef.current;
      const w = wallRef.current?.clientWidth || wallWidth;

      items.forEach((item, idx) => {
        const node = driftWrapperRefs.current[item.id];
        if (!node) return;
        const slot = slots[idx % slots.length];
        const isFrozen = hoveredIdRef.current === item.id || draggingIdRef.current === item.id;

        // Organic Lissajous floating drift
        const phase = idx * 1.17;
        const fx = isFrozen ? 0 : Math.sin(t * (0.48 + (idx % 3) * 0.09) + phase) * (13 + (idx % 4) * 3);
        const fy = isFrozen ? 0 : Math.cos(t * (0.41 + (idx % 4) * 0.08) + phase * 1.3) * (11 + (idx % 3) * 3);
        const rot = isFrozen ? 0 : Math.sin(t * 0.55 + phase) * 2.1;

        // Gentle cursor water-ripple repulsion
        let targetRx = 0;
        let targetRy = 0;
        if (ptr.inside && !isFrozen) {
          const cx = ((slot.xPct + slot.widthPct * 0.5) / 100) * w;
          const cardW = (slot.widthPct / 100) * w;
          const cy = slot.yPx + cardW * 0.625;
          const dx = cx - ptr.x;
          const dy = cy - ptr.y;
          const dist = Math.hypot(dx, dy);
          if (dist > 1 && dist < 310) {
            const push = Math.pow(1 - dist / 310, 2) * 28;
            targetRx = (dx / dist) * push;
            targetRy = (dy / dist) * push;
          }
        }

        const prev = smoothRepel[item.id] ?? { x: 0, y: 0 };
        prev.x += (targetRx - prev.x) * 0.1;
        prev.y += (targetRy - prev.y) * 0.1;
        smoothRepel[item.id] = prev;

        node.style.transform = `translate3d(${(fx + prev.x).toFixed(1)}px, ${(fy + prev.y).toFixed(1)}px, 0) rotate(${rot.toFixed(2)}deg)`;
      });
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [mode, items, slots, wallWidth]);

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
      setDragTilt(Math.max(-5, Math.min(5, vx * 0.28)));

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
      const didMove = dragMetaRef.current.moved;
      lastDragMovedRef.current = didMove;
      dragMetaRef.current = null;
      setDraggingId(null);
      setDragTilt(0);
      if (didMove) {
        getAudio().playDrop();
      }
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('pointercancel', handleUp);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleUp);
    };
  }, [getAudio]);

  const handlePrintPointerDown = (e: ReactPointerEvent<HTMLDivElement>, id: string) => {
    if (e.button !== 0 || mode === 'contact') return;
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
    setLoupeActive(false);
    getAudio().playPickup();
  };

  const handleWallMouseMove = (e: ReactMouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    wallPointerRef.current = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      inside: true,
    };
    if (draggingId || mode === 'contact') return;
    const nx = ((e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5) * 2;
    setParallax({ x: nx, y: ny });
  };

  const handlePrintMouseMove = (e: ReactMouseEvent<HTMLDivElement>, item: GraphicItem) => {
    if (draggingId) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const lx = (e.clientX - rect.left) / Math.max(rect.width, 1);
    const ly = (e.clientY - rect.top) / Math.max(rect.height, 1);

    // 3D magnetic fine-art print tilt & gallery specular glare
    setHoverCardTilt({
      rx: (0.5 - ly) * 9,
      ry: (lx - 0.5) * 10,
      gx: lx * 100,
      gy: ly * 100,
    });

    // Optical 2.2x printmaker's loupe (direct DOM update, zero re-render lag)
    if (loupeEnabled && loupeRef.current && wallRef.current) {
      const wallRect = wallRef.current.getBoundingClientRect();
      const lensSize = 148;
      const zoom = 2.25;
      const wx = e.clientX - wallRect.left;
      const wy = e.clientY - wallRect.top;
      const bgW = rect.width * zoom;
      const bgH = rect.height * zoom;
      const bgX = lensSize / 2 - lx * bgW;
      const bgY = lensSize / 2 - ly * bgH;

      loupeRef.current.style.transform = `translate3d(${(wx - lensSize / 2).toFixed(1)}px, ${(wy - lensSize / 2).toFixed(1)}px, 0)`;
      loupeRef.current.style.backgroundImage = `url("${item.image}")`;
      loupeRef.current.style.backgroundSize = `${bgW.toFixed(1)}px ${bgH.toFixed(1)}px`;
      loupeRef.current.style.backgroundPosition = `${bgX.toFixed(1)}px ${bgY.toFixed(1)}px`;
      if (!loupeActive) setLoupeActive(true);
    }
  };

  const handleModeChange = useCallback(
    (nextMode: WallMode) => {
      if (nextMode === mode) return;
      getAudio().playShuffle();
      setMode(nextMode);
      if (nextMode === 'contact') {
        setOffsets({});
        setParallax({ x: 0, y: 0 });
      }
    },
    [mode, getAudio],
  );

  const handleScatter = useCallback(() => {
    getAudio().playShuffle();
    if (mode === 'contact') setMode('gallery');
    setOffsets({});
    setPresetIdx((prev) => (prev + 1) % SCATTER_PRESETS.length);
  }, [mode, getAudio]);

  const handleReset = useCallback(() => {
    getAudio().playShuffle();
    setOffsets({});
    setPresetIdx(0);
    setMode('gallery');
  }, [getAudio]);

  const handleToggleLoupe = useCallback(() => {
    getAudio().playLoupeClick();
    setLoupeEnabled((prev) => {
      if (prev) setLoupeActive(false);
      return !prev;
    });
  }, [getAudio]);

  // Compute gentle magnetic neighbor parting around the hovered print in Gallery mode
  const hoveredIdx = hoveredId ? items.findIndex((i) => i.id === hoveredId) : -1;
  const getMagneticRepulsion = (idx: number): { rx: number; ry: number } => {
    if (mode !== 'gallery' || hoveredIdx < 0 || hoveredIdx === idx || draggingId) {
      return { rx: 0, ry: 0 };
    }
    const hSlot = slots[hoveredIdx % slots.length];
    const mSlot = slots[idx % slots.length];
    const hOff = offsets[items[hoveredIdx].id] ?? { dx: 0, dy: 0, z: 0 };
    const mOff = offsets[items[idx].id] ?? { dx: 0, dy: 0, z: 0 };

    const hx = ((hSlot.xPct + hSlot.widthPct * 0.5) / 100) * wallWidth + hOff.dx;
    const hy = hSlot.yPx + ((hSlot.widthPct / 100) * wallWidth * 1.25) * 0.5 + hOff.dy;
    const mx = ((mSlot.xPct + mSlot.widthPct * 0.5) / 100) * wallWidth + mOff.dx;
    const my = mSlot.yPx + ((mSlot.widthPct / 100) * wallWidth * 1.25) * 0.5 + mOff.dy;

    const dx = mx - hx;
    const dy = my - hy;
    const dist = Math.hypot(dx, dy);
    if (dist < 1 || dist > 430) return { rx: 0, ry: 0 };
    const strength = Math.pow(1 - dist / 430, 1.5) * 15;
    return {
      rx: (dx / dist) * strength,
      ry: (dy / dist) * strength,
    };
  };

  // Dragged print ghost nails + catenary amber curator strings
  const draggedTethers = useMemo(() => {
    if (mode === 'contact') return [];
    return items
      .map((item, idx) => {
        const off = offsets[item.id];
        if (!off || (Math.abs(off.dx) < 6 && Math.abs(off.dy) < 6)) return null;
        const slot = slots[idx % slots.length];
        const origW = (slot.widthPct / 100) * wallWidth;
        const origH = origW * (item.aspect === 'square' ? 1 : 1.25);
        const ax = (slot.xPct / 100) * wallWidth + origW * 0.5;
        const ay = slot.yPx;
        const bx = ax + off.dx;
        const by = ay + off.dy;
        const midX = (ax + bx) * 0.5;
        const sag = Math.min(48, Math.hypot(bx - ax, by - ay) * 0.16);
        const midY = (ay + by) * 0.5 + sag;
        return {
          id: item.id,
          indexLabel: String(idx + 1).padStart(2, '0'),
          slot,
          origH,
          ax,
          ay,
          bx,
          by,
          pathD: `M ${ax.toFixed(1)} ${ay.toFixed(1)} Q ${midX.toFixed(1)} ${midY.toFixed(1)} ${bx.toFixed(1)} ${by.toFixed(1)}`,
        };
      })
      .filter((t): t is NonNullable<typeof t> => t !== null);
  }, [items, offsets, slots, wallWidth, mode]);

  const hoveredItem = hoveredIdx >= 0 ? items[hoveredIdx] : null;

  return (
    <div className="relative bg-[#ffffff]">
      {/* Whisper-Minimal Studio Exhibition Bar */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-black/8 pb-3">
        <div className="flex flex-wrap items-center gap-3">
          <p className="font-mono text-[12px] uppercase tracking-[0.14em] text-black/55">
            Social Posts · {items.length} prints
          </p>
          <span className="hidden h-px w-6 bg-black/12 sm:inline-block" aria-hidden="true" />
          <span className="hidden text-[12px] text-black/42 lg:inline">
            {mode === 'contact'
              ? '35mm editorial proof sheet · Click any frame to inspect'
              : mode === 'drift'
                ? 'Zero-gravity studio wall · Hover to steady · Drag or click'
                : 'Drag prints to re-curate the wall · Click any print to inspect'}
          </span>
        </div>

        {/* Creative Exhibition Controls (Desktop) */}
        <div className="hidden items-center gap-2 text-[12px] md:flex">
          {/* Wall Mode Switcher */}
          <div
            role="tablist"
            aria-label="Exhibition wall mode"
            className="inline-flex items-center rounded-full border border-black/10 bg-[#fafaf9] p-0.5"
          >
            {(
              [
                { id: 'gallery', label: 'Gallery' },
                { id: 'drift', label: 'Drift' },
                { id: 'contact', label: 'Contact Sheet' },
              ] as const
            ).map((m) => (
              <button
                key={m.id}
                type="button"
                role="tab"
                aria-selected={mode === m.id}
                onClick={() => handleModeChange(m.id)}
                className={`cursor-pointer rounded-full px-3 py-1 text-[11.5px] font-medium transition-all duration-200 ${
                  mode === m.id
                    ? 'bg-[#0a0a0a] text-white shadow-xs'
                    : 'text-black/55 hover:text-[#0a0a0a]'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          <span className="h-3.5 w-px bg-black/10" aria-hidden="true" />

          {/* Optical Printmaker's Loupe Toggle */}
          <button
            type="button"
            onClick={handleToggleLoupe}
            aria-pressed={loupeEnabled}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-[11.5px] font-medium transition-all duration-200 ${
              loupeEnabled
                ? 'border-[#eab308] bg-[#fefce8] text-[#a16207] shadow-xs'
                : 'border-black/10 bg-white text-black/55 hover:border-black/25 hover:text-[#0a0a0a]'
            }`}
          >
            <svg
              width="12"
              height="12"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              aria-hidden="true"
            >
              <circle cx="7" cy="7" r="4.8" />
              <path d="M10.7 10.7L14 14" strokeLinecap="round" />
            </svg>
            Loupe 2×
          </button>

          {/* Scatter Wall */}
          <button
            type="button"
            onClick={handleScatter}
            className="cursor-pointer px-1.5 py-1 font-medium text-[#ca8a04] underline decoration-[#eab308]/50 underline-offset-4 transition-colors hover:text-[#a16207]"
          >
            Scatter wall
          </button>

          {hasMovedAny && (
            <button
              type="button"
              onClick={handleReset}
              className="cursor-pointer px-1 py-1 text-black/45 transition-colors hover:text-[#0a0a0a]"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* === DESKTOP: PURE WHITE INTERACTIVE ART-BOOK EXHIBITION WALL === */}
      <div
        ref={wallRef}
        onMouseMove={handleWallMouseMove}
        onMouseLeave={() => {
          wallPointerRef.current.inside = false;
          setParallax({ x: 0, y: 0 });
          setHoveredId(null);
          setLoupeActive(false);
        }}
        className={`relative hidden w-full overflow-clip bg-[#ffffff] select-none transition-[min-height] duration-500 ease-out md:block ${
          mode === 'contact' ? 'min-h-[800px]' : 'min-h-[1150px]'
        }`}
      >
        {/* Whisper-Minimal Gallery Room Placard in Open Upper-Left White Space (Preset 0 Gallery/Drift) */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute top-3 left-[3%] z-0 transition-opacity duration-500 ${
            mode !== 'contact' && presetIdx === 0 ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-black/28">
            Room 02 · Visual Archive
          </p>
          <p
            className="mt-0.5 leading-none text-black/[0.11]"
            style={{ fontFamily: "'Pinyon Script', cursive", fontSize: '42px' }}
          >
            Social Studies
          </p>
          <p className="mt-1 font-mono text-[10px] tracking-[0.1em] text-[#ca8a04]/60">
            {hoveredItem
              ? `FIG. ${String(hoveredIdx + 1).padStart(2, '0')} — ${hoveredItem.subtitle.toUpperCase()}`
              : 'CURATED PRINTS · 2024—2026'}
          </p>
        </div>

        {/* Contact Sheet Subtle Studio Film-Strip Header */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute top-2 right-[2.5%] left-[2.5%] z-0 flex items-center justify-between border-b border-black/[0.06] pb-2 font-mono text-[10px] uppercase tracking-[0.2em] text-black/32 transition-opacity duration-400 ${
            mode === 'contact' ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <span>ONEYEDOWL PROOF SHEET · ISO 400</span>
          <span className="text-[#ca8a04]/75">FRAMES 01A — 10A</span>
        </div>

        {/* Ghost Nail Outlines & Delicate Amber Curator Tethers for Dragged Prints */}
        {draggedTethers.length > 0 && (
          <>
            {draggedTethers.map((t) => (
              <div
                key={`ghost-${t.id}`}
                aria-hidden="true"
                style={{
                  left: `${t.slot.xPct}%`,
                  top: `${t.slot.yPx}px`,
                  width: `${t.slot.widthPct}%`,
                  height: `${t.origH.toFixed(1)}px`,
                }}
                className="pointer-events-none absolute z-[1] flex items-center justify-center border border-dashed border-[#eab308]/35 bg-[#fefce8]/25"
              >
                <span className="font-mono text-[10px] tracking-[0.18em] text-[#ca8a04]/55">
                  HANG {t.indexLabel}
                </span>
              </div>
            ))}
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-[2] h-full w-full overflow-visible"
            >
              {draggedTethers.map((t) => (
                <g key={`tether-${t.id}`}>
                  <path
                    d={t.pathD}
                    fill="none"
                    stroke="#eab308"
                    strokeOpacity="0.45"
                    strokeWidth="1.2"
                    strokeDasharray="3 4"
                  />
                  <circle cx={t.ax} cy={t.ay} r="3" fill="#eab308" fillOpacity="0.7" />
                  <circle cx={t.bx} cy={t.by} r="2.5" fill="#ca8a04" fillOpacity="0.75" />
                </g>
              ))}
            </svg>
          </>
        )}

        {/* Interactive Prints */}
        {items.map((item, idx) => {
          const slot = slots[idx % slots.length];
          const off = offsets[item.id] ?? { dx: 0, dy: 0, z: 10 + idx };
          const isDragging = draggingId === item.id;
          const isHovered = hoveredId === item.id;
          const isDimmed = Boolean(hoveredId && hoveredId !== item.id && !draggingId);

          const px = mode === 'contact' ? 0 : parallax.x * -10 * slot.depth;
          const py = mode === 'contact' ? 0 : parallax.y * -8 * slot.depth;
          const { rx: repelX, ry: repelY } = getMagneticRepulsion(idx);
          const restRotate = mode === 'contact' ? 0 : slot.tiltDeg;
          const activeRotate = isDragging ? dragTilt : isHovered ? 0 : restRotate;

          const plateCode = String(idx + 1).padStart(2, '0');

          return (
            <div
              key={item.id}
              onPointerDown={(e) => handlePrintPointerDown(e, item.id)}
              onMouseEnter={() => {
                if (!draggingId) setHoveredId(item.id);
              }}
              onMouseMove={(e) => handlePrintMouseMove(e, item)}
              onMouseLeave={() => {
                if (!draggingId) {
                  setHoveredId((curr) => (curr === item.id ? null : curr));
                  setHoverCardTilt({ rx: 0, ry: 0, gx: 50, gy: 50 });
                  setLoupeActive(false);
                }
              }}
              onClick={() => {
                if (lastDragMovedRef.current) {
                  lastDragMovedRef.current = false;
                  return;
                }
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
              aria-label={`${item.title} — ${mode === 'contact' ? 'click to inspect' : 'drag to move or click to inspect'}`}
              style={{
                left: `${slot.xPct}%`,
                top: `${slot.yPx}px`,
                width: `${slot.widthPct}%`,
                zIndex: isDragging ? 90 : isHovered ? 60 : off.z,
                transform: `translate3d(${(off.dx + px + repelX).toFixed(1)}px, ${(off.dy + py + repelY).toFixed(1)}px, 0) scale(${isDragging ? 1.07 : isHovered ? 1.055 : 1}) rotate(${activeRotate.toFixed(2)}deg)`,
                transition: isDragging
                  ? 'box-shadow 180ms ease'
                  : 'left 650ms cubic-bezier(0.22,1,0.36,1), top 650ms cubic-bezier(0.22,1,0.36,1), width 650ms cubic-bezier(0.22,1,0.36,1), transform 420ms cubic-bezier(0.22,1,0.36,1), opacity 280ms ease',
                opacity: isDimmed ? 0.56 : 1,
                perspective: '900px',
              }}
              className={`group absolute flex flex-col focus:outline-none ${
                loupeEnabled
                  ? 'cursor-none'
                  : mode === 'contact'
                    ? 'cursor-pointer'
                    : isDragging
                      ? 'cursor-grabbing'
                      : 'cursor-grab'
              }`}
            >
              {/* Inner Drift Wrapper (mutated directly by RAF in Drift mode) */}
              <div
                ref={(el) => {
                  driftWrapperRefs.current[item.id] = el;
                }}
                className="relative flex w-full flex-col will-change-transform"
              >
                {/* Contact Sheet Film Frame Header */}
                {mode === 'contact' && (
                  <div className="mb-1.5 flex items-center justify-between font-mono text-[10px] tracking-[0.14em] text-black/38">
                    <span className={isHovered ? 'font-semibold text-[#ca8a04]' : ''}>
                      {plateCode}A
                    </span>
                    <span className="text-[9px] text-black/25">4:5</span>
                  </div>
                )}

                {/* Crisp Borderless Gallery Print with 3D Paper Tilt + Corner Crop Marks */}
                <div
                  style={{
                    transform:
                      isHovered && !isDragging
                        ? `rotateX(${hoverCardTilt.rx.toFixed(2)}deg) rotateY(${hoverCardTilt.ry.toFixed(2)}deg)`
                        : 'rotateX(0deg) rotateY(0deg)',
                    transition: isHovered ? 'transform 140ms ease-out' : 'transform 360ms ease-out',
                    transformStyle: 'preserve-3d',
                  }}
                  className="relative w-full"
                >
                  {/* Animated Architectural Amber Crop Marks on Hover */}
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute -top-2 -left-2 h-2.5 w-2.5 border-t-[1.5px] border-l-[1.5px] border-[#eab308] transition-all duration-300 ${
                      isHovered && !isDragging
                        ? 'translate-x-0 translate-y-0 opacity-100'
                        : 'translate-x-1.5 translate-y-1.5 opacity-0'
                    }`}
                  />
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute -top-2 -right-2 h-2.5 w-2.5 border-t-[1.5px] border-r-[1.5px] border-[#eab308] transition-all duration-300 ${
                      isHovered && !isDragging
                        ? 'translate-x-0 translate-y-0 opacity-100'
                        : '-translate-x-1.5 translate-y-1.5 opacity-0'
                    }`}
                  />
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute -bottom-2 -left-2 h-2.5 w-2.5 border-b-[1.5px] border-l-[1.5px] border-[#eab308] transition-all duration-300 ${
                      isHovered && !isDragging
                        ? 'translate-x-0 translate-y-0 opacity-100'
                        : 'translate-x-1.5 -translate-y-1.5 opacity-0'
                    }`}
                  />
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute -right-2 -bottom-2 h-2.5 w-2.5 border-r-[1.5px] border-b-[1.5px] border-[#eab308] transition-all duration-300 ${
                      isHovered && !isDragging
                        ? 'translate-x-0 translate-y-0 opacity-100'
                        : '-translate-x-1.5 -translate-y-1.5 opacity-0'
                    }`}
                  />

                  <div
                    className={`relative w-full overflow-hidden bg-[#f6f6f5] transition-shadow duration-300 ${
                      item.aspect === 'square' ? 'aspect-square' : 'aspect-[4/5]'
                    } ${
                      isDragging
                        ? 'shadow-[0_30px_64px_rgba(15,23,42,0.24)]'
                        : isHovered
                          ? 'shadow-[0_20px_44px_rgba(15,23,42,0.16)]'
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

                    {/* Warm Gallery Overhead Specular Sheen on Hover */}
                    <div
                      aria-hidden="true"
                      style={{
                        background: `radial-gradient(circle at ${hoverCardTilt.gx.toFixed(0)}% ${hoverCardTilt.gy.toFixed(0)}%, rgba(255,253,240,0.24) 0%, rgba(255,255,255,0) 62%)`,
                      }}
                      className={`pointer-events-none absolute inset-0 transition-opacity duration-300 ${
                        isHovered && !isDragging && !loupeEnabled ? 'opacity-100' : 'opacity-0'
                      }`}
                    />
                  </div>
                </div>

                {/* Signature Art-Book Editorial Warm-Amber Caption Directly Below Print */}
                <div className="mt-2 flex items-baseline justify-between gap-2">
                  <p
                    className={`text-left text-[12px] leading-snug font-normal tracking-[-0.01em] transition-colors duration-200 ${
                      isHovered || isDragging ? 'text-[#b45309]' : 'text-[#eab308]'
                    }`}
                  >
                    {item.title}
                  </p>
                  <span
                    className={`shrink-0 font-mono text-[9.5px] tracking-[0.12em] text-[#ca8a04]/75 transition-opacity duration-200 ${
                      isHovered || isDragging ? 'opacity-100' : 'opacity-0'
                    }`}
                  >
                    {plateCode}
                  </span>
                </div>
              </div>
            </div>
          );
        })}

        {/* Optical 2.25× Printmaker's Magnifier Loupe */}
        <div
          ref={loupeRef}
          aria-hidden="true"
          className={`pointer-events-none absolute top-0 left-0 z-[100] h-[148px] w-[148px] rounded-full border-2 border-[#eab308]/85 bg-white bg-no-repeat shadow-[0_20px_48px_rgba(15,23,42,0.28),inset_0_0_18px_rgba(255,255,255,0.45)] transition-opacity duration-150 ${
            loupeEnabled && loupeActive ? 'opacity-100' : 'opacity-0'
          }`}
        >
          {/* Subtle Brass Optical Reticle */}
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="h-3 w-px bg-[#eab308]/65" />
            <span className="absolute h-px w-3 bg-[#eab308]/65" />
          </div>
          <span className="absolute bottom-2 left-1/2 -translate-x-1/2 rounded-full bg-black/65 px-2 py-0.5 font-mono text-[9px] tracking-[0.14em] text-[#fde047]">
            2.2×
          </span>
        </div>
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
