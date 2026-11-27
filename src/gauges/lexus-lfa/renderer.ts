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

const START_ANGLE = (132 * Math.PI) / 180;
const END_ANGLE = (392 * Math.PI) / 180;
const MAX_RPM_K = 10;
const REDLINE_RPM = 9000;

interface LfaLayout {
  baseCx: number;
  slideDist: number;
  cy: number;
  r: number;
  railTopY: number;
  railBotY: number;
  railLeft: number;
  railRight: number;
  panel: { x: number; y: number; w: number; h: number };
  isWide: boolean;
}

function getLayout(vp: RenderViewport): LfaLayout {
  if (vp.aspectMode === 'cockpit-wide') {
    const cy = 372;
    const r = 236;
    return {
      baseCx: vp.width / 2,
      slideDist: 440,
      cy,
      r,
      railTopY: cy - r - 24,
      railBotY: cy + r + 24,
      railLeft: 96,
      railRight: vp.width - 96,
      panel: { x: 96, y: cy - r - 10, w: 938, h: r * 2 + 20 },
      isWide: true,
    };
  }
  const cy = 415;
  const r = 252;
  return {
    baseCx: vp.width / 2,
    slideDist: 332,
    cy,
    r,
    railTopY: cy - r - 26,
    railBotY: cy + r + 26,
    railLeft: 76,
    railRight: vp.width - 76,
    panel: { x: 76, y: cy - r - 8, w: 626, h: r * 2 + 16 },
    isWide: false,
  };
}

