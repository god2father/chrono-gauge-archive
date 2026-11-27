export type HallId = 'hall-1' | 'hall-2' | 'hall-3' | 'hall-4' | 'hall-5';

export type DecadeId = '1960s' | '1980s' | '1990s' | '2000s' | '2010s' | '2020s';

export type Locale = 'zh' | 'en';

export type GearValue = 'P' | 'N' | '1' | '2' | '3' | '4' | '5' | '6' | '7';

export type CenterMode = 'map' | 'music' | 'clean';

export type AspectMode = 'gallery' | 'cockpit-wide';

export type EngineType =
  | 'flat6'
  | 'v10'
  | 'v12'
  | 'v8'
  | 'i4-highrev'
  | 'i6'
  | 'turbo4'
  | 'ev-luxury';

export interface LocalizedText {
  zh: string;
  en: string;
}

/**
 * Interactive callout hotspot anchored in normalized canvas coordinates (0..1).
 * Works consistently across responsive container sizes.
 */
export interface GaugeHotspot {
  id: string;
  /** Normalized horizontal position (0 = left edge, 1 = right edge) */
  x: number;
  /** Normalized vertical position (0 = top edge, 1 = bottom edge) */
  y: number;
  title: LocalizedText;
  description: LocalizedText;
}

export interface SpecialControlSpec {
  id: string;
  label: LocalizedText;
  activeLabel?: LocalizedText;
  description: LocalizedText;
  type: 'toggle' | 'trigger';
  defaultActive?: boolean;
}

export interface PhysicsProfile {
  /** Second-order spring constant k (e.g. 90 for luxury heavy needles, 220 for track supercars) */
  needleStiffness: number;
  /** Second-order damping coefficient c (e.g. 14..26) */
  needleDamping: number;
  /** Top dial speed in km/h (e.g. 260, 300, 320, 360) */
  maxSpeedKmh: number;
  /** Full-scale tachometer ceiling (e.g. 7000, 8000, 9000, 10000) */
  maxRpm: number;
  /** Redline onset RPM (e.g. 6500, 8200, 9000) */
  redlineRpm: number;
  /** Warm idle RPM (e.g. 850, 950, 0 for EV) */
  idleRpm: number;
  /** Optional 7-speed gear speed ceilings in km/h [g1, g2, g3, g4, g5, g6, g7] */
  gearRatios?: number[];
  /** Acoustic synthesis profile for optional Web Audio engine sound */
  engineType: EngineType;
}

export interface TelemetryState {
  /** Current vehicle speed in km/h (0 ~ maxSpeedKmh) */
  speedKmh: number;
  /** Current engine speed in RPM (0 ~ maxRpm) */
  rpm: number;
  /** Redline / scale upper bound for current exhibit */
  maxRpm: number;
  /** Current engaged gear */
  gear: GearValue;
  /** Throttle pedal demand 0.0 ~ 1.0 (Rolls-Royce Power Reserve consumes 1 - throttle directly) */
  throttle: number;
  /** Ignition power-on & self-check progress 0.0 ~ 1.0 */
  ignition: number;
  /** Night luminescence vs daylight metallic illumination */
  nightMode: boolean;
  /** Smoothly interpolated exhibit-specific feature progress 0.0 ~ 1.0 (e.g. LFA ring slide, Audi RS map zoom) */
  specialProgress: number;
  /** Saab Night Panel toggle state */
  nightPanelActive: boolean;
  /** Smoothly interpolated Saab tachometer visibility (0.06 dormant -> 1.0 awakened above 4500 rpm) */
  saabTachAlpha: number;
  /** Center infotainment/telemetry stage mode in 1920x720 cockpit-wide view */
  centerMode: CenterMode;
  /** Active viewport presentation aspect */
  aspectMode: AspectMode;
  /** Simulated fuel level 0.0 ~ 1.0 */
  fuelPct: number;
  /** Simulated coolant temperature in Celsius (70 ~ 110) */
  coolantTempC: number;
  /** Monotonic elapsed simulation clock in seconds */
  elapsedSec: number;
}

export interface RenderViewport {
  /** Logical canvas width: 1440 ('gallery') or 1920 ('cockpit-wide') */
  width: number;
  /** Logical canvas height: 810 ('gallery') or 720 ('cockpit-wide') */
  height: number;
  aspectMode: AspectMode;
  /** Device pixel ratio capped at 2 */
  dpr: number;
}

export const LOGICAL_VIEWPORTS: Record<AspectMode, { width: number; height: number }> = {
  gallery: { width: 1440, height: 810 },
  'cockpit-wide': { width: 1920, height: 720 },
};

export interface GaugeRenderer {
  /**
   * Static offscreen layer: painted only on exhibit / aspect / night / centerMode / size changes.
   * Draw dial backplates, bezels, knurling, perlage/carbon textures, fixed ticks & inscriptions here.
   */
  renderStatic(ctx: CanvasRenderingContext2D, vp: RenderViewport, state: TelemetryState): void;
  /**
   * 60fps active dynamic layer: composited on top of the cached static layer every animation frame.
   * Draw needles, luminous arcs, rotating gears, shift LEDs, digital readouts, moving rings, etc.
   */
  renderDynamic(ctx: CanvasRenderingContext2D, vp: RenderViewport, state: TelemetryState): void;
  /**
   * Optional flag: set true only if the static layer itself must re-render every frame
   * (prefer putting moving elements into renderDynamic to preserve < 4ms frame budget).
   */
  dynamicStaticLayer?: boolean;
}

export interface GaugeMeta {
  id: string;
  /** Curated archive index, e.g. '01' .. '19' */
  archiveNo: string;
  hall: HallId;
  decade: DecadeId;
  yearLabel: string;
  origin: LocalizedText;
  name: LocalizedText;
  subtitle: LocalizedText;
  representativeModel: LocalizedText;
  designSchool: LocalizedText;
  tagline: LocalizedText;
  /** Primary accent hex color used for UI highlights and subtle stage accents */
  accentColor: string;
  /** Low-saturation radial ambient glow behind the exhibition stage (CSS color/rgba) */
  ambientGlow: string;
  craftKeywords: LocalizedText[];
  /** 200-350 word curator's essay explaining historical significance & craft */
  essay: LocalizedText;
  /** Exactly 3 signature design highlights */
  highlights: LocalizedText[];
  /** Exactly 3 normalized-coordinate interactive hotspots */
  hotspots: GaugeHotspot[];
  physics: PhysicsProfile;
  specialControl?: SpecialControlSpec;
  supportsCenterStage?: boolean;
}

export interface GaugeDefinition {
  meta: GaugeMeta;
  renderer: GaugeRenderer;
}

export interface HallMeta {
  id: HallId;
  roman: string;
  name: LocalizedText;
  subtitle: LocalizedText;
  description: LocalizedText;
}
