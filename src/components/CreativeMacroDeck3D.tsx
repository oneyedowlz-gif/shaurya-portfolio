import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  type WheelEvent,
} from 'react';

interface CreativeMacroDeck3DProps {
  focused: boolean;
  onToggleFocus: () => void;
  shadeMode?: 1 | 2 | 3 | 4;
}

interface DeckModel {
  id: string;
  name: string;
  verb: string;
  kbd: string;
  accent: string;
  ledGlow: string;
  barGradient: string;
  chimeFreq: number;
  defaultPct: number;
  icon: (size?: number) => ReactNode;
}

function AdobeBadge({
  letters,
  bgTop,
  bgBottom,
  fg,
  border,
  size = 48,
  sparkle = false,
}: {
  letters: string;
  bgTop: string;
  bgBottom: string;
  fg: string;
  border?: string;
  size?: number;
  sparkle?: boolean;
}) {
  const gradId = `adobe-grad-${letters.toLowerCase()}-${size}`;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      shapeRendering="geometricPrecision"
      style={{ display: 'block' }}
    >
      <defs>
        <linearGradient id={gradId} x1="6" y1="4" x2="42" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={bgTop} />
          <stop offset="100%" stopColor={bgBottom} />
        </linearGradient>
      </defs>
      <rect
        x="2"
        y="2"
        width="44"
        height="44"
        rx="11"
        fill={`url(#${gradId})`}
        stroke={border ?? 'rgba(255,255,255,0.16)'}
        strokeWidth="1.2"
      />
      {/* Top glossy satin reflection inside Adobe squircle */}
      <path
        d="M13 3.2H35C40.2 3.2 44.8 7.6 44.8 13V17.5C34 21 15 21 3.2 17.5V13C3.2 7.6 7.8 3.2 13 3.2Z"
        fill="rgba(255,255,255,0.08)"
      />
      <text
        x="24"
        y="25.5"
        textAnchor="middle"
        dominantBaseline="central"
        fill={fg}
        fontSize="21.5"
        fontWeight="700"
        letterSpacing="-0.8"
        style={{ fontFamily: 'var(--font-heading, "Helvetica Neue", Arial, sans-serif)' }}
      >
        {letters}
      </text>
      {sparkle && (
        <path
          d="M35.5 9.2L36.5 12.1L39.4 13.1L36.5 14.1L35.5 17L34.5 14.1L31.6 13.1L34.5 12.1L35.5 9.2Z"
          fill="#FFFFFF"
        />
      )}
    </svg>
  );
}

const CLAUDE_RAYS = [
  { angle: 0, len: 18.8, wTip: 2.35 },
  { angle: 30, len: 16.4, wTip: 2.0 },
  { angle: 60, len: 19.2, wTip: 2.4 },
  { angle: 90, len: 16.8, wTip: 2.05 },
  { angle: 120, len: 18.9, wTip: 2.35 },
  { angle: 150, len: 16.2, wTip: 1.95 },
  { angle: 180, len: 19.0, wTip: 2.4 },
  { angle: 210, len: 16.6, wTip: 2.0 },
  { angle: 240, len: 18.6, wTip: 2.35 },
  { angle: 270, len: 16.5, wTip: 2.0 },
  { angle: 300, len: 19.1, wTip: 2.4 },
  { angle: 330, len: 16.3, wTip: 1.98 },
];

