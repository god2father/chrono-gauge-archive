import {
  METAL_DARK,
  METAL_TITANIUM,
  drawBezel,
  drawDialTicks,
  drawNeedle,
  drawSapphireGlassReflection,
  drawSubDial,
  drawSunburst,
} from '../../engine/canvasPrimitives';
import { drawCenterStage, drawMuseumChromeBar } from '../../engine/centerStage';
import type { GaugeRenderer, RenderViewport, TelemetryState } from '../types';

const DEG = Math.PI / 180;
// Signature BMW M 6-o'clock resting position (92° -> 352° clockwise = 260° sweep!)
const START_ANGLE = 92 * DEG;
const END_ANGLE = 352 * DEG;

/**
 * Pure geometric three-color motorsport ribbon (non-trademark abstract color stripes).
 */
function drawTriColorRibbon(ctx: CanvasRenderingContext2D, cx: number, y: number, w: number, h: number): void {
  const segW = w / 3;
  const skew = 8;
  const colors = ['#0ea5e9', '#1d4ed8', '#ef4444'] as const;
  ctx.save();
  for (let i = 0; i < 3; i++) {
    const x0 = cx - w / 2 + i * segW;
    ctx.beginPath();
    ctx.moveTo(x0 + skew, y);
    ctx.lineTo(x0 + segW + skew - 2, y);
    ctx.lineTo(x0 + segW - 2, y + h);
    ctx.lineTo(x0, y + h);
    ctx.closePath();
    ctx.fillStyle = colors[i];
    ctx.fill();
  }
  ctx.restore();
}

function drawBmwDialStatic(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  isRpm: boolean,
  night: boolean
): void {
  drawBezel(ctx, cx, cy, r, Math.round(r * 0.052), night ? METAL_DARK : METAL_TITANIUM, {
    shadowAlpha: 0.82,
    innerRimColor: '#090807',
  });

  // Night: deep matte obsidian with 605nm amber glow; Day: iconic E46 M3 satin titanium-grey face!
  if (night) {
    drawSunburst(ctx, cx, cy, r, '#120e0b', '#060504', 'rgba(255,107,0,0.025)', 60);
  } else {
    drawSunburst(ctx, cx, cy, r, '#464a52', '#262930', 'rgba(255,255,255,0.035)', 72);
  }

  // Inner metallic chrome-satin trim ring (classic M3 ring)
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r - 6, 0, Math.PI * 2);
  ctx.strokeStyle = night ? 'rgba(255,107,0,0.36)' : 'rgba(226,232,240,0.52)';
  ctx.lineWidth = 2.4;
  if (night) {
    ctx.shadowColor = '#ff5e00';
    ctx.shadowBlur = 14;
  }
  ctx.stroke();
  ctx.shadowBlur = 0;

  // Inner concentric technical ring
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.56, START_ANGLE, END_ANGLE);
  ctx.strokeStyle = night ? 'rgba(255,115,0,0.18)' : 'rgba(226,232,240,0.2)';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.restore();

  const majorCol = night ? '#ff7b1a' : '#f8fafc';
  const minorCol = night ? 'rgba(255,115,0,0.48)' : 'rgba(226,232,240,0.55)';
  const labelCol = night ? '#ff8524' : '#ffffff';
  const glowCol = night ? 'rgba(255,94,0,0.65)' : null;

  if (!isRpm) {
    drawDialTicks(ctx, cx, cy, r, {
      min: 0,
      max: 300,
      startAngle: START_ANGLE,
      endAngle: END_ANGLE,
      majorStep: 20,
      midStep: 10,
      minorStep: 5,
      labelStep: 40,
      tickOuterOffset: 12,
      majorLength: Math.round(r * 0.12),
      midLength: Math.round(r * 0.075),
      minorLength: Math.round(r * 0.045),
      labelRadiusOffset: Math.round(r * 0.23),
      majorWidth: 3.1,
      midWidth: 1.9,
      minorWidth: 1.1,
      majorColor: majorCol,
      minorColor: minorCol,
      labelColor: labelCol,
      labelFont: `700 ${Math.round(r * 0.088)}px Inter, -apple-system, sans-serif`,
      glowColor: glowCol,
      glowBlur: 8,
    });
  } else {
    drawDialTicks(ctx, cx, cy, r, {
      min: 0,
      max: 8.5,
      startAngle: START_ANGLE,
      endAngle: END_ANGLE,
      majorStep: 1,
      midStep: 0.5,
      minorStep: 0.25,
      labelStep: 1,
      redlineStart: 8.0,
      tickOuterOffset: 12,
      majorLength: Math.round(r * 0.12),
      midLength: Math.round(r * 0.075),
      minorLength: Math.round(r * 0.048),
      labelRadiusOffset: Math.round(r * 0.23),
      majorWidth: 3.2,
      midWidth: 2.0,
      minorWidth: 1.2,
      majorColor: majorCol,
      minorColor: minorCol,
      redlineColor: '#ef4444',
      labelColor: labelCol,
      labelFont: `700 ${Math.round(r * 0.102)}px Inter, -apple-system, sans-serif`,
      glowColor: glowCol,
      glowBlur: 8,
    });
  }

  // Technical unit captions
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = night ? 'rgba(255,140,26,0.82)' : 'rgba(241,245,249,0.82)';
  ctx.font = `600 ${Math.round(r * 0.052)}px "JetBrains Mono", monospace`;
  ctx.fillText(isRpm ? '1/MIN × 1000' : 'KM / H', cx, cy - r * 0.29);

  // Subtle pure geometric tri-color accent inside lower-right of each dial
  drawTriColorRibbon(ctx, cx + r * 0.34, cy + r * 0.38, 38, 6);
  ctx.restore();
}

