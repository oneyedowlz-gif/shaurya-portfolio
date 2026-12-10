import { useCallback, useEffect, useRef, useState } from 'react';

/** Translucent textbook highlighter smoothly sweeping across "Education" */
export function EducationHeading() {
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
    <div className="rs-head">
      <h2 className="rs-edu-heading">
        <span
          onMouseEnter={replay}
          className="rs-edu-highlight-wrap"
          title="Hover to re-highlight Education"
        >
          <span key={cycle} className="rs-edu-highlight-bar" aria-hidden="true" />
          <span className="rs-edu-word">Education</span>
        </span>
      </h2>
      <span className="rs-range">2020 – 2024</span>
    </div>
  );
}
