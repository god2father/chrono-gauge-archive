/**
 * CHRONO Precision Canvas 2D Horology & Automotive Gauge Primitives.
 * Pure, stateless drawing utilities (all functions take `ctx` as first parameter).
 * Zero third-party brand watermarks; designed for Retina 2x DPR clarity.
 */

export type GradientStop = readonly [number, string];

export const METAL_LIGHT: readonly GradientStop[] = [
  [0, '#f4f5f7'],
  [0.22, '#6d7480'],
  [0.48, '#e6e8ec'],
  [0.74, '#383e4a'],
  [1, '#d2d6de'],
];

export const METAL_DARK: readonly GradientStop[] = [
  [0, '#64748b'],
  [0.24, '#1e293b'],
  [0.52, '#94a3b8'],
  [0.78, '#0f172a'],
  [1, '#475569'],
];

export const METAL_ROSE: readonly GradientStop[] = [
  [0, '#f7dcc4'],
  [0.25, '#9c6b4e'],
  [0.52, '#f2cfb1'],
  [0.78, '#5b3a29'],
  [1, '#d9a582'],
];

export const METAL_GOLD: readonly GradientStop[] = [
  [0, '#fef08a'],
  [0.25, '#a16207'],
  [0.52, '#fde047'],
  [0.78, '#713f12'],
  [1, '#eab308'],
];

export const METAL_NICKEL: readonly GradientStop[] = [
  [0, '#f0ece1'],
  [0.24, '#8d877a'],
  [0.49, '#e7e1d2'],
  [0.76, '#4b473f'],
  [1, '#cbc4b4'],
];

export const METAL_TITANIUM: readonly GradientStop[] = [
  [0, '#9ba3af'],
  [0.22, '#3d4451'],
  [0.5, '#7c8594'],
  [0.78, '#232833'],
  [1, '#68707e'],
];

/* -------------------------------------------------------------------------- */
/* Cached Offscreen Texture Patterns                                          */
/* -------------------------------------------------------------------------- */

let carbonTile: HTMLCanvasElement | null = null;
let engineTurnedTile: HTMLCanvasElement | null = null;
let brushedMetalTile: HTMLCanvasElement | null = null;

const carbonPatternCache = new WeakMap<CanvasRenderingContext2D, CanvasPattern | null>();
const engineTurnedPatternCache = new WeakMap<CanvasRenderingContext2D, CanvasPattern | null>();
const brushedMetalPatternCache = new WeakMap<CanvasRenderingContext2D, CanvasPattern | null>();

function createCarbonTile(): HTMLCanvasElement {
  const tile = document.createElement('canvas');
  tile.width = 16;
  tile.height = 16;
  const c = tile.getContext('2d');
  if (c) {
    c.fillStyle = '#090a0d';
    c.fillRect(0, 0, 16, 16);
    c.fillStyle = '#151821';
    c.fillRect(0, 0, 8, 8);
    c.fillRect(8, 8, 8, 8);
    c.fillStyle = '#202533';
    c.fillRect(0, 0, 8, 2);
    c.fillRect(8, 8, 8, 2);
    c.fillStyle = '#0e1118';
    c.fillRect(0, 6, 8, 2);
    c.fillRect(8, 14, 8, 2);
  }
  return tile;
}

function createEngineTurnedTile(): HTMLCanvasElement {
  const S = 56;
  const tile = document.createElement('canvas');
  tile.width = S;
  tile.height = S;
  const c = tile.getContext('2d');
  if (c) {
    c.fillStyle = '#6c737d';
    c.fillRect(0, 0, S, S);
    const swirl = (x: number, y: number, r: number) => {
      const g = c.createRadialGradient(x - r * 0.25, y - r * 0.25, 1, x, y, r);
      g.addColorStop(0, 'rgba(241,245,249,0.74)');
      g.addColorStop(0.35, 'rgba(148,163,184,0.46)');
      g.addColorStop(0.7, 'rgba(51,65,85,0.52)');
      g.addColorStop(1, 'rgba(203,213,225,0.28)');
      c.beginPath();
      c.arc(x, y, r, 0, Math.PI * 2);
      c.fillStyle = g;
      c.fill();
      for (let ring = 4; ring <= r; ring += 3.2) {
        c.beginPath();
        c.arc(x, y, ring, 0, Math.PI * 2);
        c.strokeStyle =
          ring % 6.4 < 3.2 ? 'rgba(255,255,255,0.22)' : 'rgba(15,23,42,0.18)';
        c.lineWidth = 0.85;
        c.stroke();
      }
    };
    const r = S * 0.42;
    const pts: readonly [number, number][] = [
      [0, 0],
      [S, 0],
      [0, S],
      [S, S],
      [S / 2, 0],
      [S / 2, S],
      [0, S / 2],
      [S, S / 2],
      [S / 2, S / 2],
      [S / 4, S / 4],
      [(3 * S) / 4, S / 4],
      [S / 4, (3 * S) / 4],
      [(3 * S) / 4, (3 * S) / 4],
    ];
    for (const [x, y] of pts) {
      swirl(x, y, r);
    }
  }
  return tile;
}

