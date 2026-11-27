import type { GaugeRenderer, RenderViewport } from '../types';
import {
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
/* Singer Heritage — matte black faces, deep old-money fluorescent green,     */
/* polished nickel rims and hairline vermilion hands.                         */
/* -------------------------------------------------------------------------- */

const SCALE_RPM = 8; // × 1000
const REDLINE_RPM = 7;
const SCALE_KMH = 260;
const SWEEP_START = Math.PI * 0.74;
const SWEEP_END = Math.PI * 2.26;
const ACCENT = '#7ee2a0';
const TAU = Math.PI * 2;

type DialKind = 'tach' | 'speed' | 'fuel' | 'temp' | 'clock';

interface Dial {
  kind: DialKind;
  cx: number;
  cy: number;
  /** Face radius */
  r: number;
  /** Bezel thickness */
  t: number;
  /** Embedded sub-dial (no heavy bezel, no windows) */
  embedded: boolean;
  /** Main dial carries an embedded sub-dial (shifts the readout window lower) */
  hasSub: boolean;
}

interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface Layout {
  dials: Dial[];
  stage: Rect | null;
  panel: Rect;
}

function getLayout(vp: RenderViewport): Layout {
  if (vp.aspectMode === 'cockpit-wide') {
    const cy = 362;
    const r = 262;
    const t = 16;
    const speed: Dial = { kind: 'speed', cx: 330, cy, r, t, embedded: false, hasSub: true };
    const tach: Dial = { kind: 'tach', cx: 1590, cy, r, t, embedded: false, hasSub: true };
    const subR = r * 0.17;
    const fuel: Dial = {
      kind: 'fuel',
      cx: speed.cx,
      cy: cy + r * 0.3,
      r: subR,
      t: 4,
      embedded: true,
      hasSub: false,
    };
    const temp: Dial = {
      kind: 'temp',
      cx: tach.cx,
      cy: cy + r * 0.3,
      r: subR,
      t: 4,
      embedded: true,
      hasSub: false,
    };
    return {
      dials: [speed, tach, fuel, temp],
      stage: { x: 668, y: 84, w: 584, h: 552 },
      panel: { x: 18, y: 18, w: 1884, h: 684 },
    };
  }
  // Gallery: the full five-pod binnacle, small → large drawing order for overlap depth
  const mk = (kind: DialKind, cx: number, cy: number, r: number, t: number): Dial => ({
    kind,
    cx,
    cy,
    r,
    t,
    embedded: false,
    hasSub: false,
  });
  return {
    dials: [
      mk('fuel', 127, 508, 80, 10),
      mk('clock', 1313, 508, 80, 10),
      mk('speed', 339, 424, 158, 12),
      mk('temp', 1101, 424, 158, 12),
      mk('tach', 720, 394, 228, 15),
    ],
    stage: null,
    panel: { x: 12, y: 112, w: 1416, h: 568 },
  };
}

interface Palette {
  bgA: string;
  bgB: string;
  panelA: string;
  panelB: string;
  stitch: string;
  faceA: string;
  faceB: string;
  tick: string;
  tickMinor: string;
  numeral: string;
  numeralGlow: string | null;
  label: string;
  needleTop: string;
  needleBottom: string;
  needleGlow: string | null;
  red: string;
  windowText: string;
  trackRing: string;
}

function palette(night: boolean): Palette {
  return night
    ? {
        bgA: '#0b0e0b',
        bgB: '#020302',
        panelA: '#0f1210',
        panelB: '#060706',
        stitch: 'rgba(110,200,140,0.34)',
        faceA: '#101310',
        faceB: '#040504',
        tick: '#8be8ac',
        tickMinor: 'rgba(134,239,172,0.46)',
        numeral: '#a8f2c4',
        numeralGlow: 'rgba(74,222,128,0.6)',
        label: 'rgba(150,240,185,0.74)',
        needleTop: '#ff7a38',
        needleBottom: '#d8400f',
        needleGlow: 'rgba(255,106,42,0.75)',
        red: '#ff4a3d',
        windowText: '#c3f8d4',
        trackRing: 'rgba(110,231,150,0.28)',
      }
    : {
        bgA: '#2c2d2a',
        bgB: '#121312',
        panelA: '#262826',
        panelB: '#111211',
        stitch: 'rgba(236,226,190,0.62)',
        faceA: '#191b1a',
        faceB: '#0a0b0b',
        tick: '#f0ead2',
        tickMinor: 'rgba(240,234,210,0.62)',
        numeral: '#f3eed8',
        numeralGlow: null,
        label: '#c8dcb8',
        needleTop: '#ff6a24',
        needleBottom: '#d9420f',
        needleGlow: null,
        red: '#f2412f',
        windowText: '#eaf6d8',
        trackRing: 'rgba(200,225,180,0.4)',
      };
}

function clamp(v: number, a: number, b: number): number {
  return Math.max(a, Math.min(b, v));
}

function sweepAngle(norm: number): number {
  return SWEEP_START + clamp(norm, 0, 1) * (SWEEP_END - SWEEP_START);
}

const SANS = '"Helvetica Neue", "Inter", -apple-system, Arial, sans-serif';
const MONO = '"JetBrains Mono", ui-monospace, "SF Mono", monospace';

/* -------------------------------------------------------------------------- */
/* Static helpers                                                             */
/* -------------------------------------------------------------------------- */

function paintBackdrop(ctx: CanvasRenderingContext2D, vp: RenderViewport, p: Palette, night: boolean): void {
  const g = ctx.createRadialGradient(vp.width / 2, vp.height * 0.46, 80, vp.width / 2, vp.height / 2, vp.width * 0.7);
  g.addColorStop(0, p.bgA);
  g.addColorStop(1, p.bgB);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, vp.width, vp.height);
  const brushed = getBrushedMetalPattern(ctx);
  if (brushed) {
    ctx.save();
    ctx.globalAlpha = night ? 0.1 : 0.28;
    ctx.fillStyle = brushed;
    ctx.fillRect(0, 0, vp.width, vp.height);
    ctx.restore();
  }
}

