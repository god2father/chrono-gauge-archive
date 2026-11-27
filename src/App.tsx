import { useCallback, useEffect, useMemo, useState } from 'react';
import type { AspectMode, CenterMode, Locale } from './gauges/types';
import { TRANSLATIONS, pick } from './i18n/translations';
import {
  getSortedGauges,
  isEditableTarget,
  scrollToSection,
  stageBus,
} from './lib/stage';
import { readUrlState, writeUrlState } from './lib/url';
import Header from './components/Header';
import HeroStage from './components/HeroStage';
import CockpitStage from './components/CockpitStage';
import ArchiveGallery from './components/ArchiveGallery';
import CompareStage from './components/CompareStage';
import ManifestoFooter from './components/ManifestoFooter';

export default function App() {
  const gauges = getSortedGauges();
  const initialUrl = useMemo(() => readUrlState(), []);

  const resolveGaugeId = useCallback(
    (requested: string | null): string => {
      if (gauges.length === 0) return '';
      if (requested && gauges.some((g) => g.meta.id === requested)) return requested;
      return gauges[0].meta.id;
    },
    [gauges]
  );

  const [locale, setLocale] = useState<Locale>(initialUrl.lang);
  const [activeId, setActiveId] = useState<string>(() => resolveGaugeId(initialUrl.gauge));
  const [nightMode, setNightMode] = useState<boolean>(initialUrl.night);
  const [aspectMode, setAspectMode] = useState<AspectMode>(initialUrl.view);
  const [centerMode, setCenterMode] = useState<CenterMode>('map');
  const [soundEnabled, setSoundEnabled] = useState<boolean>(false);
  const [ignitionNonce, setIgnitionNonce] = useState<number>(0);
  const [fullscreenNonce, setFullscreenNonce] = useState<number>(0);

  // Ensure activeId stays valid if gauges list changes
  useEffect(() => {
    if (gauges.length === 0) return;
    if (!gauges.some((g) => g.meta.id === activeId)) {
      setActiveId(resolveGaugeId(initialUrl.gauge));
    }
  }, [gauges, activeId, initialUrl.gauge, resolveGaugeId]);

  const activeIndex = useMemo(() => {
    if (gauges.length === 0) return -1;
    const idx = gauges.findIndex((g) => g.meta.id === activeId);
    return idx >= 0 ? idx : 0;
  }, [gauges, activeId]);

  const activeGauge = activeIndex >= 0 ? gauges[activeIndex] : null;

  // Sync URL query params bidirectionally (?gauge=<id>&mode=day|night&view=gallery|wide&lang=zh|en)
  useEffect(() => {
    writeUrlState({
      gauge: activeGauge?.meta.id ?? '',
      night: nightMode,
      view: aspectMode,
      lang: locale,
    });
  }, [activeGauge?.meta.id, nightMode, aspectMode, locale]);

  // Listen to browser back/forward URL updates
  useEffect(() => {
    const onPopState = () => {
      const next = readUrlState();
      setLocale(next.lang);
      setNightMode(next.night);
      setAspectMode(next.view);
      if (next.gauge) {
        setActiveId(resolveGaugeId(next.gauge));
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [resolveGaugeId]);

  // Keep <html lang> and document title in sync
  useEffect(() => {
    const t = TRANSLATIONS[locale];
    document.documentElement.lang = t.meta.htmlLang;
    document.title = activeGauge
      ? `NO.${activeGauge.meta.archiveNo} ${pick(activeGauge.meta.name, locale)} — ${t.brand.name}`
      : t.meta.title;
  }, [locale, activeGauge]);

  // Exhibit switching handlers
  const handleSelectGauge = useCallback(
    (id: string) => {
      if (!gauges.some((g) => g.meta.id === id)) return;
      setActiveId(id);
      setIgnitionNonce((n) => n + 1);
      scrollToSection('cockpit');
    },
    [gauges]
  );

  const handleStepGauge = useCallback(
    (delta: number) => {
      if (gauges.length <= 1) return;
      const cur = activeIndex >= 0 ? activeIndex : 0;
      const next = (cur + delta + gauges.length) % gauges.length;
      setActiveId(gauges[next].meta.id);
      setIgnitionNonce((n) => n + 1);
    },
    [gauges, activeIndex]
  );

  // Global keyboard shortcuts (←/→, Space hold-to-rev, N night, W wide, I ignite, F fullscreen)
  useEffect(() => {
    let spaceHeld = false;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (isEditableTarget(e.target)) return;

      if (e.code === 'Space') {
        // Don't hijack Space when a button/link has explicit keyboard focus
        const targetEl = e.target as HTMLElement | null;
        if (targetEl && (targetEl.tagName === 'BUTTON' || targetEl.tagName === 'A')) return;
        e.preventDefault();
        if (!spaceHeld) {
          spaceHeld = true;
          stageBus.throttle(true);
        }
        return;
      }

      if (e.repeat) return;

      switch (e.key) {
        case 'ArrowLeft':
          e.preventDefault();
          handleStepGauge(-1);
          break;
        case 'ArrowRight':
          e.preventDefault();
          handleStepGauge(1);
          break;
        case 'n':
        case 'N':
          setNightMode((v) => !v);
          break;
        case 'w':
        case 'W':
          setAspectMode((v) => (v === 'gallery' ? 'cockpit-wide' : 'gallery'));
          break;
        case 'i':
        case 'I':
          stageBus.ignite();
          break;
        case 'f':
        case 'F':
          setFullscreenNonce((n) => n + 1);
          break;
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space' && spaceHeld) {
        spaceHeld = false;
        stageBus.throttle(false);
      }
    };

    const onBlur = () => {
      if (spaceHeld) {
        spaceHeld = false;
        stageBus.throttle(false);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [handleStepGauge]);

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-void text-ink">
      {/* Atmospheric gallery ambient wash & fine tactile grain */}
      <div className="page-ambient" aria-hidden="true" />
      <div className="page-grain" aria-hidden="true" />

      <Header locale={locale} onLocaleChange={setLocale} />

      <main className="relative z-10">
        <HeroStage
          gauges={gauges}
          featuredGauge={activeGauge}
          locale={locale}
          onSelectGauge={handleSelectGauge}
        />

        <CockpitStage
          gauge={activeGauge}
          index={Math.max(0, activeIndex)}
          total={gauges.length}
          locale={locale}
          nightMode={nightMode}
          aspectMode={aspectMode}
          centerMode={centerMode}
          soundEnabled={soundEnabled}
          ignitionNonce={ignitionNonce}
          fullscreenNonce={fullscreenNonce}
          onPrev={() => handleStepGauge(-1)}
          onNext={() => handleStepGauge(1)}
          onNightModeChange={setNightMode}
          onAspectModeChange={setAspectMode}
          onCenterModeChange={setCenterMode}
          onSoundToggle={() => setSoundEnabled((v) => !v)}
        />

        <ArchiveGallery
          gauges={gauges}
          activeId={activeGauge?.meta.id ?? ''}
          locale={locale}
          onSelectGauge={handleSelectGauge}
        />

        <CompareStage gauges={gauges} locale={locale} />
      </main>

      <div className="relative z-10">
        <ManifestoFooter locale={locale} />
      </div>
    </div>
  );
}
