import { useCallback, useEffect, useRef, useState } from 'react';
import {
  GUITAR_CHORDS,
  playMutedThud,
  playSuccessFlourish,
  playWoodTap,
  primeGuitarAudio,
  strumGuitarChord,
} from '../utils/guitarAudio';
import { SOFTWARE_TOOLS } from './SoftwareIcons';

type GameMode = 'free' | 'song' | 'simon' | 'loop' | 'rush' | 'ear';

interface SongPreset {
  id: string;
  title: string;
  steps: number[];
}

const SONG_PRESETS: SongPreset[] = [
  { id: 'stand', title: 'Stand By Me', steps: [0, 1, 2, 3, 0, 1, 2, 3] },
  { id: 'wonder', title: 'Wonderwall', steps: [1, 0, 3, 10, 1, 0, 3, 10] },
  { id: 'indie', title: 'Indie Ballad', steps: [4, 5, 2, 0, 4, 5, 2, 0] },
  { id: 'sunset', title: 'Sunset Chill', steps: [0, 10, 1, 3, 11] },
];

// Musical subset for Simon & Ear modes so random sequences always sound great
const SIMON_POOL = [0, 1, 2, 3, 4, 5, 10, 11];
const RUSH_RIFF = [0, 1, 2, 3, 0, 10, 1, 3, 4, 5, 2, 0];

const MODE_TABS: { id: GameMode; num?: string; label: string }[] = [
  { id: 'free', label: 'Free' },
  { id: 'song', num: '01', label: 'Song' },
  { id: 'simon', num: '02', label: 'Simon' },
  { id: 'loop', num: '03', label: 'Loop' },
  { id: 'rush', num: '04', label: 'Rush' },
  { id: 'ear', num: '05', label: 'Ear' },
];

interface RushNote {
  id: number;
  chordIdx: number;
  targetMs: number;
  result: 'pending' | 'perfect' | 'good' | 'miss';
}

function getChordFamily(symbol: string): string {
  if (symbol.includes('add9') || symbol.includes('maj7')) return 'Extended (add9 / maj7)';
  if (symbol.endsWith('m')) return 'Minor chord';
  return 'Major chord';
}

