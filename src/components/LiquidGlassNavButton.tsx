import { useRef, useState, type CSSProperties, type MouseEvent } from 'react';
import type { SectionId } from '../routes';

interface LiquidGlassNavButtonProps {
  id: SectionId;
  label: string;
  isActive: boolean;
  onSelect: (id: SectionId) => void;
}

interface SoftRipple {
  id: number;
  x: number;
  y: number;
}

export function LiquidGlassNavButton({
  id,
  label,
  isActive,
  onSelect,
}: LiquidGlassNavButtonProps) {
  const linkRef = useRef<HTMLAnchorElement | null>(null);
  const rippleIdRef = useRef(0);

  const [hovered, setHovered] = useState(false);
  const [clicking, setClicking] = useState(false);
  const [hoverPos, setHoverPos] = useState({ x: 50, y: 50 });
  const [magnet, setMagnet] = useState({ x: 0, y: 0 });
  const [ripples, setRipples] = useState<SoftRipple[]>([]);

  const handleMouseMove = (e: MouseEvent<HTMLAnchorElement>) => {
    const el = linkRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const relX = e.clientX - rect.left;
    const relY = e.clientY - rect.top;
    const pctX = (relX / rect.width) * 100;
    const pctY = (relY / rect.height) * 100;

    // Gentle magnetic pull toward the cursor (max ±4px X, ±2.5px Y)
    const pullX = ((relX / rect.width) - 0.5) * 8;
    const pullY = ((relY / rect.height) - 0.5) * 5;

    setHoverPos({ x: pctX, y: pctY });
    setMagnet({ x: pullX, y: pullY });
  };

  const handleMouseEnter = (e: MouseEvent<HTMLAnchorElement>) => {
    setHovered(true);
    handleMouseMove(e);
  };

  const handleMouseLeave = () => {
    setHovered(false);
    setMagnet({ x: 0, y: 0 });
  };

  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const rect = e.currentTarget.getBoundingClientRect();
    const rx = (e.clientX || rect.left + rect.width / 2) - rect.left;
    const ry = (e.clientY || rect.top + rect.height / 2) - rect.top;

    // Soft liquid press + gentle outer halo pulse
    setClicking(false);
    window.requestAnimationFrame(() => setClicking(true));
    window.setTimeout(() => setClicking(false), 460);

    // Soft internal pearlescent ripple radiating from click point
    const rid = ++rippleIdRef.current;
    setRipples((prev) => [...prev.slice(-3), { id: rid, x: rx, y: ry }]);
    window.setTimeout(() => {
      setRipples((prev) => prev.filter((r) => r.id !== rid));
    }, 620);

    onSelect(id);
  };

  const transformStyle: CSSProperties = {
    WebkitBackdropFilter: 'blur(22px) saturate(200%)',
    backdropFilter: 'blur(22px) saturate(200%)',
    transform: hovered
      ? `translate3d(${magnet.x.toFixed(1)}px, ${(magnet.y - 1.5).toFixed(1)}px, 0) scale(1.06)`
      : 'translate3d(0, 0, 0) scale(1)',
    transition: hovered
      ? 'transform 160ms cubic-bezier(0.22, 1, 0.36, 1), background-color 240ms ease, box-shadow 260ms ease, border-color 240ms ease'
      : 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1), background-color 260ms ease, box-shadow 260ms ease, border-color 240ms ease',
  };

  return (
    <a
      ref={linkRef}
      href={`#${id}`}
      onClick={handleClick}
      onMouseEnter={handleMouseEnter}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      aria-current={isActive ? 'location' : undefined}
      className={`relative inline-flex items-center justify-center overflow-hidden rounded-full px-5 py-1.5 text-[18px] tracking-tight will-change-transform ${
        clicking ? 'animate-soft-glass-click' : ''
      } ${
        isActive
          ? 'border border-white/30 bg-[#0a0a0a]/85 text-white shadow-[0_8px_22px_rgba(15,23,42,0.18),inset_0_1px_1px_rgba(255,255,255,0.28)]'
          : hovered
            ? 'border border-white/95 bg-white/75 text-[#0a0a0a] shadow-[0_12px_28px_rgba(15,23,42,0.12),inset_0_1.5px_2px_rgba(255,255,255,1),inset_0_-1px_1px_rgba(15,23,42,0.05)] ring-1 ring-black/8'
            : 'border border-white/80 bg-white/48 text-[#0a0a0a] shadow-[0_6px_18px_rgba(15,23,42,0.07),inset_0_1.5px_1px_rgba(255,255,255,0.92),inset_0_-1px_1px_rgba(15,23,42,0.05)] ring-1 ring-black/6'
      }`}
      style={transformStyle}
    >
      {/* Dynamic Cursor-Following Liquid Glass Sheen on Hover */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-full transition-opacity duration-300"
        style={{
          opacity: hovered ? 1 : 0,
          background: isActive
            ? `radial-gradient(circle 54px at ${hoverPos.x}% ${hoverPos.y}%, rgba(255,255,255,0.26) 0%, rgba(255,255,255,0.06) 55%, transparent 100%)`
            : `radial-gradient(circle 54px at ${hoverPos.x}% ${hoverPos.y}%, rgba(255,255,255,0.95) 0%, rgba(196,181,253,0.22) 50%, transparent 100%)`,
        }}
      />

      {/* Soft Expanding Pearlescent Click Ripple */}
      {ripples.map((r) => (
        <span
          key={r.id}
          aria-hidden="true"
          className="animate-soft-ripple pointer-events-none absolute h-14 w-14 rounded-full"
          style={{
            left: `${r.x}px`,
            top: `${r.y}px`,
            background: isActive
              ? 'radial-gradient(circle, rgba(255,255,255,0.45) 0%, rgba(255,255,255,0.12) 55%, transparent 100%)'
              : 'radial-gradient(circle, rgba(167,139,250,0.34) 0%, rgba(186,230,253,0.22) 50%, transparent 100%)',
          }}
        />
      ))}

      <span className="relative z-10">{label}</span>
    </a>
  );
}
