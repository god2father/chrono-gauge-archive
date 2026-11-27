import type { RenderViewport, TelemetryState } from '../gauges/types';

export type CenterStageStyleVariant = 'classic' | 'sport' | 'luxury' | 'retro' | 'digital';

export interface CenterStageOptions {
  circular?: boolean;
  feather?: boolean;
  featherBg?: string;
  styleVariant?: CenterStageStyleVariant;
  borderRadius?: number;
}

function hexWithAlpha(color: string, alphaHex: string): string {
  if (/^#[0-9a-fA-F]{6}$/.test(color)) {
    return `${color}${alphaHex}`;
  }
  return color;
}

/**
 * 1920x720 Cockpit-Wide Center Stage Renderer.
 * Supports `map` (Alpine Grand Touring vector nav), `music` (vinyl & live spectrum),
 * and `clean` (restrained CHRONO horological telemetry plaque).
 * Fully adapts to day/night mode and contains zero third-party brand watermarks.
 */
export function drawCenterStage(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  state: TelemetryState,
  accentColor: string,
  opts: CenterStageOptions = {}
): void {
  const {
    circular = false,
    feather = true,
    featherBg,
    styleVariant = 'classic',
    borderRadius = 20,
  } = opts;

  const isNight = state.nightMode;
  const resolvedFeatherBg =
    featherBg ?? (isNight ? 'rgba(7, 8, 11, 0.96)' : 'rgba(226, 230, 236, 0.94)');

  ctx.save();
  ctx.beginPath();
  if (circular) {
    ctx.arc(x + w / 2, y + h / 2, Math.min(w, h) / 2, 0, Math.PI * 2);
  } else {
    ctx.roundRect(x, y, w, h, borderRadius);
  }
  ctx.clip();

  if (state.centerMode === 'map') {
    drawNavigationStage(ctx, x, y, w, h, state, accentColor, circular, isNight, styleVariant);
  } else if (state.centerMode === 'music') {
    drawAudioStage(ctx, x, y, w, h, state, accentColor, circular, isNight);
  } else {
    drawCleanTelemetryStage(ctx, x, y, w, h, state, accentColor, circular, isNight, styleVariant);
  }

  // Soft side edge vignette feathering into flanking gauges
  if (feather && !circular) {
    const fw = Math.min(58, w * 0.14);
    const fl = ctx.createLinearGradient(x, 0, x + fw, 0);
    fl.addColorStop(0, resolvedFeatherBg);
    fl.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = fl;
    ctx.fillRect(x, y, fw, h);

    const fr = ctx.createLinearGradient(x + w - fw, 0, x + w, 0);
    fr.addColorStop(0, 'rgba(0,0,0,0)');
    fr.addColorStop(1, resolvedFeatherBg);
    ctx.fillStyle = fr;
    ctx.fillRect(x + w - fw, y, fw, h);
  }

  ctx.restore();
}