function drawWarmupRedlineLeds(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  state: TelemetryState,
  night: boolean
): void {
  // 14 segmented LED arcs spanning 6.5 -> 8.5 x1000 RPM
  const totalSegs = 14;
  const startRpm = 6.5;
  const endRpm = 8.5;
  const arcR = r - 18;
  const rpmK = state.rpm / 1000;
  // Warm-up factor based on coolant temp (70°C -> cold warning more amber blocks lit; 90°C -> full clearance)
  const warmRatio = Math.max(0, Math.min(1, (state.coolantTempC - 70) / 22));
  const amberThresholdIdx = Math.round((1 - warmRatio) * 6); // 0..6 extra amber blocks when cooler

  ctx.save();
  for (let i = 0; i < totalSegs; i++) {
    const v0 = startRpm + (i / totalSegs) * (endRpm - startRpm);
    const v1 = startRpm + ((i + 0.72) / totalSegs) * (endRpm - startRpm);
    const a0 = START_ANGLE + (v0 / 8.5) * (END_ANGLE - START_ANGLE);
    const a1 = START_ANGLE + (v1 / 8.5) * (END_ANGLE - START_ANGLE);

    const isRedZone = v0 >= 7.9;
    const isWarmupWarn = i >= totalSegs - 5 - amberThresholdIdx && !isRedZone;
    const isReached = rpmK >= v0 - 0.15;

    let color: string;
    let glow = false;
    if (isRedZone) {
      color = isReached ? '#ff2442' : '#dc2626';
      glow = true;
    } else if (isWarmupWarn || isReached) {
      color = isReached ? '#ff6b00' : '#f59e0b';
      glow = night || isReached;
    } else {
      color = night ? 'rgba(255,107,0,0.16)' : 'rgba(15,23,42,0.28)';
    }

    ctx.beginPath();
    ctx.arc(cx, cy, arcR, a0, a1);
    ctx.strokeStyle = color;
    ctx.lineWidth = 11;
    if (glow) {
      ctx.shadowColor = isRedZone ? '#ef4444' : '#ff6b00';
      ctx.shadowBlur = isReached ? 14 : 7;
    } else {
      ctx.shadowBlur = 0;
    }
    ctx.stroke();
  }
  ctx.restore();
}

