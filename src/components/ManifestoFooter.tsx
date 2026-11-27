import { ArrowUp, Github } from 'lucide-react';
import type { Locale } from '../gauges/types';
import { REPO_URL, SPECIAL_ARCHIVES, TRANSLATIONS, pick } from '../i18n/translations';
import { scrollToSection } from '../lib/stage';

interface ManifestoFooterProps {
  locale: Locale;
}

/** Minimal architectural line-art schematic for each off-catalogue special structure. */
function SpecialDiagram({ id }: { id: string }) {
  switch (id) {
    case 'citroen-cx-drum':
      return (
        <svg viewBox="0 0 180 64" className="h-14 w-full" fill="none" aria-hidden="true">
          <rect x="20" y="14" width="140" height="36" rx="18" stroke="rgba(255,255,255,0.18)" />
          <ellipse cx="52" cy="32" rx="14" ry="18" stroke="rgba(255,255,255,0.12)" />
          <ellipse cx="128" cy="32" rx="14" ry="18" stroke="rgba(255,255,255,0.12)" />
          <rect x="72" y="10" width="36" height="44" stroke="#C8A96B" strokeWidth="1.2" />
          <line x1="90" y1="8" x2="90" y2="56" stroke="rgba(200,169,107,0.4)" strokeDasharray="2 2" />
          <text x="90" y="36" textAnchor="middle" fill="#F3F1EC" fontSize="11" fontFamily="monospace">
            110
          </text>
        </svg>
      );
    case 'koenigsegg-jesko-column':
      return (
        <svg viewBox="0 0 180 64" className="h-14 w-full" fill="none" aria-hidden="true">
          <circle cx="90" cy="32" r="24" stroke="rgba(255,255,255,0.16)" strokeWidth="1.5" />
          <line x1="66" y1="32" x2="114" y2="32" stroke="rgba(255,255,255,0.12)" />
          <rect x="70" y="21" width="40" height="22" rx="3" fill="#07080B" stroke="#C8A96B" strokeWidth="1.2" />
          <line x1="76" y1="29" x2="104" y2="29" stroke="#C8A96B" strokeWidth="1.2" />
          <text x="90" y="39" textAnchor="middle" fill="#F3F1EC" fontSize="8.5" fontFamily="monospace">
            298
          </text>
        </svg>
      );
    case 'mclaren-720s-fold':
      return (
        <svg viewBox="0 0 180 64" className="h-14 w-full" fill="none" aria-hidden="true">
          <rect x="26" y="16" width="56" height="32" stroke="rgba(255,255,255,0.18)" strokeDasharray="3 3" />
          <path d="M88 32 H108" stroke="#C8A96B" strokeWidth="1.2" />
          <path d="M104 28 L109 32 L104 36" stroke="#C8A96B" strokeWidth="1.2" />
          <rect x="116" y="26" width="46" height="12" stroke="#C8A96B" strokeWidth="1.2" />
          <line x1="121" y1="32" x2="146" y2="32" stroke="#F3F1EC" strokeWidth="2" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 180 64" className="h-14 w-full" fill="none" aria-hidden="true">
          {[32, 61, 90, 119, 148].map((cx, i) => (
            <g key={cx}>
              <circle
                cx={cx}
                cy="32"
                r="11"
                stroke={i === 2 ? '#C8A96B' : 'rgba(255,255,255,0.2)'}
                strokeWidth="1.1"
              />
              <line
                x1={cx}
                y1="32"
                x2={cx + (i % 2 === 0 ? 5 : -4)}
                y2={i % 2 === 0 ? 25 : 26}
                stroke={i === 2 ? '#C8A96B' : '#F3F1EC'}
                strokeWidth="1.2"
              />
            </g>
          ))}
        </svg>
      );
  }
}

