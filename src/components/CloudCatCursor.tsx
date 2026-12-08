import { useEffect, useRef, useState, type CSSProperties } from 'react';

const CLICKABLE_SELECTOR =
  'a, button, summary, select, input[type="checkbox"], input[type="radio"], input[type="range"], [role="button"], .cursor-pointer';

const CLICK_PARTICLES = ['Click', 'Click!'] as const;

interface BurstParticle {
  id: number;
  x: number;
  y: number;
  dx: number;
  dy: number;
  rot: number;
  scale: number;
  content: string;
  isText: boolean;
}

export function CloudCatCursor() {
  const cursorRef = useRef<HTMLDivElement | null>(null);
  const scaleRef = useRef<HTMLDivElement | null>(null);

  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [isHoveringClickable, setIsHoveringClickable] = useState(false);
  const [isCat, setIsCat] = useState(false);
  const [bursts, setBursts] = useState<BurstParticle[]>([]);

  const isHoveringRef = useRef(false);
  const isPointerDownRef = useRef(false);
  const catTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const burstIdRef = useRef(0);
  const burstTimersRef = useRef<Set<ReturnType<typeof setTimeout>>>(new Set());

  useEffect(() => {
    const mq = window.matchMedia('(pointer: fine)');
    const sync = () => setEnabled(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    if (!enabled) return;

    let rafId = 0;
    let rafRunning = false;
    let x = -100;
    let y = -100;
    let lastX = 0;
    let lastY = 0;
    let lastTime = performance.now();
    let hasMoved = false;

    let currentScale = 1;
    let velocityBoost = 0;
    let lastFastMoveTime = 0;

    const tick = (now: number) => {
      // Decay macOS-style fast-movement boost once cursor slows or stops
      const idleMs = now - lastFastMoveTime;
      if (idleMs > 90) {
        velocityBoost *= 0.86;
        if (velocityBoost < 0.005) velocityBoost = 0;
      }

      const baseScale = isHoveringRef.current ? 1.12 : 1;
      const targetScale = Math.min(2.6, baseScale + velocityBoost);
      currentScale += (targetScale - currentScale) * 0.18;

      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      }
      if (scaleRef.current) {
        scaleRef.current.style.transform = `translate(-50%, -50%) scale(${currentScale.toFixed(3)})`;
      }

      // Stop RAF cleanly when cursor is idle and scale has settled (0% idle CPU!)
      if (velocityBoost === 0 && Math.abs(targetScale - currentScale) < 0.002 && idleMs > 120) {
        if (scaleRef.current) {
          scaleRef.current.style.transform = `translate(-50%, -50%) scale(${targetScale.toFixed(3)})`;
        }
        currentScale = targetScale;
        rafRunning = false;
        rafId = 0;
        return;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    const scheduleTick = () => {
      if (!rafRunning) {
        rafRunning = true;
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const handleMouseMove = (event: MouseEvent) => {
      const now = performance.now();
      x = event.clientX;
      y = event.clientY;

      if (!hasMoved) {
        hasMoved = true;
        lastX = x;
        lastY = y;
        lastTime = now;
        setVisible(true);
      } else {
        const dt = Math.max(now - lastTime, 4);
        const dist = Math.hypot(x - lastX, y - lastY);
        const speed = dist / dt; // px per ms

        // Mac-style fast movement enlargement
        if (speed > 0.95) {
          const added = Math.min(1.6, (speed - 0.95) * 0.55);
          velocityBoost = Math.min(1.6, Math.max(velocityBoost, added + velocityBoost * 0.35));
          lastFastMoveTime = now;
        }

        lastX = x;
        lastY = y;
        lastTime = now;
      }

      const target = event.target as HTMLElement | null;
      const clickable = Boolean(target?.closest(CLICKABLE_SELECTOR));
      if (clickable !== isHoveringRef.current) {
        isHoveringRef.current = clickable;
        setIsHoveringClickable(clickable);
      }

      scheduleTick();
    };

    const handleMouseLeave = () => {
      setVisible(false);
    };

    const handleMouseEnter = () => {
      if (hasMoved) setVisible(true);
    };

    const triggerCat = () => {
      setIsCat(true);
      if (catTimerRef.current !== undefined) {
        clearTimeout(catTimerRef.current);
      }
      catTimerRef.current = setTimeout(() => {
        if (!isPointerDownRef.current) {
          setIsCat(false);
        }
      }, 750);
    };

    const spawnClickBurst = (cx: number, cy: number) => {
      const baseAngles = [-Math.PI * 0.72, -Math.PI * 0.28];
      const batch: BurstParticle[] = CLICK_PARTICLES.map((content, idx) => {
        const angle = baseAngles[idx] + (Math.random() - 0.5) * 0.35;
        const distance = 44 + Math.random() * 28;
        return {
          id: ++burstIdRef.current,
          x: cx,
          y: cy,
          dx: Math.round(Math.cos(angle) * distance),
          dy: Math.round(Math.sin(angle) * distance),
          rot: Math.round((idx === 0 ? -12 : 12) + (Math.random() - 0.5) * 14),
          scale: Number((0.95 + Math.random() * 0.2).toFixed(2)),
          content,
          isText: true,
        };
      });

      const batchIds = new Set(batch.map((p) => p.id));
      setBursts((prev) => [...prev.slice(-35), ...batch]);

      const cleanupTimer = setTimeout(() => {
        setBursts((prev) => prev.filter((p) => !batchIds.has(p.id)));
        burstTimersRef.current.delete(cleanupTimer);
      }, 740);
      burstTimersRef.current.add(cleanupTimer);
    };

    const handlePointerDown = (event: PointerEvent) => {
      isPointerDownRef.current = true;
      triggerCat();
      spawnClickBurst(event.clientX, event.clientY);
    };

    const handlePointerUp = () => {
      isPointerDownRef.current = false;
      if (catTimerRef.current !== undefined) {
        clearTimeout(catTimerRef.current);
      }
      catTimerRef.current = setTimeout(() => {
        setIsCat(false);
      }, 550);
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    document.addEventListener('mouseleave', handleMouseLeave);
    document.addEventListener('mouseenter', handleMouseEnter);
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    window.addEventListener('pointerup', handlePointerUp, { passive: true });

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
      document.removeEventListener('mouseenter', handleMouseEnter);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointerup', handlePointerUp);
      if (catTimerRef.current !== undefined) {
        clearTimeout(catTimerRef.current);
      }
      burstTimersRef.current.forEach((timer) => clearTimeout(timer));
      burstTimersRef.current.clear();
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <>
      {/* Click Emoji & "Click" Burst Particles */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[9998] overflow-hidden"
      >
        {bursts.map((particle) => (
          <span
            key={particle.id}
            className={`animate-click-burst fixed select-none will-change-transform ${
              particle.isText
                ? 'rounded-full bg-[#0a0a0a] px-2.5 py-0.5 text-[11px] font-medium tracking-tight text-white shadow-sm'
                : 'text-[18px] leading-none'
            }`}
            style={
              {
                left: `${particle.x}px`,
                top: `${particle.y}px`,
                '--dx': `${particle.dx}px`,
                '--dy': `${particle.dy}px`,
                '--rot': `${particle.rot}deg`,
                '--s': particle.scale,
              } as CSSProperties
            }
          >
            {particle.content}
          </span>
        ))}
      </div>

      <div
        ref={cursorRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[9999] will-change-transform"
        style={{
          opacity: visible ? 1 : 0,
          transition: 'opacity 160ms ease',
        }}
      >
      <div ref={scaleRef} className="relative h-10 w-10 will-change-transform">
        {/* Strokeless Soft Cloud Cursor */}
        <svg
          viewBox="0 0 48 48"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={`absolute inset-0 h-full w-full transition-all duration-300 ease-out ${
            isCat ? 'scale-50 opacity-0 rotate-[-12deg]' : 'scale-100 opacity-100 rotate-0'
          }`}
          style={{
            filter: isHoveringClickable
              ? 'drop-shadow(0 5px 12px rgba(15, 23, 42, 0.24))'
              : 'drop-shadow(0 4px 10px rgba(15, 23, 42, 0.18))',
          }}
        >
          <defs>
            <linearGradient id="cloudGrad" x1="12" y1="10" x2="34" y2="38" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="65%" stopColor="#eef6ff" />
              <stop offset="100%" stopColor="#cfe3f8" />
            </linearGradient>
          </defs>
          <path
            d="M15.5 34.5H33.5C38.1944 34.5 42 30.6944 42 26C42 21.5637 38.6009 17.9218 34.2655 17.5351C32.9275 12.6203 28.4366 9 23.1 9C16.6935 9 11.5 14.1935 11.5 20.6C11.5 20.8979 11.5112 21.1932 11.5333 21.4855C8.32784 22.4631 6 25.4443 6 28.97C6 32.0241 8.47586 34.5 11.53 34.5H15.5Z"
            fill="url(#cloudGrad)"
          />
          {/* Subtle top puff sheen (no stroke) */}
          <ellipse cx="22.5" cy="16.5" rx="7" ry="4.5" fill="#ffffff" fillOpacity="0.7" />
        </svg>

        {/* Animated Fluffy One-Eyed Owl Cursor on Click */}
        <svg
          viewBox="0 0 48 48"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={`absolute inset-0 h-full w-full transition-all duration-300 ${
            isCat
              ? 'animate-cat-pop scale-115 opacity-100'
              : 'scale-50 opacity-0'
          }`}
          style={{
            filter: 'drop-shadow(0 5px 12px rgba(15, 23, 42, 0.24))',
          }}
        >
          <defs>
            <radialGradient id="owlBodyGrad" cx="50%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#d6a272" />
              <stop offset="65%" stopColor="#a96d3f" />
              <stop offset="100%" stopColor="#7c4a26" />
            </radialGradient>
            <radialGradient id="owlFaceGrad" cx="50%" cy="45%" r="55%">
              <stop offset="0%" stopColor="#fffaf2" />
              <stop offset="100%" stopColor="#f3e1c8" />
            </radialGradient>
          </defs>

          {/* Fluffy feathered ear tufts */}
          <path d="M12.5 18L9.5 8.5C9.2 7.4 10.4 6.6 11.4 7.3L19.5 13Z" fill="url(#owlBodyGrad)" />
          <path d="M35.5 18L38.5 8.5C38.8 7.4 37.6 6.6 36.6 7.3L28.5 13Z" fill="url(#owlBodyGrad)" />

          {/* Tucked side wings */}
          <ellipse cx="10.2" cy="29.5" rx="4.2" ry="7.2" transform="rotate(14 10.2 29.5)" fill="#7c4a26" />
          <ellipse cx="37.8" cy="29.5" rx="4.2" ry="7.2" transform="rotate(-14 37.8 29.5)" fill="#7c4a26" />

          {/* Plump fluffy owl silhouette */}
          <path
            d="M24 11C31.8 11 37.8 16.4 38.4 24.4C38.8 30.8 35.4 38.8 29.2 40.6C27.4 41.1 25.7 41.3 24 41.3C22.3 41.3 20.6 41.1 18.8 40.6C12.6 38.8 9.2 30.8 9.6 24.4C10.2 16.4 16.2 11 24 11Z"
            fill="url(#owlBodyGrad)"
          />

          {/* Soft cream belly patch with tiny feather scallops */}
          <ellipse cx="24" cy="34.2" rx="8.6" ry="6.2" fill="url(#owlFaceGrad)" />
          <path
            d="M19.8 33.4C20.5 34.4 21.7 34.4 22.4 33.4M25.6 33.4C26.3 34.4 27.5 34.4 28.2 33.4M22.7 36.4C23.4 37.4 24.6 37.4 25.3 36.4"
            stroke="#c68f5d"
            strokeWidth="1.2"
            strokeLinecap="round"
          />

          {/* Twin heart-shaped owl facial discs */}
          <circle cx="18.2" cy="22.8" r="6.4" fill="url(#owlFaceGrad)" />
          <circle cx="29.8" cy="22.8" r="6.4" fill="url(#owlFaceGrad)" />

          {/* Left Eye: Big glossy golden-amber owl eye */}
          <circle cx="18.2" cy="22.8" r="4.3" fill="#f59e0b" />
          <circle cx="18.2" cy="22.8" r="2.7" fill="#18181b" />
          <circle cx="19.3" cy="21.6" r="1.1" fill="#ffffff" />
          <circle cx="16.9" cy="23.9" r="0.55" fill="#ffffff" fillOpacity="0.85" />

          {/* Right Eye: Playful winking eye (Oneyedowl signature) */}
          <path
            d="M26.5 23.2C27.6 20.6 31.8 20.6 33 23.2"
            stroke="#27272a"
            strokeWidth="2.1"
            strokeLinecap="round"
          />

          {/* Tiny golden owl beak */}
          <path d="M21.8 25.4C22.9 24.7 25.1 24.7 26.2 25.4L24 29.8Z" fill="#f59e0b" />

          {/* Cute tiny feet */}
          <ellipse cx="19.6" cy="41.4" rx="2.3" ry="1.3" fill="#f59e0b" />
          <ellipse cx="28.4" cy="41.4" rx="2.3" ry="1.3" fill="#f59e0b" />
        </svg>
      </div>
    </div>
    </>
  );
}
