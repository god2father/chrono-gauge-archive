import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, RotateCcw, Search, X } from 'lucide-react';
import type { DecadeId, GaugeDefinition, HallId, Locale } from '../gauges/types';
import { DECADES, HALLS_META, getHallMeta } from '../gauges/registry';
import { renderThumbnail } from '../engine/renderHost';
import { DECADE_LABELS, TRANSLATIONS, pick } from '../i18n/translations';
import { safeRender } from '../lib/stage';

interface ArchiveGalleryProps {
  gauges: GaugeDefinition[];
  activeId: string;
  locale: Locale;
  onSelectGauge: (id: string) => void;
}

interface GalleryCardProps {
  gauge: GaugeDefinition;
  active: boolean;
  locale: Locale;
  onSelect: (id: string) => void;
}

function GalleryCard({ gauge, active, locale, onSelect }: GalleryCardProps) {
  const t = TRANSLATIONS[locale];
  const cardRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number>(0);
  const renderedRef = useRef(false);
  const hoveringRef = useRef(false);

  const hall = getHallMeta(gauge.meta.hall);
  const secondaryLocale: Locale = locale === 'zh' ? 'en' : 'zh';

  // Render crisp Retina resting thumbnail lazily when card nears viewport
  useEffect(() => {
    const card = cardRef.current;
    const canvas = canvasRef.current;
    if (!card || !canvas) return;

    const paintRest = () => {
      if (hoveringRef.current) return;
      safeRender(
        () =>
          renderThumbnail(canvas, gauge, {
            nightMode: true,
            aspectMode: 'gallery',
          }),
        `thumb:${gauge.meta.id}`
      );
      renderedRef.current = true;
    };

    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              if (entries.some((e) => e.isIntersecting) && !renderedRef.current) {
                paintRest();
                io?.disconnect();
              }
            },
            { rootMargin: '220px 0px' }
          )
        : null;

    if (io) io.observe(card);
    else paintRest();

    const onResize = () => {
      if (renderedRef.current) paintRest();
    };
    window.addEventListener('resize', onResize);

    return () => {
      io?.disconnect();
      window.removeEventListener('resize', onResize);
      cancelAnimationFrame(rafRef.current);
    };
  }, [gauge]);

  // Lightweight hover micro-sweep rAF; cancels immediately on pointer leave (zero idle cost)
  const startHoverSweep = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const prefersReduced =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    hoveringRef.current = true;
    cancelAnimationFrame(rafRef.current);
    const startTs = performance.now();
    const { maxSpeedKmh, redlineRpm, maxRpm } = gauge.meta.physics;

    const step = (now: number) => {
      if (!hoveringRef.current) return;
      const elapsed = (now - startTs) / 1000;
      // Smooth upward sweep followed by organic cruise oscillation
      const rise = 1 - Math.exp(-elapsed * 3.2);
      const pulse = Math.sin(elapsed * 2.1) * 0.14;
      const frac = Math.min(0.92, Math.max(0.24, 0.34 + rise * 0.44 + pulse * rise));

      safeRender(
        () =>
          renderThumbnail(canvas, gauge, {
            nightMode: true,
            aspectMode: 'gallery',
            speedKmh: Math.round(maxSpeedKmh * frac),
            rpm: Math.round(redlineRpm * Math.min(0.98, frac + 0.08)),
            maxRpm,
            throttle: Math.min(0.95, frac),
            gear: frac > 0.7 ? '5' : frac > 0.5 ? '4' : '3',
            elapsedSec: elapsed,
            saabTachAlpha: 1,
          }),
        `thumb-hover:${gauge.meta.id}`
      );
      rafRef.current = requestAnimationFrame(step);
    };
    rafRef.current = requestAnimationFrame(step);
  };

  const stopHoverSweep = () => {
    hoveringRef.current = false;
    cancelAnimationFrame(rafRef.current);
    const canvas = canvasRef.current;
    if (!canvas) return;
    safeRender(
      () =>
        renderThumbnail(canvas, gauge, {
          nightMode: true,
          aspectMode: 'gallery',
        }),
      `thumb:${gauge.meta.id}`
    );
  };

  return (
    <article
      ref={cardRef}
      onMouseEnter={startHoverSweep}
      onMouseLeave={stopHoverSweep}
      className={`group relative flex flex-col border transition-colors duration-300 ${
        active
          ? 'border-gold bg-surface'
          : 'border-line bg-surface/65 hover:border-line-strong hover:bg-surface'
      }`}
    >
      <button
        type="button"
        onClick={() => onSelect(gauge.meta.id)}
        aria-current={active ? 'true' : undefined}
        className="flex h-full flex-col text-left focus-visible:outline-gold"
      >
        {/* Thumbnail Viewport */}
        <div className="relative aspect-[16/9] w-full overflow-hidden border-b border-line bg-[#040507]">
          <canvas
            ref={canvasRef}
            className="block h-full w-full transition-transform duration-700 ease-out group-hover:scale-[1.015]"
            aria-hidden="true"
          />

          {/* Top-left Archive No badge */}
          <div className="pointer-events-none absolute left-2.5 top-2.5 flex items-center gap-2 border border-line bg-void/80 px-2 py-0.5 font-mono text-[10px] tracking-[0.18em] text-gold backdrop-blur-sm">
            <span>NO.{gauge.meta.archiveNo}</span>
            <span className="text-line-strong">|</span>
            <span className="text-mute">{gauge.meta.yearLabel}</span>
          </div>

          {/* Active badge */}
          {active && (
            <div className="pointer-events-none absolute right-2.5 top-2.5 flex items-center gap-1.5 border border-gold/80 bg-gold px-2 py-0.5 font-mono text-[9.5px] font-medium uppercase tracking-[0.18em] text-void">
              <span>{t.gallery.onStage}</span>
            </div>
          )}
        </div>

        {/* Card Metadata */}
        <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="label-mono">
                HALL {hall.roman} · {pick(gauge.meta.origin, locale)}
              </span>
              <span className="font-mono text-[10px] text-mute">
                {gauge.meta.physics.redlineRpm.toLocaleString('en-US')} rpm
              </span>
            </div>

            <h3 className="mt-2 font-display text-[24px] leading-[1.15] text-ink transition-colors group-hover:text-gold">
              {pick(gauge.meta.name, locale)}
            </h3>
            <p className="mt-0.5 font-mono text-[10.5px] tracking-[0.06em] text-mute">
              {pick(gauge.meta.name, secondaryLocale)}
            </p>

            <p className="mt-3 line-clamp-2 text-[12.5px] leading-relaxed text-ink/75">
              {pick(gauge.meta.tagline, locale)}
            </p>
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-line pt-3">
            <span className="truncate font-mono text-[10.5px] text-mute">
              {pick(gauge.meta.representativeModel, locale)}
            </span>
            <span className="inline-flex shrink-0 items-center gap-1 font-mono text-[10px] uppercase tracking-[0.16em] text-gold opacity-80 transition-opacity group-hover:opacity-100">
              <span>{t.gallery.open}</span>
              <ArrowUpRight size={12} />
            </span>
          </div>
        </div>
      </button>
    </article>
  );
}