export default function ManifestoFooter({ locale }: ManifestoFooterProps) {
  const t = TRANSLATIONS[locale];

  return (
    <footer id="manifesto" className="relative bg-void pt-16 pb-12 sm:pt-24 lg:pt-28">
      <div className="mx-auto max-w-[1520px] px-4 sm:px-6 lg:px-10">
        {/* Curatorial Manifesto & Acquisition Criteria */}
        <div className="grid grid-cols-1 gap-12 border-b border-line pb-16 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-6">
            <p className="eyebrow">{t.manifesto.eyebrow}</p>
            <h2 className="mt-4 font-display text-[34px] leading-[1.12] text-ink sm:text-[46px] text-balance">
              {t.manifesto.title}
            </h2>

            <div className="mt-6 space-y-4 text-[14.5px] leading-[1.85] text-mute text-pretty">
              {t.manifesto.body.map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="label-mono mb-4">{t.manifesto.criteriaTitle}</div>
            <ol className="divide-y divide-line border-y border-line">
              {t.manifesto.criteria.map((c) => (
                <li key={c.n} className="grid grid-cols-12 gap-3 py-4">
                  <span className="col-span-2 font-mono text-[11px] text-gold sm:col-span-1">
                    {c.n}
                  </span>
                  <div className="col-span-10 sm:col-span-11">
                    <div className="font-medium text-[14px] text-ink">{c.title}</div>
                    <p className="mt-1 text-[13px] leading-relaxed text-mute">{c.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>

        {/* Off-Catalogue · Special Structure Files */}
        <div className="border-b border-line py-16">
          <div className="mb-8 max-w-2xl">
            <p className="eyebrow">{t.manifesto.specialEyebrow}</p>
            <h3 className="mt-3 font-display text-[30px] leading-tight text-ink sm:text-[38px]">
              {t.manifesto.specialTitle}
            </h3>
            <p className="mt-2.5 text-[14px] leading-relaxed text-mute text-pretty">
              {t.manifesto.specialLead}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {SPECIAL_ARCHIVES.map((item) => (
              <article
                key={item.id}
                className="flex flex-col justify-between border border-line bg-surface/60 p-5"
              >
                <div>
                  <div className="mb-4 flex items-center justify-between border-b border-line pb-2.5">
                    <span className="font-mono text-[10.5px] tracking-[0.2em] text-gold">
                      {item.no}
                    </span>
                    <span className="font-mono text-[10.5px] text-mute">
                      {item.year} · {pick(item.maker, locale)}
                    </span>
                  </div>

                  <div className="mb-4 border border-line/70 bg-void/70 px-3 py-2">
                    <SpecialDiagram id={item.id} />
                  </div>

                  <h4 className="font-display text-[21px] leading-snug text-ink">
                    {pick(item.name, locale)}
                  </h4>
                  <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-gold/85">
                    {pick(item.tag, locale)}
                  </p>
                  <p className="mt-3 text-[12.5px] leading-relaxed text-ink/80">
                    {pick(item.body, locale)}
                  </p>
                </div>

                <div className="mt-4 border-t border-line pt-3">
                  <div className="label-mono mb-1">{t.manifesto.specialReason}</div>
                  <p className="text-[11.5px] leading-relaxed text-mute">
                    {pick(item.why, locale)}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>

        {/* Originality & Compliance Notice */}
        <div className="border-b border-line py-10">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <div className="lg:col-span-3">
              <span className="eyebrow">{t.manifesto.legalTitle}</span>
            </div>
            <p className="text-[12.5px] leading-[1.8] text-mute lg:col-span-9">
              {t.manifesto.legal}
            </p>
          </div>
        </div>

        {/* Colophon & Footer Navigation */}
        <div className="grid grid-cols-1 gap-8 pt-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <div className="flex items-baseline gap-3">
              <span className="font-display text-[26px] tracking-[0.14em] text-ink">CHRONO</span>
              <span className="label-mono">{t.brand.sub}</span>
            </div>
            <p className="mt-3 max-w-md text-[12.5px] leading-relaxed text-mute">
              {t.manifesto.footerTagline}
            </p>
            <p className="mt-3 font-mono text-[10.5px] text-mute/80">{t.manifesto.builtWith}</p>
          </div>

          <div className="md:col-span-3">
            <div className="label-mono mb-3">{t.manifesto.navigate}</div>
            <ul className="space-y-2 font-mono text-[11px] uppercase tracking-[0.18em]">
              {(
                [
                  { id: 'archive', label: t.nav.archive },
                  { id: 'cockpit', label: t.nav.cockpit },
                  { id: 'compare', label: t.nav.compare },
                  { id: 'manifesto', label: t.nav.manifesto },
                ] as const
              ).map((item) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToSection(item.id);
                    }}
                    className="text-mute transition-colors hover:text-gold"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col justify-between gap-4 md:col-span-4 md:items-end md:text-right">
            <div>
              <div className="label-mono mb-2">{t.manifesto.colophon}</div>
              <p className="text-[12px] text-mute">{t.manifesto.typefaces}</p>
              <p className="mt-1 font-mono text-[10.5px] text-mute/80">{t.manifesto.license}</p>
            </div>

            <div className="flex items-center gap-2">
              <a
                href={REPO_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 border border-line-strong px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-mute transition-colors hover:border-gold hover:text-gold"
              >
                <Github size={12} />
                <span>GitHub</span>
              </a>
              <button
                type="button"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="inline-flex items-center gap-1.5 border border-line-strong px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-mute transition-colors hover:border-gold hover:text-gold"
              >
                <ArrowUp size={12} />
                <span>{t.manifesto.backToTop}</span>
              </button>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-6 font-mono text-[10px] uppercase tracking-[0.18em] text-mute/75">
          <span>{t.manifesto.rights}</span>
          <span>1960–2024 · HOROLOGY · ERGONOMICS · THEATER</span>
        </div>
      </div>
    </footer>
  );
}
