import { drawVfdGlow, drawVfdSegmentDigit } from '../../engine/canvasPrimitives';
import { drawCenterStage, drawMuseumChromeBar } from '../../engine/centerStage';
import type { GaugeRenderer, RenderViewport, TelemetryState } from '../types';

function drawVfdNumber(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  text: string,
  digitW: number,
  digitH: number,
  gap: number,
  color: string,
  ghostColor: string,
  glowIntensity: number,
  align: 'left' | 'right' | 'center' = 'left'
): void {
  const totalW = text.length * digitW + Math.max(0, text.length - 1) * gap;
  let startX = x;
  if (align === 'right') startX = x - totalW;
  else if (align === 'center') startX = x - totalW / 2;

  for (let i = 0; i < text.length; i++) {
    drawVfdSegmentDigit(ctx, startX + i * (digitW + gap), y, text[i], {
      width: digitW,
      height: digitH,
      thickness: Math.max(3.6, digitW * 0.175),
      color,
      ghostColor,
      glowIntensity,
      skewX: -0.11,
    });
  }
}

function drawVfdPanelShell(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  borderColor: string,
  night: boolean
): void {
  ctx.save();
  // Recessed dark smoked VFD glass cavity
  ctx.fillStyle = night ? '#040807' : '#0b1815';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 8);
  ctx.fill();

  // Subtle internal phosphor electrode wire-mesh grid
  ctx.strokeStyle = night ? 'rgba(34,197,94,0.045)' : 'rgba(134,239,172,0.08)';
  ctx.lineWidth = 1;
  for (let gx = x + 16; gx < x + w; gx += 24) {
    ctx.beginPath();
    ctx.moveTo(gx, y);
    ctx.lineTo(gx, y + h);
    ctx.stroke();
  }
  for (let gy = y + 16; gy < y + h; gy += 24) {
    ctx.beginPath();
    ctx.moveTo(x, gy);
    ctx.lineTo(x + w, gy);
    ctx.stroke();
  }

  // Crisp double-line retro technical frame
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 8);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255,255,255,0.06)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(x + 5, y + 5, w - 10, h - 10, 5);
  ctx.stroke();
  ctx.restore();
}

