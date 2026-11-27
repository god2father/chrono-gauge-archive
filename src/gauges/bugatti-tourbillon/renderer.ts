import type { AspectMode, GaugeRenderer, RenderViewport, TelemetryState } from '../types';
import {
  METAL_DARK,
  METAL_LIGHT,
  METAL_TITANIUM,
  drawBezel,
  drawDialTicks,
  drawGearWheel,
  drawMetalRivet,
  drawNeedle,
  drawSapphireGlassReflection,
  drawSubDial,
  drawSunburst,
  drawTourbillonCage,
  getBrushedMetalPattern,
  type GradientStop,
} from '../../engine/canvasPrimitives';
import { drawCenterStage } from '../../engine/centerStage';
import { bugattiTourbillonMeta } from './meta';

/* -------------------------------------------------------------------------- */
/* Constants & Precomputed Layouts                                            */
/* -------------------------------------------------------------------------- */

const PHYS = bugattiTourbillonMeta.physics;
const SPEED_MAX = PHYS.maxSpeedKmh; // 450 km/h
const RPM_MAX = PHYS.maxRpm; // 9000 rpm
const REDLINE = PHYS.redlineRpm; // 8200 rpm
const ACCENT = bugattiTourbillonMeta.accentColor;

const SA = (135 * Math.PI) / 180;
const EA = (405 * Math.PI) / 180;
const TAU = Math.PI * 2;
const SANS = '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
const MONO = '"JetBrains Mono", ui-monospace, SFMono-Regular, monospace';

interface PodGeom {
  cx: number;
  cy: number;
  r: number;
}

interface Layout {
  wide: boolean;
  left: PodGeom;
  center: PodGeom;
  right: PodGeom;
}

const LAYOUTS: Record<AspectMode, Layout> = {
  gallery: {
    wide: false,
    left: { cx: 285, cy: 415, r: 186 },
    center: { cx: 720, cy: 405, r: 248 },
    right: { cx: 1155, cy: 415, r: 186 },
  },
  'cockpit-wide': {
    wide: true,
    left: { cx: 408, cy: 368, r: 232 },
    center: { cx: 960, cy: 368, r: 276 },
    right: { cx: 1512, cy: 368, r: 232 },
  },
};

const clamp = (v: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, v));

/* -------------------------------------------------------------------------- */
/* Day / Night Horological Palette                                            */
/* -------------------------------------------------------------------------- */

interface Palette {
  bgCore: string;
  bgMid: string;
  bgEdge: string;
  cLineStroke: string;
  bridgeTop: string;
  bridgeMid: string;
  bridgeDark: string;
  bridgeEdge: string;
  bezelHero: readonly GradientStop[];
  bezelSide: readonly GradientStop[];
  cavityCenter: string;
  cavityEdge: string;
  chapterInner: string;
  chapterOuter: string;
  racingBlue: string;
  racingBlueGlow: string | null;
  tickMajor: string;
  tickMinor: string;
  numeral: string;
  subText: string;
  readoutBg: string;
  readoutBorder: string;
  readoutText: string;
  gearBlue: [string, string];
  gearSilver: [string, string];
  gearGold: [string, string];
  needleSpeedTop: string;
  needleSpeedBottom: string;
  needleSpeedGlow: string | null;
  needleRpmTop: string;
  needleRpmBottom: string;
  needleRpmGlow: string | null;
  cageColor: string;
  balanceColor: string;
  glassIntensity: number;
}

