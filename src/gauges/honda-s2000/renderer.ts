import {
  drawVfdGlow,
  drawVfdSegmentDigit,
  getBrushedMetalPattern,
} from '../../engine/canvasPrimitives';
import { drawCenterStage, drawMuseumChromeBar } from '../../engine/centerStage';
import type { GaugeRenderer, RenderViewport, TelemetryState } from '../types';

const MAX_RPM = 9500;
const REDLINE_RPM = 9000;
const VTEC_RPM = 6000;
const TOTAL_SEGMENTS = 57; // 6 segments per 1000 RPM -> 0..9.5k exact!

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface S2000Layout {
  housing: Box;
  screen: Box;
  stageBox: Box | null;
  isWide: boolean;
}

interface CurveSample {
  x: number;
  y: number;
  nx: number;
  ny: number;
  angle: number;
}

function getLayout(vp: RenderViewport): S2000Layout {
  if (vp.aspectMode === 'cockpit-wide') {
    const housing: Box = { x: 64, y: 84, w: 1184, h: 556 };
    const screen: Box = {
      x: housing.x + 34,
      y: housing.y + 32,
      w: housing.w - 68,
      h: housing.h - 64,
    };
    return {
      housing,
      screen,
      stageBox: { x: 1280, y: 84, w: 576, h: 556 },
      isWide: true,
    };
  }
  const housing: Box = { x: 108, y: 112, w: 1224, h: 586 };
  const screen: Box = {
    x: housing.x + 38,
    y: housing.y + 34,
    w: housing.w - 76,
    h: housing.h - 68,
  };
  return {
    housing,
    screen,
    stageBox: null,
    isWide: false,
  };
}

/**
 * Iconic 1999 AP1 S2000 F1 tachometer ribbon spine:
 * rises steeply along the left curve (0 -> 4k), bends smoothly at 5k,
 * and charges horizontally across the top horizon (6k -> 9.5k).
 */
function sampleAp1Curve(t: number, scr: Box): CurveSample {
  const p0x = scr.x + scr.w * 0.085;
  const p0y = scr.y + scr.h * 0.72;

  const p1x = scr.x + scr.w * 0.11;
  const p1y = scr.y + scr.h * 0.16;

  const p2x = scr.x + scr.w * 0.42;
  const p2y = scr.y + scr.h * 0.15;

  const p3x = scr.x + scr.w * 0.925;
  const p3y = scr.y + scr.h * 0.21;

  const u = 1 - t;
  const x =
    u * u * u * p0x +
    3 * u * u * t * p1x +
    3 * u * t * t * p2x +
    t * t * t * p3x;
  const y =
    u * u * u * p0y +
    3 * u * u * t * p1y +
    3 * u * t * t * p2y +
    t * t * t * p3y;

  // Analytical tangent derivative
  const dx =
    3 * u * u * (p1x - p0x) +
    6 * u * t * (p2x - p1x) +
    3 * t * t * (p3x - p2x);
  const dy =
    3 * u * u * (p1y - p0y) +
    6 * u * t * (p2y - p1y) +
    3 * t * t * (p3y - p2y);

  const len = Math.hypot(dx, dy) || 1;
  // Outward normal pointing UP / LEFT-OUTWARD from the concave center
  const nx = dy / len;
  const ny = -dx / len;
  const angle = Math.atan2(dy, dx);

  return { x, y, nx, ny, angle };
}

function drawAp1HousingPath(ctx: CanvasRenderingContext2D, b: Box, chamfer = 44): void {
  // Sculpted angled F1 cockpit trapezoid visor
  ctx.beginPath();
  ctx.moveTo(b.x + chamfer * 1.4, b.y);
  ctx.lineTo(b.x + b.w - chamfer * 1.4, b.y);
  ctx.lineTo(b.x + b.w, b.y + chamfer * 1.35);
  ctx.lineTo(b.x + b.w - chamfer * 0.45, b.y + b.h - chamfer * 0.55);
  ctx.lineTo(b.x + b.w - chamfer * 1.1, b.y + b.h);
  ctx.lineTo(b.x + chamfer * 1.1, b.y + b.h);
  ctx.lineTo(b.x + chamfer * 0.45, b.y + b.h - chamfer * 0.55);
  ctx.lineTo(b.x, b.y + chamfer * 1.35);
  ctx.closePath();
}

