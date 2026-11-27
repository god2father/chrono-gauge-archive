import { useEffect, useRef, useState } from 'react';
import { Github, Keyboard, X } from 'lucide-react';
import type { Locale } from '../gauges/types';
import { REPO_URL, TRANSLATIONS } from '../i18n/translations';
import { scrollToSection } from '../lib/stage';

interface HeaderProps {
  locale: Locale;
  onLocaleChange: (l: Locale) => void;
}

const SECTIONS = ['archive', 'cockpit', 'compare', 'manifesto'] as const;
type SectionId = (typeof SECTIONS)[number];

export default function Header({ locale, onLocaleChange }: HeaderProps) {
  const t = TRANSLATIONS[locale];
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState<SectionId | null>(null);
  const [kbOpen, setKbOpen] = useState(false);
  const kbRef = useRef<HTMLDivElement>(null);

  // Scroll-spy (rAF-throttled)
  useEffect(() => {
    let ticking = false;
    const compute = () => {
      ticking = false;
      setScrolled(window.scrollY > 24);
      const probe = window.innerHeight * 0.35;
      let current: SectionId | null = null;
      for (const id of SECTIONS) {
        const el = document.getElementById(id);
        if (!el) continue;
        const r = el.getBoundingClientRect();
        if (r.top <= probe && r.bottom > probe) current = id;
      }
      setActive(current);
    };
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(compute);
    };
    compute();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  // Close shortcut popover on outside click / Esc
  useEffect(() => {
    if (!kbOpen) return;
    const onDown = (e: PointerEvent) => {
      if (kbRef.current && !kbRef.current.contains(e.target as Node)) setKbOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setKbOpen(false);
    };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [kbOpen]);

  const navItems: { id: SectionId; label: string }[] = [
    { id: 'archive', label: t.nav.archive },
    { id: 'cockpit', label: t.nav.cockpit },
    { id: 'compare', label: t.nav.compare },
    { id: 'manifesto', label: t.nav.manifesto },
  ];

  const go = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    scrollToSection(id);
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 border-b transition-colors duration-500 ${
        scrolled
          ? 'border-line bg-void/70 backdrop-blur-xl backdrop-saturate-150'
          : 'border-transparent bg-gradient-to-b from-void/80 to-transparent backdrop-blur-[2px]'
      }`}
    >
      <div className="mx-auto flex h-14 max-w-[1520px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-10">
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="group flex min-w-0 items-baseline gap-3"
          aria-label={`${t.brand.name} — ${t.brand.sub}`}
        >
          <span className="font-display text-[22px] leading-none tracking-[0.14em] text-ink">
            CHRONO
          </span>
          <span className="hidden truncate border-l border-line pl-3 font-mono text-[9.5px] uppercase tracking-[0.22em] text-mute transition-colors group-hover:text-ink md:inline">
            {locale === 'zh' ? t.brand.subZh : t.brand.sub}
          </span>
        </a>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
          {navItems.map((n) => (
            <a
              key={n.id}
              href={`#${n.id}`}
              onClick={(e) => go(e, n.id)}
              aria-current={active === n.id ? 'true' : undefined}
              className={`relative px-3.5 py-2 font-mono text-[11px] uppercase tracking-[0.2em] transition-colors ${
                active === n.id ? 'text-ink' : 'text-mute hover:text-ink'
              }`}
            >
              {n.label}
              <span
                className={`absolute inset-x-3.5 -bottom-px h-px bg-gold transition-transform duration-500 origin-left ${
                  active === n.id ? 'scale-x-100' : 'scale-x-0'
                }`}
              />
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-1.5">
          <div
            className="flex items-center border border-line font-mono text-[10.5px] tracking-[0.16em]"
            role="group"
            aria-label={t.nav.language}
          >
            {(['zh', 'en'] as const).map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => onLocaleChange(l)}
                aria-pressed={locale === l}
                className={`px-2.5 py-1.5 uppercase transition-colors ${
                  locale === l ? 'bg-gold text-void' : 'text-mute hover:text-ink'
                }`}
              >
                {l}
              </button>
            ))}
          </div>

          <div ref={kbRef} className="relative hidden md:block">
            <button
              type="button"
              onClick={() => setKbOpen((v) => !v)}
              aria-label={t.nav.shortcuts}
              aria-expanded={kbOpen}
              title={t.nav.shortcuts}
              className="flex h-8 w-8 items-center justify-center border border-transparent text-mute transition-colors hover:border-line hover:text-ink"
            >
              <Keyboard size={15} strokeWidth={1.5} />
            </button>
            {kbOpen && (
              <div
                role="dialog"
                aria-label={t.shortcuts.title}
                className="rise-in absolute right-0 top-10 w-[300px] border border-line-strong bg-surface/95 p-4 shadow-2xl shadow-black/60 backdrop-blur-xl"
              >
                <div className="mb-3 flex items-center justify-between">
                  <span className="eyebrow">{t.shortcuts.title}</span>
                  <button
                    type="button"
                    onClick={() => setKbOpen(false)}
                    aria-label={t.nav.close}
                    className="text-mute hover:text-ink"
                  >
                    <X size={14} />
                  </button>
                </div>
                <ul className="divide-y divide-line">
                  {t.shortcuts.items.map((s) => (
                    <li key={s.keys} className="flex items-center justify-between gap-4 py-2">
                      <span className="text-[12px] text-mute">{s.label}</span>
                      <kbd className="shrink-0 border border-line-strong bg-void px-1.5 py-0.5 font-mono text-[10.5px] text-ink">
                        {s.keys}
                      </kbd>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <a
            href={REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t.nav.github}
            title={t.nav.github}
            className="flex h-8 w-8 items-center justify-center border border-transparent text-mute transition-colors hover:border-line hover:text-ink"
          >
            <Github size={15} strokeWidth={1.5} />
          </a>
        </div>
      </div>

      {/* Mobile nav row */}
      <nav
        className="no-scrollbar flex items-stretch overflow-x-auto border-t border-line md:hidden"
        aria-label="Primary mobile"
      >
        {navItems.map((n) => (
          <a
            key={n.id}
            href={`#${n.id}`}
            onClick={(e) => go(e, n.id)}
            aria-current={active === n.id ? 'true' : undefined}
            className={`flex-1 whitespace-nowrap px-3 py-2.5 text-center font-mono text-[10px] uppercase tracking-[0.16em] transition-colors ${
              active === n.id ? 'text-gold' : 'text-mute'
            }`}
          >
            {n.label}
          </a>
        ))}
      </nav>
    </header>
  );
}
