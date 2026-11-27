import {
  METAL_LIGHT,
  METAL_TITANIUM,
  drawBezel,
  drawDialTicks,
  drawNeedle,
  drawSapphireGlassReflection,
  drawSunburst,
  getBrushedMetalPattern,
} from '../../engine/canvasPrimitives';
import { drawCenterStage, drawMuseumChromeBar } from '../../engine/centerStage';
import type { GaugeRenderer, RenderViewport, TelemetryState } from '../types';

const DEG = Math.PI / 180;
// Left Speedometer: Clockwise 135° -> 405°
const L_START = 135 * DEG;
const L_END = 405 * DEG;
// Right Tachometer: Counter-Clockwise 45° -> -225° (exact horizontal mirror!)
const R_START = 45 * DEG;
const R_END = -225 * DEG;

function drawAstonDialStatic(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  isRpm: boolean,
  night: boolean
): void {
  drawBezel(ctx, cx, cy, r, Math.round(r * 0.056), night ? METAL_TITANIUM : METAL_LIGHT, {
    shadowAlpha: 0.8,
    innerRimColor: night ? '#05080a' : '#2c333c',
  });

  // Anodized brushed aluminum / ice-graphite face
  if (night) {
    drawSunburst(ctx, cx, cy, r, '#1a262c', '#070b0e', 'rgba(190,225,240,0.042)', 84);
  } else {
    drawSunburst(ctx, cx, cy, r, '#d5dce3', '#8f9aa6', 'rgba(255,255,255,0.12)', 84);
    // Overlay subtle horizontal brushed-metal micro-grain in daylight
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.clip();
    const brushed = getBrushedMetalPattern(ctx);
    if (brushed) {
      ctx.globalAlpha = 0.14;
      ctx.fillStyle = brushed;
      ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
    }
    ctx.restore();
  }

  // Machined concentric chamfer rings
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r - 10, 0, Math.PI * 2);
  ctx.strokeStyle = night ? 'rgba(186,230,253,0.18)' : 'rgba(15,23,42,0.22)';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.62, 0, Math.PI * 2);
  ctx.strokeStyle = night ? 'rgba(148,210,189,0.2)' : 'rgba(15,23,42,0.18)';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  if (isRpm) {
    // Redline arc along the upper-left end of the CCW sweep (7.0 -> 8.0 x1000)
    const redStart = R_START + (7.0 / 8.0) * (R_END - R_START);
    ctx.beginPath();
    ctx.arc(cx, cy, r - 20, redStart, R_END, true);
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 9;
    ctx.stroke();
  }
  ctx.restore();

  const majorCol = night ? '#f1f5f9' : '#0f172a';
  const minorCol = night ? 'rgba(148,163,184,0.48)' : 'rgba(30,41,59,0.46)';
  const labelCol = night ? '#f8fafc' : '#0f172a';
  const glow = night ? 'rgba(186,230,253,0.34)' : null;

  if (!isRpm) {
    drawDialTicks(ctx, cx, cy, r, {
      min: 0,
      max: 320,
      startAngle: L_START,
      endAngle: L_END,
      majorStep: 20,
      midStep: 10,
      minorStep: 10,
      labelStep: 40,
      tickOuterOffset: 14,
      majorLength: Math.round(r * 0.115),
      midLength: Math.round(r * 0.068),
      minorLength: Math.round(r * 0.068),
      labelRadiusOffset: Math.round(r * 0.235),
      majorWidth: 2.8,
      midWidth: 1.5,
      minorWidth: 1.5,
      majorColor: majorCol,
      minorColor: minorCol,
      labelColor: labelCol,
      labelFont: `600 ${Math.round(r * 0.088)}px Inter, -apple-system, sans-serif`,
      glowColor: glow,
      glowBlur: 7,
    });
  } else {
    drawDialTicks(ctx, cx, cy, r, {
      min: 0,
      max: 8,
      startAngle: R_START,
      endAngle: R_END,
      majorStep: 1,
      midStep: 0.5,
      minorStep: 0.2,
      labelStep: 1,
      redlineStart: 7.0,
      tickOuterOffset: 14,
      majorLength: Math.round(r * 0.115),
      midLength: Math.round(r * 0.08),
      minorLength: Math.round(r * 0.05),
      labelRadiusOffset: Math.round(r * 0.235),
      majorWidth: 3.0,
      midWidth: 1.8,
      minorWidth: 1.2,
      majorColor: majorCol,
      minorColor: minorCol,
      redlineColor: '#ef4444',
      labelColor: labelCol,
      labelFont: `600 ${Math.round(r * 0.102)}px Inter, -apple-system, sans-serif`,
      glowColor: glow,
      glowBlur: 7,
    });
  }

  // Clean Gaydon engineering inscriptions (no trademark wings)
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = night ? '#94d2bd' : '#1e3a34';
  ctx.font = `600 ${Math.round(r * 0.052)}px "JetBrains Mono", monospace`;
  ctx.fillText(isRpm ? 'RPM × 1000 · CCW ↺' : 'KM / H · CW ↻', cx, cy - r * 0.28);

  ctx.fillStyle = night ? 'rgba(203,213,225,0.52)' : 'rgba(15,23,42,0.52)';
  ctx.font = `500 ${Math.round(r * 0.038)}px "JetBrains Mono", monospace`;
  ctx.fillText('GAYDON · HAND BUILT', cx, cy - r * 0.18);
  ctx.restore();
}