function getPalette(night: boolean): Palette {
  return night
    ? {
        bgCore: '#0c2146',
        bgMid: '#060e1f',
        bgEdge: '#020409',
        cLineStroke: 'rgba(59, 130, 246, 0.24)',
        bridgeTop: '#475569',
        bridgeMid: '#1e293b',
        bridgeDark: '#0b1120',
        bridgeEdge: 'rgba(148, 163, 184, 0.4)',
        bezelHero: METAL_LIGHT,
        bezelSide: METAL_TITANIUM,
        cavityCenter: '#0f1d3a',
        cavityEdge: '#03060f',
        chapterInner: '#132241',
        chapterOuter: '#060c1a',
        racingBlue: '#2563eb',
        racingBlueGlow: 'rgba(59, 130, 246, 0.72)',
        tickMajor: '#f8fafc',
        tickMinor: 'rgba(147, 197, 253, 0.48)',
        numeral: '#f8fafc',
        subText: '#93c5fd',
        readoutBg: 'rgba(3, 8, 20, 0.92)',
        readoutBorder: 'rgba(59, 130, 246, 0.55)',
        readoutText: '#f8fafc',
        gearBlue: ['rgba(37, 99, 235, 0.42)', 'rgba(147, 197, 253, 0.78)'],
        gearSilver: ['rgba(100, 116, 139, 0.45)', 'rgba(226, 232, 240, 0.78)'],
        gearGold: ['rgba(161, 98, 7, 0.46)', 'rgba(253, 224, 71, 0.78)'],
        needleSpeedTop: '#f87171',
        needleSpeedBottom: '#991b1b',
        needleSpeedGlow: 'rgba(239, 68, 68, 0.65)',
        needleRpmTop: '#60a5fa',
        needleRpmBottom: '#1d4ed8',
        needleRpmGlow: 'rgba(59, 130, 246, 0.65)',
        cageColor: '#cbd5e1',
        balanceColor: '#d4af37',
        glassIntensity: 0.14,
      }
    : {
        bgCore: '#d8e2f0',
        bgMid: '#aebfd6',
        bgEdge: '#697b96',
        cLineStroke: 'rgba(29, 78, 216, 0.25)',
        bridgeTop: '#f1f5f9',
        bridgeMid: '#94a3b8',
        bridgeDark: '#475569',
        bridgeEdge: 'rgba(255, 255, 255, 0.7)',
        bezelHero: METAL_LIGHT,
        bezelSide: METAL_DARK,
        cavityCenter: '#1b2c4e',
        cavityEdge: '#091122',
        chapterInner: '#1c2b47',
        chapterOuter: '#0c1528',
        racingBlue: '#1d4ed8',
        racingBlueGlow: null,
        tickMajor: '#ffffff',
        tickMinor: 'rgba(191, 219, 254, 0.62)',
        numeral: '#f8fafc',
        subText: '#bfdbfe',
        readoutBg: 'rgba(9, 17, 34, 0.92)',
        readoutBorder: 'rgba(96, 165, 250, 0.7)',
        readoutText: '#ffffff',
        gearBlue: ['rgba(37, 99, 235, 0.52)', 'rgba(191, 219, 254, 0.9)'],
        gearSilver: ['rgba(148, 163, 184, 0.56)', 'rgba(248, 250, 252, 0.92)'],
        gearGold: ['rgba(180, 120, 25, 0.55)', 'rgba(254, 240, 138, 0.9)'],
        needleSpeedTop: '#ef4444',
        needleSpeedBottom: '#7f1d1d',
        needleSpeedGlow: null,
        needleRpmTop: '#3b82f6',
        needleRpmBottom: '#1e3a8a',
        needleRpmGlow: null,
        cageColor: '#e2e8f0',
        balanceColor: '#eab308',
        glassIntensity: 0.2,
      };
}

/* -------------------------------------------------------------------------- */
/* Continuous Phase Accumulators for Smooth RPM-Coupled Gears                 */
/* -------------------------------------------------------------------------- */

let gearPhase = 0;
let tourbillonPhase = 0;
let lastSec = Number.NaN;

function stepHorologyClocks(state: TelemetryState): void {
  const t = state.elapsedSec;
  if (!Number.isFinite(lastSec) || t < lastSec || t - lastSec > 0.25) {
    lastSec = t;
    return;
  }
  const dt = t - lastSec;
  lastSec = t;
  const rpmNorm = clamp(state.rpm / RPM_MAX, 0, 1);
  const spdNorm = clamp(state.speedKmh / SPEED_MAX, 0, 1);
  gearPhase += dt * (0.45 + rpmNorm * 4.4 + spdNorm * 1.4);
  tourbillonPhase += dt * (1.1 + rpmNorm * 2.8);
}

/* -------------------------------------------------------------------------- */
/* True Tooth-Ratio Meshing Gear Train                                        */
/* -------------------------------------------------------------------------- */

interface GearNode {
  teeth: number;
  parent: number;
  angleDeg: number;
  spokes: number;
  tone: 0 | 1 | 2;
}

const HERO_GEAR_TRAIN: readonly GearNode[] = [
  { teeth: 18, parent: -1, angleDeg: 0, spokes: 6, tone: 1 },
  { teeth: 14, parent: 0, angleDeg: -38, spokes: 5, tone: 0 },
  { teeth: 15, parent: 0, angleDeg: 142, spokes: 5, tone: 2 },
  { teeth: 11, parent: 1, angleDeg: 28, spokes: 4, tone: 1 },
];

const TACH_GEAR_TRAIN: readonly GearNode[] = [
  { teeth: 16, parent: -1, angleDeg: 0, spokes: 5, tone: 0 },
  { teeth: 12, parent: 0, angleDeg: 215, spokes: 4, tone: 1 },
  { teeth: 13, parent: 0, angleDeg: -22, spokes: 5, tone: 2 },
];

function computeMeshedAngle(theta1: number, n1: number, n2: number, phi: number): number {
  const p1 = TAU / n1;
  const p2 = TAU / n2;
  const t10 = phi - 0.41 * p1;
  const t20 = phi + Math.PI - 0.91 * p2;
  return t20 - (theta1 - t10) * (n1 / n2);
}