function drawNavigationStage(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  state: TelemetryState,
  accent: string,
  circular: boolean,
  isNight: boolean,
  styleVariant: CenterStageStyleVariant
): void {
  const mapBg = isNight
    ? styleVariant === 'retro'
      ? '#071412'
      : '#0b111b'
    : '#dfe5ec';
  const blockFill = isNight ? 'rgba(30, 48, 66, 0.34)' : 'rgba(182, 196, 210, 0.55)';
  const parkFill = isNight ? 'rgba(20, 74, 52, 0.24)' : 'rgba(155, 198, 170, 0.42)';
  const minorRoad = isNight ? 'rgba(51, 65, 85, 0.55)' : 'rgba(255, 255, 255, 0.85)';
  const majorRoad = isNight ? '#243247' : '#cbd5e1';

  ctx.fillStyle = mapBg;
  ctx.fillRect(x, y, w, h);

  // Subtle architectural lat/lon grid
  ctx.strokeStyle = isNight ? 'rgba(255,255,255,0.035)' : 'rgba(15,23,42,0.05)';
  ctx.lineWidth = 1;
  const gridStep = Math.max(36, Math.round(w / 10));
  for (let gx = x; gx <= x + w; gx += gridStep) {
    ctx.beginPath();
    ctx.moveTo(gx, y);
    ctx.lineTo(gx, y + h);
    ctx.stroke();
  }
  for (let gy = y; gy <= y + h; gy += gridStep) {
    ctx.beginPath();
    ctx.moveTo(x, gy);
    ctx.lineTo(x + w, gy);
    ctx.stroke();
  }

  // Stylized alpine park & urban topographic blocks
  ctx.fillStyle = parkFill;
  ctx.beginPath();
  ctx.roundRect(x + w * 0.04, y + h * 0.1, w * 0.28, h * 0.3, 18);
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(x + w * 0.67, y + h * 0.54, w * 0.28, h * 0.34, 18);
  ctx.fill();

  ctx.fillStyle = blockFill;
  ctx.beginPath();
  ctx.roundRect(x + w * 0.08, y + h * 0.54, w * 0.22, h * 0.28, 12);
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(x + w * 0.68, y + h * 0.12, w * 0.22, h * 0.26, 12);
  ctx.fill();

  // Secondary & arterial road network
  ctx.lineCap = 'round';
  ctx.strokeStyle = minorRoad;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x, y + h * 0.68);
  ctx.lineTo(x + w, y + h * 0.63);
  ctx.moveTo(x + w * 0.36, y);
  ctx.lineTo(x + w * 0.33, y + h);
  ctx.stroke();

  ctx.strokeStyle = majorRoad;
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(x, y + h * 0.37);
  ctx.lineTo(x + w, y + h * 0.33);
  ctx.moveTo(x + w * 0.2, y);
  ctx.lineTo(x + w * 0.16, y + h);
  ctx.moveTo(x + w * 0.8, y);
  ctx.lineTo(x + w * 0.84, y + h);
  ctx.stroke();

  // Active route ribbon
  const cx = x + w / 2;
  const cy = y + h * 0.66;
  ctx.save();
  ctx.strokeStyle = accent;
  ctx.lineWidth = 13;
  ctx.lineJoin = 'round';
  ctx.shadowColor = accent;
  ctx.shadowBlur = isNight ? 12 : 4;
  ctx.beginPath();
  ctx.moveTo(cx, y + h + 10);
  ctx.lineTo(cx, y + h * 0.355);
  ctx.lineTo(x + w + 10, y + h * 0.33);
  ctx.stroke();
  ctx.shadowBlur = 0;

  // Inner animated route centerline
  ctx.strokeStyle = 'rgba(255,255,255,0.78)';
  ctx.lineWidth = 2.6;
  ctx.setLineDash([10, 12]);
  ctx.lineDashOffset = -(state.elapsedSec * (18 + state.speedKmh * 0.55));
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // Vehicle position beacon & directional chevron
  const pulseR = 21 + Math.sin(state.elapsedSec * 3.2) * 3;
  ctx.beginPath();
  ctx.arc(cx, cy, pulseR, 0, Math.PI * 2);
  ctx.fillStyle = hexWithAlpha(accent, '30');
  ctx.fill();

  ctx.beginPath();
  ctx.arc(cx, cy, 13, 0, Math.PI * 2);
  ctx.fillStyle = isNight ? '#090e17' : '#ffffff';
  ctx.fill();
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2.8;
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(cx, cy - 8);
  ctx.lineTo(cx + 6.5, cy + 6.5);
  ctx.lineTo(cx, cy + 3);
  ctx.lineTo(cx - 6.5, cy + 6.5);
  ctx.closePath();
  ctx.fillStyle = accent;
  ctx.fill();

  // Turn-by-turn grand touring guidance pill
  const pillW = Math.min(w - (circular ? 76 : 44), 290);
  const pillH = 44;
  const pillY = y + (circular ? 54 : 18);
  ctx.fillStyle = isNight ? 'rgba(9, 12, 18, 0.88)' : 'rgba(248, 250, 252, 0.92)';
  ctx.beginPath();
  ctx.roundRect(cx - pillW / 2, pillY, pillW, pillH, 11);
  ctx.fill();
  ctx.strokeStyle = hexWithAlpha(accent, '80');
  ctx.lineWidth = 1.25;
  ctx.stroke();

  ctx.fillStyle = isNight ? '#f3f1ec' : '#0f172a';
  ctx.font = '600 15px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('↱ 420m · PASSO STELVIO', cx, pillY + pillH / 2);

  // Bottom elevation / heading telemetry caption
  if (!circular && h > 220) {
    ctx.fillStyle = isNight ? 'rgba(142, 147, 160, 0.85)' : 'rgba(51, 65, 85, 0.85)';
    ctx.font = '500 12px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('ELEV 2,757M  ·  HDG 042° NE', cx, y + h - 18);
  }
}

