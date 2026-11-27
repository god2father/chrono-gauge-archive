import type { GaugeRenderer, RenderViewport, TelemetryState } from '../types';
import {
  METAL_LIGHT,
  METAL_NICKEL,
  drawBezel,
  drawDialTicks,
  drawMetalRivet,
  drawNeedle,
  drawSapphireGlassReflection,
  drawSunburst,
  getBrushedMetalPattern,
} from '../../engine/canvasPrimitives';
import { drawCenterStage } from '../../engine/centerStage';

/* -------------------------------------------------------------------------- */
/* Porsche 911 Triple-Pod — central tachometer barrel, symmetric brushed      */
/* metal side barrels, racing-yellow / signal-red needles, central gear box.  */
/* -------------------------------------------------------------------------- */

const SCALE_RPM = 8;
const REDLINE_RPM = 7;
const SCALE_KMH = 300;
const SWEEP_START = (135 * Math.PI) / 180;
const SWEEP_END = (405 * Math.PI) / 180;
const ACCENT = '#facc15';
const TAU = Math.PI * 2;

const SANS = '"Helvetica Neue", "Inter", -apple-system, Arial, sans-serif';
const MONO = '"JetBrains Mono", ui-monospace, "SF Mono", monospace';

type PodKind = 'tach' | 'speed' | 'combo' | 'stage';
type MiniKind = 'fuel' | 'temp' | 'oil';

interface Pod {
  kind: PodKind;
  cx: number;
  cy: number;
  r: number;
  t: number;
}

interface Mini {
  kind: MiniKind;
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
  pods: Pod[];
  minis: Mini[];
  hood: Rect;
  hoodRadius: number;
}

function getLayout(vp: RenderViewport): Layout {
  if (vp.aspectMode === 'cockpit-wide') {
    const cy = 360;
    const side: Pod = { kind: 'speed', cx: 418, cy, r: 240, t: 14 };
    const right: Pod = { kind: 'stage', cx: 1502, cy, r: 240, t: 14 };
    const tach: Pod = { kind: 'tach', cx: 960, cy, r: 284, t: 18 };
    const mr = side.r * 0.13;
    return {
      pods: [side, right, tach],
      minis: [
        { kind: 'fuel', cx: side.cx - side.r * 0.27, cy: cy + side.r * 0.68, r: mr },
        { kind: 'temp', cx: side.cx + side.r * 0.27, cy: cy + side.r * 0.68, r: mr },
      ],
      hood: { x: 22, y: 26, w: 1876, h: 668 },
      hoodRadius: 110,
    };
  }
  const cy = 402;
  const left: Pod = { kind: 'speed', cx: 297, cy, r: 200, t: 12 };
  const right: Pod = { kind: 'combo', cx: 1143, cy, r: 200, t: 12 };
  const tach: Pod = { kind: 'tach', cx: 720, cy, r: 255, t: 16 };
  const mr = right.r * 0.34;
  return {
    pods: [left, right, tach],
    minis: [
      { kind: 'temp', cx: right.cx - right.r * 0.4, cy: cy - right.r * 0.2, r: mr },
      { kind: 'fuel', cx: right.cx + right.r * 0.4, cy: cy - right.r * 0.2, r: mr },
      { kind: 'oil', cx: right.cx, cy: cy + right.r * 0.4, r: mr },
    ],
    hood: { x: 36, y: 96, w: 1368, h: 628 },
    hoodRadius: 150,
  };
}

interface Palette {
  bgA: string;
  bgB: string;
  hoodA: string;
  hoodB: string;
  trim: number;
  faceA: string;
  faceB: string;
  tick: string;
  tickMinor: string;
  numeral: string;
  glow: string | null;
  label: string;
  tachTop: string;
  tachBottom: string;
  tachGlow: string | null;
  sideTop: string;
  sideBottom: string;
  sideGlow: string | null;
  red: string;
  windowText: string;
  brushedAlpha: number;
}