function drawMeshedTrain(
  ctx: CanvasRenderingContext2D,
  nodes: readonly GearNode[],
  rootX: number,
  rootY: number,
  scale: number,
  baseAngle: number,
  p: Palette
): void {
  const pitch = 15.5 * scale;
  const depth = 8.5 * scale;
  const pitchR = (n: number): number => (pitch * n) / TAU;
  const tones = [p.gearBlue, p.gearSilver, p.gearGold];

  const xs: number[] = [];
  const ys: number[] = [];
  const angs: number[] = [];

  for (let i = 0; i < nodes.length; i++) {
    const g = nodes[i];
    if (g.parent < 0) {
      xs.push(rootX);
      ys.push(rootY);
      angs.push(baseAngle);
    } else {
      const parent = nodes[g.parent];
      const phi = (g.angleDeg * Math.PI) / 180;
      const dist = pitchR(parent.teeth) + pitchR(g.teeth) + 0.7 * scale;
      xs.push(xs[g.parent] + Math.cos(phi) * dist);
      ys.push(ys[g.parent] + Math.sin(phi) * dist);
      angs.push(computeMeshedAngle(angs[g.parent], parent.teeth, g.teeth, phi));
    }
    const [fill, stroke] = tones[g.tone];
    drawGearWheel(ctx, xs[i], ys[i], pitchR(g.teeth) + depth * 0.5, g.teeth, angs[i], {
      color: fill,
      strokeColor: stroke,
      spokeCount: g.spokes,
      toothDepth: depth,
      hubColor: '#060c1a',
    });
  }
}

/* -------------------------------------------------------------------------- */
/* Static Architectural Backdrop & Milled Titanium Fixed-Hub Chassis          */
/* -------------------------------------------------------------------------- */

function drawBackdrop(ctx: CanvasRenderingContext2D, vp: RenderViewport, p: Palette, night: boolean): void {
  const { width: W, height: H } = vp;
  const bg = ctx.createRadialGradient(W * 0.5, H * 0.42, 60, W * 0.5, H * 0.5, W * 0.68);
  bg.addColorStop(0, p.bgCore);
  bg.addColorStop(0.55, p.bgMid);
  bg.addColorStop(1, p.bgEdge);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Subtle brushed titanium finish across stage
  const brushed = getBrushedMetalPattern(ctx);
  if (brushed) {
    ctx.save();
    ctx.globalAlpha = night ? 0.14 : 0.16;
    ctx.fillStyle = brushed;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }

  // Architectural C-line sweeping sapphire arcs (original geometry motif)
  ctx.save();
  ctx.strokeStyle = p.cLineStroke;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(W * 0.5, H * 0.5, Math.min(W, H) * 0.56, -Math.PI * 0.85, Math.PI * 0.85);
  ctx.stroke();

  ctx.strokeStyle = night ? 'rgba(148, 163, 184, 0.1)' : 'rgba(15, 23, 42, 0.12)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(W * 0.5, H * 0.5, Math.min(W, H) * 0.62, 0, TAU);
  ctx.stroke();
  ctx.restore();
}

function drawTitaniumBridgeChassis(
  ctx: CanvasRenderingContext2D,
  lay: Layout,
  p: Palette,
  night: boolean
): void {
  const { left, center, right } = lay;

  ctx.save();
  // Drop shadow under milled titanium bridge
  ctx.shadowColor = 'rgba(0, 0, 0, 0.65)';
  ctx.shadowBlur = 22;
  ctx.shadowOffsetY = 10;

  const bridgeGrad = ctx.createLinearGradient(left.cx, center.cy - 90, right.cx, center.cy + 90);
  bridgeGrad.addColorStop(0, p.bridgeDark);
  bridgeGrad.addColorStop(0.25, p.bridgeTop);
  bridgeGrad.addColorStop(0.5, p.bridgeMid);
  bridgeGrad.addColorStop(0.75, p.bridgeTop);
  bridgeGrad.addColorStop(1, p.bridgeDark);

  // Twin sculpted upper & lower horizontal titanium trusses connecting the 3 pods
  const drawStrut = (yOff: number, thickness: number) => {
    ctx.beginPath();
    ctx.moveTo(left.cx, left.cy + yOff - thickness * 0.5);
    ctx.quadraticCurveTo(center.cx, center.cy + yOff * 1.18 - thickness * 0.7, right.cx, right.cy + yOff - thickness * 0.5);
    ctx.lineTo(right.cx, right.cy + yOff + thickness * 0.5);
    ctx.quadraticCurveTo(center.cx, center.cy + yOff * 1.18 + thickness * 0.7, left.cx, left.cy + yOff + thickness * 0.5);
    ctx.closePath();
    ctx.fillStyle = bridgeGrad;
    ctx.fill();
    ctx.strokeStyle = p.bridgeEdge;
    ctx.lineWidth = 1.4;
    ctx.stroke();
  };

  drawStrut(-88, 30);
  drawStrut(88, 30);

  // Fixed steering-column vertical stanchion anchoring the central pod
  const stemW = lay.wide ? 78 : 70;
  const stemTop = center.cy + center.r * 0.72;
  const stemBot = lay.wide ? 710 : 776;
  ctx.beginPath();
  ctx.moveTo(center.cx - stemW * 0.55, stemTop);
  ctx.lineTo(center.cx + stemW * 0.55, stemTop);
  ctx.lineTo(center.cx + stemW * 0.72, stemBot);
  ctx.lineTo(center.cx - stemW * 0.72, stemBot);
  ctx.closePath();
  ctx.fillStyle = bridgeGrad;
  ctx.fill();
  ctx.strokeStyle = p.bridgeEdge;
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // Central milled channel groove on stanchion
  ctx.shadowBlur = 0;
  ctx.beginPath();
  ctx.roundRect(center.cx - 12, stemTop + 18, 24, Math.max(24, stemBot - stemTop - 36), 6);
  ctx.fillStyle = night ? 'rgba(2, 6, 23, 0.72)' : 'rgba(15, 23, 42, 0.35)';
  ctx.fill();
  ctx.strokeStyle = p.bridgeEdge;
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();

  // Machined anchor bolts on the bridge junctions
  const bolts: ReadonlyArray<readonly [number, number]> = [
    [(left.cx + center.cx) * 0.5, center.cy - 98],
    [(left.cx + center.cx) * 0.5, center.cy + 98],
    [(right.cx + center.cx) * 0.5, center.cy - 98],
    [(right.cx + center.cx) * 0.5, center.cy + 98],
    [center.cx - stemW * 0.38, stemBot - 22],
    [center.cx + stemW * 0.38, stemBot - 22],
  ];
  for (let i = 0; i < bolts.length; i++) {
    drawMetalRivet(ctx, bolts[i][0], bolts[i][1], 5.2, -0.5 + i * 0.45);
  }
}

