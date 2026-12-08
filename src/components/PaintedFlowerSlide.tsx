import { useCallback, useEffect, useRef, useState, type MouseEvent } from 'react';
import { PROFILE } from '../data/portfolio';
import type { ContactIntent } from '../routes';

interface PaintedFlowerSlideProps {
  onOpenContact: (intent: ContactIntent) => void;
}

type MeadowSpecies = 'rose' | 'coral' | 'yarrow' | 'bluebell' | 'lavender' | 'trumpet';

interface LeafSeed {
  t: number; // position along stem (0.18..0.68)
  side: -1 | 1;
  length: number;
  width: number;
  angleOffset: number;
  color: [number, number, number];
}

interface MeadowFlower {
  species: MeadowSpecies;
  rootX: number;
  rootY: number;
  ctrlX: number;
  ctrlY: number;
  tipX: number;
  tipY: number;
  createdAt: number;
  lifespan: number; // 4000ms
  size: number;
  swayPhase: number;
  swayAmp: number;
  seed: number;
  leaves: LeafSeed[];
}

interface Butterfly {
  phaseX: number;
  phaseY: number;
  speedX: number;
  speedY: number;
  flapSpeed: number;
  wingColor: [number, number, number];
  accentColor: [number, number, number];
  size: number;
  prevX: number;
  prevY: number;
}

const LIFESPAN_MS = 4000;
const SPECIES_LIST: MeadowSpecies[] = [
  'rose',
  'coral',
  'yarrow',
  'bluebell',
  'lavender',
  'trumpet',
];

const LEAF_GREENS: [number, number, number][] = [
  [84, 122, 62],
  [104, 140, 74],
  [70, 106, 56],
  [124, 146, 78],
];

