import { useEffect, useState } from 'react';
import { GUITAR_CHORDS, primeGuitarAudio, strumGuitarChord } from '../utils/guitarAudio';
import { ArtSelectBox } from './ArtSelectBox';
import { CreativeMacroDeck3D } from './CreativeMacroDeck3D';
import { EducationHeading } from './EducationHeading';
import { EmploymentHistoryHeading } from './EmploymentHistoryHeading';
import { OP1Synthesizer } from './OP1Synthesizer';
import { SOFTWARE_TOOLS } from './SoftwareIcons';
import './ResumeShowcase.css';

type HardwareMode = 'deck' | 'op1';
type LightPalette = 1 | 2 | 3 | 4;

const LIGHT_PALETTES: { id: LightPalette; num: string; label: string; dot: string }[] = [
  { id: 1, num: '01', label: 'Brand Cobalt', dot: '#273ff5' },
  { id: 2, num: '02', label: 'Warm Studio Gold', dot: '#e8a848' },
  { id: 3, num: '03', label: 'Ice Silver', dot: '#94a3b8' },
  { id: 4, num: '04', label: 'Pearl Shadow', dot: '#27272a' },
];

export function ResumeShowcase() {
  const [synthFocused, setSynthFocused] = useState(false);
  const [hardware, setHardware] = useState<HardwareMode>('deck');
  const [pluckedId, setPluckedId] = useState<string | null>(null);
  const [lightPalette, setLightPalette] = useState<LightPalette>(1);

  useEffect(() => {
    primeGuitarAudio();
  }, []);

  const handlePluckTool = (id: string, idx: number) => {
    strumGuitarChord(idx);
    setPluckedId(null);
    window.requestAnimationFrame(() => setPluckedId(id));
  };

  const toggleHardware = () => {
    setHardware((prev) => (prev === 'deck' ? 'op1' : 'deck'));
  };

  return (
    <section
      id="about"
      className={`resume-showcase rs-light-${lightPalette} relative min-h-[760px] scroll-mt-0 overflow-hidden border-t border-black/10 pt-20 pb-16 sm:pt-24 sm:pb-20`}
    >
      {/* Active 3D Hardware Model (15-Key AI & Creative Macro Deck <-> OP-1 Field Synth) */}
      {hardware === 'deck' ? (
        <CreativeMacroDeck3D
          focused={synthFocused}
          onToggleFocus={() => setSynthFocused((prev) => !prev)}
        />
      ) : (
        <OP1Synthesizer
          focused={synthFocused}
          onToggleFocus={() => setSynthFocused((prev) => !prev)}
        />
      )}

      {/* Left / Right Side Carousel Arrows when Hardware is Focused in Foreground */}
      {synthFocused && (
        <>
          <button
            type="button"
            onClick={toggleHardware}
            aria-label={
              hardware === 'deck'
                ? 'Switch to 3D OP-1 Synthesizer'
                : 'Switch to 3D AI Creative Deck'
            }
            title={
              hardware === 'deck'
                ? 'Switch to 3D OP-1 Synthesizer'
                : 'Switch to 3D AI Creative Deck'
            }
            className="absolute left-4 top-1/2 z-30 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/85 bg-white/75 text-[22px] text-[#0a0a0a] shadow-[0_8px_24px_rgba(15,23,42,0.14),inset_0_1.5px_1px_rgba(255,255,255,0.95)] ring-1 ring-black/8 backdrop-blur-xl transition-all duration-200 hover:scale-110 hover:bg-white sm:left-7"
          >
            &#8249;
          </button>
          <button
            type="button"
            onClick={toggleHardware}
            aria-label={
              hardware === 'deck'
                ? 'Switch to 3D OP-1 Synthesizer'
                : 'Switch to 3D AI Creative Deck'
            }
            title={
              hardware === 'deck'
                ? 'Switch to 3D OP-1 Synthesizer'
                : 'Switch to 3D AI Creative Deck'
            }
            className="absolute right-4 top-1/2 z-30 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/85 bg-white/75 text-[22px] text-[#0a0a0a] shadow-[0_8px_24px_rgba(15,23,42,0.14),inset_0_1.5px_1px_rgba(255,255,255,0.95)] ring-1 ring-black/8 backdrop-blur-xl transition-all duration-200 hover:scale-110 hover:bg-white sm:right-7"
          >
            &#8250;
          </button>
        </>
      )}

      {/* Floating Right-Side Corner Control Dock: Model Switch Arrow + Depth-Swap Play Button */}
      <div className="absolute right-5 bottom-6 z-30 flex items-center gap-2 sm:right-8 sm:bottom-8">
        <button
          type="button"
          onClick={toggleHardware}
          title={
            hardware === 'deck'
              ? 'Switch to 3D OP-1 Synthesizer'
              : 'Switch to 3D AI Creative Deck'
          }
          aria-label={
            hardware === 'deck'
              ? 'Switch to 3D OP-1 Synthesizer'
              : 'Switch to 3D AI Creative Deck'
          }
          className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full border border-white/85 bg-white/75 px-3.5 text-[12px] font-medium text-[#0a0a0a] shadow-[0_10px_28px_rgba(15,23,42,0.14),inset_0_1.5px_1px_rgba(255,255,255,0.95)] ring-1 ring-black/8 transition-all duration-200 hover:-translate-y-0.5 hover:bg-white"
          style={{
            WebkitBackdropFilter: 'blur(20px) saturate(180%)',
            backdropFilter: 'blur(20px) saturate(180%)',
          }}
        >
          <span>{hardware === 'deck' ? 'OP-1 Field' : 'AI Deck'}</span>
          <span className="text-[15px] leading-none" aria-hidden="true">
            &#8594;
          </span>
        </button>

        <button
          type="button"
          onClick={() => setSynthFocused((prev) => !prev)}
          aria-pressed={synthFocused}
          className={`inline-flex h-10 cursor-pointer items-center gap-2.5 rounded-full px-4 text-[13px] font-medium tracking-tight transition-all duration-300 ${
            synthFocused
              ? 'border border-white/25 bg-[#0a0a0a]/90 text-white shadow-[0_12px_30px_rgba(15,23,42,0.28)] hover:scale-105'
              : 'border border-white/85 bg-white/75 text-[#0a0a0a] shadow-[0_10px_28px_rgba(15,23,42,0.14),inset_0_1.5px_1px_rgba(255,255,255,0.95)] ring-1 ring-black/8 hover:-translate-y-0.5 hover:scale-105 hover:bg-white'
          }`}
          style={{
            WebkitBackdropFilter: 'blur(20px) saturate(180%)',
            backdropFilter: 'blur(20px) saturate(180%)',
          }}
        >
          <span className="inline-flex items-center gap-1" aria-hidden="true">
            {hardware === 'deck' ? (
              <>
                <span className="h-2 w-2 rounded-full bg-[#f09a7e]" />
                <span className="h-2 w-2 rounded-full bg-[#a855f7]" />
                <span className="h-2 w-2 rounded-full bg-[#f97316]" />
                <span className="h-2 w-2 rounded-full bg-[#31a8ff]" />
              </>
            ) : (
              <>
                <span className="h-2 w-2 rounded-full bg-[#2458e6]" />
                <span className="h-2 w-2 rounded-full bg-[#1a9e48]" />
                <span className="h-2 w-2 rounded-full bg-[#52525b]" />
                <span className="h-2 w-2 rounded-full bg-[#d93226]" />
              </>
            )}
          </span>
          <span>
            {synthFocused
              ? 'Back to Resume'
              : hardware === 'deck'
                ? '▶ Play Deck'
                : '▶ Play OP-1'}
          </span>
        </button>
      </div>

      {/* Resume Content Layer — smoothly recedes to the back when hardware comes to the front! */}
      <div
        aria-hidden={synthFocused}
        className={`rs-inner relative transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          synthFocused
            ? 'pointer-events-none z-0 scale-[0.94] opacity-15 blur-[4px]'
            : 'pointer-events-auto z-10 scale-100 opacity-100 blur-0'
        }`}
      >
        <div className="rs-header">
          <div
            role="tablist"
            aria-label="Preview card light color"
            className="inline-flex flex-wrap items-center gap-1 rounded-full border border-black/10 bg-white/90 p-1 shadow-[0_4px_14px_rgba(0,0,0,0.05)] backdrop-blur-md"
          >
            <span className="px-2 font-mono text-[10px] tracking-[0.12em] text-black/45 uppercase">
              Lights
            </span>
            {LIGHT_PALETTES.map((pal) => {
              const active = lightPalette === pal.id;
              return (
                <button
                  key={pal.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setLightPalette(pal.id)}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium tracking-tight transition-all duration-200 ${
                    active
                      ? 'bg-[#111112] text-white shadow-sm'
                      : 'text-black/65 hover:bg-black/6 hover:text-black'
                  }`}
                >
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ background: pal.dot }}
                    aria-hidden="true"
                  />
                  <span className="font-mono text-[10px] opacity-70">{pal.num}</span>
                  <span>{pal.label}</span>
                </button>
              );
            })}
          </div>
          <p className="rs-availability">Available for freelance and full-time work</p>
        </div>

        <section className="rs-hero" aria-label="About Shaurya Rawat">
          <h1>
            <ArtSelectBox>Art</ArtSelectBox>
            <span>
              Designer<i aria-hidden="true" />
            </span>
          </h1>
          <div className="rs-bio">
            <p>
              I use AI, animation and 3D to turn complex ideas into brand films, product videos and
              short reels.
            </p>
            <div className="rs-facts">
              <span>
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  aria-hidden="true"
                >
                  <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
                  <circle cx="12" cy="10" r="2.7" />
                </svg>
                Delhi, India
              </span>
              <span>2+ years of experience</span>
            </div>
          </div>
        </section>

        <section className="rs-history">
          <EmploymentHistoryHeading />
          <div className="rs-grid-wrap">
            <div className="rs-grid-lights" aria-hidden="true">
              <span className="rs-orb rs-orb-1" />
              <span className="rs-orb rs-orb-2" />
              <span className="rs-orb rs-orb-3" />
            </div>
            <div className="rs-grid">
              <article className="rs-card-lit-1">
                <div>
                  <span className="rs-date">2025 – Present</span>
                  <h3>Video Editor</h3>
                  <p className="rs-org">
                    FREED <span>·</span> Gurugram
                  </p>
                </div>
                <p className="rs-role">
                  I create campaign videos and social graphics that explain debt settlement and how
                  to reduce monthly EMIs.
                </p>
              </article>
              <article className="rs-card-lit-2">
                <div>
                  <span className="rs-date">2024 – 2025</span>
                  <h3>Video Editor &amp; Graphic Designer</h3>
                  <p className="rs-org">
                    PerformDigi Monetise <span>·</span> Delhi
                  </p>
                </div>
                <p className="rs-role">
                  I modelled products in 3D, designed campaign graphics and worked with clients to
                  refine the pacing of video ads.
                </p>
              </article>
              <article className="rs-card-lit-3">
                <div>
                  <span className="rs-date">2023 – 2024</span>
                  <h3>Graphic Designer</h3>
                  <p className="rs-org">
                    Dora Design <span>·</span> Delhi
                  </p>
                </div>
                <p className="rs-role">
                  I designed logos, Instagram carousels and 3D visuals to give each client a
                  consistent look across social platforms.
                </p>
              </article>
            </div>
          </div>
        </section>

        <section className="rs-edu">
          <EducationHeading />
          <div className="rs-grid-wrap">
            <div className="rs-grid-lights" aria-hidden="true">
              <span className="rs-orb rs-orb-4" />
              <span className="rs-orb rs-orb-5" />
              <span className="rs-orb rs-orb-6" />
            </div>
            <div className="rs-grid">
              <article className="rs-card-lit-4">
                <span className="rs-date">2021 – 2024</span>
                <h3>Bachelor of Arts</h3>
                <p className="rs-org">Delhi University</p>
              </article>
              <article className="rs-card-lit-5">
                <span className="rs-date">2021 – 2022</span>
                <h3>Diploma in Animation &amp; VFX</h3>
                <p className="rs-org">AAFT University, Noida</p>
              </article>
              <article className="rs-card-lit-6">
                <span className="rs-date">2020 – 2021</span>
                <h3>Secondary School</h3>
                <p className="rs-org">Vidya Bharti School</p>
              </article>
            </div>
          </div>
        </section>

        <div className="rs-skillset">
          <section>
            <h2>Skills &amp; abilities</h2>
            <ul>
              <li>Motion graphics</li>
              <li>AI video</li>
              <li>Video editing</li>
              <li>3D product modelling</li>
              <li>Branding</li>
              <li>Logo design</li>
            </ul>
          </section>
          <section className="rs-tools">
            <h2>Software expertise</h2>
            <ul className="rs-tools-icons">
              {SOFTWARE_TOOLS.map((tool, idx) => {
                const chord = GUITAR_CHORDS[idx % GUITAR_CHORDS.length];
                return (
                  <li
                    key={tool.id}
                    onMouseEnter={() => handlePluckTool(tool.id, idx)}
                    onPointerDown={() => handlePluckTool(tool.id, idx)}
                    className={`rs-tool-chip${pluckedId === tool.id ? ' is-plucked' : ''}`}
                    title={`${tool.name} — ${chord.fullName} chord (hover or click to strum)`}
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
        </div>
      </div>
    </section>
  );
}
