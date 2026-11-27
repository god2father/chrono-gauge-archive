import type { AspectMode, GaugeRenderer, RenderViewport, TelemetryState } from '../types';
import {
  METAL_GOLD,
  METAL_LIGHT,
  METAL_TITANIUM,
  drawBezel,
  drawDialTicks,
  drawGearWheel,
  drawHexagonPath,
  drawNeedle,
  drawSapphireGlassReflection,
  drawSunburst,
  drawTourbillonCage,
  getBrushedMetalPattern,
  getCarbonPattern,
  type GradientStop,
} from '../../engine/canvasPrimitives';
import { drawCenterStage } from '../../engine/centerStage';
import { paganiTourbillonMeta } from './meta';

/* -------------------------------------------------------------------------- */
/* Constants & layout                                                         */
/* -------------------------------------------------------------------------- */

const PHYS = paganiTourbillonMeta.physics;
const SPEED_MAX = PHYS.maxSpeedKmh;
const RPM_MAX = PHYS.maxRpm;
const REDLINE = PHYS.redlineRpm;
const ACCENT = paganiTourbillonMeta.accentColor;

const SA = (135 * Math.PI) / 180;
const EA = (405 * Math.PI) / 180;
const TAU = Math.PI * 2;
const SERIF = 'Georgia, "Times New Roman", serif';

interface Dial {
  cx: number;
  cy: number;
  r: number;
  kind: 'speed' | 'rpm';
}
interface Disc {
  cx: number;
  cy: number;
  r: number;
}
interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}
interface Layout {
  wide: boolean;
  dials: [Dial, Dial];
  stage: Rect | null;
  plate: Rect;
  hero: Disc | null;
  secs: Disc | null;
}

const LAYOUTS: Record<AspectMode, Layout> = {
  gallery: {
    wide: false,
    dials: [
      { cx: 300, cy: 388, r: 236, kind: 'speed' },
      { cx: 1140, cy: 388, r: 236, kind: 'rpm' },
    ],
    stage: null,
    plate: { x: 540, y: 126, w: 360, h: 524 },
    hero: { cx: 720, cy: 372, r: 122 },
    secs: { cx: 720, cy: 586, r: 44 },
  },
  'cockpit-wide': {
    wide: true,
    dials: [
      { cx: 330, cy: 360, r: 240, kind: 'speed' },
      { cx: 1590, cy: 360, r: 240, kind: 'rpm' },
    ],
    stage: { x: 676, y: 92, w: 568, h: 536 },
    plate: { x: 644, y: 56, w: 632, h: 608 },
    hero: null,
    secs: null,
  },
};

const clamp = (v: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, v));

/* -------------------------------------------------------------------------- */
/* Palette                                                                    */
/* -------------------------------------------------------------------------- */

interface Palette {
  bezel: readonly GradientStop[];
  plateA: string;
  plateB: string;
  ray: string;
  gold: string;
  goldDim: string;
  numeral: string;
  minor: string;
  glow: string | null;
  perlage: string;
  brushedAlpha: number;
  gearGold: [string, string];
  gearTi: [string, string];
  gearBronze: [string, string];
  needleTop: string;
  needleBottom: string;
  needleGlow: string | null;
  cage: string;
  balance: string;
  readoutInk: string;
}

function palette(night: boolean): Palette {
  return night
    ? {
        bezel: METAL_TITANIUM,
        plateA: '#14110d',
        plateB: '#050403',
        ray: 'rgba(253,224,160,0.035)',
        gold: '#fde68a',
        goldDim: 'rgba(253,224,160,0.55)',
        numeral: '#fff1c1',
        minor: 'rgba(253,224,160,0.5)',
        glow: 'rgba(250,204,21,0.85)',
        perlage: 'rgba(253,224,160,0.07)',
        brushedAlpha: 0.1,
        gearGold: ['#7a6126', '#fde68a'],
        gearTi: ['#4a525f', '#cbd5e1'],
        gearBronze: ['#74421f', '#f6ad55'],
        needleTop: '#fff0b3',
        needleBottom: '#b7791f',
        needleGlow: 'rgba(250,204,21,0.75)',
        cage: '#aab2bf',
        balance: '#c79a3c',
        readoutInk: '#fde68a',
      }
    : {
        bezel: METAL_LIGHT,
        plateA: '#2d2924',
        plateB: '#0e0c0a',
        ray: 'rgba(255,244,214,0.07)',
        gold: '#fff3c4',
        goldDim: 'rgba(255,236,180,0.7)',
        numeral: '#fffaf0',
        minor: 'rgba(255,241,200,0.78)',
        glow: null,
        perlage: 'rgba(255,255,255,0.1)',
        brushedAlpha: 0.26,
        gearGold: ['#c9a24a', '#fff1b8'],
        gearTi: ['#8a93a2', '#f1f5f9'],
        gearBronze: ['#a8643a', '#f7c59a'],
        needleTop: '#fde68a',
        needleBottom: '#a16207',
        needleGlow: null,
        cage: '#e5e7eb',
        balance: '#d4af37',
        readoutInk: '#fff3c4',
      };
}

