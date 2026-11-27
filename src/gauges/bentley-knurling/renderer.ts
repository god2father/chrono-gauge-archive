import {
  METAL_LIGHT,
  METAL_NICKEL,
  drawDialTicks,
  drawGuilloche,
  drawKnurledBezel,
  drawNeedle,
  drawSapphireGlassReflection,
  drawSubDial,
  drawSunburst,
} from '../../engine/canvasPrimitives';
import { drawCenterStage, drawMuseumChromeBar } from '../../engine/centerStage';
import type { GaugeRenderer, RenderViewport, TelemetryState } from '../types';

const DEG = Math.PI / 180;
const START_ANGLE = 135 * DEG;
const END_ANGLE = 405 * DEG;

function drawBentleyDialStatic(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  isRpm: boolean,
  night: boolean
): void {
  drawKnurledBezel(ctx, cx, cy, r, Math.round(r * 0.075), night ? METAL_LIGHT : METAL_NICKEL, 120);

  const faceInner = night ? '#1b352b' : '#254a3c';
  const faceOuter = night ? '#06100c' : '#0e221b';
  drawSunburst(ctx, cx, cy, r, faceInner, faceOuter, 'rgba(255,255,255,0.045)', 72);

  // Authentic horological guilloché wave pattern
  drawGuilloche(ctx, cx, cy, r * 0.78, {
    strokeColor: night ? 'rgba(167,243,208,0.065)' : 'rgba(255,255,255,0.095)',
    rings: 18,
    amplitude: 2.2,
    waves: 42,
    innerRadiusRatio: 0.18,
  });

  // Inner polished metallic chapter ring
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.67, 0, Math.PI * 2);
  ctx.strokeStyle = night ? 'rgba(229,231,235,0.28)' : 'rgba(241,245,249,0.42)';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  if (isRpm) {
    // Crimson redline band from 6.2 to 7.0 x1000 RPM
    const redStart = START_ANGLE + (6.2 / 7) * (END_ANGLE - START_ANGLE);
    ctx.beginPath();
    ctx.arc(cx, cy, r - 18, redStart, END_ANGLE);
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = Math.round(r * 0.052);
    ctx.stroke();
  }
  ctx.restore();

  const fontSize = Math.round(r * 0.094);
  if (!isRpm) {
    drawDialTicks(ctx, cx, cy, r, {
      min: 0,
      max: 330,
      startAngle: START_ANGLE,
      endAngle: END_ANGLE,
      majorStep: 30,
      midStep: 15,
      minorStep: 5,
      labelStep: 30,
      tickOuterOffset: 11,
      majorLength: Math.round(r * 0.125),
      midLength: Math.round(r * 0.082),
      minorLength: Math.round(r * 0.05),
      labelRadiusOffset: Math.round(r * 0.235),
      majorWidth: 3.1,
      midWidth: 1.9,
      minorWidth: 1.2,
      majorColor: '#f3f4f6',
      minorColor: 'rgba(209,213,219,0.45)',
      labelColor: '#f9fafb',
      labelFont: `600 ${fontSize}px Inter, -apple-system, sans-serif`,
      glowColor: night ? 'rgba(243,244,246,0.32)' : null,
      glowBlur: 7,
    });
  } else {
    drawDialTicks(ctx, cx, cy, r, {
      min: 0,
      max: 7,
      startAngle: START_ANGLE,
      endAngle: END_ANGLE,
      majorStep: 1,
      midStep: 0.5,
      minorStep: 0.2,
      labelStep: 1,
      redlineStart: 6.2,
      tickOuterOffset: 11,
      majorLength: Math.round(r * 0.125),
      midLength: Math.round(r * 0.082),
      minorLength: Math.round(r * 0.05),
      labelRadiusOffset: Math.round(r * 0.235),
      majorWidth: 3.2,
      midWidth: 2.0,
      minorWidth: 1.3,
      majorColor: '#f3f4f6',
      minorColor: 'rgba(209,213,219,0.45)',
      redlineColor: '#ef4444',
      labelColor: '#f9fafb',
      labelFont: `600 ${Math.round(r * 0.105)}px Inter, -apple-system, sans-serif`,
      glowColor: night ? 'rgba(243,244,246,0.32)' : null,
      glowBlur: 7,
    });
  }

  // Chronometer inscriptions
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(209,213,219,0.84)';
  ctx.font = `600 ${Math.round(r * 0.052)}px "JetBrains Mono", monospace`;
  ctx.fillText(isRpm ? 'RPM × 1000' : 'KM / H', cx, cy - r * 0.34);

  ctx.fillStyle = '#34d399';
  ctx.font = `500 ${Math.round(r * 0.04)}px "JetBrains Mono", monospace`;
  ctx.fillText('CREWE · CHRONOMETRE', cx, cy - r * 0.24);
  ctx.restore();
}

