import type { GaugeRenderer, RenderViewport, TelemetryState } from '../types';
import {
  METAL_LIGHT,
  drawBezel,
  drawDialTicks,
  drawNeedle,
  drawSapphireGlassReflection,
  drawSubDial,
  drawSunburst,
} from '../../engine/canvasPrimitives';
import { drawCenterStage } from '../../engine/centerStage';

/* -------------------------------------------------------------------------- */
/* Constants & layout                                                         */
/* -------------------------------------------------------------------------- */

const SPEED_MAX = 260;
const RPM_MAX = 8000;
const REDLINE_RPM = 6800;
const START = Math.PI * 0.72;
const END = Math.PI * 2.28;
const ACCENT = '#fb923c';

interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface Layout {
  wide: boolean;
  cy: number;
  r: number;
  k: number;
  lCx: number;
  rCx: number;
  stage: Rect | null;
}

function layoutFor(vp: RenderViewport): Layout {
  if (vp.aspectMode === 'cockpit-wide') {
    const r = 238;
    return {
      wide: true,
      cy: 362,
      r,
      k: r / 248,
      lCx: 290,
      rCx: vp.width - 290,
      stage: { x: 642, y: 80, w: vp.width - 1284, h: 560 },
    };
  }
  const r = 274;
  return { wide: false, cy: 405, r, k: r / 248, lCx: 372, rCx: vp.width - 372, stage: null };
}

interface Palette {
  night: boolean;
  bg0: string;
  bg1: string;
  faceIn: string;
  faceOut: string;
  ray: string;
  ink: string;
  inkSoft: string;
  red: string;
  ring: string;
  ringTick: string;
  rim: string;
  glow: string | null;
  needleTop: string;
  needleBot: string;
  needleGlow: string | null;
  subIn: string;
  subOut: string;
  subTick: string;
  subLabel: string;
  subNeedle: string;
  lcdBg: string;
  lcdText: string;
  lcdEdge: string;
  caption: string;
}

function paletteFor(night: boolean): Palette {
  if (night) {
    return {
      night,
      bg0: '#14171d',
      bg1: '#05060a',
      faceIn: '#1b212b',
      faceOut: '#07090d',
      ray: 'rgba(255,255,255,0.035)',
      ink: '#f4f6fa',
      inkSoft: 'rgba(214,224,240,0.45)',
      red: '#ff4d42',
      ring: '#020306',
      ringTick: 'rgba(214,224,240,0.7)',
      rim: '#020306',
      glow: 'rgba(186,214,255,0.42)',
      needleTop: '#fdba74',
      needleBot: '#ea580c',
      needleGlow: 'rgba(249,115,22,0.65)',
      subIn: '#232b38',
      subOut: '#06080c',
      subTick: 'rgba(240,244,250,0.9)',
      subLabel: '#a9b6c9',
      subNeedle: '#fb923c',
      lcdBg: '#05070a',
      lcdText: '#fdba74',
      lcdEdge: '#94a3b8',
      caption: 'rgba(214,224,240,0.55)',
    };
  }
  return {
    night,
    bg0: '#d7dae0',
    bg1: '#9aa1ad',
    faceIn: '#f7f6f1',
    faceOut: '#cac8bd',
    ray: 'rgba(0,0,0,0.04)',
    ink: '#13161c',
    inkSoft: 'rgba(19,22,28,0.5)',
    red: '#d1241b',
    ring: '#14171d',
    ringTick: 'rgba(226,232,240,0.85)',
    rim: '#262a33',
    glow: null,
    needleTop: '#f97316',
    needleBot: '#9a3412',
    needleGlow: null,
    subIn: '#262b34',
    subOut: '#0b0d11',
    subTick: 'rgba(244,246,250,0.9)',
    subLabel: '#cbd5e1',
    subNeedle: '#fb923c',
    lcdBg: '#cfd8c2',
    lcdText: '#1a2416',
    lcdEdge: '#475569',
    caption: 'rgba(20,24,32,0.6)',
  };
}

const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));
const angleFor = (norm: number): number =>
  START + Math.max(-0.015, Math.min(1.03, norm)) * (END - START);

/** Sub-dial placements relative to dial center, in units of k (r=248 reference). */
interface SubSpec {
  dx: number;
  dy: number;
  r: number;
  label: string;
  lo: string;
  hi: string;
}

