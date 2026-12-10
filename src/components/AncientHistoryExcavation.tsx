import { useEffect, useRef, useState, type MouseEvent as ReactMouseEvent } from 'react';

interface DustParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
  life: number;
  maxLife: number;
  color: string;
}

interface StaticGrain {
  u: number; // normalized 0..1 across word width
  v: number; // normalized 0..1 across word height
  r: number;
  alpha: number;
  color: string;
}

const SAND_COLORS = ['#dfc696', '#d2b27c', '#e8d6b3', '#c69f63', '#efe2c7'];

// Deterministic organic golden-sand stipple cluster over the word "history"
function createSandGrains(count: number): StaticGrain[] {
  const grains: StaticGrain[] = [];
  let seed = 4219;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < count; i++) {
    // Concentrate slightly denser toward the middle-right & lower baseline of the letters
    const u = Math.pow(rand(), 0.72);
    const v = 0.12 + rand() * 0.84;
    grains.push({
      u,
      v,
      r: 0.65 + rand() * 1.45,
      alpha: 0.28 + rand() * 0.56,
      color: SAND_COLORS[Math.floor(rand() * SAND_COLORS.length)],
    });
  }
  return grains;
}

const STATIC_GRAINS = createSandGrains(210);

const easeInOutSine = (t: number) => -(Math.cos(Math.PI * t) - 1) / 2;
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

