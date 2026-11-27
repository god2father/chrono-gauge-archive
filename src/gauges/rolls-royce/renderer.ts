import {
  METAL_LIGHT,
  METAL_NICKEL,
  drawBezel,
  drawDialTicks,
  drawNeedle,
  drawSapphireGlassReflection,
  drawSunburst,
} from '../../engine/canvasPrimitives';
import { drawCenterStage, drawMuseumChromeBar } from '../../engine/centerStage';
import type { GaugeRenderer, RenderViewport, TelemetryState } from '../types';

const DEG = Math.PI / 180;

interface Palette {
  bgInner: string;
  bgOuter: string;
  faceInner: string;
  faceOuter: string;
  rayColor: string;
  ringStroke: string;
  majorTick: string;
  minorTick: string;
  labelColor: string;
  subLabelColor: string;
  needleTop: string;
  needleBottom: string;
  hubLight: string;
  hubDark: string;
  accentGold: string;
  glowColor: string | null;
  bezelStops: typeof METAL_LIGHT;
}

function getPalette(night: boolean): Palette {
  if (night) {
    return {
      bgInner: '#181920',
      bgOuter: '#050608',
      faceInner: '#1b1d24',
      faceOuter: '#090a0e',
      rayColor: 'rgba(226,214,190,0.032)',
      ringStroke: 'rgba(226,214,190,0.28)',
      majorTick: '#f5efe2',
      minorTick: 'rgba(226,214,190,0.42)',
      labelColor: '#f7f2e7',
      subLabelColor: '#c4b89f',
      needleTop: '#fffaf0',
      needleBottom: '#a89f8d',
      hubLight: '#f3efe6',
      hubDark: '#121318',
      accentGold: '#d8c5a0',
      glowColor: 'rgba(232,218,188,0.42)',
      bezelStops: METAL_LIGHT,
    };
  }
  return {
    bgInner: '#23262e',
    bgOuter: '#0e1015',
    faceInner: '#faf6ed',
    faceOuter: '#e3dbc9',
    rayColor: 'rgba(130,115,88,0.045)',
    ringStroke: 'rgba(54,48,38,0.26)',
    majorTick: '#1b1d22',
    minorTick: 'rgba(27,29,34,0.38)',
    labelColor: '#16181d',
    subLabelColor: '#5c5548',
    needleTop: '#3a3f4b',
    needleBottom: '#111318',
    hubLight: '#f8fafc',
    hubDark: '#272b34',
    accentGold: '#9a7e4f',
    glowColor: null,
    bezelStops: METAL_NICKEL,
  };
}

/**
 * Computes serene Power Reserve percentage (100% at idle/effortless rest -> 0% at full demand).
 */
function computePowerReserve(state: TelemetryState): number {
  const rpmNorm = Math.max(0, Math.min(1, state.rpm / Math.max(1, state.maxRpm)));
  const spdNorm = Math.max(0, Math.min(1, state.speedKmh / 260));
  // During ignition sweep (ignition < 0.99 or rpm rising while throttle is 0 and speed > 0), honor rpm sweep
  const demand = Math.max(
    state.throttle * 0.82 + spdNorm * 0.18,
    rpmNorm * 0.92
  );
  return Math.max(0, Math.min(100, (1 - demand) * 100));
}