export const renderer: GaugeRenderer = {
  renderStatic(ctx: CanvasRenderingContext2D, vp: RenderViewport, state: TelemetryState): void {
    const { width: W, height: H, aspectMode } = vp;
    const night = state.nightMode;

    const bg = ctx.createRadialGradient(W * 0.5, H * 0.38, 90, W * 0.5, H * 0.5, W * 0.68);
    if (night) {
      bg.addColorStop(0, '#0f2022');
      bg.addColorStop(0.55, '#070d10');
      bg.addColorStop(1, '#030507');
    } else {
      bg.addColorStop(0, '#2a3338');
      bg.addColorStop(0.6, '#151b1f');
      bg.addColorStop(1, '#0b0e11');
    }
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Subtle geometric wing-line architectural horizon
    ctx.save();
    ctx.strokeStyle = night ? 'rgba(148,210,189,0.16)' : 'rgba(226,232,240,0.22)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(80, H * 0.16);
    ctx.lineTo(W * 0.42, H * 0.16);
    ctx.lineTo(W * 0.5, H * 0.19);
    ctx.lineTo(W * 0.58, H * 0.16);
    ctx.lineTo(W - 80, H * 0.16);
    ctx.stroke();
    ctx.restore();

    if (aspectMode === 'gallery') {
      const r = 238;
      const lCx = 364;
      const rCx = 1076;
      const cy = 416;

      // Central jewel telemetry LCD housing between mirrored pods (clean clearance from both bezels)
      ctx.save();
      ctx.fillStyle = night ? 'rgba(9,16,20,0.92)' : 'rgba(20,27,32,0.92)';
      ctx.beginPath();
      ctx.roundRect(640, 286, 160, 260, 16);
      ctx.fill();
      ctx.strokeStyle = night ? 'rgba(148,210,189,0.34)' : 'rgba(226,232,240,0.35)';
      ctx.lineWidth = 1.4;
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#94d2bd';
      ctx.font = '600 10.5px "JetBrains Mono", monospace';
      ctx.fillText('MIRRORED SWEEP', 720, 314);
      ctx.fillStyle = 'rgba(203,213,225,0.55)';
      ctx.fillText('V12 GRAND TOURER', 720, 520);
      ctx.restore();

      drawAstonDialStatic(ctx, lCx, cy, r, false, night);
      drawAstonDialStatic(ctx, rCx, cy, r, true, night);
    } else {
      const r = 246;
      const lCx = 356;
      const rCx = 1564;
      const cy = 364;

      drawAstonDialStatic(ctx, lCx, cy, r, false, night);
      drawAstonDialStatic(ctx, rCx, cy, r, true, night);

      // Center bezel frame
      ctx.save();
      ctx.strokeStyle = night ? 'rgba(148,210,189,0.28)' : 'rgba(203,213,225,0.34)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(654, 106, 612, 508, 20);
      ctx.stroke();
      ctx.restore();
    }
  },

  renderDynamic(ctx: CanvasRenderingContext2D, vp: RenderViewport, state: TelemetryState): void {
    const { aspectMode } = vp;
    const night = state.nightMode;
    const igAlpha = 0.35 + 0.65 * state.ignition;

    const spdRatio = Math.min(1, state.speedKmh / 320);
    const rpmRatio = Math.min(1, state.rpm / 8000);
    const lCur = L_START + spdRatio * (L_END - L_START);
    const rCur = R_START + rpmRatio * (R_END - R_START);
    const isRed = state.rpm >= 7000;

    const drawLeftDynamic = (cx: number, cy: number, r: number) => {
      // CW luminous active trace
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r - 11, L_START, lCur, false);
      ctx.strokeStyle = night ? '#94d2bd' : '#0f766e';
      ctx.lineWidth = 5.5;
      if (night) {
        ctx.shadowColor = 'rgba(148,210,189,0.65)';
        ctx.shadowBlur = 12;
      }
      ctx.stroke();
      ctx.restore();

      // Digital readout
      ctx.save();
      ctx.globalAlpha = igAlpha;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = night ? '#f8fafc' : '#0f172a';
      ctx.font = `600 ${Math.round(r * 0.19)}px "JetBrains Mono", monospace`;
      ctx.fillText(String(Math.round(state.speedKmh)), cx, cy + r * 0.46);
      ctx.fillStyle = night ? '#94d2bd' : '#0f766e';
      ctx.font = `600 ${Math.round(r * 0.052)}px "JetBrains Mono", monospace`;
      ctx.fillText('KM / H', cx, cy + r * 0.62);
      ctx.restore();

      // Ice-silver / micro-blue luminous needle
      drawNeedle(ctx, cx, cy, r - 22, 42, lCur, {
        colorTop: night ? '#e0f2fe' : '#f8fafc',
        colorBottom: night ? '#64748b' : '#334155',
        tipColor: night ? '#94d2bd' : '#0f766e',
        glowColor: night ? 'rgba(186,230,253,0.48)' : null,
        glowBlur: 13,
        hubRadius: Math.round(r * 0.08),
        hubColorLight: '#e2e8f0',
        hubColorDark: '#0f172a',
        halfWidth: 4.8,
      });

      drawSapphireGlassReflection(ctx, cx, cy, r, night ? 0.15 : 0.22);
    };

    const drawRightDynamic = (cx: number, cy: number, r: number) => {
      // CCW luminous active trace!
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r - 11, R_START, rCur, true);
      ctx.strokeStyle = isRed ? '#ef4444' : night ? '#94d2bd' : '#0f766e';
      ctx.lineWidth = 5.5;
      if (night) {
        ctx.shadowColor = isRed ? 'rgba(239,68,68,0.75)' : 'rgba(148,210,189,0.65)';
        ctx.shadowBlur = 12;
      }
      ctx.stroke();
      ctx.restore();

      // Digital gear readout
      ctx.save();
      ctx.globalAlpha = igAlpha;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = isRed ? '#f87171' : night ? '#f8fafc' : '#0f172a';
      ctx.font = `600 ${Math.round(r * 0.2)}px "JetBrains Mono", monospace`;
      ctx.fillText(state.gear, cx, cy + r * 0.46);
      ctx.fillStyle = night ? '#94d2bd' : '#0f766e';
      ctx.font = `600 ${Math.round(r * 0.052)}px "JetBrains Mono", monospace`;
      ctx.fillText('GEAR · CCW', cx, cy + r * 0.62);
      ctx.restore();

      // Mirrored ice-silver needle sweeping CCW
      drawNeedle(ctx, cx, cy, r - 22, 42, rCur, {
        colorTop: isRed ? '#fecaca' : night ? '#e0f2fe' : '#f8fafc',
        colorBottom: isRed ? '#b91c1c' : night ? '#64748b' : '#334155',
        tipColor: isRed ? '#ef4444' : night ? '#94d2bd' : '#0f766e',
        glowColor: isRed
          ? 'rgba(239,68,68,0.6)'
          : night
            ? 'rgba(186,230,253,0.48)'
            : null,
        glowBlur: 13,
        hubRadius: Math.round(r * 0.08),
        hubColorLight: '#e2e8f0',
        hubColorDark: '#0f172a',
        halfWidth: 4.8,
      });

      drawSapphireGlassReflection(ctx, cx, cy, r, night ? 0.15 : 0.22);
    };

    if (aspectMode === 'gallery') {
      const r = 238;
      const lCx = 364;
      const rCx = 1076;
      const cy = 416;

      // Central jewel telemetry LCD content
      ctx.save();
      ctx.globalAlpha = igAlpha;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      // Symmetry wing indicator chevrons rising with throttle
      const lift = Math.round(state.throttle * 12);
      ctx.strokeStyle = '#94d2bd';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(682, 360 - lift * 0.4);
      ctx.lineTo(720, 344 - lift);
      ctx.lineTo(758, 360 - lift * 0.4);
      ctx.stroke();

      ctx.fillStyle = '#f8fafc';
      ctx.font = '600 38px "JetBrains Mono", monospace';
      ctx.fillText(String(Math.round(state.rpm)), 720, 408);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '500 10.5px "JetBrains Mono", monospace';
      ctx.fillText('ENGINE RPM', 720, 440);

      ctx.fillStyle = 'rgba(148,210,189,0.85)';
      ctx.font = '500 11px "JetBrains Mono", monospace';
      ctx.fillText(
        `FUEL ${Math.round(state.fuelPct * 100)}% · ${Math.round(state.coolantTempC)}°C`,
        720,
        482
      );
      ctx.restore();

      drawLeftDynamic(lCx, cy, r);
      drawRightDynamic(rCx, cy, r);
    } else {
      const r = 246;
      const lCx = 356;
      const rCx = 1564;
      const cy = 364;

      drawCenterStage(ctx, 656, 108, 608, 504, state, '#94d2bd', {
        styleVariant: 'luxury',
        featherBg: night ? 'rgba(7,13,16,0.95)' : 'rgba(18,24,28,0.94)',
      });

      drawLeftDynamic(lCx, cy, r);
      drawRightDynamic(rCx, cy, r);

      drawMuseumChromeBar(ctx, vp, state, {
        accentColor: '#94d2bd',
        title: 'ASTON MARTIN · COUNTER-ROTATING SYMMETRY',
        nightMode: true,
      });
    }
  },
};