/* -------------------------------------------------------------------------- */
/* Pod Static Drawings                                                        */
/* -------------------------------------------------------------------------- */

function drawPodBezelWithScrews(
  ctx: CanvasRenderingContext2D,
  pod: PodGeom,
  thick: number,
  stops: readonly GradientStop[],
  screwCount: number
): void {
  drawBezel(ctx, pod.cx, pod.cy, pod.r, thick, stops, {
    shadowAlpha: 0.84,
    innerRimColor: '#040814',
    innerLipHighlight: true,
  });
  for (let i = 0; i < screwCount; i++) {
    const a = (i / screwCount) * TAU + Math.PI / screwCount;
    drawMetalRivet(
      ctx,
      pod.cx + Math.cos(a) * (pod.r + thick * 0.52),
      pod.cy + Math.sin(a) * (pod.r + thick * 0.52),
      Math.max(3.6, thick * 0.24),
      a + 0.5
    );
  }
}

function drawHeroSpeedPodStatic(
  ctx: CanvasRenderingContext2D,
  pod: PodGeom,
  p: Palette,
  night: boolean
): void {
  const { cx, cy, r } = pod;
  drawPodBezelWithScrews(ctx, pod, 18, p.bezelHero, 12);

  // Outer dark sapphire chapter annulus
  drawSunburst(ctx, cx, cy, r, p.chapterInner, p.chapterOuter, 'rgba(147,197,253,0.035)', 96);

  // Deep recessed inner skeleton cavity (gears spin inside this radius)
  const cavR = r * 0.64;
  ctx.save();
  const cg = ctx.createRadialGradient(cx, cy - cavR * 0.2, cavR * 0.08, cx, cy, cavR);
  cg.addColorStop(0, p.cavityCenter);
  cg.addColorStop(1, p.cavityEdge);
  ctx.beginPath();
  ctx.arc(cx, cy, cavR, 0, TAU);
  ctx.fillStyle = cg;
  ctx.fill();
  ctx.strokeStyle = 'rgba(191, 219, 254, 0.35)';
  ctx.lineWidth = 2.2;
  ctx.stroke();
  ctx.restore();

  // Signature French Racing Blue anodized inner sapphire ring
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r - 8, 0, TAU);
  ctx.strokeStyle = p.racingBlue;
  ctx.lineWidth = 6.5;
  if (p.racingBlueGlow) {
    ctx.shadowColor = p.racingBlueGlow;
    ctx.shadowBlur = 14;
  }
  ctx.stroke();

  // Inner metallic hair-line accent inside the racing blue ring
  ctx.shadowBlur = 0;
  ctx.beginPath();
  ctx.arc(cx, cy, r - 12.5, 0, TAU);
  ctx.strokeStyle = 'rgba(226, 232, 240, 0.35)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();

  // 0 – 450 km/h precision scale
  const fontSize = Math.round(r * 0.098);
  drawDialTicks(ctx, cx, cy, r, {
    min: 0,
    max: SPEED_MAX,
    startAngle: SA,
    endAngle: EA,
    majorStep: 50,
    midStep: 25,
    minorStep: 10,
    labelStep: 50,
    redlineStart: 400,
    tickOuterOffset: 15,
    majorLength: 24,
    midLength: 16,
    minorLength: 10,
    labelRadiusOffset: Math.round(r * 0.225),
    majorWidth: 3.4,
    midWidth: 2,
    minorWidth: 1.25,
    majorColor: p.tickMajor,
    minorColor: p.tickMinor,
    redlineColor: '#ef4444',
    labelColor: p.numeral,
    labelFont: `700 ${fontSize}px ${SANS}`,
    glowColor: night ? 'rgba(96, 165, 250, 0.5)' : null,
    glowBlur: 7,
  });

  // Top horology engraving on chapter bridge
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = p.subText;
  ctx.font = `700 ${Math.round(r * 0.056)}px ${SANS}`;
  ctx.fillText('TOURBILLON', cx, cy - r * 0.44);
  ctx.fillStyle = 'rgba(203, 213, 225, 0.72)';
  ctx.font = `600 ${Math.round(r * 0.038)}px ${MONO}`;
  ctx.fillText('SAPPHIRE · 450 CALIBRE', cx, cy - r * 0.35);
  ctx.restore();

  // Lower sapphire crystal digital readout bezel
  const bw = r * 0.62;
  const bh = r * 0.25;
  const bx = cx - bw * 0.5;
  const by = cy + r * 0.38;
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(bx, by, bw, bh, 10);
  ctx.fillStyle = p.readoutBg;
  ctx.fill();
  ctx.strokeStyle = p.readoutBorder;
  ctx.lineWidth = 1.8;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = p.subText;
  ctx.font = `700 ${Math.round(r * 0.052)}px ${MONO}`;
  ctx.fillText('KM / H', cx, by + bh + Math.round(r * 0.075));
  ctx.restore();
}