function paintPanel(ctx: CanvasRenderingContext2D, panel: Rect, p: Palette, night: boolean): void {
  const rad = Math.min(96, panel.h * 0.18);
  ctx.save();
  // drop shadow
  ctx.beginPath();
  ctx.roundRect(panel.x - 2, panel.y + 6, panel.w + 4, panel.h + 4, rad);
  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  ctx.fill();

  const g = ctx.createLinearGradient(0, panel.y, 0, panel.y + panel.h);
  g.addColorStop(0, p.panelA);
  g.addColorStop(1, p.panelB);
  ctx.beginPath();
  ctx.roundRect(panel.x, panel.y, panel.w, panel.h, rad);
  ctx.fillStyle = g;
  ctx.fill();

  // Leather-grain: sparse deterministic specks
  ctx.save();
  ctx.clip();
  const speck = night ? 'rgba(160,220,180,0.035)' : 'rgba(255,250,230,0.05)';
  ctx.fillStyle = speck;
  for (let i = 0; i < 1400; i++) {
    const sx = panel.x + ((Math.sin(i * 91.7) * 43758.5453) % 1 + 1) % 1 * panel.w;
    const sy = panel.y + ((Math.sin(i * 12.9) * 24634.6345) % 1 + 1) % 1 * panel.h;
    ctx.fillRect(sx, sy, 1.4, 1.4);
  }
  ctx.restore();

  // Nickel edge trim
  const tg = ctx.createLinearGradient(panel.x, panel.y, panel.x + panel.w, panel.y + panel.h);
  for (const [s, c] of METAL_NICKEL) tg.addColorStop(s, c);
  ctx.beginPath();
  ctx.roundRect(panel.x, panel.y, panel.w, panel.h, rad);
  ctx.strokeStyle = tg;
  ctx.lineWidth = 4;
  ctx.globalAlpha = night ? 0.55 : 0.95;
  ctx.stroke();
  ctx.globalAlpha = 1;

  // Hand-stitched seam
  ctx.beginPath();
  ctx.roundRect(panel.x + 14, panel.y + 14, panel.w - 28, panel.h - 28, Math.max(10, rad - 14));
  ctx.setLineDash([7, 6]);
  ctx.strokeStyle = p.stitch;
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
}

