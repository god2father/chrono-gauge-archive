import {
  METAL_DARK,
  METAL_LIGHT,
  METAL_TITANIUM,
  drawBezel,
  drawDialTicks,
  drawNeedle,
  drawSapphireGlassReflection,
  drawSunburst,
} from '../../engine/canvasPrimitives';
import { drawCenterStage, drawMuseumChromeBar } from '../../engine/centerStage';
import type { GaugeRenderer, RenderViewport, TelemetryState } from '../types';

const START_ANGLE = Math.PI * 0.56; // 6 o'clock slightly offset clockwise
const END_ANGLE = Math.PI * 2.12; // ~281 deg sweep
const MAX_SPEED = 280;
const MAX_RPM_K = 8;

interface AlfaLayout {
  leftCx: number;
  rightCx: number;
  cy: number;
  r: number;
  isWide: boolean;
}

function getLayout(vp: RenderViewport): AlfaLayout {
  if (vp.aspectMode === 'cockpit-wide') {
    return {
      leftCx: 348,
      rightCx: vp.width - 348,
      cy: vp.height / 2 + 12,
      r: 242,
      isWide: true,
    };
  }
  return {
    leftCx: 354,
    rightCx: vp.width - 354,
    cy: vp.height / 2 + 15,
    r: 234,
    isWide: false,
  };
}

function drawTricoloreBar(ctx: CanvasRenderingContext2D, cx: number, y: number, w: number, h: number): void {
  const seg = w / 3;
  ctx.save();
  ctx.fillStyle = '#15803d';
  ctx.fillRect(cx - w / 2, y, seg, h);
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(cx - w / 2 + seg, y, seg, h);
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(cx - w / 2 + seg * 2, y, seg, h);
  ctx.restore();
}

function drawCannocchialeHood(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  isNight: boolean
): void {
  ctx.save();

  // Outer sculpted leather-wrapped binocular telescope cowl
  const outerR = r + 46;
  const cowlGrad = ctx.createRadialGradient(cx, cy - 30, r * 0.65, cx, cy, outerR);
  if (isNight) {
    cowlGrad.addColorStop(0, '#020203');
    cowlGrad.addColorStop(0.68, '#171113');
    cowlGrad.addColorStop(0.86, '#2e1d20');
    cowlGrad.addColorStop(0.95, '#190f11');
    cowlGrad.addColorStop(1, 'rgba(0,0,0,0)');
  } else {
    cowlGrad.addColorStop(0, '#0a090a');
    cowlGrad.addColorStop(0.68, '#282224');
    cowlGrad.addColorStop(0.86, '#483b3e');
    cowlGrad.addColorStop(0.95, '#251e20');
    cowlGrad.addColorStop(1, 'rgba(0,0,0,0)');
  }
  ctx.beginPath();
  ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
  ctx.fillStyle = cowlGrad;
  ctx.fill();

  // Sculpted upper brow highlight simulating deep cylindrical overhang
  const browGrad = ctx.createLinearGradient(cx, cy - r - 44, cx, cy + r + 24);
  browGrad.addColorStop(0, isNight ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.32)');
  browGrad.addColorStop(0.32, 'rgba(255,255,255,0.03)');
  browGrad.addColorStop(0.7, 'rgba(0,0,0,0.45)');
  browGrad.addColorStop(1, 'rgba(0,0,0,0.75)');
  ctx.beginPath();
  ctx.arc(cx, cy, r + 35, 0, Math.PI * 2);
  ctx.strokeStyle = browGrad;
  ctx.lineWidth = 12;
  ctx.stroke();

  // Signature Italian crimson leather stitch arc along upper telescope hood
  ctx.beginPath();
  ctx.arc(cx, cy, r + 29, Math.PI * 0.84, Math.PI * 2.16);
  ctx.strokeStyle = isNight ? 'rgba(220, 38, 38, 0.72)' : 'rgba(185, 28, 28, 0.85)';
  ctx.lineWidth = 2.5;
  ctx.setLineDash([8, 6]);
  ctx.stroke();
  ctx.setLineDash([]);

  // Deep tunnel inner wall shadow cone
  const tunnelGrad = ctx.createRadialGradient(cx, cy + 12, r * 0.85, cx, cy, r + 24);
  tunnelGrad.addColorStop(0, 'rgba(0,0,0,0)');
  tunnelGrad.addColorStop(0.65, 'rgba(0,0,0,0.68)');
  tunnelGrad.addColorStop(1, 'rgba(0,0,0,0.92)');
  ctx.beginPath();
  ctx.arc(cx, cy, r + 24, 0, Math.PI * 2);
  ctx.fillStyle = tunnelGrad;
  ctx.fill();

  // Machined metallic inner lip
  drawBezel(ctx, cx, cy, r, 12, isNight ? METAL_DARK : METAL_TITANIUM, {
    shadowAlpha: 0.85,
    innerRimColor: '#050406',
    innerLipHighlight: true,
  });

  // Fine polished chrome inner accent ring (heritage Veglia trim)
  ctx.beginPath();
  ctx.arc(cx, cy, r + 2.5, 0, Math.PI * 2);
  ctx.strokeStyle = isNight ? 'rgba(226,232,240,0.34)' : 'rgba(241,245,249,0.58)';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  ctx.restore();
}