const DECK_MODELS: DeckModel[] = [
  // Row 1
  {
    id: 'figma',
    name: 'Figma',
    verb: 'designing',
    kbd: '1',
    accent: '#a855f7',
    ledGlow: 'rgba(168,85,247,0.92)',
    barGradient: 'linear-gradient(90deg, #818cf8 0%, #c084fc 32%, #f472b6 66%, #fb923c 100%)',
    chimeFreq: 523.25,
    defaultPct: 99,
    icon: (size = 48) => (
      <svg
        width={size}
        height={size}
        viewBox="0 0 48 48"
        fill="none"
        aria-hidden="true"
        shapeRendering="geometricPrecision"
      >
        <path
          d="M17.5 5H24V17.667H17.5C14.002 17.667 11.167 14.831 11.167 11.333C11.167 7.836 14.002 5 17.5 5Z"
          fill="#F24E1E"
        />
        <path
          d="M24 5H30.5C33.998 5 36.833 7.836 36.833 11.333C36.833 14.831 33.998 17.667 30.5 17.667H24V5Z"
          fill="#FF7262"
        />
        <path
          d="M17.5 17.667H24V30.333H17.5C14.002 30.333 11.167 27.498 11.167 24C11.167 20.502 14.002 17.667 17.5 17.667Z"
          fill="#A259FF"
        />
        <circle cx="30.333" cy="24" r="6.333" fill="#1ABCFE" />
        <path
          d="M17.5 30.333H24V36.667C24 40.164 21.164 43 17.667 43C14.169 43 11.333 40.164 11.333 36.667C11.333 33.169 14.002 30.333 17.5 30.333Z"
          fill="#0ACF83"
        />
      </svg>
    ),
  },
  {
    id: 'claude',
    name: 'Claude',
    verb: 'thinking',
    kbd: '2',
    accent: '#f09a7e',
    ledGlow: 'rgba(240,154,126,0.92)',
    barGradient: 'linear-gradient(90deg, #e07a5f 0%, #f09a7e 55%, #f7baa4 100%)',
    chimeFreq: 587.33,
    defaultPct: 78,
    icon: (size = 48) => (
      <svg
        width={size}
        height={size}
        viewBox="0 0 48 48"
        fill="none"
        aria-hidden="true"
        shapeRendering="geometricPrecision"
      >
        <defs>
          <radialGradient id={`claude-core-${size}`} cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor="#fbd0be" />
            <stop offset="65%" stopColor="#f09a7e" />
            <stop offset="100%" stopColor="#df7b5c" />
          </radialGradient>
        </defs>
        <g fill={`url(#claude-core-${size})`}>
          {CLAUDE_RAYS.map((ray, i) => (
            <path
              key={i}
              transform={`rotate(${ray.angle} 24 24)`}
              d={`M 23.05 24 L ${24 - ray.wTip / 2} ${24 - ray.len + 1.4} Q 24 ${24 - ray.len - 0.8} ${24 + ray.wTip / 2} ${24 - ray.len + 1.4} L 24.95 24 Z`}
            />
          ))}
          <circle cx="24" cy="24" r="4.1" />
        </g>
      </svg>
    ),
  },
  {
    id: 'chatgpt',
    name: 'ChatGPT',
    verb: 'generating',
    kbd: '3',
    accent: '#e2e8f0',
    ledGlow: 'rgba(52,211,153,0.88)',
    barGradient: 'linear-gradient(90deg, #10b981 0%, #34d399 48%, #f8fafc 100%)',
    chimeFreq: 659.25,
    defaultPct: 84,
    icon: (size = 48) => (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        shapeRendering="geometricPrecision"
      >
        {/* Official OpenAI / ChatGPT Interlocking 6-Petal Blossom Mark */}
        <path
          fill="#F8FAFC"
          d="M22.2819 9.8211a5.9847 5.9847 0 0 0-.5157-4.9108 6.0462 6.0462 0 0 0-6.5098-2.9A6.0651 6.0651 0 0 0 4.9807 4.1818a5.9847 5.9847 0 0 0-3.9977 2.9 6.0462 6.0462 0 0 0 .7427 7.0966 5.98 5.98 0 0 0 .511 4.9107 6.051 6.051 0 0 0 6.5146 2.9001A5.9847 5.9847 0 0 0 13.2599 24a6.0557 6.0557 0 0 0 5.7718-4.2058 5.9894 5.9894 0 0 0 3.9977-2.9001 6.0557 6.0557 0 0 0-.7475-7.0729zm-9.022 12.6081a4.4755 4.4755 0 0 1-2.8764-1.0408l.1419-.0804 4.7783-2.7582a.7948.7948 0 0 0 .3927-.6813v-6.7369l2.02 1.1686a.071.071 0 0 1 .038.052v5.5826a4.504 4.504 0 0 1-4.4945 4.4944zm-9.6607-4.1254a4.4708 4.4708 0 0 1-.5346-3.0137l.142.0852 4.783 2.7582a.7712.7712 0 0 0 .7806 0l5.8428-3.3685v2.3324a.0804.0804 0 0 1-.0332.0615L9.74 19.9502a4.4992 4.4992 0 0 1-6.1408-1.6464zM2.3408 7.8956a4.485 4.485 0 0 1 2.3655-1.9728V11.6a.7664.7664 0 0 0 .3879.6765l5.8144 3.3543-2.0201 1.1685a.0757.0757 0 0 1-.071 0l-4.8303-2.7865A4.504 4.504 0 0 1 2.3408 7.872zm16.5963 3.8558L13.1038 8.364l2.0201-1.1638a.0757.0757 0 0 1 .071 0l4.8303 2.7913a4.4944 4.4944 0 0 1-.6765 8.1042v-5.6772a.79.79 0 0 0-.407-.667zm2.0107-3.0231l-.142-.0852-4.7735-2.7818a.7759.7759 0 0 0-.7854 0L9.409 9.2297V6.8974a.0662.0662 0 0 1 .0284-.0615l4.8303-2.7866a4.4992 4.4992 0 0 1 6.6802 4.66zM8.3065 12.863l-2.02-1.1638a.0804.0804 0 0 1-.038-.0567V6.0742a4.4992 4.4992 0 0 1 7.3757-3.4537l-.142.0805L8.704 5.459a.7948.7948 0 0 0-.3927.6813zm1.0976-2.3654l2.602-1.4998 2.6069 1.4998v2.9994l-2.5974 1.4997-2.6067-1.4997Z"
        />
      </svg>
    ),
  },
  {
    id: 'firefly',
    name: 'Firefly',
    verb: 'imagining',
    kbd: '4',
    accent: '#fb6450',
    ledGlow: 'rgba(251,100,80,0.92)',
    barGradient: 'linear-gradient(90deg, #f43f5e 0%, #fb7185 45%, #fb923c 100%)',
    chimeFreq: 739.99,
    defaultPct: 64,
    icon: (size = 48) => (
      <AdobeBadge
        letters="Fi"
        bgTop="#ff7761"
        bgBottom="#e54530"
        fg="#ffffff"
        border="rgba(255,205,190,0.35)"
        size={size}
        sparkle
      />
    ),
  },
  {
    id: 'photoshop',
    name: 'Photoshop',
    verb: 'retouching',
    kbd: '5',
    accent: '#31a8ff',
    ledGlow: 'rgba(49,168,255,0.92)',
    barGradient: 'linear-gradient(90deg, #0284c7 0%, #31a8ff 55%, #7dd3fc 100%)',
    chimeFreq: 783.99,
    defaultPct: 91,
    icon: (size = 48) => (
      <AdobeBadge
        letters="Ps"
        bgTop="#002644"
        bgBottom="#001629"
        fg="#31a8ff"
        border="rgba(49,168,255,0.34)"
        size={size}
      />
    ),
  },

  // Row 2
  {
    id: 'illustrator',
    name: 'Illustrator',
    verb: 'vectoring',
    kbd: 'q',
    accent: '#ff9a00',
    ledGlow: 'rgba(255,154,0,0.92)',
    barGradient: 'linear-gradient(90deg, #ea580c 0%, #ff9a00 55%, #fde047 100%)',
    chimeFreq: 440.0,
    defaultPct: 86,
    icon: (size = 48) => (
      <AdobeBadge
        letters="Ai"
        bgTop="#3e0a00"
        bgBottom="#250200"
        fg="#ff9a00"
        border="rgba(255,154,0,0.34)"
        size={size}
      />
    ),
  },
  {
    id: 'blender',
    name: 'Blender',
    verb: 'rendering',
    kbd: 'w',
    accent: '#f97316',
    ledGlow: 'rgba(249,115,22,0.92)',
    barGradient: 'linear-gradient(90deg, #ea580c 0%, #fb923c 55%, #38bdf8 100%)',
    chimeFreq: 493.88,
    defaultPct: 72,
    icon: (size = 48) => (
      <svg
        width={size}
        height={size}
        viewBox="0 0 48 48"
        fill="none"
        aria-hidden="true"
        shapeRendering="geometricPrecision"
      >
        <defs>
          <linearGradient id={`blender-org-${size}`} x1="8" y1="10" x2="40" y2="38" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#ff9b42" />
            <stop offset="100%" stopColor="#e86f0c" />
          </linearGradient>
        </defs>
        {/* Classic 3-Arm Sweeping Blender Emblem */}
        <path
          d="M21.2 10.6L34.2 19.6C37.6 22.1 39.2 26.2 37.9 30.3C36.6 34.4 32.4 37.3 27.5 37.3C22.4 37.3 18.2 34.2 17.1 29.8L10.9 34.4C9.7 35.3 8.0 35.0 7.1 33.8C6.2 32.6 6.5 30.9 7.7 30.0L16.3 23.6H8.9C7.4 23.6 6.2 22.4 6.2 20.9C6.2 19.4 7.4 18.2 8.9 18.2H22.0L17.9 15.1C16.7 14.2 16.5 12.5 17.4 11.3C18.3 10.1 20.0 9.8 21.2 10.6Z"
          fill={`url(#blender-org-${size})`}
        />
        {/* Crisp White Inner Eye Ring + Signature Blender Blue Core */}
        <circle cx="27.6" cy="27.2" r="6.8" fill="#F8FAFC" />
        <circle cx="27.6" cy="27.2" r="4.3" fill="#2673B8" />
        <circle cx="27.6" cy="27.2" r="3.2" fill="#38BDF8" opacity="0.55" />
      </svg>
    ),
  },
  {
    id: 'after-effects',
    name: 'After Effects',
    verb: 'compositing',
    kbd: 'e',
    accent: '#9999ff',
    ledGlow: 'rgba(139,92,246,0.95)',
    barGradient: 'linear-gradient(90deg, #4f46e5 0%, #818cf8 50%, #c084fc 100%)',
    chimeFreq: 554.37,
    defaultPct: 88,
    icon: (size = 48) => (
      <AdobeBadge
        letters="Ae"
        bgTop="#0b0b6e"
        bgBottom="#000046"
        fg="#a6a6ff"
        border="rgba(166,166,255,0.34)"
        size={size}
      />
    ),
  },
  {
    id: 'premiere',
    name: 'Premiere Pro',
    verb: 'exporting',
    kbd: 'r',
    accent: '#a78bfa',
    ledGlow: 'rgba(124,58,237,0.92)',
    barGradient: 'linear-gradient(90deg, #3b82f6 0%, #8b5cf6 52%, #e879f9 100%)',
    chimeFreq: 622.25,
    defaultPct: 64,
    icon: (size = 48) => (
      <AdobeBadge
        letters="Pr"
        bgTop="#0b0b6e"
        bgBottom="#000046"
        fg="#a6a6ff"
        border="rgba(166,166,255,0.34)"
        size={size}
      />
    ),
  },
  {
    id: 'audition',
    name: 'Audition',
    verb: 'mastering',
    kbd: 't',
    accent: '#60a5fa',
    ledGlow: 'rgba(56,189,248,0.92)',
    barGradient: 'linear-gradient(90deg, #06b6d4 0%, #3b82f6 55%, #818cf8 100%)',
    chimeFreq: 698.46,
    defaultPct: 77,
    icon: (size = 48) => (
      <AdobeBadge
        letters="Au"
        bgTop="#0b0b6e"
        bgBottom="#000046"
        fg="#a6a6ff"
        border="rgba(166,166,255,0.34)"
        size={size}
      />
    ),
  },

  // Row 3
  {
    id: 'lightroom',
    name: 'Lightroom',
    verb: 'grading',
    kbd: 'a',
    accent: '#38bdf8',
    ledGlow: 'rgba(14,165,233,0.92)',
    barGradient: 'linear-gradient(90deg, #0369a1 0%, #31a8ff 55%, #bae6fd 100%)',
    chimeFreq: 392.0,
    defaultPct: 93,
    icon: (size = 48) => (
      <AdobeBadge
        letters="Lr"
        bgTop="#002644"
        bgBottom="#001629"
        fg="#31a8ff"
        border="rgba(49,168,255,0.34)"
        size={size}
      />
    ),
  },
  {
    id: 'acrobat',
    name: 'Acrobat',
    verb: 'packaging',
    kbd: 's',
    accent: '#ef4444',
    ledGlow: 'rgba(239,68,68,0.92)',
    barGradient: 'linear-gradient(90deg, #dc2626 0%, #f87171 58%, #fecaca 100%)',
    chimeFreq: 466.16,
    defaultPct: 95,
    icon: (size = 48) => (
      <svg
        width={size}
        height={size}
        viewBox="0 0 48 48"
        fill="none"
        aria-hidden="true"
        shapeRendering="geometricPrecision"
      >
        <defs>
          <linearGradient id={`acrobat-bg-${size}`} x1="6" y1="4" x2="42" y2="44" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#f23326" />
            <stop offset="100%" stopColor="#c5140c" />
          </linearGradient>
        </defs>
        <rect
          x="2"
          y="2"
          width="44"
          height="44"
          rx="11"
          fill={`url(#acrobat-bg-${size})`}
          stroke="rgba(255,190,185,0.3)"
          strokeWidth="1.2"
        />
        <path
          d="M13 3.2H35C40.2 3.2 44.8 7.6 44.8 13V17.5C34 21 15 21 3.2 17.5V13C3.2 7.6 7.8 3.2 13 3.2Z"
          fill="rgba(255,255,255,0.1)"
        />
        {/* Authentic Sweeping White Adobe Acrobat Ribbon */}
        <path
          d="M23.7 10.6C25.1 10.6 25.4 13.5 23.6 17.6C21.6 22.1 18.2 28.0 14.3 32.3C11.9 34.9 10.4 35.1 10.0 34.2C9.5 33.1 11.4 30.8 15.6 29.1C20.5 27.2 26.8 26.1 32.6 26.4C36.0 26.6 38.0 27.5 37.8 29.0C37.6 30.5 35.1 30.7 32.2 29.3C27.9 27.2 24.4 22.1 23.2 16.4C22.4 12.8 22.5 10.6 23.7 10.6Z"
          stroke="#FFFFFF"
          strokeWidth="2.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    id: 'indesign',
    name: 'InDesign',
    verb: 'typesetting',
    kbd: 'd',
    accent: '#ff3366',
    ledGlow: 'rgba(244,63,94,0.92)',
    barGradient: 'linear-gradient(90deg, #be123c 0%, #f43f5e 52%, #fda4af 100%)',
    chimeFreq: 523.25,
    defaultPct: 82,
    icon: (size = 48) => (
      <AdobeBadge
        letters="Id"
        bgTop="#590628"
        bgBottom="#380117"
        fg="#ff3d6e"
        border="rgba(255,61,110,0.34)"
        size={size}
      />
    ),
  },
  {
    id: 'substance',
    name: 'Substance',
    verb: 'texturing',
    kbd: 'f',
    accent: '#99d62a',
    ledGlow: 'rgba(132,204,22,0.92)',
    barGradient: 'linear-gradient(90deg, #4d7c0f 0%, #84cc16 55%, #d9f99d 100%)',
    chimeFreq: 587.33,
    defaultPct: 76,
    icon: (size = 48) => (
      <AdobeBadge
        letters="Pt"
        bgTop="#364a12"
        bgBottom="#1f2d08"
        fg="#a6e635"
        border="rgba(166,230,53,0.34)"
        size={size}
      />
    ),
  },
  {
    id: 'creative-cloud',
    name: 'Creative Cloud',
    verb: 'syncing',
    kbd: 'g',
    accent: '#c084fc',
    ledGlow: 'rgba(192,132,252,0.95)',
    barGradient: 'linear-gradient(90deg, #60a5fa 0%, #c084fc 35%, #f472b6 68%, #fbbf24 100%)',
    chimeFreq: 880.0,
    defaultPct: 100,
    icon: (size = 48) => (
      <svg
        width={size}
        height={size}
        viewBox="0 0 48 48"
        fill="none"
        aria-hidden="true"
        shapeRendering="geometricPrecision"
      >
        <defs>
          <linearGradient id={`cc-bg-${size}`} x1="4" y1="4" x2="44" y2="44" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#93c5fd" />
            <stop offset="28%" stopColor="#c084fc" />
            <stop offset="56%" stopColor="#fb7185" />
            <stop offset="80%" stopColor="#fdba74" />
            <stop offset="100%" stopColor="#86efac" />
          </linearGradient>
        </defs>
        <rect
          x="2"
          y="2"
          width="44"
          height="44"
          rx="11"
          fill={`url(#cc-bg-${size})`}
          stroke="rgba(255,255,255,0.45)"
          strokeWidth="1.2"
        />
        {/* Crisp Official Double-C Creative Cloud Infinity Emblem */}
        <path
          d="M27.6 15.8C23.5 15.8 20.6 18.2 18.9 21.3L16.3 26.0C15.5 27.4 14.3 28.4 12.6 28.4C10.2 28.4 8.4 26.5 8.4 24.1C8.4 21.7 10.2 19.8 12.6 19.8C14.1 19.8 15.3 20.5 16.1 21.6"
          stroke="#FFFFFF"
          strokeWidth="3.3"
          strokeLinecap="round"
        />
        <path
          d="M20.4 32.2C24.5 32.2 27.4 29.8 29.1 26.7L31.7 22.0C32.5 20.6 33.7 19.6 35.4 19.6C37.8 19.6 39.6 21.5 39.6 23.9C39.6 26.3 37.8 28.2 35.4 28.2C33.9 28.2 32.7 27.5 31.9 26.4"
          stroke="#FFFFFF"
          strokeWidth="3.3"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
];

export function CreativeMacroDeck3D({
  focused,
  onToggleFocus,
  shadeMode = 1,
}: CreativeMacroDeck3DProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const sheenRef = useRef<HTMLDivElement | null>(null);
  const pctTextRef = useRef<HTMLSpanElement | null>(null);
  const progressFillRef = useRef<HTMLDivElement | null>(null);
  const botPillRef = useRef<HTMLDivElement | null>(null);
  const sideLedFillRef = useRef<HTMLDivElement | null>(null);
  const eyeLeftRef = useRef<HTMLSpanElement | null>(null);
  const eyeRightRef = useRef<HTMLSpanElement | null>(null);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const draggingKnobRef = useRef<{ startY: number; startAngle: number; lastStep: number } | null>(
    null,
  );
  const knobMovedRef = useRef(false);
  const progressRef = useRef<number>(74);
  const inViewRef = useRef<boolean>(true);

  // Start on Claude (index 1) so the default render matches the iconic "Claude thinking" reference!
  const [selectedIndex, setSelectedIndex] = useState<number>(1);
  const [pressedId, setPressedId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [knobAngle, setKnobAngle] = useState<number>(-18);
  const [muted, setMuted] = useState<boolean>(false);
  const [autoCycle, setAutoCycle] = useState<boolean>(false);
  const [clickPulse, setClickPulse] = useState<number>(0);

  const selectedModel = DECK_MODELS[selectedIndex] ?? DECK_MODELS[1];
  const mutedRef = useRef(muted);
  useEffect(() => {
    mutedRef.current = muted;
  }, [muted]);

  // Direct DOM updater for OLED progress bar, percentage text, bot slider pill, and Side LED strip (ZERO React re-renders!)
  const syncProgressDom = useCallback((val: number) => {
    const clamped = Math.max(6, Math.min(100, val));
    progressRef.current = clamped;
    const sliderPct = Math.max(8, Math.min(95, clamped));
    if (pctTextRef.current) {
      pctTextRef.current.textContent = `${Math.round(clamped)}%`;
    }
    if (progressFillRef.current) {
      progressFillRef.current.style.width = `${sliderPct.toFixed(1)}%`;
    }
    if (botPillRef.current) {
      botPillRef.current.style.left = `${sliderPct.toFixed(1)}%`;
    }
    if (sideLedFillRef.current) {
      const ledW = Math.max(28, Math.min(90, clamped * 0.88));
      sideLedFillRef.current.style.width = `${ledW.toFixed(1)}%`;
    }
  }, []);

  // Re-sync progress DOM whenever the OLED key remounts for a new model
  useEffect(() => {
    syncProgressDom(progressRef.current);
  }, [selectedIndex, syncProgressDom]);

  // Track viewport visibility so offscreen 3D hardware uses 0% CPU/GPU
  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(
      (entries) => {
        inViewRef.current = Boolean(entries[0]?.isIntersecting);
      },
      { rootMargin: '140px' },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  // Lazy-init Web Audio Context on user gesture
  const ensureAudio = useCallback(() => {
    if (typeof window === 'undefined' || mutedRef.current) return null;
    if (!audioCtxRef.current) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      audioCtxRef.current = new AudioCtx();
    }
    if (audioCtxRef.current.state === 'suspended') {
      void audioCtxRef.current.resume();
    }
    return audioCtxRef.current;
  }, []);

  // Crisp luxury tactile mechanical key click + soft glass confirmation chime
  const playKeyClick = useCallback(
    (chimeFreq: number) => {
      const ctx = ensureAudio();
      if (!ctx) return;
      const now = ctx.currentTime;

      // 1. Damped machined aluminum-plate "thock" body
      const thockOsc = ctx.createOscillator();
      const thockGain = ctx.createGain();
      thockOsc.type = 'triangle';
      thockOsc.frequency.setValueAtTime(195, now);
      thockOsc.frequency.exponentialRampToValueAtTime(58, now + 0.048);
      thockGain.gain.setValueAtTime(0.001, now);
      thockGain.gain.linearRampToValueAtTime(0.32, now + 0.003);
      thockGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.055);
      thockOsc.connect(thockGain);
      thockGain.connect(ctx.destination);
      thockOsc.start(now);
      thockOsc.stop(now + 0.06);

      // 2. Ultra-crisp switch stem click snap (bandpass noise burst)
      const noiseLen = Math.floor(ctx.sampleRate * 0.016);
      const noiseBuf = ctx.createBuffer(1, noiseLen, ctx.sampleRate);
      const data = noiseBuf.getChannelData(0);
      for (let i = 0; i < noiseLen; i++) {
        const decay = Math.pow(1 - i / noiseLen, 2.6);
        data[i] = (Math.random() * 2 - 1) * decay;
      }
      const noiseSrc = ctx.createBufferSource();
      noiseSrc.buffer = noiseBuf;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(3400, now);
      bp.Q.setValueAtTime(2.4, now);
      const noiseGain = ctx.createGain();
      noiseGain.gain.setValueAtTime(0.26, now);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.016);
      noiseSrc.connect(bp);
      bp.connect(noiseGain);
      noiseGain.connect(ctx.destination);
      noiseSrc.start(now);

      // 3. Subtle crystal-glass harmonic pop tuned to the selected model
      const chimeOsc = ctx.createOscillator();
      const chimeOsc2 = ctx.createOscillator();
      const chimeGain = ctx.createGain();
      chimeOsc.type = 'sine';
      chimeOsc2.type = 'sine';
      chimeOsc.frequency.setValueAtTime(chimeFreq, now + 0.004);
      chimeOsc2.frequency.setValueAtTime(chimeFreq * 1.5, now + 0.018);
      chimeGain.gain.setValueAtTime(0.0001, now);
      chimeGain.gain.linearRampToValueAtTime(0.075, now + 0.012);
      chimeGain.gain.exponentialRampToValueAtTime(0.0006, now + 0.19);
      chimeOsc.connect(chimeGain);
      chimeOsc2.connect(chimeGain);
      chimeGain.connect(ctx.destination);
      chimeOsc.start(now + 0.004);
      chimeOsc2.start(now + 0.018);
      chimeOsc.stop(now + 0.2);
      chimeOsc2.stop(now + 0.2);
    },
    [ensureAudio],
  );

  // Machined metallic rotary encoder detent click
  const playRotaryTick = useCallback(
    (direction: 1 | -1 = 1) => {
      const ctx = ensureAudio();
      if (!ctx) return;
      const now = ctx.currentTime;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const base = direction > 0 ? 2900 : 2450;
      osc.frequency.setValueAtTime(base, now);
      osc.frequency.exponentialRampToValueAtTime(980, now + 0.014);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.14, now + 0.0018);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.018);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.02);
    },
    [ensureAudio],
  );

  // Select a model by clicking its OLED keycap (or keyboard shortcut)
  const triggerModel = useCallback(
    (index: number, withSound = true) => {
      const safeIdx = ((index % DECK_MODELS.length) + DECK_MODELS.length) % DECK_MODELS.length;
      const model = DECK_MODELS[safeIdx];
      setSelectedIndex(safeIdx);
      setPressedId(model.id);
      setClickPulse((p) => p + 1);
      // Kick progress into an energetic climb toward the model's signature target
      syncProgressDom(Math.max(18, Math.min(82, model.defaultPct - 24)));
      setKnobAngle((prev) => prev + 24);
      if (withSound) {
        playKeyClick(model.chimeFreq);
      }
      window.setTimeout(() => {
        setPressedId((curr) => (curr === model.id ? null : curr));
      }, 165);
    },
    [playKeyClick, syncProgressDom],
  );

  // Occasional cute blink on the white two-eyed capsule bot slider (direct DOM, zero React re-renders)
  useEffect(() => {
    const blinkTimer = window.setInterval(() => {
      if (!inViewRef.current || !focused) return;
      if (eyeLeftRef.current) eyeLeftRef.current.style.height = '2.2px';
      if (eyeRightRef.current) eyeRightRef.current.style.height = '2.2px';
      window.setTimeout(() => {
        if (eyeLeftRef.current) eyeLeftRef.current.style.height = '9.5px';
        if (eyeRightRef.current) eyeRightRef.current.style.height = '9.5px';
      }, 150);
    }, 3400);
    return () => window.clearInterval(blinkTimer);
  }, [focused]);

  // Gentle ambient cycling when in the background or when Auto-Cycle is enabled
  useEffect(() => {
    if (focused && !autoCycle) return;
    const cycleMs = focused ? 2600 : 5200;
    const timer = window.setInterval(() => {
      if (!inViewRef.current) return;
      setSelectedIndex((prev) => (prev + 1) % DECK_MODELS.length);
      syncProgressDom(28);
      setKnobAngle((prev) => prev + 24);
    }, cycleMs);
    return () => window.clearInterval(timer);
  }, [focused, autoCycle, syncProgressDom]);

  // Global pointer drag for the knurled silver rotary encoder
  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      const drag = draggingKnobRef.current;
      if (!drag) return;
      const deltaY = drag.startY - e.clientY;
      if (Math.abs(deltaY) > 4) {
        knobMovedRef.current = true;
      }
      const nextAngle = drag.startAngle + deltaY * 2.2;
      setKnobAngle(nextAngle);

      const step = Math.round(deltaY / 16);
      if (step !== drag.lastStep) {
        const dir: 1 | -1 = step > drag.lastStep ? 1 : -1;
        drag.lastStep = step;
        playRotaryTick(dir);
        const next = progressRef.current + dir * 7;
        if (next > 100) {
          setSelectedIndex((i) => (i + 1) % DECK_MODELS.length);
          syncProgressDom(18);
        } else if (next < 6) {
          setSelectedIndex((i) => (i - 1 + DECK_MODELS.length) % DECK_MODELS.length);
          syncProgressDom(94);
        } else {
          syncProgressDom(next);
        }
      }
    };
    const handlePointerUp = () => {
      draggingKnobRef.current = null;
    };
    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, [playRotaryTick, syncProgressDom]);

  // Real keyboard shortcuts when Deck is focused in front
  useEffect(() => {
    if (!focused) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
      const k = e.key.toLowerCase();
      if (k === 'escape') {
        onToggleFocus();
        return;
      }
      if (k === 'arrowright') {
        e.preventDefault();
        triggerModel(selectedIndex + 1, true);
        return;
      }
      if (k === 'arrowleft') {
        e.preventDefault();
        triggerModel(selectedIndex - 1, true);
        return;
      }
      const idx = DECK_MODELS.findIndex((m) => m.kbd === k);
      if (idx !== -1) {
        e.preventDefault();
        triggerModel(idx, true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [focused, onToggleFocus, selectedIndex, triggerModel]);

  // Ultra-smooth 3D mouse-tracking parallax tilt in BOTH background & focused modes:
  // - Background (!focused): on-demand RAF that glides with mouse movement and sleeps at 0% CPU once settled!
  // - Foreground (focused): continuous 60fps pointer tilt, gentle float, studio sheen, and live direct-DOM OLED progress!
  useEffect(() => {
    let rafId = 0;
    let rafRunning = false;
    let targetX = 0;
    let targetY = 0;
    let curX = 0;
    let curY = 0;
    let t = 0;
    let lastTime = performance.now();

    const applyTransform = (floatY: number) => {
      if (!stageRef.current) return;
      const rx = focused ? 24 - curY * 9.5 : 22 - curY * 8.5;
      const ry = focused ? curX * 11.5 : -10 + curX * 10.5;
      const rz = focused ? curX * 1.1 : -4.5 + curX * 1.6;
      const tx = focused ? 0 : curX * 12;
      const ty = floatY + (focused ? 0 : curY * 8);
      stageRef.current.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg)`;
    };

    const tick = (now: number) => {
      const dt = Math.min(50, now - lastTime);
      lastTime = now;

      if (!inViewRef.current) {
        rafRunning = false;
        rafId = 0;
        return;
      }

      curX += (targetX - curX) * 0.09;
      curY += (targetY - curY) * 0.09;

      if (focused) {
        t += dt * 0.0007;
        applyTransform(Math.sin(t) * 3.2);
        const nextProgress = progressRef.current >= 100 ? 16 : progressRef.current + dt * 0.011;
        syncProgressDom(nextProgress);
        rafId = window.requestAnimationFrame(tick);
      } else {
        applyTransform(0);
        // Sleep cleanly once background tilt has smoothly caught up to pointer
        if (Math.abs(targetX - curX) < 0.0015 && Math.abs(targetY - curY) < 0.0015) {
          curX = targetX;
          curY = targetY;
          applyTransform(0);
          rafRunning = false;
          rafId = 0;
          return;
        }
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const scheduleTick = () => {
      if (!rafRunning && inViewRef.current) {
        rafRunning = true;
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const handleMove = (e: PointerEvent) => {
      if (!inViewRef.current) return;
      const nx = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2;
      const ny = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2;
      targetX = nx;
      targetY = ny;
      if (sheenRef.current) {
        const sx = 50 + nx * 36;
        const sy = 40 + ny * 32;
        sheenRef.current.style.background = `radial-gradient(520px circle at ${sx}% ${sy}%, rgba(255,255,255,0.36) 0%, rgba(255,255,255,0.1) 34%, transparent 72%)`;
      }
      scheduleTick();
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    if (focused) {
      scheduleTick();
    } else {
      applyTransform(0);
    }

    return () => {
      window.removeEventListener('pointermove', handleMove);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [focused, syncProgressDom]);

  const handleKnobPointerDown = (e: ReactPointerEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    knobMovedRef.current = false;
    draggingKnobRef.current = {
      startY: e.clientY,
      startAngle: knobAngle,
      lastStep: 0,
    };
  };

  const handleKnobClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (knobMovedRef.current) {
      knobMovedRef.current = false;
      return;
    }
    playRotaryTick(1);
    triggerModel(selectedIndex + 1, true);
  };

  const handleKnobWheel = (e: WheelEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    const dir: 1 | -1 = e.deltaY < 0 ? 1 : -1;
    setKnobAngle((prev) => prev + dir * 20);
    playRotaryTick(dir);
    const next = progressRef.current + dir * 8;
    if (next > 100) {
      setSelectedIndex((i) => (i + 1) % DECK_MODELS.length);
      syncProgressDom(18);
    } else if (next < 6) {
      setSelectedIndex((i) => (i - 1 + DECK_MODELS.length) % DECK_MODELS.length);
      syncProgressDom(94);
    } else {
      syncProgressDom(next);
    }
  };

  const initialPct = Math.round(progressRef.current);
  const initialSliderPct = Math.max(8, Math.min(95, progressRef.current));

  const unfocusedOpacityClass =
    shadeMode === 1
      ? 'opacity-[0.26]'
      : shadeMode === 2
        ? 'opacity-[0.25]'
        : shadeMode === 3
          ? 'opacity-[0.28]'
          : 'opacity-[0.22]';

  const focusedBackdropClass =
    shadeMode === 4
      ? 'bg-black/78 backdrop-blur-md'
      : 'bg-[#f4f5f7]/84';

  return (
    <div
      ref={rootRef}
      aria-label="Interactive 3D AI & Creative Macro Deck"
      onClick={(e) => {
        if (focused && e.target === e.currentTarget) {
          onToggleFocus();
        }
      }}
      className={`absolute inset-0 flex select-none items-center justify-center overflow-hidden transition-[opacity,background-color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        focused
          ? `z-20 pointer-events-auto ${focusedBackdropClass}`
          : `z-0 pointer-events-none ${unfocusedOpacityClass}`
      }`}
    >
      {/* Ambient studio glow / soft black radial shade behind deck (pure radial-gradient, zero GPU blur) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute h-[680px] w-[980px] rounded-full transition-all duration-500"
        style={{
          background:
            !focused && shadeMode === 1
              ? 'radial-gradient(ellipse at center, rgba(0,0,0,0.44) 0%, rgba(0,0,0,0.22) 38%, rgba(0,0,0,0.06) 62%, transparent 76%)'
              : focused && shadeMode === 4
                ? `radial-gradient(ellipse at center, ${selectedModel.ledGlow.replace('0.92', '0.26').replace('0.95', '0.28').replace('0.88', '0.22')} 0%, rgba(0,0,0,0.35) 52%, transparent 74%)`
                : `radial-gradient(ellipse at center, ${selectedModel.ledGlow.replace('0.92', '0.16').replace('0.95', '0.18').replace('0.88', '0.14')} 0%, rgba(148,163,184,0.08) 42%, transparent 70%)`,
          opacity: focused ? 1 : shadeMode === 1 ? 1 : 0.22,
        }}
      />

      {/* Responsive 3D Perspective Stage */}
      <div
        className={`relative flex items-center justify-center transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          focused
            ? '-translate-y-4 scale-[0.52] sm:scale-[0.74] md:scale-[0.86] lg:scale-[0.94]'
            : 'translate-y-4 scale-[0.5] sm:scale-[0.72] md:scale-[0.84] lg:scale-[0.94]'
        }`}
        style={{ perspective: '1750px' }}
      >
        <div
          ref={stageRef}
          className="relative"
          style={{
            width: 716,
            height: 552,
            transformStyle: 'preserve-3d',
            transform: 'translate3d(0, 0px, 0) rotateX(22deg) rotateY(-10deg) rotateZ(-4.5deg)',
            willChange: 'transform',
          }}
        >
          {/* Floating Ambient Desk Cast Shadow (pure multi-stop radial gradient, zero filter blur pass) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-x-12 -inset-y-10 rounded-[64px]"
            style={{
              transform: 'translateZ(-30px) translateY(38px)',
              background:
                shadeMode === 1 || shadeMode === 4
                  ? 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0.68) 0%, rgba(0,0,0,0.36) 44%, rgba(0,0,0,0.10) 66%, transparent 78%)'
                  : 'radial-gradient(ellipse at 50% 50%, rgba(15,23,42,0.34) 0%, rgba(15,23,42,0.16) 44%, rgba(15,23,42,0.04) 64%, transparent 76%)',
            }}
          />

          {/* Soft Colored Desk Reflection Cast by the Side LED Strip (pure soft radial-gradient) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-[62px] -bottom-[42px] h-[68px] w-[248px] rounded-full transition-opacity duration-500"
            style={{
              transform: 'translateZ(-27px)',
              background: `radial-gradient(ellipse at center, ${selectedModel.ledGlow.replace('0.92', '0.45').replace('0.95', '0.48').replace('0.88', '0.42')} 0%, transparent 70%)`,
            }}
          />

          {/* === LEAN 6-LAYER CNC-MILLED ROUNDED ALUMINUM UNIBODY (24px deep, seamless corners, 63% fewer GPU layers) === */}
          {[
            { z: -24, inset: 1.5, top: 108, bot: 90, shadow: '0 8px 18px rgba(15,23,42,0.3)' },
            { z: -19, inset: 0.75, top: 126, bot: 108, shadow: undefined },
            { z: -14, inset: 0, top: 145, bot: 126, shadow: undefined },
            { z: -9.5, inset: 0, top: 162, bot: 144, shadow: undefined },
            { z: -5, inset: 0, top: 178, bot: 160, shadow: undefined },
            { z: -1.8, inset: 0, top: 192, bot: 174, shadow: 'inset 0 1px 0 rgba(255,255,255,0.55)' },
          ].map((slice) => (
            <div
              key={slice.z}
              aria-hidden="true"
              className="pointer-events-none absolute rounded-[36px]"
              style={{
                inset: `${slice.inset}px`,
                transform: `translateZ(${slice.z}px)`,
                background: `linear-gradient(180deg, rgb(${slice.top},${slice.top + 2},${slice.top + 6}) 0%, rgb(${slice.bot},${slice.bot + 2},${slice.bot + 6}) 100%)`,
                boxShadow: slice.shadow,
              }}
            />
          ))}

          {/* Flush Recessed Glowing Side LED Status Strip on the Front-Bottom Aluminum Bevel */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-[44px] bottom-0 left-[44px] flex h-[24px] items-center justify-end pr-[46px]"
            style={{
              transformOrigin: 'bottom center',
              transform: 'rotateX(90deg)',
            }}
          >
            {/* Machined Recessed Side LED Status Strip */}
            <div
              className="relative flex h-[6.5px] w-[178px] items-center overflow-hidden rounded-full px-[1px]"
              style={{
                background:
                  'linear-gradient(90deg, rgba(235,238,244,0.75) 0%, rgba(205,210,220,0.48) 46%, rgba(24,26,32,0.58) 100%)',
                boxShadow:
                  'inset 0 1px 2px rgba(0,0,0,0.48), 0 0.5px 0.5px rgba(255,255,255,0.55)',
              }}
            >
              <div
                ref={sideLedFillRef}
                className="ml-auto h-full rounded-full"
                style={{
                  width: `${Math.max(28, Math.min(90, progressRef.current * 0.88))}%`,
                  background: `linear-gradient(90deg, rgba(255,255,255,0.92) 0%, ${selectedModel.accent} 44%, #ffffff 100%)`,
                  boxShadow: `0 0 12px 2px ${selectedModel.ledGlow}, 0 0 4px #ffffff`,
                }}
              />
            </div>
          </div>

          {/* === MAIN CNC SANDBLASTED ALUMINUM TOP DECK FACE === */}
          <div
            className="relative h-full w-full overflow-hidden rounded-[36px] p-[28px]"
            style={{
              transformStyle: 'preserve-3d',
              background:
                'linear-gradient(155deg, #ccced2 0%, #b8bbc0 34%, #abaeb4 70%, #9fa2a8 100%)',
              boxShadow:
                'inset 0 2px 1.5px rgba(255,255,255,0.78), inset 0 -2px 4px rgba(0,0,0,0.18), inset 2px 0 3px rgba(255,255,255,0.32), inset -2px 0 3px rgba(0,0,0,0.12), 0 0 0 1px rgba(82,86,94,0.42)',
            }}
          >
            {/* Subtle Machined Chamfer Inner Rim Highlight */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-[3px] rounded-[33px]"
              style={{
                border: '1px solid rgba(255,255,255,0.34)',
                boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.45)',
              }}
            />

            {/* Mouse-Tracking Dynamic Studio Specular Sheen */}
            <div
              ref={sheenRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-[36px]"
              style={{
                background:
                  'radial-gradient(520px circle at 32% 24%, rgba(255,255,255,0.34) 0%, rgba(255,255,255,0.08) 38%, transparent 72%)',
              }}
            />

            {/* === TOP ROW: WIDE GLASS OLED STATUS BAR + KNURLED ROTARY ENCODER === */}
            <div
              className="relative mb-[22px] flex items-center justify-between gap-[24px]"
              style={{ transformStyle: 'preserve-3d' }}
            >
              {/* Recessed Glossy Obsidian OLED Status Bar */}
              <div
                key={`oled-${selectedModel.id}`}
                className="relative flex h-[78px] flex-1 items-center justify-between overflow-hidden rounded-[15px] px-[20px]"
                style={{
                  background:
                    'linear-gradient(180deg, #090a0e 0%, #050608 55%, #0a0b10 100%)',
                  boxShadow:
                    'inset 0 2px 5px rgba(0,0,0,0.92), inset 0 0 0 1px rgba(255,255,255,0.09), 0 1.5px 1px rgba(255,255,255,0.58), 0 -1px 2px rgba(0,0,0,0.32)',
                }}
              >
                {/* Glass OLED Reflection Sheen */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(166deg, rgba(255,255,255,0.11) 0%, rgba(255,255,255,0.025) 36%, transparent 52%)',
                  }}
                />

                {/* Subtle Model-Colored OLED Inner Ambient Wash */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-0 w-[180px] opacity-25"
                  style={{
                    background: `radial-gradient(circle at 22% 50%, ${selectedModel.ledGlow} 0%, transparent 72%)`,
                  }}
                />

                {/* Left Side: Active Model Icon + Name + Verb + Live Glowing % */}
                <div className="relative z-10 flex min-w-0 items-center gap-[12px]">
                  <div
                    key={`icon-${selectedModel.id}-${clickPulse}`}
                    className="flex shrink-0 items-center justify-center"
                    style={{
                      filter: `drop-shadow(0 0 8px ${selectedModel.ledGlow})`,
                    }}
                  >
                    {selectedModel.icon(30)}
                  </div>

                  <div className="flex min-w-0 items-baseline gap-[7px] whitespace-nowrap">
                    <span className="text-[19px] font-semibold tracking-[-0.025em] text-white">
                      {selectedModel.name}
                    </span>
                    <span className="text-[18px] font-normal tracking-[-0.015em] text-white/55">
                      {selectedModel.verb}
                    </span>
                    <span
                      ref={pctTextRef}
                      className="ml-0.5 bg-clip-text font-mono text-[15px] font-semibold text-transparent"
                      style={{
                        backgroundImage: selectedModel.barGradient,
                      }}
                    >
                      {initialPct}%
                    </span>
                  </div>
                </div>

                {/* Right Side: Glowing Gradient Progress Bar + White Two-Eyed Bot Slider Pill */}
                <div className="relative z-10 ml-[18px] flex h-[28px] w-[198px] shrink-0 items-center">
                  {/* Dark Track */}
                  <div className="relative h-[6px] w-full rounded-full bg-white/14">
                    {/* Luminous Gradient Fill */}
                    <div
                      ref={progressFillRef}
                      className="absolute inset-y-0 left-0 rounded-full"
                      style={{
                        width: `${initialSliderPct}%`,
                        background: selectedModel.barGradient,
                        boxShadow: `0 0 12px ${selectedModel.ledGlow}`,
                      }}
                    />

                    {/* Cute White Two-Eyed Rounded-Capsule Bot Head */}
                    <div
                      ref={botPillRef}
                      aria-hidden="true"
                      className="absolute top-1/2 flex h-[24px] w-[33px] -translate-x-1/2 -translate-y-1/2 items-center justify-center gap-[5px] rounded-[8px] bg-white"
                      style={{
                        left: `${initialSliderPct}%`,
                        boxShadow:
                          '0 2px 10px rgba(0,0,0,0.55), 0 0 12px rgba(255,255,255,0.5), inset 0 -1.5px 1px rgba(0,0,0,0.12)',
                      }}
                    >
                      <span
                        ref={eyeLeftRef}
                        className="w-[3.4px] rounded-full bg-[#090a0e] transition-[height] duration-100"
                        style={{ height: 9.5 }}
                      />
                      <span
                        ref={eyeRightRef}
                        className="w-[3.4px] rounded-full bg-[#090a0e] transition-[height] duration-100"
                        style={{ height: 9.5 }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* === TOP-RIGHT EXTRUDED KNURLED BRUSHED-ALUMINUM ROTARY KNOB === */}
              <div
                className="relative flex h-[92px] w-[92px] shrink-0 items-center justify-center"
                style={{ transformStyle: 'preserve-3d' }}
              >
                {/* Machined Circular Recessed Well */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-full"
                  style={{
                    background:
                      'radial-gradient(circle at 42% 38%, #8d9097 0%, #6d7078 72%, #555860 100%)',
                    boxShadow:
                      'inset 0 4px 10px rgba(0,0,0,0.45), 0 1.5px 1.5px rgba(255,255,255,0.65)',
                  }}
                />

                {/* Lean 4-Layer 72-Flute Knurled Cylindrical Skirt */}
                {[3, 7.5, 12, 16].map((zLayer, idx) => (
                  <div
                    key={zLayer}
                    aria-hidden="true"
                    className="pointer-events-none absolute h-[84px] w-[84px] rounded-full"
                    style={{
                      transform: `translateZ(${zLayer}px) rotate(${knobAngle}deg)`,
                      background:
                        'repeating-conic-gradient(from 0deg, #e2e5eb 0deg 2.2deg, #686c74 2.2deg 4.2deg, #bec2ca 4.2deg 5deg)',
                      boxShadow:
                        idx === 0
                          ? '3px 7px 14px rgba(15,23,42,0.48)'
                          : idx === 3
                            ? 'inset 0 0 0 1px rgba(255,255,255,0.62)'
                            : undefined,
                    }}
                  />
                ))}

                {/* Interactive Brushed-Aluminum Top Cap */}
                <button
                  type="button"
                  onPointerDown={handleKnobPointerDown}
                  onClick={handleKnobClick}
                  onWheel={handleKnobWheel}
                  aria-label="Turn or click rotary knob to scrub progress or switch model"
                  title="Click to switch model · Drag or scroll to scrub"
                  className="group relative flex h-[80px] w-[80px] cursor-grab items-center justify-center rounded-full active:cursor-grabbing"
                  style={{
                    transform: `translateZ(18.5px) rotate(${knobAngle}deg)`,
                    background:
                      'conic-gradient(from 25deg, #b8bbc1 0deg, #eef0f4 52deg, #989ca4 135deg, #dcdfe5 215deg, #8b8f97 300deg, #b8bbc1 360deg)',
                    boxShadow:
                      'inset 0 0 0 1.8px rgba(255,255,255,0.88), inset 0 -2px 5px rgba(0,0,0,0.28), 0 2px 5px rgba(0,0,0,0.32)',
                  }}
                >
                  {/* Subtle concentric lathe micro-ring */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-[5px] rounded-full border border-white/30"
                  />
                  {/* Crisp Dark Machined Indicator Notch */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-[7px] left-1/2 h-[13px] w-[3px] -translate-x-1/2 rounded-full bg-[#14161a]"
                    style={{
                      boxShadow: 'inset 0 1px 1px rgba(0,0,0,0.85), 0 0.5px 0 rgba(255,255,255,0.48)',
                    }}
                  />
                </button>
              </div>
            </div>

            {/* === 5×3 GRID OF 15 RAISED SAPPHIRE-GLASS MATTE-BLACK OLED KEYCAPS === */}
            <div
              className="grid grid-cols-5 gap-[16px]"
              style={{ transformStyle: 'preserve-3d' }}
            >
              {DECK_MODELS.map((model, idx) => {
                const isSelected = idx === selectedIndex;
                const isPressed = pressedId === model.id;
                const isHovered = hoveredId === model.id;

                return (
                  <div
                    key={model.id}
                    className="relative h-[116px] w-full rounded-[15px] p-[3px]"
                    style={{
                      transformStyle: 'preserve-3d',
                      background:
                        'linear-gradient(180deg, rgba(38,40,46,0.88) 0%, rgba(16,18,22,0.96) 100%)',
                      boxShadow:
                        'inset 0 2px 5px rgba(0,0,0,0.82), 0 1.5px 1px rgba(255,255,255,0.62)',
                    }}
                  >
                    {/* Single Crisp 3D Keycap Extruded Skirt Base (saves 30 GPU composited layers!) */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-[3px] rounded-[12.5px] transition-transform duration-100"
                      style={{
                        transform: isPressed
                          ? 'translateZ(1px) translateY(3px)'
                          : 'translateZ(3.5px) translateY(2.5px)',
                        background: '#0b0c10',
                        boxShadow: isSelected
                          ? `0 6px 14px rgba(0,0,0,0.7), 0 0 16px ${model.ledGlow.replace('0.92', '0.35').replace('0.95', '0.38').replace('0.88', '0.32')}`
                          : '0 6px 12px rgba(0,0,0,0.56)',
                      }}
                    />

                    {/* Raised Glossy Chamfered Sapphire-Glass Matte-Black OLED Keycap Top */}
                    <button
                      type="button"
                      onPointerDown={(e) => {
                        e.stopPropagation();
                        triggerModel(idx, true);
                      }}
                      onPointerEnter={() => setHoveredId(model.id)}
                      onPointerLeave={() => setHoveredId((h) => (h === model.id ? null : h))}
                      aria-label={`Select ${model.name} (${model.verb})`}
                      aria-pressed={isSelected}
                      className="relative flex h-full w-full cursor-pointer items-center justify-center overflow-hidden rounded-[12.5px] transition-transform duration-100 ease-out focus:outline-none"
                      style={{
                        transform: isPressed
                          ? 'translateZ(2.5px) translateY(3.5px) scale(0.985)'
                          : isHovered
                            ? 'translateZ(10px) translateY(-1.5px)'
                            : 'translateZ(8px)',
                        background:
                          'linear-gradient(158deg, #1b1d22 0%, #0d0e12 34%, #060709 78%, #101216 100%)',
                        boxShadow: isSelected
                          ? `inset 0 1.5px 1px rgba(255,255,255,0.34), inset 0 -2px 4px rgba(0,0,0,0.9), inset 0 0 0 1px rgba(255,255,255,0.12), 0 0 12px ${model.ledGlow.replace('0.92', '0.24').replace('0.95', '0.26').replace('0.88', '0.22')}, 0 4px 10px rgba(0,0,0,0.6)`
                          : 'inset 0 1.5px 1px rgba(255,255,255,0.26), inset 0 -2px 4px rgba(0,0,0,0.9), inset 0 0 0 1px rgba(255,255,255,0.07), 0 4px 8px rgba(0,0,0,0.52)',
                      }}
                    >
                      {/* Sculpted Inner Chamfered Glass Bevel Rim */}
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-[2.5px] rounded-[10px]"
                        style={{
                          border: '1px solid rgba(255,255,255,0.065)',
                          background:
                            'linear-gradient(148deg, rgba(255,255,255,0.09) 0%, rgba(255,255,255,0.015) 36%, transparent 56%)',
                        }}
                      />

                      {/* Soft Colored OLED Icon Halo When Active or Hovered */}
                      {(isSelected || isHovered) && (
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 rounded-[12.5px]"
                          style={{
                            opacity: isSelected ? 0.34 : 0.18,
                            background: `radial-gradient(circle at 50% 50%, ${model.ledGlow} 0%, transparent 66%)`,
                          }}
                        />
                      )}

                      {/* Studio-Quality Luminous Vector App/Model Icon */}
                      <span
                        className="relative z-10 flex items-center justify-center transition-transform duration-150"
                        style={{
                          transform: isPressed
                            ? 'scale(0.93)'
                            : isSelected || isHovered
                              ? 'scale(1.06)'
                              : 'scale(1)',
                          filter: isSelected
                            ? `drop-shadow(0 0 11px ${model.ledGlow})`
                            : isHovered
                              ? `drop-shadow(0 0 7px ${model.ledGlow})`
                              : undefined,
                        }}
                      >
                        {model.icon(50)}
                      </span>

                      {/* Sculpted Glowing Active Micro-Indicator Pip */}
                      {isSelected && (
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute bottom-[6px] left-1/2 h-[3px] w-[18px] -translate-x-1/2 rounded-full"
                          style={{
                            background: model.accent,
                            boxShadow: `0 0 10px ${model.ledGlow}`,
                          }}
                        />
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Sleek Interactive HUD Pill When Focused in Foreground (Bottom-Left so zero overlap with bottom-right dock) */}
      {focused && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="absolute bottom-6 left-5 z-30 flex items-center gap-2.5 rounded-full border border-white/85 bg-white/78 px-4 py-2 text-[12px] text-[#0a0a0a] shadow-[0_12px_32px_rgba(15,23,42,0.14),inset_0_1.5px_1px_rgba(255,255,255,0.95)] ring-1 ring-black/8 backdrop-blur-xl sm:bottom-8 sm:left-8"
        >
          <span
            className="h-2.5 w-2.5 shrink-0 rounded-full transition-colors duration-300"
            style={{
              background: selectedModel.accent,
              boxShadow: `0 0 8px ${selectedModel.ledGlow}`,
            }}
          />
          <span className="font-semibold tracking-tight">{selectedModel.name}</span>
          <span className="hidden text-black/50 sm:inline">· Click keys or turn knob</span>

          <span className="mx-0.5 h-3.5 w-[1px] bg-black/12" aria-hidden="true" />

          <button
            type="button"
            onClick={() => setAutoCycle((prev) => !prev)}
            className={`cursor-pointer rounded-full px-2.5 py-0.5 text-[11px] font-medium transition-colors ${
              autoCycle
                ? 'bg-[#0a0a0a] text-white'
                : 'bg-black/6 text-[#0a0a0a] hover:bg-black/12'
            }`}
          >
            {autoCycle ? 'Auto: ON' : 'Auto'}
          </button>

          <button
            type="button"
            onClick={() => setMuted((prev) => !prev)}
            className={`cursor-pointer rounded-full px-2.5 py-0.5 text-[11px] font-medium transition-colors ${
              muted
                ? 'bg-red-500/12 text-red-700'
                : 'bg-black/6 text-[#0a0a0a] hover:bg-black/12'
            }`}
          >
            {muted ? 'Muted' : 'Click SFX'}
          </button>
        </div>
      )}
    </div>
  );
}
