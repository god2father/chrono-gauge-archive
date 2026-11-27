import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDown, ArrowUpRight, Flame, Power } from 'lucide-react';
import type { GaugeDefinition, Locale, TelemetryState } from '../gauges/types';
import { HALLS_META } from '../gauges/registry';
import { TelemetrySimulator } from '../engine/physics';
import { GaugeRenderHost } from '../engine/renderHost';
import { TRANSLATIONS, pick } from '../i18n/translations';
import {
  configureSim,
  holdHandlers,
  safeRender,
  scrollToSection,
  stageBus,
  useVisibleLoop,
} from '../lib/stage';

interface HeroStageProps {
  gauges: GaugeDefinition[];
  featuredGauge: GaugeDefinition | null;
  locale: Locale;
  onSelectGauge: (id: string) => void;
}

interface HeroReadout {
  speed: number;
  rpm: number;
  gear: TelemetryState['gear'];
  throttle: number;
}

export default function HeroStage({
  gauges,
  featuredGauge,
  locale,
  onSelectGauge,
}: HeroStageProps) {
  const t = TRANSLATIONS[locale];
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const hostRef = useRef<GaugeRenderHost | null>(null);
  const simRef = useRef<TelemetrySimulator | null>(null);
  const lastUiSyncRef = useRef(0);

  const [revving, setRevving] = useState(false);
  const [readout, setReadout] = useState<HeroReadout>({
    speed: 0,
    rpm: 850,
    gear: 'P',
    throttle: 0,
  });

  // Ensure simulator exists once with instant bright illumination (ignition = 1)
  if (!simRef.current) {
    simRef.current = new TelemetrySimulator(featuredGauge?.meta.physics, {
      nightMode: true,
      aspectMode: 'gallery',
      centerMode: 'clean',
      initialSpeedKmh: 0,
      initialRpm: featuredGauge?.meta.physics.idleRpm ?? 850,
    });
  }

  // Mount GaugeRenderHost, configure simulator cleanly (ignition = 1), and paint first frame immediately
  useEffect(() => {
    const canvas = canvasRef.current;
    const sim = simRef.current;
    if (!canvas || !sim || !featuredGauge) return;

    configureSim(sim, featuredGauge, false);
    const host = new GaugeRenderHost(canvas);
    hostRef.current = host;

    // Immediate synchronous first-frame paint at full brightness (no dark flash on mount)
    const initialState = sim.getState();
    safeRender(() => host.render(featuredGauge, initialState), `hero:${featuredGauge.meta.id}`);
    setReadout({
      speed: Math.round(initialState.speedKmh),
      rpm: Math.round(initialState.rpm),
      gear: initialState.gear,
      throttle: initialState.throttle,
    });

    return () => {
      host.dispose();
      hostRef.current = null;
    };
  }, [featuredGauge]);

  // Register hero with the keyboard / spacebar bus
  useEffect(() => {
    if (!featuredGauge) return;
    return stageBus.register('hero', {
      setThrottle: (held) => {
        simRef.current?.setThrottleHeld(held);
        setRevving(held);
      },
      ignite: () => {
        simRef.current?.triggerIgnition();
      },
    });
  }, [featuredGauge]);

  // Visibility-gated 60fps loop (0 CPU when scrolled past Hero)
  useVisibleLoop(
    sectionRef,
    (dtSec, nowSec) => {
      const sim = simRef.current;
      const host = hostRef.current;
      if (!sim || !host || !featuredGauge) return;
      const state = sim.step(dtSec);
      safeRender(() => host.render(featuredGauge, state), `hero:${featuredGauge.meta.id}`);

      if (nowSec - lastUiSyncRef.current >= 0.05) {
        lastUiSyncRef.current = nowSec;
        setReadout({
          speed: Math.round(state.speedKmh),
          rpm: Math.round(state.rpm),
          gear: state.gear,
          throttle: state.throttle,
        });
      }
    },
    'hero',
    Boolean(featuredGauge)
  );

  const setThrottle = (held: boolean) => {
    simRef.current?.setThrottleHeld(held);
    setRevving(held);
  };

  const triggerIgnition = () => {
    simRef.current?.triggerIgnition();
  };

  const pressProps = useMemo(() => holdHandlers(setThrottle), []);
  const totalCount = gauges.length > 0 ? gauges.length : 19;
  const glowColor = featuredGauge?.meta.ambientGlow ?? 'rgba(200, 169, 107, 0.14)';

  return (
    <section
      id="top"
      ref={sectionRef}
      className="relative overflow-hidden border-b border-line pt-28 pb-16 sm:pt-32 sm:pb-24 lg:pt-36 lg:pb-28"
    >
      {/* Subtle exhibit-tinted radial aura */}
      <div
        aria-hidden="true"
        className="ambient-glow absolute inset-0"
        style={{ '--chrono-glow': glowColor } as React.CSSProperties}
      />

      <div className="relative z-10 mx-auto max-w-[1520px] px-4 sm:px-6 lg:px-10">
        {/* Swiss editorial grid: left masthead & curatorial thesis, right live exhibit stage */}
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10 xl:gap-14">
          {/* Masthead Column */}
          <div className="lg:col-span-5">
            <div className="mb-6 flex items-center gap-3">
              <span className="h-px w-8 bg-gold/70" aria-hidden="true" />
              <p className="eyebrow">{t.hero.eyebrow}</p>
            </div>

            <h1 className="font-display text-[64px] leading-[0.9] tracking-[-0.015em] text-ink sm:text-[84px] xl:text-[104px]">
              {t.hero.title}
            </h1>

            <p className="mt-5 font-display text-[22px] italic leading-[1.32] text-ink/90 sm:text-[26px] text-balance">
              {t.hero.deck}
            </p>

            <p className="mt-5 max-w-[46ch] text-[14px] leading-[1.75] text-mute sm:text-[15px] text-pretty">
              {t.hero.lead}
            </p>

            {/* Curated archive statistics bar */}
            <div className="mt-8 grid grid-cols-3 border-y border-line py-4">
              <div className="pr-3">
                <div className="font-mono text-[20px] font-medium text-ink sm:text-[22px]">
                  {String(totalCount).padStart(2, '0')}
                </div>
                <div className="label-mono mt-1">{t.hero.statIcons}</div>
              </div>
              <div className="border-x border-line px-3 sm:px-5">
                <div className="font-mono text-[20px] font-medium text-ink sm:text-[22px]">
                  {t.hero.statSpan}
                </div>
                <div className="label-mono mt-1">
                  {locale === 'zh' ? '跨越年代' : 'Span'}
                </div>
              </div>
              <div className="pl-3 sm:pl-5">
                <div className="font-mono text-[20px] font-medium text-ink sm:text-[22px]">
                  {String(HALLS_META.length).padStart(2, '0')}
                </div>
                <div className="label-mono mt-1">{t.hero.statHalls}</div>
              </div>
            </div>

            {/* Action CTAs */}
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => scrollToSection('cockpit')}
                className="group inline-flex items-center gap-2.5 border border-gold bg-gold px-5 py-3 font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-void transition-all hover:bg-gold/90"
              >
                <span>{t.hero.ctaCockpit}</span>
                <ArrowDown
                  size={14}
                  strokeWidth={1.8}
                  className="transition-transform group-hover:translate-y-0.5"
                />
              </button>

              <button
                type="button"
                onClick={() => scrollToSection('archive')}
                className="inline-flex items-center gap-2 border border-line-strong bg-surface/60 px-5 py-3 font-mono text-[11px] uppercase tracking-[0.2em] text-ink transition-colors hover:border-gold/70 hover:text-gold"
              >
                <span>{t.hero.ctaArchive(totalCount)}</span>
              </button>
            </div>
          </div>

          {/* Live 60fps Featured Exhibit Stage */}
          <div className="lg:col-span-7">
            <div className="relative border border-line bg-surface/80 p-3 sm:p-4">
              <div className="corner-marks" aria-hidden="true">
                <i />
              </div>

              {/* Top Exhibit Plaque */}
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-line pb-2.5">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="led" data-on="true" />
                  <span className="eyebrow">
                    {featuredGauge
                      ? `${t.cockpit.archiveNo}${featuredGauge.meta.archiveNo}`
                      : t.hero.featured}
                  </span>
                  {featuredGauge && (
                    <span className="truncate font-mono text-[11px] text-ink/85">
                      {pick(featuredGauge.meta.name, locale)}
                    </span>
                  )}
                </div>

                {featuredGauge && (
                  <button
                    type="button"
                    onClick={() => {
                      onSelectGauge(featuredGauge.meta.id);
                      scrollToSection('cockpit');
                    }}
                    className="inline-flex shrink-0 items-center gap-1 font-mono text-[10px] uppercase tracking-[0.18em] text-mute transition-colors hover:text-gold"
                  >
                    <span>{t.hero.openInCockpit}</span>
                    <ArrowUpRight size={12} />
                  </button>
                )}
              </div>

              {/* Interactive Canvas Viewport */}
              <div
                {...(featuredGauge ? pressProps : {})}
                role={featuredGauge ? 'button' : undefined}
                tabIndex={featuredGauge ? 0 : undefined}
                aria-label={featuredGauge ? t.deck.hold : undefined}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setThrottle(true);
                  }
                }}
                onKeyUp={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setThrottle(false);
                  }
                }}
                className="press-pad group relative aspect-[16/9] w-full overflow-hidden border border-line bg-[#040507] cursor-pointer"
              >
                {featuredGauge ? (
                  <canvas
                    ref={canvasRef}
                    className="block h-full w-full"
                    aria-label={pick(featuredGauge.meta.name, locale)}
                  />
                ) : (
                  /* Architectural empty-state blueprint when GAUGES registry is not yet populated */
                  <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center">
                    <svg
                      viewBox="0 0 240 120"
                      className="mb-4 h-24 w-48 opacity-65"
                      fill="none"
                      aria-hidden="true"
                    >
                      <circle cx="120" cy="60" r="46" stroke="rgba(200,169,107,0.45)" strokeWidth="1" />
                      <circle
                        cx="120"
                        cy="60"
                        r="38"
                        stroke="rgba(255,255,255,0.14)"
                        strokeDasharray="2 5"
                        strokeWidth="1"
                      />
                      <circle cx="46" cy="64" r="24" stroke="rgba(255,255,255,0.12)" strokeWidth="1" />
                      <circle cx="194" cy="64" r="24" stroke="rgba(255,255,255,0.12)" strokeWidth="1" />
                      <line
                        x1="120"
                        y1="60"
                        x2="148"
                        y2="34"
                        stroke="#C8A96B"
                        strokeWidth="1.5"
                      />
                      <circle cx="120" cy="60" r="3" fill="#C8A96B" />
                    </svg>
                    <p className="eyebrow">{t.empty.title}</p>
                    <p className="mt-2 max-w-sm text-[12px] text-mute">{t.empty.body}</p>
                  </div>
                )}

                {/* Subtle hold cue overlay */}
                {featuredGauge && (
                  <div
                    className={`pointer-events-none absolute bottom-3 left-3 flex items-center gap-2 border px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.18em] backdrop-blur-md transition-colors ${
                      revving
                        ? 'border-gold/70 bg-gold/20 text-gold'
                        : 'border-line bg-void/70 text-mute group-hover:border-line-strong group-hover:text-ink'
                    }`}
                  >
                    <Flame size={11} className={revving ? 'text-gold' : 'text-mute'} />
                    <span>{revving ? t.deck.holdActive : t.hero.holdHint}</span>
                  </div>
                )}
              </div>

              {/* Bottom Hero Telemetry & Direct Interaction Strip */}
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="flex items-center gap-5">
                  <div>
                    <div className="label-mono">{t.deck.speed}</div>
                    <div className="font-mono text-[16px] text-ink">
                      {readout.speed}
                      <span className="ml-1 text-[10px] text-mute">{t.deck.unitKmh}</span>
                    </div>
                  </div>
                  <div className="h-6 w-px bg-line" aria-hidden="true" />
                  <div>
                    <div className="label-mono">{t.deck.rpm}</div>
                    <div className="font-mono text-[16px] text-ink">
                      {readout.rpm}
                      <span className="ml-1 text-[10px] text-mute">{t.deck.unitRpm}</span>
                    </div>
                  </div>
                  <div className="hidden h-6 w-px bg-line sm:block" aria-hidden="true" />
                  <div className="hidden sm:block">
                    <div className="label-mono">{t.deck.gear}</div>
                    <div className="font-mono text-[16px] text-gold">{readout.gear}</div>
                  </div>
                </div>

                {featuredGauge && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={triggerIgnition}
                      className="inline-flex items-center gap-1.5 border border-line-strong bg-void px-3 py-2 font-mono text-[10.5px] uppercase tracking-[0.18em] text-ink transition-colors hover:border-gold hover:text-gold"
                    >
                      <Power size={12} />
                      <span>{locale === 'zh' ? '点火' : 'Ignite'}</span>
                    </button>

                    <button
                      type="button"
                      {...pressProps}
                      className={`press-pad inline-flex items-center gap-2 border px-3.5 py-2 font-mono text-[10.5px] uppercase tracking-[0.18em] transition-all ${
                        revving
                          ? 'border-gold bg-gold text-void'
                          : 'border-gold/55 bg-gold/10 text-gold hover:bg-gold/20'
                      }`}
                    >
                      <Flame size={12} />
                      <span>{revving ? t.deck.holdActive : t.deck.hold}</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