function drawStaticAlfaPod(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  isRpm: boolean,
  isNight: boolean
): void {
  drawCannocchialeHood(ctx, cx, cy, r, isNight);

  // Dial face with fine matte radial tone
  drawSunburst(
    ctx,
    cx,
    cy,
    r,
    isNight ? '#1b1416' : '#262123',
    isNight ? '#060506' : '#100d0e',
    isNight ? 'rgba(220, 38, 38, 0.032)' : 'rgba(255, 255, 255, 0.03)',
    72
  );

  // Subtle concentric chapter rings
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r - 8, START_ANGLE, END_ANGLE);
  ctx.strokeStyle = isNight ? 'rgba(255,255,255,0.14)' : 'rgba(248,250,252,0.22)';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, r - 38, START_ANGLE, END_ANGLE);
  ctx.strokeStyle = isNight ? 'rgba(220,38,38,0.18)' : 'rgba(220,38,38,0.26)';
  ctx.lineWidth = 1;
  ctx.stroke();

  // Redline shaded arc segment on tachometer (6.8 -> 8.0)
  if (isRpm) {
    const redStartA = START_ANGLE + (6.8 / MAX_RPM_K) * (END_ANGLE - START_ANGLE);
    ctx.beginPath();
    ctx.arc(cx, cy, r - 22, redStartA, END_ANGLE);
    ctx.strokeStyle = isNight ? 'rgba(239, 68, 68, 0.28)' : 'rgba(220, 38, 38, 0.34)';
    ctx.lineWidth = 22;
    ctx.stroke();

    // Inner redline crisp arc
    ctx.beginPath();
    ctx.arc(cx, cy, r - 11, redStartA, END_ANGLE);
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 3;
    ctx.stroke();
  }
  ctx.restore();

  // Precision dial ticks & SIGNATURE INVERTED LOWER NUMERALS
  drawDialTicks(ctx, cx, cy, r, {
    min: 0,
    max: isRpm ? MAX_RPM_K : MAX_SPEED,
    startAngle: START_ANGLE,
    endAngle: END_ANGLE,
    majorStep: isRpm ? 1 : 20,
    midStep: isRpm ? 0.5 : 10,
    minorStep: isRpm ? 0.2 : 5,
    labelStep: isRpm ? 1 : 20,
    redlineStart: isRpm ? 6.8 : undefined,
    tickOuterOffset: 10,
    majorLength: 26,
    midLength: 17,
    minorLength: 10,
    labelRadiusOffset: isRpm ? 64 : 62,
    majorWidth: 3.1,
    midWidth: 2,
    minorWidth: 1.2,
    majorColor: isNight ? '#f8f5f0' : '#ffffff',
    minorColor: isNight ? 'rgba(248, 245, 240, 0.36)' : 'rgba(248, 250, 252, 0.45)',
    redlineColor: '#ef4444',
    labelColor: isNight ? '#f5f2eb' : '#f8fafc',
    labelFont: isRpm
      ? 'italic 700 33px Georgia, "Instrument Serif", serif'
      : 'italic 700 22px Georgia, "Instrument Serif", serif',
    glowColor: isNight ? 'rgba(255, 240, 232, 0.35)' : null,
    glowBlur: 7,
    invertBottomLabels: true,
  });

  // Classic Italian dial inscriptions
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.fillStyle = isNight ? '#f1ede6' : '#f8fafc';
  ctx.font = 'italic 700 17px Georgia, "Instrument Serif", serif';
  ctx.fillText(isRpm ? 'GIRI × 1000' : 'KM / H', cx, cy - r * 0.34);

  ctx.fillStyle = '#ef4444';
  ctx.font = '600 11px "JetBrains Mono", monospace';
  ctx.fillText(isRpm ? 'MILANO · HERITAGE' : 'CANNOCCHIALE · 1962', cx, cy - r * 0.24);

  // Small metallic recessed digital window frame at lower right quadrant of each pod
  const boxX = cx + r * 0.12;
  const boxY = cy + r * 0.36;
  const boxW = r * 0.44;
  const boxH = r * 0.22;

  ctx.fillStyle = isNight ? '#080607' : '#0f0c0d';
  ctx.beginPath();
  ctx.roundRect(boxX, boxY, boxW, boxH, 8);
  ctx.fill();
  ctx.strokeStyle = isNight ? 'rgba(220,38,38,0.42)' : 'rgba(226,232,240,0.32)';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // Inner subtle shadow for deep recessed aperture
  ctx.strokeStyle = 'rgba(0,0,0,0.75)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(boxX + 1.5, boxY + 1.5, boxW - 3, boxH - 3, 7);
  ctx.stroke();

  ctx.restore();
}

