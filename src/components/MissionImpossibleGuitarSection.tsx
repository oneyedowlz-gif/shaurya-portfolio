import { useCallback, useEffect, useRef, useState } from 'react';
import {
  MISSION_NOTES,
  MISSION_SONG,
  playMutedThud,
  pluckMissionNote,
  primeGuitarAudio,
  strumGmFinale,
} from '../utils/guitarAudio';
import { SOFTWARE_TOOLS } from './SoftwareIcons';

type MissionMode = 'free' | 'auto' | 'guide';

export function MissionImpossibleGuitarSection() {
  const [mode, setMode] = useState<MissionMode>('free');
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
    MISSION_SONG.forEach((step, idx) => {
      const id = window.setTimeout(() => {
        setStepIdx(idx);
        setActiveNoteIdx(step.noteIdx);
        pluckMissionNote(step.noteIdx, step.bassHz, Boolean(step.percAccent));
        triggerPluck(step.noteIdx);
      }, offsetMs);
      timersRef.current.push(id);
      offsetMs += step.durationMs;
    });

    // Dramatic final G Minor spy chord stab
    const finaleId = window.setTimeout(() => {
      strumGmFinale();
      setActiveNoteIdx(null);
      setFinished(true);
    }, offsetMs - 60);
    timersRef.current.push(finaleId);

    const endId = window.setTimeout(() => {
      setMode('free');
      setFinished(false);
      setStepIdx(0);
    }, offsetMs + 1500);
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
    setActiveNoteIdx(MISSION_SONG[0].noteIdx);
  }, [clearTimers, mode, stopAll]);

  const handleChipHover = (idx: number) => {
    if (mode !== 'free') return;
    pluckMissionNote(idx);
    triggerPluck(idx);
  };

  const handleChipClick = (idx: number) => {
    if (mode === 'free' || mode === 'auto') {
      pluckMissionNote(idx);
      triggerPluck(idx);
      return;
    }

    // Play Along guided mode
    if (finished) {
      pluckMissionNote(idx);
      triggerPluck(idx);
      return;
    }

    const currentStep = MISSION_SONG[stepIdx];
    if (idx === currentStep.noteIdx) {
      pluckMissionNote(idx, currentStep.bassHz, Boolean(currentStep.percAccent));
      triggerPluck(idx);
      setWrongIdx(null);

      if (stepIdx + 1 >= MISSION_SONG.length) {
        setFinished(true);
        setActiveNoteIdx(null);
        const id = window.setTimeout(() => strumGmFinale(), 280);
        timersRef.current.push(id);
      } else {
        const next = stepIdx + 1;
        setStepIdx(next);
        setActiveNoteIdx(MISSION_SONG[next].noteIdx);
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

  const currentStep = MISSION_SONG[Math.min(stepIdx, MISSION_SONG.length - 1)];
  const progressPct = finished
    ? 100
    : Math.round(((mode === 'guide' ? stepIdx : stepIdx + 1) / MISSION_SONG.length) * 100);

  return (
    <section className="rs-tools">
      <div className="rs-tools-head">
        <h2>Software expertise</h2>
        <div className="rs-mission-controls" aria-label="Mission: Impossible theme controls">
          <button
            type="button"
            onClick={startAutoPlay}
            aria-pressed={mode === 'auto'}
            className={`rs-mission-btn${mode === 'auto' ? ' is-playing' : ''}`}
            title="Auto-play the classic Mission: Impossible 5/4 Theme on the software guitar buttons"
          >
            <svg viewBox="0 0 24 24" className="rs-mission-ico" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
              <circle cx="12" cy="12" r="7.5" />
              <circle cx="12" cy="12" r="2.2" fill="currentColor" stroke="none" />
              <path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3" strokeLinecap="round" />
            </svg>
            <span>{mode === 'auto' ? '❚❚ Stop' : '▶ Mission: Impossible'}</span>
          </button>
          <button
            type="button"
            onClick={togglePlayAlong}
            aria-pressed={mode === 'guide'}
            className={`rs-mission-btn${mode === 'guide' ? ' is-active' : ''}`}
            title="Play the Mission: Impossible Theme yourself by clicking each lit button"
          >
            <span>{mode === 'guide' ? '✕ Exit Guide' : 'Play Along'}</span>
          </button>
        </div>
      </div>

      {/* Slim Spy Fuse & Section Ribbon (only visible when Auto-Play or Play Along is active) */}
      {mode !== 'free' && (
        <div className="rs-mission-ribbon">
          <div className="rs-mission-ribbon-top">
            <span className="rs-mission-status">
              {finished ? (
                <strong>Mission Accomplished ✦</strong>
              ) : (
                <>
                  <span className="rs-mission-badge">{currentStep.tag}</span>
                  <span className="rs-mission-section">{currentStep.section}</span>
                </>
              )}
            </span>
            <span className="rs-mission-meta">
              {finished ? (
                <button
                  type="button"
                  onClick={() => {
                    if (mode === 'guide') {
                      setStepIdx(0);
                      setFinished(false);
                      setActiveNoteIdx(MISSION_SONG[0].noteIdx);
                    } else {
                      startAutoPlay();
                    }
                  }}
                  className="rs-mission-replay"
                >
                  Replay ↻
                </button>
              ) : mode === 'guide' ? (
                `Click ${SOFTWARE_TOOLS[currentStep.noteIdx].shortName} (${MISSION_NOTES[currentStep.noteIdx].symbol})`
              ) : (
                `${stepIdx + 1}/${MISSION_SONG.length}`
              )}
            </span>
          </div>
          <div className="rs-mission-fuse">
            <span style={{ width: `${progressPct}%` }} />
          </div>
        </div>
      )}

      {/* 12 Mission: Impossible Acoustic Guitar Software Chips */}
      <ul className="rs-tools-icons">
        {SOFTWARE_TOOLS.map((tool, idx) => {
          const note = MISSION_NOTES[idx % MISSION_NOTES.length];
          const isLit = activeNoteIdx === idx;
          const isWrong = wrongIdx === idx;

          return (
            <li
              key={tool.id}
              onMouseEnter={() => handleChipHover(idx)}
              onPointerDown={() => handleChipClick(idx)}
              className={`rs-tool-chip${pluckedIdx === idx ? ' is-plucked' : ''}${
                isLit ? ' is-mission-lit' : ''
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
