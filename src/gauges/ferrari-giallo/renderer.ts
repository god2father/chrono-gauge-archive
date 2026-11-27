import {
  METAL_DARK,
  METAL_LIGHT,
  drawBezel,
  drawDialTicks,
  drawMetalRivet,
  drawNeedle,
  drawSapphireGlassReflection,
  getCarbonPattern,
} from '../../engine/canvasPrimitives';
import { drawCenterStage, drawMuseumChromeBar } from '../../engine/centerStage';
import type { GaugeRenderer, RenderViewport, TelemetryState } from '../types';

const START_ANGLE = (135 * Math.PI) / 180;
const END_ANGLE = (405 * Math.PI) / 180;
const MAX_RPM_K = 10;
const REDLINE_RPM = 8500;
const SHIFT_LED_THRESHOLDS = [6500, 7000, 7500, 8000, 8450] as const;

interface FerrariLayout {
  cx: number;
  cy: number;
  r: number;
  ledY: number;
  ledSpacing: number;
  ledR: number;
  leftBox: { x: number; y: number; w: number; h: number };
  rightBox: { x: number; y: number; w: number; h: number };
  isWide: boolean;
}

function getLayout(vp: RenderViewport): FerrariLayout {
  if (vp.aspectMode === 'cockpit-wide') {
    return {
      cx: vp.width / 2,
      cy: 392,
      r: 254,
      ledY: 82,
      ledSpacing: 64,
      ledR: 11.5,
      leftBox: { x: 74, y: 146, w: 530, h: 468 },
      rightBox: { x: 1316, y: 146, w: 530, h: 468 },
      isWide: true,
    };
  }
  return {
    cx: vp.width / 2,
    cy: 452,
    r: 274,
    ledY: 102,
    ledSpacing: 70,
    ledR: 13,
    leftBox: { x: 64, y: 206, w: 326, h: 466 },
    rightBox: { x: 1050, y: 206, w: 326, h: 466 },
    isWide: false,
  };
}

function drawItalianTricolore(ctx: CanvasRenderingContext2D, cx: number, y: number, w: number, h: number): void {
  const seg = w / 3;
  ctx.fillStyle = '#16a34a';
  ctx.fillRect(cx - w / 2, y, seg, h);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(cx - w / 2 + seg, y, seg, h);
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(cx - w / 2 + seg * 2, y, seg, h);
}

function drawShiftBarHousing(ctx: CanvasRenderingContext2D, layout: FerrariLayout, isNight: boolean): void {
  const barW = layout.ledSpacing * 4 + 92;
  const barH = layout.ledR * 3.4;
  const bx = layout.cx - barW / 2;
  const by = layout.ledY - barH / 2;

  ctx.save();
  // Sculpted carbon & gunmetal shift-light brow pod
  const podGrad = ctx.createLinearGradient(bx, by, bx, by + barH);
  podGrad.addColorStop(0, isNight ? '#1f232c' : '#393f4d');
  podGrad.addColorStop(0.5, isNight ? '#0c0e14' : '#181c24');
  podGrad.addColorStop(1, '#06070a');
  ctx.fillStyle = podGrad;
  ctx.beginPath();
  ctx.roundRect(bx, by, barW, barH, barH / 2);
  ctx.fill();

  ctx.strokeStyle = isNight ? 'rgba(250, 204, 21, 0.28)' : 'rgba(226, 232, 240, 0.35)';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Machined metallic sockets for all 5 F1 shift LEDs
  for (let i = 0; i < 5; i++) {
    const lx = layout.cx + (i - 2) * layout.ledSpacing;
    ctx.beginPath();
    ctx.arc(lx, layout.ledY, layout.ledR + 4, 0, Math.PI * 2);
    ctx.fillStyle = '#050608';
    ctx.fill();
    ctx.strokeStyle = isNight ? 'rgba(255,255,255,0.18)' : 'rgba(255,255,255,0.34)';
    ctx.lineWidth = 1.3;
    ctx.stroke();

    // Unlit dormant LED lens
    const offGrad = ctx.createRadialGradient(
      lx - layout.ledR * 0.25,
      layout.ledY - layout.ledR * 0.25,
      1,
      lx,
      layout.ledY,
      layout.ledR
    );
    offGrad.addColorStop(0, '#3a1618');
    offGrad.addColorStop(0.7, '#1a0a0c');
    offGrad.addColorStop(1, '#090405');
    ctx.beginPath();
    ctx.arc(lx, layout.ledY, layout.ledR, 0, Math.PI * 2);
    ctx.fillStyle = offGrad;
    ctx.fill();
  }
  ctx.restore();
}

