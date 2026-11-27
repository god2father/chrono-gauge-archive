import { drawNeedle, drawSapphireGlassReflection } from '../../engine/canvasPrimitives';
import { drawCenterStage, drawMuseumChromeBar } from '../../engine/centerStage';
import type { GaugeRenderer, RenderViewport, TelemetryState } from '../types';

const START_ANGLE = Math.PI * 0.72;
const END_ANGLE = Math.PI * 2.28;

/**
 * Authentic Saab non-linear speedometer angle mapping:
 * 0..140 km/h occupies 62% of the sweep arc for razor-sharp night cruising legibility.
 */
function saabSpeedAngle(speedKmh: number): number {
  const s = Math.max(0, Math.min(260, speedKmh));
  const t = s <= 140 ? (s / 140) * 0.62 : 0.62 + ((s - 140) / 120) * 0.38;
  return START_ANGLE + t * (END_ANGLE - START_ANGLE);
}

function drawRecessedWellStatic(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  night: boolean
): void {
  ctx.save();
  // Matte stealth aviation cowling bezel (zero chrome glare!)
  const rim = ctx.createRadialGradient(cx, cy - r * 0.15, r * 0.85, cx, cy, r + 14);
  rim.addColorStop(0, night ? '#060908' : '#1b2220');
  rim.addColorStop(0.82, night ? '#0e1311' : '#293330');
  rim.addColorStop(1, night ? '#020303' : '#0f1413');
  ctx.beginPath();
  ctx.arc(cx, cy, r + 12, 0, Math.PI * 2);
  ctx.fillStyle = rim;
  ctx.fill();

  // Deep matte anti-reflective dial backplate
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = night ? '#030505' : '#121716';
  ctx.fill();

  // Ultra-faint physical ring outline (barely perceptible in Night Panel darkness)
  ctx.beginPath();
  ctx.arc(cx, cy, r - 2, 0, Math.PI * 2);
  ctx.strokeStyle = night ? 'rgba(52,211,153,0.1)' : 'rgba(148,163,184,0.22)';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.restore();
}