function createBrushedMetalTile(): HTMLCanvasElement {
  const W = 128;
  const H = 64;
  const tile = document.createElement('canvas');
  tile.width = W;
  tile.height = H;
  const c = tile.getContext('2d');
  if (c) {
    c.fillStyle = '#242933';
    c.fillRect(0, 0, W, H);
    // Deterministic fine brushed micro-grooves
    for (let y = 0; y < H; y++) {
      const seed = Math.sin(y * 12.9898) * 43758.5453;
      const frac = seed - Math.floor(seed);
      const alpha = 0.04 + frac * 0.09;
      c.fillStyle = frac > 0.5 ? `rgba(255,255,255,${alpha})` : `rgba(0,0,0,${alpha * 1.4})`;
      c.fillRect(0, y, W, 1);
    }
  }
  return tile;
}

export function getCarbonPattern(ctx: CanvasRenderingContext2D): CanvasPattern | null {
  if (carbonPatternCache.has(ctx)) return carbonPatternCache.get(ctx) ?? null;
  if (!carbonTile) carbonTile = createCarbonTile();
  const pat = ctx.createPattern(carbonTile, 'repeat');
  carbonPatternCache.set(ctx, pat);
  return pat;
}

export function getEngineTurnedPattern(ctx: CanvasRenderingContext2D): CanvasPattern | null {
  if (engineTurnedPatternCache.has(ctx)) return engineTurnedPatternCache.get(ctx) ?? null;
  if (!engineTurnedTile) engineTurnedTile = createEngineTurnedTile();
  const pat = ctx.createPattern(engineTurnedTile, 'repeat');
  engineTurnedPatternCache.set(ctx, pat);
  return pat;
}

export function getBrushedMetalPattern(ctx: CanvasRenderingContext2D): CanvasPattern | null {
  if (brushedMetalPatternCache.has(ctx)) return brushedMetalPatternCache.get(ctx) ?? null;
  if (!brushedMetalTile) brushedMetalTile = createBrushedMetalTile();
  const pat = ctx.createPattern(brushedMetalTile, 'repeat');
  brushedMetalPatternCache.set(ctx, pat);
  return pat;
}

/* -------------------------------------------------------------------------- */
/* Bezels, Dial Surfaces & Glass                                              */
/* -------------------------------------------------------------------------- */

export interface BezelOptions {
  shadowAlpha?: number;
  innerRimColor?: string;
  innerLipHighlight?: boolean;
}