export const renderer: GaugeRenderer = {
  renderStatic(ctx: CanvasRenderingContext2D, vp: RenderViewport, state: TelemetryState): void {
    const { width: W, height: H, aspectMode } = vp;
    const night = state.nightMode;

    // 1984 Corvette C4 smoked polarized VFD glass housing
    ctx.fillStyle = night ? '#020405' : '#0b1413';
    ctx.fillRect(0, 0, W, H);

    // Subtle horizontal VFD raster scanlines
    ctx.fillStyle = night ? 'rgba(34,197,94,0.032)' : 'rgba(134,239,172,0.045)';
    for (let y = 0; y < H; y += 5) {
      ctx.fillRect(0, y, W, 1.5);
    }

    // Outer molded 1980s cockpit bezel frame
    ctx.save();
    ctx.strokeStyle = night ? 'rgba(34,197,94,0.22)' : 'rgba(74,222,128,0.32)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(28, 32, W - 56, H - 64, 14);
    ctx.stroke();
    ctx.restore();

    if (aspectMode === 'gallery') {
      // Three-bay authentic C4 horizontal digital cluster (Speed | Center Aux Matrix | Tachometer)
      drawVfdPanelShell(ctx, 56, 78, 496, 654, 'rgba(34,197,94,0.52)', night);
      drawVfdPanelShell(ctx, 574, 78, 292, 654, 'rgba(56,189,248,0.38)', night);
      drawVfdPanelShell(ctx, 888, 78, 496, 654, 'rgba(245,158,11,0.52)', night);

      // Static labels on Left Speed Bay
      ctx.save();
      ctx.fillStyle = '#22c55e';
      ctx.font = '700 18px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText('SPEED · VFD 1984', 82, 114);
      ctx.fillStyle = '#f59e0b';
      ctx.textAlign = 'right';
      ctx.fillText('KM / H', 526, 114);

      ctx.fillStyle = '#86efac';
      ctx.font = '600 14px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillText('0      60     120    180    240', 84, 696);

      // Static labels on Center Avionics Bay
      ctx.fillStyle = '#38bdf8';
      ctx.font = '700 15px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('SYSTEM TELEMETRY', 720, 114);

      // Static labels on Right Tach Bay
      ctx.fillStyle = '#f59e0b';
      ctx.font = '700 18px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillText('TACHOMETER · X100', 914, 114);
      ctx.fillStyle = '#fcd34d';
      ctx.font = '600 14px "JetBrains Mono", monospace';
      ctx.fillText('1    2    3    4    5    6    7', 918, 696);
      ctx.restore();
    } else {
      // 1920x720 Cockpit-Wide: Left VFD Speed Bay | Center VFD-Framed Stage | Right VFD Tach Bay
      drawVfdPanelShell(ctx, 52, 74, 596, 572, 'rgba(34,197,94,0.52)', night);
      drawVfdPanelShell(ctx, 672, 74, 576, 572, 'rgba(34,197,94,0.55)', night);
      drawVfdPanelShell(ctx, 1272, 74, 596, 572, 'rgba(245,158,11,0.52)', night);

      ctx.save();
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#22c55e';
      ctx.font = '700 19px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillText('SPEED · VFD 1984', 80, 112);
      ctx.fillStyle = '#f59e0b';
      ctx.textAlign = 'right';
      ctx.fillText('KM / H', 620, 112);

      ctx.fillStyle = '#86efac';
      ctx.font = '600 15px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillText('0        60       120      180      240', 82, 616);

      ctx.fillStyle = '#f59e0b';
      ctx.font = '700 19px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillText('TACHOMETER · X100', 1300, 112);

      ctx.fillStyle = '#fcd34d';
      ctx.font = '600 15px "JetBrains Mono", monospace';
      ctx.fillText('1     2     3     4     5     6     7', 1302, 616);
      ctx.restore();
    }
  },

  renderDynamic(ctx: CanvasRenderingContext2D, vp: RenderViewport, state: TelemetryState): void {
    const { aspectMode } = vp;
    const night = state.nightMode;
    // Ultra-subtle vintage high-voltage VFD filament micro-shimmer
    const shimmer = 0.965 + 0.035 * Math.sin(state.elapsedSec * 46) * Math.cos(state.elapsedSec * 19);
    const glowMul = (night ? 1.05 : 0.72) * shimmer * (0.3 + 0.7 * state.ignition);
    const ghostGreen = night ? 'rgba(52,245,168,0.08)' : 'rgba(134,239,172,0.16)';
    const ghostAmber = night ? 'rgba(251,191,36,0.08)' : 'rgba(253,224,71,0.16)';

    const spdRatio = Math.max(0, Math.min(1, state.speedKmh / 260));
    const rpmRatio = Math.max(0, Math.min(1, state.rpm / 7000));
    const oilPsi = Math.round(32 + (state.rpm / 7000) * 44);
    const volts = (13.8 + Math.sin(state.elapsedSec * 1.6) * 0.12 + state.throttle * 0.3).toFixed(1);

    const drawSpeedBarGraph = (baseX: number, baseY: number, bars: number, barW: number, gap: number, maxBarH: number) => {
      for (let i = 0; i < bars; i++) {
        const t = i / (bars - 1);
        const colH = 38 + Math.pow(t, 1.48) * maxBarH;
        const on = t <= spdRatio && state.speedKmh > 0.5;
        const x = baseX + i * (barW + gap);
        const col = on ? (t > 0.7 ? '#f59e0b' : '#22c55e') : ghostGreen;

        ctx.save();
        if (on) {
          ctx.shadowColor = col;
          ctx.shadowBlur = 11 * glowMul;
        }
        ctx.fillStyle = col;
        for (let seg = 0; seg < colH; seg += 11) {
          ctx.fillRect(x, baseY - seg - 7, barW, 7);
        }
        ctx.restore();
      }
    };

    const drawRpmBarGraph = (baseX: number, baseY: number, bars: number, barW: number, gap: number, maxBarH: number) => {
      for (let i = 0; i < bars; i++) {
        const t = i / (bars - 1);
        const colH = 44 + Math.sin(t * Math.PI * 0.54) * maxBarH;
        const on = t <= rpmRatio && state.rpm > 100;
        const x = baseX + i * (barW + gap);
        const col = !on
          ? ghostAmber
          : t > 0.82
            ? '#ef4444'
            : t > 0.54
              ? '#f59e0b'
              : '#22c55e';

        ctx.save();
        if (on) {
          ctx.shadowColor = col;
          ctx.shadowBlur = 11 * glowMul;
        }
        ctx.fillStyle = col;
        for (let seg = 0; seg < colH; seg += 11) {
          ctx.fillRect(x, baseY - seg - 7, barW, 7);
        }
        ctx.restore();
      }
    };

    if (aspectMode === 'gallery') {
      // Left Speed VFD Module
      const spdStr = String(Math.round(state.speedKmh)).padStart(3, ' ');
      drawVfdNumber(ctx, 94, 168, spdStr, 56, 102, 16, '#34f5a8', ghostGreen, glowMul, 'left');
      drawSpeedBarGraph(82, 668, 22, 14, 6.8, 345);

      // Right Tachometer VFD Module
      const rpmStr = String(Math.round(state.rpm)).padStart(4, ' ');
      const rpmColor = state.rpm >= 6000 ? '#ff4d4f' : '#fbbf24';
      drawVfdNumber(ctx, 1354, 168, rpmStr, 46, 86, 14, rpmColor, ghostAmber, glowMul, 'right');

      ctx.save();
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = state.rpm >= 6000 ? '#ff4d4f' : '#fbbf24';
      ctx.font = '700 16px "JetBrains Mono", monospace';
      ctx.fillText(
        state.gear === 'P' ? 'PARK' : `OVERDRIVE · G${state.gear}`,
        1358,
        114
      );
      ctx.restore();

      drawRpmBarGraph(916, 668, 22, 14, 6.8, 335);

      // Center Avionics Telemetry Matrix (Gear, Oil PSI, Volts, Coolant, Fuel Bar)
      ctx.save();
      const cx = 720;

      // Giant glowing Gear box
      ctx.strokeStyle = 'rgba(56,189,248,0.45)';
      ctx.lineWidth = 1.4;
      ctx.strokeRect(610, 150, 220, 118);
      ctx.fillStyle = '#38bdf8';
      ctx.font = '600 13px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('TRANS · GEAR', cx, 172);
      drawVfdNumber(ctx, cx, 192, state.gear, 34, 60, 10, '#38bdf8', 'rgba(56,189,248,0.1)', glowMul, 'center');

      // Oil PSI & Volts twin readouts
      const drawMetricRow = (label: string, valText: string, y: number, col: string) => {
        ctx.fillStyle = '#94a3b8';
        ctx.font = '600 13px "JetBrains Mono", monospace';
        ctx.textAlign = 'left';
        ctx.fillText(label, 604, y);
        drawVfdGlow(
          ctx,
          () => {
            ctx.fillStyle = col;
            ctx.font = '700 28px "JetBrains Mono", monospace';
            ctx.textAlign = 'right';
            ctx.fillText(valText, 836, y);
          },
          col,
          glowMul * 0.85
        );
      };

      drawMetricRow('OIL PRESS', `${oilPsi} PSI`, 326, '#34f5a8');
      drawMetricRow('BATTERY', `${volts} V`, 392, '#fbbf24');
      drawMetricRow('COOLANT', `${Math.round(state.coolantTempC)} °C`, 458, state.coolantTempC > 100 ? '#ef4444' : '#34f5a8');

      // Fuel segmented ladder bar
      ctx.fillStyle = '#86efac';
      ctx.font = '600 13px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillText('FUEL RESERVE', 604, 526);
      ctx.textAlign = 'right';
      ctx.fillText(`${Math.round(state.fuelPct * 100)}%`, 836, 526);

      const fSegs = 14;
      for (let s = 0; s < fSegs; s++) {
        const lit = (s + 1) / fSegs <= state.fuelPct;
        const col = lit ? (s < 3 ? '#ef4444' : '#22c55e') : ghostGreen;
        ctx.fillStyle = col;
        if (lit) {
          ctx.shadowColor = col;
          ctx.shadowBlur = 8 * glowMul;
        } else {
          ctx.shadowBlur = 0;
        }
        ctx.fillRect(604 + s * 16.8, 546, 12, 28);
      }
      ctx.shadowBlur = 0;

      // Bottom VFD mode badge
      ctx.strokeStyle = 'rgba(34,197,94,0.35)';
      ctx.strokeRect(604, 604, 232, 82);
      ctx.fillStyle = '#22c55e';
      ctx.font = '600 12px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('INSTANT ECON · METRIC', cx, 632);
      ctx.fillStyle = '#fbbf24';
      ctx.font = '700 19px "JetBrains Mono", monospace';
      ctx.fillText(`${(6.8 + state.throttle * 14.2).toFixed(1)} L/100KM`, cx, 662);
      ctx.restore();
    } else {
      // 1920x720 Cockpit-Wide
      drawCenterStage(ctx, 678, 80, 564, 560, state, '#22c55e', {
        feather: false,
        styleVariant: 'retro',
        borderRadius: 6,
      });

      // Left Speed VFD Module
      const spdStr = String(Math.round(state.speedKmh)).padStart(3, ' ');
      drawVfdNumber(ctx, 88, 152, spdStr, 54, 96, 16, '#34f5a8', ghostGreen, glowMul, 'left');
      drawSpeedBarGraph(82, 588, 25, 14, 7.6, 316);

      // Right Tachometer VFD Module
      const rpmStr = String(Math.round(state.rpm)).padStart(4, ' ');
      const rpmColor = state.rpm >= 6000 ? '#ff4d4f' : '#fbbf24';
      drawVfdNumber(ctx, 1838, 148, rpmStr, 44, 82, 13, rpmColor, ghostAmber, glowMul, 'right');

      ctx.save();
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = state.rpm >= 6000 ? '#ff4d4f' : '#ef4444';
      ctx.font = '700 18px "JetBrains Mono", monospace';
      ctx.fillText(
        state.gear === 'P' ? 'OVERDRIVE · P' : `OVERDRIVE · D${state.gear}`,
        1838,
        112
      );

      // Compact aux bars in upper-left of Right VFD Bay
      const auxRows: readonly [string, number, string][] = [
        [`FUEL ${Math.round(state.fuelPct * 100)}%`, state.fuelPct, '#22c55e'],
        [`OIL ${oilPsi} PSI`, Math.min(1, oilPsi / 80), '#38bdf8'],
        [`TEMP ${Math.round(state.coolantTempC)}°C`, Math.min(1, (state.coolantTempC - 60) / 60), '#f59e0b'],
      ];
      auxRows.forEach(([lbl, val, col], idx) => {
        const ay = 154 + idx * 36;
        ctx.fillStyle = '#94a3b8';
        ctx.font = '600 12px "JetBrains Mono", monospace';
        ctx.textAlign = 'left';
        ctx.fillText(lbl, 1300, ay);
        for (let s = 0; s < 13; s++) {
          const lit = (s + 1) / 13 <= val;
          ctx.fillStyle = lit ? col : 'rgba(255,255,255,0.08)';
          ctx.fillRect(1300 + s * 13, ay + 10, 9, 10);
        }
      });
      ctx.restore();

      drawRpmBarGraph(1300, 588, 25, 14, 7.6, 300);

      drawMuseumChromeBar(ctx, vp, state, {
        accentColor: '#22c55e',
        title: 'CHEVROLET CORVETTE C4 · 1984 VACUUM FLUORESCENT DISPLAY',
        nightMode: true,
      });
    }
  },
};