function drawSpeedDialStatic(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  pal: Palette,
  night: boolean
): void {
  const sA = 135 * DEG;
  const eA = 405 * DEG;

  drawBezel(ctx, cx, cy, r, Math.max(12, r * 0.062), pal.bezelStops, {
    shadowAlpha: 0.82,
    innerRimColor: night ? '#06070a' : '#2a2d35',
  });
  drawSunburst(ctx, cx, cy, r, pal.faceInner, pal.faceOuter, pal.rayColor, 84);

  // Fine horological chapter rings
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r - 12, 0, Math.PI * 2);
  ctx.strokeStyle = pal.ringStroke;
  ctx.lineWidth = 1.25;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, r - 28, sA, eA);
  ctx.strokeStyle = pal.ringStroke;
  ctx.lineWidth = 0.9;
  ctx.stroke();

  // Inner raised medallion subtle step
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.44, 0, Math.PI * 2);
  ctx.strokeStyle = night ? 'rgba(226,214,190,0.12)' : 'rgba(54,48,38,0.12)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();

  const fontSize = Math.round(r * 0.098);
  drawDialTicks(ctx, cx, cy, r, {
    min: 0,
    max: 260,
    startAngle: sA,
    endAngle: eA,
    majorStep: 20,
    minorStep: 5,
    midStep: 10,
    labelStep: 40,
    tickOuterOffset: 12,
    majorLength: Math.round(r * 0.095),
    midLength: Math.round(r * 0.062),
    minorLength: Math.round(r * 0.038),
    labelRadiusOffset: Math.round(r * 0.235),
    majorWidth: 2.3,
    midWidth: 1.5,
    minorWidth: 1.0,
    majorColor: pal.majorTick,
    minorColor: pal.minorTick,
    labelColor: pal.labelColor,
    labelFont: `400 ${fontSize}px "Cormorant Garamond", Georgia, serif`,
    glowColor: pal.glowColor,
    glowBlur: 7,
  });

  // Inscriptions (compliant, zero trademarks)
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = pal.subLabelColor;
  ctx.font = `500 ${Math.round(r * 0.056)}px "Cormorant Garamond", Georgia, serif`;
  ctx.fillText('KM / H', cx, cy - r * 0.29);

  ctx.fillStyle = pal.accentGold;
  ctx.font = `500 ${Math.round(r * 0.042)}px "JetBrains Mono", monospace`;
  ctx.fillText('GOODWOOD · EST. 2003', cx, cy - r * 0.19);
  ctx.restore();
}

function drawPowerReserveStatic(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  pal: Palette,
  night: boolean
): void {
  // 0% at bottom-left (145°), 100% at bottom-right (395°); needle rests at 100% and drops gracefully CCW
  const pS = 145 * DEG;
  const pE = 395 * DEG;

  drawBezel(ctx, cx, cy, r, Math.max(11, r * 0.065), pal.bezelStops, {
    shadowAlpha: 0.82,
    innerRimColor: night ? '#06070a' : '#2a2d35',
  });
  drawSunburst(ctx, cx, cy, r, pal.faceInner, pal.faceOuter, pal.rayColor, 72);

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r - 11, 0, Math.PI * 2);
  ctx.strokeStyle = pal.ringStroke;
  ctx.lineWidth = 1.2;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, r - 24, pS, pE);
  ctx.strokeStyle = pal.ringStroke;
  ctx.lineWidth = 0.85;
  ctx.stroke();

  // Subtle golden highlight arc for the 80%..100% serene cruising reserve band
  ctx.beginPath();
  ctx.arc(cx, cy, r - 15, pS + 0.8 * (pE - pS), pE);
  ctx.strokeStyle = night ? 'rgba(216,197,160,0.48)' : 'rgba(154,126,79,0.52)';
  ctx.lineWidth = 3.5;
  ctx.stroke();
  ctx.restore();

  const fontSize = Math.round(r * 0.105);
  drawDialTicks(ctx, cx, cy, r, {
    min: 0,
    max: 100,
    startAngle: pS,
    endAngle: pE,
    majorStep: 20,
    minorStep: 5,
    midStep: 10,
    labelStep: 20,
    tickOuterOffset: 11,
    majorLength: Math.round(r * 0.098),
    midLength: Math.round(r * 0.064),
    minorLength: Math.round(r * 0.038),
    labelRadiusOffset: Math.round(r * 0.245),
    majorWidth: 2.2,
    midWidth: 1.4,
    minorWidth: 0.95,
    majorColor: pal.majorTick,
    minorColor: pal.minorTick,
    labelColor: pal.labelColor,
    labelFont: `400 ${fontSize}px "Cormorant Garamond", Georgia, serif`,
    glowColor: pal.glowColor,
    glowBlur: 7,
  });

  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = pal.subLabelColor;
  ctx.font = `600 ${Math.round(r * 0.056)}px "Cormorant Garamond", Georgia, serif`;
  ctx.fillText('POWER', cx, cy - r * 0.29);
  ctx.fillText('RESERVE', cx, cy - r * 0.21);
  ctx.restore();
}