export default function ArchiveGallery({
  gauges,
  activeId,
  locale,
  onSelectGauge,
}: ArchiveGalleryProps) {
  const t = TRANSLATIONS[locale];
  const [selectedHall, setSelectedHall] = useState<HallId | 'all'>('all');
  const [selectedDecade, setSelectedDecade] = useState<DecadeId | 'all'>('all');
  const [query, setQuery] = useState('');

  // Counts per Hall & per Decade
  const hallCounts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const g of gauges) {
      map[g.meta.hall] = (map[g.meta.hall] ?? 0) + 1;
    }
    return map;
  }, [gauges]);

  const decadeCounts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const g of gauges) {
      map[g.meta.decade] = (map[g.meta.decade] ?? 0) + 1;
    }
    return map;
  }, [gauges]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return gauges.filter((g) => {
      if (selectedHall !== 'all' && g.meta.hall !== selectedHall) return false;
      if (selectedDecade !== 'all' && g.meta.decade !== selectedDecade) return false;
      if (!q) return true;
      const m = g.meta;
      const haystack = [
        m.archiveNo,
        m.id,
        m.yearLabel,
        m.name.zh,
        m.name.en,
        m.subtitle.zh,
        m.subtitle.en,
        m.representativeModel.zh,
        m.representativeModel.en,
        m.designSchool.zh,
        m.designSchool.en,
        m.origin.zh,
        m.origin.en,
        m.tagline.zh,
        m.tagline.en,
        ...m.craftKeywords.flatMap((k) => [k.zh, k.en]),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [gauges, selectedHall, selectedDecade, query]);

  const activeHallMeta = selectedHall === 'all' ? null : getHallMeta(selectedHall);
  const hasFilters = selectedHall !== 'all' || selectedDecade !== 'all' || query.trim() !== '';

  const resetFilters = () => {
    setSelectedHall('all');
    setSelectedDecade('all');
    setQuery('');
  };

  return (
    <section id="archive" className="relative border-b border-line py-16 sm:py-24 lg:py-28">
      <div className="mx-auto max-w-[1520px] px-4 sm:px-6 lg:px-10">
        {/* Section Heading */}
        <div className="mb-10 flex flex-col justify-between gap-6 border-b border-line pb-8 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="eyebrow">{t.gallery.eyebrow}</p>
            <h2 className="mt-3 font-display text-[38px] leading-[1.05] text-ink sm:text-[52px]">
              {t.gallery.title}
            </h2>
            <p className="mt-3 text-[14.5px] leading-relaxed text-mute text-pretty">
              {t.gallery.lead}
            </p>
          </div>

          {/* Search Input */}
          <div className="w-full lg:w-[340px]">
            <div className="relative flex items-center border border-line-strong bg-surface">
              <Search size={14} className="pointer-events-none ml-3.5 text-mute" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.gallery.searchPlaceholder}
                aria-label={t.gallery.searchAria}
                className="w-full bg-transparent px-3 py-2.5 text-[13px] text-ink placeholder:text-mute/70 focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label={t.nav.close}
                  className="mr-2.5 text-mute hover:text-ink"
                >
                  <X size={13} />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Filter Row 1: Five Curatorial Halls */}
        <div className="mb-4">
          <div className="label-mono mb-2">{t.gallery.hallFilter}</div>
          <div
            className="flex flex-wrap items-stretch gap-1.5"
            role="tablist"
            aria-label={t.gallery.hallFilter}
          >
            <button
              type="button"
              role="tab"
              aria-selected={selectedHall === 'all'}
              onClick={() => setSelectedHall('all')}
              className={`border px-3 py-1.5 font-mono text-[10.5px] uppercase tracking-[0.14em] transition-colors ${
                selectedHall === 'all'
                  ? 'border-gold bg-gold text-void font-medium'
                  : 'border-line bg-surface/60 text-mute hover:border-line-strong hover:text-ink'
              }`}
            >
              {t.gallery.hallAll}
              <span className="ml-1.5 opacity-75">{gauges.length}</span>
            </button>

            {HALLS_META.map((h) => {
              const active = selectedHall === h.id;
              return (
                <button
                  key={h.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedHall(h.id)}
                  className={`border px-3 py-1.5 font-mono text-[10.5px] tracking-[0.1em] transition-colors ${
                    active
                      ? 'border-gold bg-gold text-void font-medium'
                      : 'border-line bg-surface/60 text-mute hover:border-line-strong hover:text-ink'
                  }`}
                >
                  <span className="uppercase">HALL {h.roman}</span>
                  <span className="mx-1.5 opacity-45">·</span>
                  <span>{pick(h.name, locale)}</span>
                  <span className="ml-1.5 opacity-70">{hallCounts[h.id] ?? 0}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Filter Row 2: Era Timeline Strip */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-line pb-6">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="label-mono mr-2">{t.gallery.timeline}</span>
            <button
              type="button"
              onClick={() => setSelectedDecade('all')}
              aria-pressed={selectedDecade === 'all'}
              className={`border px-2.5 py-1 font-mono text-[10.5px] uppercase tracking-[0.14em] transition-colors ${
                selectedDecade === 'all'
                  ? 'border-gold/70 bg-gold/15 text-gold'
                  : 'border-line bg-transparent text-mute hover:border-line-strong hover:text-ink'
              }`}
            >
              {t.gallery.decadeAll}
            </button>
            {DECADES.map((d) => {
              const active = selectedDecade === d;
              return (
                <button
                  key={d}
                  type="button"
                  onClick={() => setSelectedDecade(d)}
                  aria-pressed={active}
                  className={`border px-2.5 py-1 font-mono text-[10.5px] tracking-[0.12em] transition-colors ${
                    active
                      ? 'border-gold/70 bg-gold/15 text-gold'
                      : 'border-line bg-transparent text-mute hover:border-line-strong hover:text-ink'
                  }`}
                >
                  {pick(DECADE_LABELS[d], locale)}
                  <span className="ml-1.5 text-[9.5px] opacity-65">{decadeCounts[d] ?? 0}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3">
            <span className="font-mono text-[11px] text-mute">
              {t.gallery.showing(filtered.length, gauges.length)}
            </span>
            {hasFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 font-mono text-[10.5px] uppercase tracking-[0.16em] text-gold hover:underline"
              >
                <RotateCcw size={11} />
                <span>{t.gallery.reset}</span>
              </button>
            )}
          </div>
        </div>

        {/* Selected Hall Curatorial Note */}
        {activeHallMeta && (
          <div className="rise-in mb-8 border-l-2 border-gold bg-surface/60 px-5 py-4">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="eyebrow">HALL {activeHallMeta.roman}</span>
              <span className="font-display text-[22px] text-ink">
                {pick(activeHallMeta.name, locale)}
              </span>
              <span className="text-[12.5px] text-mute">
                — {pick(activeHallMeta.subtitle, locale)}
              </span>
            </div>
            <p className="mt-2 max-w-3xl text-[13.5px] leading-relaxed text-ink/80">
              {pick(activeHallMeta.description, locale)}
            </p>
          </div>
        )}

        {/* Exhibit Cards Grid (3 / 2 / 1 columns) */}
        {gauges.length === 0 ? (
          <div className="border border-line bg-surface/50 px-6 py-16 text-center">
            <p className="eyebrow">{t.empty.title}</p>
            <p className="mx-auto mt-2 max-w-md text-[13.5px] text-mute">{t.empty.body}</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="border border-line bg-surface/50 px-6 py-16 text-center">
            <p className="font-display text-[26px] text-ink">{t.gallery.emptyTitle}</p>
            <p className="mx-auto mt-2 max-w-md text-[13.5px] text-mute">{t.gallery.emptyBody}</p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-5 inline-flex items-center gap-1.5 border border-gold bg-gold/10 px-4 py-2 font-mono text-[10.5px] uppercase tracking-[0.18em] text-gold transition-colors hover:bg-gold hover:text-void"
            >
              <RotateCcw size={12} />
              <span>{t.gallery.reset}</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((g) => (
              <GalleryCard
                key={g.meta.id}
                gauge={g}
                active={g.meta.id === activeId}
                locale={locale}
                onSelect={onSelectGauge}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