function drawWingFrame(
  ctx: CanvasRenderingContext2D,
  box: { x: number; y: number; w: number; h: number },
  isNight: boolean
): void {
  ctx.save();
  // Recessed aluminum chamfer outer trim
  ctx.fillStyle = isNight ? 'rgba(8, 10, 14, 0.92)' : 'rgba(14, 17, 24, 0.92)';
  ctx.beginPath();
  ctx.roundRect(box.x, box.y, box.w, box.h, 22);
  ctx.fill();

  const borderGrad = ctx.createLinearGradient(box.x, box.y, box.x + box.w, box.y + box.h);
  borderGrad.addColorStop(0, isNight ? 'rgba(250, 204, 21, 0.32)' : 'rgba(255, 255, 255, 0.36)');
  borderGrad.addColorStop(0.5, 'rgba(148, 163, 184, 0.14)');
  borderGrad.addColorStop(1, 'rgba(255, 255, 255, 0.22)');
  ctx.strokeStyle = borderGrad;
  ctx.lineWidth = 2;
  ctx.stroke();

  // Corner titanium hex rivets for race-cockpit craftsmanship
  const inset = 16;
  drawMetalRivet(ctx, box.x + inset, box.y + inset, 4.2, 0.5);
  drawMetalRivet(ctx, box.x + box.w - inset, box.y + inset, 4.2, -0.5);
  drawMetalRivet(ctx, box.x + inset, box.y + box.h - inset, 4.2, -0.4);
  drawMetalRivet(ctx, box.x + box.w - inset, box.y + box.h - inset, 4.2, 0.6);
  ctx.restore();
}

