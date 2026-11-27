import {
  METAL_TITANIUM,
  drawHexagonPath,
  getCarbonPattern,
} from '../../engine/canvasPrimitives';
import { drawCenterStage, drawMuseumChromeBar } from '../../engine/centerStage';
import type { GaugeRenderer, RenderViewport, TelemetryState } from '../types';

const START_ANGLE = (135 * Math.PI) / 180;
const END_ANGLE = (405 * Math.PI) / 180;
const SEGMENTS = 40;
const MAX_RPM = 9000;
const REDLINE_RPM = 8500;

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface LamboLayout {
  cx: number;
  cy: number;
  hexR: number;
  hexScaleX: number;
  hexScaleY: number;
  arcR: number;
  leftBox: Box;
  rightBox: Box;
  isWide: boolean;
}

function getLayout(vp: RenderViewport): LamboLayout {
  if (vp.aspectMode === 'cockpit-wide') {
    return {
      cx: vp.width / 2,
      cy: 368,
      hexR: 288,
      hexScaleX: 1.08,
      hexScaleY: 0.94,
      arcR: 204,
      leftBox: { x: 68, y: 118, w: 534, h: 492 },
      rightBox: { x: 1318, y: 118, w: 534, h: 492 },
      isWide: true,
    };
  }
  return {
    cx: vp.width / 2,
    cy: 410,
    hexR: 304,
    hexScaleX: 1.07,
    hexScaleY: 0.95,
    arcR: 216,
    leftBox: { x: 58, y: 170, w: 326, h: 480 },
    rightBox: { x: 1056, y: 170, w: 326, h: 480 },
    isWide: false,
  };
}

function drawStealthWingPath(
  ctx: CanvasRenderingContext2D,
  b: Box,
  side: 'left' | 'right',
  cut = 30
): void {
  ctx.beginPath();
  if (side === 'left') {
    ctx.moveTo(b.x + cut, b.y);
    ctx.lineTo(b.x + b.w, b.y);
    ctx.lineTo(b.x + b.w - cut * 0.7, b.y + b.h * 0.5);
    ctx.lineTo(b.x + b.w, b.y + b.h);
    ctx.lineTo(b.x + cut, b.y + b.h);
    ctx.lineTo(b.x, b.y + b.h - cut);
    ctx.lineTo(b.x, b.y + cut);
  } else {
    ctx.moveTo(b.x, b.y);
    ctx.lineTo(b.x + b.w - cut, b.y);
    ctx.lineTo(b.x + b.w, b.y + cut);
    ctx.lineTo(b.x + b.w, b.y + b.h - cut);
    ctx.lineTo(b.x + b.w - cut, b.y + b.h);
    ctx.lineTo(b.x, b.y + b.h);
    ctx.lineTo(b.x + cut * 0.7, b.y + b.h * 0.5);
  }
  ctx.closePath();
}

function drawAngularSegment(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  innerR: number,
  outerR: number,
  a1: number,
  a2: number,
  fill: string,
  glowColor: string | null,
  glowSpread: number
): void {
  const traceTrap = (inR: number, outR: number, padA: number) => {
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a1 - padA) * inR, cy + Math.sin(a1 - padA) * inR);
    ctx.lineTo(cx + Math.cos(a1 - padA) * outR, cy + Math.sin(a1 - padA) * outR);
    ctx.lineTo(cx + Math.cos(a2 + padA) * outR, cy + Math.sin(a2 + padA) * outR);
    ctx.lineTo(cx + Math.cos(a2 + padA) * inR, cy + Math.sin(a2 + padA) * inR);
    ctx.closePath();
  };

  ctx.save();
  // Fast zero-blur optical plasma bloom for 60fps Retina performance
  if (glowColor && glowSpread > 0) {
    ctx.fillStyle = glowColor;
    ctx.globalAlpha = 0.2;
    traceTrap(innerR - glowSpread * 0.35, outerR + glowSpread * 0.35, 0.012);
    ctx.fill();

    ctx.globalAlpha = 0.42;
    traceTrap(innerR - 2, outerR + 2, 0.005);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  traceTrap(innerR, outerR, 0);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.restore();
}

