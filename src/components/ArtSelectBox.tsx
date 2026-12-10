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

export function ArtSelectBox({ children }: ArtSelectBoxProps) {
  const boxRef = useRef<HTMLSpanElement | null>(null);
  const [scale, setScale] = useState<{ x: number; y: number }>({ x: 1, y: 1 });
  const [isDragging, setIsDragging] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [activeHandle, setActiveHandle] = useState<HandleId | null>(null);
  const [baseDims, setBaseDims] = useState<{ w: number; h: number }>({ w: 184, h: 102 });

  const dragRef = useRef<{
    startX: number;
    startY: number;
    dxSign: -1 | 0 | 1;
    dySign: -1 | 0 | 1;
    w: number;
    h: number;
  } | null>(null);

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const measure = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setBaseDims({ w: Math.round(rect.width), h: Math.round(rect.height) });
      }
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const d = dragRef.current;
      if (!d) return;
      const dx = (e.clientX - d.startX) * d.dxSign;
      const dy = (e.clientY - d.startY) * d.dySign;
      const nextX = d.dxSign === 0 ? 1 : Math.max(0.78, Math.min(1.38, 1 + dx / Math.max(d.w, 80)));
      const nextY = d.dySign === 0 ? 1 : Math.max(0.82, Math.min(1.26, 1 + dy / Math.max(d.h, 60)));
      setScale({ x: nextX, y: nextY });
    };

    const onUp = () => {
      if (!dragRef.current) return;
      dragRef.current = null;
      setIsDragging(false);
      setActiveHandle(null);
      setScale({ x: 1, y: 1 });
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
  }, []);

  const handlePointerDown = (e: ReactPointerEvent<HTMLSpanElement>, h: HandleDef) => {
    if (e.button !== 0) return;
    e.preventDefault();
    e.stopPropagation();
    const rect = boxRef.current?.getBoundingClientRect();
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      dxSign: h.dxSign,
      dySign: h.dySign,
      w: rect?.width || baseDims.w,
      h: rect?.height || baseDims.h,
    };
    setIsDragging(true);
    setActiveHandle(h.id);
  };

  const liveW = Math.round(baseDims.w * scale.x);
  const liveH = Math.round(baseDims.h * scale.y);

  const isDemoActive = !isHovered && !isDragging;

  return (
    <span className="rs-art-line">
      <span
        ref={boxRef}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className={`rs-art-select${isDragging ? ' is-dragging' : ''}${isHovered ? ' is-hovered' : ''}${isDemoActive ? ' is-demo' : ''}`}
        style={
          isDemoActive
            ? undefined
            : {
                transform: `scale(${scale.x.toFixed(3)}, ${scale.y.toFixed(3)})`,
                transition: isDragging
                  ? 'none'
                  : 'transform 520ms cubic-bezier(0.34, 1.56, 0.64, 1)',
              }
        }
      >
        {/* Subtle internal typographic drafting grid */}
        <span className="rs-art-grid" aria-hidden="true" />

        {/* The headline word itself */}
        <span className="rs-art-word">{children}</span>

        {/* 8 Crisp Vector Transform Handles (4 corners + 4 edge midpoints) */}
        {HANDLES.map((h) => (
          <span
            key={h.id}
            role="presentation"
            onPointerDown={(e) => handlePointerDown(e, h)}
            style={{ cursor: h.cursor }}
            className={`rs-select-handle ${h.posClass}${activeHandle === h.id ? ' is-active' : ''}`}
          />
        ))}

        {/* Live Figma-style dimension pill (appears subtly on hover or drag) */}
        <span
          aria-hidden="true"
          className={`rs-art-dims${isHovered || isDragging ? ' is-visible' : ''}`}
        >
          {liveW} × {liveH}
        </span>

        {/* Floating Hovering Designer Mouse Cursor actively grabbing & resizing the top-right handle */}
        <span
          aria-hidden="true"
          className={`rs-art-cursor${isHovered || isDragging ? ' is-hidden' : ''}`}
        >
          <span className="rs-art-cursor-inner">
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
    </span>
  );
}