function miniScale(
  ctx: CanvasRenderingContext2D,
  d: Dial,
  p: Palette,
  opts: { a0: number; a1: number; labels: string[]; title: string; redFrom?: number }
): void {
  const { cx, cy, r } = d;
  const majors = opts.labels.length - 1;
  const minorPer = 4;
  const total = majors * minorPer;
  ctx.save();
  ctx.lineCap = 'butt';
  for (let i = 0; i <= total; i++) {
    const tt = i / total;
    const a = opts.a0 + tt * (opts.a1 - opts.a0);
    const isMajor = i % minorPer === 0;
    const red = opts.redFrom !== undefined && tt >= opts.redFrom - 0.001;
    const outer = r * 0.9;
    const inner = outer - r * (isMajor ? 0.2 : 0.1);
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * outer, cy + Math.sin(a) * outer);
    ctx.lineTo(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner);
    ctx.strokeStyle = red ? p.red : isMajor ? p.tick : p.tickMinor;
    ctx.lineWidth = isMajor ? Math.max(1.5, r * 0.032) : Math.max(0.9, r * 0.016);
    ctx.stroke();
    if (isMajor) {
      const idx = i / minorPer;
      const largePod = r > 100;
      const numRadius = largePod ? r * 0.6 : r * 0.52;
      const numSize = Math.max(9, Math.round(r * (largePod ? 0.135 : 0.18)));
      ctx.save();
      ctx.font = `600 ${numSize}px ${SANS}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = red ? p.red : p.numeral;
      if (p.numeralGlow) {
        ctx.shadowColor = p.numeralGlow;
        ctx.shadowBlur = 6;
      }
      ctx.fillText(opts.labels[idx], cx + Math.cos(a) * numRadius, cy + Math.sin(a) * numRadius);
      ctx.restore();
    }
  }
  if (opts.title) {
    const largePod = r > 100;
    ctx.font = `600 ${Math.max(8, Math.round(r * (largePod ? 0.088 : 0.15)))}px ${SANS}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = p.label;
    ctx.fillText(opts.title, cx, cy + r * (largePod ? 0.7 : 0.62));
  }
  ctx.restore();
}

function drawWindowRecess(ctx: CanvasRenderingContext2D, rect: Rect, p: Palette): void {
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(rect.x, rect.y, rect.w, rect.h, 6);
  ctx.fillStyle = '#020302';
  ctx.fill();
  const g = ctx.createLinearGradient(rect.x, rect.y, rect.x, rect.y + rect.h);
  for (const [s, c] of METAL_NICKEL) g.addColorStop(s, c);
  ctx.strokeStyle = g;
  ctx.lineWidth = 2.2;
  ctx.stroke();
  ctx.beginPath();
  ctx.roundRect(rect.x + 3, rect.y + 3, rect.w - 6, rect.h - 6, 4);
  ctx.strokeStyle = p.trackRing;
  ctx.lineWidth = 0.8;
  ctx.stroke();
  ctx.restore();
}

function windowRect(d: Dial): Rect {
  const w = d.r * 0.5;
  const h = d.r * 0.2;
  const y = d.cy + d.r * (d.hasSub ? 0.7 : 0.54);
  return { x: d.cx - w / 2, y, w, h };
}