/* -------------------------------------------------------------------------- */
/* Gear train maths — true tooth-ratio meshing                                */
/* -------------------------------------------------------------------------- */

interface GearSpec {
  n: number;
  parent: number;
  phi: number;
  spokes: number;
  tone: 0 | 1 | 2;
}

const deg = (d: number): number => (d * Math.PI) / 180;

/** Dial-local train: 15 → 21 / 17 → 11 (all pitch 16 px at 240 px dial radius). */
const DIAL_TRAIN: readonly GearSpec[] = [
  { n: 15, parent: -1, phi: 0, spokes: 5, tone: 0 },
  { n: 21, parent: 0, phi: deg(170), spokes: 6, tone: 1 },
  { n: 17, parent: 0, phi: deg(20), spokes: 5, tone: 2 },
  { n: 11, parent: 2, phi: deg(-60), spokes: 3, tone: 0 },
];

/** Hero tourbillon bridge train: 20 → 14 → 16. */
const HERO_TRAIN: readonly GearSpec[] = [
  { n: 20, parent: -1, phi: 0, spokes: 6, tone: 1 },
  { n: 14, parent: 0, phi: deg(-5), spokes: 4, tone: 0 },
  { n: 16, parent: 1, phi: deg(-20), spokes: 5, tone: 2 },
];

/**
 * Angle of a driven gear so its teeth interlock with the driver
 * (valley of gear 2 faces tooth of gear 1 along the line of centres).
 * Matches the tooth profile emitted by `drawGearWheel` (land centred at 0.41 pitch).
 */
function meshAngle(theta1: number, n1: number, n2: number, phi: number): number {
  const p1 = TAU / n1;
  const p2 = TAU / n2;
  const t10 = phi - 0.41 * p1;
  const t20 = phi + Math.PI - 0.91 * p2;
  return t20 - (theta1 - t10) * (n1 / n2);
}

function drawTrain(
  ctx: CanvasRenderingContext2D,
  train: readonly GearSpec[],
  rootX: number,
  rootY: number,
  scale: number,
  baseAngle: number,
  p: Palette
): void {
  const pitch = 16 * scale;
  const depth = 9 * scale;
  const pr = (n: number): number => (pitch * n) / TAU;
  const xs: number[] = [];
  const ys: number[] = [];
  const ths: number[] = [];
  const tones = [p.gearGold, p.gearTi, p.gearBronze];
  for (let i = 0; i < train.length; i++) {
    const g = train[i];
    if (g.parent < 0) {
      xs.push(rootX);
      ys.push(rootY);
      ths.push(baseAngle);
    } else {
      const pa = train[g.parent];
      const dist = pr(pa.n) + pr(g.n) + 0.8 * scale;
      xs.push(xs[g.parent] + Math.cos(g.phi) * dist);
      ys.push(ys[g.parent] + Math.sin(g.phi) * dist);
      ths.push(meshAngle(ths[g.parent], pa.n, g.n, g.phi));
    }
    const [fill, edge] = tones[g.tone];
    drawGearWheel(ctx, xs[i], ys[i], pr(g.n) + depth / 2, g.n, ths[i], {
      color: fill,
      strokeColor: edge,
      spokeCount: g.spokes,
      toothDepth: depth,
      hubColor: '#0b0a08',
    });
  }
}