function drawAudioStage(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  state: TelemetryState,
  accent: string,
  circular: boolean,
  isNight: boolean
): void {
  const cx = x + w / 2;
  const cy = y + h / 2;

  const bg = ctx.createRadialGradient(cx, cy - h * 0.08, 16, cx, cy, Math.max(w, h) * 0.68);
  if (isNight) {
    bg.addColorStop(0, hexWithAlpha(accent, '2E'));
    bg.addColorStop(0.65, '#0b0d14');
    bg.addColorStop(1, '#06070a');
  } else {
    bg.addColorStop(0, hexWithAlpha(accent, '24'));
    bg.addColorStop(0.65, '#eef1f5');
    bg.addColorStop(1, '#dce1e9');
  }
  ctx.fillStyle = bg;
  ctx.fillRect(x, y, w, h);

  // Rotating horology vinyl disc emblem
  const discR = Math.min(w * 0.22, h * 0.23, 96);
  const discCy = y + h * (circular ? 0.36 : 0.35);

  ctx.save();
  ctx.translate(cx, discCy);
  ctx.rotate(state.elapsedSec * 0.65);

  // Outer vinyl body
  ctx.beginPath();
  ctx.arc(0, 0, discR, 0, Math.PI * 2);
  ctx.fillStyle = isNight ? '#11131a' : '#1e2430';
  ctx.fill();
  ctx.strokeStyle = isNight ? 'rgba(255,255,255,0.16)' : 'rgba(15,23,42,0.22)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Concentric vinyl micro-grooves
  for (let gr = discR * 0.44; gr < discR * 0.92; gr += 5.5) {
    ctx.beginPath();
    ctx.arc(0, 0, gr, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.lineWidth = 0.85;
    ctx.stroke();
  }

  // Specular vinyl reflection wedge
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.arc(0, 0, discR * 0.95, -0.45, 0.15);
  ctx.closePath();
  ctx.fillStyle = 'rgba(255,255,255,0.07)';
  ctx.fill();

  // Center acoustic label
  ctx.beginPath();
  ctx.arc(0, 0, discR * 0.36, 0, Math.PI * 2);
  ctx.fillStyle = accent;
  ctx.fill();

  ctx.beginPath();
  ctx.arc(0, 0, discR * 0.1, 0, Math.PI * 2);
  ctx.fillStyle = '#07080b';
  ctx.fill();
  ctx.restore();

  // Track metadata (neutral museum / grand-touring repertoire)
  const textY = discCy + discR + 30;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = isNight ? '#f3f1ec' : '#0f172a';
  ctx.font = '600 19px Inter, -apple-system, sans-serif';
  ctx.fillText('Nocturne Op. 9 · Grand Tour', cx, textY);

  ctx.fillStyle = isNight ? '#8e93a0' : '#475569';
  ctx.font = '500 12px "JetBrains Mono", monospace';
  ctx.fillText('CHRONO ACOUSTIC ARCHIVE · 24-BIT', cx, textY + 24);

  // Live animated equalizer bars
  const barCount = 15;
  const barSpan = Math.min(w * 0.56, 210);
  const barW = 4;
  const barGap = (barSpan - barCount * barW) / (barCount - 1);
  const eqBaseY = textY + 62;

  for (let i = 0; i < barCount; i++) {
    const wave =
      0.32 +
      0.38 * Math.abs(Math.sin(state.elapsedSec * 4.2 + i * 0.65)) +
      0.28 * Math.abs(Math.cos(state.elapsedSec * 2.7 - i * 0.42));
    const barH = Math.max(4, wave * 24);
    const bx = cx - barSpan / 2 + i * (barW + barGap);
    ctx.fillStyle = i % 3 === 0 ? accent : isNight ? 'rgba(243,241,236,0.45)' : 'rgba(15,23,42,0.4)';
    ctx.beginPath();
    ctx.roundRect(bx, eqBaseY - barH, barW, barH, 2);
    ctx.fill();
  }

  // Playback progress rail
  const railW = Math.min(w * 0.58, 224);
  const railY = eqBaseY + 14;
  const prog = (0.38 + state.elapsedSec * 0.008) % 1;
  ctx.fillStyle = isNight ? 'rgba(255,255,255,0.14)' : 'rgba(15,23,42,0.14)';
  ctx.beginPath();
  ctx.roundRect(cx - railW / 2, railY, railW, 4, 2);
  ctx.fill();

  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.roundRect(cx - railW / 2, railY, railW * prog, 4, 2);
  ctx.fill();
}

function drawCleanTelemetryStage(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  state: TelemetryState,
  accent: string,
  circular: boolean,
  isNight: boolean,
  _styleVariant: CenterStageStyleVariant
): void {
  const cx = x + w / 2;
  const cy = y + h / 2;

  ctx.fillStyle = isNight ? '#090b10' : '#eaedf2';
  ctx.fillRect(x, y, w, h);

  // Subtle architectural border
  if (!circular) {
    ctx.strokeStyle = isNight ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.1)';
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 12, y + 12, w - 24, h - 24);
  }

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Header inscription
  ctx.fillStyle = accent;
  ctx.font = '600 11px "JetBrains Mono", monospace';
  ctx.fillText('CHRONO · TELEMETRY', cx, y + (circular ? 68 : 42));

  // Large tabular gear indicator
  ctx.fillStyle = isNight ? '#f3f1ec' : '#0f172a';
  ctx.font = '600 68px "JetBrains Mono", monospace';
  ctx.fillText(state.gear, cx, cy - 26);

  ctx.fillStyle = isNight ? '#8e93a0' : '#475569';
  ctx.font = '500 11px "JetBrains Mono", monospace';
  ctx.fillText('GEAR ENGAGED', cx, cy + 16);

  // Hairline divider
  const divW = Math.min(w * 0.56, 200);
  ctx.strokeStyle = isNight ? 'rgba(255,255,255,0.1)' : 'rgba(15,23,42,0.12)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(cx - divW / 2, cy + 36);
  ctx.lineTo(cx + divW / 2, cy + 36);
  ctx.stroke();

  // Digital Speed & RPM pair
  ctx.fillStyle = isNight ? '#f3f1ec' : '#0f172a';
  ctx.font = '600 18px "JetBrains Mono", monospace';
  ctx.fillText(
    `${Math.round(state.speedKmh)} KM/H  ·  ${Math.round(state.rpm)} RPM`,
    cx,
    cy + 62
  );

  // Coolant & Fuel horizontal bars
  const barW = Math.min(w * 0.54, 196);
  const fuelY = cy + 96;
  const tempNorm = Math.max(0, Math.min(1, (state.coolantTempC - 60) / 60));

  ctx.font = '500 11px "JetBrains Mono", monospace';
  ctx.fillStyle = isNight ? '#8e93a0' : '#475569';
  ctx.textAlign = 'left';
  ctx.fillText(`FUEL ${Math.round(state.fuelPct * 100)}%`, cx - barW / 2, fuelY - 9);
  ctx.textAlign = 'right';
  ctx.fillText(`${Math.round(state.coolantTempC)}°C`, cx + barW / 2, fuelY - 9);

  // Fuel bar
  ctx.fillStyle = isNight ? 'rgba(255,255,255,0.1)' : 'rgba(15,23,42,0.12)';
  ctx.beginPath();
  ctx.roundRect(cx - barW / 2, fuelY, barW * 0.46, 4, 2);
  ctx.fill();
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.roundRect(cx - barW / 2, fuelY, barW * 0.46 * state.fuelPct, 4, 2);
  ctx.fill();

  // Coolant bar
  const tempX = cx + barW * 0.04;
  ctx.fillStyle = isNight ? 'rgba(255,255,255,0.1)' : 'rgba(15,23,42,0.12)';
  ctx.beginPath();
  ctx.roundRect(tempX, fuelY, barW * 0.46, 4, 2);
  ctx.fill();
  ctx.fillStyle = tempNorm > 0.8 ? '#ef4444' : isNight ? '#94a3b8' : '#334155';
  ctx.beginPath();
  ctx.roundRect(tempX, fuelY, barW * 0.46 * tempNorm, 4, 2);
  ctx.fill();
}