function drawDialStatic(ctx: CanvasRenderingContext2D, d: Dial, p: Palette): void {
  const { cx, cy, r, t } = d;

  // Bezel
  if (d.embedded) {
    ctx.beginPath();
    ctx.arc(cx, cy, r + t, 0, TAU);
    const g = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
    for (const [s, c] of METAL_NICKEL) g.addColorStop(s, c);
    ctx.fillStyle = g;
    ctx.fill();
  } else {
    drawBezel(ctx, cx, cy, r, t, METAL_NICKEL, { shadowAlpha: 0.7, innerRimColor: '#020302' });
  }

  // Matte black face
  drawSunburst(ctx, cx, cy, r, p.faceA, p.faceB, null);
  ctx.beginPath();
  ctx.arc(cx, cy, r - r * 0.035, 0, TAU);
  ctx.strokeStyle = p.trackRing;
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // Slotted nickel micro-screws on the bezel shoulder
  if (!d.embedded) {
    for (let k = 0; k < 4; k++) {
      const a = (k * Math.PI) / 2 + Math.PI / 4;
      drawMetalRivet(ctx, cx + Math.cos(a) * (r + t * 0.5), cy + Math.sin(a) * (r + t * 0.5), Math.max(2.2, t * 0.2), a + 0.7);
    }
  }

  const numFont = (s: number) => `600 ${Math.round(s)}px ${SANS}`;

  if (d.kind === 'tach') {
    // Redline band
    ctx.beginPath();
    ctx.arc(cx, cy, r - r * 0.05, sweepAngle(REDLINE_RPM / SCALE_RPM), SWEEP_END);
    ctx.strokeStyle = p.red;
    ctx.lineWidth = r * 0.028;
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
      tickOuterOffset: r * 0.08,
      majorLength: r * 0.14,
      midLength: r * 0.09,
      minorLength: r * 0.055,
      labelRadiusOffset: r * 0.34,
      majorWidth: Math.max(2.4, r * 0.014),
      midWidth: 1.8,
      minorWidth: 1.1,
      majorColor: p.tick,
      minorColor: p.tickMinor,
      labelColor: p.numeral,
      labelFont: numFont(r * 0.15),
      glowColor: p.numeralGlow,
      glowBlur: 9,
      formatLabel: (v) => String(Math.round(v)),
    });
    ctx.fillStyle = p.label;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `600 ${Math.round(r * 0.062)}px ${SANS}`;
    ctx.fillText('U/MIN × 1000', cx, cy - r * 0.3);
    ctx.font = `italic 500 ${Math.round(r * 0.075)}px Georgia, serif`;
    ctx.fillText('Heritage', cx, cy - r * 0.44);
    drawWindowRecess(ctx, windowRect(d), p);
    ctx.font = `600 ${Math.round(r * 0.05)}px ${SANS}`;
    ctx.fillStyle = p.label;
    ctx.fillText('GANG', cx, windowRect(d).y + windowRect(d).h + r * 0.075);
  } else if (d.kind === 'speed' || d.kind === 'temp') {
    // 'temp' in gallery is the right-mid pod: oil / coolant combined dial; speed is left-mid
    if (d.kind === 'speed') {
      const big = r >= 200;
      drawDialTicks(ctx, cx, cy, r, {
        min: 0,
        max: SCALE_KMH,
        startAngle: SWEEP_START,
        endAngle: SWEEP_END,
        majorStep: 20,
        minorStep: 5,
        midStep: 10,
        labelStep: big ? 20 : 40,
        tickOuterOffset: r * 0.08,
        majorLength: r * 0.13,
        midLength: r * 0.09,
        minorLength: r * 0.05,
        labelRadiusOffset: r * 0.34,
        majorWidth: Math.max(2, r * 0.014),
        midWidth: 1.6,
        minorWidth: 1,
        majorColor: p.tick,
        minorColor: p.tickMinor,
        labelColor: p.numeral,
        labelFont: numFont(r * (big ? 0.1 : 0.115)),
        glowColor: p.numeralGlow,
        glowBlur: 7,
      });
      ctx.fillStyle = p.label;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `600 ${Math.round(r * 0.075)}px ${SANS}`;
      ctx.fillText('KM/H', cx, cy - r * 0.28);
      ctx.font = `italic 500 ${Math.round(r * 0.085)}px Georgia, serif`;
      ctx.fillText('1964 · 2019', cx, cy - r * 0.44);
      drawWindowRecess(ctx, windowRect(d), p);
      ctx.font = `600 ${Math.round(r * 0.055)}px ${SANS}`;
      ctx.fillStyle = p.label;
      ctx.fillText('KM/H', cx, windowRect(d).y + windowRect(d).h + r * 0.085);
    } else {
      // Combined coolant (arc, 60..120 °C) with oil pressure tick scale
      miniScale(ctx, d, p, {
        a0: Math.PI * 0.76,
        a1: Math.PI * 2.24,
        labels: ['60', '80', '100', '120'],
        title: d.embedded ? '' : '°C · OIL',
        redFrom: 0.84,
      });
      // Place inscription in the clear lower-center bay above '°C · OIL' (zero overlap with 60/80/100/120)
      if (!d.embedded) {
        ctx.save();
        ctx.fillStyle = p.label;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = `italic 500 ${Math.round(r * 0.088)}px Georgia, serif`;
        ctx.fillText('Öltemperatur', cx, cy + r * 0.54);
        ctx.restore();
      }
    }
  } else if (d.kind === 'fuel') {
    miniScale(ctx, d, p, {
      a0: Math.PI * 0.78,
      a1: Math.PI * 2.22,
      labels: ['E', '¼', '½', '¾', 'F'],
      title: d.embedded ? '' : 'FUEL',
      redFrom: undefined,
    });
  } else if (d.kind === 'clock') {
    // Watch-style dial: 12 indices with arabic quarters
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * TAU - Math.PI / 2;
      const hour = i % 5 === 0;
      const outer = r * 0.92;
      const inner = outer - r * (hour ? 0.16 : 0.07);
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * outer, cy + Math.sin(a) * outer);
      ctx.lineTo(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner);
      ctx.strokeStyle = hour ? p.tick : p.tickMinor;
      ctx.lineWidth = hour ? 2.2 : 0.9;
      ctx.stroke();
    }
    ctx.save();
    ctx.font = `600 ${Math.round(r * 0.26)}px ${SANS}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = p.numeral;
    if (p.numeralGlow) {
      ctx.shadowColor = p.numeralGlow;
      ctx.shadowBlur = 6;
    }
    const q: [string, number][] = [['12', 0], ['3', 1], ['6', 2], ['9', 3]];
    for (const [s, k] of q) {
      const a = (k / 4) * TAU - Math.PI / 2;
      ctx.fillText(s, cx + Math.cos(a) * r * 0.58, cy + Math.sin(a) * r * 0.58);
    }
    ctx.restore();
    ctx.fillStyle = p.label;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `italic 500 ${Math.round(r * 0.11)}px Georgia, serif`;
    ctx.fillText('Uhr', cx, cy + r * 0.3);
  }
}

/* -------------------------------------------------------------------------- */
/* Dynamic helpers                                                            */
/* -------------------------------------------------------------------------- */

function drawHand(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  len: number,
  width: number,
  angle: number,
  color: string,
  tail = 0
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.moveTo(-tail, -width / 2);
  ctx.lineTo(len, -width / 4);
  ctx.lineTo(len, width / 4);
  ctx.lineTo(-tail, width / 2);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

function drawMainNeedle(
  ctx: CanvasRenderingContext2D,
  d: Dial,
  norm: number,
  p: Palette,
  glowing: boolean
): void {
  drawNeedle(ctx, d.cx, d.cy, d.r * 0.9, d.r * 0.18, sweepAngle(norm), {
    colorTop: p.needleTop,
    colorBottom: p.needleBottom,
    glowColor: glowing ? p.needleGlow : null,
    glowBlur: 12,
    hubRadius: Math.max(7, d.r * 0.058),
    hubColorLight: '#fafaf9',
    hubColorDark: '#292524',
    halfWidth: Math.max(1.8, d.r * 0.011),
    shadowOffsetX: 3,
    shadowOffsetY: 5,
  });
}

function drawMiniNeedle(
  ctx: CanvasRenderingContext2D,
  d: Dial,
  norm: number,
  a0: number,
  a1: number,
  p: Palette
): void {
  const a = a0 + clamp(norm, 0, 1) * (a1 - a0);
  drawNeedle(ctx, d.cx, d.cy, d.r * 0.82, d.r * 0.14, a, {
    colorTop: p.needleTop,
    colorBottom: p.needleBottom,
    glowColor: null,
    hubRadius: Math.max(3.5, d.r * 0.1),
    hubColorLight: '#e7e5e4',
    hubColorDark: '#1c1917',
    halfWidth: Math.max(1.1, d.r * 0.018),
    shadowOffsetX: 1.5,
    shadowOffsetY: 2.5,
  });
}

function drawWindowText(
  ctx: CanvasRenderingContext2D,
  d: Dial,
  text: string,
  p: Palette,
  night: boolean
): void {
  const w = windowRect(d);
  ctx.save();
  ctx.font = `700 ${Math.round(w.h * 0.68)}px ${MONO}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = p.windowText;
  if (night) {
    ctx.shadowColor = 'rgba(74,222,128,0.8)';
    ctx.shadowBlur = 8;
  }
  ctx.fillText(text, w.x + w.w / 2, w.y + w.h / 2 + 1);
  ctx.restore();
}

