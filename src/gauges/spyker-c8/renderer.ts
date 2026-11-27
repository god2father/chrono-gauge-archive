import type { GaugeRenderer, RenderViewport, TelemetryState } from '../types';
import {
  METAL_LIGHT,
  METAL_TITANIUM,
  drawBezel,
  drawBreguetNeedle,
  drawDialTicks,
  drawGuilloche,
  drawMetalRivet,
  drawNeedle,
  drawSapphireGlassReflection,
  drawSunburst,
  getEngineTurnedPattern,
} from '../../engine/canvasPrimitives';
import type { GradientStop } from '../../engine/canvasPrimitives';
import { drawCenterStage } from '../../engine/centerStage';

/* -------------------------------------------------------------------------- */
/* Constants & layout                                                         */
/* -------------------------------------------------------------------------- */

const SPEED_MAX = 320;
const RPM_MAX = 8000;
const REDLINE_RPM = 6800;
const START = Math.PI * 0.72;
const END = Math.PI * 2.28;
const ACCENT = '#d6b36a';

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
    const r = 234;
    return {
      wide: true,
      cy: 362,
      r,
      k: r / 244,
      lCx: 292,
      rCx: vp.width - 292,
      stage: { x: 640, y: 76, w: vp.width - 1280, h: 568 },
    };
  }
  const r = 272;
  return { wide: false, cy: 405, r, k: r / 244, lCx: 372, rCx: vp.width - 372, stage: null };
}

interface Palette {
  night: boolean;
  faceIn: string;
  faceOut: string;
  ray: string;
  guilloche: string;
  ink: string;
  inkSoft: string;
  red: string;
  glow: string | null;
  bezel: readonly GradientStop[];
  rimInner: string;
  drumBg: string;
  drumText: string;
  drumEdge: string;
  handColor: string;
  handHi: string;
  handGlow: string | null;
  labelAccent: string;
  engraveLight: string;
  engraveDark: string;
}

function paletteFor(night: boolean): Palette {
  if (night) {
    return {
      night,
      faceIn: '#16222c',
      faceOut: '#05080c',
      ray: 'rgba(214,179,106,0.035)',
      guilloche: 'rgba(214,179,106,0.07)',
      ink: '#f1e6c2',
      inkSoft: 'rgba(241,230,194,0.5)',
      red: '#ff5247',
      glow: 'rgba(241,220,150,0.55)',
      bezel: METAL_TITANIUM,
      rimInner: '#03050a',
      drumBg: '#04070b',
      drumText: '#f6e7b0',
      drumEdge: '#b8924a',
      handColor: '#e6c97a',
      handHi: '#fff7d6',
      handGlow: 'rgba(252,224,140,0.75)',
      labelAccent: '#d9bd7a',
      engraveLight: 'rgba(255,240,200,0.28)',
      engraveDark: 'rgba(0,0,0,0.7)',
    };
  }
  return {
    night,
    faceIn: '#fbf7ec',
    faceOut: '#d9ceb4',
    ray: 'rgba(120,100,70,0.07)',
    guilloche: 'rgba(110,90,60,0.13)',
    ink: '#141a26',
    inkSoft: 'rgba(20,26,38,0.5)',
    red: '#b3201b',
    glow: null,
    bezel: METAL_LIGHT,
    rimInner: '#2a2e36',
    drumBg: '#0f172a',
    drumText: '#fde9b0',
    drumEdge: '#b45309',
    handColor: '#1d3b8f',
    handHi: '#5b86e0',
    handGlow: null,
    labelAccent: '#8d1d19',
    engraveLight: 'rgba(255,255,255,0.7)',
    engraveDark: 'rgba(15,23,42,0.55)',
  };
}

const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));
const angleFor = (norm: number): number =>
  START + Math.max(-0.015, Math.min(1.03, norm)) * (END - START);

function gearText(g: string): string {
  return g;
}

