import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Compass,
  Crosshair,
  Maximize2,
  Minimize2,
  Monitor,
  Music,
  RectangleHorizontal,
  Sparkles,
  X,
} from 'lucide-react';
import type {
  AspectMode,
  CenterMode,
  GaugeDefinition,
  GaugeHotspot,
  Locale,
} from '../gauges/types';
import { getHallMeta } from '../gauges/registry';
import { TelemetrySimulator } from '../engine/physics';
import { GaugeRenderHost } from '../engine/renderHost';
import { EngineAudioSynth } from '../engine/audioSynth';
import { TRANSLATIONS, pick } from '../i18n/translations';
import {
  configureSim,
  readSpecial,
  safeRender,
  stageBus,
  useVisibleLoop,
  writeSpecial,
} from '../lib/stage';
import ControlDeck, { type TelemetrySnapshot } from './ControlDeck';
import CuratorDossier from './CuratorDossier';

interface CockpitStageProps {
  gauge: GaugeDefinition | null;
  index: number;
  total: number;
  locale: Locale;
  nightMode: boolean;
  aspectMode: AspectMode;
  centerMode: CenterMode;
  soundEnabled: boolean;
  ignitionNonce: number;
  fullscreenNonce: number;
  onPrev: () => void;
  onNext: () => void;
  onNightModeChange: (night: boolean) => void;
  onAspectModeChange: (mode: AspectMode) => void;
  onCenterModeChange: (mode: CenterMode) => void;
  onSoundToggle: () => void;
}

function getBubblePositionClass(h: GaugeHotspot): string {
  const horiz =
    h.x < 0.28
      ? 'left-0 translate-x-0'
      : h.x > 0.72
        ? 'right-0 translate-x-0'
        : 'left-1/2 -translate-x-1/2';
  const vert = h.y < 0.36 ? 'top-full mt-3' : 'bottom-full mb-3';
  return `${horiz} ${vert}`;
}