export const renderer: GaugeRenderer = {
  renderStatic(ctx: CanvasRenderingContext2D, vp: RenderViewport, state: TelemetryState): void {
    const { width: W, height: H, aspectMode } = vp;
    const night = state.nightMode;

    // Deep matte Autobahn black binnacle
    ctx.fillStyle = night ? '#060504' : '#16181c';
    ctx.fillRect(0, 0, W, H);

    // Top geometric tri-color motorsport accent strip
    drawTriColorRibbon(ctx, W * 0.5, 0, 280, 9);

    if (aspectMode === 'gallery') {
      const r = 252;
      const lCx = 418;
      const rCx = 1022;
      const cy = 382;

      // Subtle binnacle housing silhouette
      ctx.save();
      ctx.strokeStyle = night ? 'rgba(255,107,0,0.14)' : 'rgba(226,232,240,0.14)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(72, 62, W - 144, H - 110, 32);
      ctx.stroke();
      ctx.restore();

      drawBmwDialStatic(ctx, lCx, cy, r, false, night);
      drawBmwDialStatic(ctx, rCx, cy, r, true, night);

      // Recessed bottom retro amber dot-matrix LCD bezel
      ctx.save();
      ctx.fillStyle = '#090604';
      ctx.beginPath();
      ctx.roundRect(470, 658, 500, 74, 10);
      ctx.fill();
      ctx.strokeStyle = night ? 'rgba(255,107,0,0.38)' : 'rgba(203,213,225,0.28)';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.restore();
    } else {
      const r = 246;
      const lCx = 360;
      const rCx = 1560;
      const cy = 366;

      drawBmwDialStatic(ctx, lCx, cy, r, false, night);
      drawBmwDialStatic(ctx, rCx, cy, r, true, night);

      ctx.save();
      ctx.strokeStyle = night ? 'rgba(255,107,0,0.28)' : 'rgba(226,232,240,0.26)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(662, 106, 596, 508, 18);
      ctx.stroke();
      ctx.restore();
    }
  },

  renderDynamic(ctx: CanvasRenderingContext2D, vp: RenderViewport, state: TelemetryState): void {
    const { aspectMode } = vp;
    const night = state.nightMode;
    const igAlpha = 0.3 + 0.7 * state.ignition;

    const spdAngle = START_ANGLE + (Math.min(300, state.speedKmh) / 300) * (END_ANGLE - START_ANGLE);
    const rpmAngle = START_ANGLE + (Math.min(8500, state.rpm) / 8500) * (END_ANGLE - START_ANGLE);
    const oilTempNorm = Math.max(0, Math.min(1, (state.coolantTempC + 8 - 60) / 70));

    const drawDialDynamic = (cx: number, cy: number, r: number, isRpm: boolean) => {
      if (isRpm) {
        drawWarmupRedlineLeds(ctx, cx, cy, r, state, night);
      }

      // Nested lower-right sub-dial (Fuel in Speedo, Oil Temp in Tach — authentic E46/E92 M3!)
      const subR = Math.round(r * 0.2);
      const subCx = cx + r * 0.34;
      const subCy = cy + r * 0.14;
      drawSubDial(ctx, subCx, subCy, subR, isRpm ? oilTempNorm : state.fuelPct, {
        label: isRpm ? 'OIL °C' : 'FUEL',
        minLabel: isRpm ? '60' : '0',
        maxLabel: isRpm ? '130' : '1',
        bezelStops: METAL_DARK,
        faceColorInner: night ? '#120d0a' : '#30343b',
        faceColorOuter: night ? '#060403' : '#1b1d22',
        tickColor: night ? 'rgba(255,120,20,0.8)' : 'rgba(241,245,249,0.82)',
        needleColor: '#ff5500',
        labelColor: night ? '#ff8c1a' : '#e2e8f0',
        tickCount: 6,
      });

      // Lower-right digital gear/speed readout in the open 4..6 o'clock quadrant
      ctx.save();
      ctx.globalAlpha = igAlpha;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      if (night) {
        ctx.shadowColor = 'rgba(255,107,0,0.65)';
        ctx.shadowBlur = 10;
      }
      ctx.fillStyle = night ? '#ff8c1a' : '#f8fafc';
      ctx.font = `700 ${Math.round(r * 0.17)}px "JetBrains Mono", monospace`;
      ctx.fillText(
        isRpm ? (state.gear === 'P' ? 'N' : `S${state.gear}`) : String(Math.round(state.speedKmh)),
        cx + r * 0.34,
        cy + r * 0.56
      );
      ctx.restore();

      // Classic glowing orange-red white-core M needle
      drawNeedle(ctx, cx, cy, r - 18, 42, isRpm ? rpmAngle : spdAngle, {
        colorTop: '#ff5500',
        colorBottom: '#b91c1c',
        tipColor: '#ffffff',
        glowColor: night ? 'rgba(255,94,0,0.72)' : 'rgba(255,85,0,0.28)',
        glowBlur: 14,
        hubRadius: Math.round(r * 0.08),
        hubColorLight: '#475569',
        hubColorDark: '#070605',
        halfWidth: 5.0,
      });

      drawSapphireGlassReflection(ctx, cx, cy, r, night ? 0.08 : 0.14);
    };

    if (aspectMode === 'gallery') {
      const r = 252;
      const lCx = 418;
      const rCx = 1022;
      const cy = 382;

      drawDialDynamic(lCx, cy, r, false);
      drawDialDynamic(rCx, cy, r, true);

      // Retro 605nm Amber Dot-Matrix LCD Strip
      ctx.save();
      ctx.globalAlpha = igAlpha;
      const lx = 470;
      const ly = 658;
      const lw = 500;
      const lh = 74;

      // Subtle dot-matrix scan grid inside LCD
      ctx.fillStyle = 'rgba(255,94,0,0.06)';
      for (let gx = lx + 8; gx < lx + lw - 8; gx += 4) {
        ctx.fillRect(gx, ly + 8, 1, lh - 16);
      }

      if (night) {
        ctx.shadowColor = 'rgba(255,94,0,0.7)';
        ctx.shadowBlur = 10;
      }
      ctx.fillStyle = '#ff6b00';
      ctx.font = '700 22px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(`GEAR ${state.gear}`, lx + 26, ly + 26);

      ctx.textAlign = 'center';
      ctx.fillText(`${Math.round(state.speedKmh)} KM/H`, lx + lw / 2, ly + 26);

      ctx.textAlign = 'right';
      ctx.fillText(`OIL ${Math.round(state.coolantTempC + 8)}°C`, lx + lw - 26, ly + 26);

      ctx.shadowBlur = 0;
      ctx.fillStyle = 'rgba(255,126,26,0.75)';
      ctx.font = '500 13px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillText('ODO 084,605 KM', lx + 26, ly + 54);
      ctx.textAlign = 'center';
      ctx.fillText('AUTOBAHN · 605NM AMBER', lx + lw / 2, ly + 54);
      ctx.textAlign = 'right';
      ctx.fillText(`FUEL ${Math.round(state.fuelPct * 100)}%`, lx + lw - 26, ly + 54);
      ctx.restore();
    } else {
      const r = 246;
      const lCx = 360;
      const rCx = 1560;
      const cy = 366;

      drawCenterStage(ctx, 664, 108, 592, 504, state, '#ff6b00', {
        styleVariant: 'sport',
        featherBg: night ? 'rgba(6,5,4,0.96)' : 'rgba(22,24,28,0.95)',
      });

      drawDialDynamic(lCx, cy, r, false);
      drawDialDynamic(rCx, cy, r, true);

      drawMuseumChromeBar(ctx, vp, state, {
        accentColor: '#ff7b1a',
        title: "BMW M CLASSIC · 6-O'CLOCK AUTOBAHN AMBER",
        nightMode: true,
      });
    }
  },
};