function drawPrecisionRails(
  ctx: CanvasRenderingContext2D,
  layout: LfaLayout,
  isNight: boolean
): void {
  const { railLeft, railRight, railTopY, railBotY } = layout;
  const railW = railRight - railLeft;

  ctx.save();
  for (const ry of [railTopY, railBotY]) {
    // Machined recessed channel
    ctx.fillStyle = isNight ? '#040508' : '#0f131b';
    ctx.fillRect(railLeft, ry - 7, railW, 14);

    // Upper & lower steel guide rods
    const rodGrad = ctx.createLinearGradient(railLeft, ry - 7, railLeft, ry + 7);
    rodGrad.addColorStop(0, isNight ? 'rgba(203,213,225,0.42)' : 'rgba(241,245,249,0.68)');
    rodGrad.addColorStop(0.35, isNight ? 'rgba(71,85,105,0.28)' : 'rgba(100,116,139,0.45)');
    rodGrad.addColorStop(0.7, 'rgba(15,23,42,0.8)');
    rodGrad.addColorStop(1, isNight ? 'rgba(148,163,184,0.34)' : 'rgba(226,232,240,0.58)');
    ctx.strokeStyle = rodGrad;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(railLeft, ry - 6);
    ctx.lineTo(railRight, ry - 6);
    ctx.moveTo(railLeft, ry + 6);
    ctx.lineTo(railRight, ry + 6);
    ctx.stroke();

    // Fine millimeter graduation ticks etched along the slide rail
    ctx.strokeStyle = isNight ? 'rgba(148,163,184,0.16)' : 'rgba(226,232,240,0.26)';
    ctx.lineWidth = 1;
    for (let x = railLeft + 20; x <= railRight - 20; x += 24) {
      const maj = (x - railLeft) % 120 === 20;
      ctx.beginPath();
      ctx.moveTo(x, ry - (maj ? 4 : 2));
      ctx.lineTo(x, ry + (maj ? 4 : 2));
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawTrackTelemetryBlade(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  state: TelemetryState,
  accent: string,
  isNight: boolean
): void {
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 16);
  ctx.fillStyle = isNight ? 'rgba(9, 13, 21, 0.94)' : 'rgba(18, 24, 34, 0.94)';
  ctx.fill();
  ctx.strokeStyle = isNight ? 'rgba(56, 189, 248, 0.28)' : 'rgba(148, 163, 184, 0.36)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  const pad = 22;
  const innerW = w - pad * 2;
  const cx = x + w / 2;

  // Header
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillStyle = accent;
  ctx.font = '700 12px "JetBrains Mono", monospace';
  ctx.fillText('LFA · V10 TELEMETRY', x + pad, y + 26);

  ctx.textAlign = 'right';
  ctx.fillStyle = state.rpm >= 7000 ? '#f59e0b' : '#22c55e';
  ctx.font = '700 11px "JetBrains Mono", monospace';
  ctx.fillText('SPORT', x + w - pad, y + 26);

  // Hairline divider
  ctx.strokeStyle = 'rgba(255,255,255,0.1)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x + pad, y + 44);
  ctx.lineTo(x + w - pad, y + 44);
  ctx.stroke();

  // Simulated live lap timer
  const lapSec = (84.2 + state.elapsedSec) % 120;
  const mins = Math.floor(lapSec / 60);
  const secs = (lapSec % 60).toFixed(2).padStart(5, '0');
  ctx.textAlign = 'left';
  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 10px "JetBrains Mono", monospace';
  ctx.fillText('LAP TIME · FUJI SPEEDWAY', x + pad, y + 66);

  ctx.fillStyle = '#f8fafc';
  ctx.font = '700 26px "JetBrains Mono", monospace';
  ctx.fillText(`0${mins}:${secs}`, x + pad, y + 94);

  // Oil pressure & oil temperature twin bars
  const oilBar = 1.9 + (state.rpm / 10000) * 4.8;
  const oilTemp = Math.round(90 + state.throttle * 15 + (state.rpm / 10000) * 10);

  const drawBarMetric = (by: number, label: string, valText: string, norm: number, color: string) => {
    ctx.textAlign = 'left';
    ctx.fillStyle = '#94a3b8';
    ctx.font = '600 10px "JetBrains Mono", monospace';
    ctx.fillText(label, x + pad, by);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#f8fafc';
    ctx.font = '700 13px "JetBrains Mono", monospace';
    ctx.fillText(valText, x + w - pad, by);

    ctx.fillStyle = 'rgba(255,255,255,0.09)';
    ctx.beginPath();
    ctx.roundRect(x + pad, by + 11, innerW, 7, 3.5);
    ctx.fill();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(x + pad, by + 11, innerW * Math.max(0, Math.min(1, norm)), 7, 3.5);
    ctx.fill();
  };

  drawBarMetric(y + 132, 'OIL PRESSURE', `${oilBar.toFixed(1)} BAR`, oilBar / 7.2, accent);
  drawBarMetric(y + 174, 'OIL TEMP', `${oilTemp} °C`, (oilTemp - 60) / 80, oilTemp > 118 ? '#ef4444' : '#f59e0b');
  drawBarMetric(
    y + 216,
    'COOLANT',
    `${Math.round(state.coolantTempC)} °C`,
    (state.coolantTempC - 60) / 60,
    state.coolantTempC > 105 ? '#ef4444' : '#38bdf8'
  );

  // 4-corner Tire Temperature & Pressure chassis schematic
  const tireTop = y + 266;
  ctx.textAlign = 'left';
  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 10px "JetBrains Mono", monospace';
  ctx.fillText('TIRE TEMP / PRESS', x + pad, tireTop);

  const loadHeat = Math.round(state.speedKmh * 0.06 + state.throttle * 6);
  const tires: readonly { dx: number; dy: number; temp: number; psi: string }[] = [
    { dx: -44, dy: 0, temp: 76 + loadHeat, psi: '2.3' },
    { dx: 44, dy: 0, temp: 77 + loadHeat, psi: '2.3' },
    { dx: -44, dy: 58, temp: 81 + loadHeat, psi: '2.4' },
    { dx: 44, dy: 58, temp: 82 + loadHeat, psi: '2.4' },
  ];

  // Center chassis spine
  ctx.strokeStyle = 'rgba(148,163,184,0.3)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx, tireTop + 26);
  ctx.lineTo(cx, tireTop + 84);
  ctx.moveTo(cx - 28, tireTop + 34);
  ctx.lineTo(cx + 28, tireTop + 34);
  ctx.moveTo(cx - 28, tireTop + 84);
  ctx.lineTo(cx + 28, tireTop + 84);
  ctx.stroke();

  tires.forEach((t) => {
    const tx = cx + t.dx;
    const ty = tireTop + 34 + t.dy;
    const col = t.temp > 92 ? '#ef4444' : t.temp > 82 ? '#f59e0b' : '#22c55e';
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    ctx.beginPath();
    ctx.roundRect(tx - 26, ty - 16, 52, 34, 6);
    ctx.fill();
    ctx.strokeStyle = col;
    ctx.lineWidth = 1.4;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#f8fafc';
    ctx.font = '700 11px "JetBrains Mono", monospace';
    ctx.fillText(`${t.temp}°C`, tx, ty - 4);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '500 9px "JetBrains Mono", monospace';
    ctx.fillText(`${t.psi}b`, tx, ty + 9);
  });

  // Bottom G-Force longitudinal readout
  const gLon = (state.throttle * 0.92 - (state.throttle < 0.05 && state.speedKmh > 10 ? 0.25 : 0)).toFixed(2);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 11px "JetBrains Mono", monospace';
  ctx.fillText(`LONGITUDINAL G  ${Number(gLon) >= 0 ? '+' : ''}${gLon}G`, cx, y + h - 22);

  ctx.restore();
}

function drawGalleryExpandedPanel(
  ctx: CanvasRenderingContext2D,
  panel: { x: number; y: number; w: number; h: number },
  state: TelemetryState,
  accent: string,
  isNight: boolean
): void {
  // Split gallery revealed left panel into G-Force/Torque Scope + Track Telemetry Blade
  const leftW = Math.round(panel.w * 0.48);
  const rightW = panel.w - leftW - 14;

  // Left sub-card: Live G-Meter & V10 Power Curve Scope
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(panel.x, panel.y, leftW, panel.h, 16);
  ctx.fillStyle = isNight ? 'rgba(9, 13, 21, 0.94)' : 'rgba(18, 24, 34, 0.94)';
  ctx.fill();
  ctx.strokeStyle = isNight ? 'rgba(56, 189, 248, 0.28)' : 'rgba(148, 163, 184, 0.36)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  const gCx = panel.x + leftW / 2;
  const gCy = panel.y + 165;
  const gR = 92;

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = accent;
  ctx.font = '700 12px "JetBrains Mono", monospace';
  ctx.fillText('G-FORCE · TRACK SCOPE', gCx, panel.y + 28);

  // Concentric G-force radar rings
  for (const frac of [0.33, 0.66, 1]) {
    ctx.beginPath();
    ctx.arc(gCx, gCy, gR * frac, 0, Math.PI * 2);
    ctx.strokeStyle = frac === 1 ? 'rgba(148,163,184,0.32)' : 'rgba(148,163,184,0.16)';
    ctx.lineWidth = 1.1;
    ctx.stroke();
  }
  // Crosshair
  ctx.beginPath();
  ctx.moveTo(gCx - gR, gCy);
  ctx.lineTo(gCx + gR, gCy);
  ctx.moveTo(gCx, gCy - gR);
  ctx.lineTo(gCx, gCy + gR);
  ctx.strokeStyle = 'rgba(148,163,184,0.18)';
  ctx.stroke();

  // Animated G vector ball responding to throttle & subtle lateral corner sway
  const latG = Math.sin(state.elapsedSec * 1.1) * Math.min(0.45, state.speedKmh / 420);
  const lonG = state.throttle * 0.78 - (state.throttle < 0.05 && state.speedKmh > 12 ? 0.24 : 0);
  const gx = gCx + latG * gR * 0.85;
  const gy = gCy + lonG * gR * 0.85;

  ctx.save();
  ctx.shadowColor = accent;
  ctx.shadowBlur = 16;
  ctx.beginPath();
  ctx.arc(gx, gy, 8.5, 0, Math.PI * 2);
  ctx.fillStyle = accent;
  ctx.fill();
  ctx.restore();

  ctx.beginPath();
  ctx.arc(gx, gy, 3.5, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();

  // Lower V10 Intake / Acoustic Telemetry Bars
  const specTop = panel.y + 300;
  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 11px "JetBrains Mono", monospace';
  ctx.fillText('1LR-GUE · 4.8L V10 OUTPUT', gCx, specTop);

  const estKw = Math.round((state.rpm / 9000) * (0.25 + state.throttle * 0.75) * 412);
  ctx.fillStyle = '#f8fafc';
  ctx.font = '700 38px "JetBrains Mono", monospace';
  ctx.fillText(`${estKw}`, gCx - 22, specTop + 44);
  ctx.fillStyle = accent;
  ctx.font = '700 14px "JetBrains Mono", monospace';
  ctx.fillText('kW', gCx + 42, specTop + 48);

  // Harmonic bar visual
  const bars = 16;
  const spanW = leftW - 48;
  const bw = 7;
  const gap = (spanW - bars * bw) / (bars - 1);
  const baseY = panel.y + panel.h - 40;
  const energy = Math.min(1, state.rpm / 9200);
  for (let i = 0; i < bars; i++) {
    const t = i / (bars - 1);
    const wave =
      0.22 + 0.78 * Math.pow(Math.sin(t * Math.PI), 0.7) * energy * (0.85 + 0.15 * Math.sin(state.elapsedSec * 9 + i));
    const bh = Math.max(5, wave * 56);
    ctx.fillStyle = t > 0.78 && energy > 0.82 ? '#ef4444' : t <= energy ? accent : 'rgba(255,255,255,0.08)';
    ctx.beginPath();
    ctx.roundRect(panel.x + 24 + i * (bw + gap), baseY - bh, bw, bh, 3);
    ctx.fill();
  }
  ctx.restore();

  // Right sub-card: Track Telemetry Blade
  drawTrackTelemetryBlade(
    ctx,
    panel.x + leftW + 14,
    panel.y,
    rightW,
    panel.h,
    state,
    accent,
    isNight
  );
}

function drawDormantSideWings(
  ctx: CanvasRenderingContext2D,
  layout: LfaLayout,
  state: TelemetryState,
  accent: string,
  alpha: number
): void {
  if (alpha <= 0.02) return;
  const wingW = layout.isWide ? 240 : 186;
  const wingH = 264;
  const wy = layout.cy - wingH / 2;
  const leftX = layout.baseCx - layout.r - wingW - 58;
  const rightX = layout.baseCx + layout.r + 58;

  ctx.save();
  ctx.globalAlpha = alpha * Math.max(0.2, state.ignition);

  // Left wing: Water temp & Oil temp vertical bars
  const tempNorm = Math.max(0, Math.min(1, (state.coolantTempC - 60) / 60));
  const oilNorm = Math.max(0, Math.min(1, (90 + state.throttle * 18 - 60) / 80));

  ctx.fillStyle = 'rgba(10, 14, 22, 0.72)';
  ctx.beginPath();
  ctx.roundRect(leftX, wy, wingW, wingH, 14);
  ctx.fill();
  ctx.strokeStyle = 'rgba(148,163,184,0.22)';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  const drawVerticalSegBar = (bx: number, label: string, norm: number, col: string) => {
    const segs = 12;
    const sh = 9;
    const gap = 5;
    const startY = wy + wingH - 42;
    for (let i = 0; i < segs; i++) {
      const lit = i < Math.round(norm * segs);
      ctx.fillStyle = lit ? col : 'rgba(255,255,255,0.09)';
      ctx.beginPath();
      ctx.roundRect(bx - 14, startY - i * (sh + gap), 28, sh, 2);
      ctx.fill();
    }
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#94a3b8';
    ctx.font = '600 11px "JetBrains Mono", monospace';
    ctx.fillText(label, bx, wy + wingH - 18);
  };

  drawVerticalSegBar(leftX + wingW * 0.34, 'TEMP', tempNorm, tempNorm > 0.8 ? '#ef4444' : accent);
  drawVerticalSegBar(leftX + wingW * 0.68, 'OIL', oilNorm, '#f59e0b');

  // Right wing: Fuel bar & V10 Drive mode / Odometer
  ctx.fillStyle = 'rgba(10, 14, 22, 0.72)';
  ctx.beginPath();
  ctx.roundRect(rightX, wy, wingW, wingH, 14);
  ctx.fill();
  ctx.strokeStyle = 'rgba(148,163,184,0.22)';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  drawVerticalSegBar(
    rightX + wingW * 0.34,
    'FUEL',
    state.fuelPct,
    state.fuelPct < 0.2 ? '#ef4444' : '#f8fafc'
  );

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = accent;
  ctx.font = '700 13px "JetBrains Mono", monospace';
  ctx.fillText('SPORT', rightX + wingW * 0.72, wy + 56);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 10px "JetBrains Mono", monospace';
  ctx.fillText('V10 MODE', rightX + wingW * 0.72, wy + 76);

  ctx.fillStyle = '#f8fafc';
  ctx.font = '700 15px "JetBrains Mono", monospace';
  ctx.fillText('004,892', rightX + wingW * 0.72, wy + wingH - 54);
  ctx.fillStyle = '#64748b';
  ctx.font = '500 10px "JetBrains Mono", monospace';
  ctx.fillText('ODO KM', rightX + wingW * 0.72, wy + wingH - 34);

  ctx.restore();
}

export const lexusLfaRenderer: GaugeRenderer = {
  renderStatic(ctx: CanvasRenderingContext2D, vp: RenderViewport, state: TelemetryState): void {
    const isNight = state.nightMode;
    const layout = getLayout(vp);

    // 1. Brushed dark-titanium architectural cockpit background
    const bg = ctx.createLinearGradient(0, 0, 0, vp.height);
    if (isNight) {
      bg.addColorStop(0, '#0c1017');
      bg.addColorStop(0.5, '#07090e');
      bg.addColorStop(1, '#030406');
    } else {
      bg.addColorStop(0, '#222834');
      bg.addColorStop(0.5, '#171b24');
      bg.addColorStop(1, '#0e1118');
    }
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, vp.width, vp.height);

    // Subtle horizontal brushed metallic texture overlay
    const brushed = getBrushedMetalPattern(ctx);
    if (brushed) {
      ctx.save();
      ctx.globalAlpha = isNight ? 0.14 : 0.24;
      ctx.fillStyle = brushed;
      ctx.fillRect(0, 0, vp.width, vp.height);
      ctx.restore();
    }

    // Center horizon vignette
    const vig = ctx.createRadialGradient(
      vp.width / 2,
      vp.height / 2,
      120,
      vp.width / 2,
      vp.height / 2,
      vp.width * 0.64
    );
    vig.addColorStop(0, 'rgba(56, 189, 248, 0.04)');
    vig.addColorStop(1, 'rgba(0, 0, 0, 0.65)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, vp.width, vp.height);

    // 2. Machined upper & lower CNC guide rails (static!)
    drawPrecisionRails(ctx, layout, isNight);

    // Subtle architectural inscription on top rail edge
    ctx.save();
    ctx.fillStyle = isNight ? 'rgba(148,163,184,0.42)' : 'rgba(226,232,240,0.58)';
    ctx.font = '600 11px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('LFA · SERVO CNC RAIL ASSEMBLY', layout.railLeft + 4, layout.railTopY - 22);
    ctx.textAlign = 'right';
    ctx.fillText('REDLINE 9000 RPM · 1LR-GUE V10', layout.railRight - 4, layout.railTopY - 22);
    ctx.restore();
  },

  renderDynamic(ctx: CanvasRenderingContext2D, vp: RenderViewport, state: TelemetryState): void {
    const isNight = state.nightMode;
    const layout = getLayout(vp);
    const p = Math.max(0, Math.min(1, state.specialProgress));
    const ign = Math.max(0.18, state.ignition);

    // Dynamic accent color transitions with V10 RPM
    const isOverRedline = state.rpm >= REDLINE_RPM;
    const isHighWarn = state.rpm >= 8200;
    const isMidWarm = state.rpm >= 6800;
    const activeAccent = isHighWarn ? '#ff2d55' : isMidWarm ? '#f59e0b' : '#38bdf8';

    // 1. Flanking minimalist wings when centered (fade out smoothly as ring slides)
    drawDormantSideWings(ctx, layout, state, activeAccent, Math.max(0, 1 - p * 1.45));

    // 2. Unfolding Left Telemetry & Center Stage Panel as specialProgress 0 -> 1
    if (p > 0.03) {
      const panelAlpha = Math.min(1, p * 1.25);
      const revealW = layout.panel.w * (0.28 + 0.72 * p);

      ctx.save();
      ctx.globalAlpha = panelAlpha * ign;
      ctx.beginPath();
      ctx.rect(layout.panel.x - 4, layout.panel.y - 4, revealW + 8, layout.panel.h + 8);
      ctx.clip();

      if (layout.isWide) {
        // Wide mode: CenterStage infotainment + dedicated LFA V10 telemetry blade
        const stageW = Math.round(layout.panel.w * 0.62);
        const bladeW = layout.panel.w - stageW - 16;

        drawCenterStage(
          ctx,
          layout.panel.x,
          layout.panel.y,
          stageW,
          layout.panel.h,
          state,
          activeAccent,
          {
            styleVariant: 'digital',
            feather: false,
            borderRadius: 16,
          }
        );
        ctx.strokeStyle = isNight ? 'rgba(148,163,184,0.32)' : 'rgba(226,232,240,0.45)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.roundRect(layout.panel.x, layout.panel.y, stageW, layout.panel.h, 16);
        ctx.stroke();

        drawTrackTelemetryBlade(
          ctx,
          layout.panel.x + stageW + 16,
          layout.panel.y,
          bladeW,
          layout.panel.h,
          state,
          activeAccent,
          isNight
        );
      } else {
        drawGalleryExpandedPanel(ctx, layout.panel, state, activeAccent, isNight);
      }
      ctx.restore();
    }

    // 3. MOVABLE CNC METAL RING (rendered smoothly in renderDynamic at 60fps!)
    const cx = layout.baseCx + p * layout.slideDist;
    const cy = layout.cy;
    const r = layout.r;

    // Molten lava-red high-rev radial aura radiating behind the CNC bezel
    const heat = Math.max(0, Math.min(1, (state.rpm - 6200) / 2800));
    if (heat > 0.02) {
      const auraR = r + 96;
      const aura = ctx.createRadialGradient(cx, cy, r * 0.55, cx, cy, auraR);
      const peakAlpha = heat * (isNight ? 0.56 : 0.34);
      aura.addColorStop(0, `rgba(255, 45, 85, ${peakAlpha.toFixed(3)})`);
      aura.addColorStop(0.55, `rgba(239, 68, 68, ${(peakAlpha * 0.48).toFixed(3)})`);
      aura.addColorStop(1, 'rgba(239, 68, 68, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(cx, cy, auraR, 0, Math.PI * 2);
      ctx.fill();
    }

    // Machined upper & lower CNC rail carriage shoes riding the guide rails
    ctx.save();
    const shoeGrad = ctx.createLinearGradient(cx - 46, 0, cx + 46, 0);
    for (const [stop, col] of METAL_TITANIUM) shoeGrad.addColorStop(stop, col);
    for (const ry of [layout.railTopY, layout.railBotY]) {
      ctx.fillStyle = shoeGrad;
      ctx.beginPath();
      ctx.roundRect(cx - 44, ry - 9, 88, 18, 4);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.34)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
    ctx.restore();

    // Primary CNC-milled metallic outer bezel
    drawBezel(ctx, cx, cy, r, 22, isNight ? METAL_LIGHT : METAL_LIGHT, {
      shadowAlpha: 0.84,
      innerRimColor: '#05070b',
      innerLipHighlight: true,
    });

    // Machined concentric bevel groove on CNC ring
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r + 11, 0, Math.PI * 2);
    ctx.strokeStyle = isNight ? 'rgba(15, 23, 42, 0.58)' : 'rgba(15, 23, 42, 0.42)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();

    // High-contrast TFT dial face inside the CNC ring
    const shiftPulse = isOverRedline && Math.sin(state.elapsedSec * Math.PI * 24) > 0;
    drawSunburst(
      ctx,
      cx,
      cy,
      r,
      shiftPulse ? '#3b0b14' : isHighWarn ? '#240c12' : '#141a26',
      '#05070b',
      null
    );

    // Sweeping luminous digital RPM energy ribbon
    const rpmNorm = Math.max(0, Math.min(1, state.rpm / (MAX_RPM_K * 1000)));
    const curAngle = START_ANGLE + rpmNorm * (END_ANGLE - START_ANGLE);

    ctx.save();
    // Unlit track backing ring
    ctx.beginPath();
    ctx.arc(cx, cy, r - 22, START_ANGLE, END_ANGLE);
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
    ctx.lineWidth = 18;
    ctx.stroke();

    // Lit luminous arc
    if (rpmNorm > 0.005) {
      ctx.shadowColor = activeAccent;
      ctx.shadowBlur = isNight ? 24 : 12;
      ctx.beginPath();
      ctx.arc(cx, cy, r - 22, START_ANGLE, curAngle);
      ctx.strokeStyle = activeAccent;
      ctx.lineWidth = 18;
      ctx.stroke();
      ctx.shadowBlur = 0;
    }
    ctx.restore();

    // Dynamic 0..10 RPM scale ticks & numerals inside the moving ring
    drawDialTicks(ctx, cx, cy, r, {
      min: 0,
      max: MAX_RPM_K,
      startAngle: START_ANGLE,
      endAngle: END_ANGLE,
      majorStep: 1,
      midStep: 0.5,
      minorStep: 0.25,
      labelStep: 1,
      redlineStart: 9,
      tickOuterOffset: 9,
      majorLength: 32,
      midLength: 21,
      minorLength: 14,
      labelRadiusOffset: 62,
      majorWidth: 3.8,
      midWidth: 2,
      minorWidth: 1.4,
      majorColor: '#f8fafc',
      minorColor: 'rgba(148, 163, 184, 0.48)',
      redlineColor: '#ff3b30',
      labelColor: '#f8fafc',
      labelFont: '700 26px "JetBrains Mono", Inter, sans-serif',
      glowColor: isNight ? activeAccent : null,
      glowBlur: 6,
    });

    // Laser-crisp digital tachometer needle
    drawNeedle(ctx, cx, cy, r - 14, 0, curAngle, {
      colorTop: '#ffffff',
      colorBottom: '#cbd5e1',
      glowColor: activeAccent,
      glowBlur: isNight ? 20 : 10,
      hubRadius: 0,
      halfWidth: 4.4,
      shadowOffsetX: 2,
      shadowOffsetY: 4,
    });

    // Central circular aperture + White/Red LFA Shift-Warning Ring
    const innerR = r * 0.46;
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, innerR, 0, Math.PI * 2);
    ctx.fillStyle = shiftPulse ? '#2a060d' : '#080b11';
    ctx.fill();

    // Signature white/red shift-warning inner halo ring
    if (isHighWarn) {
      const ringCol = shiftPulse ? '#ffffff' : '#ff2d55';
      ctx.shadowColor = ringCol;
      ctx.shadowBlur = isNight ? 24 : 12;
      ctx.strokeStyle = ringCol;
      ctx.lineWidth = isOverRedline ? 6.5 : 4.2;
      ctx.stroke();
      ctx.shadowBlur = 0;
    } else {
      ctx.strokeStyle = 'rgba(226, 232, 240, 0.34)';
      ctx.lineWidth = 2.4;
      ctx.stroke();
    }

    // Center aperture readouts: Gear + Speed + Unit
    ctx.globalAlpha = ign;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Oversized gear indicator
    ctx.fillStyle = shiftPulse ? '#ffffff' : activeAccent;
    if (isNight) {
      ctx.shadowColor = activeAccent;
      ctx.shadowBlur = 14;
    }
    ctx.font = `800 ${Math.round(innerR * 0.48)}px "JetBrains Mono", Inter, sans-serif`;
    ctx.fillText(state.gear, cx, cy - innerR * 0.42);
    ctx.shadowBlur = 0;

    // Hairline horizontal separator inside aperture
    ctx.strokeStyle = 'rgba(255,255,255,0.14)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(cx - innerR * 0.62, cy - innerR * 0.12);
    ctx.lineTo(cx + innerR * 0.62, cy - innerR * 0.12);
    ctx.stroke();

    // Tabular digital speed
    ctx.fillStyle = '#ffffff';
    ctx.font = `700 ${Math.round(innerR * 0.66)}px "JetBrains Mono", Inter, sans-serif`;
    ctx.fillText(String(Math.round(state.speedKmh)), cx, cy + innerR * 0.28);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '600 14px "JetBrains Mono", monospace';
    ctx.fillText('KM/H', cx, cy + innerR * 0.68);
    ctx.restore();

    // Subtle glass reflection over moving ring
    drawSapphireGlassReflection(ctx, cx, cy, r, isNight ? 0.1 : 0.18);

    if (layout.isWide) {
      drawMuseumChromeBar(ctx, vp, state, {
        accentColor: activeAccent,
        title: 'LEXUS LFA · MOTORIZED CNC RING',
        nightMode: isNight,
      });
    }
  },
};