export default function CockpitStage({
  gauge,
  index,
  total,
  locale,
  nightMode,
  aspectMode,
  centerMode,
  soundEnabled,
  ignitionNonce,
  fullscreenNonce,
  onPrev,
  onNext,
  onNightModeChange,
  onAspectModeChange,
  onCenterModeChange,
  onSoundToggle,
}: CockpitStageProps) {
  const t = TRANSLATIONS[locale];
  const sectionRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const hostRef = useRef<GaugeRenderHost | null>(null);
  const simRef = useRef<TelemetrySimulator | null>(null);
  const audioRef = useRef<EngineAudioSynth | null>(null);
  const lastUiSyncRef = useRef(0);
  const prevGaugeIdRef = useRef<string | null>(null);
  const prevIgnitionNonceRef = useRef(ignitionNonce);

  const [revving, setRevving] = useState(false);
  const [manualMode, setManualMode] = useState(false);
  const [specialActive, setSpecialActive] = useState(false);
  const [hotspotsOn, setHotspotsOn] = useState(true);
  const [pinnedHotspotId, setPinnedHotspotId] = useState<string | null>(null);
  const [hoveredHotspotId, setHoveredHotspotId] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [pseudoFs, setPseudoFs] = useState(false);
  const [telemetry, setTelemetry] = useState<TelemetrySnapshot>({
    speedKmh: 0,
    rpm: 850,
    maxRpm: 8000,
    gear: 'P',
    throttle: 0,
    ignition: 1,
    saabTachAlpha: 1,
  });

  // Lazily instantiate simulator and audio synth once
  if (!simRef.current) {
    simRef.current = new TelemetrySimulator(gauge?.meta.physics, {
      nightMode,
      aspectMode,
      centerMode,
    });
  }
  if (!audioRef.current) {
    audioRef.current = new EngineAudioSynth();
  }

  // Dispose audio on unmount
  useEffect(() => {
    return () => {
      audioRef.current?.dispose();
      audioRef.current = null;
    };
  }, []);

  // Sync exhibit profile, ignition sweep, and audio engine profile
  useEffect(() => {
    const sim = simRef.current;
    if (!sim || !gauge) return;

    const changedGauge = prevGaugeIdRef.current !== gauge.meta.id;
    const forcedIgnite = prevIgnitionNonceRef.current !== ignitionNonce;
    prevGaugeIdRef.current = gauge.meta.id;
    prevIgnitionNonceRef.current = ignitionNonce;

    if (changedGauge || forcedIgnite) {
      configureSim(sim, gauge, true);
      setSpecialActive(readSpecial(sim, gauge));
      setManualMode(false);
      setRevving(false);
      setPinnedHotspotId(null);
      setHoveredHotspotId(null);
      audioRef.current?.setEngineType(gauge.meta.physics.engineType);
    }
  }, [gauge, ignitionNonce]);

  // Sync mode toggles into simulator
  useEffect(() => {
    simRef.current?.setNightMode(nightMode);
  }, [nightMode]);

  useEffect(() => {
    simRef.current?.setAspectMode(aspectMode);
    if (aspectMode === 'cockpit-wide') {
      setPinnedHotspotId(null);
      setHoveredHotspotId(null);
    }
  }, [aspectMode]);

  useEffect(() => {
    simRef.current?.setCenterMode(centerMode);
  }, [centerMode]);

  // Sync sound enabled state
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (gauge) audio.setEngineType(gauge.meta.physics.engineType);
    audio.setEnabled(soundEnabled);
  }, [soundEnabled, gauge]);

  // Mount GaugeRenderHost on canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !gauge) return;
    const host = new GaugeRenderHost(canvas);
    hostRef.current = host;
    return () => {
      host.dispose();
      hostRef.current = null;
    };
  }, [Boolean(gauge)]);

  // Invalidate static layer cache on window resize or fullscreen changes
  useEffect(() => {
    const onResize = () => hostRef.current?.invalidate();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const toggleFullscreen = useCallback(async () => {
    const el = frameRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      try {
        await document.exitFullscreen();
      } catch {
        setIsFullscreen(false);
      }
      return;
    }
    if (pseudoFs) {
      setPseudoFs(false);
      setIsFullscreen(false);
      return;
    }
    if (typeof el.requestFullscreen === 'function') {
      try {
        await el.requestFullscreen();
        return;
      } catch {
        // Fallback to pseudo fullscreen below
      }
    }
    setPseudoFs(true);
    setIsFullscreen(true);
  }, [pseudoFs]);

  // Track native fullscreen changes & Esc exit for pseudo fullscreen
  useEffect(() => {
    const onFsChange = () => {
      const active = Boolean(document.fullscreenElement);
      setIsFullscreen(active || pseudoFs);
      hostRef.current?.invalidate();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && pseudoFs) {
        setPseudoFs(false);
        setIsFullscreen(false);
      }
    };
    document.addEventListener('fullscreenchange', onFsChange);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('fullscreenchange', onFsChange);
      document.removeEventListener('keydown', onKey);
    };
  }, [pseudoFs]);

  // React to global 'F' keyboard shortcut
  const prevFsNonceRef = useRef(fullscreenNonce);
  useEffect(() => {
    if (prevFsNonceRef.current !== fullscreenNonce) {
      prevFsNonceRef.current = fullscreenNonce;
      void toggleFullscreen();
    }
  }, [fullscreenNonce, toggleFullscreen]);

  // Register cockpit with global keyboard/throttle bus
  useEffect(() => {
    if (!gauge) return;
    return stageBus.register('cockpit', {
      setThrottle: (held) => {
        const sim = simRef.current;
        if (!sim) return;
        sim.setThrottleHeld(held);
        setRevving(held);
        if (held) setManualMode(false);
      },
      ignite: () => {
        simRef.current?.triggerIgnition();
        setManualMode(false);
        setRevving(false);
      },
    });
  }, [gauge]);

  // Visibility-gated 60fps loop
  useVisibleLoop(
    sectionRef,
    (dtSec, nowSec) => {
      const sim = simRef.current;
      const host = hostRef.current;
      if (!sim || !host || !gauge) return;
      const state = sim.step(dtSec);
      safeRender(() => host.render(gauge, state), `cockpit:${gauge.meta.id}`);
      audioRef.current?.update(state);

      if (nowSec - lastUiSyncRef.current >= 0.045) {
        lastUiSyncRef.current = nowSec;
        setTelemetry({
          speedKmh: state.speedKmh,
          rpm: state.rpm,
          maxRpm: state.maxRpm,
          gear: state.gear,
          throttle: state.throttle,
          ignition: state.ignition,
          saabTachAlpha: state.saabTachAlpha,
        });
      }
    },
    'cockpit',
    Boolean(gauge)
  );

  // Control deck callbacks
  const handleIgnite = useCallback(() => {
    simRef.current?.triggerIgnition();
    setManualMode(false);
    setRevving(false);
  }, []);

  const handleThrottleChange = useCallback((held: boolean) => {
    simRef.current?.setThrottleHeld(held);
    setRevving(held);
    if (held) setManualMode(false);
  }, []);

  const handleManualSpeed = useCallback((spd: number) => {
    simRef.current?.setManualSpeed(spd);
    setManualMode(true);
    setRevving(false);
  }, []);

  const handleManualRpm = useCallback((rpm: number) => {
    simRef.current?.setManualRpm(rpm);
    setManualMode(true);
    setRevving(false);
  }, []);

  const handleResumeAuto = useCallback(() => {
    simRef.current?.releaseManualOverride();
    setManualMode(false);
  }, []);

  const handleSpecialToggle = useCallback(() => {
    const sim = simRef.current;
    if (!sim || !gauge || !gauge.meta.specialControl) return;
    if (gauge.meta.specialControl.type === 'trigger') {
      writeSpecial(sim, gauge, true);
      setSpecialActive(true);
      window.setTimeout(() => {
        if (simRef.current) writeSpecial(simRef.current, gauge, false);
        setSpecialActive(false);
      }, 1400);
      return;
    }
    const next = !readSpecial(sim, gauge);
    writeSpecial(sim, gauge, next);
    setSpecialActive(next);
  }, [gauge]);

  // Empty-state architectural fallback
  if (!gauge) {
    return (
      <section id="cockpit" ref={sectionRef} className="relative border-b border-line py-20 sm:py-28">
        <div className="mx-auto max-w-[1520px] px-4 sm:px-6 lg:px-10">
          <div className="border border-line bg-surface/70 p-12 text-center">
            <p className="eyebrow">{t.cockpit.eyebrow}</p>
            <h2 className="mt-3 font-display text-3xl text-ink">{t.empty.title}</h2>
            <p className="mx-auto mt-3 max-w-md text-[14px] text-mute">{t.empty.body}</p>
          </div>
        </div>
      </section>
    );
  }

  const hallMeta = getHallMeta(gauge.meta.hall);
  const canShowHotspots = aspectMode === 'gallery' && gauge.meta.hotspots.length > 0;
  const secondaryLocale: Locale = locale === 'zh' ? 'en' : 'zh';
  const arStyle = {
    '--ar': aspectMode === 'cockpit-wide' ? '2.6667' : '1.7778',
  } as React.CSSProperties;

  return (
    <section
      id="cockpit"
      ref={sectionRef}
      className="relative overflow-hidden border-b border-line py-16 sm:py-24 lg:py-28"
    >
      {/* Dynamic exhibit radial ambient glow */}
      <div
        aria-hidden="true"
        className="ambient-glow absolute inset-0"
        style={{ '--chrono-glow': gauge.meta.ambientGlow } as React.CSSProperties}
      />

      <div className="relative z-10 mx-auto max-w-[1520px] px-4 sm:px-6 lg:px-10">
        {/* Top Exhibit Plaque Header */}
        <div className="mb-6 flex flex-col justify-between gap-5 border-b border-line pb-6 md:flex-row md:items-end">
          <div className="min-w-0">
            <div className="mb-2.5 flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="eyebrow">
                {t.cockpit.archiveNo}
                {gauge.meta.archiveNo}
              </span>
              <span className="text-line-strong">/</span>
              <span className="label-mono">
                HALL {hallMeta.roman} · {pick(hallMeta.name, locale)}
              </span>
              <span className="text-line-strong">/</span>
              <span className="font-mono text-[10.5px] text-mute">
                {t.cockpit.exhibitOf(index + 1, total)}
              </span>
            </div>

            <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <h2 className="font-display text-[36px] leading-[1.04] tracking-tight text-ink sm:text-[48px]">
                {pick(gauge.meta.name, locale)}
              </h2>
              <span className="font-display text-[20px] italic text-mute sm:text-[24px]">
                {pick(gauge.meta.name, secondaryLocale)}
              </span>
            </div>

            <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[11px] text-mute">
              <span>{gauge.meta.yearLabel}</span>
              <span className="text-line-strong">·</span>
              <span>{pick(gauge.meta.origin, locale)}</span>
              <span className="text-line-strong">·</span>
              <span className="text-ink/80">{pick(gauge.meta.subtitle, locale)}</span>
            </div>
          </div>

          {/* Previous / Next Exhibit Switcher */}
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={onPrev}
              aria-label={t.cockpit.prevAria}
              className="inline-flex items-center gap-1.5 border border-line-strong bg-surface/80 px-3.5 py-2.5 font-mono text-[10.5px] uppercase tracking-[0.18em] text-ink transition-colors hover:border-gold hover:text-gold"
            >
              <ChevronLeft size={14} />
              <span>{t.cockpit.prev}</span>
            </button>
            <button
              type="button"
              onClick={onNext}
              aria-label={t.cockpit.nextAria}
              className="inline-flex items-center gap-1.5 border border-line-strong bg-surface/80 px-3.5 py-2.5 font-mono text-[10.5px] uppercase tracking-[0.18em] text-ink transition-colors hover:border-gold hover:text-gold"
            >
              <span>{t.cockpit.next}</span>
              <ChevronRight size={14} />
            </button>
          </div>
        </div>

        {/* Stage Viewport Toolbar */}
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2.5">
          {/* Aspect Ratio Switcher + Wide Center Mode */}
          <div className="flex flex-wrap items-center gap-2">
            <div
              className="inline-flex border border-line bg-surface"
              role="group"
              aria-label={t.cockpit.view}
            >
              <button
                type="button"
                onClick={() => onAspectModeChange('gallery')}
                aria-pressed={aspectMode === 'gallery'}
                className={`inline-flex items-center gap-1.5 px-3 py-2 font-mono text-[10.5px] uppercase tracking-[0.14em] transition-colors ${
                  aspectMode === 'gallery'
                    ? 'bg-gold text-void font-medium'
                    : 'text-mute hover:text-ink'
                }`}
              >
                <Monitor size={12} />
                <span>{t.cockpit.viewGallery}</span>
              </button>
              <button
                type="button"
                onClick={() => onAspectModeChange('cockpit-wide')}
                aria-pressed={aspectMode === 'cockpit-wide'}
                className={`inline-flex items-center gap-1.5 border-l border-line px-3 py-2 font-mono text-[10.5px] uppercase tracking-[0.14em] transition-colors ${
                  aspectMode === 'cockpit-wide'
                    ? 'bg-gold text-void font-medium'
                    : 'text-mute hover:text-ink'
                }`}
              >
                <RectangleHorizontal size={12} />
                <span>{t.cockpit.viewWide}</span>
                <kbd className="ml-0.5 hidden opacity-70 sm:inline">W</kbd>
              </button>
            </div>

            {/* Wide-mode Center Infotainment Stage Mode (MAP / MUSIC / CLEAN) */}
            {aspectMode === 'cockpit-wide' && (
              <div
                className="rise-in inline-flex items-center border border-line bg-surface"
                role="group"
                aria-label={t.cockpit.center}
              >
                {(
                  [
                    { id: 'map', label: t.cockpit.centerMap, Icon: Compass },
                    { id: 'music', label: t.cockpit.centerMusic, Icon: Music },
                    { id: 'clean', label: t.cockpit.centerClean, Icon: Sparkles },
                  ] as const
                ).map(({ id, label, Icon }, i) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onCenterModeChange(id)}
                    aria-pressed={centerMode === id}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-2 font-mono text-[10px] uppercase tracking-[0.16em] transition-colors ${
                      i > 0 ? 'border-l border-line' : ''
                    } ${
                      centerMode === id
                        ? 'bg-gold/20 text-gold'
                        : 'text-mute hover:text-ink'
                    }`}
                  >
                    <Icon size={11} />
                    <span>{label}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Toolbar: Hotspots toggle + Fullscreen */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={!canShowHotspots}
              onClick={() => {
                setHotspotsOn((v) => !v);
                setPinnedHotspotId(null);
                setHoveredHotspotId(null);
              }}
              title={canShowHotspots ? t.cockpit.tapHotspot : t.cockpit.hotspotsWideOff}
              aria-pressed={canShowHotspots && hotspotsOn}
              className={`inline-flex items-center gap-1.5 border px-3 py-2 font-mono text-[10.5px] uppercase tracking-[0.16em] transition-colors ${
                canShowHotspots && hotspotsOn
                  ? 'border-gold/70 bg-gold/15 text-gold'
                  : 'border-line bg-surface text-mute hover:border-line-strong hover:text-ink'
              } disabled:opacity-40`}
            >
              <Crosshair size={12} />
              <span>{t.cockpit.hotspots}</span>
            </button>

            <button
              type="button"
              onClick={() => void toggleFullscreen()}
              aria-label={isFullscreen ? t.cockpit.exitFullscreen : t.cockpit.fullscreen}
              className="inline-flex items-center gap-1.5 border border-line bg-surface px-3 py-2 font-mono text-[10.5px] uppercase tracking-[0.16em] text-mute transition-colors hover:border-gold/60 hover:text-ink"
            >
              {isFullscreen ? <Minimize2 size={12} /> : <Maximize2 size={12} />}
              <span className="hidden sm:inline">
                {isFullscreen ? t.cockpit.exitFullscreen : t.cockpit.fullscreen}
              </span>
            </button>
          </div>
        </div>

        {/* Main 60fps Canvas Exhibition Frame */}
        <div
          ref={frameRef}
          style={arStyle}
          className={`stage-frame relative border border-line bg-[#040507] p-2 sm:p-3 ${
            pseudoFs ? 'is-pseudo-fs' : ''
          }`}
        >
          {!isFullscreen && (
            <div className="corner-marks" aria-hidden="true">
              <i />
            </div>
          )}

          {isFullscreen && (
            <button
              type="button"
              onClick={() => void toggleFullscreen()}
              className="absolute right-4 top-4 z-30 inline-flex items-center gap-1.5 border border-line-strong bg-void/85 px-3 py-1.5 font-mono text-[10.5px] uppercase tracking-[0.18em] text-ink backdrop-blur-md hover:border-gold hover:text-gold"
            >
              <Minimize2 size={12} />
              <span>{t.cockpit.exitFullscreen}</span>
            </button>
          )}

          <div
            className={`stage-canvas-wrap relative mx-auto w-full overflow-hidden border border-line/60 bg-black transition-[aspect-ratio] duration-500 ${
              aspectMode === 'cockpit-wide' ? 'aspect-[8/3]' : 'aspect-[16/9]'
            }`}
            onClick={(e) => {
              if (e.target === canvasRef.current) {
                setPinnedHotspotId(null);
                setHoveredHotspotId(null);
              }
            }}
          >
            <canvas
              ref={canvasRef}
              className="block h-full w-full"
              aria-label={pick(gauge.meta.name, locale)}
            />

            {/* Interactive Hotspots Layer (gallery frame) */}
            {canShowHotspots && hotspotsOn && (
              <div className="pointer-events-none absolute inset-0 z-20">
                {gauge.meta.hotspots.map((hs, idx) => {
                  const pinned = pinnedHotspotId === hs.id;
                  const open = pinned || hoveredHotspotId === hs.id;
                  return (
                    <div
                      key={hs.id}
                      style={{
                        left: `${Math.min(94, Math.max(6, hs.x * 100))}%`,
                        top: `${Math.min(92, Math.max(8, hs.y * 100))}%`,
                      }}
                      className="pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2"
                      onMouseEnter={() => setHoveredHotspotId(hs.id)}
                      onMouseLeave={() =>
                        setHoveredHotspotId((cur) => (cur === hs.id ? null : cur))
                      }
                    >
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (pinned) {
                            setPinnedHotspotId(null);
                            setHoveredHotspotId(null);
                          } else {
                            setPinnedHotspotId(hs.id);
                          }
                        }}
                        aria-label={`${idx + 1}. ${pick(hs.title, locale)}`}
                        aria-expanded={open}
                        className="group relative flex h-8 w-8 items-center justify-center rounded-full focus-visible:outline-gold"
                      >
                        <span className="hotspot-dot" />
                      </button>

                      {open && (
                        <div
                          role="tooltip"
                          onClick={(e) => e.stopPropagation()}
                          className={`rise-in absolute z-30 w-[min(272px,76vw)] border border-gold/50 bg-void/95 p-3.5 text-left shadow-2xl shadow-black/80 backdrop-blur-xl ${getBubblePositionClass(
                            hs
                          )}`}
                        >
                          <div className="mb-1.5 flex items-center justify-between gap-2">
                            <span className="eyebrow">
                              0{idx + 1} · {t.cockpit.hotspots}
                            </span>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setPinnedHotspotId(null);
                                setHoveredHotspotId(null);
                              }}
                              aria-label={t.nav.close}
                              className="text-mute hover:text-ink"
                            >
                              <X size={12} />
                            </button>
                          </div>
                          <div className="font-medium text-[13px] text-ink">
                            {pick(hs.title, locale)}
                          </div>
                          <p className="mt-1 text-[12px] leading-relaxed text-mute">
                            {pick(hs.description, locale)}
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Physical Telemetry Control Deck */}
        <ControlDeck
          gauge={gauge}
          locale={locale}
          telemetry={telemetry}
          revving={revving}
          manualMode={manualMode}
          nightMode={nightMode}
          specialActive={specialActive}
          soundEnabled={soundEnabled}
          onIgnite={handleIgnite}
          onThrottleChange={handleThrottleChange}
          onManualSpeed={handleManualSpeed}
          onManualRpm={handleManualRpm}
          onResumeAuto={handleResumeAuto}
          onNightModeChange={onNightModeChange}
          onSpecialToggle={handleSpecialToggle}
          onSoundToggle={onSoundToggle}
        />

        {/* Curator's Design Dossier */}
        <CuratorDossier gauge={gauge} locale={locale} />
      </div>
    </section>
  );
}
