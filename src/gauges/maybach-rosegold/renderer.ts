import {
  METAL_ROSE,
  drawBezel,
  drawDialTicks,
  drawGuilloche,
  drawNeedle,
  drawSapphireGlassReflection,
  drawSunburst,
} from '../../engine/canvasPrimitives';
import { drawCenterStage, drawMuseumChromeBar } from '../../engine/centerStage';
import type { GaugeRenderer, RenderViewport, TelemetryState } from '../types';

const DEG = Math.PI / 180;
const START_ANGLE = 135 * DEG;
const END_ANGLE = 405 * DEG;

function drawMaybachDialStatic(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  isRpm: boolean,
  night: boolean
): void {
  // Subtle warm rose-gold outer ambient halo
  ctx.save();
  const halo = ctx.createRadialGradient(cx, cy, r * 0.9, cx, cy, r + 34);
  halo.addColorStop(0, night ? 'rgba(229,184,149,0.22)' : 'rgba(184,125,91,0.16)');
  halo.addColorStop(1, 'rgba(229,184,149,0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(cx, cy, r + 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  drawBezel(ctx, cx, cy, r, Math.round(r * 0.056), METAL_ROSE, {
    shadowAlpha: night ? 0.8 : 0.55,
    innerRimColor: night ? '#0a080d' : '#3a2b23',
  });

  if (night) {
    drawSunburst(ctx, cx, cy, r, '#211b28', '#08070c', 'rgba(229,184,149,0.042)', 90);
    drawGuilloche(ctx, cx, cy, r * 0.58, {
      strokeColor: 'rgba(229,184,149,0.045)',
      rings: 10,
      amplitude: 1.8,
      waves: 32,
      innerRadiusRatio: 0.22,
    });
  } else {
    drawSunburst(ctx, cx, cy, r, '#f5ede4', '#d8c7b6', 'rgba(138,94,68,0.055)', 90);
    drawGuilloche(ctx, cx, cy, r * 0.58, {
      strokeColor: 'rgba(122,82,58,0.065)',
      rings: 10,
      amplitude: 1.8,
      waves: 32,
      innerRadiusRatio: 0.22,
    });
  }

  // Swiss railway double-track (Chemin de Fer) chapter rings
  ctx.save();
  const trackColor = night ? 'rgba(229,184,149,0.48)' : 'rgba(128,82,58,0.46)';
  ctx.strokeStyle = trackColor;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(cx, cy, r - 12, START_ANGLE, END_ANGLE);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, r - 28, START_ANGLE, END_ANGLE);
  ctx.stroke();

  // Inner rose-gold silk hairline ring
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.58, 0, Math.PI * 2);
  ctx.strokeStyle = night ? 'rgba(229,184,149,0.22)' : 'rgba(128,82,58,0.22)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();

  const fontSize = Math.round(r * 0.096);
  if (!isRpm) {
    drawDialTicks(ctx, cx, cy, r, {
      min: 0,
      max: 260,
      startAngle: START_ANGLE,
      endAngle: END_ANGLE,
      majorStep: 20,
      midStep: 10,
      minorStep: 5,
      labelStep: 40,
      tickOuterOffset: 12,
      majorLength: 18,
      midLength: 14,
      minorLength: 10,
      labelRadiusOffset: Math.round(r * 0.225),
      majorWidth: 2.6,
      midWidth: 1.6,
      minorWidth: 1.0,
      majorColor: night ? '#f7dcc4' : '#4a2e1e',
      minorColor: night ? 'rgba(229,184,149,0.44)' : 'rgba(110,72,50,0.42)',
      labelColor: night ? '#fdf2e9' : '#2a1d15',
      labelFont: `500 ${fontSize}px "Cormorant Garamond", Georgia, serif`,
      glowColor: night ? 'rgba(229,184,149,0.34)' : null,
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
      redlineStart: 6.0,
      tickOuterOffset: 12,
      majorLength: 18,
      midLength: 14,
      minorLength: 10,
      labelRadiusOffset: Math.round(r * 0.225),
      majorWidth: 2.7,
      midWidth: 1.6,
      minorWidth: 1.0,
      majorColor: night ? '#f7dcc4' : '#4a2e1e',
      minorColor: night ? 'rgba(229,184,149,0.44)' : 'rgba(110,72,50,0.42)',
      redlineColor: '#d9534f',
      labelColor: night ? '#fdf2e9' : '#2a1d15',
      labelFont: `500 ${Math.round(r * 0.106)}px "Cormorant Garamond", Georgia, serif`,
      glowColor: night ? 'rgba(229,184,149,0.34)' : null,
      glowBlur: 7,
    });
  }

  // Refined geometric filigree diamond mark (non-trademark) & horology caption
  ctx.save();
  ctx.translate(cx, cy - r * 0.36);
  ctx.strokeStyle = night ? '#e5b895' : '#8c5a3e';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(0, -6);
  ctx.lineTo(6, 0);
  ctx.lineTo(0, 6);
  ctx.lineTo(-6, 0);
  ctx.closePath();
  ctx.stroke();
  ctx.restore();

  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = night ? '#e5b895' : '#7a4e36';
  ctx.font = `500 ${Math.round(r * 0.056)}px "Cormorant Garamond", Georgia, serif`;
  ctx.fillText(isRpm ? 'RPM × 1000' : 'KM / H', cx, cy - r * 0.25);
  ctx.restore();
}