export function drawBezel(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  thick: number,
  stops: readonly GradientStop[] = METAL_DARK,
  opts: BezelOptions = {}
): void {
  const { shadowAlpha = 0.78, innerRimColor = '#07080c', innerLipHighlight = true } = opts;
  ctx.save();
  // Outer drop shadow collar
  ctx.beginPath();
  ctx.arc(cx, cy, r + thick + 6, 0, Math.PI * 2);
  ctx.fillStyle = `rgba(0,0,0,${shadowAlpha})`;
  ctx.fill();

  // Primary metallic ring
  const g = ctx.createLinearGradient(cx - r - thick, cy - r - thick, cx + r + thick, cy + r + thick);
  for (const [stop, color] of stops) {
    g.addColorStop(stop, color);
  }
  ctx.beginPath();
  ctx.arc(cx, cy, r + thick, 0, Math.PI * 2);
  ctx.fillStyle = g;
  ctx.fill();

  // Recessed inner chamfer
  ctx.beginPath();
  ctx.arc(cx, cy, r + 2, 0, Math.PI * 2);
  ctx.fillStyle = innerRimColor;
  ctx.fill();

  if (innerLipHighlight) {
    ctx.beginPath();
    ctx.arc(cx, cy, r + thick - 1, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  ctx.restore();
}

export function drawKnurledBezel(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  thick: number,
  stops: readonly GradientStop[] = METAL_LIGHT,
  teeth = 120
): void {
  drawBezel(ctx, cx, cy, r, thick, stops);
  ctx.save();
  for (let i = 0; i < teeth; i++) {
    const a = (i / teeth) * Math.PI * 2;
    const cos = Math.cos(a);
    const sin = Math.sin(a);
    ctx.beginPath();
    ctx.moveTo(cx + cos * (r + thick - 1), cy + sin * (r + thick - 1));
    ctx.lineTo(cx + cos * (r + thick * 0.38), cy + sin * (r + thick * 0.38));
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(0,0,0,0.48)' : 'rgba(255,255,255,0.38)';
    ctx.lineWidth = 1.9;
    ctx.stroke();
  }
  // Inner polished step ring
  ctx.beginPath();
  ctx.arc(cx, cy, r + thick * 0.36, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,255,255,0.32)';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.restore();
}

export function drawSunburst(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  c1: string,
  c2: string,
  rayColor?: string | null,
  rayCount = 72
): void {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();

  const g = ctx.createRadialGradient(cx, cy - r * 0.25, r * 0.05, cx, cy, r);
  g.addColorStop(0, c1);
  g.addColorStop(1, c2);
  ctx.fillStyle = g;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

  if (rayColor) {
    ctx.strokeStyle = rayColor;
    ctx.lineWidth = 1;
    for (let i = 0; i < rayCount; i++) {
      const a = (i / rayCount) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * Math.min(26, r * 0.12), cy + Math.sin(a) * Math.min(26, r * 0.12));
      ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
      ctx.stroke();
    }
  }
  ctx.restore();
}

export interface GuillocheOptions {
  strokeColor?: string;
  rings?: number;
  amplitude?: number;
  waves?: number;
  innerRadiusRatio?: number;
}

/**
 * Engine-turned guilloché rosette engraving for luxury British & Swiss horology dials.
 */
export function drawGuilloche(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  opts: GuillocheOptions = {}
): void {
  const {
    strokeColor = 'rgba(255,255,255,0.065)',
    rings = 18,
    amplitude = 2.4,
    waves = 36,
    innerRadiusRatio = 0.16,
  } = opts;

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();

  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = 0.9;

  const startR = r * innerRadiusRatio;
  const step = (r - startR) / Math.max(1, rings);
  const stepsPerRing = 180;

  for (let i = 0; i < rings; i++) {
    const baseR = startR + i * step;
    const phase = (i % 2) * (Math.PI / waves);
    ctx.beginPath();
    for (let s = 0; s <= stepsPerRing; s++) {
      const a = (s / stepsPerRing) * Math.PI * 2;
      const rad = baseR + Math.sin(a * waves + phase) * amplitude;
      const x = cx + Math.cos(a) * rad;
      const y = cy + Math.sin(a) * rad;
      if (s === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Subtle domed sapphire crystal reflection & anti-reflective sheen.
 */
export function drawSapphireGlassReflection(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  intensity = 0.16
): void {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();

  // Diagonal crystal glare band
  const g = ctx.createLinearGradient(cx - r * 0.85, cy - r * 0.85, cx + r * 0.45, cy + r * 0.55);
  g.addColorStop(0, `rgba(255,255,255,${intensity * 1.1})`);
  g.addColorStop(0.28, `rgba(215,232,255,${intensity * 0.42})`);
  g.addColorStop(0.48, 'rgba(255,255,255,0)');
  g.addColorStop(0.84, 'rgba(255,255,255,0)');
  g.addColorStop(1, `rgba(180,210,255,${intensity * 0.25})`);
  ctx.fillStyle = g;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

  // Upper crescent highlight
  ctx.beginPath();
  ctx.ellipse(cx - r * 0.14, cy - r * 0.52, r * 0.72, r * 0.34, -0.22, 0, Math.PI * 2);
  const cg = ctx.createRadialGradient(
    cx - r * 0.18,
    cy - r * 0.62,
    r * 0.05,
    cx - r * 0.14,
    cy - r * 0.52,
    r * 0.75
  );
  cg.addColorStop(0, `rgba(255,255,255,${intensity * 0.65})`);
  cg.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = cg;
  ctx.fill();

  ctx.restore();
}

export function drawMetalRivet(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r = 5.5,
  slotAngle = -0.6
): void {
  ctx.save();
  const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r);
  g.addColorStop(0, '#f1f5f9');
  g.addColorStop(0.55, '#64748b');
  g.addColorStop(1, '#1e293b');
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.55)';
  ctx.lineWidth = 0.9;
  ctx.stroke();

  // Machined screw slot
  ctx.translate(x, y);
  ctx.rotate(slotAngle);
  ctx.beginPath();
  ctx.moveTo(-r * 0.72, 0);
  ctx.lineTo(r * 0.72, 0);
  ctx.strokeStyle = 'rgba(15,23,42,0.75)';
  ctx.lineWidth = Math.max(1.1, r * 0.24);
  ctx.stroke();
  ctx.restore();
}

/* -------------------------------------------------------------------------- */
/* Needles (Faceted 3D & Breguet Pomme Sculpted Hands)                        */
/* -------------------------------------------------------------------------- */

export interface NeedleOptions {
  colorTop?: string;
  colorBottom?: string;
  glowColor?: string | null;
  glowBlur?: number;
  hubRadius?: number;
  hubColorLight?: string;
  hubColorDark?: string;
  tipColor?: string | null;
  halfWidth?: number;
  shadowOffsetX?: number;
  shadowOffsetY?: number;
}

export function drawNeedle(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  len: number,
  tail: number,
  angle: number,
  opts: NeedleOptions = {}
): void {
  const {
    colorTop = '#f97316',
    colorBottom = '#c2410c',
    glowColor = null,
    glowBlur = 16,
    hubRadius = 18,
    hubColorLight = '#e5e7eb',
    hubColorDark = '#090b10',
    tipColor = null,
    halfWidth = 5.5,
    shadowOffsetX = 4,
    shadowOffsetY = 7,
  } = opts;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);

  // Offset drop shadow
  ctx.save();
  ctx.translate(shadowOffsetX, shadowOffsetY);
  ctx.beginPath();
  ctx.moveTo(-tail, -halfWidth * 0.85);
  ctx.lineTo(len, 0);
  ctx.lineTo(-tail, halfWidth * 0.85);
  ctx.closePath();
  ctx.fillStyle = 'rgba(0,0,0,0.58)';
  ctx.fill();
  ctx.restore();

  if (glowColor) {
    ctx.shadowColor = glowColor;
    ctx.shadowBlur = glowBlur;
  }

  // Upper illuminated facet
  ctx.beginPath();
  ctx.moveTo(-tail, 0);
  ctx.lineTo(len * 0.14, -halfWidth);
  ctx.lineTo(len, 0);
  ctx.closePath();
  ctx.fillStyle = colorTop;
  ctx.fill();

  // Lower shaded facet
  ctx.shadowBlur = 0;
  ctx.beginPath();
  ctx.moveTo(-tail, 0);
  ctx.lineTo(len * 0.14, halfWidth);
  ctx.lineTo(len, 0);
  ctx.closePath();
  ctx.fillStyle = colorBottom;
  ctx.fill();

  if (tipColor) {
    ctx.beginPath();
    ctx.moveTo(len * 0.72, -halfWidth * 0.4);
    ctx.lineTo(len, 0);
    ctx.lineTo(len * 0.72, halfWidth * 0.4);
    ctx.closePath();
    ctx.fillStyle = tipColor;
    ctx.fill();
  }
  ctx.restore();

  if (hubRadius > 0) {
    ctx.save();
    const cg = ctx.createRadialGradient(
      cx - hubRadius * 0.3,
      cy - hubRadius * 0.3,
      1,
      cx,
      cy,
      hubRadius
    );
    cg.addColorStop(0, hubColorLight);
    cg.addColorStop(0.5, '#374151');
    cg.addColorStop(1, hubColorDark);
    ctx.beginPath();
    ctx.arc(cx, cy, hubRadius, 0, Math.PI * 2);
    ctx.fillStyle = cg;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.28)';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.restore();
  }
}

export interface BreguetNeedleOptions {
  color?: string;
  highlightColor?: string;
  glowColor?: string | null;
  hubRadius?: number;
  ringRadius?: number;
}

/**
 * Breguet "pomme" open-moon horology pointer (Spyker C8, Pagani, Bugatti).
 */
export function drawBreguetNeedle(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  len: number,
  tail: number,
  angle: number,
  opts: BreguetNeedleOptions = {}
): void {
  const {
    color = '#d4af37',
    highlightColor = '#fef3c7',
    glowColor = null,
    hubRadius = 15,
    ringRadius = 9,
  } = opts;

  const ringPos = len * 0.68;

  const traceBody = () => {
    // Counterweight spade tail
    ctx.beginPath();
    ctx.moveTo(-tail, 0);
    ctx.quadraticCurveTo(-tail * 0.55, -7, -tail * 0.2, -3.2);
    ctx.lineTo(ringPos - ringRadius + 1, -2.5);
    ctx.lineTo(ringPos - ringRadius + 1, 2.5);
    ctx.lineTo(-tail * 0.2, 3.2);
    ctx.quadraticCurveTo(-tail * 0.55, 7, -tail, 0);
    ctx.closePath();

    // Tip spear beyond moon ring
    ctx.moveTo(ringPos + ringRadius - 1, -2.1);
    ctx.lineTo(len, 0);
    ctx.lineTo(ringPos + ringRadius - 1, 2.1);
    ctx.closePath();
  };

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);

  // Drop shadow
  ctx.save();
  ctx.translate(4, 6);
  ctx.fillStyle = 'rgba(0,0,0,0.52)';
  ctx.strokeStyle = 'rgba(0,0,0,0.52)';
  traceBody();
  ctx.fill();
  ctx.beginPath();
  ctx.arc(ringPos, 0, ringRadius, 0, Math.PI * 2);
  ctx.lineWidth = 3.2;
  ctx.stroke();
  ctx.restore();

  if (glowColor) {
    ctx.shadowColor = glowColor;
    ctx.shadowBlur = 12;
  }

  const grad = ctx.createLinearGradient(-tail, -6, len, 6);
  grad.addColorStop(0, color);
  grad.addColorStop(0.5, highlightColor);
  grad.addColorStop(1, color);

  ctx.fillStyle = grad;
  traceBody();
  ctx.fill();

  // Open Breguet pomme ring (slightly eccentric inner wall like true Swiss hands)
  ctx.beginPath();
  ctx.arc(ringPos, 0, ringRadius, 0, Math.PI * 2);
  ctx.strokeStyle = grad;
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.restore();

  if (hubRadius > 0) {
    ctx.save();
    const cg = ctx.createRadialGradient(
      cx - hubRadius * 0.3,
      cy - hubRadius * 0.3,
      1,
      cx,
      cy,
      hubRadius
    );
    cg.addColorStop(0, highlightColor);
    cg.addColorStop(0.55, color);
    cg.addColorStop(1, '#1e1b18');
    ctx.beginPath();
    ctx.arc(cx, cy, hubRadius, 0, Math.PI * 2);
    ctx.fillStyle = cg;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.restore();
  }
}

