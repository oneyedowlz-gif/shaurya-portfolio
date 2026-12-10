import { useCallback, useEffect, useRef, useState } from 'react';

export type HistoryHeadingVariant = 1 | 2 | 3 | 4;

const VARIANT_LABELS: { id: HistoryHeadingVariant; name: string }[] = [
  { id: 1, name: 'Glyph' },
  { id: 2, name: 'Sundial' },
  { id: 3, name: 'Marble' },
  { id: 4, name: 'Clean' },
];

const TARGET_WORD = 'history';
const ANCIENT_POOL = ['Ι', 'Σ', 'Τ', 'Ο', 'Ρ', 'Ι', 'Α', 'Δ', 'Ω', 'Λ', 'Φ', 'Ξ'];

/** Variant 1: Crisp Ancient Greek Glyph -> Modern "history" Decipher */
function GlyphDecipherWord() {
  const [chars, setChars] = useState<string[]>(TARGET_WORD.split(''));
  const [decipheringIdx, setDecipheringIdx] = useState<number>(-1);
  const timerRef = useRef<number | null>(null);
  const loopRef = useRef<number | null>(null);

  const runDecipher = useCallback(() => {
    if (timerRef.current !== null) window.clearInterval(timerRef.current);
    let step = 0;
    const totalSteps = TARGET_WORD.length * 3 + 4;

    timerRef.current = window.setInterval(() => {
      step += 1;
      const lockedCount = Math.floor((step - 2) / 3);
      setDecipheringIdx(lockedCount < TARGET_WORD.length ? Math.max(0, lockedCount) : -1);

      setChars(
        TARGET_WORD.split('').map((ch, idx) => {
          if (idx < lockedCount) return ch;
          if (idx === lockedCount || idx === lockedCount + 1) {
            return ANCIENT_POOL[(step * 3 + idx * 5) % ANCIENT_POOL.length];
          }
          return ANCIENT_POOL[(idx * 2 + step) % 7];
        }),
      );

      if (step >= totalSteps) {
        if (timerRef.current !== null) window.clearInterval(timerRef.current);
        timerRef.current = null;
        setChars(TARGET_WORD.split(''));
        setDecipheringIdx(-1);
      }
    }, 55);
  }, []);

  useEffect(() => {
    // Initial gentle decipher + calm periodic replay every 5.2s
    const initTimeout = window.setTimeout(runDecipher, 450);
    loopRef.current = window.setInterval(runDecipher, 5200);
    return () => {
      window.clearTimeout(initTimeout);
      if (timerRef.current !== null) window.clearInterval(timerRef.current);
      if (loopRef.current !== null) window.clearInterval(loopRef.current);
    };
  }, [runDecipher]);

  return (
    <span
      onMouseEnter={runDecipher}
      className="rs-hist-glyph-wrap"
      title="Hover to decipher ΙΣΤΟΡΙΑ → history"
    >
      <span className="rs-hist-glyph-word" aria-label="history">
        {chars.map((c, idx) => {
          const isAncient = c !== TARGET_WORD[idx];
          return (
            <span
              key={idx}
              className={`rs-hist-char${isAncient ? ' is-ancient' : ''}${idx === decipheringIdx ? ' is-active' : ''}`}
            >
              {c}
            </span>
          );
        })}
      </span>
      <span className="rs-hist-glyph-sub" aria-hidden="true">
        ΙΣΤΟΡΙΑ
      </span>
    </span>
  );
}

/** Variant 2: Minimal Architectural Roman Sundial / Astrolabe beside crisp "history" */
function RomanSundialWord() {
  const [needleAngle, setNeedleAngle] = useState<number>(-28);
  const wrapRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      const el = wrapRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const nx = Math.max(-1, Math.min(1, (e.clientX - (rect.left + rect.width / 2)) / 360));
      setNeedleAngle(-28 + nx * 38);
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, []);

  return (
    <span ref={wrapRef} className="rs-hist-sundial-wrap">
      <span className="rs-hist-sundial-word">history</span>
      <span className="rs-hist-sundial-dial" aria-hidden="true">
        <svg width="34" height="34" viewBox="0 0 36 36" fill="none">
          {/* Slowly rotating outer astrolabe ring */}
          <g className="rs-astrolabe-outer">
            <circle cx="18" cy="18" r="15.5" stroke="#b69150" strokeWidth="0.85" strokeDasharray="2.5 2.5" />
            <path d="M18 1.5V4M18 32V34.5M1.5 18H4M32 18H34.5" stroke="#b69150" strokeWidth="0.9" />
          </g>
          {/* Inner crisp meridian ring */}
          <circle cx="18" cy="18" r="10.2" stroke="rgba(17,17,18,0.22)" strokeWidth="0.8" />
          {/* Soft sunlit shadow cast by gnomon */}
          <g transform={`rotate(${(needleAngle + 18).toFixed(1)} 18 18)`}>
            <line x1="18" y1="18" x2="18" y2="5.5" stroke="rgba(182,145,80,0.34)" strokeWidth="2.4" strokeLinecap="round" />
          </g>
          {/* Live mouse-tracking cobalt & gold gnomon needle */}
          <g transform={`rotate(${needleAngle.toFixed(1)} 18 18)`}>
            <line x1="18" y1="22" x2="18" y2="4.5" stroke="#111112" strokeWidth="1.15" strokeLinecap="round" />
            <circle cx="18" cy="18" r="2" fill="#273ff5" />
          </g>
        </svg>
      </span>
    </span>
  );
}

/** Variant 3: Unboxed 3D Chiseled Greco-Roman Marble "HISTORY" Lettering */
function ChiseledMarbleWord() {
  return (
    <span className="rs-hist-marble-wrap">
      <span className="rs-hist-marble-word">HISTORY</span>
      {/* Subtle carved micro-crack across the R/Y */}
      <svg className="rs-hist-marble-crack" width="18" height="26" viewBox="0 0 18 26" fill="none" aria-hidden="true">
        <path
          d="M11 1L8 8L12 14L7 20L9 25"
          stroke="rgba(148, 128, 102, 0.36)"
          strokeWidth="0.85"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className="rs-hist-marble-rule" aria-hidden="true" />
    </span>
  );
}

export function EmploymentHistoryHeading() {
  const [variant, setVariant] = useState<HistoryHeadingVariant>(1);

  return (
    <div className="rs-head rs-head-history">
      <h2 className="rs-history-heading">
        <span>Employment</span>
        {variant === 1 && <GlyphDecipherWord />}
        {variant === 2 && <RomanSundialWord />}
        {variant === 3 && <ChiseledMarbleWord />}
        {variant === 4 && <span>history</span>}
      </h2>

      <div className="rs-history-right">
        {/* Temporary Live Preview Switcher so you can compare all 4 styles directly on the page */}
        <div className="rs-hist-switcher" role="tablist" aria-label="Preview Employment history styles">
          {VARIANT_LABELS.map((v) => (
            <button
              key={v.id}
              type="button"
              role="tab"
              aria-selected={variant === v.id}
              onClick={() => setVariant(v.id)}
              className={`rs-hist-switch-btn${variant === v.id ? ' is-active' : ''}`}
            >
              <span>0{v.id}</span>
              <span className="rs-hist-switch-name">{v.name}</span>
            </button>
          ))}
        </div>
        <span className="rs-range">2023 – Present</span>
      </div>
    </div>
  );
}