function palette(night: boolean): Palette {
  return night
    ? {
        bgA: '#0c0d11',
        bgB: '#030304',
        hoodA: '#111218',
        hoodB: '#060709',
        trim: 0.5,
        faceA: '#15171c',
        faceB: '#050507',
        tick: '#ffe28f',
        tickMinor: 'rgba(255,226,143,0.46)',
        numeral: '#fff2c8',
        glow: 'rgba(250,204,21,0.55)',
        label: 'rgba(255,232,170,0.72)',
        tachTop: '#facc15',
        tachBottom: '#ca8a04',
        tachGlow: 'rgba(250,204,21,0.75)',
        sideTop: '#ff5a48',
        sideBottom: '#b91c1c',
        sideGlow: 'rgba(239,68,68,0.65)',
        red: '#ff3b30',
        windowText: '#facc15',
        brushedAlpha: 0.32,
      }
    : {
        bgA: '#3b3e46',
        bgB: '#17191d',
        hoodA: '#24262c',
        hoodB: '#0f1013',
        trim: 0.95,
        faceA: '#181a1f',
        faceB: '#07080a',
        tick: '#f8fafc',
        tickMinor: 'rgba(226,232,240,0.6)',
        numeral: '#ffffff',
        glow: null,
        label: '#cbd5e1',
        tachTop: '#fbbf24',
        tachBottom: '#b45309',
        tachGlow: null,
        sideTop: '#ef4444',
        sideBottom: '#991b1b',
        sideGlow: null,
        red: '#f0382b',
        windowText: '#fde047',
        brushedAlpha: 0.6,
      };
}

function clamp(v: number, a: number, b: number): number {
  return Math.max(a, Math.min(b, v));
}

function sweepAngle(norm: number): number {
  return SWEEP_START + clamp(norm, 0, 1) * (SWEEP_END - SWEEP_START);
}

/* -------------------------------------------------------------------------- */
/* Static                                                                     */
/* -------------------------------------------------------------------------- */

function paintBackdrop(ctx: CanvasRenderingContext2D, vp: RenderViewport, p: Palette): void {
  const g = ctx.createRadialGradient(vp.width / 2, vp.height * 0.45, 100, vp.width / 2, vp.height / 2, vp.width * 0.68);
  g.addColorStop(0, p.bgA);
  g.addColorStop(1, p.bgB);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, vp.width, vp.height);
  const brushed = getBrushedMetalPattern(ctx);
  if (brushed) {
    ctx.save();
    ctx.globalAlpha = p.brushedAlpha * 0.5;
    ctx.fillStyle = brushed;
    ctx.fillRect(0, 0, vp.width, vp.height);
    ctx.restore();
  }
}

function paintHood(ctx: CanvasRenderingContext2D, hood: Rect, radius: number, p: Palette): void {
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(hood.x, hood.y + 8, hood.w, hood.h + 4, radius);
  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  ctx.fill();

  const g = ctx.createLinearGradient(0, hood.y, 0, hood.y + hood.h);
  g.addColorStop(0, p.hoodA);
  g.addColorStop(1, p.hoodB);
  ctx.beginPath();
  ctx.roundRect(hood.x, hood.y, hood.w, hood.h, radius);
  ctx.fillStyle = g;
  ctx.fill();

  // Upper "brow" highlight to sell the sculpted visor
  const hg = ctx.createLinearGradient(0, hood.y, 0, hood.y + hood.h * 0.22);
  hg.addColorStop(0, 'rgba(255,255,255,0.10)');
  hg.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = hg;
  ctx.fill();

  const tg = ctx.createLinearGradient(hood.x, hood.y, hood.x + hood.w, hood.y + hood.h);
  for (const [s, c] of METAL_LIGHT) tg.addColorStop(s, c);
  ctx.strokeStyle = tg;
  ctx.lineWidth = 3.5;
  ctx.globalAlpha = p.trim;
  ctx.stroke();
  ctx.restore();
}

function drawBarrel(ctx: CanvasRenderingContext2D, d: Pod, p: Palette, brushedMetal: boolean): void {
  const { cx, cy, r, t } = d;
  drawBezel(ctx, cx, cy, r, t, METAL_LIGHT, { shadowAlpha: 0.78, innerRimColor: '#040405' });
  if (brushedMetal) {
    const brushed = getBrushedMetalPattern(ctx);
    if (brushed) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r + t, 0, TAU);
      ctx.moveTo(cx + r + 2, cy);
      ctx.arc(cx, cy, r + 2, 0, TAU, true);
      ctx.clip('evenodd');
      ctx.globalAlpha = p.brushedAlpha;
      ctx.fillStyle = brushed;
      ctx.fillRect(cx - r - t, cy - r - t, (r + t) * 2, (r + t) * 2);
      ctx.restore();
    }
    // Concentric machined grooves
    ctx.save();
    for (let i = 1; i <= 3; i++) {
      ctx.beginPath();
      ctx.arc(cx, cy, r + (t * i) / 4 + 1, 0, TAU);
      ctx.strokeStyle = i % 2 ? 'rgba(0,0,0,0.28)' : 'rgba(255,255,255,0.22)';
      ctx.lineWidth = 0.9;
      ctx.stroke();
    }
    ctx.restore();
  }
}