/* -------------------------------------------------------------------------- */
/* Mechanical Gears & Flying Tourbillon                                       */
/* -------------------------------------------------------------------------- */

export interface GearWheelOptions {
  color?: string;
  strokeColor?: string;
  spokeCount?: number;
  toothDepth?: number;
  hubColor?: string;
}

/**
 * Precision skeletonized mechanical gear wheel using `evenodd` compound path
 * so cutouts reveal underlying dial layers cleanly without erasing the canvas.
 */
export function drawGearWheel(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  teeth: number,
  angle: number,
  opts: GearWheelOptions = {}
): void {
  const {
    color = '#94a3b8',
    strokeColor = '#cbd5e1',
    spokeCount = 5,
    toothDepth = Math.max(4, outerR * 0.11),
    hubColor = '#0f172a',
  } = opts;

  const innerR = Math.max(8, outerR - toothDepth);

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);

  ctx.beginPath();
  // Outer gear profile
  for (let i = 0; i < teeth; i++) {
    const a1 = (i / teeth) * Math.PI * 2;
    const a2 = ((i + 0.32) / teeth) * Math.PI * 2;
    const a3 = ((i + 0.5) / teeth) * Math.PI * 2;
    const a4 = ((i + 0.82) / teeth) * Math.PI * 2;
    if (i === 0) ctx.moveTo(Math.cos(a1) * innerR, Math.sin(a1) * innerR);
    else ctx.lineTo(Math.cos(a1) * innerR, Math.sin(a1) * innerR);
    ctx.lineTo(Math.cos(a2) * outerR, Math.sin(a2) * outerR);
    ctx.lineTo(Math.cos(a3) * outerR, Math.sin(a3) * outerR);
    ctx.lineTo(Math.cos(a4) * innerR, Math.sin(a4) * innerR);
  }
  ctx.closePath();

  // Skeleton spoke cutouts (counter-clockwise / evenodd holes)
  const cutoutOrbit = innerR * 0.55;
  const cutoutR = innerR * 0.22;
  for (let s = 0; s < spokeCount; s++) {
    const sa = (s / spokeCount) * Math.PI * 2;
    const hx = Math.cos(sa) * cutoutOrbit;
    const hy = Math.sin(sa) * cutoutOrbit;
    ctx.moveTo(hx + cutoutR, hy);
    ctx.arc(hx, hy, cutoutR, 0, Math.PI * 2, true);
  }

  ctx.fillStyle = color;
  ctx.fill('evenodd');
  if (strokeColor) {
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = 1.1;
    ctx.stroke();
  }

  // Center arbor hub
  ctx.beginPath();
  ctx.arc(0, 0, innerR * 0.22, 0, Math.PI * 2);
  ctx.fillStyle = hubColor;
  ctx.fill();
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = 1.6;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 0, innerR * 0.08, 0, Math.PI * 2);
  ctx.fillStyle = '#e2e8f0';
  ctx.fill();

  ctx.restore();
}