export function AncientHistoryExcavation() {
  const wrapRef = useRef<HTMLSpanElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const revealedTextRef = useRef<HTMLSpanElement | null>(null);
  const brushRef = useRef<HTMLSpanElement | null>(null);

  const [isHovered, setIsHovered] = useState(false);
  const inViewRef = useRef<boolean>(true);
  const hoverStateRef = useRef<{ active: boolean; xNorm: number; yNorm: number; prevX: number }>({
    active: false,
    xNorm: 0.68,
    yNorm: 0.55,
    prevX: 0.68,
  });

  // Pause RAF cleanly when #about scrolls offscreen
  useEffect(() => {
    const el = wrapRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      (entries) => {
        inViewRef.current = Boolean(entries[0]?.isIntersecting);
      },
      { rootMargin: '120px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // 60fps Canvas golden-sand dust & living wooden archaeologist's brush choreography (0 React re-renders!)
  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const PAD_X = 36;
    const PAD_Y = 26;
    let wordW = 108;
    let wordH = 34;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const syncCanvasSize = () => {
      const rect = wrap.getBoundingClientRect();
      if (rect.width > 10 && rect.height > 10) {
        wordW = rect.width;
        wordH = rect.height;
      }
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cw = Math.ceil(wordW + PAD_X * 2);
      const ch = Math.ceil(wordH + PAD_Y * 2);
      canvas.width = cw * dpr;
      canvas.height = ch * dpr;
      canvas.style.width = `${cw}px`;
      canvas.style.height = `${ch}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    syncCanvasSize();
    const ro = new ResizeObserver(syncCanvasSize);
    ro.observe(wrap);

    const particles: DustParticle[] = [];
    const spawnDust = (cx: number, cy: number, speedX: number, count: number) => {
      for (let i = 0; i < count; i++) {
        if (particles.length > 90) particles.shift();
        const angle = (Math.random() - 0.5) * Math.PI * 1.4 - Math.PI * 0.35;
        const mag = 0.25 + Math.random() * 0.85;
        particles.push({
          x: cx + (Math.random() - 0.5) * 14,
          y: cy + (Math.random() - 0.5) * 12,
          vx: Math.cos(angle) * mag + speedX * 0.35,
          vy: Math.sin(angle) * mag - 0.22 - Math.random() * 0.25,
          r: 0.7 + Math.random() * 1.5,
          alpha: 0.45 + Math.random() * 0.4,
          life: 0,
          maxLife: 34 + Math.random() * 32,
          color: SAND_COLORS[Math.floor(Math.random() * SAND_COLORS.length)],
        });
      }
    };

    let rafId = 0;
    const startTime = performance.now();
    const CYCLE_MS = 6200;
    let currentReveal = 0.64; // fraction 0..1 of "history" cleanly excavated
    let smoothBrushX = 0.66;
    let smoothBrushY = 0.6;
    let lastEmitTime = 0;

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      if (!inViewRef.current) return;

      const hover = hoverStateRef.current;
      let targetReveal = currentReveal;
      let targetBX = smoothBrushX;
      let targetBY = smoothBrushY;
      let brushRot = 0;
      let brushOpacity = 1;
      let sweepingSpeed = 0;

      if (hover.active) {
        // User interactively sweeps the archaeologist's brush across "history"!
        targetBX = clamp01(hover.xNorm);
        targetBY = clamp01(hover.yNorm);
        targetReveal = Math.max(currentReveal, clamp01(hover.xNorm + 0.08));
        const dx = hover.xNorm - hover.prevX;
        hover.prevX = hover.xNorm;
        sweepingSpeed = dx * 32;
        brushRot = Math.max(-14, Math.min(14, dx * 280));
        if (Math.abs(dx) > 0.008 && now - lastEmitTime > 26) {
          spawnDust(PAD_X + smoothBrushX * wordW, PAD_Y + smoothBrushY * wordH, dx * 22, 4);
          lastEmitTime = now;
        }
      } else {
        // Calm, lifelike autonomous excavation choreography
        const t = ((now - startTime) % CYCLE_MS) / CYCLE_MS;
        if (t < 0.46) {
          // Gentle sweeping strokes uncovering from 54% -> 100%
          const p = t / 0.46;
          const eased = easeInOutSine(p);
          const strokeWave = Math.sin(p * Math.PI * 5);
          targetBX = 0.54 + eased * 0.48 + strokeWave * 0.035;
          targetBY = 0.58 + Math.cos(p * Math.PI * 5) * 0.18;
          targetReveal = 0.54 + eased * 0.48;
          brushRot = strokeWave * 9;
          sweepingSpeed = 0.6 + Math.abs(strokeWave) * 0.8;
          if (now - lastEmitTime > 72) {
            spawnDust(PAD_X + smoothBrushX * wordW, PAD_Y + smoothBrushY * wordH, strokeWave * 0.9, 2);
            lastEmitTime = now;
          }
        } else if (t < 0.7) {
          // Proud clean reveal pause — brush rests softly to the right
          targetBX = 1.06;
          targetBY = 0.66;
          targetReveal = 1.04;
          brushRot = 6;
          brushOpacity = 0.92;
        } else if (t < 0.88) {
          // Soft desert breeze re-dusts the right edge (100% -> 54%) while brush resets smoothly
          const p = easeInOutSine((t - 0.7) / 0.18);
          targetReveal = 1.04 - p * 0.5;
          targetBX = 1.06 - p * 0.52;
          targetBY = 0.66 - Math.sin(p * Math.PI) * 0.22;
          brushRot = 6 - p * 6;
          brushOpacity = 1 - Math.sin(p * Math.PI) * 0.35;
        } else {
          // Calm ready beat hovering at the dust boundary (~54%)
          const p = (t - 0.88) / 0.12;
          targetReveal = 0.54;
          targetBX = 0.54;
          targetBY = 0.58 + Math.sin(p * Math.PI * 2) * 0.04;
          brushRot = 0;
        }
      }

      // Smooth interpolation
      currentReveal += (targetReveal - currentReveal) * (hover.active ? 0.22 : 0.14);
      smoothBrushX += (targetBX - smoothBrushX) * (hover.active ? 0.28 : 0.16);
      smoothBrushY += (targetBY - smoothBrushY) * (hover.active ? 0.28 : 0.16);

      // Update crisp uncovered serif text clip-path
      if (revealedTextRef.current) {
        const rightClipPct = Math.max(0, Math.min(100, (1 - currentReveal) * 100));
        revealedTextRef.current.style.clipPath = `inset(0 ${rightClipPct.toFixed(1)}% 0 0)`;
      }

      // Update wooden archaeologist's brush position (bristle tip hits (smoothBrushX * wordW, smoothBrushY * wordH))
      if (brushRef.current) {
        const bx = smoothBrushX * wordW;
        const by = smoothBrushY * wordH;
        brushRef.current.style.transform = `translate3d(${bx.toFixed(1)}px, ${by.toFixed(1)}px, 0) rotate(${brushRot.toFixed(1)}deg)`;
        brushRef.current.style.opacity = `${brushOpacity.toFixed(2)}`;
      }

      // Render Canvas 2D golden sand haze + stipple dust + billowing dust motes
      const cw = wordW + PAD_X * 2;
      const ch = wordH + PAD_Y * 2;
      ctx.clearRect(0, 0, cw, ch);

      // 1) Soft warm golden-sand cloud over the un-swept right portion of "history"
      if (currentReveal < 0.99) {
        const dustLeft = PAD_X + Math.max(0.32, currentReveal - 0.08) * wordW;
        const dustCenterX = dustLeft + ((PAD_X + wordW) - dustLeft) * 0.55;
        const dustCenterY = PAD_Y + wordH * 0.55;
        const dustRadius = Math.max(24, (1 - currentReveal + 0.22) * wordW * 0.72);
        const grad = ctx.createRadialGradient(
          dustCenterX,
          dustCenterY,
          2,
          dustCenterX,
          dustCenterY,
          dustRadius,
        );
        const hazeStrength = Math.min(1, (1 - currentReveal) * 2.1);
        grad.addColorStop(0, `rgba(227, 202, 156, ${(0.42 * hazeStrength).toFixed(3)})`);
        grad.addColorStop(0.55, `rgba(235, 217, 180, ${(0.24 * hazeStrength).toFixed(3)})`);
        grad.addColorStop(1, 'rgba(235, 217, 180, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, cw, ch);
      }

      // 2) Crisp fine sand grains resting over the un-swept letters (dissolve smoothly as brush passes!)
      for (let i = 0; i < STATIC_GRAINS.length; i++) {
        const g = STATIC_GRAINS[i];
        const edgeDist = g.u - (currentReveal - 0.05);
        if (edgeDist <= 0) continue;
        const fade = Math.min(1, edgeDist / 0.14);
        ctx.globalAlpha = g.alpha * fade;
        ctx.fillStyle = g.color;
        ctx.beginPath();
        ctx.arc(PAD_X + g.u * wordW, PAD_Y + g.v * wordH, g.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3) Live airborne golden dust motes puffed off the brush bristles!
      for (let i = particles.length - 1; i >= 0; i--) {
        const pt = particles[i];
        pt.life += 1;
        if (pt.life >= pt.maxLife) {
          particles.splice(i, 1);
          continue;
        }
        pt.x += pt.vx;
        pt.y += pt.vy;
        pt.vx *= 0.965;
        pt.vy = pt.vy * 0.97 + 0.008;
        const lifeFrac = 1 - pt.life / pt.maxLife;
        ctx.globalAlpha = pt.alpha * lifeFrac * lifeFrac;
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.r * (0.7 + 0.4 * lifeFrac), 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalAlpha = 1;
      void sweepingSpeed;
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, []);

  const handleMouseMove = (e: ReactMouseEvent<HTMLSpanElement>) => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const rect = wrap.getBoundingClientRect();
    hoverStateRef.current.active = true;
    hoverStateRef.current.xNorm = clamp01((e.clientX - rect.left) / Math.max(rect.width, 1));
    hoverStateRef.current.yNorm = clamp01((e.clientY - rect.top) / Math.max(rect.height, 1));
  };

  return (
    <span
      ref={wrapRef}
      onMouseEnter={(e) => {
        setIsHovered(true);
        handleMouseMove(e);
        hoverStateRef.current.prevX = hoverStateRef.current.xNorm;
      }}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => {
        setIsHovered(false);
        hoverStateRef.current.active = false;
      }}
      className={`rs-excavate-wrap${isHovered ? ' is-sweeping' : ''}`}
      title="Hover to brush excavation dust off history"
    >
      {/* Base dusted (partially buried) classical serif layer */}
      <span className="rs-excavate-dusted" aria-hidden="true">
        history
      </span>

      {/* Crisp uncovered dark-stone classical serif layer (revealed by brush) */}
      <span ref={revealedTextRef} className="rs-excavate-revealed">
        history
      </span>

      {/* Live 60fps Canvas 2D golden sand dust & airborne motes */}
      <canvas ref={canvasRef} aria-hidden="true" className="rs-excavate-canvas" />

      {/* Brush 03: Sleek Ultra-Slender Swiss Vector Outline Brush (#111112 Ink + #273ff5 Cobalt Micro-Band) */}
      <span ref={brushRef} aria-hidden="true" className="rs-excavate-brush">
        <svg
          width="50"
          height="50"
          viewBox="0 0 64 64"
          fill="none"
          shapeRendering="geometricPrecision"
        >
          <g transform="rotate(-38 18 8)">
            {/* Sleek Tapered Bristle Head */}
            <path
              d="M12.6 8.8Q18 4.4 23.4 8.8L21.1 19.6H14.9L12.6 8.8Z"
              fill="#ffffff"
              stroke="#111112"
              strokeWidth="1.35"
              strokeLinejoin="round"
            />
            {/* Hair-Fine Bristle Lines */}
            <path
              d="M15.1 8.4L16.2 19.3M18 7.2V19.3M20.9 8.4L19.8 19.3"
              stroke="#111112"
              strokeWidth="0.7"
              strokeLinecap="round"
            />

            {/* Slender Crisp Ferrule Collar */}
            <path
              d="M14.9 19.6H21.1L20.7 27.2H15.3L14.9 19.6Z"
              fill="#ffffff"
              stroke="#111112"
              strokeWidth="1.35"
              strokeLinejoin="round"
            />
            <path d="M15.1 21.6H20.9" stroke="#111112" strokeWidth="0.75" />

            {/* Razor-Clean Cobalt-Blue Micro-Band (#273ff5) */}
            <path
              d="M15.3 27.2H20.7L20.4 30.2H15.6L15.3 27.2Z"
              fill="#273ff5"
              stroke="#111112"
              strokeWidth="1.25"
              strokeLinejoin="round"
            />

            {/* Long Ultra-Sleek Tapered Architectural Handle */}
            <path
              d="M15.6 30.2C15.5 33.4 16.4 36.4 16.5 40.5C16.7 46.2 17 52.8 17.3 58.6C17.4 59.8 18.6 59.8 18.7 58.6C19 52.8 19.3 46.2 19.5 40.5C19.6 36.4 20.5 33.4 20.4 30.2H15.6Z"
              fill="#ffffff"
              stroke="#111112"
              strokeWidth="1.35"
              strokeLinejoin="round"
            />
          </g>
        </svg>
      </span>
    </span>
  );
}
