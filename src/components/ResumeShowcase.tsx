import { useState } from 'react';
import { ArtSelectBox } from './ArtSelectBox';
import { CreativeMacroDeck3D } from './CreativeMacroDeck3D';
import { OP1Synthesizer } from './OP1Synthesizer';
import { SOFTWARE_TOOLS } from './SoftwareIcons';
import './ResumeShowcase.css';

type HardwareMode = 'deck' | 'op1';

export function ResumeShowcase() {
  const [synthFocused, setSynthFocused] = useState(false);
  const [hardware, setHardware] = useState<HardwareMode>('deck');

  const toggleHardware = () => {
    setHardware((prev) => (prev === 'deck' ? 'op1' : 'deck'));
  };

  return (
    <section
      id="about"
      className="resume-showcase relative min-h-[760px] scroll-mt-0 overflow-hidden border-t border-black/10 pt-20 pb-16 sm:pt-24 sm:pb-20"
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
          <div className="rs-head">
            <h2 className="rs-history-heading">
              <span>Employment</span>
              <span className="rs-ancient-tablet" tabIndex={0}>
                {/* Floating museum archive tag revealed on hover/focus */}
                <span className="rs-ancient-placard" aria-hidden="true">
                  Chronicle · MMXXIII – Present
                </span>

                {/* Subtle carved limestone hairline crack */}
                <svg
                  className="rs-ancient-crack"
                  viewBox="0 0 28 24"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M6 0L9 7L5 12L10 18L8 24"
                    stroke="rgba(96, 68, 32, 0.24)"
                    strokeWidth="0.9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>

                {/* Subtle sweeping golden torchlight shimmer on hover */}
                <span className="rs-ancient-sheen" aria-hidden="true" />

                {/* Classical Roman pillar flourish */}
                <svg
                  className="rs-ancient-pillar"
                  width="13"
                  height="16"
                  viewBox="0 0 14 18"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M2 2.5C2 1.7 2.7 1 3.5 1H10.5C11.3 1 12 1.7 12 2.5C12 3.3 11.3 4 10.5 4H3.5C2.7 4 2 3.3 2 2.5Z"
                    stroke="currentColor"
                    strokeWidth="1.2"
                  />
                  <path
                    d="M4.5 4V14.5M7 4V14.5M9.5 4V14.5"
                    stroke="currentColor"
                    strokeWidth="1.1"
                    strokeLinecap="round"
                  />
                  <path
                    d="M2 15H12M1.2 17H12.8"
                    stroke="currentColor"
                    strokeWidth="1.25"
                    strokeLinecap="round"
                  />
                </svg>

                <span className="rs-ancient-word">History</span>

                {/* Miniature animated antique bronze hourglass (flips 180deg on hover) */}
                <svg
                  className="rs-ancient-hourglass"
                  width="14"
                  height="16"
                  viewBox="0 0 16 18"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M3 1.5H13M3 16.5H13"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                  />
                  <path
                    d="M4.5 1.8V4.4C4.5 6.4 6.5 7.9 8 9C9.5 7.9 11.5 6.4 11.5 4.4V1.8"
                    stroke="currentColor"
                    strokeWidth="1.2"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M4.5 16.2V13.6C4.5 11.6 6.5 10.1 8 9C9.5 10.1 11.5 11.6 11.5 13.6V16.2"
                    stroke="currentColor"
                    strokeWidth="1.2"
                    strokeLinejoin="round"
                  />
                  {/* Top sand & bottom sand */}
                  <path d="M6.1 4.8H9.9L8 7.4L6.1 4.8Z" fill="#c69039" />
                  <path d="M5.8 15.2H10.2L8 12.2L5.8 15.2Z" fill="#c69039" />
                  {/* Trickling golden sand grains */}
                  <line
                    x1="8"
                    y1="8.6"
                    x2="8"
                    y2="13.2"
                    stroke="#c69039"
                    strokeWidth="1.15"
                    strokeDasharray="1.4 1.6"
                    className="rs-sand-stream"
                  />
                </svg>
              </span>
            </h2>
            <span className="rs-range rs-range-ancient">
              <span className="rs-roman-num">MMXXIII – MMXXVI</span>
              <span className="rs-range-sep" aria-hidden="true">
                ·
              </span>
              <span>2023 – Present</span>
            </span>
          </div>
          <div className="rs-grid">
            <article>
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
            <article>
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
            <article>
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
        </section>

        <section className="rs-edu">
          <div className="rs-head">
            <h2>Education</h2>
            <span className="rs-range">2020 – 2024</span>
          </div>
          <div className="rs-grid">
            <article>
              <span className="rs-date">2021 – 2024</span>
              <h3>Bachelor of Arts</h3>
              <p className="rs-org">Delhi University</p>
            </article>
            <article>
              <span className="rs-date">2021 – 2022</span>
              <h3>Diploma in Animation &amp; VFX</h3>
              <p className="rs-org">AAFT University, Noida</p>
            </article>
            <article>
              <span className="rs-date">2020 – 2021</span>
              <h3>Secondary School</h3>
              <p className="rs-org">Vidya Bharti School</p>
            </article>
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
              {SOFTWARE_TOOLS.map((tool) => (
                <li
                  key={tool.id}
                  className="rs-tool-chip"
                  title={tool.name}
                  style={{ ['--tool-glow' as string]: tool.glow }}
                >
                  <span className="rs-tool-icon" aria-hidden="true">
                    {tool.renderIcon()}
                  </span>
                  <span className="rs-tool-label">{tool.shortName}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </section>
  );
}