export const alfaCannocchialeRenderer: GaugeRenderer = {
  renderStatic(ctx: CanvasRenderingContext2D, vp: RenderViewport, state: TelemetryState): void {
    const isNight = state.nightMode;
    const layout = getLayout(vp);

    // Sculpted Italian dashboard binnacle background
    const bg = ctx.createRadialGradient(
      vp.width / 2,
      vp.height * 0.42,
      80,
      vp.width / 2,
      vp.height / 2,
      vp.width * 0.68
    );
    if (isNight) {
      bg.addColorStop(0, '#180c0f');
      bg.addColorStop(0.55, '#0b0709');
      bg.addColorStop(1, '#040305');
    } else {
      bg.addColorStop(0, '#2e2528');
      bg.addColorStop(0.58, '#1a1517');
      bg.addColorStop(1, '#0e0b0d');
    }
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, vp.width, vp.height);

    // Subtle leather dashboard upper cowling bridge linking the twin telescopes
    ctx.save();
    const bridgeY = layout.cy - layout.r - 44;
    const bridgeGrad = ctx.createLinearGradient(0, bridgeY, 0, bridgeY + 90);
    bridgeGrad.addColorStop(0, isNight ? 'rgba(42,24,28,0.55)' : 'rgba(72,56,60,0.6)');
    bridgeGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = bridgeGrad;
    ctx.beginPath();
    ctx.moveTo(layout.leftCx, bridgeY);
    ctx.quadraticCurveTo(vp.width / 2, bridgeY + (layout.isWide ? 42 : 52), layout.rightCx, bridgeY);
    ctx.lineTo(layout.rightCx, layout.cy + layout.r);
    ctx.lineTo(layout.leftCx, layout.cy + layout.r);
    ctx.closePath();
    ctx.fill();

    // Top stitched seam across the bridge
    ctx.beginPath();
    ctx.moveTo(layout.leftCx + layout.r * 0.65, bridgeY + 18);
    ctx.quadraticCurveTo(
      vp.width / 2,
      bridgeY + (layout.isWide ? 48 : 58),
      layout.rightCx - layout.r * 0.65,
      bridgeY + 18
    );
    ctx.strokeStyle = isNight ? 'rgba(220,38,38,0.42)' : 'rgba(220,38,38,0.58)';
    ctx.lineWidth = 2;
    ctx.setLineDash([7, 6]);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // Gallery mode: sculpted central horology plaque between the two telescopes (generous clearance from both hoods)
    if (!layout.isWide) {
      const cx = vp.width / 2;
      const py = layout.cy - 144;
      const pw = 114;
      const ph = 288;
      ctx.save();
      ctx.fillStyle = isNight ? 'rgba(12, 8, 10, 0.88)' : 'rgba(22, 17, 19, 0.88)';
      ctx.beginPath();
      ctx.roundRect(cx - pw / 2, py, pw, ph, 16);
      ctx.fill();
      ctx.strokeStyle = isNight ? 'rgba(255,255,255,0.11)' : 'rgba(255,255,255,0.18)';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      drawTricoloreBar(ctx, cx, py + 24, 48, 4);

      ctx.fillStyle = isNight ? '#8e93a0' : '#cbd5e1';
      ctx.font = '600 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('DNA · RACE', cx, py + 44);
      ctx.fillText('MARCIA', cx, py + 154);
      ctx.fillText('TEMP', cx, py + 200);
      ctx.fillText('CARB.', cx, py + 244);
      ctx.restore();
    } else {
      // Cockpit-wide center stage frame bezel
      ctx.save();
      ctx.strokeStyle = isNight ? 'rgba(220,38,38,0.22)' : 'rgba(255,255,255,0.18)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(664, 84, 592, 552, 22);
      ctx.stroke();
      ctx.restore();
    }

    // Draw both Cannocchiale static dials
    drawStaticAlfaPod(ctx, layout.leftCx, layout.cy, layout.r, false, isNight);
    drawStaticAlfaPod(ctx, layout.rightCx, layout.cy, layout.r, true, isNight);

    // Subtle domed crystal glare on both dials (static sheen)
    drawSapphireGlassReflection(ctx, layout.leftCx, layout.cy, layout.r, isNight ? 0.12 : 0.2);
    drawSapphireGlassReflection(ctx, layout.rightCx, layout.cy, layout.r, isNight ? 0.12 : 0.2);
  },

  renderDynamic(ctx: CanvasRenderingContext2D, vp: RenderViewport, state: TelemetryState): void {
    const isNight = state.nightMode;
    const layout = getLayout(vp);
    const ign = Math.max(0.18, state.ignition);

    // Center stage in cockpit-wide mode
    if (layout.isWide) {
      drawCenterStage(ctx, 668, 88, 584, 544, state, '#dc2626', {
        styleVariant: 'classic',
        feather: true,
        featherBg: isNight ? 'rgba(8, 5, 7, 0.96)' : 'rgba(26, 21, 23, 0.92)',
        borderRadius: 20,
      });
    } else {
      // Gallery mode center telemetry bridge readouts
      const cx = vp.width / 2;
      const py = layout.cy - 144;
      ctx.save();
      ctx.globalAlpha = ign;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      // Active gear inside center plaque
      const gearText = state.gear === 'P' ? 'P' : state.gear === 'N' ? 'N' : state.gear;
      ctx.fillStyle = state.rpm >= 6600 ? '#ef4444' : '#f8f5f0';
      if (isNight) {
        ctx.shadowColor = state.rpm >= 6600 ? 'rgba(239,68,68,0.8)' : 'rgba(255,255,255,0.28)';
        ctx.shadowBlur = 12;
      }
      ctx.font = 'italic 700 58px Georgia, "Instrument Serif", serif';
      ctx.fillText(gearText, cx, py + 108);
      ctx.shadowBlur = 0;

      // Coolant bar
      const tempNorm = Math.max(0, Math.min(1, (state.coolantTempC - 60) / 60));
      const barW = 76;
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      ctx.beginPath();
      ctx.roundRect(cx - barW / 2, py + 214, barW, 6, 3);
      ctx.fill();
      ctx.fillStyle = tempNorm > 0.8 ? '#ef4444' : '#f59e0b';
      ctx.beginPath();
      ctx.roundRect(cx - barW / 2, py + 214, barW * tempNorm, 6, 3);
      ctx.fill();

      // Fuel bar
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      ctx.beginPath();
      ctx.roundRect(cx - barW / 2, py + 258, barW, 6, 3);
      ctx.fill();
      ctx.fillStyle = state.fuelPct < 0.2 ? '#ef4444' : '#e2e8f0';
      ctx.beginPath();
      ctx.roundRect(cx - barW / 2, py + 258, barW * state.fuelPct, 6, 3);
      ctx.fill();
      ctx.restore();
    }

    // Subtle redline ambient glow inside tachometer pod at high RPM
    if (state.rpm > 6200) {
      const heat = Math.min(1, (state.rpm - 6200) / 1400);
      const redHalo = ctx.createRadialGradient(
        layout.rightCx,
        layout.cy,
        layout.r * 0.4,
        layout.rightCx,
        layout.cy,
        layout.r
      );
      redHalo.addColorStop(0, 'rgba(220,38,38,0)');
      redHalo.addColorStop(1, `rgba(239,68,68,${(heat * (isNight ? 0.28 : 0.16)).toFixed(3)})`);
      ctx.fillStyle = redHalo;
      ctx.beginPath();
      ctx.arc(layout.rightCx, layout.cy, layout.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Dynamic digital inset pills inside each pod
    ctx.save();
    ctx.globalAlpha = ign;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Left pod digital speed
    const lBoxCx = layout.leftCx + layout.r * 0.34;
    const lBoxCy = layout.cy + layout.r * 0.47;
    ctx.fillStyle = '#f8f5f0';
    ctx.font = `700 ${Math.round(layout.r * 0.148)}px "JetBrains Mono", monospace`;
    ctx.fillText(String(Math.round(state.speedKmh)).padStart(3, '0'), lBoxCx, lBoxCy);

    // Right pod digital gear/mode
    const rBoxCx = layout.rightCx + layout.r * 0.34;
    const rBoxCy = layout.cy + layout.r * 0.47;
    const gearPill =
      state.gear === 'P' || state.gear === 'N' ? state.gear : `M${state.gear}`;
    ctx.fillStyle = state.rpm >= 6800 ? '#ef4444' : '#f8f5f0';
    ctx.font = `700 ${Math.round(layout.r * 0.148)}px "JetBrains Mono", monospace`;
    ctx.fillText(gearPill, rBoxCx, rBoxCy);
    ctx.restore();

    // Left speedometer needle (6 o'clock clockwise)
    const speedRatio = Math.max(0, Math.min(1.01, state.speedKmh / MAX_SPEED));
    const speedAngle = START_ANGLE + speedRatio * (END_ANGLE - START_ANGLE);
    drawNeedle(ctx, layout.leftCx, layout.cy, layout.r - 22, 36, speedAngle, {
      colorTop: '#ff4b3e',
      colorBottom: '#991b1b',
      glowColor: isNight ? 'rgba(239, 68, 68, 0.72)' : null,
      glowBlur: 18,
      hubRadius: 23,
      hubColorLight: '#e2e8f0',
      hubColorDark: '#0b0a0c',
      halfWidth: 5.4,
    });

    // Right tachometer needle (6 o'clock clockwise)
    const rpmRatio = Math.max(0, Math.min(1.01, state.rpm / (MAX_RPM_K * 1000)));
    const rpmAngle = START_ANGLE + rpmRatio * (END_ANGLE - START_ANGLE);
    drawNeedle(ctx, layout.rightCx, layout.cy, layout.r - 22, 36, rpmAngle, {
      colorTop: '#ff4b3e',
      colorBottom: '#991b1b',
      glowColor: isNight ? 'rgba(239, 68, 68, 0.78)' : null,
      glowBlur: state.rpm >= 6800 ? 24 : 18,
      hubRadius: 23,
      hubColorLight: '#e2e8f0',
      hubColorDark: '#0b0a0c',
      halfWidth: 5.4,
    });

    // Fine metallic inner boss ring on center hubs
    for (const cx of [layout.leftCx, layout.rightCx]) {
      ctx.save();
      const capGrad = ctx.createLinearGradient(cx - 10, layout.cy - 10, cx + 10, layout.cy + 10);
      for (const [stop, col] of METAL_LIGHT) capGrad.addColorStop(stop, col);
      ctx.beginPath();
      ctx.arc(cx, layout.cy, 8.5, 0, Math.PI * 2);
      ctx.fillStyle = capGrad;
      ctx.fill();
      ctx.restore();
    }

    if (layout.isWide) {
      drawMuseumChromeBar(ctx, vp, state, {
        accentColor: '#ef4444',
        title: 'ALFA ROMEO CANNOCCHIALE · MILANO HERITAGE',
        nightMode: isNight,
      });
    }
  },
};