const LEFT_SUBS: readonly SubSpec[] = [
  { dx: 0, dy: -86, r: 42, label: 'FUEL', lo: 'E', hi: 'F' },
  { dx: -76, dy: 54, r: 42, label: 'TEMP', lo: 'C', hi: 'H' },
  { dx: 76, dy: 54, r: 42, label: 'VOLT', lo: '8', hi: '16' },
];
const RIGHT_SUBS: readonly SubSpec[] = [{ dx: 0, dy: -82, r: 46, label: 'L/100', lo: '0', hi: '30' }];

/* -------------------------------------------------------------------------- */
/* Static layer                                                               */
/* -------------------------------------------------------------------------- */

function drawBackground(ctx: CanvasRenderingContext2D, vp: RenderViewport, P: Palette): void {
  const { width: w, height: h } = vp;
  const bg = ctx.createRadialGradient(w / 2, h / 2, 60, w / 2, h / 2, w * 0.64);
  bg.addColorStop(0, P.bg0);
  bg.addColorStop(1, P.bg1);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);
  // Fine brushed horizontal grain for daytime metal; near-invisible at night
  ctx.save();
  ctx.globalAlpha = P.night ? 0.05 : 0.07;
  for (let y = 0; y < h; y += 3) {
    ctx.fillStyle = (y / 3) % 2 === 0 ? '#ffffff' : '#000000';
    ctx.fillRect(0, y, w, 1);
  }
  ctx.restore();
}

function drawStageFrame(ctx: CanvasRenderingContext2D, s: Rect, P: Palette): void {
  const pad = 14;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 22;
  ctx.shadowOffsetY = 6;
  ctx.beginPath();
  ctx.roundRect(s.x - pad, s.y - pad, s.w + pad * 2, s.h + pad * 2, 26);
  ctx.fillStyle = P.night ? '#07080c' : '#1b1e25';
  ctx.fill();
  ctx.restore();
  const g = ctx.createLinearGradient(s.x, s.y, s.x + s.w, s.y + s.h);
  for (const [o, c] of METAL_LIGHT) g.addColorStop(o, c);
  ctx.beginPath();
  ctx.roundRect(s.x - pad, s.y - pad, s.w + pad * 2, s.h + pad * 2, 26);
  ctx.strokeStyle = g;
  ctx.lineWidth = 5;
  ctx.stroke();
}

function drawDialStatic(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  k: number,
  isRpm: boolean,
  P: Palette
): void {
  drawBezel(ctx, cx, cy, r, 14 * k, METAL_LIGHT, { shadowAlpha: 0.75, innerRimColor: P.rim });
  drawSunburst(ctx, cx, cy, r, P.faceIn, P.faceOut, P.ray, 90);

  // Black tachymeter-style outer ring
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r - 10 * k, 0, Math.PI * 2);
  ctx.strokeStyle = P.ring;
  ctx.lineWidth = 20 * k;
  ctx.stroke();
  if (isRpm) {
    const a0 = START + (REDLINE_RPM / RPM_MAX) * (END - START);
    ctx.beginPath();
    ctx.arc(cx, cy, r - 10 * k, a0, END);
    ctx.strokeStyle = P.red;
    ctx.globalAlpha = 0.9;
    ctx.lineWidth = 20 * k;
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
  for (let i = 0; i <= 140; i++) {
    const a = START + (i / 140) * (END - START);
    const major = i % 10 === 0;
    const r0 = r - 2.5 * k;
    const r1 = r - (major ? 12 : 7.5) * k;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
    ctx.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
    ctx.strokeStyle = P.ringTick;
    ctx.lineWidth = major ? 1.8 : 0.9;
    ctx.stroke();
  }
  ctx.restore();

  drawDialTicks(ctx, cx, cy, r, {
    min: 0,
    max: isRpm ? RPM_MAX / 1000 : SPEED_MAX,
    startAngle: START,
    endAngle: END,
    majorStep: isRpm ? 1 : 20,
    midStep: isRpm ? 0.5 : 10,
    minorStep: isRpm ? 0.2 : 5,
    labelStep: isRpm ? 1 : 20,
    redlineStart: isRpm ? REDLINE_RPM / 1000 : undefined,
    tickOuterOffset: 24 * k,
    majorLength: 20 * k,
    midLength: 13 * k,
    minorLength: 8 * k,
    labelRadiusOffset: isRpm ? 58 * k : 52 * k,
    majorWidth: 2.8,
    midWidth: 1.7,
    minorWidth: 1.1,
    majorColor: P.ink,
    minorColor: P.inkSoft,
    redlineColor: P.red,
    labelColor: P.ink,
    labelFont: `700 ${Math.round((isRpm ? 30 : 20) * k)}px "Helvetica Neue", Inter, sans-serif`,
    glowColor: P.glow,
    glowBlur: 6,
  });

  // Inscriptions
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = P.ink;
  ctx.font = `700 ${Math.round(12 * k)}px "Helvetica Neue", Inter, sans-serif`;
  if (isRpm) {
    ctx.fillText('r/min × 1000', cx, cy - 28 * k);
  } else {
    ctx.fillText('CHRONOGRAPH', cx, cy - 28 * k);
    ctx.fillText('km/h', cx, cy + 58 * k);
  }
  ctx.restore();

  // Digital window frame on the tachometer
  if (isRpm) {
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(cx - 74 * k, cy + 56 * k, 148 * k, 56 * k, 8 * k);
    ctx.fillStyle = P.lcdBg;
    ctx.fill();
    ctx.strokeStyle = P.lcdEdge;
    ctx.lineWidth = 2.2;
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(cx - 74 * k + 3, cy + 56 * k + 3, 148 * k - 6, 56 * k - 6, 6 * k);
    ctx.strokeStyle = 'rgba(255,255,255,0.14)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = P.night ? 'rgba(253,186,116,0.55)' : 'rgba(26,36,22,0.6)';
    ctx.font = `600 ${Math.round(9 * k)}px "Helvetica Neue", Inter, sans-serif`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText('km/h', cx - 66 * k, cy + 108 * k);
    ctx.textAlign = 'right';
    ctx.fillText('GEAR', cx + 66 * k, cy + 108 * k);
    ctx.restore();
  }
}