function drawYMotif(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  color: string,
  lineWidth = 2.4
): void {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.lineCap = 'square';
  ctx.beginPath();
  ctx.moveTo(cx, cy + size);
  ctx.lineTo(cx, cy);
  ctx.lineTo(cx - size * 0.85, cy - size * 0.75);
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + size * 0.85, cy - size * 0.75);
  ctx.stroke();
  ctx.restore();
}

export const lamborghiniHexRenderer: GaugeRenderer = {
  renderStatic(ctx: CanvasRenderingContext2D, vp: RenderViewport, state: TelemetryState): void {
    const isNight = state.nightMode;
    const layout = getLayout(vp);
    const { cx, cy, hexR, hexScaleX, hexScaleY, arcR } = layout;

    // 1. Dark woven carbon-fiber cockpit background
    const carbon = getCarbonPattern(ctx);
    ctx.fillStyle = carbon ?? '#08090c';
    ctx.fillRect(0, 0, vp.width, vp.height);

    // Stealth fighter ambient orange-obsidian radial atmosphere
    const vig = ctx.createRadialGradient(cx, cy * 0.92, 90, cx, cy, vp.width * 0.65);
    if (isNight) {
      vig.addColorStop(0, 'rgba(249, 115, 22, 0.14)');
      vig.addColorStop(0.45, 'rgba(8, 10, 14, 0.42)');
      vig.addColorStop(1, 'rgba(0, 0, 0, 0.9)');
    } else {
      vig.addColorStop(0, 'rgba(249, 115, 22, 0.08)');
      vig.addColorStop(0.55, 'rgba(20, 24, 32, 0.22)');
      vig.addColorStop(1, 'rgba(5, 7, 10, 0.72)');
    }
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, vp.width, vp.height);

    // Subtle geometric stealth facet crease lines radiating from hexagon
    ctx.save();
    ctx.strokeStyle = isNight ? 'rgba(249, 115, 22, 0.14)' : 'rgba(255, 255, 255, 0.14)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(0, cy - 190);
    ctx.lineTo(cx - hexR * hexScaleX - 18, cy - 130);
    ctx.moveTo(0, cy + 190);
    ctx.lineTo(cx - hexR * hexScaleX - 18, cy + 130);
    ctx.moveTo(vp.width, cy - 190);
    ctx.lineTo(cx + hexR * hexScaleX + 18, cy - 130);
    ctx.moveTo(vp.width, cy + 190);
    ctx.lineTo(cx + hexR * hexScaleX + 18, cy + 130);
    ctx.stroke();
    ctx.restore();

    // 2. Flanking Angular Stealth-Wing Pods
    for (const [box, side] of [
      [layout.leftBox, 'left'],
      [layout.rightBox, 'right'],
    ] as const) {
      ctx.save();
      drawStealthWingPath(ctx, box, side, 28);
      ctx.fillStyle = isNight ? 'rgba(9, 11, 16, 0.9)' : 'rgba(18, 21, 29, 0.9)';
      ctx.fill();
      ctx.strokeStyle = isNight ? 'rgba(249, 115, 22, 0.52)' : 'rgba(249, 115, 22, 0.75)';
      ctx.lineWidth = 2.2;
      ctx.stroke();

      // Inner chamfer hairline
      ctx.strokeStyle = 'rgba(255,255,255,0.08)';
      ctx.lineWidth = 1;
      ctx.strokeRect(box.x + 18, box.y + 18, box.w - 36, box.h - 36);
      ctx.restore();
    }

    // 3. Central Machined Titanium-Grey Stealth Hexagon Binnacle
    ctx.save();
    // Deep drop shadow under hexagon chassis
    ctx.shadowColor = 'rgba(0,0,0,0.88)';
    ctx.shadowBlur = 44;
    ctx.shadowOffsetY = 14;
    drawHexagonPath(ctx, cx, cy, hexR + 18, { scaleX: hexScaleX, scaleY: hexScaleY });
    const outerTi = ctx.createLinearGradient(
      cx - hexR,
      cy - hexR,
      cx + hexR,
      cy + hexR
    );
    for (const [stop, col] of METAL_TITANIUM) {
      outerTi.addColorStop(stop, col);
    }
    ctx.fillStyle = outerTi;
    ctx.fill();
    ctx.restore();

    // Machined outer titanium edge bevel + razor orange fighter perimeter accent
    ctx.save();
    drawHexagonPath(ctx, cx, cy, hexR + 18, { scaleX: hexScaleX, scaleY: hexScaleY });
    ctx.strokeStyle = isNight ? 'rgba(249, 115, 22, 0.78)' : '#f97316';
    ctx.lineWidth = 2.6;
    ctx.stroke();

    // Mid gunmetal stepped facet chamfer
    drawHexagonPath(ctx, cx, cy, hexR + 2, { scaleX: hexScaleX, scaleY: hexScaleY });
    const midGrad = ctx.createLinearGradient(cx, cy - hexR, cx, cy + hexR);
    midGrad.addColorStop(0, isNight ? '#272a33' : '#474d5c');
    midGrad.addColorStop(0.5, isNight ? '#15171e' : '#252934');
    midGrad.addColorStop(1, '#090a0e');
    ctx.fillStyle = midGrad;
    ctx.fill();
    ctx.strokeStyle = isNight ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.34)';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Inner obsidian digital chamber
    drawHexagonPath(ctx, cx, cy, hexR - 18, { scaleX: hexScaleX, scaleY: hexScaleY });
    const chamberGrad = ctx.createRadialGradient(cx, cy - 30, 18, cx, cy, hexR);
    chamberGrad.addColorStop(0, isNight ? '#141720' : '#1c202c');
    chamberGrad.addColorStop(0.7, '#090b10');
    chamberGrad.addColorStop(1, '#040507');
    ctx.fillStyle = chamberGrad;
    ctx.fill();
    ctx.strokeStyle = 'rgba(249, 115, 22, 0.25)';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.restore();

    // 4. Static 40-Segment Unlit Stealth Ghost Arc + Scale Numerals (0..9)
    const span = END_ANGLE - START_ANGLE;
    const stepA = span / SEGMENTS;
    for (let i = 0; i < SEGMENTS; i++) {
      const a1 = START_ANGLE + i * stepA;
      const a2 = a1 + stepA * 0.72;
      const isRedZone = i >= 34; // ~7650..9000 RPM
      const innerR = arcR - (isRedZone ? 14 : 10);
      const outerR = arcR + (isRedZone ? 18 : 12);
      drawAngularSegment(
        ctx,
        cx,
        cy,
        innerR,
        outerR,
        a1,
        a2,
        isRedZone ? 'rgba(255, 45, 85, 0.16)' : 'rgba(255, 255, 255, 0.085)',
        null,
        0
      );
    }

    // Crisp fighter-style italic scale numerals 0..9 inside the arc
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let k = 0; k <= 9; k++) {
      const a = START_ANGLE + (k / 9) * span;
      const nr = arcR - 36;
      const nx = cx + Math.cos(a) * nr;
      const ny = cy + Math.sin(a) * nr;
      ctx.fillStyle = k >= 8 ? '#ff385c' : isNight ? '#cbd5e1' : '#e2e8f0';
      ctx.font = 'italic 800 20px Inter, -apple-system, sans-serif';
      ctx.fillText(String(k), nx, ny);
    }

    // Geometric Y-signature top shift-light sockets (3 stealth Y chevrons, NO trademark!)
    for (let s = -1; s <= 1; s++) {
      drawYMotif(
        ctx,
        cx + s * 36,
        cy - arcR * 0.98 - 22,
        8,
        'rgba(255,255,255,0.16)',
        2.2
      );
    }

    // Center subtle hexagonal reticle around the oversized gear numeral
    drawHexagonPath(ctx, cx, cy, 114, { scaleX: 1.06, scaleY: 0.96 });
    ctx.strokeStyle = 'rgba(249, 115, 22, 0.22)';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Bottom mode badge inside hexagon
    ctx.fillStyle = '#f97316';
    ctx.font = 'italic 800 13px "JetBrains Mono", monospace';
    ctx.fillText('CORSA · V12', cx, cy + arcR * 0.72);
    ctx.restore();
  },

  renderDynamic(ctx: CanvasRenderingContext2D, vp: RenderViewport, state: TelemetryState): void {
    const isNight = state.nightMode;
    const layout = getLayout(vp);
    const { cx, cy, hexR, hexScaleX, hexScaleY, arcR } = layout;
    const ign = Math.max(0.18, state.ignition);

    const rpmNorm = Math.max(0, Math.min(1, state.rpm / MAX_RPM));
    const litCount = Math.round(rpmNorm * SEGMENTS);
    const isHighRev = state.rpm >= 7400;
    const isRedline = state.rpm >= REDLINE_RPM - 80;
    const strobeOn = Math.sin(state.elapsedSec * Math.PI * 26) > -0.2;

    // 1. High-Rev Afterburner Ambient Glow inside Hexagonal Chamber
    if (rpmNorm > 0.55) {
      const heat = (rpmNorm - 0.55) / 0.45;
      ctx.save();
      drawHexagonPath(ctx, cx, cy, hexR - 18, { scaleX: hexScaleX, scaleY: hexScaleY });
      ctx.clip();
      const burn = ctx.createRadialGradient(cx, cy, 40, cx, cy, arcR + 40);
      const col = isRedline ? '255, 36, 72' : '249, 115, 22';
      burn.addColorStop(0, `rgba(${col}, ${(heat * (isNight ? 0.24 : 0.14)).toFixed(3)})`);
      burn.addColorStop(1, `rgba(${col}, 0)`);
      ctx.fillStyle = burn;
      ctx.fillRect(cx - hexR * 1.2, cy - hexR * 1.2, hexR * 2.4, hexR * 2.4);
      ctx.restore();
    }

    // 2. 40-Segment Blazing Orange/Red Laser Vector Energy Arc
    const span = END_ANGLE - START_ANGLE;
    const stepA = span / SEGMENTS;

    ctx.save();
    ctx.globalAlpha = ign;
    for (let i = 0; i < litCount; i++) {
      const a1 = START_ANGLE + i * stepA;
      const a2 = a1 + stepA * 0.72;
      const isRedSeg = i >= 34;
      const isLeadingEdge = i >= Math.max(0, litCount - 3);

      // Leading afterburner plasma blade extends slightly further outward when revving hard!
      const boost = isLeadingEdge && isHighRev ? 6 : 0;
      const innerR = arcR - (isRedSeg ? 14 : 10);
      const outerR = arcR + (isRedSeg ? 18 : 12) + boost;

      let fill: string;
      let glow: string;
      if (isRedSeg) {
        fill = isRedline && strobeOn ? '#ff4d6d' : '#ff2448';
        glow = '#ff2448';
      } else if (i >= 26) {
        fill = '#ff5e14';
        glow = '#ff5e14';
      } else {
        fill = '#f97316';
        glow = '#f97316';
      }

      if (isLeadingEdge && isHighRev) {
        fill = isRedSeg ? '#fff1f2' : '#fed7aa';
      }

      drawAngularSegment(
        ctx,
        cx,
        cy,
        innerR,
        outerR,
        a1,
        a2,
        fill,
        glow,
        isNight ? (isLeadingEdge ? 22 : 13) : 5
      );
    }

    // Afterburner leading-edge laser blade ray at the tip of the active arc
    if (litCount > 0) {
      const leadA = START_ANGLE + (litCount / SEGMENTS) * span;
      ctx.save();
      ctx.strokeStyle = isRedline ? '#ffffff' : '#ffedd5';
      ctx.shadowColor = isRedline ? '#ff2448' : '#f97316';
      ctx.shadowBlur = isNight ? 20 : 8;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(leadA) * (arcR - 22), cy + Math.sin(leadA) * (arcR - 22));
      ctx.lineTo(cx + Math.cos(leadA) * (arcR + 28), cy + Math.sin(leadA) * (arcR + 28));
      ctx.stroke();
      ctx.restore();
    }

    // 3. Top Y-Chevron Fighter Shift Lights (ignite >= 7500, strobe >= 8500)
    const yStages = [7500, 8000, 8400];
    for (let idx = 0; idx < 3; idx++) {
      const lit = isRedline ? strobeOn : state.rpm >= yStages[idx];
      if (lit) {
        const yCol = isRedline ? '#ff2448' : idx === 2 ? '#ff3b30' : '#f97316';
        ctx.save();
        ctx.shadowColor = yCol;
        ctx.shadowBlur = isNight ? 18 : 8;
        drawYMotif(ctx, cx + (idx - 1) * 36, cy - arcR * 0.98 - 22, 8.5, yCol, 3);
        ctx.restore();
      }
    }

    // 4. Oversized Razor-Italic Central Gear + RPM Telemetry
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const gearColor = isRedline && strobeOn ? '#ff2448' : '#f97316';
    ctx.save();
    ctx.fillStyle = gearColor;
    if (isNight) {
      ctx.shadowColor = gearColor;
      ctx.shadowBlur = isRedline ? 28 : 16;
    }
    ctx.font = `italic 900 ${layout.isWide ? 124 : 134}px Inter, -apple-system, sans-serif`;
    ctx.fillText(state.gear, cx - 4, cy - 4);
    ctx.restore();

    ctx.fillStyle = '#e2e8f0';
    ctx.font = '700 20px "JetBrains Mono", monospace';
    ctx.fillText(`${Math.round(state.rpm)} RPM`, cx, cy + 88);
    ctx.restore();

    // 5. Left Stealth Wing Display
    if (layout.isWide) {
      drawCenterStage(
        ctx,
        layout.leftBox.x + 14,
        layout.leftBox.y + 14,
        layout.leftBox.w - 34,
        layout.leftBox.h - 28,
        state,
        '#f97316',
        {
          styleVariant: 'sport',
          feather: false,
          borderRadius: 14,
        }
      );
    } else {
      // Gallery mode: Left CORSA V12 Flight Telemetry Wing
      const lb = layout.leftBox;
      const lCx = lb.x + lb.w / 2 - 6;
      ctx.save();
      ctx.globalAlpha = ign;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      // Mode header bar
      ctx.fillStyle = 'rgba(249, 115, 22, 0.16)';
      ctx.beginPath();
      ctx.roundRect(lb.x + 28, lb.y + 30, lb.w - 68, 34, 4);
      ctx.fill();
      ctx.strokeStyle = '#f97316';
      ctx.lineWidth = 1.4;
      ctx.stroke();

      ctx.fillStyle = '#f97316';
      ctx.font = 'italic 800 14px "JetBrains Mono", monospace';
      ctx.fillText('ANIMA · CORSA', lCx, lb.y + 47);

      const oilTemp = Math.round(95 + state.throttle * 14 + rpmNorm * 10);
      const oilBar = (2.4 + rpmNorm * 4.5).toFixed(1);
      const metrics: readonly { label: string; value: string; pct: number; col: string }[] = [
        { label: 'OIL TEMP', value: `${oilTemp}°C`, pct: Math.min(1, (oilTemp - 60) / 80), col: '#f97316' },
        { label: 'OIL PRESS', value: `${oilBar} BAR`, pct: Math.min(1, Number(oilBar) / 7.5), col: '#fb923c' },
        {
          label: 'COOLANT',
          value: `${Math.round(state.coolantTempC)}°C`,
          pct: Math.min(1, (state.coolantTempC - 60) / 60),
          col: state.coolantTempC > 105 ? '#ff2448' : '#38bdf8',
        },
        {
          label: 'FUEL RESERVE',
          value: `${Math.round(state.fuelPct * 100)}%`,
          pct: state.fuelPct,
          col: state.fuelPct < 0.2 ? '#ff2448' : '#f8fafc',
        },
      ];

      const rx = lb.x + 28;
      const rw = lb.w - 72;
      metrics.forEach((m, idx) => {
        const my = lb.y + 114 + idx * 80;
        ctx.textAlign = 'left';
        ctx.fillStyle = '#94a3b8';
        ctx.font = '600 11px "JetBrains Mono", monospace';
        ctx.fillText(m.label, rx, my);

        ctx.textAlign = 'right';
        ctx.fillStyle = '#f8fafc';
        ctx.font = '700 15px "JetBrains Mono", monospace';
        ctx.fillText(m.value, rx + rw, my);

        // Slanted fighter parallelogram bar
        const segs = 12;
        const gap = 4;
        const sw = (rw - (segs - 1) * gap) / segs;
        const lit = Math.round(m.pct * segs);
        for (let s = 0; s < segs; s++) {
          const sx = rx + s * (sw + gap);
          ctx.beginPath();
          ctx.moveTo(sx + 4, my + 14);
          ctx.lineTo(sx + sw + 4, my + 14);
          ctx.lineTo(sx + sw, my + 26);
          ctx.lineTo(sx, my + 26);
          ctx.closePath();
          ctx.fillStyle = s < lit ? m.col : 'rgba(255,255,255,0.08)';
          ctx.fill();
        }
      });

      ctx.textAlign = 'center';
      ctx.fillStyle = '#94a3b8';
      ctx.font = '600 11px "JetBrains Mono", monospace';
      ctx.fillText('ALA AERO · ACTIVE DOWNFORCE', lCx, lb.y + lb.h - 34);
      ctx.restore();
    }

    // 6. Right Stealth Wing Display: Oversized Razor-Italic Speed + Afterburner Thrust Bar
    {
      const rb = layout.rightBox;
      const rCx = rb.x + rb.w / 2 + (layout.isWide ? 6 : 8);
      ctx.save();
      ctx.globalAlpha = ign;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      ctx.fillStyle = '#f97316';
      ctx.font = 'italic 800 14px "JetBrains Mono", monospace';
      ctx.fillText('CORSA · AIRSPEED', rCx, rb.y + 46);

      ctx.fillStyle = '#ffffff';
      if (isNight) {
        ctx.shadowColor = 'rgba(249, 115, 22, 0.28)';
        ctx.shadowBlur = 18;
      }
      ctx.font = `italic 900 ${layout.isWide ? 142 : 114}px Inter, -apple-system, sans-serif`;
      ctx.fillText(String(Math.round(state.speedKmh)), rCx - 6, rb.y + rb.h * 0.43);
      ctx.shadowBlur = 0;

      ctx.fillStyle = '#94a3b8';
      ctx.font = '700 20px "JetBrains Mono", monospace';
      ctx.fillText('KM / H', rCx, rb.y + rb.h * 0.61);

      // Slanted afterburner thrust meter
      const barW = rb.w - 86;
      const barX = rCx - barW / 2;
      const barY = rb.y + rb.h - 106;

      ctx.textAlign = 'left';
      ctx.fillStyle = '#94a3b8';
      ctx.font = '600 11px "JetBrains Mono", monospace';
      ctx.fillText('AFTERBURNER THRUST', barX, barY - 14);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#f97316';
      ctx.fillText(`${Math.round(state.throttle * 100)}%`, barX + barW, barY - 14);

      const tSegs = 16;
      const tGap = 4;
      const tSw = (barW - (tSegs - 1) * tGap) / tSegs;
      const tLit = Math.round(state.throttle * tSegs);
      for (let i = 0; i < tSegs; i++) {
        const sx = barX + i * (tSw + tGap);
        ctx.beginPath();
        ctx.moveTo(sx + 5, barY);
        ctx.lineTo(sx + tSw + 5, barY);
        ctx.lineTo(sx + tSw, barY + 14);
        ctx.lineTo(sx, barY + 14);
        ctx.closePath();
        ctx.fillStyle =
          i < tLit
            ? i >= 13
              ? '#ff2448'
              : '#f97316'
            : 'rgba(255,255,255,0.09)';
        ctx.fill();
      }

      ctx.textAlign = 'center';
      ctx.fillStyle = '#94a3b8';
      ctx.font = '600 12px "JetBrains Mono", monospace';
      ctx.fillText(`V12 · REDLINE ${REDLINE_RPM} RPM`, rCx, rb.y + rb.h - 42);
      ctx.restore();
    }

    if (layout.isWide) {
      drawMuseumChromeBar(ctx, vp, state, {
        accentColor: isRedline ? '#ff2448' : '#f97316',
        title: 'LAMBORGHINI HEXAGONAL · CORSA V12',
        nightMode: isNight,
      });
    }
  },
};
