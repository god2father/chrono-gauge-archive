import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeftRight, Flame, Moon, Power, RotateCcw, Sparkles, Sun } from 'lucide-react';
import type { GaugeDefinition, Locale, PhysicsProfile, TelemetryState } from '../gauges/types';
import { TelemetrySimulator } from '../engine/physics';
import { GaugeRenderHost } from '../engine/renderHost';
import { TRANSLATIONS, pick } from '../i18n/translations';
import {
  holdHandlers,
  isNightPanelControl,
  safeRender,
  stageBus,
  useVisibleLoop,
} from '../lib/stage';

interface CompareStageProps {
  gauges: GaugeDefinition[];
  locale: Locale;
}

interface ComparePreset {
  id: string;
  leftId: string;
  rightId: string;
  label: { zh: string; en: string };
}

const COMPARE_PRESETS: ComparePreset[] = [
  {
    id: 'air-vs-modern-911',
    leftId: 'singer-heritage',
    rightId: 'porsche-911',
    label: { zh: 'Singer 黑盘 vs 保时捷 911', en: 'Singer Heritage vs Porsche 911' },
  },
  {
    id: 'vfd-vs-virtual',
    leftId: 'corvette-c4-vfd',
    rightId: 'audi-rs-cockpit',
    label: { zh: 'Corvette C4 荧光管 vs Audi RS 虚拟座舱', en: 'Corvette C4 VFD vs Audi RS Cockpit' },
  },
  {
    id: 'luxury-vs-track',
    leftId: 'rolls-royce',
    rightId: 'ferrari-giallo',
    label: { zh: '劳斯莱斯动力储备 vs 法拉利摩德纳黄', en: 'Rolls-Royce vs Ferrari Giallo' },
  },
  {
    id: 'saab-vs-lfa',
    leftId: 'saab-night-panel',
    rightId: 'lexus-lfa',
    label: { zh: 'Saab 暗夜模式 vs Lexus LFA 滑环', en: 'Saab Night Panel vs Lexus LFA' },
  },
];

const SHARED_PROFILE: PhysicsProfile = {
  needleStiffness: 165,
  needleDamping: 20,
  maxSpeedKmh: 320,
  maxRpm: 9000,
  redlineRpm: 8200,
  idleRpm: 850,
  engineType: 'v10',
};

interface SideFeatureState {
  specialProgress: number;
  saabAlpha: number;
  saabHold: number;
}

function deriveGaugeState(
  shared: TelemetryState,
  gauge: GaugeDefinition,
  specialActive: boolean,
  feature: SideFeatureState,
  dtSec: number
): TelemetryState {
  const phys = gauge.meta.physics;
  const nightPanel = isNightPanelControl(gauge) && specialActive;

  // Map shared speed faithfully (clamped to gauge ceiling), and RPM proportionally across each redline
  const sharedRange = Math.max(1, SHARED_PROFILE.maxRpm - SHARED_PROFILE.idleRpm);
  const rpmRatio = Math.max(0, Math.min(1.02, (shared.rpm - SHARED_PROFILE.idleRpm) / sharedRange));
  const mappedRpm =
    shared.rpm < SHARED_PROFILE.idleRpm * 0.5
      ? (shared.rpm / Math.max(1, SHARED_PROFILE.idleRpm)) * phys.idleRpm
      : phys.idleRpm + rpmRatio * (phys.maxRpm - phys.idleRpm);

  // Smooth per-side specialProgress (0..1)
  const targetSpecial = specialActive && !isNightPanelControl(gauge) ? 1 : 0;
  feature.specialProgress += (targetSpecial - feature.specialProgress) * (1 - Math.exp(-6.5 * dtSec));

  // Smooth per-side Saab Night Panel 4500 rpm wake
  if (!nightPanel) {
    feature.saabAlpha += (1 - feature.saabAlpha) * (1 - Math.exp(-7 * dtSec));
    feature.saabHold = 0;
  } else if (mappedRpm > 4500) {
    feature.saabHold = 2.0;
    feature.saabAlpha += (1 - feature.saabAlpha) * (1 - Math.exp(-11 * dtSec));
  } else if (feature.saabHold > 0) {
    feature.saabHold = Math.max(0, feature.saabHold - dtSec);
    feature.saabAlpha += (1 - feature.saabAlpha) * (1 - Math.exp(-6 * dtSec));
  } else {
    feature.saabAlpha += (0.06 - feature.saabAlpha) * (1 - Math.exp(-2.4 * dtSec));
  }

  return {
    ...shared,
    aspectMode: 'gallery',
    speedKmh: Math.min(phys.maxSpeedKmh, shared.speedKmh),
    rpm: Math.min(phys.maxRpm * 1.01, Math.max(0, mappedRpm)),
    maxRpm: phys.maxRpm,
    specialProgress: Math.max(0, Math.min(1, feature.specialProgress)),
    nightPanelActive: nightPanel,
    saabTachAlpha: Math.max(0, Math.min(1, feature.saabAlpha)),
  };
}