export function SoftwareGuitarArcade() {
  const [mode, setMode] = useState<GameMode>('free');
  const [pluckedIdx, setPluckedIdx] = useState<number | null>(null);
  const [flashGoodIdx, setFlashGoodIdx] = useState<number | null>(null);
  const [flashWrongIdx, setFlashWrongIdx] = useState<number | null>(null);

  // 01 · Follow the Song
  const [songIdx, setSongIdx] = useState(0);
  const [songStep, setSongStep] = useState(0);
  const [songDone, setSongDone] = useState(false);

  // 02 · Simon Strums
  const [simonSeq, setSimonSeq] = useState<number[]>([]);
  const [simonPhase, setSimonPhase] = useState<'idle' | 'showing' | 'input' | 'over'>('idle');
  const [simonStep, setSimonStep] = useState(0);
  const [simonLitIdx, setSimonLitIdx] = useState<number | null>(null);
  const [simonBest, setSimonBest] = useState(0);

  // 03 · 4-Bar Loop Pedal
  const [loopSlots, setLoopSlots] = useState<(number | null)[]>([null, null, null, null]);
  const [loopRecording, setLoopRecording] = useState(true);
  const [loopPlaying, setLoopPlaying] = useState(false);
  const [loopStep, setLoopStep] = useState<number | null>(null);
  const [loopBpm, setLoopBpm] = useState<85 | 105>(85);

  // 04 · Chord Rhythm Rush
  const [rushState, setRushState] = useState<'idle' | 'playing' | 'done'>('idle');
  const [rushNotes, setRushNotes] = useState<RushNote[]>([]);
  const [rushNowMs, setRushNowMs] = useState(0);
  const [rushScore, setRushScore] = useState(0);
  const [rushCombo, setRushCombo] = useState(0);
  const [rushMaxCombo, setRushMaxCombo] = useState(0);
  const [rushBanner, setRushBanner] = useState<string>('');

  // 05 · Blind Ear-Test
  const [earTarget, setEarTarget] = useState<number>(() => SIMON_POOL[0]);
  const [earStreak, setEarStreak] = useState(0);
  const [earStatus, setEarStatus] = useState<string>('Press Listen, then click the matching chord');
  const [earShowHint, setEarShowHint] = useState(false);

  const timersRef = useRef<number[]>([]);
  const rushRafRef = useRef<number | null>(null);
  const rushStartRef = useRef<number>(0);
  const rushNotesRef = useRef<RushNote[]>([]);
  const loopSlotsRef = useRef<(number | null)[]>(loopSlots);

  useEffect(() => {
    loopSlotsRef.current = loopSlots;
  }, [loopSlots]);

  useEffect(() => {
    primeGuitarAudio();
  }, []);

  const clearAllTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
    if (rushRafRef.current !== null) {
      window.cancelAnimationFrame(rushRafRef.current);
      rushRafRef.current = null;
    }
  }, []);

  const schedule = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  const triggerPluckAnim = useCallback((idx: number) => {
    setPluckedIdx(null);
    window.requestAnimationFrame(() => setPluckedIdx(idx));
  }, []);

  const flashGood = useCallback(
    (idx: number) => {
      setFlashGoodIdx(idx);
      schedule(() => setFlashGoodIdx((cur) => (cur === idx ? null : cur)), 420);
    },
    [schedule],
  );

  const flashWrong = useCallback(
    (idx: number) => {
      setFlashWrongIdx(idx);
      schedule(() => setFlashWrongIdx((cur) => (cur === idx ? null : cur)), 380);
    },
    [schedule],
  );

  // === Mode 02: Simon Playback Helper ===
  const playSimonSequence = useCallback(
    (seq: number[]) => {
      clearAllTimers();
      setSimonPhase('showing');
      setSimonStep(0);
      seq.forEach((chordIdx, i) => {
        schedule(() => {
          setSimonLitIdx(chordIdx);
          strumGuitarChord(chordIdx);
          triggerPluckAnim(chordIdx);
          schedule(() => {
            setSimonLitIdx((cur) => (cur === chordIdx ? null : cur));
          }, 420);
        }, 380 + i * 680);
      });
      schedule(() => {
        setSimonLitIdx(null);
        setSimonPhase('input');
      }, 380 + seq.length * 680 + 120);
    },
    [clearAllTimers, schedule, triggerPluckAnim],
  );

  const startSimonGame = useCallback(() => {
    const first = [
      SIMON_POOL[Math.floor(Math.random() * SIMON_POOL.length)],
      SIMON_POOL[Math.floor(Math.random() * SIMON_POOL.length)],
    ];
    setSimonSeq(first);
    playSimonSequence(first);
  }, [playSimonSequence]);

  // === Mode 03: Loop Pedal Interval ===
  useEffect(() => {
    if (mode !== 'loop' || !loopPlaying) {
      setLoopStep(null);
      return;
    }
    const beatMs = Math.round((60 / (loopBpm === 105 ? 105 : 85)) * 1000 * 2); // 1 chord per 2 beats
    let step = 0;

    const tick = () => {
      const slots = loopSlotsRef.current;
      const chordIdx = slots[step];
      setLoopStep(step);
      playWoodTap(step === 0);
      if (chordIdx !== null) {
        strumGuitarChord(chordIdx);
        triggerPluckAnim(chordIdx);
      }
      step = (step + 1) % 4;
    };

    tick();
    const id = window.setInterval(tick, beatMs);
    return () => window.clearInterval(id);
  }, [mode, loopPlaying, loopBpm, triggerPluckAnim]);

  // === Mode 04: Rhythm Rush Engine ===
  const startRushGame = useCallback(() => {
    clearAllTimers();
    const spacingMs = 1350;
    const leadInMs = 1900;
    const notes: RushNote[] = RUSH_RIFF.map((chordIdx, i) => ({
      id: i,
      chordIdx,
      targetMs: leadInMs + i * spacingMs,
      result: 'pending',
    }));
    rushNotesRef.current = notes;
    setRushNotes(notes);
    setRushScore(0);
    setRushCombo(0);
    setRushMaxCombo(0);
    setRushBanner('Get ready…');
    setRushNowMs(0);
    setRushState('playing');
    rushStartRef.current = performance.now();

    let lastBeatIdx = -1;
    const loop = (now: number) => {
      const elapsed = now - rushStartRef.current;
      setRushNowMs(elapsed);

      // Soft wood metronome pulse on each chord beat
      const beatIdx = Math.floor((elapsed - (leadInMs - spacingMs)) / spacingMs);
      if (beatIdx >= 0 && beatIdx !== lastBeatIdx && beatIdx <= notes.length) {
        lastBeatIdx = beatIdx;
        playWoodTap(beatIdx % 4 === 0);
      }

      // Mark missed notes past the hit window (+310ms)
      let changed = false;
      const current = rushNotesRef.current;
      for (let i = 0; i < current.length; i++) {
        if (current[i].result === 'pending' && elapsed > current[i].targetMs + 310) {
          current[i] = { ...current[i], result: 'miss' };
          changed = true;
        }
      }
      if (changed) {
        setRushNotes([...current]);
        setRushCombo(0);
        setRushBanner('Miss');
      }

      const endMs = notes[notes.length - 1].targetMs + 750;
      if (elapsed >= endMs) {
        setRushState('done');
        playSuccessFlourish();
        rushRafRef.current = null;
        return;
      }
      rushRafRef.current = window.requestAnimationFrame(loop);
    };

    rushRafRef.current = window.requestAnimationFrame(loop);
  }, [clearAllTimers]);

  // === Mode 05: Blind Ear Helper ===
  const pickNextEarChord = useCallback(
    (autoPlay = true, excludeIdx?: number) => {
      const pool = SIMON_POOL.filter((i) => i !== excludeIdx);
      const next = pool[Math.floor(Math.random() * pool.length)];
      setEarTarget(next);
      setEarShowHint(false);
      setEarStatus('Listen closely & click the matching chord');
      if (autoPlay) {
        schedule(() => strumGuitarChord(next), 180);
      }
    },
    [schedule],
  );

  // Reset cleanly on mode switch
  const handleSelectMode = (nextMode: GameMode) => {
    clearAllTimers();
    setLoopPlaying(false);
    setLoopStep(null);
    setSimonLitIdx(null);
    setFlashGoodIdx(null);
    setFlashWrongIdx(null);
    setMode(nextMode);

    if (nextMode === 'song') {
      setSongStep(0);
      setSongDone(false);
    } else if (nextMode === 'simon') {
      setSimonPhase('idle');
      setSimonSeq([]);
      setSimonStep(0);
    } else if (nextMode === 'loop') {
      setLoopRecording(true);
    } else if (nextMode === 'rush') {
      setRushState('idle');
      setRushNotes([]);
      setRushBanner('');
    } else if (nextMode === 'ear') {
      setEarStreak(0);
      pickNextEarChord(true);
    }
  };

  useEffect(() => {
    return () => clearAllTimers();
  }, [clearAllTimers]);

  // === Chip Interactions ===
  const handleChipHover = (idx: number) => {
    // Only auto-strum on hover in Free Play so gameplay isn't accidentally triggered by passing cursor
    if (mode !== 'free') return;
    strumGuitarChord(idx);
    triggerPluckAnim(idx);
  };

  const handleChipClick = (idx: number) => {
    if (mode === 'free') {
      strumGuitarChord(idx);
      triggerPluckAnim(idx);
      return;
    }

    if (mode === 'song') {
      const song = SONG_PRESETS[songIdx];
      if (songDone) {
        strumGuitarChord(idx);
        triggerPluckAnim(idx);
        return;
      }
      const expected = song.steps[songStep];
      if (idx === expected) {
        strumGuitarChord(idx);
        triggerPluckAnim(idx);
        flashGood(idx);
        if (songStep + 1 >= song.steps.length) {
          setSongStep(song.steps.length);
          setSongDone(true);
          schedule(() => playSuccessFlourish(), 460);
        } else {
          setSongStep(songStep + 1);
        }
      } else {
        playMutedThud();
        flashWrong(idx);
      }
      return;
    }

    if (mode === 'simon') {
      if (simonPhase !== 'input') return;
      const expected = simonSeq[simonStep];
      if (idx === expected) {
        strumGuitarChord(idx);
        triggerPluckAnim(idx);
        flashGood(idx);
        if (simonStep + 1 >= simonSeq.length) {
          const clearedRound = simonSeq.length - 1;
          setSimonBest((b) => Math.max(b, clearedRound));
          const nextChord = SIMON_POOL[Math.floor(Math.random() * SIMON_POOL.length)];
          const nextSeq = [...simonSeq, nextChord];
          setSimonSeq(nextSeq);
          setSimonPhase('showing');
          schedule(() => playSimonSequence(nextSeq), 620);
        } else {
          setSimonStep(simonStep + 1);
        }
      } else {
        playMutedThud();
        flashWrong(idx);
        setSimonPhase('over');
      }
      return;
    }

    if (mode === 'loop') {
      strumGuitarChord(idx);
      triggerPluckAnim(idx);
      if (loopRecording) {
        const nextEmpty = loopSlots.findIndex((s) => s === null);
        if (nextEmpty !== -1) {
          const updated = [...loopSlots];
          updated[nextEmpty] = idx;
          setLoopSlots(updated);
          if (nextEmpty === 3) {
            setLoopRecording(false);
            setLoopPlaying(true);
          }
        }
      }
      return;
    }

    if (mode === 'rush') {
      if (rushState !== 'playing') {
        strumGuitarChord(idx);
        triggerPluckAnim(idx);
        return;
      }
      const elapsed = performance.now() - rushStartRef.current;
      const current = rushNotesRef.current;
      // Find the earliest pending note matching this chord within ±310ms
      const matchIndex = current.findIndex(
        (n) => n.result === 'pending' && n.chordIdx === idx && Math.abs(elapsed - n.targetMs) <= 310,
      );
      if (matchIndex !== -1) {
        const diff = Math.abs(elapsed - current[matchIndex].targetMs);
        const isPerfect = diff <= 155;
        current[matchIndex] = { ...current[matchIndex], result: isPerfect ? 'perfect' : 'good' };
        setRushNotes([...current]);
        strumGuitarChord(idx);
        triggerPluckAnim(idx);
        flashGood(idx);
        setRushScore((s) => s + (isPerfect ? 100 : 50));
        setRushCombo((c) => {
          const next = c + 1;
          setRushMaxCombo((m) => Math.max(m, next));
          return next;
        });
        setRushBanner(isPerfect ? 'PERFECT +100' : 'GOOD +50');
      } else {
        playMutedThud();
        flashWrong(idx);
        setRushCombo(0);
        setRushBanner('Off beat');
      }
      return;
    }

    if (mode === 'ear') {
      if (idx === earTarget) {
        strumGuitarChord(idx);
        triggerPluckAnim(idx);
        flashGood(idx);
        const chord = GUITAR_CHORDS[idx];
        const tool = SOFTWARE_TOOLS[idx];
        setEarStreak((s) => s + 1);
        setEarStatus(`Spot on — ${chord.symbol} (${tool.shortName})!`);
        schedule(() => pickNextEarChord(true, idx), 1150);
      } else {
        playMutedThud();
        flashWrong(idx);
        const targetChord = GUITAR_CHORDS[earTarget];
        setEarStreak(0);
        setEarStatus(`Not quite — listen for a ${getChordFamily(targetChord.symbol)}`);
      }
    }
  };

  // Compute which chip should currently glow as target/active
  const activeSong = SONG_PRESETS[songIdx];
  const songTargetIdx = mode === 'song' && !songDone ? activeSong.steps[songStep] : null;
  const loopActiveIdx =
    mode === 'loop' && loopPlaying && loopStep !== null ? loopSlots[loopStep] : null;

  // Upcoming Rush target chip hint when a note is within 520ms of the strum line
  const rushTargetIdx =
    mode === 'rush' && rushState === 'playing'
      ? (rushNotes.find(
          (n) =>
            n.result === 'pending' &&
            n.targetMs - rushNowMs <= 520 &&
            rushNowMs - n.targetMs <= 260,
        )?.chordIdx ?? null)
      : null;

  const rushHits = rushNotes.filter((n) => n.result === 'perfect' || n.result === 'good').length;
  const rushAccuracy =
    rushNotes.length > 0 ? Math.round((rushHits / rushNotes.length) * 100) : 0;

  return (
    <section className="rs-tools">
      <div className="rs-tools-head">
        <h2>Software expertise</h2>
        <div role="tablist" aria-label="Guitar mini-games preview" className="rs-game-tabs">
          {MODE_TABS.map((tab) => {
            const active = mode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleSelectMode(tab.id)}
                className={`rs-game-tab${active ? ' is-active' : ''}`}
              >
                {tab.num && <span className="rs-game-num">{tab.num}</span>}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Compact Interactive Game HUD (only visible when modes 01–05 are selected) */}
      {mode === 'song' && (
        <div className="rs-game-hud">
          <div className="rs-hud-row">
            <div className="rs-hud-pills">
              {SONG_PRESETS.map((preset, i) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => {
                    setSongIdx(i);
                    setSongStep(0);
                    setSongDone(false);
                  }}
                  className={`rs-hud-chip${songIdx === i ? ' is-active' : ''}`}
                >
                  {preset.title}
                </button>
              ))}
            </div>
            {songDone && (
              <button
                type="button"
                onClick={() => {
                  setSongStep(0);
                  setSongDone(false);
                }}
                className="rs-hud-action"
              >
                Replay ↻
              </button>
            )}
          </div>
          <div className="rs-song-track">
            {activeSong.steps.map((cIdx, stepI) => {
              const chord = GUITAR_CHORDS[cIdx];
              const state =
                stepI < songStep ? 'is-done' : stepI === songStep && !songDone ? 'is-now' : '';
              return (
                <span key={`${cIdx}-${stepI}`} className={`rs-song-dot ${state}`}>
                  {chord.symbol}
                </span>
              );
            })}
            <span className="rs-hud-status">
              {songDone
                ? 'Song complete ✦'
                : `Click ${SOFTWARE_TOOLS[activeSong.steps[songStep]].shortName} (${GUITAR_CHORDS[activeSong.steps[songStep]].symbol})`}
            </span>
          </div>
        </div>
      )}

      {mode === 'simon' && (
        <div className="rs-game-hud">
          <div className="rs-hud-row">
            <span className="rs-hud-status">
              {simonPhase === 'idle' && 'Watch the chord sequence, then click it back'}
              {simonPhase === 'showing' && `Round ${Math.max(1, simonSeq.length - 1)} · Watch & listen…`}
              {simonPhase === 'input' &&
                `Your turn (${simonStep}/${simonSeq.length}) · Best: ${simonBest}`}
              {simonPhase === 'over' &&
                `Missed on Round ${Math.max(1, simonSeq.length - 1)} · Best: ${simonBest}`}
            </span>
            <button type="button" onClick={startSimonGame} className="rs-hud-action">
              {simonPhase === 'idle' ? '▶ Start' : '↻ Restart'}
            </button>
          </div>
        </div>
      )}

      {mode === 'loop' && (
        <div className="rs-game-hud">
          <div className="rs-hud-row">
            <div className="rs-loop-slots">
              {loopSlots.map((slot, i) => (
                <span
                  key={i}
                  className={`rs-loop-slot${loopStep === i ? ' is-playing' : ''}${slot !== null ? ' is-filled' : ''}`}
                >
                  {slot !== null ? GUITAR_CHORDS[slot].symbol : i + 1}
                </span>
              ))}
            </div>
            <div className="rs-hud-pills">
              <button
                type="button"
                onClick={() => {
                  setLoopPlaying(false);
                  setLoopRecording(true);
                  setLoopSlots([null, null, null, null]);
                }}
                className={`rs-hud-chip${loopRecording ? ' is-rec' : ''}`}
              >
                ● Rec
              </button>
              <button
                type="button"
                disabled={loopSlots.every((s) => s === null)}
                onClick={() => {
                  setLoopRecording(false);
                  setLoopPlaying((p) => !p);
                }}
                className="rs-hud-action"
              >
                {loopPlaying ? '❚❚ Stop' : '▶ Loop'}
              </button>
              <button
                type="button"
                onClick={() => setLoopBpm((b) => (b === 85 ? 105 : 85))}
                className="rs-hud-chip"
                title="Toggle tempo"
              >
                {loopBpm} BPM
              </button>
            </div>
          </div>
        </div>
      )}

      {mode === 'rush' && (
        <div className="rs-game-hud">
          <div className="rs-hud-row">
            <span className="rs-hud-status">
              {rushState === 'idle' && 'Hit the matching software button as each chord hits the line'}
              {rushState === 'playing' &&
                `Score ${rushScore} · Combo ×${rushCombo}${rushBanner ? ` · ${rushBanner}` : ''}`}
              {rushState === 'done' &&
                `Finished! Score ${rushScore} · Accuracy ${rushAccuracy}% · Max ×${rushMaxCombo}`}
            </span>
            <button type="button" onClick={startRushGame} className="rs-hud-action">
              {rushState === 'playing' ? '↻ Restart' : '▶ Start Rush'}
            </button>
          </div>
          <div className="rs-rush-lane" aria-hidden="true">
            <div className="rs-rush-hitline">
              <span>STRUM</span>
            </div>
            {rushNotes.map((n) => {
              const dt = n.targetMs - rushNowMs; // ms until hitline
              // Map dt: 0ms => 18%, +2200ms => 104%, -500ms => -4%
              const leftPct = 18 + (dt / 2200) * 84;
              if (leftPct < -8 || leftPct > 106) return null;
              return (
                <span
                  key={n.id}
                  className={`rs-rush-pill is-${n.result}`}
                  style={{ left: `${leftPct}%` }}
                >
                  {GUITAR_CHORDS[n.chordIdx].symbol}
                </span>
              );
            })}
          </div>
        </div>
      )}

      {mode === 'ear' && (
        <div className="rs-game-hud">
          <div className="rs-hud-row">
            <span className="rs-hud-status">
              {earStatus} {earStreak > 0 ? `· Streak ${earStreak}` : ''}
            </span>
            <div className="rs-hud-pills">
              <button
                type="button"
                onClick={() => strumGuitarChord(earTarget)}
                className="rs-hud-action"
              >
                ♪ Replay
              </button>
              <button
                type="button"
                onClick={() => setEarShowHint(true)}
                className="rs-hud-chip"
              >
                {earShowHint ? getChordFamily(GUITAR_CHORDS[earTarget].symbol) : 'Hint'}
              </button>
              <button
                type="button"
                onClick={() => pickNextEarChord(true, earTarget)}
                className="rs-hud-chip"
              >
                Skip →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 12 Acoustic Guitar Chord Software Chips */}
      <ul className="rs-tools-icons">
        {SOFTWARE_TOOLS.map((tool, idx) => {
          const chord = GUITAR_CHORDS[idx % GUITAR_CHORDS.length];
          const isTarget =
            songTargetIdx === idx ||
            simonLitIdx === idx ||
            loopActiveIdx === idx ||
            rushTargetIdx === idx;
          const isGood = flashGoodIdx === idx;
          const isWrong = flashWrongIdx === idx;

          return (
            <li
              key={tool.id}
              onMouseEnter={() => handleChipHover(idx)}
              onPointerDown={() => handleChipClick(idx)}
              className={`rs-tool-chip${pluckedIdx === idx ? ' is-plucked' : ''}${
                isTarget ? ' is-target' : ''
              }${isGood ? ' is-good' : ''}${isWrong ? ' is-wrong' : ''}`}
              title={`${tool.name} — ${chord.fullName} chord (${mode === 'free' ? 'hover or click' : 'click'} to strum)`}
              style={{ ['--tool-glow' as string]: tool.glow }}
            >
              <span className="rs-tool-icon" aria-hidden="true">
                {tool.renderIcon()}
              </span>
              <span className="rs-tool-label">{tool.shortName}</span>
              <span className="rs-tool-note">{chord.symbol}</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