function renderStatic(ctx: CanvasRenderingContext2D, vp: RenderViewport, state: TelemetryState): void {
  const L = layoutFor(vp);
  const P = paletteFor(state.nightMode);
  drawBackground(ctx, vp, P);
  if (L.stage) drawStageFrame(ctx, L.stage, P);

  drawDialStatic(ctx, L.lCx, L.cy, L.r, L.k, false, P);
  drawDialStatic(ctx, L.rCx, L.cy, L.r, L.k, true, P);

  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = P.caption;
  if (L.wide) {
    ctx.font = '600 13px "Helvetica Neue", Inter, sans-serif';
    ctx.fillText('No. 04 · 1998 · CHRONOGRAPH CLUSTER', vp.width / 2, vp.height - 22);
  } else {
    ctx.font = '600 15px "Helvetica Neue", Inter, sans-serif';
    ctx.fillText('CHRONO ARCHIVE · HALL I · No. 04', vp.width / 2, 40);
    ctx.fillText('DIAL-WITHIN-A-DIAL · TRI-COMPAX CHRONOGRAPH CLUSTER · 1998', vp.width / 2, vp.height - 40);
    // Vertical museum plaque between dials
    ctx.beginPath();
    ctx.moveTo(vp.width / 2, 130);
    ctx.lineTo(vp.width / 2, vp.height - 130);
    ctx.strokeStyle = P.caption;
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  ctx.restore();
}

/* -------------------------------------------------------------------------- */
/* Dynamic layer                                                              */
/* -------------------------------------------------------------------------- */

function subValue(label: string, state: TelemetryState): number {
  switch (label) {
    case 'FUEL':
      return clamp01(state.fuelPct);
    case 'TEMP':
      return clamp01((state.coolantTempC - 70) / 40);
    case 'VOLT': {
      const charging = state.rpm > 500 ? 0.14 : 0;
      const ripple = 0.018 * Math.sin(state.elapsedSec * 2.1) + 0.01 * Math.sin(state.elapsedSec * 7.3);
      return clamp01(0.62 + charging + ripple - 0.04 * state.throttle);
    }
    default: {
      // L/100 km — rises with throttle load, falls on overrun
      const load = state.throttle * (0.35 + 0.65 * clamp01(state.rpm / RPM_MAX));
      return clamp01(0.1 + 0.8 * load);
    }
  }
}

function drawSubs(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  k: number,
  subs: readonly SubSpec[],
  P: Palette,
  state: TelemetryState
): void {
  for (const s of subs) {
    drawSubDial(ctx, cx + s.dx * k, cy + s.dy * k, s.r * k, subValue(s.label, state), {
      label: s.label,
      minLabel: s.lo,
      maxLabel: s.hi,
      bezelStops: METAL_LIGHT,
      faceColorInner: P.subIn,
      faceColorOuter: P.subOut,
      tickColor: P.subTick,
      needleColor: P.subNeedle,
      labelColor: P.subLabel,
      tickCount: 8,
    });
  }
}

function gearLabel(g: string): string {
  return g === 'P' || g === 'N' ? g : `D${g}`;
}

function drawDialDynamic(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  k: number,
  isRpm: boolean,
  P: Palette,
  state: TelemetryState,
  ign: number
): void {
  ctx.save();
  ctx.globalAlpha = 0.3 + 0.7 * ign;
  drawSubs(ctx, cx, cy, k, isRpm ? RIGHT_SUBS : LEFT_SUBS, P, state);
  ctx.restore();

  // Redline warning pulse
  if (isRpm && state.rpm >= REDLINE_RPM) {
    const a0 = START + (REDLINE_RPM / RPM_MAX) * (END - START);
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r - 10 * k, a0, END);
    ctx.strokeStyle = P.red;
    ctx.lineWidth = 20 * k;
    ctx.globalAlpha = clamp01(0.4 + 0.45 * Math.sin(state.elapsedSec * 18)) * ign;
    ctx.shadowColor = P.red;
    ctx.shadowBlur = 18;
    ctx.stroke();
    ctx.restore();

    // Shift light jewel
    ctx.save();
    ctx.globalAlpha = clamp01(0.55 + 0.45 * Math.sin(state.elapsedSec * 22)) * ign;
    ctx.beginPath();
    ctx.arc(cx, cy + 44 * k, 5.5 * k, 0, Math.PI * 2);
    ctx.fillStyle = P.red;
    ctx.shadowColor = P.red;
    ctx.shadowBlur = 12;
    ctx.fill();
    ctx.restore();
  }

  // Digital speed + gear window
  if (isRpm) {
    ctx.save();
    ctx.globalAlpha = ign;
    ctx.fillStyle = P.lcdText;
    ctx.textBaseline = 'middle';
    ctx.font = `700 ${Math.round(34 * k)}px "JetBrains Mono", Menlo, monospace`;
    ctx.textAlign = 'right';
    ctx.fillText(String(Math.round(state.speedKmh)), cx + 8 * k, cy + 82 * k);
    ctx.font = `700 ${Math.round(22 * k)}px "JetBrains Mono", Menlo, monospace`;
    ctx.textAlign = 'center';
    ctx.fillText(gearLabel(state.gear), cx + 46 * k, cy + 84 * k);
    ctx.restore();
  }

  // Main sweep hand
  const norm = isRpm ? state.rpm / RPM_MAX : state.speedKmh / SPEED_MAX;
  ctx.save();
  ctx.globalAlpha = 0.3 + 0.7 * ign;
  drawNeedle(ctx, cx, cy, r - 24 * k, 36 * k, angleFor(norm), {
    colorTop: P.needleTop,
    colorBottom: P.needleBot,
    glowColor: P.needleGlow,
    glowBlur: 14,
    hubRadius: 16 * k,
    halfWidth: 4.6 * k,
    shadowOffsetX: 3,
    shadowOffsetY: 5,
  });
  ctx.restore();

  drawSapphireGlassReflection(ctx, cx, cy, r, P.night ? 0.09 : 0.13);
}

function renderDynamic(ctx: CanvasRenderingContext2D, vp: RenderViewport, state: TelemetryState): void {
  const L = layoutFor(vp);
  const P = paletteFor(state.nightMode);
  const ign = clamp01(state.ignition);

  if (L.stage) {
    const s = L.stage;
    drawCenterStage(ctx, s.x, s.y, s.w, s.h, state, ACCENT, {
      feather: false,
      styleVariant: 'sport',
      borderRadius: 18,
    });
  }

  if (ign < 1) {
    ctx.fillStyle = `rgba(0,0,0,${(1 - ign) * 0.85})`;
    ctx.fillRect(0, 0, vp.width, vp.height);
  }

  drawDialDynamic(ctx, L.lCx, L.cy, L.r, L.k, false, P, state, ign);
  drawDialDynamic(ctx, L.rCx, L.cy, L.r, L.k, true, P, state, ign);
}

export const toyotaAltezzaRenderer: GaugeRenderer = {
  renderStatic,
  renderDynamic,
};