/* -------------------------------------------------------------------------- */
/* Animated phase accumulators (continuous under changing RPM)                */
/* -------------------------------------------------------------------------- */

let phaseGear = 0;
let phaseTourbillon = 0;
let lastElapsed = Number.NaN;

function advancePhases(state: TelemetryState): void {
  const t = state.elapsedSec;
  if (!Number.isFinite(lastElapsed) || t < lastElapsed || t - lastElapsed > 0.25) {
    lastElapsed = t;
    return;
  }
  const dt = t - lastElapsed;
  lastElapsed = t;
  const rn = clamp(state.rpm / RPM_MAX, 0, 1);
  phaseGear += dt * (0.35 + rn * 5.2);
  phaseTourbillon += dt * (0.9 + rn * 2.4);
}

/* -------------------------------------------------------------------------- */
/* Static helpers                                                             */
/* -------------------------------------------------------------------------- */

function drawHexScrew(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, rot: number): void {
  ctx.save();
  ctx.beginPath();
  ctx.arc(x + 1.2, y + 1.8, r + 0.6, 0, TAU);
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fill();
  drawHexagonPath(ctx, x, y, r, { rotation: rot });
  const g = ctx.createLinearGradient(x - r, y - r, x + r, y + r);
  g.addColorStop(0, '#f8fafc');
  g.addColorStop(0.5, '#6b7280');
  g.addColorStop(1, '#d1d5db');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.6)';
  ctx.lineWidth = 0.9;
  ctx.stroke();
  drawHexagonPath(ctx, x, y, r * 0.44, { rotation: rot + Math.PI / 6 });
  ctx.fillStyle = '#0b0b0d';
  ctx.fill();
  ctx.restore();
}

function paintBackground(ctx: CanvasRenderingContext2D, vp: RenderViewport, night: boolean): void {
  const { width: W, height: H } = vp;
  ctx.fillStyle = '#050505';
  ctx.fillRect(0, 0, W, H);
  const carbon = getCarbonPattern(ctx);
  if (carbon) {
    ctx.fillStyle = carbon;
    ctx.fillRect(0, 0, W, H);
  }
  const ov = ctx.createRadialGradient(W / 2, H * 0.45, 60, W / 2, H / 2, W * 0.62);
  if (night) {
    ov.addColorStop(0, 'rgba(150,105,45,0.10)');
    ov.addColorStop(1, 'rgba(0,0,0,0.88)');
  } else {
    ov.addColorStop(0, 'rgba(255,225,160,0.2)');
    ov.addColorStop(0.55, 'rgba(120,90,40,0.06)');
    ov.addColorStop(1, 'rgba(0,0,0,0.72)');
  }
  ctx.fillStyle = ov;
  ctx.fillRect(0, 0, W, H);
  if (!night) {
    const sheen = ctx.createLinearGradient(0, 0, W, H);
    sheen.addColorStop(0, 'rgba(255,255,255,0.0)');
    sheen.addColorStop(0.42, 'rgba(255,255,255,0.07)');
    sheen.addColorStop(0.5, 'rgba(255,255,255,0.0)');
    ctx.fillStyle = sheen;
    ctx.fillRect(0, 0, W, H);
  }
}

function drawPlate(ctx: CanvasRenderingContext2D, rc: Rect, p: Palette, night: boolean): void {
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(rc.x + 4, rc.y + 8, rc.w, rc.h, 36);
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fill();

  ctx.beginPath();
  ctx.roundRect(rc.x, rc.y, rc.w, rc.h, 36);
  ctx.fillStyle = night ? '#16130f' : '#26221d';
  ctx.fill();
  ctx.clip();
  const brushed = getBrushedMetalPattern(ctx);
  if (brushed) {
    ctx.globalAlpha = night ? 0.35 : 0.7;
    ctx.fillStyle = brushed;
    ctx.fillRect(rc.x, rc.y, rc.w, rc.h);
    ctx.globalAlpha = 1;
  }
  const g = ctx.createLinearGradient(rc.x, rc.y, rc.x + rc.w, rc.y + rc.h);
  g.addColorStop(0, night ? 'rgba(255,230,170,0.05)' : 'rgba(255,240,200,0.22)');
  g.addColorStop(0.5, 'rgba(0,0,0,0.25)');
  g.addColorStop(1, night ? 'rgba(255,230,170,0.04)' : 'rgba(255,240,200,0.14)');
  ctx.fillStyle = g;
  ctx.fillRect(rc.x, rc.y, rc.w, rc.h);
  ctx.restore();

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(rc.x, rc.y, rc.w, rc.h, 36);
  ctx.strokeStyle = p.goldDim;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.beginPath();
  ctx.roundRect(rc.x + 8, rc.y + 8, rc.w - 16, rc.h - 16, 30);
  ctx.strokeStyle = 'rgba(0,0,0,0.5)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();

  const inset = 22;
  const corners: ReadonlyArray<readonly [number, number]> = [
    [rc.x + inset, rc.y + inset],
    [rc.x + rc.w - inset, rc.y + inset],
    [rc.x + inset, rc.y + rc.h - inset],
    [rc.x + rc.w - inset, rc.y + rc.h - inset],
  ];
  corners.forEach(([bx, by], i) => drawHexScrew(ctx, bx, by, 6, i * 0.35));
}