const GEAR_TEXT: Record<string, string> = { P: 'P', N: 'N' };

/* -------------------------------------------------------------------------- */
/* Renderer                                                                   */
/* -------------------------------------------------------------------------- */

export const singerHeritageRenderer: GaugeRenderer = {
  renderStatic(ctx, vp, state) {
    const night = state.nightMode;
    const p = palette(night);
    const layout = getLayout(vp);

    paintBackdrop(ctx, vp, p, night);
    paintPanel(ctx, layout.panel, p, night);

    if (layout.stage) {
      const s = layout.stage;
      // Recessed nickel-framed window housing the center stage
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(s.x - 16, s.y - 16, s.w + 32, s.h + 32, 38);
      ctx.fillStyle = '#020302';
      ctx.fill();
      const g = ctx.createLinearGradient(s.x, s.y, s.x + s.w, s.y + s.h);
      for (const [st, c] of METAL_NICKEL) g.addColorStop(st, c);
      ctx.strokeStyle = g;
      ctx.lineWidth = 6;
      ctx.stroke();
      ctx.restore();
      const corners: [number, number][] = [
        [s.x - 3, s.y - 3],
        [s.x + s.w + 3, s.y - 3],
        [s.x - 3, s.y + s.h + 3],
        [s.x + s.w + 3, s.y + s.h + 3],
      ];
      corners.forEach(([x, y], i) => drawMetalRivet(ctx, x, y, 5, 0.5 + i));
    }

    for (const d of layout.dials) drawDialStatic(ctx, d, p);

    // Engraved plaque / original geometric hex-in-ring emblem (no marque badge)
    const py = vp.aspectMode === 'gallery' ? 736 : 678;
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = p.label;
    ctx.font = `600 13px ${SANS}`;
    ctx.fillText('RESTORED · TYPE 901 INSTRUMENT BINNACLE · 1964 — 2019', vp.width / 2, py);
    ctx.beginPath();
    ctx.arc(vp.width / 2, py - 26, 9, 0, TAU);
    ctx.strokeStyle = p.tick;
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU - Math.PI / 2;
      const x = vp.width / 2 + Math.cos(a) * 5;
      const y = py - 26 + Math.sin(a) * 5;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.stroke();
    ctx.restore();
  },

  renderDynamic(ctx, vp, state) {
    const night = state.nightMode;
    const p = palette(night);
    const layout = getLayout(vp);
    const ig = clamp(state.ignition, 0, 1);

    // Ignition self-check veil
    if (ig < 1) {
      ctx.fillStyle = `rgba(0,0,0,${(1 - ig) * 0.85})`;
      ctx.fillRect(0, 0, vp.width, vp.height);
    }

    ctx.save();
    ctx.globalAlpha = 0.35 + ig * 0.65;

    const rpmK = state.rpm / 1000;
    const speedNorm = state.speedKmh / SCALE_KMH;
    const tachNorm = rpmK / SCALE_RPM;
    const tempNorm = (state.coolantTempC - 60) / 60;
    const gearTxt = GEAR_TEXT[state.gear] ?? String(state.gear);

    // Redline pulse on the tach rim
    const tach = layout.dials.find((d) => d.kind === 'tach');
    if (tach && rpmK >= REDLINE_RPM) {
      const pulse = 0.55 + 0.45 * Math.sin(state.elapsedSec * 18);
      ctx.save();
      ctx.beginPath();
      ctx.arc(tach.cx, tach.cy, tach.r - tach.r * 0.05, sweepAngle(REDLINE_RPM / SCALE_RPM), SWEEP_END);
      ctx.strokeStyle = `rgba(255,74,61,${pulse})`;
      ctx.lineWidth = tach.r * 0.05;
      ctx.shadowColor = '#ff4a3d';
      ctx.shadowBlur = 18;
      ctx.stroke();
      ctx.restore();
    }

    for (const d of layout.dials) {
      if (d.kind === 'tach') {
        drawWindowText(ctx, d, gearTxt, p, night);
        drawMainNeedle(ctx, d, tachNorm, p, night);
      } else if (d.kind === 'speed') {
        drawWindowText(ctx, d, String(Math.round(state.speedKmh)).padStart(3, ' '), p, night);
        drawMainNeedle(ctx, d, speedNorm, p, night);
      } else if (d.kind === 'temp') {
        drawMiniNeedle(ctx, d, tempNorm, Math.PI * 0.76, Math.PI * 2.24, p);
      } else if (d.kind === 'fuel') {
        drawMiniNeedle(ctx, d, state.fuelPct, Math.PI * 0.78, Math.PI * 2.22, p);
      } else if (d.kind === 'clock') {
        const sec = state.elapsedSec % 60;
        drawHand(ctx, d.cx, d.cy, d.r * 0.5, 4.4, ((10 + 10 / 60) / 12) * TAU - Math.PI / 2, p.tick);
        drawHand(ctx, d.cx, d.cy, d.r * 0.78, 3, (10 / 60) * TAU - Math.PI / 2, p.tick);
        drawHand(ctx, d.cx, d.cy, d.r * 0.82, 1.5, (sec / 60) * TAU - Math.PI / 2, p.needleTop, d.r * 0.2);
        ctx.beginPath();
        ctx.arc(d.cx, d.cy, 4, 0, TAU);
        ctx.fillStyle = '#e7e5e4';
        ctx.fill();
      }
    }

    // Sapphire-like glass sheen over the main pods
    for (const d of layout.dials) {
      if (!d.embedded && d.r > 100) drawSapphireGlassReflection(ctx, d.cx, d.cy, d.r, night ? 0.07 : 0.15);
    }
    ctx.restore();

    if (layout.stage) {
      const s = layout.stage;
      ctx.save();
      ctx.globalAlpha = ig;
      drawCenterStage(ctx, s.x, s.y, s.w, s.h, state, ACCENT, {
        styleVariant: 'retro',
        borderRadius: 26,
        feather: false,
      });
      ctx.restore();
    }
  },
};