function rgba(rgb: [number, number, number], a: number): string {
  return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${Math.max(0, Math.min(1, a)).toFixed(3)})`;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function easeOutQuart(t: number): number {
  return 1 - Math.pow(1 - t, 4);
}

function quadPoint(
  p0x: number,
  p0y: number,
  p1x: number,
  p1y: number,
  p2x: number,
  p2y: number,
  t: number
): [number, number] {
  const mt = 1 - t;
  return [
    mt * mt * p0x + 2 * mt * t * p1x + t * t * p2x,
    mt * mt * p0y + 2 * mt * t * p1y + t * t * p2y,
  ];
}

function createMeadowFlower(
  tipX: number,
  tipY: number,
  canvasHeight: number,
  now: number,
  forcedSpecies?: MeadowSpecies
): MeadowFlower {
  const species =
    forcedSpecies ?? SPECIES_LIST[Math.floor(Math.random() * SPECIES_LIST.length)];

  const rootY = canvasHeight + 6;
  const rootX = tipX + (Math.random() - 0.5) * 65;
  const stemHeight = Math.max(95, rootY - tipY);
  const bend = (Math.random() - 0.5) * Math.min(80, stemHeight * 0.25);
  const ctrlX = (rootX + tipX) * 0.5 + bend;
  const ctrlY = rootY - stemHeight * (0.48 + Math.random() * 0.14);

  const leafCount = 2 + Math.floor(Math.random() * 2);
  const leaves: LeafSeed[] = [];
  for (let i = 0; i < leafCount; i++) {
    leaves.push({
      t: 0.22 + i * 0.17 + Math.random() * 0.08,
      side: i % 2 === 0 ? -1 : 1,
      length: 22 + Math.random() * 22,
      width: 7 + Math.random() * 6,
      angleOffset: (Math.random() - 0.5) * 0.35,
      color: LEAF_GREENS[Math.floor(Math.random() * LEAF_GREENS.length)],
    });
  }

  return {
    species,
    rootX,
    rootY,
    ctrlX,
    ctrlY,
    tipX,
    tipY,
    createdAt: now,
    lifespan: LIFESPAN_MS,
    size: 28 + Math.random() * 16,
    swayPhase: Math.random() * Math.PI * 2,
    swayAmp: 2.5 + Math.random() * 3.5,
    seed: Math.random() * 100,
    leaves,
  };
}

function drawStemAndLeaves(
  ctx: CanvasRenderingContext2D,
  flower: MeadowFlower,
  stemT: number,
  leafT: number,
  fade: number,
  liveCtrlX: number,
  liveCtrlY: number,
  liveTipX: number,
  liveTipY: number
) {
  const segments = 22;
  const activeSegments = Math.max(1, Math.round(segments * stemT));

  ctx.save();
  ctx.lineCap = 'round';
  for (let i = 0; i < activeSegments; i++) {
    const t0 = i / segments;
    const t1 = Math.min(stemT, (i + 1) / segments);
    const [x0, y0] = quadPoint(
      flower.rootX,
      flower.rootY,
      liveCtrlX,
      liveCtrlY,
      liveTipX,
      liveTipY,
      t0
    );
    const [x1, y1] = quadPoint(
      flower.rootX,
      flower.rootY,
      liveCtrlX,
      liveCtrlY,
      liveTipX,
      liveTipY,
      t1
    );
    const width = 2.5 - t0 * 1.15;

    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.strokeStyle = `rgba(98, 134, 72, ${(0.32 * fade).toFixed(3)})`;
    ctx.lineWidth = width + 1.5;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.strokeStyle = `rgba(74, 108, 54, ${(0.82 * fade).toFixed(3)})`;
    ctx.lineWidth = width;
    ctx.stroke();
  }

  // Painted watercolor leaves sprouting along the stem
  if (leafT > 0.02) {
    for (const leaf of flower.leaves) {
      if (stemT < leaf.t) continue;
      const localGrow = easeOutCubic(Math.min(1, (stemT - leaf.t) / 0.35)) * leafT;
      const [lx, ly] = quadPoint(
        flower.rootX,
        flower.rootY,
        liveCtrlX,
        liveCtrlY,
        liveTipX,
        liveTipY,
        leaf.t
      );
      const len = leaf.length * localGrow;
      const w = leaf.width * localGrow;
      const angle = (leaf.side === -1 ? -Math.PI * 0.72 : -Math.PI * 0.28) + leaf.angleOffset;

      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(angle);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(len * 0.45, -w, len, 0);
      ctx.quadraticCurveTo(len * 0.45, w * 0.9, 0, 0);
      ctx.closePath();
      ctx.fillStyle = rgba(leaf.color, 0.72 * fade);
      ctx.fill();
      ctx.restore();
    }
  }
  ctx.restore();
}

// 1. Rose-pink 5-petal wildflower with deep crimson center ring & white eye (left of reference)
function drawRoseBlossom(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  bloom: number,
  fade: number,
  seed: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(seed);

  const count = 5;
  for (let i = 0; i < count; i++) {
    const a = (Math.PI * 2 * i) / count + Math.sin(seed + i) * 0.14;
    const len = size * (0.9 + Math.sin(seed + i * 2) * 0.14) * bloom;
    const w = len * 0.62;

    ctx.save();
    ctx.rotate(a);
    const grad = ctx.createRadialGradient(len * 0.2, 0, 1, len * 0.45, 0, len);
    grad.addColorStop(0, `rgba(185, 28, 60, ${(0.82 * fade).toFixed(3)})`);
    grad.addColorStop(0.35, `rgba(225, 112, 134, ${(0.68 * fade).toFixed(3)})`);
    grad.addColorStop(1, `rgba(248, 190, 200, ${(0.42 * fade).toFixed(3)})`);

    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(len * 0.35, -w * 0.72, len * 0.92, -w * 0.62, len, 0);
    ctx.bezierCurveTo(len * 0.92, w * 0.62, len * 0.35, w * 0.72, 0, 0);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.restore();
  }

  // Crisp bright paper-white center ring surrounded by tiny berry dots (matches reference)
  ctx.beginPath();
  ctx.arc(0, 0, size * 0.18 * bloom, 0, Math.PI * 2);
  ctx.fillStyle = `rgba(255, 252, 250, ${(0.95 * fade).toFixed(3)})`;
  ctx.fill();

  for (let d = 0; d < 8; d++) {
    const a = (Math.PI * 2 * d) / 8 + seed;
    const r = size * 0.22 * bloom;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * r, Math.sin(a) * r, 1.4 * bloom, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(145, 18, 45, ${(0.85 * fade).toFixed(3)})`;
    ctx.fill();
  }
  ctx.restore();
}

