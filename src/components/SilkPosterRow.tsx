import { useEffect, useRef, useState } from 'react';
import type { GraphicItem } from '../data/portfolio';

export interface SilkPosterRowProps {
  eyebrow: string;
  scriptTitle: string;
  items: GraphicItem[];
  seedOffset?: number;
  onSelectItem: (item: GraphicItem) => void;
  onHoverItem?: (item: GraphicItem | null) => void;
}

interface PosterPose {
  ny: number;
  rotZ: number; // radians
  rotY: number; // radians
  rotX: number; // radians
  baseZ: number;
  phase: number;
  size: number;
}

// Sculptural rhythmic wave poses for all 8 silk posters in 1 cohesive horizontal line
const RIBBON_POSES: PosterPose[] = [
  { ny: 0.02, rotZ: -0.14, rotY: 0.24, rotX: 0.08, baseZ: 0.26, phase: 0.3, size: 1.04 }, // 1. Ophelia (leading hero!)
  { ny: 0.11, rotZ: 0.09, rotY: -0.19, rotX: -0.06, baseZ: 0.12, phase: 1.4, size: 0.96 }, // 2. The Breakfast Club
  { ny: -0.09, rotZ: -0.16, rotY: 0.18, rotX: 0.07, baseZ: 0.24, phase: 2.5, size: 1.02 }, // 3. Paint & Pour
  { ny: 0.08, rotZ: 0.15, rotY: -0.21, rotX: -0.05, baseZ: 0.16, phase: 3.6, size: 0.98 }, // 4. The Plant Shala
  { ny: -0.06, rotZ: -0.12, rotY: 0.2, rotX: 0.06, baseZ: 0.14, phase: 4.7, size: 0.97 }, // 5. Kid Venture
  { ny: 0.1, rotZ: 0.14, rotY: -0.22, rotX: -0.07, baseZ: 0.22, phase: 5.8, size: 1.01 }, // 6. Bomber Head
  { ny: -0.08, rotZ: -0.15, rotY: 0.19, rotX: 0.07, baseZ: 0.18, phase: 6.9, size: 0.99 }, // 7. The Malibu Suites
  { ny: 0.05, rotZ: 0.17, rotY: -0.22, rotX: -0.06, baseZ: 0.25, phase: 8.0, size: 1.0 }, // 8. Hindu Humsafar
];

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

interface ScreenPt {
  x: number;
  y: number;
  z: number;
  u: number;
  v: number;
}