function drawFace(ctx: CanvasRenderingContext2D, d: Pod, p: Palette): void {
  const { cx, cy, r } = d;
  drawSunburst(ctx, cx, cy, r, p.faceA, p.faceB, 'rgba(255,255,255,0.018)', 90);
  // Barrel depth: the hood swallows light toward the rim
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, TAU);
  ctx.clip();
  const vg = ctx.createRadialGradient(cx, cy, r * 0.7, cx, cy, r);
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(1, 'rgba(0,0,0,0.62)');
  ctx.fillStyle = vg;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  ctx.restore();
  ctx.beginPath();
  ctx.arc(cx, cy, r - 1, 0, TAU);
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 1.2;
  ctx.stroke();
}

function windowRectTach(d: Pod): Rect {
  const w = d.r * 0.3;
  const h = d.r * 0.3;
  return { x: d.cx - w / 2, y: d.cy + d.r * 0.34, w, h };
}

function windowRectSpeed(d: Pod, hasMinis: boolean): Rect {
  const w = d.r * 0.56;
  const h = d.r * 0.2;
  return { x: d.cx - w / 2, y: d.cy + d.r * (hasMinis ? 0.28 : 0.46), w, h };
}

function recess(ctx: CanvasRenderingContext2D, rc: Rect, p: Palette, radius = 8): void {
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(rc.x, rc.y, rc.w, rc.h, radius);
  ctx.fillStyle = '#020203';
  ctx.fill();
  const g = ctx.createLinearGradient(rc.x, rc.y, rc.x, rc.y + rc.h);
  for (const [s, c] of METAL_NICKEL) g.addColorStop(s, c);
  ctx.strokeStyle = g;
  ctx.lineWidth = 2.4;
  ctx.stroke();
  ctx.beginPath();
  ctx.roundRect(rc.x + 3, rc.y + 3, rc.w - 6, rc.h - 6, Math.max(2, radius - 3));
  ctx.strokeStyle = 'rgba(250,204,21,0.18)';
  ctx.lineWidth = 0.8;
  ctx.stroke();
  void p;
  ctx.restore();
}

function miniSpec(kind: MiniKind): { a0: number; a1: number; labels: string[]; title: string } {
  switch (kind) {
    case 'fuel':
      return { a0: Math.PI * 0.8, a1: Math.PI * 2.2, labels: ['E', '½', 'F'], title: 'FUEL' };
    case 'temp':
      return { a0: Math.PI * 0.8, a1: Math.PI * 2.2, labels: ['60', '90', '120'], title: '°C' };
    default:
      return { a0: Math.PI * 0.8, a1: Math.PI * 2.2, labels: ['0', '4', '8'], title: 'OIL BAR' };
  }
}

function drawMiniStatic(ctx: CanvasRenderingContext2D, m: Mini, p: Palette): void {
  const { cx, cy, r } = m;
  // metal ring + black face
  ctx.beginPath();
  ctx.arc(cx, cy, r + 3, 0, TAU);
  const g = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
  for (const [s, c] of METAL_NICKEL) g.addColorStop(s, c);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, TAU);
  ctx.fillStyle = '#060608';
  ctx.fill();
  const spec = miniSpec(m.kind);
  const majors = spec.labels.length - 1;
  const total = majors * 4;
  ctx.save();
  for (let i = 0; i <= total; i++) {
    const tt = i / total;
    const a = spec.a0 + tt * (spec.a1 - spec.a0);
    const major = i % 4 === 0;
    const red = (m.kind === 'temp' || m.kind === 'oil') && tt > 0.85;
    const outer = r * 0.92;
    const inner = outer - r * (major ? 0.22 : 0.11);
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * outer, cy + Math.sin(a) * outer);
    ctx.lineTo(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner);
    ctx.strokeStyle = red ? p.red : major ? p.tick : p.tickMinor;
    ctx.lineWidth = major ? Math.max(1.4, r * 0.035) : 0.9;
    ctx.stroke();
    if (major) {
      ctx.font = `600 ${Math.max(8, Math.round(r * 0.2))}px ${SANS}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = red ? p.red : p.numeral;
      ctx.fillText(spec.labels[i / 4], cx + Math.cos(a) * r * 0.5, cy + Math.sin(a) * r * 0.5);
    }
  }
  if (r > 30) {
    ctx.font = `600 ${Math.max(8, Math.round(r * 0.16))}px ${SANS}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = p.label;
    ctx.fillText(spec.title, cx, cy + r * 0.66);
  }
  ctx.restore();
}