function drawLeftAuxPodStatic(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  pal: Palette,
  night: boolean
): void {
  drawBezel(ctx, cx, cy, r, Math.max(11, r * 0.065), pal.bezelStops, {
    shadowAlpha: 0.82,
    innerRimColor: night ? '#06070a' : '#2a2d35',
  });
  drawSunburst(ctx, cx, cy, r, pal.faceInner, pal.faceOuter, pal.rayColor, 60);

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r - 11, 0, Math.PI * 2);
  ctx.strokeStyle = pal.ringStroke;
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // Horizontal fine bridge dividing upper Fuel & lower Coolant classical arcs
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.62, cy);
  ctx.lineTo(cx + r * 0.62, cy);
  ctx.strokeStyle = night ? 'rgba(226,214,190,0.18)' : 'rgba(54,48,38,0.18)';
  ctx.lineWidth = 1;
  ctx.stroke();

  // Upper Fuel arc (210° -> 330°)
  const fS = 210 * DEG;
  const fE = 330 * DEG;
  for (let i = 0; i <= 8; i++) {
    const a = fS + (i / 8) * (fE - fS);
    const maj = i % 2 === 0;
    const len = maj ? r * 0.1 : r * 0.055;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * (r - 16), cy + Math.sin(a) * (r - 16));
    ctx.lineTo(cx + Math.cos(a) * (r - 16 - len), cy + Math.sin(a) * (r - 16 - len));
    ctx.strokeStyle = i === 0 ? '#dc2626' : maj ? pal.majorTick : pal.minorTick;
    ctx.lineWidth = maj ? 2.1 : 1.1;
    ctx.stroke();
  }

  // Lower Coolant Temp arc (150° -> 30° counter-clockwise along bottom)
  const tS = 150 * DEG;
  const tE = 30 * DEG;
  for (let i = 0; i <= 8; i++) {
    const a = tS + (i / 8) * (tE - tS);
    const maj = i % 2 === 0;
    const len = maj ? r * 0.1 : r * 0.055;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * (r - 16), cy + Math.sin(a) * (r - 16));
    ctx.lineTo(cx + Math.cos(a) * (r - 16 - len), cy + Math.sin(a) * (r - 16 - len));
    ctx.strokeStyle = i === 8 ? '#dc2626' : maj ? pal.majorTick : pal.minorTick;
    ctx.lineWidth = maj ? 2.1 : 1.1;
    ctx.stroke();
  }

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = pal.subLabelColor;
  ctx.font = `600 ${Math.round(r * 0.068)}px "Cormorant Garamond", Georgia, serif`;
  ctx.fillText('FUEL', cx, cy - r * 0.34);
  ctx.fillText('TEMP', cx, cy + r * 0.35);

  ctx.font = `500 ${Math.round(r * 0.082)}px "Cormorant Garamond", Georgia, serif`;
  ctx.fillStyle = pal.labelColor;
  ctx.fillText('0', cx - r * 0.56, cy - r * 0.31);
  ctx.fillText('1/2', cx, cy - r * 0.67);
  ctx.fillText('1', cx + r * 0.56, cy - r * 0.31);

  ctx.fillText('C', cx - r * 0.56, cy + r * 0.31);
  ctx.fillText('90', cx, cy + r * 0.67);
  ctx.fillText('H', cx + r * 0.56, cy + r * 0.31);
  ctx.restore();
}