function drawRightTachPodStatic(
  ctx: CanvasRenderingContext2D,
  pod: PodGeom,
  p: Palette,
  night: boolean
): void {
  const { cx, cy, r } = pod;
  drawPodBezelWithScrews(ctx, pod, 14, p.bezelSide, 8);
  drawSunburst(ctx, cx, cy, r, p.chapterInner, p.chapterOuter, 'rgba(147,197,253,0.03)', 72);

  // Inner recessed sapphire skeleton well
  const cavR = r * 0.63;
  ctx.save();
  const cg = ctx.createRadialGradient(cx, cy - cavR * 0.2, 6, cx, cy, cavR);
  cg.addColorStop(0, p.cavityCenter);
  cg.addColorStop(1, p.cavityEdge);
  ctx.beginPath();
  ctx.arc(cx, cy, cavR, 0, TAU);
  ctx.fillStyle = cg;
  ctx.fill();
  ctx.strokeStyle = 'rgba(147, 197, 253, 0.32)';
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.restore();

  // French Racing Blue fine outer accent ring
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r - 6.5, 0, TAU);
  ctx.strokeStyle = p.racingBlue;
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.restore();

  // Static redline arc (8.2 – 9.0 × 1000 RPM)
  const rpmMaxK = RPM_MAX / 1000;
  const redK = REDLINE / 1000;
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r - 12, SA + (redK / rpmMaxK) * (EA - SA), EA);
  ctx.strokeStyle = '#dc2626';
  ctx.lineWidth = 6;
  if (night) {
    ctx.shadowColor = 'rgba(239, 68, 68, 0.78)';
    ctx.shadowBlur = 10;
  }
  ctx.stroke();
  ctx.restore();

  drawDialTicks(ctx, cx, cy, r, {
    min: 0,
    max: rpmMaxK,
    startAngle: SA,
    endAngle: EA,
    majorStep: 1,
    minorStep: 0.2,
    labelStep: 1,
    redlineStart: redK,
    tickOuterOffset: 12,
    majorLength: 21,
    minorLength: 10,
    labelRadiusOffset: Math.round(r * 0.24),
    majorWidth: 3.1,
    minorWidth: 1.3,
    majorColor: p.tickMajor,
    minorColor: p.tickMinor,
    redlineColor: '#ef4444',
    labelColor: p.numeral,
    labelFont: `700 ${Math.round(r * 0.115)}px ${SANS}`,
    glowColor: night ? 'rgba(96, 165, 250, 0.45)' : null,
    glowBlur: 6,
  });

  // Inscriptions & Gear window frame
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = p.subText;
  ctx.font = `700 ${Math.round(r * 0.062)}px ${MONO}`;
  ctx.fillText('RPM × 1000', cx, cy - r * 0.42);

  const gw = r * 0.44;
  const gh = r * 0.24;
  ctx.beginPath();
  ctx.roundRect(cx - gw * 0.5, cy + r * 0.42, gw, gh, 8);
  ctx.fillStyle = p.readoutBg;
  ctx.fill();
  ctx.strokeStyle = p.readoutBorder;
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.restore();
}

function drawLeftPodStatic(
  ctx: CanvasRenderingContext2D,
  pod: PodGeom,
  wide: boolean,
  p: Palette
): void {
  const { cx, cy, r } = pod;
  drawPodBezelWithScrews(ctx, pod, 14, p.bezelSide, 8);

  if (wide) {
    // Frame for circular cockpit-wide center stage
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, TAU);
    ctx.fillStyle = '#050a14';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx, cy, r - 4, 0, TAU);
    ctx.strokeStyle = p.racingBlue;
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.restore();
    return;
  }

  // Gallery mode: triple complication horological pod
  drawSunburst(ctx, cx, cy, r, p.chapterInner, p.chapterOuter, 'rgba(147,197,253,0.03)', 72);
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r - 6.5, 0, TAU);
  ctx.strokeStyle = p.racingBlue;
  ctx.lineWidth = 4;
  ctx.stroke();

  // Inner concentric skeleton track
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.84, 0, TAU);
  ctx.strokeStyle = 'rgba(147, 197, 253, 0.22)';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = p.subText;
  ctx.font = `700 ${Math.round(r * 0.062)}px ${MONO}`;
  ctx.fillText('COMPLICATIONS', cx, cy + r * 0.72);
  ctx.restore();
}