function drawEngraving(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  size: number,
  p: Palette,
  alpha = 1
): void {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = `italic 600 ${size}px ${SERIF}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(0,0,0,0.65)';
  ctx.fillText(text, x + 1, y + 1.5);
  ctx.fillStyle = p.goldDim;
  ctx.fillText(text, x, y);
  ctx.restore();
}

/** Perlage (overlapping circular graining) over a disc region. */
function drawPerlage(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rad: number,
  step: number,
  color: string
): void {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, rad, 0, TAU);
  ctx.clip();
  ctx.beginPath();
  let row = 0;
  for (let y = cy - rad; y <= cy + rad; y += step * 0.866) {
    const off = (row++ % 2) * step * 0.5;
    for (let x = cx - rad + off; x <= cx + rad; x += step) {
      ctx.moveTo(x + step * 0.46, y);
      ctx.arc(x, y, step * 0.46, 0, TAU);
    }
  }
  ctx.strokeStyle = color;
  ctx.lineWidth = 0.9;
  ctx.stroke();
  ctx.restore();
}

function drawDialStatic(
  ctx: CanvasRenderingContext2D,
  d: Dial,
  lay: Layout,
  p: Palette,
  night: boolean
): void {
  const { cx, cy, r, kind } = d;
  const isRpm = kind === 'rpm';

  drawBezel(ctx, cx, cy, r, 18, p.bezel, { shadowAlpha: 0.85, innerRimColor: '#050403' });
  // Eight exposed hex screws around the bezel shoulder.
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * TAU + Math.PI / 8;
    drawHexScrew(ctx, cx + Math.cos(a) * (r + 9), cy + Math.sin(a) * (r + 9), 5.2, a);
  }

  // Skeleton interior: sunray plate + perlage + brushed chapter annulus.
  drawSunburst(ctx, cx, cy, r, p.plateA, p.plateB, p.ray, 96);
  drawPerlage(ctx, cx, cy, r * 0.68, 9, p.perlage);

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, TAU);
  ctx.arc(cx, cy, r * 0.7, 0, TAU, true);
  ctx.clip('evenodd');
  const brushed = getBrushedMetalPattern(ctx);
  if (brushed) {
    ctx.globalAlpha = p.brushedAlpha;
    ctx.fillStyle = brushed;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  }
  ctx.restore();

  // Floating inner chapter ring
  ctx.save();
  const rg = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
  rg.addColorStop(0, 'rgba(255,255,255,0.55)');
  rg.addColorStop(0.5, 'rgba(60,56,50,0.8)');
  rg.addColorStop(1, 'rgba(255,255,255,0.4)');
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.7, 0, TAU);
  ctx.strokeStyle = rg;
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.7 - 3.2, 0, TAU);
  ctx.strokeStyle = 'rgba(0,0,0,0.55)';
  ctx.lineWidth = 1;
  ctx.stroke();
  // Gold scale track
  ctx.beginPath();
  ctx.arc(cx, cy, r - 7, SA, EA);
  ctx.strokeStyle = p.goldDim;
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.restore();

  // Redline band (tachometer)
  const rpmMaxK = RPM_MAX / 1000;
  const redK = REDLINE / 1000;
  if (isRpm) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r - 7, SA + (redK / rpmMaxK) * (EA - SA), EA);
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 5;
    if (night) {
      ctx.shadowColor = 'rgba(239,68,68,0.8)';
      ctx.shadowBlur = 10;
    }
    ctx.stroke();
    ctx.restore();
  }

  // Scale + numerals (static, exposed gold italic)
  const size = Math.round(r * 0.1);
  drawDialTicks(ctx, cx, cy, r, {
    min: 0,
    max: isRpm ? rpmMaxK : SPEED_MAX,
    startAngle: SA,
    endAngle: EA,
    majorStep: isRpm ? 1 : 40,
    minorStep: isRpm ? 0.2 : 10,
    midStep: isRpm ? undefined : 20,
    labelStep: isRpm ? 1 : 40,
    redlineStart: isRpm ? redK : undefined,
    tickOuterOffset: 12,
    majorLength: 22,
    midLength: 15,
    minorLength: 9,
    labelRadiusOffset: 52,
    majorWidth: 3.2,
    midWidth: 2,
    minorWidth: 1.2,
    majorColor: p.gold,
    minorColor: p.minor,
    redlineColor: '#ef4444',
    labelColor: p.numeral,
    labelFont: `italic 700 ${size}px ${SERIF}`,
    glowColor: p.glow,
    glowBlur: 9,
  });

  // Readout window
  const wx = cx - r * 0.33;
  const wy = cy + r * 0.4;
  const ww = r * 0.66;
  const wh = r * 0.19;
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(wx, wy, ww, wh, 8);
  ctx.fillStyle = '#040302';
  ctx.fill();
  const wg = ctx.createLinearGradient(wx, wy, wx + ww, wy + wh);
  wg.addColorStop(0, p.gold);
  wg.addColorStop(0.5, 'rgba(120,100,50,0.6)');
  wg.addColorStop(1, p.goldDim);
  ctx.strokeStyle = wg;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();

  drawEngraving(ctx, isRpm ? 'GIRI / MIN  ×1000' : 'KM / H', cx, cy + r * 0.68, 13, p);

  // Fuel / coolant micro-bar frame
  const bw = 104;
  const by = cy + r * 0.79;
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(cx - bw / 2, by, bw, 8, 4);
  ctx.fillStyle = 'rgba(0,0,0,0.7)';
  ctx.fill();
  ctx.strokeStyle = p.goldDim;
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();
  drawEngraving(ctx, isRpm ? 'C°' : 'FUEL', cx - bw / 2 - 20, by + 4, 11, p);
  drawEngraving(ctx, isRpm ? 'HOT' : 'F', cx + bw / 2 + 18, by + 4, 11, p);

  // 12 o'clock jewelled aperture (hosts a live tourbillon in cockpit-wide)
  const tx = cx;
  const ty = cy - r * 0.42;
  const tr = r * 0.2;
  drawBezel(ctx, tx, ty, tr, 5, METAL_GOLD as readonly GradientStop[], {
    shadowAlpha: 0.6,
    innerRimColor: '#060504',
  });
  ctx.save();
  ctx.beginPath();
  ctx.arc(tx, ty, tr, 0, TAU);
  ctx.fillStyle = '#060504';
  ctx.fill();
  ctx.restore();
  if (!lay.wide) {
    // Gallery: aperture is a jewelled bridge cartouche instead
    drawEngraving(ctx, 'Nº 05', tx, ty - 6, 15, p);
    ctx.save();
    ctx.beginPath();
    ctx.arc(tx, ty + 14, 5, 0, TAU);
    ctx.fillStyle = '#dc2626';
    ctx.shadowColor = night ? 'rgba(239,68,68,0.9)' : 'transparent';
    ctx.shadowBlur = night ? 8 : 0;
    ctx.fill();
    ctx.restore();
  }
}

function drawHeroStatic(ctx: CanvasRenderingContext2D, h: Disc, p: Palette): void {
  drawBezel(ctx, h.cx, h.cy, h.r, 15, METAL_GOLD as readonly GradientStop[], {
    shadowAlpha: 0.8,
    innerRimColor: '#050403',
  });
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * TAU + 0.26;
    drawHexScrew(ctx, h.cx + Math.cos(a) * (h.r + 7.5), h.cy + Math.sin(a) * (h.r + 7.5), 4.2, a);
  }
  drawSunburst(ctx, h.cx, h.cy, h.r, p.plateA, p.plateB, p.ray, 72);
  drawPerlage(ctx, h.cx, h.cy, h.r, 8, p.perlage);
  // Minute track
  ctx.save();
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * TAU - Math.PI / 2;
    const maj = i % 5 === 0;
    ctx.beginPath();
    ctx.moveTo(h.cx + Math.cos(a) * (h.r - 6), h.cy + Math.sin(a) * (h.r - 6));
    ctx.lineTo(h.cx + Math.cos(a) * (h.r - (maj ? 18 : 12)), h.cy + Math.sin(a) * (h.r - (maj ? 18 : 12)));
    ctx.strokeStyle = maj ? p.gold : p.minor;
    ctx.lineWidth = maj ? 2.4 : 1;
    if (p.glow && maj) {
      ctx.shadowColor = p.glow;
      ctx.shadowBlur = 7;
    } else {
      ctx.shadowBlur = 0;
    }
    ctx.stroke();
  }
  ctx.restore();
  drawEngraving(ctx, 'TOURBILLON', h.cx, h.cy + h.r * 0.72, 14, p);
  drawEngraving(ctx, 'VOLANT · 1801', h.cx, h.cy - h.r * 0.68, 11, p, 0.85);
}

function drawSecondsStatic(ctx: CanvasRenderingContext2D, s: Disc, p: Palette): void {
  drawBezel(ctx, s.cx, s.cy, s.r, 7, METAL_GOLD as readonly GradientStop[], {
    shadowAlpha: 0.7,
    innerRimColor: '#050403',
  });
  drawSunburst(ctx, s.cx, s.cy, s.r, p.plateA, p.plateB, p.ray, 48);
  ctx.save();
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * TAU - Math.PI / 2;
    const maj = i % 5 === 0;
    ctx.beginPath();
    ctx.moveTo(s.cx + Math.cos(a) * (s.r - 3), s.cy + Math.sin(a) * (s.r - 3));
    ctx.lineTo(s.cx + Math.cos(a) * (s.r - (maj ? 10 : 6)), s.cy + Math.sin(a) * (s.r - (maj ? 10 : 6)));
    ctx.strokeStyle = maj ? p.gold : p.minor;
    ctx.lineWidth = maj ? 1.8 : 0.9;
    ctx.stroke();
  }
  ctx.restore();
  drawEngraving(ctx, 'SEC', s.cx, s.cy + s.r * 0.46, 10, p);
}

function drawStageFrame(ctx: CanvasRenderingContext2D, st: Rect, p: Palette): void {
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(st.x - 8, st.y - 8, st.w + 16, st.h + 16, 30);
  ctx.fillStyle = '#050403';
  ctx.fill();
  const g = ctx.createLinearGradient(st.x, st.y, st.x + st.w, st.y + st.h);
  g.addColorStop(0, '#fff1b8');
  g.addColorStop(0.3, '#8a6a22');
  g.addColorStop(0.55, '#f1d27a');
  g.addColorStop(0.8, '#5f4614');
  g.addColorStop(1, '#e8c867');
  ctx.strokeStyle = g;
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.beginPath();
  ctx.roundRect(st.x - 1, st.y - 1, st.w + 2, st.h + 2, 23);
  ctx.strokeStyle = 'rgba(0,0,0,0.8)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
  drawHexScrew(ctx, st.x + st.w / 2, st.y - 22, 5, 0.2);
  drawHexScrew(ctx, st.x + st.w / 2, st.y + st.h + 22, 5, 0.5);
  drawEngraving(ctx, 'SKELETON  TOURBILLON · SÉRIE V', st.x + st.w / 2, 30, 15, p);
}

/* -------------------------------------------------------------------------- */
/* Static layer                                                               */
/* -------------------------------------------------------------------------- */

function renderStatic(ctx: CanvasRenderingContext2D, vp: RenderViewport, state: TelemetryState): void {
  const night = state.nightMode;
  const lay = LAYOUTS[vp.aspectMode];
  const p = palette(night);

  paintBackground(ctx, vp, night);
  drawPlate(ctx, lay.plate, p, night);
  if (lay.hero) drawHeroStatic(ctx, lay.hero, p);
  if (lay.secs) drawSecondsStatic(ctx, lay.secs, p);
  if (lay.stage) drawStageFrame(ctx, lay.stage, p);
  for (const d of lay.dials) drawDialStatic(ctx, d, lay, p, night);

  if (!lay.wide) {
    drawEngraving(ctx, 'HORLOGERIE DE BORD · ARCHIVE Nº 05', vp.width / 2, 56, 20, p);
    drawEngraving(ctx, 'SKELETON TOURBILLON — HUAYRA · UTOPIA LINEAGE', vp.width / 2, vp.height - 52, 16, p, 0.9);
  } else {
    drawEngraving(ctx, 'HORLOGERIE DE BORD · Nº 05', vp.width / 2, vp.height - 22, 14, p, 0.85);
  }
}

/* -------------------------------------------------------------------------- */
/* Dynamic layer                                                              */
/* -------------------------------------------------------------------------- */

function drawBar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  y: number,
  frac: number,
  color: string,
  glow: string | null
): void {
  const bw = 104;
  const w = Math.max(2, (bw - 4) * clamp(frac, 0, 1));
  ctx.save();
  if (glow) {
    ctx.shadowColor = glow;
    ctx.shadowBlur = 8;
  }
  ctx.beginPath();
  ctx.roundRect(cx - bw / 2 + 2, y + 2, w, 4, 2);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

function drawDialDynamic(
  ctx: CanvasRenderingContext2D,
  d: Dial,
  lay: Layout,
  state: TelemetryState,
  p: Palette,
  night: boolean
): void {
  const { cx, cy, r, kind } = d;
  const isRpm = kind === 'rpm';
  const s = r / 240;

  // Gear train clipped inside floating inner chapter ring (speed dial turns counter to tach dial)
  const base = phaseGear * (isRpm ? 1 : -0.82);
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.69, 0, TAU);
  ctx.clip();
  drawTrain(ctx, DIAL_TRAIN, cx, cy, s, base, p);
  ctx.restore();

  // 12 o'clock jewelled aperture (hosts a live tourbillon in cockpit-wide, cartouche in gallery)
  const tx = cx;
  const ty = cy - r * 0.42;
  const tr = r * 0.2;
  ctx.save();
  ctx.beginPath();
  ctx.arc(tx, ty, tr, 0, TAU);
  ctx.fillStyle = '#060504';
  ctx.fill();
  ctx.strokeStyle = p.goldDim;
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.restore();
  if (lay.wide) {
    drawTourbillonCage(ctx, tx, ty, r * 0.185, phaseTourbillon * (isRpm ? 1 : -1), {
      cageColor: p.cage,
      balanceColor: p.balance,
      jewelColor: '#dc2626',
    });
  } else {
    drawEngraving(ctx, 'Nº 05', tx, ty - 6, 15, p);
    ctx.save();
    ctx.beginPath();
    ctx.arc(tx, ty + 14, 5, 0, TAU);
    ctx.fillStyle = '#dc2626';
    ctx.fill();
    ctx.restore();
  }

  // Readout window plate (floats cleanly over spinning gear train)
  const wx = cx - r * 0.33;
  const wy = cy + r * 0.4;
  const ww = r * 0.66;
  const wh = r * 0.19;
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(wx, wy, ww, wh, 8);
  ctx.fillStyle = '#040302';
  ctx.fill();
  ctx.strokeStyle = p.goldDim;
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.restore();

  // Readout
  const value = isRpm ? state.gear : Math.round(clamp(state.speedKmh, 0, 999));
  const text = isRpm
    ? state.gear === 'P' || state.gear === 'N'
      ? String(state.gear)
      : `D${state.gear}`
    : String(value);
  ctx.save();
  ctx.font = `italic 700 ${Math.round(r * 0.145)}px ${SERIF}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = p.readoutInk;
  if (night) {
    ctx.shadowColor = 'rgba(250,204,21,0.8)';
    ctx.shadowBlur = 10;
  }
  ctx.fillText(text, cx, cy + r * 0.495);
  ctx.restore();

  // Fuel (speed dial) / coolant (tach dial) micro-bars
  const by = cy + r * 0.79;
  if (isRpm) {
    const t = clamp((state.coolantTempC - 70) / 40, 0, 1);
    drawBar(ctx, cx, by, t, t > 0.85 ? '#ef4444' : p.gold, p.glow);
  } else {
    const f = clamp(state.fuelPct, 0, 1);
    drawBar(ctx, cx, by, f, f < 0.15 ? '#ef4444' : p.gold, p.glow);
  }

  // Redline breathing warning
  if (isRpm && state.rpm >= REDLINE) {
    const pulse = 0.45 + 0.4 * Math.sin(state.elapsedSec * 14);
    ctx.save();
    ctx.globalAlpha *= pulse;
    ctx.beginPath();
    ctx.arc(cx, cy, r - 7, SA + (REDLINE / RPM_MAX) * (EA - SA), EA);
    ctx.strokeStyle = '#ff3b30';
    ctx.lineWidth = 9;
    ctx.shadowColor = '#ff3b30';
    ctx.shadowBlur = 18;
    ctx.stroke();
    ctx.restore();
  }

  // Needle
  const norm = isRpm ? state.rpm / RPM_MAX : state.speedKmh / SPEED_MAX;
  const ang = SA + clamp(norm, 0, 1) * (EA - SA);
  drawNeedle(ctx, cx, cy, r - 28, r * 0.2, ang, {
    colorTop: p.needleTop,
    colorBottom: p.needleBottom,
    glowColor: p.needleGlow,
    glowBlur: 14,
    tipColor: '#ef4444',
    hubRadius: 17,
    halfWidth: 5,
  });

  drawSapphireGlassReflection(ctx, cx, cy, r, night ? 0.05 : 0.1);
}