export const renderer: GaugeRenderer = {
  renderStatic(ctx: CanvasRenderingContext2D, vp: RenderViewport, state: TelemetryState): void {
    const { width: W, height: H, aspectMode } = vp;
    const night = state.nightMode;

    const bg = ctx.createRadialGradient(W * 0.5, H * 0.35, 90, W * 0.5, H * 0.5, W * 0.68);
    if (night) {
      bg.addColorStop(0, '#1a1520');
      bg.addColorStop(0.6, '#0b090f');
      bg.addColorStop(1, '#040407');
    } else {
      bg.addColorStop(0, '#362d2b');
      bg.addColorStop(0.65, '#1d1817');
      bg.addColorStop(1, '#110e0e');
    }
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Subtle silk rose-gold horizon filigree line
    ctx.save();
    const lg = ctx.createLinearGradient(60, 0, W - 60, 0);
    lg.addColorStop(0, 'rgba(229,184,149,0)');
    lg.addColorStop(0.2, 'rgba(229,184,149,0.22)');
    lg.addColorStop(0.5, 'rgba(247,220,196,0.42)');
    lg.addColorStop(0.8, 'rgba(229,184,149,0.22)');
    lg.addColorStop(1, 'rgba(229,184,149,0)');
    ctx.strokeStyle = lg;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(60, H * 0.5);
    ctx.lineTo(W - 60, H * 0.5);
    ctx.stroke();
    ctx.restore();

    if (aspectMode === 'gallery') {
      const r = 238;
      const lCx = 364;
      const rCx = 1076;
      const cy = 414;

      // Central floating bespoke glass medallion frame (clean clearance from both bezels)
      ctx.save();
      ctx.fillStyle = night ? 'rgba(18,14,22,0.88)' : 'rgba(34,26,24,0.88)';
      ctx.beginPath();
      ctx.roundRect(640, 286, 160, 256, 18);
      ctx.fill();
      ctx.strokeStyle = 'rgba(229,184,149,0.38)';
      ctx.lineWidth = 1.3;
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#e5b895';
      ctx.font = '500 10.5px "JetBrains Mono", monospace';
      ctx.fillText('MANUFAKTUR', 720, 314);
      ctx.fillStyle = 'rgba(229,184,149,0.6)';
      ctx.fillText('EXCLUSIVE SILK', 720, 514);
      ctx.restore();

      drawMaybachDialStatic(ctx, lCx, cy, r, false, night);
      drawMaybachDialStatic(ctx, rCx, cy, r, true, night);
    } else {
      const r = 244;
      const lCx = 362;
      const rCx = 1558;
      const cy = 364;

      drawMaybachDialStatic(ctx, lCx, cy, r, false, night);
      drawMaybachDialStatic(ctx, rCx, cy, r, true, night);

      ctx.save();
      ctx.strokeStyle = 'rgba(229,184,149,0.32)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(662, 106, 596, 508, 20);
      ctx.stroke();
      ctx.restore();
    }
  },

  renderDynamic(ctx: CanvasRenderingContext2D, vp: RenderViewport, state: TelemetryState): void {
    const { aspectMode } = vp;
    const night = state.nightMode;
    const igAlpha = 0.35 + 0.65 * state.ignition;

    const spdAngle = START_ANGLE + (Math.min(260, state.speedKmh) / 260) * (END_ANGLE - START_ANGLE);
    const rpmAngle = START_ANGLE + (Math.min(7000, state.rpm) / 7000) * (END_ANGLE - START_ANGLE);

    const drawDialDynamic = (cx: number, cy: number, r: number, isRpm: boolean) => {
      const valAngle = isRpm ? rpmAngle : spdAngle;

      // Subtle rose-gold luminous active progress whisper arc
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r - 20, START_ANGLE, valAngle);
      ctx.strokeStyle = night ? 'rgba(229,184,149,0.36)' : 'rgba(164,104,70,0.38)';
      ctx.lineWidth = 4;
      if (night) {
        ctx.shadowColor = 'rgba(229,184,149,0.55)';
        ctx.shadowBlur = 12;
      }
      ctx.stroke();
      ctx.restore();

      // Digital readout inside lower dial hemisphere
      ctx.save();
      ctx.globalAlpha = igAlpha;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = night ? '#fdf2e9' : '#2a1d15';
      ctx.font = `500 ${Math.round(r * 0.17)}px "Cormorant Garamond", Georgia, serif`;
      ctx.fillText(
        isRpm ? (state.gear === 'P' ? 'P' : `D${state.gear}`) : String(Math.round(state.speedKmh)),
        cx,
        cy + r * 0.48
      );
      ctx.fillStyle = night ? 'rgba(229,184,149,0.72)' : 'rgba(122,78,54,0.78)';
      ctx.font = `500 ${Math.round(r * 0.048)}px "JetBrains Mono", monospace`;
      ctx.fillText(isRpm ? 'MAYBACH DRIVE' : 'KM / H', cx, cy + r * 0.64);
      ctx.restore();

      // Silk rose-gold faceted willow needle
      drawNeedle(ctx, cx, cy, r - 24, 44, valAngle, {
        colorTop: '#fde4cf',
        colorBottom: '#a66d4e',
        glowColor: night ? 'rgba(229,184,149,0.42)' : null,
        glowBlur: 12,
        hubRadius: Math.round(r * 0.082),
        hubColorLight: '#fde4cf',
        hubColorDark: '#3b2419',
        halfWidth: 5.0,
      });

      drawSapphireGlassReflection(ctx, cx, cy, r, night ? 0.12 : 0.17);
    };

    if (aspectMode === 'gallery') {
      const r = 238;
      const lCx = 364;
      const rCx = 1076;
      const cy = 414;

      // Central floating medallion live metrics
      ctx.save();
      ctx.globalAlpha = igAlpha;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#fdf2e9';
      ctx.font = '500 42px "Cormorant Garamond", Georgia, serif';
      ctx.fillText(state.gear === 'P' ? 'P' : `D${state.gear}`, 720, 368);
      ctx.fillStyle = 'rgba(229,184,149,0.75)';
      ctx.font = '500 10.5px "JetBrains Mono", monospace';
      ctx.fillText('COMFORT PROGRAM', 720, 404);

      // Fuel & Temp whisper bars
      const bw = 104;
      const bx = 720 - bw / 2;
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      ctx.beginPath();
      ctx.roundRect(bx, 434, bw, 4, 2);
      ctx.fill();
      ctx.fillStyle = '#e5b895';
      ctx.beginPath();
      ctx.roundRect(bx, 434, bw * state.fuelPct, 4, 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(253,242,233,0.78)';
      ctx.font = '500 10.5px "JetBrains Mono", monospace';
      ctx.fillText(
        `FUEL ${Math.round(state.fuelPct * 100)}% · ${Math.round(state.coolantTempC)}°C`,
        720,
        464
      );
      ctx.restore();

      drawDialDynamic(lCx, cy, r, false);
      drawDialDynamic(rCx, cy, r, true);
    } else {
      const r = 244;
      const lCx = 362;
      const rCx = 1558;
      const cy = 364;

      drawCenterStage(ctx, 664, 108, 592, 504, state, '#e5b895', {
        styleVariant: 'luxury',
        featherBg: night ? 'rgba(11,9,15,0.95)' : 'rgba(26,21,20,0.94)',
      });

      drawDialDynamic(lCx, cy, r, false);
      drawDialDynamic(rCx, cy, r, true);

      drawMuseumChromeBar(ctx, vp, state, {
        accentColor: '#e5b895',
        title: 'MAYBACH · ROSE GOLD HOROLOGY',
        nightMode: true,
      });
    }
  },
};