export interface ChromeBarOptions {
  accentColor?: string;
  title?: string;
  nightMode?: boolean;
}

/**
 * Clean museum/cockpit top & bottom status bar for 1920x720 wide layouts.
 * Zero third-party brand names.
 */
export function drawMuseumChromeBar(
  ctx: CanvasRenderingContext2D,
  vp: RenderViewport,
  state: TelemetryState,
  opts: ChromeBarOptions = {}
): void {
  const { accentColor = '#C8A96B', title = 'CHRONO ARCHIVE', nightMode = state.nightMode } = opts;
  const mainCol = nightMode ? '#f3f1ec' : '#0f172a';
  const subCol = nightMode ? '#8e93a0' : '#475569';

  ctx.save();
  ctx.textBaseline = 'middle';
  ctx.font = '600 18px "JetBrains Mono", monospace';
  ctx.fillStyle = mainCol;
  ctx.textAlign = 'left';
  ctx.fillText('20:48', 52, 36);
  ctx.textAlign = 'right';
  ctx.fillText('18 °C', vp.width - 52, 36);

  ctx.fillStyle = accentColor;
  ctx.font = '600 13px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(title.toUpperCase(), vp.width / 2, 36);

  ctx.font = '500 14px "JetBrains Mono", monospace';
  ctx.fillStyle = subCol;
  ctx.textAlign = 'left';
  ctx.fillText(
    `FUEL ${Math.round(state.fuelPct * 100)}%  ·  ${Math.round(state.coolantTempC)}°C`,
    52,
    vp.height - 24
  );
  ctx.textAlign = 'center';
  ctx.fillText('CHRONO · THE AUTOMOTIVE GAUGE ARCHIVE', vp.width / 2, vp.height - 24);
  ctx.textAlign = 'right';
  ctx.fillText(
    `GEAR ${state.gear}  ·  ${Math.round(state.speedKmh)} KM/H`,
    vp.width - 52,
    vp.height - 24
  );
  ctx.restore();
}