function drawTachStatic(ctx: CanvasRenderingContext2D, d: Pod, p: Palette): void {
  const { cx, cy, r } = d;
  // Redline band
  ctx.beginPath();
  ctx.arc(cx, cy, r - r * 0.045, sweepAngle(REDLINE_RPM / SCALE_RPM), SWEEP_END);
  ctx.strokeStyle = p.red;
  ctx.lineWidth = r * 0.05;
  ctx.stroke();
  drawDialTicks(ctx, cx, cy, r, {
    min: 0,
    max: SCALE_RPM,
    startAngle: SWEEP_START,
    endAngle: SWEEP_END,
    majorStep: 1,
    minorStep: 0.2,
    midStep: 0.5,
    labelStep: 1,
    redlineStart: REDLINE_RPM,
    redlineColor: p.red,
    tickOuterOffset: r * 0.1,
    majorLength: r * 0.14,
    midLength: r * 0.1,
    minorLength: r * 0.06,
    labelRadiusOffset: r * 0.36,
    majorWidth: Math.max(3, r * 0.016),
    midWidth: 2,
    minorWidth: 1.2,
    majorColor: p.tick,
    minorColor: p.tickMinor,
    labelColor: p.numeral,
    labelFont: `700 ${Math.round(r * 0.13)}px ${SANS}`,
    glowColor: p.glow,
    glowBlur: 10,
  });
  ctx.save();
  ctx.fillStyle = p.label;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `600 ${Math.round(r * 0.055)}px ${SANS}`;
  ctx.fillText('U/MIN × 1000', cx, cy - r * 0.32);
  ctx.font = `italic 500 ${Math.round(r * 0.065)}px Georgia, serif`;
  ctx.fillText('Triple-Pod Chronometer', cx, cy - r * 0.46);
  ctx.font = `600 ${Math.round(r * 0.045)}px ${SANS}`;
  ctx.fillText('GANG', cx, windowRectTach(d).y + windowRectTach(d).h + r * 0.07);
  ctx.restore();
  recess(ctx, windowRectTach(d), p, 10);
}

function drawSpeedStatic(ctx: CanvasRenderingContext2D, d: Pod, p: Palette, hasMinis: boolean): void {
  const { cx, cy, r } = d;
  drawDialTicks(ctx, cx, cy, r, {
    min: 0,
    max: SCALE_KMH,
    startAngle: SWEEP_START,
    endAngle: SWEEP_END,
    majorStep: 20,
    minorStep: 10,
    labelStep: 20,
    tickOuterOffset: r * 0.1,
    majorLength: r * 0.13,
    minorLength: r * 0.07,
    labelRadiusOffset: r * 0.34,
    majorWidth: Math.max(2.4, r * 0.014),
    minorWidth: 1.2,
    majorColor: p.tick,
    minorColor: p.tickMinor,
    labelColor: p.numeral,
    labelFont: `600 ${Math.round(r * 0.085)}px ${SANS}`,
    glowColor: p.glow,
    glowBlur: 7,
  });
  ctx.save();
  ctx.fillStyle = p.label;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `600 ${Math.round(r * 0.075)}px ${SANS}`;
  ctx.fillText('KM/H', cx, cy - r * 0.26);
  ctx.font = `italic 500 ${Math.round(r * 0.075)}px Georgia, serif`;
  ctx.fillText('Geschwindigkeit', cx, cy - r * 0.42);
  ctx.restore();
  recess(ctx, windowRectSpeed(d, hasMinis), p, 6);
}

function drawComboStatic(ctx: CanvasRenderingContext2D, d: Pod, p: Palette): void {
  ctx.save();
  ctx.fillStyle = p.label;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `italic 500 ${Math.round(d.r * 0.08)}px Georgia, serif`;
  ctx.fillText('Öl · Kühlung · Kraftstoff', d.cx, d.cy - d.r * 0.62);
  ctx.beginPath();
  ctx.arc(d.cx, d.cy, d.r * 0.82, 0, TAU);
  ctx.strokeStyle = 'rgba(255,255,255,0.08)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();
}