export default function CompareStage({ gauges, locale }: CompareStageProps) {
  const t = TRANSLATIONS[locale];
  const sectionRef = useRef<HTMLElement>(null);
  const leftCanvasRef = useRef<HTMLCanvasElement>(null);
  const rightCanvasRef = useRef<HTMLCanvasElement>(null);
  const leftHostRef = useRef<GaugeRenderHost | null>(null);
  const rightHostRef = useRef<GaugeRenderHost | null>(null);
  const simRef = useRef<TelemetrySimulator | null>(null);
  const lastUiSyncRef = useRef(0);

  const leftFeatRef = useRef<SideFeatureState>({ specialProgress: 0, saabAlpha: 1, saabHold: 0 });
  const rightFeatRef = useRef<SideFeatureState>({ specialProgress: 0, saabAlpha: 1, saabHold: 0 });

  // Resolve initial pair: prefer first preset that exists, otherwise first two exhibits
  const defaultPair = useMemo(() => {
    for (const p of COMPARE_PRESETS) {
      if (gauges.some((g) => g.meta.id === p.leftId) && gauges.some((g) => g.meta.id === p.rightId)) {
        return [p.leftId, p.rightId] as const;
      }
    }
    return [gauges[0]?.meta.id ?? '', gauges[1]?.meta.id ?? gauges[0]?.meta.id ?? ''] as const;
  }, [gauges]);

  const [leftId, setLeftId] = useState<string>(defaultPair[0]);
  const [rightId, setRightId] = useState<string>(defaultPair[1]);
  const [nightMode, setNightMode] = useState(true);
  const [revving, setRevving] = useState(false);
  const [manualMode, setManualMode] = useState(false);
  const [leftSpecial, setLeftSpecial] = useState(false);
  const [rightSpecial, setRightSpecial] = useState(false);
  const [sharedReadout, setSharedReadout] = useState({
    speedKmh: 0,
    rpm: 850,
    gear: 'P' as TelemetryState['gear'],
    throttle: 0,
  });

  // Sync valid IDs once gauges populate
  useEffect(() => {
    if (gauges.length === 0) return;
    if (!gauges.some((g) => g.meta.id === leftId)) setLeftId(defaultPair[0]);
    if (!gauges.some((g) => g.meta.id === rightId)) setRightId(defaultPair[1]);
  }, [gauges, leftId, rightId, defaultPair]);

  const leftGauge = useMemo(
    () => gauges.find((g) => g.meta.id === leftId) ?? gauges[0] ?? null,
    [gauges, leftId]
  );
  const rightGauge = useMemo(
    () => gauges.find((g) => g.meta.id === rightId) ?? gauges[1] ?? gauges[0] ?? null,
    [gauges, rightId]
  );

  // Reset per-side special defaults when selection changes
  useEffect(() => {
    const def = leftGauge?.meta.specialControl?.defaultActive ?? false;
    setLeftSpecial(def);
    leftFeatRef.current = {
      specialProgress: def && leftGauge && !isNightPanelControl(leftGauge) ? 1 : 0,
      saabAlpha: def && leftGauge && isNightPanelControl(leftGauge) ? 0.06 : 1,
      saabHold: 0,
    };
  }, [leftGauge]);

  useEffect(() => {
    const def = rightGauge?.meta.specialControl?.defaultActive ?? false;
    setRightSpecial(def);
    rightFeatRef.current = {
      specialProgress: def && rightGauge && !isNightPanelControl(rightGauge) ? 1 : 0,
      saabAlpha: def && rightGauge && isNightPanelControl(rightGauge) ? 0.06 : 1,
      saabHold: 0,
    };
  }, [rightGauge]);

  // Lazily instantiate shared simulator
  if (!simRef.current) {
    simRef.current = new TelemetrySimulator(SHARED_PROFILE, {
      nightMode: true,
      aspectMode: 'gallery',
      centerMode: 'clean',
    });
  }

  useEffect(() => {
    simRef.current?.setNightMode(nightMode);
  }, [nightMode]);

  // Mount dual GaugeRenderHosts
  useEffect(() => {
    if (!leftCanvasRef.current || !rightCanvasRef.current || !leftGauge || !rightGauge) return;
    const lh = new GaugeRenderHost(leftCanvasRef.current);
    const rh = new GaugeRenderHost(rightCanvasRef.current);
    leftHostRef.current = lh;
    rightHostRef.current = rh;
    return () => {
      lh.dispose();
      rh.dispose();
      leftHostRef.current = null;
      rightHostRef.current = null;
    };
  }, [Boolean(leftGauge && rightGauge)]);

  useEffect(() => {
    const onResize = () => {
      leftHostRef.current?.invalidate();
      rightHostRef.current?.invalidate();
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Register compare stage with keyboard bus
  useEffect(() => {
    if (!leftGauge || !rightGauge) return;
    return stageBus.register('compare', {
      setThrottle: (held) => {
        simRef.current?.setThrottleHeld(held);
        setRevving(held);
        if (held) setManualMode(false);
      },
      ignite: () => {
        simRef.current?.triggerIgnition();
        setManualMode(false);
        setRevving(false);
      },
    });
  }, [leftGauge, rightGauge]);

  // Keep latest feature flags in refs so rAF loop stays allocation-free
  const leftSpecialRef = useRef(leftSpecial);
  leftSpecialRef.current = leftSpecial;
  const rightSpecialRef = useRef(rightSpecial);
  rightSpecialRef.current = rightSpecial;

  // Visibility-gated 60fps dual-canvas loop
  useVisibleLoop(
    sectionRef,
    (dtSec, nowSec) => {
      const sim = simRef.current;
      const lh = leftHostRef.current;
      const rh = rightHostRef.current;
      if (!sim || !lh || !rh || !leftGauge || !rightGauge) return;

      const shared = sim.step(dtSec);
      const lState = deriveGaugeState(
        shared,
        leftGauge,
        leftSpecialRef.current,
        leftFeatRef.current,
        dtSec
      );
      const rState = deriveGaugeState(
        shared,
        rightGauge,
        rightSpecialRef.current,
        rightFeatRef.current,
        dtSec
      );

      safeRender(() => lh.render(leftGauge, lState), `cmp-l:${leftGauge.meta.id}`);
      safeRender(() => rh.render(rightGauge, rState), `cmp-r:${rightGauge.meta.id}`);

      if (nowSec - lastUiSyncRef.current >= 0.05) {
        lastUiSyncRef.current = nowSec;
        setSharedReadout({
          speedKmh: Math.round(shared.speedKmh),
          rpm: Math.round(shared.rpm),
          gear: shared.gear,
          throttle: shared.throttle,
        });
      }
    },
    'compare',
    Boolean(leftGauge && rightGauge)
  );

  const setThrottle = useCallback((held: boolean) => {
    simRef.current?.setThrottleHeld(held);
    setRevving(held);
    if (held) setManualMode(false);
  }, []);

  const pressProps = useMemo(() => holdHandlers(setThrottle), [setThrottle]);

  const handleIgnite = () => {
    simRef.current?.triggerIgnition();
    setManualMode(false);
    setRevving(false);
  };

  const handleManualSweep = (val: number) => {
    simRef.current?.setManualSpeed(val);
    setManualMode(true);
    setRevving(false);
  };

  const handleSwap = () => {
    setLeftId(rightId);
    setRightId(leftId);
  };

  const applyPreset = (p: ComparePreset) => {
    const hasL = gauges.some((g) => g.meta.id === p.leftId);
    const hasR = gauges.some((g) => g.meta.id === p.rightId);
    if (!hasL || !hasR) return;
    setLeftId(p.leftId);
    setRightId(p.rightId);
    simRef.current?.triggerIgnition();
    setManualMode(false);
  };

  const sweepPct = Math.min(100, Math.round((sharedReadout.speedKmh / SHARED_PROFILE.maxSpeedKmh) * 100));

  return (
    <section id="compare" ref={sectionRef} className="relative border-b border-line py-16 sm:py-24 lg:py-28">
      <div className="mx-auto max-w-[1520px] px-4 sm:px-6 lg:px-10">
        {/* Heading */}
        <div className="mb-8 flex flex-col justify-between gap-6 border-b border-line pb-8 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="eyebrow">{t.compare.eyebrow}</p>
            <h2 className="mt-3 font-display text-[38px] leading-[1.05] text-ink sm:text-[50px]">
              {t.compare.title}
            </h2>
            <p className="mt-3 text-[14.5px] leading-relaxed text-mute text-pretty">
              {t.compare.lead}
            </p>
          </div>

          <button
            type="button"
            disabled={!leftGauge || !rightGauge}
            onClick={handleSwap}
            className="inline-flex shrink-0 items-center gap-2 self-start border border-line-strong bg-surface px-3.5 py-2.5 font-mono text-[10.5px] uppercase tracking-[0.18em] text-ink transition-colors hover:border-gold hover:text-gold disabled:opacity-40 lg:self-end"
          >
            <ArrowLeftRight size={13} />
            <span>{t.compare.swap}</span>
          </button>
        </div>

        {/* Classic Pairings Preset Bar */}
        <div className="mb-6">
          <div className="label-mono mb-2">{t.compare.presets}</div>
          <div className="flex flex-wrap items-stretch gap-2">
            {COMPARE_PRESETS.map((p) => {
              const available =
                gauges.some((g) => g.meta.id === p.leftId) &&
                gauges.some((g) => g.meta.id === p.rightId);
              const active = leftId === p.leftId && rightId === p.rightId;
              return (
                <button
                  key={p.id}
                  type="button"
                  disabled={!available}
                  onClick={() => applyPreset(p)}
                  title={available ? pick(p.label, locale) : t.compare.unavailable}
                  className={`border px-3 py-1.5 font-mono text-[10.5px] tracking-[0.06em] transition-colors ${
                    active
                      ? 'border-gold bg-gold/15 text-gold'
                      : 'border-line bg-surface/65 text-ink/85 hover:border-line-strong hover:text-gold'
                  } disabled:opacity-35`}
                >
                  {pick(p.label, locale)}
                </button>
              );
            })}
          </div>
        </div>

        {gauges.length === 0 ? (
          <div className="border border-line bg-surface/60 p-12 text-center">
            <p className="eyebrow">{t.empty.title}</p>
            <p className="mx-auto mt-2 max-w-md text-[13.5px] text-mute">{t.empty.body}</p>
          </div>
        ) : (
          <>
            {/* Dual Exhibit Side-by-Side Stages */}
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
              {(
                [
                  {
                    side: 'left' as const,
                    label: t.compare.left,
                    gauge: leftGauge,
                    selectedId: leftId,
                    setSelectedId: setLeftId,
                    canvasRef: leftCanvasRef,
                    special: leftSpecial,
                    setSpecial: setLeftSpecial,
                  },
                  {
                    side: 'right' as const,
                    label: t.compare.right,
                    gauge: rightGauge,
                    selectedId: rightId,
                    setSelectedId: setRightId,
                    canvasRef: rightCanvasRef,
                    special: rightSpecial,
                    setSpecial: setRightSpecial,
                  },
                ] as const
              ).map((slot) => (
                <div
                  key={slot.side}
                  className="flex flex-col border border-line bg-surface/80 p-3 sm:p-4"
                >
                  {/* Selector Header */}
                  <div className="mb-3 flex items-center justify-between gap-3 border-b border-line pb-3">
                    <div className="min-w-0 flex-1">
                      <label
                        htmlFor={`compare-select-${slot.side}`}
                        className="label-mono block mb-1"
                      >
                        {slot.label}
                      </label>
                      <select
                        id={`compare-select-${slot.side}`}
                        value={slot.selectedId}
                        onChange={(e) => slot.setSelectedId(e.target.value)}
                        className="w-full truncate border border-line-strong bg-void px-3 py-2 font-mono text-[12px] text-ink focus:border-gold focus:outline-none"
                      >
                        {gauges.map((g) => (
                          <option key={g.meta.id} value={g.meta.id} className="bg-void text-ink">
                            NO.{g.meta.archiveNo} · {pick(g.meta.name, locale)} ({g.meta.yearLabel})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* 60fps Canvas */}
                  <div className="relative aspect-[16/9] w-full overflow-hidden border border-line bg-[#040507]">
                    <canvas
                      ref={slot.canvasRef}
                      className="block h-full w-full"
                      aria-label={slot.gauge ? pick(slot.gauge.meta.name, locale) : slot.label}
                    />
                  </div>

                  {/* Per-side Metadata & Special Mechanism Toggle */}
                  {slot.gauge && (
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 pt-1">
                      <div className="min-w-0">
                        <div className="truncate font-mono text-[11px] text-ink/85">
                          {pick(slot.gauge.meta.designSchool, locale)}
                        </div>
                        <div className="font-mono text-[10px] text-mute">
                          {slot.gauge.meta.yearLabel} · {pick(slot.gauge.meta.origin, locale)} ·{' '}
                          {slot.gauge.meta.physics.redlineRpm.toLocaleString('en-US')} rpm
                        </div>
                      </div>

                      {slot.gauge.meta.specialControl && (
                        <button
                          type="button"
                          onClick={() => slot.setSpecial((v) => !v)}
                          aria-pressed={slot.special}
                          className={`inline-flex shrink-0 items-center gap-1.5 border px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] transition-colors ${
                            slot.special
                              ? 'border-gold bg-gold/15 text-gold'
                              : 'border-line-strong bg-void text-mute hover:border-gold/60 hover:text-ink'
                          }`}
                        >
                          <Sparkles size={11} />
                          <span>{pick(slot.gauge.meta.specialControl.label, locale)}</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Shared Telemetry Input Deck */}
            <div className="mt-4 border border-line bg-surface/90 p-4 sm:p-5">
              <div className="grid grid-cols-1 items-center gap-5 lg:grid-cols-12">
                {/* Shared Ignition + Hold to Rev + Day/Night */}
                <div className="flex flex-wrap items-center gap-2.5 lg:col-span-5">
                  <button
                    type="button"
                    onClick={handleIgnite}
                    className="inline-flex items-center gap-2 border border-line-strong bg-void px-3.5 py-2.5 font-mono text-[10.5px] uppercase tracking-[0.18em] text-ink transition-colors hover:border-gold hover:text-gold"
                  >
                    <Power size={13} className="text-gold" />
                    <span>{t.compare.ignition}</span>
                  </button>

                  <button
                    type="button"
                    {...pressProps}
                    aria-pressed={revving}
                    className={`press-pad inline-flex items-center gap-2 border px-4 py-2.5 font-mono text-[10.5px] font-medium uppercase tracking-[0.18em] transition-all ${
                      revving
                        ? 'border-gold bg-gold text-void'
                        : 'border-gold/60 bg-gold/15 text-gold hover:bg-gold/25'
                    }`}
                  >
                    <Flame size={13} />
                    <span>{revving ? t.deck.holdActive : t.compare.hold}</span>
                  </button>

                  <div className="inline-flex border border-line bg-void">
                    <button
                      type="button"
                      onClick={() => setNightMode(false)}
                      aria-pressed={!nightMode}
                      className={`inline-flex items-center gap-1 px-2.5 py-2 font-mono text-[10px] uppercase tracking-[0.12em] ${
                        !nightMode ? 'bg-gold text-void font-medium' : 'text-mute hover:text-ink'
                      }`}
                    >
                      <Sun size={11} />
                      <span>{t.compare.day}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setNightMode(true)}
                      aria-pressed={nightMode}
                      className={`inline-flex items-center gap-1 border-l border-line px-2.5 py-2 font-mono text-[10px] uppercase tracking-[0.12em] ${
                        nightMode ? 'bg-gold text-void font-medium' : 'text-mute hover:text-ink'
                      }`}
                    >
                      <Moon size={11} />
                      <span>{t.compare.night}</span>
                    </button>
                  </div>
                </div>

                {/* Shared Speed Sweep Slider */}
                <div className="lg:col-span-5">
                  <div className="mb-1 flex items-center justify-between gap-2">
                    <label htmlFor="compare-sweep-slider" className="label-mono">
                      {t.compare.sharedSweep}
                    </label>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[12px] text-ink">
                        {sharedReadout.speedKmh}{' '}
                        <span className="text-mute">{t.deck.unitKmh}</span>
                      </span>
                      {manualMode && (
                        <button
                          type="button"
                          onClick={() => {
                            simRef.current?.releaseManualOverride();
                            setManualMode(false);
                          }}
                          className="inline-flex items-center gap-1 font-mono text-[9.5px] uppercase tracking-[0.14em] text-gold hover:underline"
                        >
                          <RotateCcw size={10} />
                          <span>{t.compare.resume}</span>
                        </button>
                      )}
                    </div>
                  </div>
                  <input
                    id="compare-sweep-slider"
                    type="range"
                    min={0}
                    max={SHARED_PROFILE.maxSpeedKmh}
                    step={1}
                    value={Math.min(SHARED_PROFILE.maxSpeedKmh, sharedReadout.speedKmh)}
                    onChange={(e) => handleManualSweep(Number(e.target.value))}
                    style={{ '--p': `${sweepPct}%` } as React.CSSProperties}
                    className="chrono-range"
                  />
                </div>

                {/* Shared Live Telemetry Summary */}
                <div className="flex items-center justify-between border-t border-line pt-3 lg:col-span-2 lg:justify-end lg:gap-4 lg:border-t-0 lg:pt-0">
                  <div className="text-left lg:text-right">
                    <div className="label-mono">{t.deck.gear}</div>
                    <div className="font-mono text-[16px] text-gold">{sharedReadout.gear}</div>
                  </div>
                  <div className="h-6 w-px bg-line" aria-hidden="true" />
                  <div className="text-right">
                    <div className="label-mono">{t.deck.throttle}</div>
                    <div className="font-mono text-[16px] text-ink">
                      {Math.round(sharedReadout.throttle * 100)}%
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
