import {
  LOGICAL_VIEWPORTS,
  type GaugeDefinition,
  type RenderViewport,
  type TelemetryState,
} from '../gauges/types';
import { createDefaultTelemetryState } from './physics';

/**
 * Dual-layer offscreen-cached Canvas 2D Render Host.
 * - Maintains an offscreen `staticCanvas` for static bezels, textures, and dial markings.
 * - Automatically maps logical coordinates (1440x810 for 'gallery', 1920x720 for 'cockpit-wide')
 *   onto Retina backing buffers capped at 2x DPR.
 * - Composites static + dynamic layers within a < 4ms frame budget at 60fps.
 */
export class GaugeRenderHost {
  private readonly activeCanvas: HTMLCanvasElement;
  private readonly activeCtx: CanvasRenderingContext2D;
  private readonly staticCanvas: HTMLCanvasElement;
  private readonly staticCtx: CanvasRenderingContext2D;

  private lastCacheKey = '';
  private backingWidth = 0;
  private backingHeight = 0;

  constructor(canvas: HTMLCanvasElement) {
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) {
      throw new Error('GaugeRenderHost: Unable to acquire 2D rendering context.');
    }
    this.activeCanvas = canvas;
    this.activeCtx = ctx;

    this.staticCanvas = document.createElement('canvas');
    const sCtx = this.staticCanvas.getContext('2d', { alpha: false });
    if (!sCtx) {
      throw new Error('GaugeRenderHost: Unable to acquire offscreen static 2D context.');
    }
    this.staticCtx = sCtx;
  }

  public invalidate(): void {
    this.lastCacheKey = '';
  }

  public render(gauge: GaugeDefinition, state: TelemetryState): void {
    const logical = LOGICAL_VIEWPORTS[state.aspectMode];
    const dpr = Math.min(typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1, 2);

    // Measure CSS layout dimensions; fallback to logical size if not yet mounted
    const cssW = this.activeCanvas.clientWidth || logical.width;
    const cssH = this.activeCanvas.clientHeight || logical.height;

    const targetW = Math.max(
      1,
      Math.min(Math.round(cssW * dpr), Math.round(logical.width * dpr))
    );
    const targetH = Math.max(
      1,
      Math.min(Math.round(cssH * dpr), Math.round(logical.height * dpr))
    );

    if (this.backingWidth !== targetW || this.backingHeight !== targetH) {
      this.backingWidth = targetW;
      this.backingHeight = targetH;
      this.activeCanvas.width = targetW;
      this.activeCanvas.height = targetH;
      this.staticCanvas.width = targetW;
      this.staticCanvas.height = targetH;
      this.lastCacheKey = '';
    }

    const scaleX = this.backingWidth / logical.width;
    const scaleY = this.backingHeight / logical.height;
    const vp: RenderViewport = {
      width: logical.width,
      height: logical.height,
      aspectMode: state.aspectMode,
      dpr,
    };

    if (gauge.renderer.dynamicStaticLayer) {
      // Dynamic static mode: draw both layers directly in logical coordinates
      this.activeCtx.setTransform(scaleX, 0, 0, scaleY, 0, 0);
      this.activeCtx.clearRect(0, 0, logical.width, logical.height);
      gauge.renderer.renderStatic(this.activeCtx, vp, state);
      this.activeCtx.save();
      gauge.renderer.renderDynamic(this.activeCtx, vp, state);
      this.activeCtx.restore();
      return;
    }

    const cacheKey = `${gauge.meta.id}|${state.aspectMode}|${state.nightMode ? 1 : 0}|${state.centerMode}|${this.backingWidth}x${this.backingHeight}`;

    if (cacheKey !== this.lastCacheKey) {
      this.staticCtx.setTransform(scaleX, 0, 0, scaleY, 0, 0);
      this.staticCtx.clearRect(0, 0, logical.width, logical.height);
      this.staticCtx.save();
      gauge.renderer.renderStatic(this.staticCtx, vp, state);
      this.staticCtx.restore();
      this.lastCacheKey = cacheKey;
    }

    // 1:1 physical pixel blit of cached static layer
    this.activeCtx.setTransform(1, 0, 0, 1, 0, 0);
    this.activeCtx.drawImage(this.staticCanvas, 0, 0);

    // Overlay 60fps dynamic layer in logical coordinates
    this.activeCtx.setTransform(scaleX, 0, 0, scaleY, 0, 0);
    this.activeCtx.save();
    gauge.renderer.renderDynamic(this.activeCtx, vp, state);
    this.activeCtx.restore();
  }

  public dispose(): void {
    this.staticCanvas.width = 0;
    this.staticCanvas.height = 0;
    this.lastCacheKey = '';
  }
}

/**
 * Renders a crisp Retina thumbnail frame of any exhibit onto a gallery card canvas.
 * Supports optional hover sweep state overrides.
 */
export function renderThumbnail(
  canvas: HTMLCanvasElement,
  gauge: GaugeDefinition,
  stateOverrides: Partial<TelemetryState> = {}
): void {
  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) return;

  const state = createDefaultTelemetryState({
    aspectMode: 'gallery',
    nightMode: true,
    ignition: 1,
    speedKmh: Math.round(gauge.meta.physics.maxSpeedKmh * 0.34),
    rpm: Math.round(gauge.meta.physics.redlineRpm * 0.42),
    maxRpm: gauge.meta.physics.maxRpm,
    gear: '3',
    throttle: 0.35,
    specialProgress: gauge.meta.specialControl?.defaultActive ? 1 : 0,
    nightPanelActive: false,
    saabTachAlpha: 1,
    ...stateOverrides,
  });

  const logical = LOGICAL_VIEWPORTS[state.aspectMode];
  const dpr = Math.min(typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1, 2);
  const cssW = canvas.clientWidth || 480;
  const cssH = canvas.clientHeight || Math.round((cssW * logical.height) / logical.width);

  const targetW = Math.max(1, Math.round(cssW * dpr));
  const targetH = Math.max(1, Math.round(cssH * dpr));

  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }

  const vp: RenderViewport = {
    width: logical.width,
    height: logical.height,
    aspectMode: state.aspectMode,
    dpr,
  };

  ctx.setTransform(targetW / logical.width, 0, 0, targetH / logical.height, 0, 0);
  ctx.clearRect(0, 0, logical.width, logical.height);
  ctx.save();
  gauge.renderer.renderStatic(ctx, vp, state);
  ctx.restore();
  ctx.save();
  gauge.renderer.renderDynamic(ctx, vp, state);
  ctx.restore();
}
