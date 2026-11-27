import { METAL_DARK, METAL_TITANIUM, drawBezel, drawNeedle } from '../../engine/canvasPrimitives';
import { drawCenterStage, drawMuseumChromeBar } from '../../engine/centerStage';
import type { GaugeRenderer, RenderViewport, TelemetryState } from '../types';

const DEG = Math.PI / 180;
const START_ANGLE = 135 * DEG;
const END_ANGLE = 405 * DEG;

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function easeInOutCubic(t: number): number {
  const x = Math.max(0, Math.min(1, t));
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

/**
 * Pure geometric performance parallelogram badge (non-trademark RS-inspired accent).
 */
function drawPerfAccentSlash(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number): void {
  ctx.save();
  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.moveTo(x + h * 0.45, y);
  ctx.lineTo(x + w + h * 0.45, y);
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x, y + h);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawVirtualDial(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  isRpm: boolean,
  state: TelemetryState,
  morph: number,
  night: boolean
): void {
  const maxVal = isRpm ? 8 : 320;
  const curVal = isRpm ? state.rpm / 1000 : state.speedKmh;
  const clampedRatio = Math.max(0, Math.min(1, curVal / maxVal));
  const curAngle = START_ANGLE + clampedRatio * (END_ANGLE - START_ANGLE);
  const isRed = isRpm && state.rpm >= 6800;

  // Sleek precision digital bezel
  drawBezel(ctx, cx, cy, r, Math.max(6, Math.round(r * 0.048)), night ? METAL_DARK : METAL_TITANIUM, {
    shadowAlpha: night ? 0.78 : 0.45,
    innerRimColor: night ? '#06080d' : '#181e28',
  });

  // OLED dial face
  ctx.save();
  const faceG = ctx.createRadialGradient(cx, cy - r * 0.2, r * 0.08, cx, cy, r);
  if (night) {
    faceG.addColorStop(0, '#131823');
    faceG.addColorStop(1, '#07090f');
  } else {
    faceG.addColorStop(0, '#222936');
    faceG.addColorStop(1, '#10141c');
  }
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = faceG;
  ctx.fill();

  // Subtle recessed inner digital track
  ctx.beginPath();
  ctx.arc(cx, cy, r - r * 0.06, START_ANGLE, END_ANGLE);
  ctx.strokeStyle = 'rgba(148,163,184,0.16)';
  ctx.lineWidth = Math.max(5, r * 0.042);
  ctx.stroke();

  // Redline zone arc on tachometer (6.8 -> 8.0)
  if (isRpm) {
    const redS = START_ANGLE + (6.8 / 8) * (END_ANGLE - START_ANGLE);
    ctx.beginPath();
    ctx.arc(cx, cy, r - r * 0.095, redS, END_ANGLE);
    ctx.strokeStyle = isRed ? '#ff2442' : '#ef4444';
    ctx.lineWidth = Math.max(6, r * 0.05);
    if (isRed) {
      ctx.shadowColor = '#ff2442';
      ctx.shadowBlur = 16;
    }
    ctx.stroke();
    ctx.shadowBlur = 0;
  }

  // Active sweeping vector energy arc
  ctx.beginPath();
  ctx.arc(cx, cy, r - r * 0.055, START_ANGLE, curAngle);
  const arcColor = isRpm ? (isRed ? '#ff2442' : '#f8fafc') : '#ef4444';
  ctx.strokeStyle = arcColor;
  ctx.lineWidth = Math.max(5, r * 0.042);
  if (night) {
    ctx.shadowColor = isRpm ? (isRed ? '#ff2442' : 'rgba(248,250,252,0.45)') : 'rgba(239,68,68,0.6)';
    ctx.shadowBlur = 12;
  }
  ctx.stroke();
  ctx.shadowBlur = 0;

  // Sharp vector ticks & numerals (intelligently adapt density as dial shrinks during morph!)
  const nTicks = isRpm ? 32 : 32;
  for (let i = 0; i <= nTicks; i++) {
    const t = i / nTicks;
    const a = START_ANGLE + t * (END_ANGLE - START_ANGLE);
    const val = t * maxVal;
    const isMajor = i % 4 === 0;
    const tickRed = isRpm && val >= 6.8;
    const outR = r - r * 0.085;
    const inR = r - r * (isMajor ? 0.175 : 0.13);

    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * outR, cy + Math.sin(a) * outR);
    ctx.lineTo(cx + Math.cos(a) * inR, cy + Math.sin(a) * inR);
    ctx.strokeStyle = tickRed ? '#ef4444' : isMajor ? '#f8fafc' : 'rgba(148,163,184,0.46)';
    ctx.lineWidth = isMajor ? Math.max(2, r * 0.013) : Math.max(1, r * 0.0065);
    ctx.stroke();

    // Show full numerals in classic mode; fade smoothly to clean minimalist marks when shrunk!
    const showNum = isMajor && (isRpm || i % 8 === 0 || morph < 0.65);
    if (showNum) {
      const labelAlpha = !isRpm && i % 8 !== 0 ? Math.max(0, 1 - morph * 1.8) : 1;
      if (labelAlpha > 0.04) {
        ctx.save();
        ctx.globalAlpha = labelAlpha;
        ctx.fillStyle = tickRed ? '#f87171' : '#f1f5f9';
        const fSize = Math.max(11, Math.round(r * (isRpm ? 0.1 : 0.086)));
        ctx.font = `600 ${fSize}px Inter, -apple-system, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const lr = r - r * 0.265;
        ctx.fillText(String(Math.round(val)), cx + Math.cos(a) * lr, cy + Math.sin(a) * lr);
        ctx.restore();
      }
    }
  }

  // Center digital readout inside each virtual ring
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const bigSize = Math.max(32, Math.round(r * 0.3));
  ctx.fillStyle = isRpm ? (isRed ? '#ff2442' : '#ef4444') : '#ffffff';
  ctx.font = `700 ${bigSize}px "JetBrains Mono", monospace`;
  ctx.fillText(
    isRpm ? (state.gear === 'P' ? 'P' : `S${state.gear}`) : String(Math.round(state.speedKmh)),
    cx,
    cy + r * 0.06
  );

  ctx.fillStyle = '#94a3b8';
  ctx.font = `600 ${Math.max(10, Math.round(r * 0.072))}px "JetBrains Mono", monospace`;
  ctx.fillText(isRpm ? 'RS DYNAMIC' : 'KM / H', cx, cy + r * 0.26);

  if (r > 195) {
    ctx.fillStyle = 'rgba(148,163,184,0.68)';
    ctx.font = `500 ${Math.round(r * 0.052)}px "JetBrains Mono", monospace`;
    ctx.fillText(isRpm ? `${Math.round(state.rpm)} RPM` : `FUEL ${Math.round(state.fuelPct * 100)}%`, cx, cy - r * 0.28);
  }
  ctx.restore();

  // Sharp glowing crimson virtual needle
  drawNeedle(ctx, cx, cy, r - r * 0.09, Math.round(r * 0.12), curAngle, {
    colorTop: '#ff3b30',
    colorBottom: '#991b1b',
    tipColor: '#ffffff',
    glowColor: night ? 'rgba(239,68,68,0.65)' : 'rgba(239,68,68,0.35)',
    glowBlur: 12,
    hubRadius: Math.max(9, Math.round(r * 0.065)),
    hubColorLight: '#475569',
    hubColorDark: '#05070c',
    halfWidth: Math.max(3.2, r * 0.022),
  });
}

export const renderer: GaugeRenderer = {
  renderStatic(ctx: CanvasRenderingContext2D, vp: RenderViewport, state: TelemetryState): void {
    const { width: W, height: H } = vp;
    const night = state.nightMode;

    // OLED obsidian night vs crisp architectural silver-slate daylight cockpit
    if (night) {
      const bg = ctx.createRadialGradient(W * 0.5, H * 0.45, 60, W * 0.5, H * 0.5, W * 0.65);
      bg.addColorStop(0, '#0f131d');
      bg.addColorStop(1, '#05070b');
      ctx.fillStyle = bg;
    } else {
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#dce2ea');
      bg.addColorStop(1, '#c5cdd8');
      ctx.fillStyle = bg;
    }
    ctx.fillRect(0, 0, W, H);

    // Subtle German architectural micro-grid lines
    ctx.save();
    ctx.strokeStyle = night ? 'rgba(255,255,255,0.03)' : 'rgba(15,23,42,0.055)';
    ctx.lineWidth = 1;
    const step = 48;
    for (let x = 0; x <= W; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }
    for (let y = 0; y <= H; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }

    // Crisp top crimson architectural accent line
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(W * 0.36, 18);
    ctx.lineTo(W * 0.64, 18);
    ctx.stroke();
    ctx.restore();
  },

  renderDynamic(ctx: CanvasRenderingContext2D, vp: RenderViewport, state: TelemetryState): void {
    const { width: W, height: H, aspectMode } = vp;
    const night = state.nightMode;
    // Smooth eased morph between 0 (Classic Twin-Dial) and 1 (Panoramic Wide Map Stage)
    const p = easeInOutCubic(state.specialProgress);

    if (aspectMode === 'gallery') {
      const cy = 418;
      // Classic (p=0): large dials r=266, lCx=380, rCx=1060; compact central strip w=196, h=420
      // Panoramic (p=1): shrunk dials r=164, lCx=214, rCx=1226; expansive cinema stage w=620, h=546
      const r = lerp(266, 164, p);
      const lCx = lerp(380, 214, p);
      const rCx = lerp(1060, 1226, p);

      const stageW = lerp(196, 624, p);
      const stageH = lerp(420, 548, p);
      const stageX = W * 0.5 - stageW * 0.5;
      const stageY = cy - stageH * 0.5;

      // Expanding panoramic center stage (live vector map / audio / clean telemetry)
      ctx.save();
      drawCenterStage(ctx, stageX, stageY, stageW, stageH, state, '#ef4444', {
        styleVariant: 'digital',
        feather: p < 0.25,
        featherBg: night ? 'rgba(7,9,14,0.95)' : 'rgba(205,213,224,0.94)',
        borderRadius: 16,
      });

      // Crisp digital bezel frame around center stage
      ctx.strokeStyle = night
        ? `rgba(239,68,68,${0.25 + p * 0.45})`
        : `rgba(220,38,38,${0.32 + p * 0.45})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(stageX, stageY, stageW, stageH, 16);
      ctx.stroke();
      ctx.restore();

      // Morphing twin virtual dials on top of edges
      drawVirtualDial(ctx, lCx, cy, r, false, state, p, night);
      drawVirtualDial(ctx, rCx, cy, r, true, state, p, night);

      // Top VIEW mode pill badge
      ctx.save();
      const pillW = 280;
      const pillH = 34;
      const px = W * 0.5 - pillW / 2;
      const py = 52;
      ctx.fillStyle = night ? 'rgba(13,17,26,0.9)' : 'rgba(255,255,255,0.88)';
      ctx.beginPath();
      ctx.roundRect(px, py, pillW, pillH, 8);
      ctx.fill();
      ctx.strokeStyle = p > 0.5 ? '#ef4444' : night ? 'rgba(255,255,255,0.14)' : 'rgba(15,23,42,0.16)';
      ctx.lineWidth = 1.3;
      ctx.stroke();

      drawPerfAccentSlash(ctx, px + 14, py + 10, 14, 14);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = night ? '#f8fafc' : '#0f172a';
      ctx.font = '600 12px "JetBrains Mono", monospace';
      ctx.fillText(
        p > 0.5 ? 'VIEW · PANORAMIC MAP STAGE' : 'VIEW · CLASSIC PERFORMANCE',
        W * 0.5 + 10,
        py + pillH / 2
      );

      // Bottom subtle status line
      ctx.fillStyle = night ? 'rgba(148,163,184,0.68)' : 'rgba(51,65,85,0.78)';
      ctx.font = '500 12px "JetBrains Mono", monospace';
      ctx.fillText(
        `VIRTUAL COCKPIT  ·  FUEL ${Math.round(state.fuelPct * 100)}%  ·  ${Math.round(state.coolantTempC)}°C  ·  GEAR ${state.gear}`,
        W * 0.5,
        H - 42
      );
      ctx.restore();
    } else {
      // 1920x720 Cockpit-Wide: Dramatic panoramic expansion!
      const cy = 368;
      // Classic (p=0): r=248, lCx=356, rCx=1564, center stage 620x496
      // Panoramic (p=1): r=164, lCx=210, rCx=1710, center stage 1104x562!
      const r = lerp(248, 164, p);
      const lCx = lerp(356, 210, p);
      const rCx = lerp(1564, 1710, p);

      const stageW = lerp(620, 1104, p);
      const stageH = lerp(496, 562, p);
      const stageX = W * 0.5 - stageW * 0.5;
      const stageY = cy - stageH * 0.5;

      drawCenterStage(ctx, stageX, stageY, stageW, stageH, state, '#ef4444', {
        styleVariant: 'digital',
        feather: true,
        featherBg: night ? 'rgba(7,9,14,0.95)' : 'rgba(205,213,224,0.94)',
        borderRadius: 18,
      });

      ctx.save();
      ctx.strokeStyle = `rgba(239,68,68,${0.28 + p * 0.42})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(stageX, stageY, stageW, stageH, 18);
      ctx.stroke();
      ctx.restore();

      drawVirtualDial(ctx, lCx, cy, r, false, state, p, night);
      drawVirtualDial(ctx, rCx, cy, r, true, state, p, night);

      drawMuseumChromeBar(ctx, vp, state, {
        accentColor: '#ef4444',
        title:
          p > 0.5
            ? 'AUDI RS VIRTUAL COCKPIT · PANORAMIC WIDE VIEW'
            : 'AUDI RS VIRTUAL COCKPIT · CLASSIC PERFORMANCE',
        nightMode: night,
      });
    }
  },
};