export const renderer: GaugeRenderer = {
  renderStatic(ctx: CanvasRenderingContext2D, vp: RenderViewport, state: TelemetryState): void {
    const pal = getPalette(state.nightMode);
    const { width: W, height: H, aspectMode } = vp;

    // Piano-black velvet wood/lacquer backdrop
    const bg = ctx.createRadialGradient(W * 0.5, H * 0.35, 80, W * 0.5, H * 0.5, W * 0.68);
    bg.addColorStop(0, pal.bgInner);
    bg.addColorStop(1, pal.bgOuter);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Delicate horizontal veneer highlight pinstripe across cockpit
    ctx.save();
    const trimG = ctx.createLinearGradient(80, 0, W - 80, 0);
    trimG.addColorStop(0, 'rgba(216,197,160,0)');
    trimG.addColorStop(0.25, 'rgba(216,197,160,0.22)');
    trimG.addColorStop(0.5, 'rgba(245,239,226,0.34)');
    trimG.addColorStop(0.75, 'rgba(216,197,160,0.22)');
    trimG.addColorStop(1, 'rgba(216,197,160,0)');
    ctx.strokeStyle = trimG;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(80, H * 0.5);
    ctx.lineTo(W - 80, H * 0.5);
    ctx.stroke();
    ctx.restore();

    if (aspectMode === 'gallery') {
      // Iconic Goodwood Three-Ring Ensemble: Left Aux Pod, Center Hero Speedo, Right Power Reserve
      const cySide = 420;
      const cyMain = 406;
      const sideR = 192;
      const mainR = 258;
      const lCx = 292;
      const cCx = 720;
      const rCx = 1148;

      drawLeftAuxPodStatic(ctx, lCx, cySide, sideR, pal, state.nightMode);
      drawPowerReserveStatic(ctx, rCx, cySide, sideR, pal, state.nightMode);
      drawSpeedDialStatic(ctx, cCx, cyMain, mainR, pal, state.nightMode);

      // Subtle architectural archive caption below
      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = state.nightMode ? 'rgba(226,214,190,0.52)' : 'rgba(226,214,190,0.68)';
      ctx.font = '500 12px "JetBrains Mono", monospace';
      ctx.fillText('BESPOKE COACHBUILT INSTRUMENTATION  ·  SUFFICIENT AUTHORITY', W * 0.5, H - 46);
      ctx.restore();
    } else {
      // 1920x720 Cockpit-Wide: Left Speedometer, Center Stage, Right Power Reserve
      const r = 244;
      const lCx = 358;
      const rCx = 1562;
      const cy = 364;

      drawSpeedDialStatic(ctx, lCx, cy, r, pal, state.nightMode);
      drawPowerReserveStatic(ctx, rCx, cy, r, pal, state.nightMode);

      // Fine silver frame around central stage
      ctx.save();
      ctx.strokeStyle = state.nightMode ? 'rgba(226,214,190,0.24)' : 'rgba(226,214,190,0.38)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(656, 102, 608, 512, 20);
      ctx.stroke();
      ctx.restore();
    }
  },

  renderDynamic(ctx: CanvasRenderingContext2D, vp: RenderViewport, state: TelemetryState): void {
    const pal = getPalette(state.nightMode);
    const { aspectMode } = vp;
    const reserve = computePowerReserve(state);
    const igAlpha = 0.35 + 0.65 * state.ignition;

    const sA = 135 * DEG;
    const eA = 405 * DEG;
    const pS = 145 * DEG;
    const pE = 395 * DEG;
    const spdAngle = sA + (Math.min(260, state.speedKmh) / 260) * (eA - sA);
    const prAngle = pS + (reserve / 100) * (pE - pS);

    const drawReserveReadout = (cx: number, cy: number, r: number) => {
      ctx.save();
      ctx.globalAlpha = igAlpha;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = pal.labelColor;
      ctx.font = `400 ${Math.round(r * 0.19)}px "Cormorant Garamond", Georgia, serif`;
      ctx.fillText(`${Math.round(reserve)}%`, cx, cy + r * 0.48);

      ctx.fillStyle = pal.subLabelColor;
      ctx.font = `500 ${Math.round(r * 0.056)}px "JetBrains Mono", monospace`;
      const statusText = reserve >= 70 ? 'EFFORTLESS' : reserve >= 35 ? 'CRUISING' : 'ENGAGED';
      ctx.fillText(statusText, cx, cy + r * 0.64);
      ctx.restore();
    };

    const drawSpeedReadout = (cx: number, cy: number, r: number) => {
      ctx.save();
      ctx.globalAlpha = igAlpha;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      // Subtle classical recessed odometer / digital plaque
      const boxW = r * 0.56;
      const boxH = r * 0.23;
      const boxY = cy + r * 0.38;
      ctx.fillStyle = state.nightMode ? 'rgba(6,7,10,0.75)' : 'rgba(26,28,34,0.08)';
      ctx.beginPath();
      ctx.roundRect(cx - boxW / 2, boxY, boxW, boxH, 6);
      ctx.fill();
      ctx.strokeStyle = pal.ringStroke;
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = pal.labelColor;
      ctx.font = `500 ${Math.round(r * 0.14)}px "JetBrains Mono", monospace`;
      ctx.fillText(String(Math.round(state.speedKmh)).padStart(3, '0'), cx, boxY + boxH * 0.52);

      ctx.fillStyle = pal.accentGold;
      ctx.font = `500 ${Math.round(r * 0.052)}px "JetBrains Mono", monospace`;
      ctx.fillText(`GEAR ${state.gear}`, cx, cy + r * 0.72);
      ctx.restore();
    };

    if (aspectMode === 'gallery') {
      const cySide = 420;
      const cyMain = 406;
      const sideR = 192;
      const mainR = 258;
      const lCx = 292;
      const cCx = 720;
      const rCx = 1148;

      // Left Aux Pod dual needles (Fuel upper, Coolant lower)
      const fS = 210 * DEG;
      const fE = 330 * DEG;
      const fuelAngle = fS + Math.max(0, Math.min(1, state.fuelPct)) * (fE - fS);
      drawNeedle(ctx, lCx, cySide - sideR * 0.04, sideR * 0.72, sideR * 0.16, fuelAngle, {
        colorTop: pal.needleTop,
        colorBottom: pal.needleBottom,
        hubRadius: 11,
        hubColorLight: pal.hubLight,
        hubColorDark: pal.hubDark,
        halfWidth: 3.4,
      });

      const tS = 150 * DEG;
      const tE = 30 * DEG;
      const tempNorm = Math.max(0, Math.min(1, (state.coolantTempC - 60) / 60));
      const tempAngle = tS + tempNorm * (tE - tS);
      drawNeedle(ctx, lCx, cySide + sideR * 0.04, sideR * 0.72, sideR * 0.16, tempAngle, {
        colorTop: pal.needleTop,
        colorBottom: pal.needleBottom,
        hubRadius: 11,
        hubColorLight: pal.hubLight,
        hubColorDark: pal.hubDark,
        halfWidth: 3.4,
      });
      drawSapphireGlassReflection(ctx, lCx, cySide, sideR, state.nightMode ? 0.12 : 0.16);

      // Right Power Reserve needle + readout
      drawReserveReadout(rCx, cySide, sideR);
      drawNeedle(ctx, rCx, cySide, sideR - 22, 34, prAngle, {
        colorTop: pal.needleTop,
        colorBottom: pal.needleBottom,
        glowColor: state.nightMode ? 'rgba(245,239,226,0.35)' : null,
        glowBlur: 12,
        hubRadius: 16,
        hubColorLight: pal.hubLight,
        hubColorDark: pal.hubDark,
        halfWidth: 4.5,
      });
      drawSapphireGlassReflection(ctx, rCx, cySide, sideR, state.nightMode ? 0.12 : 0.16);

      // Center Speedometer needle + readout
      drawSpeedReadout(cCx, cyMain, mainR);
      drawNeedle(ctx, cCx, cyMain, mainR - 24, 46, spdAngle, {
        colorTop: pal.needleTop,
        colorBottom: pal.needleBottom,
        glowColor: state.nightMode ? 'rgba(245,239,226,0.38)' : null,
        glowBlur: 14,
        hubRadius: 21,
        hubColorLight: pal.hubLight,
        hubColorDark: pal.hubDark,
        halfWidth: 5.2,
      });
      drawSapphireGlassReflection(ctx, cCx, cyMain, mainR, state.nightMode ? 0.13 : 0.18);
    } else {
      const r = 244;
      const lCx = 358;
      const rCx = 1562;
      const cy = 364;

      // Center Stage
      drawCenterStage(ctx, 658, 104, 604, 508, state, pal.accentGold, {
        styleVariant: 'luxury',
        featherBg: state.nightMode ? 'rgba(9,10,13,0.95)' : 'rgba(22,24,30,0.94)',
      });

      // Left Speedometer
      drawSpeedReadout(lCx, cy, r);
      drawNeedle(ctx, lCx, cy, r - 24, 44, spdAngle, {
        colorTop: pal.needleTop,
        colorBottom: pal.needleBottom,
        glowColor: state.nightMode ? 'rgba(245,239,226,0.35)' : null,
        hubRadius: 19,
        hubColorLight: pal.hubLight,
        hubColorDark: pal.hubDark,
        halfWidth: 4.8,
      });
      drawSapphireGlassReflection(ctx, lCx, cy, r, state.nightMode ? 0.12 : 0.17);

      // Right Power Reserve
      drawReserveReadout(rCx, cy, r);
      drawNeedle(ctx, rCx, cy, r - 24, 44, prAngle, {
        colorTop: pal.needleTop,
        colorBottom: pal.needleBottom,
        glowColor: state.nightMode ? 'rgba(245,239,226,0.35)' : null,
        hubRadius: 19,
        hubColorLight: pal.hubLight,
        hubColorDark: pal.hubDark,
        halfWidth: 4.8,
      });
      drawSapphireGlassReflection(ctx, rCx, cy, r, state.nightMode ? 0.12 : 0.17);

      drawMuseumChromeBar(ctx, vp, state, {
        accentColor: pal.accentGold,
        title: 'ROLLS-ROYCE · POWER RESERVE SERENITY',
        nightMode: true,
      });
    }
  },
};