/* -------------------------------------------------------------------------- */
/* Dynamic                                                                    */
/* -------------------------------------------------------------------------- */

function needleOf(
  ctx: CanvasRenderingContext2D,
  d: Pod,
  norm: number,
  top: string,
  bottom: string,
  glow: string | null
): void {
  drawNeedle(ctx, d.cx, d.cy, d.r * 0.9, d.r * 0.2, sweepAngle(norm), {
    colorTop: top,
    colorBottom: bottom,
    glowColor: glow,
    glowBlur: 14,
    hubRadius: Math.max(9, d.r * 0.07),
    hubColorLight: '#fafafa',
    hubColorDark: '#1c1917',
    halfWidth: Math.max(3.4, d.r * 0.022),
    shadowOffsetX: 4,
    shadowOffsetY: 6,
  });
}

function miniNeedle(ctx: CanvasRenderingContext2D, m: Mini, norm: number, p: Palette): void {
  const spec = miniSpec(m.kind);
  const a = spec.a0 + clamp(norm, 0, 1) * (spec.a1 - spec.a0);
  drawNeedle(ctx, m.cx, m.cy, m.r * 0.84, m.r * 0.14, a, {
    colorTop: p.sideTop,
    colorBottom: p.sideBottom,
    glowColor: null,
    hubRadius: Math.max(3, m.r * 0.1),
    hubColorLight: '#e7e5e4',
    hubColorDark: '#18181b',
    halfWidth: Math.max(1.2, m.r * 0.045),
    shadowOffsetX: 1.5,
    shadowOffsetY: 2.5,
  });
}

