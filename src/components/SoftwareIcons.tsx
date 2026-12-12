import type { ReactNode } from 'react';

export interface SoftwareTool {
  id: string;
  name: string;
  shortName: string;
  glow: string;
  renderIcon: () => ReactNode;
}

function OfficialLogo({
  src,
  alt,
  bg = 'transparent',
  padding = 0,
  border,
}: {
  src: string;
  alt: string;
  bg?: string;
  padding?: number;
  border?: string;
}) {
  return (
    <span
      className="flex h-full w-full items-center justify-center overflow-hidden rounded-[inherit]"
      style={{
        background: bg,
        padding,
        boxSizing: 'border-box',
        border,
      }}
    >
      <img
        src={src}
        alt={alt}
        width={28}
        height={28}
        loading="eager"
        decoding="async"
        draggable={false}
        className="h-full w-full object-contain"
      />
    </span>
  );
}

export const SOFTWARE_TOOLS: SoftwareTool[] = [
  {
    id: 'after-effects',
    name: 'Adobe After Effects',
    shortName: 'After Effects',
    glow: 'rgba(139, 92, 246, 0.34)',
    renderIcon: () => <OfficialLogo src="/logos/after-effects.svg" alt="Adobe After Effects" />,
  },
  {
    id: 'premiere',
    name: 'Adobe Premiere Pro',
    shortName: 'Premiere Pro',
    glow: 'rgba(124, 58, 237, 0.34)',
    renderIcon: () => <OfficialLogo src="/logos/premiere.svg" alt="Adobe Premiere Pro" />,
  },
  {
    id: 'photoshop',
    name: 'Adobe Photoshop',
    shortName: 'Photoshop',
    glow: 'rgba(49, 168, 255, 0.34)',
    renderIcon: () => <OfficialLogo src="/logos/photoshop.svg" alt="Adobe Photoshop" />,
  },
  {
    id: 'illustrator',
    name: 'Adobe Illustrator',
    shortName: 'Illustrator',
    glow: 'rgba(255, 154, 0, 0.34)',
    renderIcon: () => <OfficialLogo src="/logos/illustrator.svg" alt="Adobe Illustrator" />,
  },
  {
    id: 'blender',
    name: 'Blender',
    shortName: 'Blender',
    glow: 'rgba(249, 115, 22, 0.34)',
    renderIcon: () => (
      <OfficialLogo
        src="/logos/blender.svg"
        alt="Blender"
        bg="#ffffff"
        padding={2.5}
        border="1px solid rgba(15,23,42,0.08)"
      />
    ),
  },
  {
    id: 'figma',
    name: 'Figma',
    shortName: 'Figma',
    glow: 'rgba(168, 85, 247, 0.34)',
    renderIcon: () => (
      <OfficialLogo src="/logos/figma.svg" alt="Figma" bg="#141418" padding={4} />
    ),
  },
  {
    id: 'higgsfield',
    name: 'Higgsfield',
    shortName: 'Higgsfield',
    glow: 'rgba(209, 254, 23, 0.48)',
    renderIcon: () => <OfficialLogo src="/logos/higgsfield.png" alt="Higgsfield" />,
  },
  {
    id: 'flow',
    name: 'Flow',
    shortName: 'Flow',
    glow: 'rgba(99, 102, 241, 0.38)',
    renderIcon: () => <OfficialLogo src="/logos/flow.png" alt="Google Flow" bg="#000000" />,
  },
  {
    id: 'chatgpt',
    name: 'ChatGPT',
    shortName: 'ChatGPT',
    glow: 'rgba(16, 185, 129, 0.34)',
    renderIcon: () => (
      <OfficialLogo src="/logos/chatgpt.svg" alt="ChatGPT" bg="#101216" padding={3} />
    ),
  },
  {
    id: 'claude',
    name: 'Claude',
    shortName: 'Claude',
    glow: 'rgba(217, 119, 87, 0.38)',
    renderIcon: () => (
      <OfficialLogo
        src="/logos/claude.svg"
        alt="Claude"
        bg="#faf4ee"
        padding={3.5}
        border="1px solid rgba(217,119,87,0.2)"
      />
    ),
  },
  {
    id: 'magnific',
    name: 'Magnific',
    shortName: 'Magnific',
    glow: 'rgba(30, 41, 59, 0.32)',
    renderIcon: () => <OfficialLogo src="/logos/magnific.png" alt="Magnific AI" bg="#000000" />,
  },
  {
    id: 'antigravity',
    name: 'Antigravity',
    shortName: 'Antigravity',
    glow: 'rgba(66, 133, 244, 0.38)',
    renderIcon: () => (
      <OfficialLogo
        src="/logos/antigravity.png"
        alt="Google Antigravity"
        bg="#ffffff"
        padding={2}
        border="1px solid rgba(15,23,42,0.08)"
      />
    ),
  },
  {
    id: 'heygen',
    name: 'HeyGen',
    shortName: 'HeyGen',
    glow: 'rgba(117, 89, 255, 0.38)',
    renderIcon: () => (
      <OfficialLogo
        src="/logos/heygen.svg"
        alt="HeyGen"
        bg="#ffffff"
        padding={3}
        border="1px solid rgba(15,23,42,0.08)"
      />
    ),
  },
  {
    id: 'elevenlabs',
    name: 'ElevenLabs',
    shortName: 'ElevenLabs',
    glow: 'rgba(15, 23, 42, 0.28)',
    renderIcon: () => (
      <OfficialLogo
        src="/logos/elevenlabs.svg"
        alt="ElevenLabs"
        bg="#ffffff"
        padding={0}
        border="1px solid rgba(15,23,42,0.08)"
      />
    ),
  },
];