function drawStageInscriptions(
  ctx: CanvasRenderingContext2D,
  vp: RenderViewport,
  lay: Layout,
  night: boolean
): void {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const ink = night ? 'rgba(191, 219, 254, 0.78)' : 'rgba(15, 23, 42, 0.76)';
  const dim = night ? 'rgba(148, 163, 184, 0.56)' : 'rgba(30, 41, 59, 0.62)';

  if (!lay.wide) {
    ctx.fillStyle = ink;
    ctx.font = `700 17px ${MONO}`;
    ctx.fillText('MOLSHEIM · HORLOGERIE DE BORD · ARCHIVE Nº 06', vp.width * 0.5, 52);
    ctx.fillStyle = dim;
    ctx.font = `600 13px ${SANS}`;
    ctx.fillText('FIXED-HUB SAPPHIRE TRI-POD  ·  600-PART SWISS CALIBRE', vp.width * 0.5, vp.height - 40);
  } else {
    ctx.fillStyle = ink;
    ctx.font = `700 14px ${MONO}`;
    ctx.fillText('TOURBILLON SAPPHIRE · FIXED-HUB CALIBRE Nº 06', vp.width * 0.5, 30);
  }
  ctx.restore();
}

/* -------------------------------------------------------------------------- */
/* Dynamic Helpers: Floating Titanium Bridge Over Spinning Gears              */
/* -------------------------------------------------------------------------- */

function drawFloatingHubBridge(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  cavR: number,
  p: Palette
): void {
  ctx.save();
  const arms = [Math.PI * 0.16, Math.PI * 0.84, -Math.PI * 0.5];
  for (const a of arms) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(a);
    ctx.beginPath();
    ctx.moveTo(22, -4.5);
    ctx.lineTo(cavR - 2, -2.4);
    ctx.lineTo(cavR - 2, 2.4);
    ctx.lineTo(22, 4.5);
    ctx.closePath();
    const g = ctx.createLinearGradient(0, -5, 0, 5);
    g.addColorStop(0, p.bridgeTop);
    g.addColorStop(0.5, p.bridgeMid);
    g.addColorStop(1, p.bridgeDark);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = p.bridgeEdge;
    ctx.lineWidth = 0.85;
    ctx.stroke();

    // Blued watchmaker screw at bridge shoulder
    ctx.beginPath();
    ctx.arc(cavR * 0.78, 0, 2.8, 0, TAU);
    ctx.fillStyle = '#3b82f6';
    ctx.fill();
    ctx.restore();
  }

  // Central sapphire-ringed fixed-hub collar
  ctx.beginPath();
  ctx.arc(cx, cy, 24, 0, TAU);
  ctx.fillStyle = '#091124';
  ctx.fill();
  ctx.strokeStyle = p.bridgeTop;
  ctx.lineWidth = 2.4;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, 20, 0, TAU);
  ctx.strokeStyle = p.racingBlue;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

/* -------------------------------------------------------------------------- */
/* Static Layer Entry                                                         */
/* -------------------------------------------------------------------------- */

function renderStatic(ctx: CanvasRenderingContext2D, vp: RenderViewport, state: TelemetryState): void {
  const night = state.nightMode;
  const lay = LAYOUTS[vp.aspectMode];
  const p = getPalette(night);

  drawBackdrop(ctx, vp, p, night);
  drawTitaniumBridgeChassis(ctx, lay, p, night);
  drawLeftPodStatic(ctx, lay.left, lay.wide, p);
  drawRightTachPodStatic(ctx, lay.right, p, night);
  drawHeroSpeedPodStatic(ctx, lay.center, p, night);
  drawStageInscriptions(ctx, vp, lay, night);
}

/* -------------------------------------------------------------------------- */
/* Dynamic Layer Entry (< 4ms/frame)                                          */
/* -------------------------------------------------------------------------- */