export interface TourbillonCageOptions {
  cageColor?: string;
  balanceColor?: string;
  jewelColor?: string;
  armCount?: number;
}

/**
 * Intricate rotating flying tourbillon carriage with balance wheel & ruby jewel.
 */
export function drawTourbillonCage(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  angle: number,
  opts: TourbillonCageOptions = {}
): void {
  const {
    cageColor = '#d6dce6',
    balanceColor = '#c8a96b',
    jewelColor = '#dc2626',
    armCount = 3,
  } = opts;

  ctx.save();
  ctx.translate(cx, cy);

  // Outer balance wheel rim oscillating slightly counter to cage
  ctx.save();
  ctx.rotate(-angle * 1.4);
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.92, 0, Math.PI * 2);
  ctx.strokeStyle = balanceColor;
  ctx.lineWidth = Math.max(2, r * 0.09);
  ctx.stroke();

  // Micro timing weights on balance wheel
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * r * 0.92, Math.sin(a) * r * 0.92, Math.max(1.2, r * 0.045), 0, Math.PI * 2);
    ctx.fillStyle = '#fef3c7';
    ctx.fill();
  }
  ctx.restore();

  // Rotating tourbillon carriage arms
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2);
  ctx.strokeStyle = cageColor;
  ctx.lineWidth = Math.max(1.4, r * 0.055);
  ctx.stroke();

  for (let i = 0; i < armCount; i++) {
    const a = (i / armCount) * Math.PI * 2;
    ctx.save();
    ctx.rotate(a);
    ctx.beginPath();
    ctx.moveTo(r * 0.18, 0);
    ctx.quadraticCurveTo(r * 0.48, r * 0.22, r * 0.72, 0);
    ctx.strokeStyle = cageColor;
    ctx.lineWidth = Math.max(1.8, r * 0.07);
    ctx.lineCap = 'round';
    ctx.stroke();

    // Bridge blued steel screw
    ctx.beginPath();
    ctx.arc(r * 0.72, 0, Math.max(1.6, r * 0.06), 0, Math.PI * 2);
    ctx.fillStyle = '#3b82f6';
    ctx.fill();
    ctx.restore();
  }

  // Center chaton & synthetic ruby bearing
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.22, 0, Math.PI * 2);
  ctx.fillStyle = balanceColor;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.13, 0, Math.PI * 2);
  ctx.fillStyle = jewelColor;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(-r * 0.04, -r * 0.04, r * 0.045, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,255,255,0.65)';
  ctx.fill();

  ctx.restore();
}

