import { useCallback, useEffect, useRef, useState } from 'react';
import {
  playMutedThud,
  pluckSpiderNote,
  primeGuitarAudio,
  SPIDER_NOTES,
  SPIDERMAN_SONG,
  strumAmFinale,
} from '../utils/guitarAudio';
import { SOFTWARE_TOOLS } from './SoftwareIcons';

type SpiderMode = 'free' | 'auto' | 'guide';

export function SpiderManGuitarSection() {
  const [mode, setMode] = useState<SpiderMode>('free');
  const [stepIdx, setStepIdx] = useState<number>(0);
  const [activeNoteIdx, setActiveNoteIdx] = useState<number | null>(null);
  const [pluckedIdx, setPluckedIdx] = useState<number | null>(null);
  const [wrongIdx, setWrongIdx] = useState<number | null>(null);
  const [finished, setFinished] = useState(false);

  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    primeGuitarAudio();
  }, []);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  const triggerPluck = useCallback((idx: number) => {
    setPluckedIdx(null);
    window.requestAnimationFrame(() => setPluckedIdx(idx));
  }, []);

  const stopAll = useCallback(() => {
    clearTimers();
    setMode('free');
    setActiveNoteIdx(null);
    setWrongIdx(null);
    setStepIdx(0);
    setFinished(false);
  }, [clearTimers]);

  const startAutoPlay = useCallback(() => {
    clearTimers();
    if (mode === 'auto') {
      stopAll();
      return;
    }
    setMode('auto');
    setFinished(false);
    setWrongIdx(null);

    let offsetMs = 80;
    SPIDERMAN_SONG.forEach((step, idx) => {
      const id = window.setTimeout(() => {
        setStepIdx(idx);
        setActiveNoteIdx(step.noteIdx);
        pluckSpiderNote(step.noteIdx, step.bassHz);
        triggerPluck(step.noteIdx);
      }, offsetMs);
      timersRef.current.push(id);
      offsetMs += step.durationMs;
    });

    // Final iconic A Minor chord resolution
    const finaleId = window.setTimeout(() => {
      strumAmFinale();
      setActiveNoteIdx(null);
      setFinished(true);
    }, offsetMs - 80);
    timersRef.current.push(finaleId);

    const endId = window.setTimeout(() => {
      setMode('free');
      setFinished(false);
      setStepIdx(0);
    }, offsetMs + 1400);
    timersRef.current.push(endId);
  }, [clearTimers, mode, stopAll, triggerPluck]);

  const togglePlayAlong = useCallback(() => {
    clearTimers();
    if (mode === 'guide') {
      stopAll();
      return;
    }
    setMode('guide');
    setStepIdx(0);
    setFinished(false);
    setWrongIdx(null);
    setActiveNoteIdx(SPIDERMAN_SONG[0].noteIdx);
  }, [clearTimers, mode, stopAll]);

  const handleChipHover = (idx: number) => {
    if (mode !== 'free') return;
    pluckSpiderNote(idx);
    triggerPluck(idx);
  };

  const handleChipClick = (idx: number) => {
    if (mode === 'free') {
      pluckSpiderNote(idx);
      triggerPluck(idx);
      return;
    }

    if (mode === 'auto') {
      // Allow jumping in manually anytime during auto-play
      pluckSpiderNote(idx);
      triggerPluck(idx);
      return;
    }

    // Play Along guided mode
    if (finished) {
      pluckSpiderNote(idx);
      triggerPluck(idx);
      return;
    }

    const currentStep = SPIDERMAN_SONG[stepIdx];
    if (idx === currentStep.noteIdx) {
      pluckSpiderNote(idx, currentStep.bassHz);
      triggerPluck(idx);
      setWrongIdx(null);

      if (stepIdx + 1 >= SPIDERMAN_SONG.length) {
        setFinished(true);
        setActiveNoteIdx(null);
        const id = window.setTimeout(() => strumAmFinale(), 320);
        timersRef.current.push(id);
      } else {
        const next = stepIdx + 1;
        setStepIdx(next);
        setActiveNoteIdx(SPIDERMAN_SONG[next].noteIdx);
      }
    } else {
      playMutedThud();
      setWrongIdx(idx);
      const id = window.setTimeout(() => {
        setWrongIdx((cur) => (cur === idx ? null : cur));
      }, 320);
      timersRef.current.push(id);
    }
  };

  const currentStep = SPIDERMAN_SONG[Math.min(stepIdx, SPIDERMAN_SONG.length - 1)];
  const progressPct = finished
    ? 100
    : Math.round(((mode === 'guide' ? stepIdx : stepIdx + 1) / SPIDERMAN_SONG.length) * 100);

  return (
    <section className="rs-tools">
      <div className="rs-tools-head">
        <h2>Software expertise</h2>
        <div className="rs-spider-controls" aria-label="Spider-Man acoustic theme controls">
          <button
            type="button"
            onClick={startAutoPlay}
            aria-pressed={mode === 'auto'}
            className={`rs-spider-btn${mode === 'auto' ? ' is-playing' : ''}`}
            title="Auto-play the classic Spider-Man Theme on the software guitar buttons"
          >
            <svg viewBox="0 0 24 24" className="rs-spider-ico" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
              <circle cx="12" cy="11" r="3" fill="currentColor" stroke="none" />
              <circle cx="12" cy="16" r="2.2" fill="currentColor" stroke="none" />
              <path d="M9 10 5 7M15 10l4-3M9 12H4M15 12h5M9.5 14 5.5 17M14.5 14l4 3M10 16.5 7 20M14 16.5l3 3.5" strokeLinecap="round" />
            </svg>
            <span>{mode === 'auto' ? '❚❚ Stop' : '▶ Spider-Man'}</span>
          </button>
          <button
            type="button"
            onClick={togglePlayAlong}
            aria-pressed={mode === 'guide'}
            className={`rs-spider-btn rs-spider-guide${mode === 'guide' ? ' is-active' : ''}`}
            title="Play the Spider-Man Theme yourself by clicking each lit button"
          >
            <span>{mode === 'guide' ? '✕ Exit Guide' : 'Play Along'}</span>
          </button>
        </div>
      </div>

      {/* Slim Spider-Man Lyric & Progress Strip (only visible when Auto-Play or Play Along is active) */}
      {mode !== 'free' && (
        <div className="rs-spider-ribbon">
          <div className="rs-spider-ribbon-top">
            <span className="rs-spider-lyric">
              {finished ? (
                <strong>Here comes the Spider-Man!</strong>
              ) : (
                <>
                  <span className="rs-spider-syllable">{currentStep.syllable}</span>
                  <span className="rs-spider-line">{currentStep.line}</span>
                </>
              )}
            </span>
            <span className="rs-spider-meta">
              {finished ? (
                <button
                  type="button"
                  onClick={() => {
                    if (mode === 'guide') {
                      setStepIdx(0);
                      setFinished(false);
                      setActiveNoteIdx(SPIDERMAN_SONG[0].noteIdx);
                    } else {
                      startAutoPlay();
                    }
                  }}
                  className="rs-spider-replay"
                >
                  Replay ↻
                </button>
              ) : mode === 'guide' ? (
                `Click ${SOFTWARE_TOOLS[currentStep.noteIdx].shortName} (${SPIDER_NOTES[currentStep.noteIdx].symbol})`
              ) : (
                `${stepIdx + 1}/${SPIDERMAN_SONG.length}`
              )}
            </span>
          </div>
          <div className="rs-spider-bar">
            <span style={{ width: `${progressPct}%` }} />
          </div>
        </div>
      )}

      {/* 12 Spider-Man Acoustic Guitar Software Chips */}
      <ul className="rs-tools-icons">
        {SOFTWARE_TOOLS.map((tool, idx) => {
          const note = SPIDER_NOTES[idx % SPIDER_NOTES.length];
          const isLit = activeNoteIdx === idx;
          const isWrong = wrongIdx === idx;

          return (
            <li
              key={tool.id}
              onMouseEnter={() => handleChipHover(idx)}
              onPointerDown={() => handleChipClick(idx)}
              className={`rs-tool-chip${pluckedIdx === idx ? ' is-plucked' : ''}${
                isLit ? ' is-spider-lit' : ''
              }${isWrong ? ' is-wrong' : ''}`}
              title={`${tool.name} (${note.symbol}) — ${mode === 'guide' ? 'click when lit' : 'hover or click to pluck'}`}
              style={{ ['--tool-glow' as string]: tool.glow }}
            >
              <span className="rs-tool-icon" aria-hidden="true">
                {tool.renderIcon()}
              </span>
              <span className="rs-tool-label">{tool.shortName}</span>
              <span className="rs-tool-note">{note.symbol}</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
