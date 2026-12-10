import {
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react';

type HandleId = 'nw' | 'n' | 'ne' | 'e' | 'se' | 's' | 'sw' | 'w';

interface HandleDef {
  id: HandleId;
  posClass: string;
  cursor: string;
  dxSign: -1 | 0 | 1;
  dySign: -1 | 0 | 1;
}

const HANDLES: HandleDef[] = [
  { id: 'nw', posClass: 'rs-handle-nw', cursor: 'nwse-resize', dxSign: -1, dySign: -1 },
  { id: 'n', posClass: 'rs-handle-n', cursor: 'ns-resize', dxSign: 0, dySign: -1 },
  { id: 'ne', posClass: 'rs-handle-ne', cursor: 'nesw-resize', dxSign: 1, dySign: -1 },
  { id: 'e', posClass: 'rs-handle-e', cursor: 'ew-resize', dxSign: 1, dySign: 0 },
  { id: 'se', posClass: 'rs-handle-se', cursor: 'nwse-resize', dxSign: 1, dySign: 1 },
  { id: 's', posClass: 'rs-handle-s', cursor: 'ns-resize', dxSign: 0, dySign: 1 },
  { id: 'sw', posClass: 'rs-handle-sw', cursor: 'nesw-resize', dxSign: -1, dySign: 1 },
  { id: 'w', posClass: 'rs-handle-w', cursor: 'ew-resize', dxSign: -1, dySign: 0 },
];

interface ArtSelectBoxProps {
  children: ReactNode;
}

// Smooth After Effects Easy-Ease curves
const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

const easeOutBack = (t: number) => {
  const c1 = 1.35;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

export function ArtSelectBox({ children }: ArtSelectBoxProps) {
  const anchorRef = useRef<HTMLSpanElement | null>(null);
  const frameRef = useRef<HTMLSpanElement | null>(null);
  const wordRef = useRef<HTMLSpanElement | null>(null);
  const cursorRef = useRef<HTMLSpanElement | null>(null);
  const rippleRef = useRef<HTMLSpanElement | null>(null);
  const neHandleRef = useRef<HTMLSpanElement | null>(null);
  const dimsTextRef = useRef<HTMLSpanElement | null>(null);
  const dimsPillRef = useRef<HTMLSpanElement | null>(null);

  const [isDragging, setIsDragging] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [activeHandle, setActiveHandle] = useState<HandleId | null>(null);
  const baseDimsRef = useRef<{ w: number; h: number }>({ w: 119, h: 98 });
  const inViewRef = useRef<boolean>(true);
  const manualDeltaRef = useRef<{ dx: number; dy: number }>({ dx: 0, dy: 0 });

  const dragRef = useRef<{
    startX: number;
    startY: number;
    dxSign: -1 | 0 | 1;
    dySign: -1 | 0 | 1;
    w: number;
    h: number;
  } | null>(null);

  // Helper to apply real un-distorted vector geometry to frame, proportional word scale, and live W×H readout
  const applyGeometry = (extraW: number, extraH: number, showDims: boolean) => {
    const { w: baseW, h: baseH } = baseDimsRef.current;
    const frame = frameRef.current;
    const word = wordRef.current;
    const dimsText = dimsTextRef.current;
    const dimsPill = dimsPillRef.current;

    if (frame) {
      // Expand frame cleanly right & upward (bottom-left pinned rock-solid above "Designer.")
      frame.style.right = `${(-extraW).toFixed(2)}px`;
      frame.style.top = `${(-extraH).toFixed(2)}px`;
    }
    if (word) {
      const sx = Math.max(0.76, (baseW + extraW) / Math.max(baseW, 1));
      const sy = Math.max(0.8, (baseH + extraH) / Math.max(baseH, 1));
      word.style.transform = `scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`;
    }
    if (dimsText) {
      const liveW = Math.round(baseW + extraW);
      const liveH = Math.round(baseH + extraH);
      dimsText.textContent = `${liveW} × ${liveH}`;
    }
    if (dimsPill) {
      dimsPill.style.opacity = showDims ? '1' : '0';
      dimsPill.style.transform = showDims ? 'translate3d(0, 0, 0)' : 'translate3d(0, 4px, 0)';
    }
  };

  // Measure base dimensions of the resting "Art" slot
  useEffect(() => {
    const el = anchorRef.current;
    if (!el) return;
    const measure = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        baseDimsRef.current = { w: rect.width, h: rect.height };
        if (dimsTextRef.current) {
          dimsTextRef.current.textContent = `${Math.round(rect.width)} × ${Math.round(rect.height)}`;
        }
      }
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Pause 60fps demo loop automatically when #about scrolls offscreen (0% idle CPU)
  useEffect(() => {
    const el = anchorRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      (entries) => {
        inViewRef.current = Boolean(entries[0]?.isIntersecting);
      },
      { rootMargin: '100px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Silky 60fps Figma/After Effects Top-Right Resize Choreography (zero React re-renders per frame!)
  useEffect(() => {
    const neHandle = neHandleRef.current;
    const cursor = cursorRef.current;
    const ripple = rippleRef.current;

    if (isHovered || isDragging) {
      // Hand control cleanly to user
      if (neHandle) {
        neHandle.style.backgroundColor = '';
        neHandle.style.boxShadow = '';
      }
      if (ripple) {
        ripple.style.opacity = '0';
        ripple.style.transform = 'translate(50%, -50%) scale(0.4)';
      }
      if (!isDragging) {
        applyGeometry(0, 0, true);
      }
      return;
    }

    let rafId = 0;
    const CYCLE_MS = 4600;
    const startTime = performance.now();

    // Remove CSS transition during RAF-driven demo so frame & word stay 100% locked to the cursor
    if (frameRef.current) frameRef.current.style.transition = 'none';
    if (wordRef.current) wordRef.current.style.transition = 'none';

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      if (!inViewRef.current) return;

      const { w: baseW, h: baseH } = baseDimsRef.current;
      const t = ((now - startTime) % CYCLE_MS) / CYCLE_MS; // 0..1

      // Proportional target resize deltas (like Shift-dragging top-right corner in Figma)
      const maxScale = 1.2; // +20% crisp diagonal expansion
      const minScale = 0.91; // -9% crisp compact squeeze

      let scaleVal = 1;
      let cursorOffX = 30;
      let cursorOffY = -16;
      let cursorScale = 1;
      let cursorTilt = 0;
      let grabbed = false;
      let showDims = false;
      let rippleProg = -1;

      if (t < 0.14) {
        // 0.00 -> 0.14: Cursor arcs smoothly from upper-right onto the top-right corner handle
        const p = easeOutCubic(clamp01(t / 0.14));
        cursorOffX = 30 * (1 - p);
        cursorOffY = -16 * (1 - p) - Math.sin(p * Math.PI) * 6;
      } else if (t < 0.19) {
        // 0.14 -> 0.19: Tactile click-grab press on the top-right handle + ripple burst
        const p = clamp01((t - 0.14) / 0.05);
        cursorOffX = 0;
        cursorOffY = 0;
        cursorScale = 1 - Math.sin(p * Math.PI) * 0.16;
        grabbed = p > 0.3;
        showDims = grabbed;
        rippleProg = p;
      } else if (t < 0.44) {
        // 0.19 -> 0.44: Smooth After Effects Easy-Ease pull diagonally up-right!
        const p = easeInOutCubic(clamp01((t - 0.19) / 0.25));
        scaleVal = 1 + (maxScale - 1) * p;
        cursorOffX = 0;
        cursorOffY = 0;
        cursorScale = 0.94;
        cursorTilt = -6 * Math.sin(p * Math.PI);
        grabbed = true;
        showDims = true;
        if (t < 0.27) {
          rippleProg = clamp01((t - 0.14) / 0.13);
        }
      } else if (t < 0.52) {
        // 0.44 -> 0.52: Brief confident hold at expanded size
        scaleVal = maxScale;
        cursorOffX = 0;
        cursorOffY = 0;
        cursorScale = 0.94;
        grabbed = true;
        showDims = true;
      } else if (t < 0.70) {
        // 0.52 -> 0.70: Smooth inward pull slightly smaller than rest
        const p = easeInOutCubic(clamp01((t - 0.52) / 0.18));
        scaleVal = maxScale + (minScale - maxScale) * p;
        cursorOffX = 0;
        cursorOffY = 0;
        cursorScale = 0.94;
        cursorTilt = 5 * Math.sin(p * Math.PI);
        grabbed = true;
        showDims = true;
      } else if (t < 0.84) {
        // 0.70 -> 0.84: Elastic settle cleanly back to 100%
        const p = easeOutBack(clamp01((t - 0.70) / 0.14));
        scaleVal = minScale + (1 - minScale) * p;
        cursorOffX = 0;
        cursorOffY = 0;
        cursorScale = 0.96;
        grabbed = t < 0.82;
        showDims = t < 0.82;
      } else if (t < 0.94) {
        // 0.84 -> 0.94: Release handle & glide smoothly back to upper-right rest
        const p = easeInOutCubic(clamp01((t - 0.84) / 0.1));
        scaleVal = 1;
        cursorOffX = 30 * p;
        cursorOffY = -16 * p;
      } else {
        // 0.94 -> 1.00: Calm breathing rest before next loop
        scaleVal = 1;
        cursorOffX = 30;
        cursorOffY = -16;
      }

      const extraW = baseW * (scaleVal - 1);
      const extraH = baseH * (scaleVal - 1);
      applyGeometry(extraW, extraH, showDims);

      if (cursor) {
        cursor.style.transform = `translate3d(${cursorOffX.toFixed(1)}px, ${cursorOffY.toFixed(1)}px, 0) scale(${cursorScale.toFixed(3)}) rotate(${cursorTilt.toFixed(2)}deg)`;
      }

      if (neHandle) {
        if (grabbed) {
          neHandle.style.backgroundColor = '#273ff5';
          neHandle.style.boxShadow = '0 0 0 3px rgba(39, 63, 245, 0.24)';
        } else {
          neHandle.style.backgroundColor = '#ffffff';
          neHandle.style.boxShadow = '0 1px 3px rgba(39, 63, 245, 0.18)';
        }
      }

      if (ripple) {
        if (rippleProg >= 0 && rippleProg < 1) {
          const rs = 0.5 + rippleProg * 2.2;
          ripple.style.opacity = `${(1 - rippleProg) * 0.75}`;
          ripple.style.transform = `translate(50%, -50%) scale(${rs.toFixed(2)})`;
        } else {
          ripple.style.opacity = '0';
        }
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isHovered, isDragging]);

  // Manual drag listeners (keeps borders & 8 square handles razor-sharp vector crisp while user drags!)
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const d = dragRef.current;
      if (!d) return;
      const rawDx = (e.clientX - d.startX) * d.dxSign;
      const rawDy = (e.clientY - d.startY) * d.dySign;
      const maxW = d.w * 0.42;
      const minW = -d.w * 0.2;
      const maxH = d.h * 0.3;
      const minH = -d.h * 0.18;
      const extraW = d.dxSign === 0 ? 0 : Math.max(minW, Math.min(maxW, rawDx));
      const extraH = d.dySign === 0 ? 0 : Math.max(minH, Math.min(maxH, rawDy));
      manualDeltaRef.current = { dx: extraW, dy: extraH };
      applyGeometry(extraW, extraH, true);
    };

    const onUp = () => {
      if (!dragRef.current) return;
      dragRef.current = null;
      setIsDragging(false);
      setActiveHandle(null);
      manualDeltaRef.current = { dx: 0, dy: 0 };
      if (frameRef.current) {
        frameRef.current.style.transition =
          'right 520ms cubic-bezier(0.34, 1.56, 0.64, 1), top 520ms cubic-bezier(0.34, 1.56, 0.64, 1)';
      }
      if (wordRef.current) {
        wordRef.current.style.transition = 'transform 520ms cubic-bezier(0.34, 1.56, 0.64, 1)';
      }
      applyGeometry(0, 0, isHovered);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
  }, [isHovered]);

  const handlePointerDown = (e: ReactPointerEvent<HTMLSpanElement>, h: HandleDef) => {
    if (e.button !== 0) return;
    e.preventDefault();
    e.stopPropagation();
    const { w, h: height } = baseDimsRef.current;
    if (frameRef.current) frameRef.current.style.transition = 'none';
    if (wordRef.current) wordRef.current.style.transition = 'none';
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      dxSign: h.dxSign,
      dySign: h.dySign,
      w,
      h: height,
    };
    setIsDragging(true);
    setActiveHandle(h.id);
  };

  return (
    <span className="rs-art-line">
      <span
        ref={anchorRef}
        onMouseEnter={() => {
          if (frameRef.current) {
            frameRef.current.style.transition =
              'right 360ms cubic-bezier(0.22, 1, 0.36, 1), top 360ms cubic-bezier(0.22, 1, 0.36, 1)';
          }
          if (wordRef.current) {
            wordRef.current.style.transition = 'transform 360ms cubic-bezier(0.22, 1, 0.36, 1)';
          }
          setIsHovered(true);
        }}
        onMouseLeave={() => {
          setIsHovered(false);
        }}
        className={`rs-art-anchor${isDragging ? ' is-dragging' : ''}${isHovered ? ' is-hovered' : ''}`}
      >
        {/* Un-distorted Real-Geometry Vector Selection Frame (expands cleanly upward & rightward!) */}
        <span ref={frameRef} className="rs-art-frame">
          {/* Crisp 14×14px internal drafting grid (never stretches!) */}
          <span className="rs-art-grid" aria-hidden="true" />

          {/* 8 Crisp Un-Distorted 9×9 Square Vector Transform Handles */}
          {HANDLES.map((h) => (
            <span
              key={h.id}
              ref={h.id === 'ne' ? neHandleRef : undefined}
              role="presentation"
              onPointerDown={(e) => handlePointerDown(e, h)}
              style={{ cursor: h.cursor }}
              className={`rs-select-handle ${h.posClass}${activeHandle === h.id ? ' is-active' : ''}`}
            />
          ))}

          {/* Tactile Click Ripple around the top-right handle */}
          <span ref={rippleRef} aria-hidden="true" className="rs-handle-ripple" />

          {/* Live Ticking Figma Dimension Pill (updates live during auto-resize & manual drag!) */}
          <span ref={dimsPillRef} aria-hidden="true" className="rs-art-dims">
            <span ref={dimsTextRef}>119 × 98</span>
          </span>

          {/* Playful Designer Hover Tooltip ("If you want to make your logo bigger, drag it gently") */}
          <span
            aria-hidden={!isHovered && !isDragging}
            className={`rs-art-hover-note${isHovered || isDragging ? ' is-visible' : ''}`}
          >
            <span className="rs-art-hover-dot" aria-hidden="true" />
            <span>If you want to make your logo bigger, drag it gently</span>
          </span>

          {/* Crisp Floating Figma Mouse Cursor pinned directly to the top-right handle */}
          <span
            aria-hidden="true"
            className={`rs-art-cursor${isHovered || isDragging ? ' is-hidden' : ''}`}
          >
            <span ref={cursorRef} className="rs-art-cursor-inner">
              <svg
                width="18"
                height="20"
                viewBox="0 0 18 20"
                fill="none"
                className="rs-art-cursor-svg"
              >
                <path
                  d="M2.2 1.8L15.6 8.9L9.4 10.7L6.7 16.9L2.2 1.8Z"
                  fill="#273ff5"
                  stroke="#ffffff"
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                />
              </svg>
              <span className="rs-art-cursor-tag">Drag</span>
            </span>
          </span>
        </span>

        {/* The headline word itself — scales smoothly & cleanly inside the expanding vector frame */}
        <span ref={wordRef} className="rs-art-word">
          {children}
        </span>
      </span>
    </span>
  );
}