// 2. Coral-orange multi-bloom spray (second from left in reference)
function drawCoralSpray(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  bloom: number,
  fade: number,
  seed: number
) {
  const florets = [
    { dx: -size * 0.45, dy: -size * 0.22, s: size * 0.48 },
    { dx: size * 0.42, dy: -size * 0.14, s: size * 0.44 },
    { dx: 0, dy: -size * 0.42, s: size * 0.52 },
    { dx: -size * 0.16, dy: size * 0.12, s: size * 0.4 },
  ];

  ctx.save();
  ctx.translate(x, y);

  for (let idx = 0; idx < florets.length; idx++) {
    const f = florets[idx];
    const fx = f.dx * bloom;
    const fy = f.dy * bloom;

    // Delicate green twiglet
    ctx.beginPath();
    ctx.moveTo(0, size * 0.25);
    ctx.quadraticCurveTo(fx * 0.4, fy * 0.4, fx, fy);
    ctx.strokeStyle = `rgba(82, 118, 60, ${(0.72 * fade).toFixed(3)})`;
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // 4 coral-peach watercolor petals
    ctx.save();
    ctx.translate(fx, fy);
    for (let p = 0; p < 4; p++) {
      const a = (Math.PI * 2 * p) / 4 + seed + idx;
      const pl = f.s * bloom;
      ctx.save();
      ctx.rotate(a);
      const grad = ctx.createRadialGradient(pl * 0.2, 0, 0.5, pl * 0.5, 0, pl);
      grad.addColorStop(0, `rgba(224, 68, 36, ${(0.82 * fade).toFixed(3)})`);
      grad.addColorStop(0.55, `rgba(246, 136, 98, ${(0.64 * fade).toFixed(3)})`);
      grad.addColorStop(1, `rgba(253, 206, 186, ${(0.35 * fade).toFixed(3)})`);
      ctx.beginPath();
      ctx.ellipse(pl * 0.5, 0, pl * 0.52, pl * 0.36, 0, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.restore();
    }
    ctx.beginPath();
    ctx.arc(0, 0, 2.2 * bloom, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(92, 22, 16, ${(0.85 * fade).toFixed(3)})`;
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();
}

// 3. Golden-yellow umbel / yarrow spray (center of reference)
function drawYellowYarrow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  bloom: number,
  fade: number,
  seed: number
) {
  ctx.save();
  ctx.translate(x, y);

  const rays = 8;
  for (let i = 0; i < rays; i++) {
    const t = i / (rays - 1);
    const angle = -Math.PI * 0.85 + t * Math.PI * 0.7;
    const r = size * (0.75 + Math.sin(seed + i * 1.7) * 0.22) * bloom;
    const bx = Math.cos(angle) * r;
    const by = Math.sin(angle) * r;

    ctx.beginPath();
    ctx.moveTo(0, size * 0.22);
    ctx.lineTo(bx, by);
    ctx.strokeStyle = `rgba(94, 126, 62, ${(0.68 * fade).toFixed(3)})`;
    ctx.lineWidth = 1.1;
    ctx.stroke();

    // Soft buttercup watercolor dab cluster
    const g = ctx.createRadialGradient(bx, by, 1, bx, by, 9 * bloom);
    g.addColorStop(0, `rgba(245, 178, 22, ${(0.88 * fade).toFixed(3)})`);
    g.addColorStop(0.65, `rgba(252, 211, 77, ${(0.65 * fade).toFixed(3)})`);
    g.addColorStop(1, `rgba(254, 240, 138, 0)`);
    ctx.beginPath();
    ctx.arc(bx, by, 9 * bloom, 0, Math.PI * 2);
    ctx.fillStyle = g;
    ctx.fill();

    // Tiny floating pollen dot above
    ctx.beginPath();
    ctx.arc(bx + Math.sin(seed + i) * 5, by - 8 * bloom, 1.5 * bloom, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(234, 158, 16, ${(0.75 * fade).toFixed(3)})`;
    ctx.fill();
  }

  ctx.restore();
}

// 4. Drooping bluebell arch (blue blossoms right-of-center in reference)
function drawBluebell(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  bloom: number,
  fade: number
) {
  ctx.save();
  ctx.translate(x, y);

  // Arching tip curving gracefully down-right
  const archX = size * 0.65 * bloom;
  const archY = size * 0.85 * bloom;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(archX * 0.85, -size * 0.25 * bloom, archX, archY);
  ctx.strokeStyle = `rgba(82, 118, 60, ${(0.78 * fade).toFixed(3)})`;
  ctx.lineWidth = 1.4;
  ctx.stroke();

  const bells = [0.35, 0.58, 0.8, 1.0];
  for (let i = 0; i < bells.length; i++) {
    const bt = bells[i];
    const [bx, by] = quadPoint(0, 0, archX * 0.85, -size * 0.25 * bloom, archX, archY, bt);
    const bs = (9 + i * 1.4) * bloom;

    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(0.22 - i * 0.08);
    const grad = ctx.createLinearGradient(0, 0, 0, bs * 1.4);
    grad.addColorStop(0, `rgba(76, 122, 206, ${(0.82 * fade).toFixed(3)})`);
    grad.addColorStop(0.7, `rgba(128, 168, 236, ${(0.64 * fade).toFixed(3)})`);
    grad.addColorStop(1, `rgba(198, 220, 252, ${(0.4 * fade).toFixed(3)})`);

    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-bs * 0.75, bs * 0.4, -bs * 0.9, bs * 1.2, -bs * 0.55, bs * 1.4);
    ctx.quadraticCurveTo(0, bs * 1.05, bs * 0.55, bs * 1.4);
    ctx.bezierCurveTo(bs * 0.9, bs * 1.2, bs * 0.75, bs * 0.4, 0, 0);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();
}

// 5. Purple lavender floret spike (second from right in reference)
function drawLavenderSpike(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  bloom: number,
  fade: number
) {
  ctx.save();
  ctx.translate(x, y);

  const spikeH = size * 1.65 * bloom;
  ctx.beginPath();
  ctx.moveTo(0, size * 0.4);
  ctx.lineTo(0, -spikeH);
  ctx.strokeStyle = `rgba(82, 114, 62, ${(0.76 * fade).toFixed(3)})`;
  ctx.lineWidth = 1.4;
  ctx.stroke();

  const tiers = 7;
  for (let i = 0; i < tiers; i++) {
    const frac = i / (tiers - 1);
    const ty = size * 0.2 - frac * spikeH;
    const spread = (1 - frac * 0.58) * 9.5 * bloom;
    const rx = (6.8 - frac * 2.8) * bloom;
    const ry = (4.5 - frac * 1.6) * bloom;

    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(side * spread * 0.6, ty, rx, ry, side * 0.35, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(132, 68, 138, ${((0.62 + (1 - frac) * 0.2) * fade).toFixed(3)})`;
      ctx.fill();
    }
    ctx.beginPath();
    ctx.ellipse(0, ty - 1, rx * 0.85, ry * 0.85, 0, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(168, 106, 174, ${(0.58 * fade).toFixed(3)})`;
    ctx.fill();
  }

  ctx.restore();
}

// 6. Magenta-pink trumpet bell blossom (far right of reference)
function drawPinkTrumpet(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  bloom: number,
  fade: number,
  seed: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.sin(seed) * 0.45);

  const h = size * 0.95 * bloom;
  const w = size * 0.65 * bloom;

  // Bell/trumpet watercolor wash
  const grad = ctx.createLinearGradient(0, 0, 0, -h);
  grad.addColorStop(0, `rgba(190, 44, 108, ${(0.85 * fade).toFixed(3)})`);
  grad.addColorStop(0.55, `rgba(228, 102, 152, ${(0.72 * fade).toFixed(3)})`);
  grad.addColorStop(1, `rgba(248, 174, 204, ${(0.52 * fade).toFixed(3)})`);

  ctx.beginPath();
  ctx.moveTo(-w * 0.16, 0);
  ctx.bezierCurveTo(-w * 0.35, -h * 0.55, -w * 0.82, -h * 0.85, -w * 0.72, -h);
  ctx.quadraticCurveTo(0, -h * 0.84, w * 0.72, -h);
  ctx.bezierCurveTo(w * 0.82, -h * 0.85, w * 0.35, -h * 0.55, w * 0.16, 0);
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.fill();

  // Green calyx cup at base
  ctx.beginPath();
  ctx.ellipse(0, 2, w * 0.22, h * 0.16, 0, 0, Math.PI * 2);
  ctx.fillStyle = `rgba(82, 118, 60, ${(0.88 * fade).toFixed(3)})`;
  ctx.fill();

  ctx.restore();
}

function drawMeadowFlower(ctx: CanvasRenderingContext2D, flower: MeadowFlower, now: number) {
  const age = now - flower.createdAt;
  if (age < 0 || age >= flower.lifespan) return;

  // 4-second lifecycle: root-up growth -> blooming -> breeze -> soft fade
  const stemT = easeOutCubic(Math.min(1, age / 520));
  const leafT = easeOutCubic(Math.min(1, Math.max(0, (age - 180) / 520)));
  const bloomT = easeOutQuart(Math.min(1, Math.max(0, (age - 340) / 720)));
  const fade = age < 3200 ? 1 : Math.max(0, 1 - (age - 3200) / 800);

  const sway = Math.sin(age * 0.0024 + flower.swayPhase) * flower.swayAmp * stemT;
  const liveTipX = flower.tipX + sway;
  const liveTipY = flower.tipY;
  const liveCtrlX = flower.ctrlX + sway * 0.45;
  const liveCtrlY = flower.ctrlY;

  drawStemAndLeaves(
    ctx,
    flower,
    stemT,
    leafT,
    fade,
    liveCtrlX,
    liveCtrlY,
    liveTipX,
    liveTipY
  );

  if (bloomT <= 0.01) return;

  const [hx, hy] = quadPoint(
    flower.rootX,
    flower.rootY,
    liveCtrlX,
    liveCtrlY,
    liveTipX,
    liveTipY,
    stemT
  );

  switch (flower.species) {
    case 'rose':
      drawRoseBlossom(ctx, hx, hy, flower.size, bloomT, fade, flower.seed);
      break;
    case 'coral':
      drawCoralSpray(ctx, hx, hy, flower.size, bloomT, fade, flower.seed);
      break;
    case 'yarrow':
      drawYellowYarrow(ctx, hx, hy, flower.size, bloomT, fade, flower.seed);
      break;
    case 'bluebell':
      drawBluebell(ctx, hx, hy, flower.size, bloomT, fade);
      break;
    case 'lavender':
      drawLavenderSpike(ctx, hx, hy, flower.size, bloomT, fade);
      break;
    case 'trumpet':
      drawPinkTrumpet(ctx, hx, hy, flower.size, bloomT, fade, flower.seed);
      break;
  }
}

function drawWatercolorButterfly(
  ctx: CanvasRenderingContext2D,
  b: Butterfly,
  width: number,
  height: number,
  now: number
) {
  const t = now * 0.001;
  // Smooth continuous figure-8 / wandering flight path across the full-width canvas
  const x =
    width * (0.5 + 0.36 * Math.sin(t * b.speedX + b.phaseX) + 0.08 * Math.cos(t * b.speedX * 2.1));
  const y =
    height *
    (0.45 + 0.28 * Math.sin(t * b.speedY + b.phaseY) + 0.07 * Math.sin(t * b.speedY * 1.9));

  const dx = x - b.prevX;
  const dy = y - b.prevY;
  b.prevX = x;
  b.prevY = y;

  const heading = Math.atan2(dy, dx);
  const flap = 0.22 + 0.78 * Math.abs(Math.sin(t * b.flapSpeed + b.phaseX));
  const s = b.size;

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(heading + Math.PI * 0.5);

  // Left & Right delicate translucent watercolor wings flapping
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.scale(side * flap, 1);

    // Upper wing
    const g1 = ctx.createRadialGradient(s * 0.3, -s * 0.2, 1, s * 0.5, -s * 0.25, s);
    g1.addColorStop(0, rgba(b.accentColor, 0.85));
    g1.addColorStop(0.55, rgba(b.wingColor, 0.68));
    g1.addColorStop(1, rgba(b.wingColor, 0.32));
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(s * 0.6, -s * 0.95, s * 1.35, -s * 0.55, s * 0.95, s * 0.08);
    ctx.quadraticCurveTo(s * 0.45, s * 0.16, 0, 0);
    ctx.closePath();
    ctx.fillStyle = g1;
    ctx.fill();

    // Lower wing
    ctx.beginPath();
    ctx.moveTo(0, s * 0.05);
    ctx.bezierCurveTo(s * 0.72, s * 0.15, s * 0.78, s * 0.78, s * 0.28, s * 0.75);
    ctx.quadraticCurveTo(s * 0.06, s * 0.45, 0, s * 0.05);
    ctx.closePath();
    ctx.fillStyle = rgba(b.wingColor, 0.6);
    ctx.fill();

    ctx.restore();
  }

  // Tiny dark ink butterfly body & antennae
  ctx.beginPath();
  ctx.ellipse(0, s * 0.1, 1.3, s * 0.38, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(42, 36, 40, 0.85)';
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(-0.5, -s * 0.25);
  ctx.quadraticCurveTo(-s * 0.22, -s * 0.58, -s * 0.3, -s * 0.62);
  ctx.moveTo(0.5, -s * 0.25);
  ctx.quadraticCurveTo(s * 0.22, -s * 0.58, s * 0.3, -s * 0.62);
  ctx.strokeStyle = 'rgba(42, 36, 40, 0.6)';
  ctx.lineWidth = 0.75;
  ctx.stroke();

  ctx.restore();
}

export function PaintedFlowerSlide({ onOpenContact }: PaintedFlowerSlideProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const flowersRef = useRef<MeadowFlower[]>([]);
  const butterfliesRef = useRef<Butterfly[]>([
    {
      phaseX: 0.4,
      phaseY: 1.1,
      speedX: 0.42,
      speedY: 0.61,
      flapSpeed: 10.5,
      wingColor: [244, 146, 174], // Soft watercolor rose-pink (matches reference!)
      accentColor: [198, 56, 98],
      size: 13.5,
      prevX: 400,
      prevY: 220,
    },
    {
      phaseX: 3.3,
      phaseY: 2.2,
      speedX: 0.35,
      speedY: 0.54,
      flapSpeed: 12.2,
      wingColor: [122, 168, 236], // Delicate periwinkle-sky watercolor butterfly
      accentColor: [68, 108, 196],
      size: 12.5,
      prevX: 820,
      prevY: 320,
    },
  ]);

  const [activeCount, setActiveCount] = useState(0);

  const renderLoop = useCallback((now: number) => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = container.clientWidth;
    const height = container.clientHeight;

    if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    // Prune wildflowers older than 4 seconds
    const prevLen = flowersRef.current.length;
    flowersRef.current = flowersRef.current.filter((f) => now - f.createdAt < f.lifespan);
    if (flowersRef.current.length !== prevLen) {
      setActiveCount(flowersRef.current.length);
    }

    for (const flower of flowersRef.current) {
      drawMeadowFlower(ctx, flower, now);
    }

    // Always draw the 2 flying watercolor butterflies
    for (const butterfly of butterfliesRef.current) {
      drawWatercolorButterfly(ctx, butterfly, width, height, now);
    }
  }, []);

  useEffect(() => {
    let rafId = 0;
    let isVisible = true;

    const tick = (now: number) => {
      if (isVisible) {
        renderLoop(now);
      }
      rafId = window.requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { rootMargin: '200px' }
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, [renderLoop]);

  const handleCanvasClick = (event: MouseEvent<HTMLDivElement>) => {
    const container = containerRef.current;
    if (!container) return;

    const rect = container.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = Math.min(rect.height - 65, Math.max(60, event.clientY - rect.top));
    const now = performance.now();

    const primary = createMeadowFlower(x, y, rect.height, now);
    const spawned: MeadowFlower[] = [primary];

    // Sprout a smaller companion wildflower beside it ~50% of the time for natural meadow clusters
    if (Math.random() > 0.45) {
      const dir = Math.random() > 0.5 ? 1 : -1;
      const sideX = Math.max(30, Math.min(rect.width - 30, x + dir * (34 + Math.random() * 34)));
      const sideY = Math.min(rect.height - 55, y + 24 + Math.random() * 44);
      spawned.push(createMeadowFlower(sideX, sideY, rect.height, now + 90));
    }

    flowersRef.current = [...flowersRef.current.slice(-36), ...spawned];
    setActiveCount(flowersRef.current.length);
  };

  return (
    <div
      ref={containerRef}
      onClick={handleCanvasClick}
      className="relative mt-20 flex min-h-[560px] w-full flex-col justify-between overflow-hidden border-t border-black/10 bg-[#fefefe] px-5 py-14 text-[#0a0a0a] select-none sm:min-h-[640px] sm:px-8 sm:py-20 md:px-10"
    >
      {/* Full-Width Watercolor Wildflower Meadow & 2 Flying Butterflies Canvas */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1] h-full w-full"
      />

      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col justify-between">
        {/* Top Row */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="text-[13px] uppercase tracking-[0.14em] text-black/45">
            Let&apos;s Collaborate · {PROFILE.location}
          </p>

          <span className="rounded-full border border-black/12 bg-[#fefefe]/85 px-3.5 py-1 text-[12px] text-black/60 backdrop-blur-xs">
            {activeCount === 0
              ? 'Click anywhere to grow watercolor wildflowers'
              : `${activeCount} blooming · fades after 4s`}
          </span>
        </div>

        {/* Main Closing Slide Copy + Actions */}
        <div className="my-14 max-w-2xl">
          <h3
            className="tracking-tight text-[#0a0a0a]"
            style={{
              fontFamily: 'var(--font-heading)',
              fontSize: 'clamp(34px, 5.5vw, 62px)',
              lineHeight: 1.05,
            }}
          >
            Let&apos;s create visuals that leave an impact.
          </h3>
          <p className="mt-4 text-[17px] text-black/60">
            {PROFILE.email} · {PROFILE.phone}
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onOpenContact('General Inquiry');
              }}
              className="cursor-pointer whitespace-nowrap rounded-full bg-[#0a0a0a] px-6 py-3 text-[15px] text-white transition-opacity hover:opacity-85"
            >
              Start a project
            </button>
            <a
              href={PROFILE.phoneHref}
              onClick={(e) => e.stopPropagation()}
              className="inline-flex items-center justify-center whitespace-nowrap rounded-full border border-black/20 bg-[#fefefe]/85 px-6 py-3 text-[15px] text-[#0a0a0a] backdrop-blur-xs transition-colors hover:bg-[#0a0a0a] hover:text-white"
            >
              Call {PROFILE.phone}
            </a>
          </div>
        </div>

        {/* Bottom Hint */}
        <p className="text-[13px] text-black/45">
          Click anywhere to grow meadow wildflowers from the root — they fade softly after 4
          seconds.
        </p>
      </div>
    </div>
  );
}