function renderDynamic(ctx: CanvasRenderingContext2D, vp: RenderViewport, state: TelemetryState): void {
  const night = state.nightMode;
  const lay = LAYOUTS[vp.aspectMode];
  const p = getPalette(night);
  const ig = clamp(state.ignition, 0, 1);

  stepHorologyClocks(state);

  // Ignition veil before full power-up
  if (ig < 1) {
    ctx.fillStyle = `rgba(0, 0, 0, ${((1 - ig) * 0.85).toFixed(3)})`;
    ctx.fillRect(0, 0, vp.width, vp.height);
  }
  if (ig <= 0.01) return;

  ctx.save();
  ctx.globalAlpha = ig;

  /* ---- 1. Left Pod: Complications (Gallery) or Circular Stage (Wide) ---- */
  {
    const { cx, cy, r } = lay.left;
    if (lay.wide) {
      const innerR = r - 8;
      drawCenterStage(
        ctx,
        cx - innerR,
        cy - innerR,
        innerR * 2,
        innerR * 2,
        state,
        ACCENT,
        {
          circular: true,
          feather: false,
          styleVariant: 'luxury',
        }
      );
      drawSapphireGlassReflection(ctx, cx, cy, r, p.glassIntensity * 0.65);
    } else {
      // Subtle exposed background gears inside the complication pod
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r - 10, 0, TAU);
      ctx.clip();
      drawGearWheel(ctx, cx, cy, r * 0.5, 22, -gearPhase * 0.55, {
        color: p.gearBlue[0],
        strokeColor: p.gearBlue[1],
        spokeCount: 6,
        toothDepth: 7,
        hubColor: '#060c1a',
      });
      ctx.restore();

      const powerNorm = clamp(state.throttle * 0.72 + (state.rpm / RPM_MAX) * 0.28, 0.04, 1);
      const tempNorm = clamp((state.coolantTempC - 70) / 40, 0, 1);
      const fuelNorm = clamp(state.fuelPct, 0, 1);

      // Top sub-dial: Hybrid + V16/V12 Power Output (kW)
      drawSubDial(ctx, cx, cy - r * 0.37, r * 0.33, powerNorm, {
        label: 'kW PWR',
        minLabel: '0',
        maxLabel: '1.3k',
        bezelStops: METAL_LIGHT,
        faceColorInner: '#132241',
        faceColorOuter: '#050a16',
        tickColor: 'rgba(191, 219, 254, 0.85)',
        needleColor: '#3b82f6',
        labelColor: '#93c5fd',
        tickCount: 10,
      });

      // Bottom-left sub-dial: Fuel Reserve
      drawSubDial(ctx, cx - r * 0.37, cy + r * 0.24, r * 0.28, fuelNorm, {
        label: 'FUEL',
        minLabel: 'E',
        maxLabel: 'F',
        bezelStops: METAL_LIGHT,
        faceColorInner: '#132241',
        faceColorOuter: '#050a16',
        tickColor: 'rgba(226, 232, 240, 0.8)',
        needleColor: fuelNorm < 0.16 ? '#ef4444' : '#f8fafc',
        labelColor: '#cbd5e1',
        tickCount: 8,
      });

      // Bottom-right sub-dial: Coolant Temperature
      drawSubDial(ctx, cx + r * 0.37, cy + r * 0.24, r * 0.28, tempNorm, {
        label: 'TEMP',
        minLabel: '70',
        maxLabel: '110',
        bezelStops: METAL_LIGHT,
        faceColorInner: '#132241',
        faceColorOuter: '#050a16',
        tickColor: 'rgba(226, 232, 240, 0.8)',
        needleColor: tempNorm > 0.85 ? '#ef4444' : '#60a5fa',
        labelColor: '#cbd5e1',
        tickCount: 8,
      });

      drawSapphireGlassReflection(ctx, cx, cy, r, p.glassIntensity);
    }
  }

  /* ---- 2. Right Pod: 9,000 RPM Skeleton Tachometer + Tourbillon ---- */
  {
    const { cx, cy, r } = lay.right;
    const cavR = r * 0.62;
    const s = r / 232;

    // Live meshing gear train clipped cleanly inside recessed cavity
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, cavR - 1, 0, TAU);
    ctx.clip();
    drawMeshedTrain(ctx, TACH_GEAR_TRAIN, cx + 10 * s, cy + 6 * s, s * 0.92, gearPhase * 1.05, p);

    // Flying tourbillon escapement at upper left of the cavity
    drawTourbillonCage(ctx, cx - cavR * 0.38, cy - cavR * 0.34, cavR * 0.3, tourbillonPhase, {
      cageColor: p.cageColor,
      balanceColor: p.balanceColor,
      jewelColor: '#dc2626',
      armCount: 3,
    });
    ctx.restore();

    // Redline pulse when >= redlineRpm
    if (state.rpm >= REDLINE) {
      const pulse = 0.45 + 0.45 * Math.sin(state.elapsedSec * 16);
      ctx.save();
      ctx.globalAlpha *= pulse;
      ctx.beginPath();
      ctx.arc(cx, cy, r - 12, SA + (REDLINE / RPM_MAX) * (EA - SA), EA);
      ctx.strokeStyle = '#ff3b30';
      ctx.lineWidth = 9;
      ctx.shadowColor = '#ff3b30';
      ctx.shadowBlur = 16;
      ctx.stroke();
      ctx.restore();
    }

    // Gear crystal readout plate (floats crisply above spinning gear train)
    const gw = r * 0.44;
    const gh = r * 0.24;
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(cx - gw * 0.5, cy + r * 0.42, gw, gh, 8);
    ctx.fillStyle = p.readoutBg;
    ctx.fill();
    ctx.strokeStyle = p.readoutBorder;
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // RPM unit inscription on upper cavity glass
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = p.subText;
    ctx.font = `700 ${Math.round(r * 0.062)}px ${MONO}`;
    ctx.fillText('RPM × 1000', cx, cy - r * 0.42);

    const gearLabel =
      state.gear === 'P' || state.gear === 'N' ? String(state.gear) : `D${state.gear}`;
    ctx.fillStyle = state.rpm >= REDLINE ? '#f87171' : '#60a5fa';
    ctx.font = `800 ${Math.round(r * 0.165)}px ${MONO}`;
    if (night) {
      ctx.shadowColor = state.rpm >= REDLINE ? 'rgba(239,68,68,0.8)' : 'rgba(59,130,246,0.85)';
      ctx.shadowBlur = 10;
    }
    ctx.fillText(gearLabel, cx, cy + r * 0.545);
    ctx.restore();

    // Tachometer faceted needle
    const rpmAng = SA + clamp(state.rpm / RPM_MAX, 0, 1) * (EA - SA);
    drawNeedle(ctx, cx, cy, r - 20, r * 0.2, rpmAng, {
      colorTop: p.needleRpmTop,
      colorBottom: p.needleRpmBottom,
      glowColor: p.needleRpmGlow,
      glowBlur: 14,
      hubRadius: Math.round(r * 0.085),
      hubColorLight: '#f8fafc',
      hubColorDark: '#0f172a',
      tipColor: '#eff6ff',
      halfWidth: Math.max(4, r * 0.024),
    });

    drawSapphireGlassReflection(ctx, cx, cy, r, p.glassIntensity);
  }

  /* ---- 3. Center Hero Pod: 450 km/h French Racing Blue Sapphire Dial ---- */
  {
    const { cx, cy, r } = lay.center;
    const cavR = r * 0.63;
    const s = r / 260;

    // Live meshing skeleton gear train inside recessed sapphire cavity
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, cavR - 1, 0, TAU);
    ctx.clip();
    drawMeshedTrain(ctx, HERO_GEAR_TRAIN, cx - 14 * s, cy + 8 * s, s, -gearPhase * 0.85, p);
    drawTourbillonCage(ctx, cx + cavR * 0.42, cy - cavR * 0.36, cavR * 0.26, -tourbillonPhase * 0.85, {
      cageColor: p.cageColor,
      balanceColor: p.balanceColor,
      jewelColor: '#dc2626',
      armCount: 3,
    });
    ctx.restore();

    // Floating fixed-hub titanium bridge spanning over the gear train
    drawFloatingHubBridge(ctx, cx, cy, cavR, p);

    // Upper sapphire inscription plaque floating cleanly over gears
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(4, 10, 24, 0.72)';
    ctx.beginPath();
    ctx.roundRect(cx - r * 0.34, cy - r * 0.5, r * 0.68, r * 0.21, 9);
    ctx.fill();
    ctx.strokeStyle = 'rgba(147, 197, 253, 0.3)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = p.subText;
    ctx.font = `700 ${Math.round(r * 0.056)}px ${SANS}`;
    ctx.fillText('TOURBILLON', cx, cy - r * 0.43);
    ctx.fillStyle = 'rgba(203, 213, 225, 0.78)';
    ctx.font = `600 ${Math.round(r * 0.036)}px ${MONO}`;
    ctx.fillText('SAPPHIRE · 450 CALIBRE', cx, cy - r * 0.345);
    ctx.restore();

    // Digital crystal speed readout window (floats cleanly over gear train)
    const bw = r * 0.62;
    const bh = r * 0.25;
    const bx = cx - bw * 0.5;
    const by = cy + r * 0.38;
    const spdStr = String(Math.round(clamp(state.speedKmh, 0, 999)));
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, bh, 10);
    ctx.fillStyle = p.readoutBg;
    ctx.fill();
    ctx.strokeStyle = p.readoutBorder;
    ctx.lineWidth = 1.8;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = p.readoutText;
    ctx.font = `700 ${Math.round(r * 0.195)}px ${MONO}`;
    if (night) {
      ctx.shadowColor = 'rgba(96, 165, 250, 0.72)';
      ctx.shadowBlur = 12;
    }
    ctx.fillText(spdStr, cx, cy + r * 0.505);
    ctx.restore();

    // Precision 450 km/h faceted ruby-red needle
    const spdAng = SA + clamp(state.speedKmh / SPEED_MAX, 0, 1) * (EA - SA);
    drawNeedle(ctx, cx, cy, r - 22, r * 0.21, spdAng, {
      colorTop: p.needleSpeedTop,
      colorBottom: p.needleSpeedBottom,
      glowColor: p.needleSpeedGlow,
      glowBlur: 16,
      hubRadius: Math.round(r * 0.088),
      hubColorLight: '#ffffff',
      hubColorDark: '#0f172a',
      tipColor: '#fecaca',
      halfWidth: Math.max(4.8, r * 0.023),
    });

    // Domed sapphire crystal reflection over hero pod
    drawSapphireGlassReflection(ctx, cx, cy, r, p.glassIntensity);
  }

  ctx.restore();
}

export const bugattiTourbillonRenderer: GaugeRenderer = {
  renderStatic,
  renderDynamic,
};
