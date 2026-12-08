import { useRef, useState, type MouseEvent, type ReactNode } from 'react';

interface TiltCardProps {
  children: ReactNode;
  onClick?: () => void;
  className?: string;
  maxTilt?: number;
}

export function TiltCard({
  children,
  onClick,
  className = '',
  maxTilt = 7,
}: TiltCardProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [hovered, setHovered] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50 });

  const handleMove = (e: MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const ry = (px - 0.5) * maxTilt * 2;
    const rx = (0.5 - py) * maxTilt * 2;
    setTilt({ rx, ry, gx: px * 100, gy: py * 100 });
  };

  const handleLeave = () => {
    setHovered(false);
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50 });
  };

  return (
    <div
      ref={cardRef}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onClick={onClick}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onClick();
              }
            }
          : undefined
      }
      onMouseEnter={(e) => {
        setHovered(true);
        handleMove(e);
      }}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className={`relative will-change-transform ${onClick ? 'cursor-pointer' : ''} ${className}`}
      style={{
        transform: hovered
          ? `perspective(900px) rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg) translate3d(0, -4px, 0) scale(1.015)`
          : 'perspective(900px) rotateX(0deg) rotateY(0deg) translate3d(0, 0, 0) scale(1)',
        transition: hovered
          ? 'transform 140ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 260ms ease'
          : 'transform 460ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 300ms ease',
        boxShadow: hovered
          ? '0 22px 44px rgba(15, 23, 42, 0.12), 0 4px 12px rgba(15, 23, 42, 0.06)'
          : '0 2px 6px rgba(15, 23, 42, 0.03)',
      }}
    >
      {children}

      {/* Specular Gallery Print Glare Layer */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 rounded-[inherit] transition-opacity duration-300"
        style={{
          opacity: hovered ? 1 : 0,
          background: `radial-gradient(circle 190px at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,0.34) 0%, rgba(255,255,255,0.06) 48%, transparent 78%)`,
        }}
      />
    </div>
  );
}
