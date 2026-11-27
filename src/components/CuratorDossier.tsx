import type { GaugeDefinition, Locale } from '../gauges/types';
import { getHallMeta } from '../gauges/registry';
import { TRANSLATIONS, pick } from '../i18n/translations';

interface CuratorDossierProps {
  gauge: GaugeDefinition;
  locale: Locale;
}

export default function CuratorDossier({ gauge, locale }: CuratorDossierProps) {
  const t = TRANSLATIONS[locale];
  const { meta } = gauge;
  const hall = getHallMeta(meta.hall);

  const specs: { label: string; value: string; mono?: boolean }[] = [
    { label: t.dossier.year, value: meta.yearLabel, mono: true },
    { label: t.dossier.model, value: pick(meta.representativeModel, locale) },
    { label: t.dossier.school, value: pick(meta.designSchool, locale) },
    {
      label: t.dossier.hall,
      value: `HALL ${hall.roman} · ${pick(hall.name, locale)}`,
    },
    { label: t.dossier.origin, value: pick(meta.origin, locale) },
    {
      label: t.dossier.redline,
      value: `${meta.physics.redlineRpm.toLocaleString('en-US')} / ${meta.physics.maxRpm.toLocaleString('en-US')} ${t.dossier.rpm}`,
      mono: true,
    },
    { label: t.dossier.acoustic, value: t.engines[meta.physics.engineType] },
  ];

  return (
    <div className="mt-10 border border-line bg-surface/65">
      {/* Dossier Masthead */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-5 py-3 sm:px-6">
        <span className="eyebrow">
          {t.dossier.eyebrow} · {t.cockpit.archiveNo}
          {meta.archiveNo}
        </span>
        <span className="label-mono">{pick(meta.designSchool, locale)}</span>
      </div>

      {/* 12-col Swiss Grid: Specification Plate + Editorial Essay & 3 Highlights */}
      <div className="grid grid-cols-1 divide-y divide-line lg:grid-cols-12 lg:divide-x lg:divide-y-0">
        {/* Left: Specification Plate Table */}
        <div className="p-5 sm:p-6 lg:col-span-5">
          <h3 className="label-mono mb-4">{t.dossier.plate}</h3>

          <dl className="divide-y divide-line border-y border-line">
            {specs.map((row) => (
              <div
                key={row.label}
                className="grid grid-cols-12 items-baseline gap-3 py-2.5 text-[13px]"
              >
                <dt className="col-span-5 font-mono text-[10.5px] uppercase tracking-[0.14em] text-mute">
                  {row.label}
                </dt>
                <dd
                  className={`col-span-7 text-right text-ink ${
                    row.mono ? 'font-mono text-[12.5px]' : ''
                  }`}
                >
                  {row.value}
                </dd>
              </div>
            ))}
          </dl>

          {/* Craft Keywords */}
          {meta.craftKeywords.length > 0 && (
            <div className="mt-5">
              <div className="label-mono mb-2.5">{t.dossier.craft}</div>
              <div className="flex flex-wrap gap-1.5">
                {meta.craftKeywords.map((kw, i) => (
                  <span
                    key={`${kw.en}-${i}`}
                    className="border border-line-strong bg-void/80 px-2.5 py-1 font-mono text-[10.5px] text-ink/85"
                  >
                    {pick(kw, locale)}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right: Curatorial Essay & 3 Signature Details */}
        <div className="p-5 sm:p-6 lg:col-span-7">
          <h3 className="font-display text-[26px] leading-tight text-ink sm:text-[32px]">
            {t.dossier.title}
          </h3>

          <p className="mt-2 font-display text-[18px] italic text-gold/90">
            “{pick(meta.tagline, locale)}”
          </p>

          <p className="mt-5 text-[14.5px] leading-[1.85] text-ink/85 text-pretty">
            {pick(meta.essay, locale)}
          </p>

          {/* 3 Signature Details Breakdown */}
          {meta.highlights.length > 0 && (
            <div className="mt-8 border-t border-line pt-6">
              <h4 className="label-mono mb-4">{t.dossier.highlights}</h4>
              <ol className="divide-y divide-line border-y border-line">
                {meta.highlights.map((item, idx) => (
                  <li key={idx} className="grid grid-cols-12 items-baseline gap-3 py-3">
                    <span className="col-span-2 font-mono text-[11px] text-gold sm:col-span-1">
                      0{idx + 1}
                    </span>
                    <span className="col-span-10 text-[13.5px] leading-relaxed text-ink/90 sm:col-span-11">
                      {pick(item, locale)}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