export const ferrariGialloRenderer: GaugeRenderer = {
  renderStatic(ctx: CanvasRenderingContext2D, vp: RenderViewport, state: TelemetryState): void {
    const isNight = state.nightMode;
    const layout = getLayout(vp);

    // 1. Carbon fiber cockpit fascia
    const carbon = getCarbonPattern(ctx);
    ctx.fillStyle = carbon ?? '#0b0d12';
    ctx.fillRect(0, 0, vp.width, vp.height);

    // Sculpted cockpit vignette (brighter woven carbon in daylight, dramatic vignette at night)
    const vig = ctx.createRadialGradient(
      layout.cx,
      layout.cy,
      140,
      layout.cx,
      layout.cy,
      vp.width * 0.65
    );
    if (isNight) {
      vig.addColorStop(0, 'rgba(250, 204, 21, 0.06)');
      vig.addColorStop(0.45, 'rgba(0, 0, 0, 0.32)');
      vig.addColorStop(1, 'rgba(0, 0, 0, 0.86)');
    } else {
      vig.addColorStop(0, 'rgba(255, 255, 255, 0.12)');
      vig.addColorStop(0.55, 'rgba(0, 0, 0, 0.18)');
      vig.addColorStop(1, 'rgba(0, 0, 0, 0.62)');
    }
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, vp.width, vp.height);

    // Subtle horizontal carbon binnacle contour accent lines
    ctx.save();
    ctx.strokeStyle = isNight ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.14)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(40, layout.leftBox.y - 20);
    ctx.lineTo(layout.cx - layout.r - 36, layout.leftBox.y - 20);
    ctx.moveTo(layout.cx + layout.r + 36, layout.rightBox.y - 20);
    ctx.lineTo(vp.width - 40, layout.rightBox.y - 20);
    ctx.stroke();
    ctx.restore();

    // 2. Flanking wing display housings
    drawWingFrame(ctx, layout.leftBox, isNight);
    drawWingFrame(ctx, layout.rightBox, isNight);

    // 3. Top 5-LED F1 shift-light housing
    drawShiftBarHousing(ctx, layout, isNight);

    // 4. Monumental Central Giallo Modena Tachometer
    const { cx, cy, r } = layout;

    // Outer recessed binnacle ring
    drawBezel(ctx, cx, cy, r + 14, 10, METAL_DARK, {
      shadowAlpha: 0.85,
      innerRimColor: '#050608',
      innerLipHighlight: false,
    });
    // Brushed aluminum inner bezel
    drawBezel(ctx, cx, cy, r, 15, METAL_LIGHT, {
      shadowAlpha: 0.72,
      innerRimColor: '#181205',
      innerLipHighlight: true,
    });

    // High-saturation Giallo Modena enamel dial face
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    const dialGrad = ctx.createRadialGradient(
      cx,
      cy - r * 0.2,
      r * 0.08,
      cx,
      cy,
      r
    );
    if (isNight) {
      dialGrad.addColorStop(0, '#fef08a');
      dialGrad.addColorStop(0.52, '#facc15');
      dialGrad.addColorStop(0.84, '#eab308');
      dialGrad.addColorStop(1, '#a16207');
    } else {
      dialGrad.addColorStop(0, '#fef9c3');
      dialGrad.addColorStop(0.45, '#fde047');
      dialGrad.addColorStop(0.82, '#facc15');
      dialGrad.addColorStop(1, '#ca8a04');
    }
    ctx.fillStyle = dialGrad;
    ctx.fill();

    // Fine radial metallic micro-sheen over yellow lacquer
    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 90; i++) {
      const a = (i / 90) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * 32, cy + Math.sin(a) * 32);
      ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
      ctx.stroke();
    }

    // Inner recessed machined metallic dish ring
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.56, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(113, 63, 18, 0.36)';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Bold crimson redline band (8,500 -> 10,000 RPM)
    const redStartA = START_ANGLE + (8.5 / MAX_RPM_K) * (END_ANGLE - START_ANGLE);
    ctx.beginPath();
    ctx.arc(cx, cy, r - 23, redStartA, END_ANGLE);
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 22;
    ctx.stroke();

    // High-contrast hatched micro-bars inside redline band
    ctx.beginPath();
    ctx.arc(cx, cy, r - 11, redStartA, END_ANGLE);
    ctx.strokeStyle = '#7f1d1d';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.restore();

    // Dial ticks & bold italic black/red numerals (0..10)
    drawDialTicks(ctx, cx, cy, r, {
      min: 0,
      max: MAX_RPM_K,
      startAngle: START_ANGLE,
      endAngle: END_ANGLE,
      majorStep: 1,
      midStep: 0.5,
      minorStep: 0.2,
      labelStep: 1,
      redlineStart: 8.5,
      tickOuterOffset: 10,
      majorLength: 32,
      midLength: 21,
      minorLength: 13,
      labelRadiusOffset: 68,
      majorWidth: 4.6,
      midWidth: 2.6,
      minorWidth: 1.5,
      majorColor: '#09090b',
      minorColor: 'rgba(9, 9, 11, 0.62)',
      redlineColor: '#991b1b',
      labelColor: '#09090b',
      labelFont: 'italic 800 35px Inter, -apple-system, sans-serif',
    });

    // Refined heritage inscription (strictly NO Prancing Horse trademark!)
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    drawItalianTricolore(ctx, cx, cy - r * 0.41, 46, 4);

    ctx.fillStyle = '#18181b';
    ctx.font = '700 15px Georgia, "Instrument Serif", serif';
    ctx.fillText('MODENA · 10000 RPM', cx, cy - r * 0.31);

    ctx.fillStyle = 'rgba(24, 24, 27, 0.72)';
    ctx.font = '600 11px "JetBrains Mono", monospace';
    ctx.fillText('GIRI / MIN × 1000', cx, cy - r * 0.21);

    // Recessed lower black digital gear LCD bezel inside yellow dial
    const gearW = 112;
    const gearH = 82;
    const gearX = cx - gearW / 2;
    const gearY = cy + r * 0.32;
    ctx.fillStyle = '#09090b';
    ctx.beginPath();
    ctx.roundRect(gearX, gearY, gearW, gearH, 12);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    ctx.fillStyle = '#a1a1aa';
    ctx.font = '600 10px "JetBrains Mono", monospace';
    ctx.fillText('GEAR', cx, gearY + 14);
    ctx.restore();

    // Subtle domed sapphire glass reflection
    drawSapphireGlassReflection(ctx, cx, cy, r, isNight ? 0.14 : 0.22);
  },

  renderDynamic(ctx: CanvasRenderingContext2D, vp: RenderViewport, state: TelemetryState): void {
    const isNight = state.nightMode;
    const layout = getLayout(vp);
    const ign = Math.max(0.15, state.ignition);
    const { cx, cy, r } = layout;

    // 1. Top 5 F1 Track Shift LEDs (6500 -> 8500 sequential, >8500 high-freq strobe!)
    const isOverRedline = state.rpm >= REDLINE_RPM;
    // ~14Hz synchronous high-frequency strobe when exceeding 8500 RPM
    const strobeOn = Math.sin(state.elapsedSec * Math.PI * 28) > -0.15;

    ctx.save();
    for (let i = 0; i < 5; i++) {
      const lx = cx + (i - 2) * layout.ledSpacing;
      let lit = false;
      if (isOverRedline) {
        lit = strobeOn;
      } else if (state.rpm >= SHIFT_LED_THRESHOLDS[i]) {
        lit = true;
      }
      // Also briefly test-light during ignition sweep
      if (state.ignition < 0.95 && state.rpm > 5000) {
        lit = true;
      }

      if (lit) {
        // Authentic Maranello track crimson shift LEDs (1-2 warm red-amber, 3-5 pure blazing red, over-redline hot red-white)
        const baseColor = isOverRedline
          ? '#ff1e27'
          : i < 2
            ? '#f97316'
            : '#ef4444';
        const coreColor = isOverRedline ? '#ffffff' : i < 2 ? '#fef08a' : '#fecaca';

        ctx.save();
        ctx.shadowColor = baseColor;
        ctx.shadowBlur = isNight ? (isOverRedline ? 34 : 24) : 14;

        const lg = ctx.createRadialGradient(lx, layout.ledY, 1, lx, layout.ledY, layout.ledR);
        lg.addColorStop(0, coreColor);
        lg.addColorStop(0.55, baseColor);
        lg.addColorStop(1, '#991b1b');
        ctx.beginPath();
        ctx.arc(lx, layout.ledY, layout.ledR, 0, Math.PI * 2);
        ctx.fillStyle = lg;
        ctx.fill();

        // Ambient halo splash onto surrounding carbon brow
        if (isNight) {
          const splash = ctx.createRadialGradient(lx, layout.ledY, layout.ledR, lx, layout.ledY, layout.ledR * 2.8);
          splash.addColorStop(0, isOverRedline ? 'rgba(255,30,39,0.42)' : 'rgba(239,68,68,0.25)');
          splash.addColorStop(1, 'rgba(239,68,68,0)');
          ctx.fillStyle = splash;
          ctx.beginPath();
          ctx.arc(lx, layout.ledY, layout.ledR * 2.8, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }
    ctx.restore();

    // 2. Left TFT Wing Display
    if (layout.isWide) {
      drawCenterStage(
        ctx,
        layout.leftBox.x + 10,
        layout.leftBox.y + 10,
        layout.leftBox.w - 20,
        layout.leftBox.h - 20,
        state,
        '#facc15',
        {
          styleVariant: 'sport',
          feather: false,
          borderRadius: 16,
        }
      );
    } else {
      // Gallery mode: Left VDA / Manettino Track Telemetry TFT
      const lb = layout.leftBox;
      const lCx = lb.x + lb.w / 2;
      ctx.save();
      ctx.globalAlpha = ign;

      // Mode pill
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.roundRect(lCx - 64, lb.y + 34, 128, 30, 6);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 14px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('RACE MODE', lCx, lb.y + 49);

      // Telemetry rows: Oil Temp, Oil Pressure, Coolant, Fuel
      const oilTemp = Math.round(92 + state.throttle * 14 + (state.rpm / 10000) * 8);
      const oilPress = (2.1 + (state.rpm / 10000) * 4.4).toFixed(1);
      const rows: readonly { label: string; value: string; pct: number; color: string }[] = [
        { label: 'OIL TEMP', value: `${oilTemp} °C`, pct: Math.min(1, (oilTemp - 60) / 80), color: '#facc15' },
        { label: 'OIL PRESS', value: `${oilPress} BAR`, pct: Math.min(1, Number(oilPress) / 7), color: '#22c55e' },
        {
          label: 'WATER TEMP',
          value: `${Math.round(state.coolantTempC)} °C`,
          pct: Math.min(1, (state.coolantTempC - 60) / 60),
          color: state.coolantTempC > 104 ? '#ef4444' : '#38bdf8',
        },
        {
          label: 'FUEL LEVEL',
          value: `${Math.round(state.fuelPct * 100)} %`,
          pct: state.fuelPct,
          color: state.fuelPct < 0.2 ? '#ef4444' : '#facc15',
        },
      ];

      const rowX = lb.x + 34;
      const rowW = lb.w - 68;
      rows.forEach((row, idx) => {
        const ry = lb.y + 114 + idx * 78;
        ctx.textAlign = 'left';
        ctx.fillStyle = '#94a3b8';
        ctx.font = '600 12px "JetBrains Mono", monospace';
        ctx.fillText(row.label, rowX, ry);

        ctx.textAlign = 'right';
        ctx.fillStyle = '#f8fafc';
        ctx.font = '700 16px "JetBrains Mono", monospace';
        ctx.fillText(row.value, rowX + rowW, ry);

        // Segmented track bar
        const segs = 14;
        const segGap = 4;
        const segW = (rowW - (segs - 1) * segGap) / segs;
        const litSegs = Math.round(row.pct * segs);
        for (let s = 0; s < segs; s++) {
          ctx.fillStyle = s < litSegs ? row.color : 'rgba(255,255,255,0.09)';
          ctx.beginPath();
          ctx.roundRect(rowX + s * (segW + segGap), ry + 16, segW, 10, 2);
          ctx.fill();
        }
      });

      // Bottom VDA status footer
      ctx.textAlign = 'center';
      ctx.fillStyle = '#22c55e';
      ctx.font = '600 12px "JetBrains Mono", monospace';
      ctx.fillText('VDA · OPTIMAL GRIP', lCx, lb.y + lb.h - 36);
      ctx.restore();
    }

    // 3. Right TFT Wing Display (Digital Racing Speedometer + Throttle Bar)
    {
      const rb = layout.rightBox;
      const rCx = rb.x + rb.w / 2;
      ctx.save();
      ctx.globalAlpha = ign;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      ctx.fillStyle = '#facc15';
      ctx.font = '700 13px "JetBrains Mono", monospace';
      ctx.fillText('DIGITAL TELEMETRY · SPEED', rCx, rb.y + 46);

      // Oversized italic speed numeral
      ctx.fillStyle = '#ffffff';
      if (isNight) {
        ctx.shadowColor = 'rgba(255,255,255,0.22)';
        ctx.shadowBlur = 16;
      }
      ctx.font = `italic 800 ${layout.isWide ? 136 : 112}px Inter, -apple-system, sans-serif`;
      ctx.fillText(String(Math.round(state.speedKmh)), rCx, rb.y + rb.h * 0.44);
      ctx.shadowBlur = 0;

      ctx.fillStyle = '#facc15';
      ctx.font = '700 20px "JetBrains Mono", monospace';
      ctx.fillText('KM / H', rCx, rb.y + rb.h * 0.62);

      // Live RPM digital mirror + Throttle load bar
      const barW = rb.w - 76;
      const barX = rCx - barW / 2;
      const barY = rb.y + rb.h - 104;

      ctx.textAlign = 'left';
      ctx.fillStyle = '#94a3b8';
      ctx.font = '600 12px "JetBrains Mono", monospace';
      ctx.fillText('THROTTLE', barX, barY - 12);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#f8fafc';
      ctx.fillText(`${Math.round(state.throttle * 100)}%`, barX + barW, barY - 12);

      ctx.fillStyle = 'rgba(255,255,255,0.1)';
      ctx.beginPath();
      ctx.roundRect(barX, barY, barW, 10, 5);
      ctx.fill();

      const tGrad = ctx.createLinearGradient(barX, 0, barX + barW, 0);
      tGrad.addColorStop(0, '#facc15');
      tGrad.addColorStop(0.75, '#f97316');
      tGrad.addColorStop(1, '#ef4444');
      ctx.fillStyle = tGrad;
      ctx.beginPath();
      ctx.roundRect(barX, barY, barW * state.throttle, 10, 5);
      ctx.fill();

      ctx.textAlign = 'center';
      ctx.fillStyle = '#94a3b8';
      ctx.font = '600 13px "JetBrains Mono", monospace';
      ctx.fillText(`${Math.round(state.rpm)} RPM  ·  MAX 10000`, rCx, rb.y + rb.h - 44);
      ctx.restore();
    }

    // 4. Digital Gear readout inside central yellow tach lower LCD window
    ctx.save();
    ctx.globalAlpha = ign;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const gearY = cy + r * 0.32 + 52;
    ctx.fillStyle = isOverRedline && strobeOn ? '#ef4444' : '#ffffff';
    if (isNight) {
      ctx.shadowColor = isOverRedline ? 'rgba(239,68,68,0.85)' : 'rgba(255,255,255,0.35)';
      ctx.shadowBlur = 12;
    }
    ctx.font = 'italic 800 54px Inter, -apple-system, sans-serif';
    ctx.fillText(state.gear, cx, gearY);
    ctx.restore();

    // 5. High-contrast crimson tachometer needle
    const rpmNorm = Math.max(0, Math.min(1.01, state.rpm / (MAX_RPM_K * 1000)));
    const needleAngle = START_ANGLE + rpmNorm * (END_ANGLE - START_ANGLE);

    drawNeedle(ctx, cx, cy, r - 18, 52, needleAngle, {
      colorTop: '#ef4444',
      colorBottom: '#7f1d1d',
      glowColor: isNight ? 'rgba(220, 38, 38, 0.55)' : null,
      glowBlur: isOverRedline ? 22 : 14,
      hubRadius: 27,
      hubColorLight: '#52525b',
      hubColorDark: '#09090b',
      halfWidth: 6.2,
      shadowOffsetX: 5,
      shadowOffsetY: 8,
    });

    // Center brushed aluminum hub ring
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, 17, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.32)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.restore();

    if (layout.isWide) {
      drawMuseumChromeBar(ctx, vp, state, {
        accentColor: '#facc15',
        title: 'FERRARI GIALLO MODENA · 10000 RPM',
        nightMode: isNight,
      });
    }
  },
};