function renderDynamic(ctx: CanvasRenderingContext2D, vp: RenderViewport, state: TelemetryState): void {
  const night = state.nightMode;
  const lay = LAYOUTS[vp.aspectMode];
  const p = palette(night);
  const ig = clamp(state.ignition, 0, 1);

  advancePhases(state);

  // Ignition veil: the whole static plate fades up with power-on.
  if (ig < 1) {
    ctx.fillStyle = `rgba(0,0,0,${((1 - ig) * 0.86).toFixed(3)})`;
    ctx.fillRect(0, 0, vp.width, vp.height);
  }
  if (ig <= 0.01) return;

  ctx.save();
  ctx.globalAlpha = ig;

  // Hero tourbillon bridge (gallery)
  if (lay.hero) {
    const h = lay.hero;
    ctx.save();
    ctx.beginPath();
    ctx.arc(h.cx, h.cy, h.r - 1, 0, TAU);
    ctx.clip();
    drawTrain(ctx, HERO_TRAIN, h.cx - 96, h.cy + 70, 1, -phaseGear * 0.8, p);
    drawTourbillonCage(ctx, h.cx, h.cy - 6, h.r * 0.62, phaseTourbillon, {
      cageColor: p.cage,
      balanceColor: p.balance,
      jewelColor: '#dc2626',
      armCount: 3,
    });
    ctx.restore();
    drawSapphireGlassReflection(ctx, h.cx, h.cy, h.r, night ? 0.06 : 0.13);
  }

  // Running seconds (elapsedSec) sub-dial
  if (lay.secs) {
    const s = lay.secs;
    const a = ((state.elapsedSec % 60) / 60) * TAU - Math.PI / 2;
    ctx.save();
    ctx.translate(s.cx, s.cy);
    ctx.rotate(a);
    ctx.beginPath();
    ctx.moveTo(-9, 0);
    ctx.lineTo(s.r - 8, 0);
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.restore();
    ctx.beginPath();
    ctx.arc(s.cx, s.cy, 3.2, 0, TAU);
    ctx.fillStyle = p.gold;
    ctx.fill();
  }

  for (const d of lay.dials) drawDialDynamic(ctx, d, lay, state, p, night);

  if (lay.stage) {
    drawCenterStage(ctx, lay.stage.x, lay.stage.y, lay.stage.w, lay.stage.h, state, ACCENT, {
      styleVariant: 'luxury',
      borderRadius: 22,
      feather: false,
    });
  }

  ctx.restore();
}

export const paganiTourbillonRenderer: GaugeRenderer = {
  renderStatic,
  renderDynamic,
};
