import { useCallback, useEffect, useRef, useState } from 'react';

const TARGET_WORD = 'history';
const ANCIENT_POOL = ['Ι', 'Σ', 'Τ', 'Ο', 'Ρ', 'Ι', 'Α', 'Δ', 'Ω', 'Λ', 'Φ', 'Ξ'];

/** Crisp Ancient Greek Glyph -> Modern "history" Decipher Heading */
export function EmploymentHistoryHeading() {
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
    const initTimeout = window.setTimeout(runDecipher, 450);
    loopRef.current = window.setInterval(runDecipher, 5200);
    return () => {
      window.clearTimeout(initTimeout);
      if (timerRef.current !== null) window.clearInterval(timerRef.current);
      if (loopRef.current !== null) window.clearInterval(loopRef.current);
    };
  }, [runDecipher]);

  return (
    <div className="rs-head">
      <h2 className="rs-history-heading">
        <span>Employment</span>
        <span
          onMouseEnter={runDecipher}
          className="rs-hist-glyph-wrap"
          title="Hover to decipher history"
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
        </span>
      </h2>
      <span className="rs-range">2023 – Present</span>
    </div>
  );
}