export const porsche911Renderer: GaugeRenderer = {
  renderStatic(ctx, vp, state) {
    const night = state.nightMode;
    const p = palette(night);
    const layout = getLayout(vp);
    const hasMinis = vp.aspectMode === 'cockpit-wide';

    paintBackdrop(ctx, vp, p);
    paintHood(ctx, layout.hood, layout.hoodRadius, p);

    // Side barrels first (they sit slightly behind), tach barrel overlaps them
    const order = [...layout.pods].sort((a, b) => (a.kind === 'tach' ? 1 : 0) - (b.kind === 'tach' ? 1 : 0));
    for (const d of order) {
      drawBarrel(ctx, d, p, d.kind !== 'tach');
      if (d.kind === 'stage') {
        // Recessed black well for the circular center stage
        ctx.beginPath();
        ctx.arc(d.cx, d.cy, d.r, 0, TAU);
        ctx.fillStyle = '#020203';
        ctx.fill();
      } else {
        drawFace(ctx, d, p);
      }
      if (d.kind === 'tach') drawTachStatic(ctx, d, p);
      else if (d.kind === 'speed') drawSpeedStatic(ctx, d, p, hasMinis);
      else if (d.kind === 'combo') drawComboStatic(ctx, d, p);
    }
    for (const m of layout.minis) drawMiniStatic(ctx, m, p);

    // Barrel-fixing screws (original hex hardware)
    for (const d of layout.pods) {
      for (let k = 0; k < 3; k++) {
        const a = -Math.PI / 2 + ((k - 1) * Math.PI) / 5 + (d.kind === 'tach' ? 0 : 0);
        void a;
      }
      const sa = d.kind === 'tach' ? [Math.PI * 0.25, Math.PI * 0.75] : [Math.PI * 0.2, Math.PI * 0.8];
      for (const a of sa) {
        drawMetalRivet(ctx, d.cx + Math.cos(a) * (d.r + d.t * 0.55), d.cy + Math.sin(a) * (d.r + d.t * 0.55), Math.max(2.6, d.t * 0.2), a);
      }
    }

    // Engraved plaque
    const py = vp.aspectMode === 'gallery' ? 758 : vp.height - 4;
    if (vp.aspectMode === 'gallery') {
      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = p.label;
      ctx.font = `600 13px ${SANS}`;
      ctx.fillText('TRIPLE-POD CLUSTER · 1964 — PRESENT · SPEED · REVS · VITALS', vp.width / 2, py);
      ctx.restore();
    }
  },

  renderDynamic(ctx, vp, state) {
    const night = state.nightMode;
    const p = palette(night);
    const layout = getLayout(vp);
    const ig = clamp(state.ignition, 0, 1);
    const hasMinis = vp.aspectMode === 'cockpit-wide';

    if (ig < 1) {
      ctx.fillStyle = `rgba(0,0,0,${(1 - ig) * 0.85})`;
      ctx.fillRect(0, 0, vp.width, vp.height);
    }

    ctx.save();
    ctx.globalAlpha = 0.35 + ig * 0.65;

    const rpmK = state.rpm / 1000;
    const tachNorm = rpmK / SCALE_RPM;
    const speedNorm = state.speedKmh / SCALE_KMH;
    const tempNorm = (state.coolantTempC - 60) / 60;
    const oilNorm = 0.3 + 0.55 * clamp(state.rpm / 8000, 0, 1);
    const redline = rpmK >= REDLINE_RPM;
    const pulse = 0.5 + 0.5 * Math.sin(state.elapsedSec * 20);

    for (const d of layout.pods) {
      if (d.kind === 'tach') {
        if (redline) {
          // High-rev warning: rim glow + face wash + banded arc flash
          ctx.save();
          ctx.beginPath();
          ctx.arc(d.cx, d.cy, d.r, 0, TAU);
          ctx.clip();
          const wash = ctx.createRadialGradient(d.cx, d.cy, d.r * 0.55, d.cx, d.cy, d.r);
          wash.addColorStop(0, 'rgba(255,40,30,0)');
          wash.addColorStop(1, `rgba(255,40,30,${0.12 + pulse * 0.25})`);
          ctx.fillStyle = wash;
          ctx.fillRect(d.cx - d.r, d.cy - d.r, d.r * 2, d.r * 2);
          ctx.restore();
          ctx.save();
          ctx.beginPath();
          ctx.arc(d.cx, d.cy, d.r - d.r * 0.045, sweepAngle(REDLINE_RPM / SCALE_RPM), SWEEP_END);
          ctx.strokeStyle = `rgba(255,70,55,${0.5 + pulse * 0.5})`;
          ctx.lineWidth = d.r * 0.06;
          ctx.shadowColor = '#ff3b30';
          ctx.shadowBlur = 20;
          ctx.stroke();
          ctx.restore();
        }
        // Central gear window
        const w = windowRectTach(d);
        ctx.save();
        ctx.font = `800 ${Math.round(w.h * 0.82)}px ${MONO}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = redline && pulse > 0.5 ? '#ff5a48' : p.windowText;
        if (night) {
          ctx.shadowColor = redline ? 'rgba(255,60,48,0.9)' : 'rgba(250,204,21,0.8)';
          ctx.shadowBlur = 12;
        }
        ctx.fillText(String(state.gear), w.x + w.w / 2, w.y + w.h / 2 + 2);
        ctx.restore();
        needleOf(ctx, d, tachNorm, p.tachTop, p.tachBottom, night ? p.tachGlow : null);
      } else if (d.kind === 'speed') {
        const w = windowRectSpeed(d, hasMinis);
        ctx.save();
        ctx.font = `700 ${Math.round(w.h * 0.7)}px ${MONO}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = p.windowText;
        if (night) {
          ctx.shadowColor = 'rgba(250,204,21,0.8)';
          ctx.shadowBlur = 8;
        }
        ctx.fillText(String(Math.round(state.speedKmh)).padStart(3, ' '), w.x + w.w / 2, w.y + w.h / 2 + 1);
        ctx.restore();
        needleOf(ctx, d, speedNorm, p.sideTop, p.sideBottom, night ? p.sideGlow : null);
      }
    }

    for (const m of layout.minis) {
      const v = m.kind === 'fuel' ? state.fuelPct : m.kind === 'temp' ? tempNorm : oilNorm;
      miniNeedle(ctx, m, v, p);
    }

    for (const d of layout.pods) {
      if (d.kind !== 'stage') drawSapphireGlassReflection(ctx, d.cx, d.cy, d.r, night ? 0.07 : 0.14);
    }
    ctx.restore();

    const stagePod = layout.pods.find((d) => d.kind === 'stage');
    if (stagePod) {
      ctx.save();
      ctx.globalAlpha = ig;
      drawCenterStage(
        ctx,
        stagePod.cx - stagePod.r,
        stagePod.cy - stagePod.r,
        stagePod.r * 2,
        stagePod.r * 2,
        state,
        ACCENT,
        { circular: true, feather: false, styleVariant: 'sport' }
      );
      ctx.restore();
      drawSapphireGlassReflection(ctx, stagePod.cx, stagePod.cy, stagePod.r, night ? 0.06 : 0.12);
    }
  },
};

export type { TelemetryState };