/* -------------------------------------------------------------------------- */
/* Universal High-Precision Dial Ticks & Numerals                             */
/* -------------------------------------------------------------------------- */

export interface DialTicksOptions {
  min: number;
  max: number;
  startAngle: number;
  endAngle: number;
  majorStep: number;
  minorStep?: number;
  midStep?: number;
  labelStep?: number;
  redlineStart?: number;
  tickOuterOffset?: number;
  majorLength?: number;
  midLength?: number;
  minorLength?: number;
  labelRadiusOffset?: number;
  majorWidth?: number;
  midWidth?: number;
  minorWidth?: number;
  majorColor?: string;
  minorColor?: string;
  redlineColor?: string;
  labelColor?: string;
  labelFont?: string;
  glowColor?: string | null;
  glowBlur?: number;
  formatLabel?: (value: number) => string;
  /**
   * Alfa Romeo Cannocchiale signature detail:
   * flips numerals in the lower hemisphere upside-down / radial-tangential.
   */
  invertBottomLabels?: boolean;
  /** Optional tangential rotation following the dial arc */
  tangentialLabels?: boolean;
}

export function drawDialTicks(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  opts: DialTicksOptions
): void {
  const {
    min,
    max,
    startAngle,
    endAngle,
    majorStep,
    minorStep = majorStep / 5,
    midStep,
    labelStep = majorStep,
    redlineStart,
    tickOuterOffset = 10,
    majorLength = 22,
    midLength = 15,
    minorLength = 9,
    labelRadiusOffset = 48,
    majorWidth = 2.8,
    midWidth = 1.9,
    minorWidth = 1.2,
    majorColor = '#f8fafc',
    minorColor = 'rgba(203,213,225,0.45)',
    redlineColor = '#ef4444',
    labelColor = '#f1f5f9',
    labelFont = '600 22px Inter, -apple-system, sans-serif',
    glowColor = null,
    glowBlur = 8,
    formatLabel = (v) => String(Math.round(v)),
    invertBottomLabels = false,
    tangentialLabels = false,
  } = opts;

  const span = max - min;
  if (span <= 0 || minorStep <= 0) return;

  const eps = minorStep * 0.001;
  const totalSteps = Math.round(span / minorStep);
  const outerR = r - tickOuterOffset;

  ctx.save();
  ctx.lineCap = 'butt';

  for (let i = 0; i <= totalSteps; i++) {
    const val = min + i * minorStep;
    const t = (val - min) / span;
    const a = startAngle + t * (endAngle - startAngle);
    const cos = Math.cos(a);
    const sin = Math.sin(a);

    const isMajor = Math.abs((val - min) % majorStep) < eps || Math.abs(majorStep - ((val - min) % majorStep)) < eps;
    const isMid =
      !isMajor &&
      midStep !== undefined &&
      (Math.abs((val - min) % midStep) < eps || Math.abs(midStep - ((val - min) % midStep)) < eps);
    const isRed = redlineStart !== undefined && val >= redlineStart - eps;

    const len = isMajor ? majorLength : isMid ? midLength : minorLength;
    const width = isMajor ? majorWidth : isMid ? midWidth : minorWidth;
    const stroke = isRed ? redlineColor : isMajor ? majorColor : minorColor;

    ctx.beginPath();
    ctx.moveTo(cx + cos * outerR, cy + sin * outerR);
    ctx.lineTo(cx + cos * (outerR - len), cy + sin * (outerR - len));
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    if (glowColor && (isMajor || isRed)) {
      ctx.shadowColor = isRed ? redlineColor : glowColor;
      ctx.shadowBlur = glowBlur;
    } else {
      ctx.shadowBlur = 0;
    }
    ctx.stroke();

    // Label placement
    const isLabel =
      Math.abs((val - min) % labelStep) < eps || Math.abs(labelStep - ((val - min) % labelStep)) < eps;
    if (isLabel) {
      const lx = cx + cos * (r - labelRadiusOffset);
      const ly = cy + sin * (r - labelRadiusOffset);
      const text = formatLabel(val);

      ctx.save();
      ctx.translate(lx, ly);
      if (tangentialLabels) {
        ctx.rotate(a + Math.PI / 2);
      } else if (invertBottomLabels && Math.sin(a) > 0.25) {
        ctx.rotate(Math.PI);
      }
      ctx.font = labelFont;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = isRed ? redlineColor : labelColor;
      if (glowColor) {
        ctx.shadowColor = isRed ? redlineColor : glowColor;
        ctx.shadowBlur = glowBlur;
      } else {
        ctx.shadowBlur = 0;
      }
      ctx.fillText(text, 0, 0);
      ctx.restore();
    }
  }

  ctx.restore();
}