interface HitRect {
  idx: number;
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

function clothPoint(u: number, v: number, time: number, phase: number, waveAmp: number): Vec3 {
  const pu = u - 0.5;
  const pv = v - 0.5;
  const w1 = Math.sin(pu * 5.1 + pv * 2.8 + time * 1.15 + phase) * 0.072;
  const w2 = Math.cos(pu * 3.0 - pv * 5.4 + time * 0.92 + phase * 1.37) * 0.044;
  const cornerCurl = (pu * pu * 0.11 - pv * pv * 0.07) * Math.sin(time * 0.65 + phase + 0.8);
  const edgeWaveX = Math.sin(pv * 5.4 + time * 1.05 + phase) * 0.032 * waveAmp;
  const edgeWaveY = Math.cos(pu * 5.2 - time * 0.95 + phase) * 0.028 * waveAmp;
  return {
    x: pu + edgeWaveX,
    y: pv + edgeWaveY,
    z: (w1 + w2 + cornerCurl) * waveAmp,
  };
}

function rotateXYZ(p: Vec3, rx: number, ry: number, rz: number): Vec3 {
  const cx = Math.cos(rx),
    sx = Math.sin(rx);
  const cy = Math.cos(ry),
    sy = Math.sin(ry);
  const cz = Math.cos(rz),
    sz = Math.sin(rz);

  const y1 = p.y * cx - p.z * sx;
  const z1 = p.y * sx + p.z * cx;
  const x2 = p.x * cy + z1 * sy;
  const z2 = -p.x * sy + z1 * cy;
  const x3 = x2 * cz - y1 * sz;
  const y3 = x2 * sz + y1 * cz;

  return { x: x3, y: y3, z: z2 };
}

function drawTexturedTriangle(
  ctx: CanvasRenderingContext2D,
  tex: HTMLCanvasElement,
  texSize: number,
  p0: ScreenPt,
  p1: ScreenPt,
  p2: ScreenPt,
) {
  const cx = (p0.x + p1.x + p2.x) / 3;
  const cy = (p0.y + p1.y + p2.y) / 3;

  const expand = (px: number, py: number) => {
    const dx = px - cx;
    const dy = py - cy;
    const len = Math.hypot(dx, dy) || 1;
    return [px + (dx / len) * 0.85, py + (dy / len) * 0.85] as const;
  };

  const [e0x, e0y] = expand(p0.x, p0.y);
  const [e1x, e1y] = expand(p1.x, p1.y);
  const [e2x, e2y] = expand(p2.x, p2.y);

  const u0 = p0.u * texSize;
  const v0 = p0.v * texSize;
  const u1 = p1.u * texSize;
  const v1 = p1.v * texSize;
  const u2 = p2.u * texSize;
  const v2 = p2.v * texSize;

  const det = u0 * (v1 - v2) - v0 * (u1 - u2) + (u1 * v2 - u2 * v1);
  if (Math.abs(det) < 1e-4) return;

  const a = (p0.x * (v1 - v2) - v0 * (p1.x - p2.x) + (p1.x * v2 - p2.x * v1)) / det;
  const b = (p0.y * (v1 - v2) - v0 * (p1.y - p2.y) + (p1.y * v2 - p2.y * v1)) / det;
  const c = (u0 * (p1.x - p2.x) - p0.x * (u1 - u2) + (u1 * p2.x - u2 * p1.x)) / det;
  const d = (u0 * (p1.y - p2.y) - p0.y * (u1 - u2) + (u1 * p2.y - u2 * p1.y)) / det;
  const e =
    (u0 * (v1 * p2.x - v2 * p1.x) - v0 * (u1 * p2.x - u2 * p1.x) + p0.x * (u1 * v2 - u2 * v1)) /
    det;
  const f =
    (u0 * (v1 * p2.y - v2 * p1.y) - v0 * (u1 * p2.y - u2 * p1.y) + p0.y * (u1 * v2 - u2 * v1)) /
    det;

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(e0x, e0y);
  ctx.lineTo(e1x, e1y);
  ctx.lineTo(e2x, e2y);
  ctx.closePath();
  ctx.clip();

  ctx.transform(a, b, c, d, e, f);
  ctx.drawImage(tex, 0, 0);
  ctx.restore();
}

function traceSilhouette(ctx: CanvasRenderingContext2D, grid: ScreenPt[][], seg: number, ox = 0, oy = 0) {
  ctx.beginPath();
  for (let k = 0; k <= seg; k++) {
    const pt = grid[0][k];
    if (k === 0) ctx.moveTo(pt.x + ox, pt.y + oy);
    else ctx.lineTo(pt.x + ox, pt.y + oy);
  }
  for (let j = 1; j <= seg; j++) {
    const pt = grid[j][seg];
    ctx.lineTo(pt.x + ox, pt.y + oy);
  }
  for (let k = seg - 1; k >= 0; k--) {
    const pt = grid[seg][k];
    ctx.lineTo(pt.x + ox, pt.y + oy);
  }
  for (let j = seg - 1; j >= 0; j--) {
    const pt = grid[j][0];
    ctx.lineTo(pt.x + ox, pt.y + oy);
  }
  ctx.closePath();
}

export function SilkPosterRow({
  eyebrow,
  scriptTitle,
  items,
  seedOffset = 0,
  onSelectItem,
  onHoverItem,
}: SilkPosterRowProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const hoveredIdxRef = useRef<number>(-1);
  const hitRectsRef = useRef<HitRect[]>([]);
  const inViewRef = useRef<boolean>(true);
  const [hoveredIdx, setHoveredIdx] = useState<number>(-1);

  useEffect(() => {
    onHoverItem?.(hoveredIdx >= 0 ? items[hoveredIdx] ?? null : null);
  }, [hoveredIdx, items, onHoverItem]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(
      (entries) => {
        inViewRef.current = Boolean(entries[0]?.isIntersecting);
      },
      { rootMargin: '160px' },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  // Single-Line 60fps Canvas 2D 3D Billowing Silk-Cloth Gallery (all 8 logos together in 1 flowing ribbon!)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const TEX_SIZE = 380;
    const SEG = 10; // Smooth cloth curves across all 8 posters in 1 line at locked 60fps

    const texCanvases: (HTMLCanvasElement | null)[] = items.map(() => null);
    let disposed = false;

    items.forEach((item, idx) => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => {
        if (disposed) return;
        const off = document.createElement('canvas');
        off.width = TEX_SIZE;
        off.height = TEX_SIZE;
        const octx = off.getContext('2d');
        if (!octx) return;
        const iw = img.naturalWidth || TEX_SIZE;
        const ih = img.naturalHeight || TEX_SIZE;
        const s = Math.min(iw, ih);
        const sx = (iw - s) / 2;
        const sy = (ih - s) / 2;
        octx.drawImage(img, sx, sy, s, s, 0, 0, TEX_SIZE, TEX_SIZE);
        texCanvases[idx] = off;
      };
      img.src = item.image;
    });

    const hoverMix = items.map(() => 0);
    const pushX = items.map(() => 0);
    let cssW = 1140;
    let cssH = 340;

    const syncSize = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width < 10 || rect.height < 10) return;
      cssW = rect.width;
      cssH = rect.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.round(cssW * dpr);
      const targetH = Math.round(cssH * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    syncSize();
    const ro = new ResizeObserver(syncSize);
    ro.observe(canvas);

    let rafId = 0;
    const startTime = performance.now();

    const render = (now: number) => {
      if (!disposed && inViewRef.current && cssW > 20 && cssH > 20) {
        const elapsed = (now - startTime) * 0.001;
        ctx.clearRect(0, 0, cssW, cssH);

        const hIdx = hoveredIdxRef.current;
        const count = Math.max(items.length, 1);

        // Smooth hover magnification + gentle neighbor-parting dock repulsion!
        for (let i = 0; i < count; i++) {
          const targetHover = hIdx === i ? 1 : 0;
          hoverMix[i] += (targetHover - hoverMix[i]) * 0.13;

          let targetPush = 0;
          if (hIdx >= 0 && i !== hIdx) {
            const dist = i - hIdx;
            const sign = Math.sign(dist);
            targetPush = sign * (Math.abs(dist) === 1 ? 38 : Math.abs(dist) === 2 ? 18 : 8);
          }
          pushX[i] += (targetPush - pushX[i]) * 0.12;
        }

        // Draw back-to-front so overlapping posters & hovered spotlight poster stack cleanly
        const order = items.map((_, i) => i).sort((a, b) => {
          const za = (RIBBON_POSES[a % RIBBON_POSES.length].baseZ) + hoverMix[a] * 1.2;
          const zb = (RIBBON_POSES[b % RIBBON_POSES.length].baseZ) + hoverMix[b] * 1.2;
          return za - zb;
        });

        const nextHitRects: HitRect[] = [];
        // Fit all 8 posters cleanly across 1 wide flowing line with slight sculptural overlap
        const edgePad = Math.max(76, cssW * 0.085);
        const usableW = Math.max(200, cssW - edgePad * 2);
        const stepX = count > 1 ? usableW / (count - 1) : 0;
        const basePosterSize = Math.min(cssH * 0.56, Math.max(122, stepX * 1.28));
        const camZ = 2.8;

        for (const i of order) {
          const tex = texCanvases[i];
          if (!tex) continue;

          const pose = RIBBON_POSES[i % RIBBON_POSES.length];
          const hm = hoverMix[i];
          const phase = pose.phase + seedOffset * 1.1;
          const waveAmp = 1.12 - hm * 0.65;

          const cx = edgePad + i * stepX + pushX[i];
          const cy =
            cssH * 0.5 +
            pose.ny * cssH * 0.34 +
            Math.sin(elapsed * 0.95 + phase) * 5.5 -
            hm * 18;

          const rx = pose.rotX * (1 - hm * 0.7);
          const ry = pose.rotY * (1 - hm * 0.78) + Math.sin(elapsed * 0.65 + phase) * 0.045;
          const rz = pose.rotZ * (1 - hm * 0.72);
          const posterScale = basePosterSize * pose.size * (1 + hm * 0.34);

          const grid: ScreenPt[][] = [];
          let minX = Infinity;
          let maxX = -Infinity;
          let minY = Infinity;
          let maxY = -Infinity;

          for (let j = 0; j <= SEG; j++) {
            const row: ScreenPt[] = [];
            const v = j / SEG;
            for (let k = 0; k <= SEG; k++) {
              const u = k / SEG;
              const p = clothPoint(u, v, elapsed, phase, waveAmp);
              const wp = rotateXYZ(p, rx, ry, rz);

              const depth = camZ / (camZ - wp.z * 0.9);
              const sx = cx + wp.x * posterScale * depth;
              const sy = cy + wp.y * posterScale * depth;

              if (sx < minX) minX = sx;
              if (sx > maxX) maxX = sx;
              if (sy < minY) minY = sy;
              if (sy > maxY) maxY = sy;

              row.push({ x: sx, y: sy, z: wp.z, u, v });
            }
            grid.push(row);
          }

          nextHitRects.push({ idx: i, minX, maxX, minY, maxY });

          // Pass 1: Soft floating gallery drop shadow
          ctx.save();
          traceSilhouette(ctx, grid, SEG, 5, 14 + hm * 10);
          ctx.shadowColor = `rgba(18, 30, 58, ${(0.16 + hm * 0.12).toFixed(3)})`;
          ctx.shadowBlur = 22 + hm * 16;
          ctx.shadowOffsetX = 0;
          ctx.shadowOffsetY = 5;
          ctx.fillStyle = 'rgba(18, 30, 58, 0.06)';
          ctx.fill();
          ctx.restore();

          // Pass 2: Seamless textured silk triangles
          for (let j = 0; j < SEG; j++) {
            for (let k = 0; k < SEG; k++) {
              const p00 = grid[j][k];
              const p10 = grid[j][k + 1];
              const p01 = grid[j + 1][k];
              const p11 = grid[j + 1][k + 1];
              drawTexturedTriangle(ctx, tex, TEX_SIZE, p00, p10, p01);
              drawTexturedTriangle(ctx, tex, TEX_SIZE, p10, p11, p01);
            }
          }

          // Pass 3: Silky pixel-continuous satin fold gradient clipped to billowing silhouette
          ctx.save();
          traceSilhouette(ctx, grid, SEG, 0, 0);
          ctx.clip();

          const shift = Math.sin(elapsed * 1.05 + phase) * 0.14;
          const intensity = 1 - hm * 0.5;
          const grad = ctx.createLinearGradient(
            minX + (maxX - minX) * (0.05 + shift),
            minY,
            maxX - (maxX - minX) * (0.08 - shift),
            maxY,
          );
          grad.addColorStop(0.0, `rgba(255, 253, 248, ${(0.16 * intensity).toFixed(3)})`);
          grad.addColorStop(0.24, `rgba(14, 18, 30, ${(0.12 * intensity).toFixed(3)})`);
          grad.addColorStop(0.46, `rgba(255, 253, 248, ${(0.24 * intensity).toFixed(3)})`);
          grad.addColorStop(0.7, `rgba(14, 18, 30, ${(0.15 * intensity).toFixed(3)})`);
          grad.addColorStop(0.88, `rgba(255, 253, 248, ${(0.14 * intensity).toFixed(3)})`);
          grad.addColorStop(1.0, `rgba(14, 18, 30, ${(0.11 * intensity).toFixed(3)})`);

          ctx.fillStyle = grad;
          ctx.fillRect(minX - 4, minY - 4, maxX - minX + 8, maxY - minY + 8);
          ctx.restore();
        }

        hitRectsRef.current = nextHitRects;
      }

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [items, seedOffset]);

  const hitTest = (clientX: number, clientY: number, el: HTMLDivElement): number => {
    const rect = el.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    const rects = hitRectsRef.current;
    for (let i = rects.length - 1; i >= 0; i--) {
      const hr = rects[i];
      if (x >= hr.minX && x <= hr.maxX && y >= hr.minY && y <= hr.maxY) {
        return hr.idx;
      }
    }
    return -1;
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const idx = hitTest(e.clientX, e.clientY, e.currentTarget);
    if (hoveredIdxRef.current !== idx) {
      hoveredIdxRef.current = idx;
      setHoveredIdx(idx);
    }
  };

  const handleMouseLeave = () => {
    if (hoveredIdxRef.current !== -1) {
      hoveredIdxRef.current = -1;
      setHoveredIdx(-1);
    }
  };

  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const idx = hitTest(e.clientX, e.clientY, e.currentTarget);
    if (idx >= 0 && items[idx]) {
      onSelectItem(items[idx]);
    }
  };

  const activeItem = hoveredIdx >= 0 ? items[hoveredIdx] : null;

  return (
    <div ref={containerRef} className="relative py-6 sm:py-10">
      {/* Minimal Centered Editorial Calligraphic Script Header */}
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-[14px] font-medium tracking-[0.04em] text-[#354c7c] sm:text-[15px]">
          {eyebrow}
        </p>
        <h3
          className="mt-1 font-normal tracking-[0.01em] text-[#1f3b78]"
          style={{
            fontFamily: "'Pinyon Script', Georgia, 'Times New Roman', serif",
            fontSize: 'clamp(42px, 5.4vw, 66px)',
            lineHeight: 1.08,
          }}
        >
          {scriptTitle}
        </h3>
      </div>

      {/* Desktop & Tablet: ALL 8 Billowing Silk Posters in 1 Flowing Horizontal Line */}
      <div
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onClick={handleClick}
        role="group"
        aria-label={`${eyebrow} — ${scriptTitle}`}
        className="relative mx-auto mt-1 hidden h-[300px] w-full max-w-[1260px] cursor-pointer select-none sm:block md:h-[340px] lg:h-[370px]"
      >
        <canvas ref={canvasRef} className="block h-full w-full" />
      </div>

      {/* Small Mobile Phones: 1 Horizontal Scrollable Line of Tilted Posters */}
      <div className="mt-6 flex snap-x snap-mandatory gap-4 overflow-x-auto px-2 pb-4 sm:hidden">
        {items.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelectItem(item)}
            className="relative w-44 shrink-0 snap-center overflow-hidden rounded-xl bg-white shadow-[0_14px_34px_rgba(31,59,120,0.14)] transition-transform duration-300"
            style={{
              transform: `rotate(${idx % 2 === 0 ? -3.5 : 3.5}deg)`,
            }}
          >
            <img
              src={item.image}
              alt={item.title}
              className="aspect-square w-full object-cover"
            />
          </button>
        ))}
      </div>

      {/* Whisper-Minimal Interactive Caption / Quick-Jump Brand List Below */}
      <div className="mt-2 flex min-h-[30px] flex-wrap items-center justify-center gap-x-2 gap-y-1 text-center">
        {activeItem ? (
          <p className="inline-flex items-center gap-2 text-[13.5px] tracking-tight text-[#1f3b78] transition-opacity duration-200">
            <span className="font-medium">{activeItem.title}</span>
            <span className="text-[#1f3b78]/35">·</span>
            <span className="text-[#1f3b78]/65">{activeItem.subtitle}</span>
            {activeItem.id === 'logo-ophelia' && (
              <span className="ml-1 rounded-full bg-[#2f1626] px-2.5 py-0.5 text-[11px] font-medium text-[#f6dfb7]">
                ✦ Brand Bento
              </span>
            )}
          </p>
        ) : (
          <p className="text-[12.5px] tracking-[0.02em] text-[#1f3b78]/45">
            {items.map((i) => i.title).join('  ·  ')}
          </p>
        )}
      </div>
    </div>
  );
}
