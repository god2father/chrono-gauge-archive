import type { AspectMode, Locale } from '../gauges/types';

export interface UrlState {
  gauge: string | null;
  night: boolean;
  view: AspectMode;
  lang: Locale;
}

function detectLocale(): Locale {
  if (typeof navigator === 'undefined') return 'en';
  return /^zh/i.test(navigator.language || '') ? 'zh' : 'en';
}

export function readUrlState(): UrlState {
  const q = new URLSearchParams(typeof window !== 'undefined' ? window.location.search : '');
  const mode = q.get('mode');
  const view = q.get('view');
  const lang = q.get('lang');
  return {
    gauge: q.get('gauge'),
    night: mode ? mode !== 'day' : true,
    view: view === 'wide' ? 'cockpit-wide' : 'gallery',
    lang: lang === 'zh' || lang === 'en' ? lang : detectLocale(),
  };
}

export function writeUrlState(s: { gauge: string; night: boolean; view: AspectMode; lang: Locale }) {
  if (typeof window === 'undefined') return;
  const q = new URLSearchParams();
  if (s.gauge) q.set('gauge', s.gauge);
  q.set('mode', s.night ? 'night' : 'day');
  q.set('view', s.view === 'cockpit-wide' ? 'wide' : 'gallery');
  q.set('lang', s.lang);
  const next = `${window.location.pathname}?${q.toString()}${window.location.hash}`;
  const cur = `${window.location.pathname}${window.location.search}${window.location.hash}`;
  if (next !== cur) window.history.replaceState(null, '', next);
}
