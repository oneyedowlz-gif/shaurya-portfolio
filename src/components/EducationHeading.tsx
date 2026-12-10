import { useCallback, useEffect, useRef, useState } from 'react';

type EducationVariant = 1 | 2 | 3 | 4;

const EDU_VARIANTS: { id: EducationVariant; name: string }[] = [
  { id: 1, name: 'Highlight' },
  { id: 2, name: 'Ink Line' },
  { id: 3, name: 'Grad Cap' },
  { id: 4, name: 'Notebook' },
];

/** Option 1: Translucent textbook highlighter smoothly sweeping across "Education" */
function HighlighterEducation() {
  const [cycle, setCycle] = useState(0);
  const loopRef = useRef<number | null>(null);

  const replay = useCallback(() => setCycle((c) => c + 1), []);

  useEffect(() => {
    loopRef.current = window.setInterval(replay, 5000);
    return () => {
      if (loopRef.current !== null) window.clearInterval(loopRef.current);
    };
  }, [replay]);

  return (
    <span
      onMouseEnter={replay}
      className="rs-edu-highlight-wrap"
      title="Hover to re-highlight Education"
    >
      <span key={cycle} className="rs-edu-highlight-bar" aria-hidden="true" />
      <span className="rs-edu-word">Education</span>
    </span>
  );
}

/** Option 2: Self-drawing cobalt-blue fountain pen / stylus double underline + tiny A+ check */
function InkUnderlineEducation() {
  const [cycle, setCycle] = useState(0);
  const loopRef = useRef<number | null>(null);

  const replay = useCallback(() => setCycle((c) => c + 1), []);

  useEffect(() => {
    loopRef.current = window.setInterval(replay, 5200);
    return () => {
      if (loopRef.current !== null) window.clearInterval(loopRef.current);
    };
  }, [replay]);

  return (
    <span
      onMouseEnter={replay}
      className="rs-edu-ink-wrap"
      title="Hover to re-draw ink sign-off"
    >
      <span className="rs-edu-word">Education</span>
      <svg
        key={cycle}
        className="rs-edu-ink-svg"
        viewBox="0 0 144 16"
        fill="none"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          d="M2 7.5C34 4.2 88 3.6 138 6.4"
          stroke="#273ff5"
          strokeWidth="2.1"
          strokeLinecap="round"
          className="rs-edu-ink-stroke1"
        />
        <path
          d="M14 12.6C52 10.2 98 10.4 128 11.8"
          stroke="rgba(39, 63, 245, 0.42)"
          strokeWidth="1.25"
          strokeLinecap="round"
          className="rs-edu-ink-stroke2"
        />
      </svg>
    </span>
  );
}

/** Option 3: Minimal black & cobalt-tassel graduation cap perched on "E" with joyful toss */
function GradCapEducation() {
  const [tossKey, setTossKey] = useState(0);
  const loopRef = useRef<number | null>(null);

  const triggerToss = useCallback(() => setTossKey((k) => k + 1), []);

  useEffect(() => {
    loopRef.current = window.setInterval(triggerToss, 4800);
    return () => {
      if (loopRef.current !== null) window.clearInterval(loopRef.current);
    };
  }, [triggerToss]);

  return (
    <span
      onMouseEnter={triggerToss}
      className="rs-edu-cap-wrap"
      title="Hover to toss graduation cap"
    >
      <span key={tossKey} className="rs-edu-cap-icon" aria-hidden="true">
        <svg width="24" height="18" viewBox="0 0 26 20" fill="none">
          {/* Mortarboard diamond top */}
          <path
            d="M13 2L24.5 7.2L13 12.4L1.5 7.2L13 2Z"
            fill="#111112"
            stroke="#111112"
            strokeWidth="1.1"
            strokeLinejoin="round"
          />
          {/* Cap skull base */}
          <path
            d="M6.2 9.8V13.8C6.2 15.6 9.3 17 13 17C16.7 17 19.8 15.6 19.8 13.8V9.8"
            fill="#111112"
          />
          {/* Signature cobalt tassel */}
          <path
            d="M13 7.2L22 10.2V16.4"
            stroke="#273ff5"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="22" cy="17.2" r="1.6" fill="#273ff5" />
        </svg>
      </span>
      <span className="rs-edu-word">Education</span>
    </span>
  );
}

/** Option 4: Minimal Swiss school-notebook ruled lines + delicate crimson margin tick */
function NotebookEducation() {
  return (
    <span className="rs-edu-notebook-wrap">
      <span className="rs-edu-notebook-margin" aria-hidden="true" />
      <span className="rs-edu-word">Education</span>
      <span className="rs-edu-notebook-rule-top" aria-hidden="true" />
      <span className="rs-edu-notebook-rule-bot" aria-hidden="true" />
    </span>
  );
}

export function EducationHeading() {
  const [variant, setVariant] = useState<EducationVariant>(1);

  return (
    <div className="rs-head rs-head-history">
      <h2 className="rs-edu-heading">
        {variant === 1 && <HighlighterEducation />}
        {variant === 2 && <InkUnderlineEducation />}
        {variant === 3 && <GradCapEducation />}
        {variant === 4 && <NotebookEducation />}
      </h2>

      <div className="rs-history-right">
        <div className="rs-hist-switcher" role="tablist" aria-label="Preview Education styles">
          {EDU_VARIANTS.map((v) => (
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
        <span className="rs-range">2020 – 2024</span>
      </div>
    </div>
  );
}