/* -------------------------------------------------------------------------- */
/* Geometric & Retro Electronic Primitives (Hexagon, VFD, Sub-Dial)           */
/* -------------------------------------------------------------------------- */

export interface HexagonOptions {
  rotation?: number;
  scaleX?: number;
  scaleY?: number;
}

export function drawHexagonPath(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  opts: HexagonOptions = {}
): void {
  const { rotation = 0, scaleX = 1, scaleY = 1 } = opts;
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = rotation + (i * Math.PI) / 3;
    const x = cx + Math.cos(a) * r * scaleX;
    const y = cy + Math.sin(a) * r * scaleY;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

/**
 * Executes a drawing callback with layered 1980s Vacuum Fluorescent Display (VFD)
 * phosphor bloom.
 */
export function drawVfdGlow(
  ctx: CanvasRenderingContext2D,
  drawFn: () => void,
  color: string,
  intensity = 1
): void {
  ctx.save();
  // Outer wide phosphor halo
  ctx.shadowColor = color;
  ctx.shadowBlur = 18 * intensity;
  ctx.globalAlpha = Math.min(1, 0.55 * intensity);
  drawFn();
  // Core crisp tube luminance
  ctx.shadowBlur = 6 * intensity;
  ctx.globalAlpha = Math.min(1, intensity);
  drawFn();
  ctx.restore();
}

const SEVEN_SEG_MAP: Record<string, readonly number[]> = {
  // Segments: [top, topRight, bottomRight, bottom, bottomLeft, topLeft, middle]
  '0': [1, 1, 1, 1, 1, 1, 0],
  '1': [0, 1, 1, 0, 0, 0, 0],
  '2': [1, 1, 0, 1, 1, 0, 1],
  '3': [1, 1, 1, 1, 0, 0, 1],
  '4': [0, 1, 1, 0, 0, 1, 1],
  '5': [1, 0, 1, 1, 0, 1, 1],
  '6': [1, 0, 1, 1, 1, 1, 1],
  '7': [1, 1, 1, 0, 0, 0, 0],
  '8': [1, 1, 1, 1, 1, 1, 1],
  '9': [1, 1, 1, 1, 0, 1, 1],
  '-': [0, 0, 0, 0, 0, 0, 1],
  'P': [1, 1, 0, 0, 1, 1, 1],
  'N': [0, 0, 1, 0, 1, 0, 1],
  ' ': [0, 0, 0, 0, 0, 0, 0],
};

export interface VfdDigitOptions {
  width?: number;
  height?: number;
  thickness?: number;
  color?: string;
  ghostColor?: string;
  glowIntensity?: number;
  skewX?: number;
}

/**
 * Authentic beveled 7-segment 1980s Vacuum Fluorescent Display digit.
 */
export function drawVfdSegmentDigit(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  char: string,
  opts: VfdDigitOptions = {}
): void {
  const {
    width = 36,
    height = 64,
    thickness = 6.5,
    color = '#34f5a8',
    ghostColor = 'rgba(52,245,168,0.08)',
    glowIntensity = 1,
    skewX = -0.1,
  } = opts;

  const mask = SEVEN_SEG_MAP[char.toUpperCase()] ?? SEVEN_SEG_MAP[' '];
  const t = thickness;
  const g = t * 0.28;
  const halfH = height / 2;

  const drawHorizontalSeg = (sx: number, sy: number, sw: number) => {
    const h = t / 2;
    ctx.beginPath();
    ctx.moveTo(sx + h, sy - h);
    ctx.lineTo(sx + sw - h, sy - h);
    ctx.lineTo(sx + sw, sy);
    ctx.lineTo(sx + sw - h, sy + h);
    ctx.lineTo(sx + h, sy + h);
    ctx.lineTo(sx, sy);
    ctx.closePath();
    ctx.fill();
  };

  const drawVerticalSeg = (sx: number, sy: number, sh: number) => {
    const h = t / 2;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx + h, sy + h);
    ctx.lineTo(sx + h, sy + sh - h);
    ctx.lineTo(sx, sy + sh);
    ctx.lineTo(sx - h, sy + sh - h);
    ctx.lineTo(sx - h, sy + h);
    ctx.closePath();
    ctx.fill();
  };

  const renderSeg = (idx: number) => {
    switch (idx) {
      case 0: // top
        drawHorizontalSeg(g, t / 2, width - g * 2);
        break;
      case 1: // top-right
        drawVerticalSeg(width - t / 2, t / 2 + g, halfH - t / 2 - g * 1.5);
        break;
      case 2: // bottom-right
        drawVerticalSeg(width - t / 2, halfH + g * 0.5, halfH - t / 2 - g * 1.5);
        break;
      case 3: // bottom
        drawHorizontalSeg(g, height - t / 2, width - g * 2);
        break;
      case 4: // bottom-left
        drawVerticalSeg(t / 2, halfH + g * 0.5, halfH - t / 2 - g * 1.5);
        break;
      case 5: // top-left
        drawVerticalSeg(t / 2, t / 2 + g, halfH - t / 2 - g * 1.5);
        break;
      case 6: // middle
        drawHorizontalSeg(g, halfH, width - g * 2);
        break;
    }
  };

  ctx.save();
  ctx.translate(x, y);
  if (skewX !== 0) {
    ctx.transform(1, 0, skewX, 1, 0, 0);
  }

  // Ghost unlit phosphor bars
  ctx.fillStyle = ghostColor;
  for (let i = 0; i < 7; i++) {
    if (!mask[i]) renderSeg(i);
  }

  // Lit VFD segments with phosphor bloom
  drawVfdGlow(
    ctx,
    () => {
      ctx.fillStyle = color;
      for (let i = 0; i < 7; i++) {
        if (mask[i]) renderSeg(i);
      }
    },
    color,
    glowIntensity
  );

  ctx.restore();
}