function drawTachSegment(
  ctx: CanvasRenderingContext2D,
  sample: CurveSample,
  idx: number,
  total: number,
  fill: string,
  glowColor: string | null,
  glowRadius: number
): void {
  const frac = idx / (total - 1);
  // Signature AP1 progressive bar height: sleek low bars at 0k rising into bold F1 pillars at 9k
  const barH = 22 + Math.pow(frac, 0.85) * 32;
  const barW = 10.5 + frac * 1.8;

  ctx.save();
  ctx.translate(sample.x, sample.y);
  ctx.rotate(sample.angle);

  // Zero-blur optical phosphor bloom layers (sub-millisecond at 2x Retina DPR)
  if (glowColor && glowRadius > 0) {
    ctx.globalAlpha = 0.2;
    ctx.fillStyle = glowColor;
    ctx.beginPath();
    ctx.roundRect(-barW / 2 - glowRadius * 0.35, -barH - glowRadius * 0.35, barW + glowRadius * 0.7, barH + glowRadius * 0.7, 4.5);
    ctx.fill();

    ctx.globalAlpha = 0.42;
    ctx.beginPath();
    ctx.roundRect(-barW / 2 - 1.8, -barH - 1.8, barW + 3.6, barH + 3.6, 3.2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  // Segment grows outward along -Y (which maps to outward normal!)
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(-barW / 2, -barH, barW, barH, 2.2);
  ctx.fill();

  // Crisp hot inner highlight core on lit bars
  if (glowColor) {
    ctx.fillStyle = 'rgba(255, 250, 235, 0.32)';
    ctx.beginPath();
    ctx.roundRect(-barW * 0.28, -barH + 2, barW * 0.56, barH - 4, 1.2);
    ctx.fill();
  }
  ctx.restore();
}

function drawFuelIcon(ctx: CanvasRenderingContext2D, x: number, y: number, color: string): void {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(x - 6, y - 8, 10, 15, 1.5);
  ctx.stroke();
  ctx.fillRect(x - 4, y - 6, 6, 4);
  ctx.beginPath();
  ctx.moveTo(x + 4, y - 3);
  ctx.lineTo(x + 8, y - 1);
  ctx.lineTo(x + 8, y + 5);
  ctx.lineTo(x + 6, y + 6);
  ctx.stroke();
  ctx.restore();
}

function drawTempIcon(ctx: CanvasRenderingContext2D, x: number, y: number, color: string): void {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 1.6;
  // Thermometer stem & bulb
  ctx.beginPath();
  ctx.moveTo(x, y - 8);
  ctx.lineTo(x, y + 3);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y + 5, 3, 0, Math.PI * 2);
  ctx.fill();
  // Coolant waves
  ctx.beginPath();
  ctx.moveTo(x - 8, y + 7);
  ctx.quadraticCurveTo(x - 4, y + 4, x, y + 7);
  ctx.quadraticCurveTo(x + 4, y + 10, x + 8, y + 7);
  ctx.stroke();
  ctx.restore();
}

export const hondaS2000Renderer: GaugeRenderer = {
  renderStatic(ctx: CanvasRenderingContext2D, vp: RenderViewport, state: TelemetryState): void {
    const isNight = state.nightMode;
    const layout = getLayout(vp);
    const { housing, screen } = layout;

    // 1. Cockpit background stage
    const bg = ctx.createRadialGradient(
      vp.width / 2,
      vp.height * 0.45,
      100,
      vp.width / 2,
      vp.height / 2,
      vp.width * 0.68
    );
    if (isNight) {
      bg.addColorStop(0, '#160d09');
      bg.addColorStop(0.55, '#090707');
      bg.addColorStop(1, '#030304');
    } else {
      bg.addColorStop(0, '#2a2626');
      bg.addColorStop(0.58, '#1a1819');
      bg.addColorStop(1, '#0e0d0f');
    }
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, vp.width, vp.height);

    // 2. Outer Matte Brushed Magnesium/Anodized-Aluminum Beveled Binnacle
    ctx.save();
    // Deep drop shadow behind binnacle
    ctx.shadowColor = 'rgba(0,0,0,0.85)';
    ctx.shadowBlur = 42;
    ctx.shadowOffsetY = 16;
    drawAp1HousingPath(ctx, housing, 44);
    const shellGrad = ctx.createLinearGradient(
      housing.x,
      housing.y,
      housing.x,
      housing.y + housing.h
    );
    if (isNight) {
      shellGrad.addColorStop(0, '#2a2d34');
      shellGrad.addColorStop(0.18, '#17191e');
      shellGrad.addColorStop(0.85, '#111216');
      shellGrad.addColorStop(1, '#23262e');
    } else {
      shellGrad.addColorStop(0, '#4f5561');
      shellGrad.addColorStop(0.22, '#2d313a');
      shellGrad.addColorStop(0.82, '#1f2229');
      shellGrad.addColorStop(1, '#3b404c');
    }
    ctx.fillStyle = shellGrad;
    ctx.fill();
    ctx.restore();

    // Subtle brushed metal texture clipped to housing
    const brushed = getBrushedMetalPattern(ctx);
    if (brushed) {
      ctx.save();
      drawAp1HousingPath(ctx, housing, 44);
      ctx.clip();
      ctx.globalAlpha = isNight ? 0.14 : 0.25;
      ctx.fillStyle = brushed;
      ctx.fillRect(housing.x, housing.y, housing.w, housing.h);
      ctx.restore();
    }

    // Precision outer metallic chamfer highlight
    ctx.save();
    drawAp1HousingPath(ctx, housing, 44);
    ctx.strokeStyle = isNight ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.34)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();

    // 3. Recessed Polarized Black-Box LCD Cavity
    ctx.save();
    drawAp1HousingPath(ctx, screen, 32);
    const lcdGrad = ctx.createLinearGradient(screen.x, screen.y, screen.x, screen.y + screen.h);
    if (isNight) {
      lcdGrad.addColorStop(0, '#070505');
      lcdGrad.addColorStop(0.45, '#0b0807');
      lcdGrad.addColorStop(1, '#060505');
    } else {
      lcdGrad.addColorStop(0, '#14100f');
      lcdGrad.addColorStop(0.45, '#1b1513');
      lcdGrad.addColorStop(1, '#110e0d');
    }
    ctx.fillStyle = lcdGrad;
    ctx.fill();

    // Recessed inner cavity wall bevel
    ctx.strokeStyle = 'rgba(0,0,0,0.92)';
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.strokeStyle = isNight ? 'rgba(255, 130, 50, 0.14)' : 'rgba(255, 255, 255, 0.14)';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Clip to LCD glass cavity for static markings & ghost segments
    ctx.clip();

    // Subtle micro-grid scanline / LCD polarizer substrate texture
    ctx.fillStyle = isNight ? 'rgba(255,140,60,0.015)' : 'rgba(255,180,120,0.02)';
    for (let y = screen.y; y < screen.y + screen.h; y += 4) {
      ctx.fillRect(screen.x, y, screen.w, 1);
    }

    // 4. Unlit Ghost F1 Tachometer Segments (57 segments) + Precision 0..9 Scale
    for (let i = 0; i < TOTAL_SEGMENTS; i++) {
      const t = i / (TOTAL_SEGMENTS - 1);
      const sample = sampleAp1Curve(t, screen);
      const isRedZone = i >= 48; // 8,000 -> 9,500 RPM
      const ghostFill = isRedZone
        ? isNight
          ? 'rgba(255, 36, 36, 0.15)'
          : 'rgba(255, 48, 48, 0.22)'
        : isNight
          ? 'rgba(255, 140, 45, 0.085)'
          : 'rgba(255, 155, 65, 0.14)';
      drawTachSegment(ctx, sample, i, TOTAL_SEGMENTS, ghostFill, null, 0);
    }

    // Continuous sleek spine underline beneath the F1 rev arc + bold redline zone rail
    ctx.beginPath();
    for (let s = 0; s <= 100; s++) {
      const pt = sampleAp1Curve(s / 100, screen);
      const ux = pt.x - pt.nx * 7;
      const uy = pt.y - pt.ny * 7;
      if (s === 0) ctx.moveTo(ux, uy);
      else ctx.lineTo(ux, uy);
    }
    ctx.strokeStyle = isNight ? 'rgba(255, 154, 60, 0.42)' : 'rgba(255, 175, 95, 0.56)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Bold crimson redline bracket underline from 9,000 -> 9,500 RPM (t = 54/56 .. 1)
    ctx.beginPath();
    for (let s = 84; s <= 100; s++) {
      const pt = sampleAp1Curve(s / 100, screen);
      const ux = pt.x - pt.nx * 7;
      const uy = pt.y - pt.ny * 7;
      if (s === 84) ctx.moveTo(ux, uy);
      else ctx.lineTo(ux, uy);
    }
    ctx.strokeStyle = '#ff2424';
    ctx.lineWidth = 4.2;
    ctx.stroke();

    // Crisp numeric scale 0, 1, 2, 3, 4, 5, 6, 7, 8, 9 along the inner concave curve
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let k = 0; k <= 9; k++) {
      const segIdx = k * 6;
      const t = segIdx / (TOTAL_SEGMENTS - 1);
      const pt = sampleAp1Curve(t, screen);
      const offset = 28;
      const lx = pt.x - pt.nx * offset;
      const ly = pt.y - pt.ny * offset;

      // Short crisp tick notch connecting spine to numeral
      ctx.beginPath();
      ctx.moveTo(pt.x - pt.nx * 6, pt.y - pt.ny * 6);
      ctx.lineTo(pt.x - pt.nx * 14, pt.y - pt.ny * 14);
      ctx.strokeStyle = k >= 8 ? '#ff3333' : '#ff9f43';
      ctx.lineWidth = 2.2;
      ctx.stroke();

      ctx.fillStyle = k >= 8 ? '#ff3838' : isNight ? '#ffd29d' : '#ffe3be';
      ctx.font = '700 22px "JetBrains Mono", Inter, sans-serif';
      ctx.fillText(String(k), lx, ly);
    }

    // RPM scale unit & Tochigi heritage micro-legend
    ctx.textAlign = 'right';
    ctx.fillStyle = isNight ? 'rgba(255, 168, 88, 0.62)' : 'rgba(255, 190, 120, 0.78)';
    ctx.font = '600 12px "JetBrains Mono", monospace';
    ctx.fillText('×1000 r/min', screen.x + screen.w * 0.92, screen.y + screen.h * 0.36);

    ctx.textAlign = 'left';
    ctx.fillStyle = isNight ? 'rgba(255, 168, 88, 0.45)' : 'rgba(255, 190, 120, 0.62)';
    ctx.fillText('AP1 · F20C DIGITAL CLUSTER', screen.x + screen.w * 0.08, screen.y + screen.h * 0.91);

    // 5. Static LCD sub-panel borders & legends (Speedo unit, Odometer, Gear, Fuel, Temp)
    const speedCx = screen.x + screen.w * 0.43;
    const speedCy = screen.y + screen.h * 0.6;

    // KM/H badge right of huge 7-segment speedo
    ctx.textAlign = 'left';
    ctx.fillStyle = isNight ? '#ff9d3b' : '#ffb35c';
    ctx.font = '700 18px "JetBrains Mono", monospace';
    ctx.fillText('km/h', speedCx + 158, speedCy + 42);

    // Recessed Odometer / Trip window under speedo
    const odoW = 300;
    const odoH = 38;
    const odoX = speedCx - odoW / 2 + 12;
    const odoY = screen.y + screen.h * 0.81;
    ctx.fillStyle = 'rgba(255, 130, 35, 0.05)';
    ctx.beginPath();
    ctx.roundRect(odoX, odoY, odoW, odoH, 6);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 145, 50, 0.22)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(255, 168, 88, 0.68)';
    ctx.font = '600 12px "JetBrains Mono", monospace';
    ctx.fillText('ODO', odoX + 14, odoY + odoH / 2);
    ctx.fillStyle = isNight ? '#ffb156' : '#ffc57a';
    ctx.font = '700 16px "JetBrains Mono", monospace';
    ctx.fillText('048,290', odoX + 54, odoY + odoH / 2);

    ctx.fillStyle = 'rgba(255, 168, 88, 0.68)';
    ctx.font = '600 12px "JetBrains Mono", monospace';
    ctx.fillText('TRIP', odoX + 166, odoY + odoH / 2);
    ctx.fillStyle = isNight ? '#ffb156' : '#ffc57a';
    ctx.font = '700 16px "JetBrains Mono", monospace';
    ctx.fillText('142.8', odoX + 210, odoY + odoH / 2);

    // Right-hand Aux Telemetry Bay: Gear Window + Temp + Fuel static labels & ghost bars
    const auxX = screen.x + screen.w * 0.69;
    const auxW = screen.w * 0.23;

    // Gear Indicator recess
    const gearBoxW = 76;
    const gearBoxH = 96;
    const gearBoxX = auxX;
    const gearBoxY = screen.y + screen.h * 0.45;
    ctx.fillStyle = 'rgba(255, 120, 30, 0.05)';
    ctx.beginPath();
    ctx.roundRect(gearBoxX, gearBoxY, gearBoxW, gearBoxH, 8);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 145, 50, 0.26)';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(255, 168, 88, 0.62)';
    ctx.font = '600 10px "JetBrains Mono", monospace';
    ctx.fillText('GEAR', gearBoxX + gearBoxW / 2, gearBoxY - 11);

    // Temp & Fuel bar labels + icons
    const barX = auxX + gearBoxW + 28;
    const barW = Math.max(120, auxW - gearBoxW - 28);
    const tempY = screen.y + screen.h * 0.48;
    const fuelY = screen.y + screen.h * 0.66;

    drawTempIcon(ctx, barX + 8, tempY - 18, '#ff8e36');
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(255, 168, 88, 0.72)';
    ctx.font = '600 11px "JetBrains Mono", monospace';
    ctx.fillText('C', barX + 24, tempY - 17);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#ff4433';
    ctx.fillText('H', barX + barW, tempY - 17);

    drawFuelIcon(ctx, barX + 8, fuelY - 18, '#ff8e36');
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(255, 168, 88, 0.72)';
    ctx.fillText('E', barX + 24, fuelY - 17);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#ff9d3b';
    ctx.fillText('F', barX + barW, fuelY - 17);

    // Dormant VTEC indicator plaque frame
    const vtecX = auxX;
    const vtecY = screen.y + screen.h * 0.78;
    const vtecW = barX + barW - auxX;
    const vtecH = 38;
    ctx.fillStyle = 'rgba(255, 80, 20, 0.04)';
    ctx.beginPath();
    ctx.roundRect(vtecX, vtecY, vtecW, vtecH, 7);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 95, 35, 0.2)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Subtle glossy polarizer top diagonal reflection across glass
    const glassGrad = ctx.createLinearGradient(
      screen.x,
      screen.y,
      screen.x + screen.w * 0.55,
      screen.y + screen.h * 0.65
    );
    glassGrad.addColorStop(0, isNight ? 'rgba(255,255,255,0.055)' : 'rgba(255,255,255,0.12)');
    glassGrad.addColorStop(0.35, 'rgba(255,255,255,0.015)');
    glassGrad.addColorStop(0.5, 'rgba(255,255,255,0)');
    glassGrad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = glassGrad;
    ctx.fillRect(screen.x, screen.y, screen.w, screen.h);

    ctx.restore();

    // 6. Cockpit-wide right infotainment frame
    if (layout.stageBox) {
      const sb = layout.stageBox;
      ctx.save();
      ctx.fillStyle = isNight ? '#0a0808' : '#181414';
      ctx.beginPath();
      ctx.roundRect(sb.x, sb.y, sb.w, sb.h, 24);
      ctx.fill();
      ctx.strokeStyle = isNight ? 'rgba(255, 94, 26, 0.34)' : 'rgba(255, 255, 255, 0.24)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    }
  },

  renderDynamic(ctx: CanvasRenderingContext2D, vp: RenderViewport, state: TelemetryState): void {
    const isNight = state.nightMode;
    const layout = getLayout(vp);
    const { screen } = layout;
    const ign = Math.max(0.15, state.ignition);

    // 1. Live 57-Segment F1 Sweeping Tachometer Light Ribbon
    const litCount = Math.round(
      Math.max(0, Math.min(1, state.rpm / MAX_RPM)) * TOTAL_SEGMENTS
    );
    const isRedline = state.rpm >= REDLINE_RPM - 80;
    const redFlashOn = !isRedline || Math.sin(state.elapsedSec * Math.PI * 24) > -0.25;

    ctx.save();
    drawAp1HousingPath(ctx, screen, 32);
    ctx.clip();
    ctx.globalAlpha = ign;

    // Warm orange ambient screen glow cast onto the dark polarizer cavity when revving hard
    if (isNight && litCount > 6) {
      const revNorm = litCount / TOTAL_SEGMENTS;
      const glow = ctx.createRadialGradient(
        screen.x + screen.w * (0.25 + revNorm * 0.55),
        screen.y + screen.h * 0.22,
        20,
        screen.x + screen.w * 0.5,
        screen.y + screen.h * 0.35,
        screen.w * 0.55
      );
      const glowCol = isRedline ? '255, 36, 36' : state.rpm >= VTEC_RPM ? '255, 84, 20' : '255, 138, 30';
      glow.addColorStop(0, `rgba(${glowCol}, ${(0.14 * revNorm).toFixed(3)})`);
      glow.addColorStop(1, `rgba(${glowCol}, 0)`);
      ctx.fillStyle = glow;
      ctx.fillRect(screen.x, screen.y, screen.w, screen.h);
    }

    for (let i = 0; i < litCount; i++) {
      const t = i / (TOTAL_SEGMENTS - 1);
      const sample = sampleAp1Curve(t, screen);

      // Authentic AP1 color graduation:
      // 0..6000 (0..35): Warm cyber-amber orange
      // 6000..8000 (36..47): Blazing fiery VTEC orange-red
      // 8000..9500 (48..56): Pure scarlet racing red (flashes at redline!)
      let fill: string;
      let glowColor: string;
      if (i >= 48) {
        if (!redFlashOn) continue;
        fill = isRedline ? '#ff2a2a' : '#ff1f1f';
        glowColor = '#ff1f1f';
      } else if (i >= 36) {
        fill = '#ff5c0a';
        glowColor = '#ff5200';
      } else {
        fill = '#ff951c';
        glowColor = '#ff8811';
      }

      const blur = isNight ? (i >= 48 ? 20 : 14) : 5;
      drawTachSegment(ctx, sample, i, TOTAL_SEGMENTS, fill, glowColor, blur);
    }

    // 2. Oversized 7-Segment Amber Digital Speedometer
    const speedInt = Math.max(0, Math.min(999, Math.round(state.speedKmh)));
    const speedStr = String(speedInt).padStart(3, ' ');
    const digitW = 76;
    const digitH = 136;
    const digitGap = 24;
    const totalDigitW = digitW * 3 + digitGap * 2;
    const speedStartX = screen.x + screen.w * 0.43 - totalDigitW / 2;
    const speedTopY = screen.y + screen.h * 0.455;

    const digitCol = isNight ? '#ff9f2e' : '#ffb147';
    const digitGhost = isNight ? 'rgba(255, 145, 45, 0.085)' : 'rgba(255, 160, 65, 0.13)';

    for (let d = 0; d < 3; d++) {
      drawVfdSegmentDigit(
        ctx,
        speedStartX + d * (digitW + digitGap),
        speedTopY,
        speedStr[d],
        {
          width: digitW,
          height: digitH,
          thickness: 14,
          color: digitCol,
          ghostColor: digitGhost,
          glowIntensity: isNight ? 1.05 : 0.45,
          skewX: -0.11,
        }
      );
    }

    // 3. Right Aux Bay: Gear 7-segment + Segmented Temp & Fuel LCD Bars + VTEC Indicator
    const auxX = screen.x + screen.w * 0.69;
    const auxW = screen.w * 0.23;
    const gearBoxW = 76;
    const gearBoxY = screen.y + screen.h * 0.45;

    // 7-Segment Gear readout inside its recessed frame
    drawVfdSegmentDigit(ctx, auxX + 18, gearBoxY + 14, state.gear, {
      width: 40,
      height: 68,
      thickness: 7.5,
      color: isRedline && redFlashOn ? '#ff2a2a' : state.rpm >= VTEC_RPM ? '#ff6414' : digitCol,
      ghostColor: digitGhost,
      glowIntensity: isNight ? 0.95 : 0.4,
      skewX: -0.09,
    });

    // Horizontal Segmented Coolant Temp & Fuel LCD Bars
    const barX = auxX + gearBoxW + 28;
    const barW = Math.max(120, auxW - gearBoxW - 28);
    const tempY = screen.y + screen.h * 0.48;
    const fuelY = screen.y + screen.h * 0.66;

    const drawLcdBar = (
      bx: number,
      by: number,
      bw: number,
      norm: number,
      segs: number,
      hotTail: boolean
    ) => {
      const gap = 4;
      const sw = (bw - (segs - 1) * gap) / segs;
      const lit = Math.round(Math.max(0, Math.min(1, norm)) * segs);
      for (let i = 0; i < segs; i++) {
        const sx = bx + i * (sw + gap);
        const isHot = hotTail && i >= segs - 2;
        const isLit = i < lit;
        if (isLit) {
          const c = isHot ? '#ff2a2a' : '#ff911e';
          ctx.save();
          if (isNight) {
            ctx.shadowColor = c;
            ctx.shadowBlur = 9;
          }
          ctx.fillStyle = c;
          ctx.beginPath();
          ctx.roundRect(sx, by, sw, 20, 2);
          ctx.fill();
          ctx.restore();
        } else {
          ctx.fillStyle = isHot
            ? 'rgba(255, 42, 42, 0.14)'
            : 'rgba(255, 145, 45, 0.09)';
          ctx.beginPath();
          ctx.roundRect(sx, by, sw, 20, 2);
          ctx.fill();
        }
      }
    };

    const tempNorm = Math.max(0, Math.min(1, (state.coolantTempC - 55) / 65));
    drawLcdBar(barX, tempY, barW, tempNorm, 12, true);
    drawLcdBar(barX, fuelY, barW, state.fuelPct, 12, false);

    // 4. VTEC ENGAGED Classic High-Rev Indicator (> 6000 RPM)
    const vtecActive = state.rpm >= VTEC_RPM;
    const vtecX = auxX;
    const vtecY = screen.y + screen.h * 0.78;
    const vtecW = barX + barW - auxX;
    const vtecH = 38;

    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (vtecActive) {
      const vtecCol = isRedline ? '#ff2424' : '#ff5514';
      ctx.fillStyle = isRedline ? 'rgba(255, 36, 36, 0.22)' : 'rgba(255, 85, 20, 0.18)';
      ctx.beginPath();
      ctx.roundRect(vtecX, vtecY, vtecW, vtecH, 7);
      ctx.fill();
      ctx.strokeStyle = vtecCol;
      ctx.lineWidth = 1.8;
      ctx.stroke();

      drawVfdGlow(
        ctx,
        () => {
          ctx.fillStyle = isRedline ? '#ff5454' : '#ff8c38';
          ctx.font = '800 15px "JetBrains Mono", Inter, sans-serif';
          ctx.fillText('● VTEC ENGAGED', vtecX + vtecW / 2, vtecY + vtecH / 2);
        },
        vtecCol,
        isNight ? 1 : 0.5
      );
    } else {
      ctx.fillStyle = 'rgba(255, 130, 50, 0.22)';
      ctx.font = '700 13px "JetBrains Mono", Inter, sans-serif';
      ctx.fillText('VTEC  ·  6000 RPM', vtecX + vtecW / 2, vtecY + vtecH / 2);
    }
    ctx.restore();

    ctx.restore(); // end LCD cavity clip

    // 5. Cockpit-wide right infotainment stage & chrome bar
    if (layout.stageBox) {
      const sb = layout.stageBox;
      drawCenterStage(ctx, sb.x + 12, sb.y + 12, sb.w - 24, sb.h - 24, state, '#ff5e1a', {
        styleVariant: 'retro',
        feather: false,
        borderRadius: 16,
      });

      drawMuseumChromeBar(ctx, vp, state, {
        accentColor: isRedline ? '#ff2a2a' : '#ff5e1a',
        title: 'HONDA S2000 AP1 · 9000 RPM F1 ARC',
        nightMode: isNight,
      });
    }
  },
};