export const renderer: GaugeRenderer = {
  renderStatic(ctx: CanvasRenderingContext2D, vp: RenderViewport, state: TelemetryState): void {
    const { width: W, height: H, aspectMode } = vp;
    const night = state.nightMode;

    // Pure matte anti-glare fighter cockpit dashboard
    ctx.fillStyle = night ? '#020303' : '#121716';
    ctx.fillRect(0, 0, W, H);

    // Subtle matte instrument binnacle recess contour
    ctx.save();
    const binnacleG = ctx.createRadialGradient(W * 0.5, H * 0.45, 80, W * 0.5, H * 0.5, W * 0.56);
    binnacleG.addColorStop(0, night ? '#060a09' : '#1b2220');
    binnacleG.addColorStop(1, night ? '#020303' : '#0e1312');
    ctx.fillStyle = binnacleG;
    ctx.beginPath();
    ctx.roundRect(36, 44, W - 72, H - 88, 34);
    ctx.fill();
    ctx.strokeStyle = night ? 'rgba(52,211,153,0.08)' : 'rgba(203,213,225,0.14)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.restore();

    if (aspectMode === 'gallery') {
      const r = 234;
      const lCx = 364;
      const rCx = 1076;
      const cy = 428;

      drawRecessedWellStatic(ctx, lCx, cy, r, night);
      drawRecessedWellStatic(ctx, rCx, cy, r, night);

      // Center aviation auxiliary bay shell (clean clearance from both recessed wells)
      ctx.save();
      ctx.fillStyle = night ? '#040706' : '#151b19';
      ctx.beginPath();
      ctx.roundRect(634, 224, 172, 386, 16);
      ctx.fill();
      ctx.strokeStyle = night ? 'rgba(52,211,153,0.1)' : 'rgba(203,213,225,0.16)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.restore();
    } else {
      const r = 242;
      const lCx = 342;
      const rCx = 1578;
      const cy = 368;

      drawRecessedWellStatic(ctx, lCx, cy, r, night);
      drawRecessedWellStatic(ctx, rCx, cy, r, night);

      ctx.save();
      ctx.strokeStyle = night ? 'rgba(52,211,153,0.14)' : 'rgba(203,213,225,0.18)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(662, 90, 596, 540, 18);
      ctx.stroke();
      ctx.restore();
    }
  },

  renderDynamic(ctx: CanvasRenderingContext2D, vp: RenderViewport, state: TelemetryState): void {
    const { width: W, aspectMode } = vp;
    const night = state.nightMode;
    const npActive = state.nightPanelActive;
    const tachAlpha = state.saabTachAlpha;
    const igAlpha = 0.25 + 0.75 * state.ignition;
    const isAutoAwakened = npActive && state.rpm >= 4500;

    const emerald = night ? '#34d399' : '#10b981';
    const emeraldBright = night ? '#6ee7b7' : '#e2f8ef';
    const emeraldSoft = night ? '#a7f3d0' : '#f0fdf4';
    const dimTick = night ? 'rgba(52,211,153,0.42)' : 'rgba(203,213,225,0.45)';

    const drawNightPanelLamp = (cx: number, cy: number) => {
      ctx.save();
      const pw = 216;
      const ph = 34;
      ctx.fillStyle = npActive ? 'rgba(6, 36, 25, 0.92)' : 'rgba(12, 16, 15, 0.85)';
      ctx.beginPath();
      ctx.roundRect(cx - pw / 2, cy - ph / 2, pw, ph, 7);
      ctx.fill();

      ctx.strokeStyle = npActive ? '#34d399' : 'rgba(148,163,184,0.22)';
      ctx.lineWidth = npActive ? 1.5 : 1;
      if (npActive && night) {
        ctx.shadowColor = 'rgba(52,211,153,0.6)';
        ctx.shadowBlur = 12;
      }
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Status LED dot
      ctx.beginPath();
      ctx.arc(cx - pw / 2 + 18, cy, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = isAutoAwakened
        ? '#f97316'
        : npActive
          ? '#34d399'
          : 'rgba(148,163,184,0.28)';
      if (npActive) {
        ctx.shadowColor = isAutoAwakened ? '#f97316' : '#34d399';
        ctx.shadowBlur = 8;
      }
      ctx.fill();
      ctx.shadowBlur = 0;

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = npActive ? '#6ee7b7' : 'rgba(148,163,184,0.45)';
      ctx.font = '600 12px "JetBrains Mono", monospace';
      ctx.fillText(
        isAutoAwakened ? 'NIGHT PANEL · WAKE' : npActive ? 'NIGHT PANEL · ON' : 'NIGHT PANEL · OFF',
        cx + 8,
        cy
      );
      ctx.restore();
    };

    const drawLeftSpeedometer = (cx: number, cy: number, r: number) => {
      ctx.save();
      ctx.globalAlpha = igAlpha;

      // Subtle emerald luminous perimeter ring
      ctx.beginPath();
      ctx.arc(cx, cy, r - 3, START_ANGLE, saabSpeedAngle(npActive && state.speedKmh < 130 ? 140 : 260));
      ctx.strokeStyle = night ? 'rgba(52,211,153,0.32)' : 'rgba(52,211,153,0.45)';
      ctx.lineWidth = 2.2;
      ctx.stroke();

      // Minor ticks every 10 km/h (0..140) and 15 km/h (140..260)
      const minorVals: number[] = [];
      for (let v = 0; v <= 140; v += 10) minorVals.push(v);
      for (let v = 155; v <= 260; v += 15) minorVals.push(v);
      for (const v of minorVals) {
        if (v % 20 === 0 && v <= 140) continue;
        if (v === 170 || v === 200 || v === 230 || v === 260) continue;
        const highDim = npActive && v > 140 && state.speedKmh < 130;
        const a = saabSpeedAngle(v);
        ctx.save();
        ctx.globalAlpha = igAlpha * (highDim ? 0.1 : 0.72);
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * (r - 12), cy + Math.sin(a) * (r - 12));
        ctx.lineTo(cx + Math.cos(a) * (r - 22), cy + Math.sin(a) * (r - 22));
        ctx.strokeStyle = dimTick;
        ctx.lineWidth = 1.4;
        ctx.stroke();
        ctx.restore();
      }

      // Major Saab non-linear marks
      const marks = [0, 20, 40, 60, 80, 100, 120, 140, 170, 200, 230, 260];
      for (const v of marks) {
        const highDim = npActive && v > 140 && state.speedKmh < 130;
        const a = saabSpeedAngle(v);
        ctx.save();
        ctx.globalAlpha = igAlpha * (highDim ? 0.14 : 1);
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * (r - 11), cy + Math.sin(a) * (r - 11));
        ctx.lineTo(cx + Math.cos(a) * (r - 31), cy + Math.sin(a) * (r - 31));
        ctx.strokeStyle = emerald;
        ctx.lineWidth = 2.8;
        ctx.stroke();

        if (night && !highDim) {
          ctx.shadowColor = 'rgba(52,211,153,0.58)';
          ctx.shadowBlur = 9;
        }
        ctx.fillStyle = emeraldBright;
        ctx.font = `600 ${Math.round(r * 0.095)}px Inter, -apple-system, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(v), cx + Math.cos(a) * (r - 56), cy + Math.sin(a) * (r - 56));
        ctx.restore();
      }

      // Center inscriptions & digital odometer/speed
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = emerald;
      ctx.font = `600 ${Math.round(r * 0.052)}px "JetBrains Mono", monospace`;
      ctx.fillText('KM / H · AVIATION', cx, cy - r * 0.31);

      if (night) {
        ctx.shadowColor = 'rgba(52,211,153,0.45)';
        ctx.shadowBlur = 10;
      }
      ctx.fillStyle = emeraldSoft;
      ctx.font = `700 ${Math.round(r * 0.22)}px "JetBrains Mono", monospace`;
      ctx.fillText(String(Math.round(state.speedKmh)), cx, cy + r * 0.46);
      ctx.shadowBlur = 0;

      ctx.fillStyle = 'rgba(52,211,153,0.68)';
      ctx.font = `500 ${Math.round(r * 0.048)}px "JetBrains Mono", monospace`;
      ctx.fillText('TROLLHÄTTAN · 9-5', cx, cy + r * 0.66);

      // Slender aviation needle (crisp luminous orange-red / emerald-backed)
      drawNeedle(ctx, cx, cy, r - 22, 32, saabSpeedAngle(state.speedKmh), {
        colorTop: '#fb923c',
        colorBottom: '#c2410c',
        tipColor: '#fef3c7',
        glowColor: night ? 'rgba(249,115,22,0.58)' : null,
        glowBlur: 12,
        hubRadius: 17,
        hubColorLight: '#334155',
        hubColorDark: '#050807',
        halfWidth: 4.0,
      });

      ctx.restore();
      drawSapphireGlassReflection(ctx, cx, cy, r, night ? 0.07 : 0.14);
    };

    const drawRightTachometer = (cx: number, cy: number, r: number) => {
      // Strictly controlled by state.saabTachAlpha (0.06 dormant -> 1.0 awakened >4500 RPM!)
      ctx.save();
      ctx.globalAlpha = igAlpha * tachAlpha;

      // Perimeter ring turns amber-alert when auto-awakened in Night Panel mode!
      ctx.beginPath();
      ctx.arc(cx, cy, r - 3, START_ANGLE, END_ANGLE);
      ctx.strokeStyle = isAutoAwakened
        ? 'rgba(249,115,22,0.62)'
        : night
          ? 'rgba(52,211,153,0.32)'
          : 'rgba(52,211,153,0.45)';
      ctx.lineWidth = isAutoAwakened ? 2.8 : 2.0;
      ctx.stroke();

      // 0..7.5 x1000 RPM scale
      const maxK = 7.5;
      const steps = 38;
      for (let i = 0; i <= steps; i++) {
        const val = (i / steps) * maxK;
        const a = START_ANGLE + (val / maxK) * (END_ANGLE - START_ANGLE);
        const isMajor = Math.abs(val - Math.round(val)) < 0.04 && val <= 7;
        const isRed = val >= 6.2;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * (r - 11), cy + Math.sin(a) * (r - 11));
        ctx.lineTo(cx + Math.cos(a) * (r - (isMajor ? 31 : 20)), cy + Math.sin(a) * (r - (isMajor ? 31 : 20)));
        ctx.strokeStyle = isRed ? '#ef4444' : isMajor ? emerald : dimTick;
        ctx.lineWidth = isMajor ? 2.8 : 1.3;
        ctx.stroke();
      }

      // Numerals 0..7
      for (let n = 0; n <= 7; n++) {
        const a = START_ANGLE + (n / maxK) * (END_ANGLE - START_ANGLE);
        const isRed = n >= 6;
        ctx.save();
        if (night) {
          ctx.shadowColor = isRed ? 'rgba(239,68,68,0.65)' : 'rgba(52,211,153,0.58)';
          ctx.shadowBlur = 9;
        }
        ctx.fillStyle = isRed ? '#f87171' : emeraldBright;
        ctx.font = `600 ${Math.round(r * 0.11)}px Inter, -apple-system, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(n), cx + Math.cos(a) * (r - 56), cy + Math.sin(a) * (r - 56));
        ctx.restore();
      }

      // Center inscriptions
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = isAutoAwakened ? '#fb923c' : emerald;
      ctx.font = `600 ${Math.round(r * 0.05)}px "JetBrains Mono", monospace`;
      ctx.fillText(isAutoAwakened ? 'AUTO WAKE > 4500 RPM' : 'RPM × 1000', cx, cy - r * 0.31);

      ctx.fillStyle = emeraldSoft;
      ctx.font = `700 ${Math.round(r * 0.19)}px "JetBrains Mono", monospace`;
      ctx.fillText(state.gear === 'P' ? 'P' : `D${state.gear}`, cx, cy + r * 0.45);

      ctx.fillStyle = isAutoAwakened ? '#fdba74' : 'rgba(52,211,153,0.68)';
      ctx.font = `500 ${Math.round(r * 0.048)}px "JetBrains Mono", monospace`;
      ctx.fillText(`${Math.round(state.rpm)} RPM`, cx, cy + r * 0.64);

      const rpmAng = START_ANGLE + (Math.min(7500, state.rpm) / 7500) * (END_ANGLE - START_ANGLE);
      drawNeedle(ctx, cx, cy, r - 22, 32, rpmAng, {
        colorTop: '#fb923c',
        colorBottom: '#c2410c',
        tipColor: '#fef3c7',
        glowColor: night ? 'rgba(249,115,22,0.58)' : null,
        glowBlur: 12,
        hubRadius: 17,
        hubColorLight: '#334155',
        hubColorDark: '#050807',
        halfWidth: 4.0,
      });
      ctx.restore();

      // Subtle standby notice ONLY when Night Panel has dimmed the tachometer
      if (npActive && tachAlpha < 0.25) {
        ctx.save();
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = 'rgba(52,211,153,0.34)';
        ctx.font = '600 13px "JetBrains Mono", monospace';
        ctx.fillText('TACHOMETER BLACKOUT', cx, cy - 10);
        ctx.fillStyle = 'rgba(52,211,153,0.22)';
        ctx.font = '500 11px "JetBrains Mono", monospace';
        ctx.fillText('AUTO-WAKE ABOVE 4,500 RPM', cx, cy + 14);
        ctx.restore();
      }

      drawSapphireGlassReflection(ctx, cx, cy, r, night ? 0.05 : 0.12);
    };

    if (aspectMode === 'gallery') {
      const r = 234;
      const lCx = 364;
      const rCx = 1076;
      const cy = 428;

      // Top NIGHT PANEL indicator lamp
      drawNightPanelLamp(W * 0.5, 114);

      // Center aviation aux bars (Turbo Boost, Fuel, Coolant — sleep with Night Panel!)
      ctx.save();
      ctx.globalAlpha = igAlpha * tachAlpha;
      const bx = 656;
      const bw = 128;
      const boostNorm = Math.max(0.06, Math.min(1, state.throttle * 0.85 + (state.rpm / 7500) * 0.25));
      const tempNorm = Math.max(0, Math.min(1, (state.coolantTempC - 60) / 60));

      const drawAviationBar = (label: string, y: number, val: number, warn: boolean) => {
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = emerald;
        ctx.font = '600 11px "JetBrains Mono", monospace';
        ctx.fillText(label, bx, y);

        const segs = 12;
        const sw = (bw - (segs - 1) * 3) / segs;
        for (let i = 0; i < segs; i++) {
          const lit = (i + 1) / segs <= val;
          const isWarnSeg = warn && i >= 9;
          ctx.fillStyle = lit
            ? isWarnSeg
              ? '#f97316'
              : '#34d399'
            : 'rgba(52,211,153,0.12)';
          ctx.fillRect(bx + i * (sw + 3), y + 14, sw, 14);
        }
      };

      drawAviationBar('TURBO APC', 274, boostNorm, true);
      drawAviationBar(`FUEL ${Math.round(state.fuelPct * 100)}%`, 374, state.fuelPct, false);
      drawAviationBar(`TEMP ${Math.round(state.coolantTempC)}°C`, 474, tempNorm, true);

      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(52,211,153,0.58)';
      ctx.font = '500 11px "JetBrains Mono", monospace';
      ctx.fillText('SID · AVIATION AUX', 720, 566);
      ctx.restore();

      drawLeftSpeedometer(lCx, cy, r);
      drawRightTachometer(rCx, cy, r);
    } else {
      const r = 242;
      const lCx = 342;
      const rCx = 1578;
      const cy = 368;

      // Center stage dims softly in Night Panel mode for zero night glare
      ctx.save();
      ctx.globalAlpha = npActive ? 0.56 : 0.96;
      drawCenterStage(ctx, 664, 92, 592, 536, state, '#10b981', {
        styleVariant: 'retro',
        featherBg: night ? 'rgba(2,3,3,0.98)' : 'rgba(18,23,22,0.96)',
      });
      ctx.restore();

      drawNightPanelLamp(W * 0.5, 62);
      drawLeftSpeedometer(lCx, cy, r);
      drawRightTachometer(rCx, cy, r);

      drawMuseumChromeBar(ctx, vp, state, {
        accentColor: '#34d399',
        title: 'SAAB 9-5 NIGHT PANEL · AVIATION ERGONOMICS',
        nightMode: true,
      });
    }
  },
};