/* -------------------------------------------------------------------------- */
/* Static layer                                                               */
/* -------------------------------------------------------------------------- */

function engrave(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  font: string,
  P: Palette
): void {
  ctx.save();
  ctx.font = font;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = P.engraveDark;
  ctx.fillText(text, x, y - 1);
  ctx.fillStyle = P.engraveLight;
  ctx.fillText(text, x, y + 1);
  ctx.restore();
}

function drawPlateBackground(ctx: CanvasRenderingContext2D, vp: RenderViewport, P: Palette): void {
  const { width: w, height: h } = vp;
  ctx.fillStyle = '#6c737d';
  ctx.fillRect(0, 0, w, h);
  const pat = getEngineTurnedPattern(ctx);
  if (pat) {
    ctx.fillStyle = pat;
    ctx.fillRect(0, 0, w, h);
  }
  ctx.fillStyle = P.night ? 'rgba(3,5,9,0.68)' : 'rgba(18,22,30,0.14)';
  ctx.fillRect(0, 0, w, h);
  const vg = ctx.createRadialGradient(w / 2, h / 2, h * 0.28, w / 2, h / 2, w * 0.62);
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(1, P.night ? 'rgba(0,0,0,0.72)' : 'rgba(8,10,14,0.42)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, w, h);
  const tg = ctx.createLinearGradient(0, 0, 0, h);
  tg.addColorStop(0, 'rgba(8,10,14,0.55)');
  tg.addColorStop(0.1, 'rgba(8,10,14,0)');
  tg.addColorStop(0.9, 'rgba(8,10,14,0)');
  tg.addColorStop(1, 'rgba(8,10,14,0.6)');
  ctx.fillStyle = tg;
  ctx.fillRect(0, 0, w, h);
}

function drawStageFrame(ctx: CanvasRenderingContext2D, s: Rect, P: Palette): void {
  const pad = 16;
  const fx = s.x - pad;
  const fy = s.y - pad;
  const fw = s.w + pad * 2;
  const fh = s.h + pad * 2;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 26;
  ctx.shadowOffsetY = 8;
  ctx.beginPath();
  ctx.roundRect(fx, fy, fw, fh, 30);
  ctx.fillStyle = P.night ? 'rgba(10,14,20,0.9)' : 'rgba(30,40,58,0.78)';
  ctx.fill();
  ctx.restore();
  const g = ctx.createLinearGradient(fx, fy, fx + fw, fy + fh);
  for (const [o, c] of METAL_LIGHT) g.addColorStop(o, c);
  ctx.beginPath();
  ctx.roundRect(fx, fy, fw, fh, 30);
  ctx.strokeStyle = g;
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.beginPath();
  ctx.roundRect(s.x - 3, s.y - 3, s.w + 6, s.h + 6, 22);
  ctx.strokeStyle = 'rgba(0,0,0,0.65)';
  ctx.lineWidth = 3;
  ctx.stroke();
  const rv: ReadonlyArray<readonly [number, number]> = [
    [fx + 14, fy + 14],
    [fx + fw - 14, fy + 14],
    [fx + 14, fy + fh - 14],
    [fx + fw - 14, fy + fh - 14],
    [fx + fw / 2, fy + 6],
    [fx + fw / 2, fy + fh - 6],
  ];
  rv.forEach(([x, y], i) => drawMetalRivet(ctx, x, y, 5.5, -0.6 + i * 0.5));
}

function drawKeel(ctx: CanvasRenderingContext2D, vp: RenderViewport, P: Palette): void {
  const kx = vp.width / 2 - 28;
  const ky = 120;
  const kw = 56;
  const kh = 570;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 22;
  ctx.shadowOffsetX = 4;
  ctx.beginPath();
  ctx.roundRect(kx, ky, kw, kh, 12);
  const g = ctx.createLinearGradient(kx, 0, kx + kw, 0);
  g.addColorStop(0, P.night ? '#3a4350' : '#d9dee6');
  g.addColorStop(0.35, P.night ? '#1c222b' : '#8a93a1');
  g.addColorStop(0.6, P.night ? '#2f3744' : '#eef1f5');
  g.addColorStop(1, P.night ? '#12171e' : '#6d7583');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.restore();
  ctx.beginPath();
  ctx.roundRect(kx, ky, kw, kh, 12);
  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  [ky + 26, ky + kh / 2 - 130, ky + kh / 2 + 130, ky + kh - 26].forEach((y, i) =>
    drawMetalRivet(ctx, kx + kw / 2, y, 6, i * 0.7)
  );
  ctx.save();
  ctx.translate(kx + kw / 2, ky + kh / 2);
  ctx.rotate(-Math.PI / 2);
  engrave(ctx, 'AERONAUTICS · ENGINE-TURNED · No.03', 0, 0, '600 13px Georgia, serif', {
    ...P,
    engraveLight: P.night ? 'rgba(255,240,200,0.4)' : 'rgba(255,255,255,0.75)',
    engraveDark: P.night ? 'rgba(0,0,0,0.8)' : 'rgba(30,41,59,0.6)',
  });
  ctx.restore();
}

function drawMiniGaugeStatic(
  ctx: CanvasRenderingContext2D,
  mx: number,
  my: number,
  mr: number,
  k: number,
  label: string,
  lo: string,
  hi: string,
  P: Palette
): void {
  ctx.save();
  ctx.beginPath();
  ctx.arc(mx, my, mr, 0, Math.PI * 2);
  ctx.strokeStyle = P.inkSoft;
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(mx, my, mr - 3 * k, 0, Math.PI * 2);
  ctx.strokeStyle = P.night ? 'rgba(241,230,194,0.14)' : 'rgba(20,26,38,0.16)';
  ctx.lineWidth = 0.8;
  ctx.stroke();
  const a0 = Math.PI * 1.12;
  const a1 = Math.PI * 1.88;
  for (let i = 0; i <= 8; i++) {
    const a = a0 + (i / 8) * (a1 - a0);
    const major = i % 4 === 0;
    const r0 = mr - 3 * k;
    const r1 = mr - (major ? 11 : 7) * k;
    ctx.beginPath();
    ctx.moveTo(mx + Math.cos(a) * r0, my + Math.sin(a) * r0);
    ctx.lineTo(mx + Math.cos(a) * r1, my + Math.sin(a) * r1);
    ctx.strokeStyle = i >= 7 && label === 'TEMP' ? P.red : P.ink;
    ctx.lineWidth = major ? 1.8 : 1;
    ctx.stroke();
  }
  ctx.fillStyle = P.ink;
  ctx.font = `700 ${Math.round(9 * k)}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(lo, mx - mr * 0.5, my + mr * 0.2);
  ctx.fillText(hi, mx + mr * 0.5, my + mr * 0.2);
  ctx.fillStyle = P.labelAccent;
  ctx.font = `700 ${Math.round(8.5 * k)}px Georgia, serif`;
  ctx.fillText(label, mx, my + mr * 0.5);
  ctx.restore();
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
  // Polished bezel + four slotted aviation rivets
  drawBezel(ctx, cx, cy, r, 16 * k, P.bezel, { shadowAlpha: 0.7, innerRimColor: P.rimInner });
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + Math.PI / 4;
    drawMetalRivet(ctx, cx + Math.cos(a) * (r + 9.5 * k), cy + Math.sin(a) * (r + 9.5 * k), 4.6 * k, a);
  }

  // Enamel face + guilloche rosette
  drawSunburst(ctx, cx, cy, r, P.faceIn, P.faceOut, P.ray, 72);
  drawGuilloche(ctx, cx, cy, r - 24 * k, {
    strokeColor: P.guilloche,
    rings: 14,
    amplitude: 2.1 * k,
    waves: 48,
    innerRadiusRatio: 0.22,
  });

  // Railway minute tracks
  ctx.save();
  ctx.strokeStyle = P.ink;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(cx, cy, r - 10 * k, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(cx, cy, r - 20 * k, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Redline band on tachometer
  if (isRpm) {
    const a0 = START + (REDLINE_RPM / RPM_MAX) * (END - START);
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r - 15 * k, a0, END);
    ctx.strokeStyle = P.red;
    ctx.lineWidth = 6 * k;
    ctx.globalAlpha = 0.9;
    ctx.stroke();
    ctx.restore();
  }

  // Main scale
  drawDialTicks(ctx, cx, cy, r, {
    min: 0,
    max: isRpm ? RPM_MAX / 1000 : SPEED_MAX,
    startAngle: START,
    endAngle: END,
    majorStep: isRpm ? 1 : 40,
    midStep: isRpm ? 0.5 : 20,
    minorStep: isRpm ? 0.1 : 4,
    labelStep: isRpm ? 1 : 40,
    redlineStart: isRpm ? REDLINE_RPM / 1000 : undefined,
    tickOuterOffset: 22 * k,
    majorLength: 20 * k,
    midLength: 13 * k,
    minorLength: 8 * k,
    labelRadiusOffset: 62 * k,
    majorWidth: 2.8,
    midWidth: 1.7,
    minorWidth: 1,
    majorColor: P.ink,
    minorColor: P.inkSoft,
    redlineColor: P.red,
    labelColor: P.ink,
    labelFont: `700 ${Math.round((isRpm ? 31 : 24) * k)}px Georgia, serif`,
    glowColor: P.glow,
    glowBlur: 7,
  });

  // Inscriptions
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = P.labelAccent;
  ctx.font = `700 ${Math.round(12 * k)}px Georgia, serif`;
  ctx.fillText('AERONAUTICS · CHRONO', cx, cy - 52 * k);
  ctx.fillStyle = P.ink;
  ctx.font = `600 ${Math.round(14 * k)}px Georgia, serif`;
  ctx.fillText(isRpm ? 'RPM × 1000' : 'KM / H', cx, cy + 56 * k);
  ctx.restore();

  // Mechanical drum window frame (value drawn in dynamic layer)
  const dw = 100 * k;
  const dh = 38 * k;
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(cx - dw / 2, cy + 78 * k, dw, dh, 6 * k);
  ctx.fillStyle = P.drumBg;
  ctx.fill();
  ctx.strokeStyle = P.drumEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();

  // Auxiliary fuel / coolant arc at 12 o'clock
  drawMiniGaugeStatic(
    ctx,
    cx,
    cy - 112 * k,
    30 * k,
    k,
    isRpm ? 'TEMP' : 'FUEL',
    isRpm ? 'C' : 'E',
    isRpm ? 'H' : 'F',
    P
  );
}

function renderStatic(ctx: CanvasRenderingContext2D, vp: RenderViewport, state: TelemetryState): void {
  const L = layoutFor(vp);
  const P = paletteFor(state.nightMode);
  drawPlateBackground(ctx, vp, P);

  if (L.stage) drawStageFrame(ctx, L.stage, P);
  else drawKeel(ctx, vp, P);

  drawDialStatic(ctx, L.lCx, L.cy, L.r, L.k, false, P);
  drawDialStatic(ctx, L.rCx, L.cy, L.r, L.k, true, P);

  // Museum inscriptions
  if (L.wide) {
    engrave(ctx, 'No. 03 · ENGINE-TURNED ALUMINIUM · OPEN-MOON HANDS', vp.width / 2, vp.height - 22, '600 14px Georgia, serif', P);
  } else {
    engrave(ctx, 'CHRONO ARCHIVE · HALL I · No. 03', vp.width / 2, 40, '600 15px Georgia, serif', P);
    engrave(ctx, 'ENGINE-TURNED ALUMINIUM · OPEN-MOON BREGUET HANDS · 2000s', vp.width / 2, vp.height - 40, '600 15px Georgia, serif', P);
  }
}

/* -------------------------------------------------------------------------- */
/* Dynamic layer                                                              */
/* -------------------------------------------------------------------------- */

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
  // Redline warning halo
  if (isRpm && state.rpm >= REDLINE_RPM) {
    const pulse = 0.45 + 0.4 * Math.sin(state.elapsedSec * 18);
    const a0 = START + (REDLINE_RPM / RPM_MAX) * (END - START);
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r - 15 * k, a0, END);
    ctx.strokeStyle = P.red;
    ctx.lineWidth = 7 * k;
    ctx.globalAlpha = Math.max(0, Math.min(1, pulse)) * ign;
    ctx.shadowColor = P.red;
    ctx.shadowBlur = 16;
    ctx.stroke();
    ctx.restore();
  }

  // Drum window readout
  const dw = 100 * k;
  const dh = 38 * k;
  ctx.save();
  ctx.globalAlpha = ign;
  ctx.fillStyle = P.drumText;
  ctx.font = `700 ${Math.round(26 * k)}px "JetBrains Mono", Menlo, monospace`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(
    isRpm ? gearText(state.gear) : String(Math.round(state.speedKmh)),
    cx,
    cy + 78 * k + dh / 2 + 1,
    dw - 12
  );
  ctx.restore();

  // Auxiliary needle
  const mx = cx;
  const my = cy - 112 * k;
  const auxNorm = isRpm ? clamp01((state.coolantTempC - 70) / 40) : clamp01(state.fuelPct);
  const aAng = Math.PI * 1.12 + auxNorm * (Math.PI * 0.76);
  ctx.save();
  ctx.globalAlpha = 0.3 + 0.7 * ign;
  drawNeedle(ctx, mx, my, 23 * k, 4 * k, aAng, {
    colorTop: P.labelAccent,
    colorBottom: P.labelAccent,
    hubRadius: 3.5 * k,
    halfWidth: 1.7 * k,
    shadowOffsetX: 1,
    shadowOffsetY: 2,
    hubColorLight: '#f8fafc',
  });
  ctx.restore();

  // Breguet hand
  const norm = isRpm ? state.rpm / RPM_MAX : state.speedKmh / SPEED_MAX;
  ctx.save();
  ctx.globalAlpha = 0.3 + 0.7 * ign;
  drawBreguetNeedle(ctx, cx, cy, r - 26 * k, 38 * k, angleFor(norm), {
    color: P.handColor,
    highlightColor: P.handHi,
    glowColor: P.handGlow,
    hubRadius: 15 * k,
    ringRadius: 9 * k,
  });
  ctx.restore();

  // Domed crystal
  drawSapphireGlassReflection(ctx, cx, cy, r, P.night ? 0.1 : 0.14);
}

function renderDynamic(ctx: CanvasRenderingContext2D, vp: RenderViewport, state: TelemetryState): void {
  const L = layoutFor(vp);
  const P = paletteFor(state.nightMode);
  const ign = clamp01(state.ignition);

  if (L.stage) {
    const s = L.stage;
    drawCenterStage(ctx, s.x, s.y, s.w, s.h, state, ACCENT, {
      feather: false,
      styleVariant: 'luxury',
      borderRadius: 20,
    });
  }

  if (ign < 1) {
    ctx.fillStyle = `rgba(0,0,0,${(1 - ign) * 0.85})`;
    ctx.fillRect(0, 0, vp.width, vp.height);
  }

  drawDialDynamic(ctx, L.lCx, L.cy, L.r, L.k, false, P, state, ign);
  drawDialDynamic(ctx, L.rCx, L.cy, L.r, L.k, true, P, state, ign);
}

export const spykerC8Renderer: GaugeRenderer = {
  renderStatic,
  renderDynamic,
};