export interface SubDialOptions {
  label?: string;
  minLabel?: string;
  maxLabel?: string;
  startAngle?: number;
  endAngle?: number;
  bezelStops?: readonly GradientStop[];
  faceColorInner?: string;
  faceColorOuter?: string;
  tickColor?: string;
  needleColor?: string;
  labelColor?: string;
  tickCount?: number;
}

/**
 * Nested chronograph sub-dial (Toyota Altezza, Bentley, Spyker).
 */
export function drawSubDial(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  valueNorm: number,
  opts: SubDialOptions = {}
): void {
  const {
    label = '',
    minLabel = '',
    maxLabel = '',
    startAngle = (135 * Math.PI) / 180,
    endAngle = (405 * Math.PI) / 180,
    bezelStops = METAL_LIGHT,
    faceColorInner = '#161b24',
    faceColorOuter = '#07090e',
    tickColor = 'rgba(226,232,240,0.75)',
    needleColor = '#f97316',
    labelColor = '#94a3b8',
    tickCount = 8,
  } = opts;

  const clamped = Math.max(0, Math.min(1, valueNorm));

  drawBezel(ctx, cx, cy, r, Math.max(3, r * 0.085), bezelStops, {
    shadowAlpha: 0.55,
    innerLipHighlight: true,
  });
  drawSunburst(ctx, cx, cy, r, faceColorInner, faceColorOuter, 'rgba(255,255,255,0.03)', 36);

  ctx.save();
  for (let i = 0; i <= tickCount; i++) {
    const t = i / tickCount;
    const a = startAngle + t * (endAngle - startAngle);
    const isMajor = i === 0 || i === tickCount || i === Math.floor(tickCount / 2);
    const len = isMajor ? r * 0.22 : r * 0.13;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * (r - 4), cy + Math.sin(a) * (r - 4));
    ctx.lineTo(cx + Math.cos(a) * (r - 4 - len), cy + Math.sin(a) * (r - 4 - len));
    ctx.strokeStyle = tickColor;
    ctx.lineWidth = isMajor ? 2 : 1.1;
    ctx.stroke();
  }

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if (label) {
    ctx.fillStyle = labelColor;
    ctx.font = `600 ${Math.max(9, Math.round(r * 0.22))}px "JetBrains Mono", monospace`;
    ctx.fillText(label, cx, cy + r * 0.44);
  }
  if (minLabel) {
    ctx.fillStyle = labelColor;
    ctx.font = `600 ${Math.max(8, Math.round(r * 0.2))}px Inter, sans-serif`;
    ctx.fillText(minLabel, cx - r * 0.42, cy + r * 0.34);
  }
  if (maxLabel) {
    ctx.fillStyle = labelColor;
    ctx.font = `600 ${Math.max(8, Math.round(r * 0.2))}px Inter, sans-serif`;
    ctx.fillText(maxLabel, cx + r * 0.42, cy + r * 0.34);
  }
  ctx.restore();

  const ang = startAngle + clamped * (endAngle - startAngle);
  drawNeedle(ctx, cx, cy, r * 0.74, r * 0.22, ang, {
    colorTop: needleColor,
    colorBottom: needleColor,
    hubRadius: Math.max(4, r * 0.14),
    halfWidth: Math.max(2, r * 0.055),
    shadowOffsetX: 2,
    shadowOffsetY: 3,
  });
}