export const renderer: GaugeRenderer = {
  renderStatic(ctx: CanvasRenderingContext2D, vp: RenderViewport, state: TelemetryState): void {
    const { width: W, height: H, aspectMode } = vp;
    const night = state.nightMode;

    const bg = ctx.createRadialGradient(W * 0.5, H * 0.45, 80, W * 0.5, H * 0.5, W * 0.65);
    bg.addColorStop(0, night ? '#0f241d' : '#1b352c');
    bg.addColorStop(1, night ? '#040807' : '#091410');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Subtle dark walnut/metallic stitched dashboard border line
    ctx.save();
    ctx.strokeStyle = 'rgba(52,211,153,0.14)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(28, 28, W - 56, H - 56, 26);
    ctx.stroke();
    ctx.restore();

    if (aspectMode === 'gallery') {
      const r = 238;
      const lCx = 366;
      const rCx = 1074;
      const cy = 412;

      // Central metallic bridge connecting the twin knurled pods (clean clearance from both bezels)
      ctx.save();
      const brG = ctx.createLinearGradient(644, 276, 796, 548);
      brG.addColorStop(0, 'rgba(17,36,29,0.92)');
      brG.addColorStop(0.5, 'rgba(10,22,18,0.96)');
      brG.addColorStop(1, 'rgba(17,36,29,0.92)');
      ctx.fillStyle = brG;
      ctx.beginPath();
      ctx.roundRect(644, 276, 152, 272, 16);
      ctx.fill();
      ctx.strokeStyle = 'rgba(229,231,235,0.24)';
      ctx.lineWidth = 1.4;
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#34d399';
      ctx.font = '600 10.5px "JetBrains Mono", monospace';
      ctx.fillText('GRAND TOURER', 720, 304);
      ctx.fillStyle = 'rgba(229,231,235,0.52)';
      ctx.font = '500 10px "JetBrains Mono", monospace';
      ctx.fillText('KNURLED EDITION', 720, 524);
      ctx.restore();

      drawBentleyDialStatic(ctx, lCx, cy, r, false, night);
      drawBentleyDialStatic(ctx, rCx, cy, r, true, night);
    } else {
      const r = 242;
      const lCx = 360;
      const rCx = 1560;
      const cy = 366;

      drawBentleyDialStatic(ctx, lCx, cy, r, false, night);
      drawBentleyDialStatic(ctx, rCx, cy, r, true, night);

      ctx.save();
      ctx.strokeStyle = 'rgba(52,211,153,0.24)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(656, 102, 608, 512, 20);
      ctx.stroke();
      ctx.restore();
    }
  },

  renderDynamic(ctx: CanvasRenderingContext2D, vp: RenderViewport, state: TelemetryState): void {
    const { aspectMode } = vp;
    const night = state.nightMode;
    const igAlpha = 0.35 + 0.65 * state.ignition;

    const spdAngle = START_ANGLE + (Math.min(330, state.speedKmh) / 330) * (END_ANGLE - START_ANGLE);
    const rpmAngle = START_ANGLE + (Math.min(7000, state.rpm) / 7000) * (END_ANGLE - START_ANGLE);
    const tempNorm = Math.max(0, Math.min(1, (state.coolantTempC - 60) / 60));

    const drawDialDynamic = (cx: number, cy: number, r: number, isRpm: boolean) => {
      // Nested classical horology sub-dial in lower hemisphere
      const subR = Math.round(r * 0.21);
      const subY = cy + r * 0.48;
      if (!isRpm) {
        drawSubDial(ctx, cx, subY, subR, state.fuelPct, {
          label: 'FUEL',
          minLabel: 'E',
          maxLabel: 'F',
          bezelStops: METAL_LIGHT,
          faceColorInner: '#132720',
          faceColorOuter: '#060e0b',
          tickColor: 'rgba(229,231,235,0.78)',
          needleColor: '#dc2626',
          labelColor: '#a7f3d0',
          tickCount: 8,
        });
      } else {
        drawSubDial(ctx, cx, subY, subR, tempNorm, {
          label: 'TEMP',
          minLabel: 'C',
          maxLabel: 'H',
          bezelStops: METAL_LIGHT,
          faceColorInner: '#132720',
          faceColorOuter: '#060e0b',
          tickColor: 'rgba(229,231,235,0.78)',
          needleColor: '#dc2626',
          labelColor: '#a7f3d0',
          tickCount: 8,
        });
      }

      // Main silver-chrome crimson-tipped faceted needle
      drawNeedle(ctx, cx, cy, r - 20, 44, isRpm ? rpmAngle : spdAngle, {
        colorTop: '#ffffff',
        colorBottom: '#9ca3af',
        tipColor: '#dc2626',
        glowColor: night ? 'rgba(255,255,255,0.22)' : null,
        glowBlur: 10,
        hubRadius: Math.round(r * 0.084),
        hubColorLight: '#f8fafc',
        hubColorDark: '#0b1511',
        halfWidth: 5.4,
      });

      drawSapphireGlassReflection(ctx, cx, cy, r, night ? 0.13 : 0.18);
    };

    if (aspectMode === 'gallery') {
      const r = 238;
      const lCx = 366;
      const rCx = 1074;
      const cy = 412;

      // Central bridge telemetry readout
      ctx.save();
      ctx.globalAlpha = igAlpha;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#f9fafb';
      ctx.font = '600 44px "JetBrains Mono", monospace';
      ctx.fillText(String(Math.round(state.speedKmh)), 720, 366);
      ctx.fillStyle = '#9ca3af';
      ctx.font = '500 11px "JetBrains Mono", monospace';
      ctx.fillText('KM/H', 720, 400);

      ctx.strokeStyle = 'rgba(255,255,255,0.12)';
      ctx.beginPath();
      ctx.moveTo(672, 420);
      ctx.lineTo(768, 420);
      ctx.stroke();

      ctx.fillStyle = '#34d399';
      ctx.font = '700 34px "JetBrains Mono", monospace';
      ctx.fillText(state.gear === 'P' ? 'P' : `D${state.gear}`, 720, 460);
      ctx.fillStyle = 'rgba(167,243,208,0.72)';
      ctx.font = '500 10.5px "JetBrains Mono", monospace';
      ctx.fillText('BENTLEY MODE', 720, 492);
      ctx.restore();

      drawDialDynamic(lCx, cy, r, false);
      drawDialDynamic(rCx, cy, r, true);
    } else {
      const r = 242;
      const lCx = 360;
      const rCx = 1560;
      const cy = 366;

      drawCenterStage(ctx, 658, 104, 604, 508, state, '#10b981', {
        styleVariant: 'luxury',
        featherBg: 'rgba(6,16,13,0.95)',
      });

      drawDialDynamic(lCx, cy, r, false);
      drawDialDynamic(rCx, cy, r, true);

      drawMuseumChromeBar(ctx, vp, state, {
        accentColor: '#34d399',
        title: 'BENTLEY · DIAMOND KNURLED CHRONO',
        nightMode: true,
      });
    }
  },
};
