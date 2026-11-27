import { useMemo } from 'react';
import {
  Flame,
  Moon,
  Power,
  RotateCcw,
  Sliders,
  Sparkles,
  Sun,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { GaugeDefinition, Locale, TelemetryState } from '../gauges/types';
import { TRANSLATIONS, pick } from '../i18n/translations';
import { holdHandlers, isNightPanelControl } from '../lib/stage';

export interface TelemetrySnapshot {
  speedKmh: number;
  rpm: number;
  maxRpm: number;
  gear: TelemetryState['gear'];
  throttle: number;
  ignition: number;
  saabTachAlpha: number;
}

interface ControlDeckProps {
  gauge: GaugeDefinition;
  locale: Locale;
  telemetry: TelemetrySnapshot;
  revving: boolean;
  manualMode: boolean;
  nightMode: boolean;
  specialActive: boolean;
  soundEnabled: boolean;
  onIgnite: () => void;
  onThrottleChange: (held: boolean) => void;
  onManualSpeed: (speed: number) => void;
  onManualRpm: (rpm: number) => void;
  onResumeAuto: () => void;
  onNightModeChange: (night: boolean) => void;
  onSpecialToggle: () => void;
  onSoundToggle: () => void;
}

export default function ControlDeck({
  gauge,
  locale,
  telemetry,
  revving,
  manualMode,
  nightMode,
  specialActive,
  soundEnabled,
  onIgnite,
  onThrottleChange,
  onManualSpeed,
  onManualRpm,
  onResumeAuto,
  onNightModeChange,
  onSpecialToggle,
  onSoundToggle,
}: ControlDeckProps) {
  const t = TRANSLATIONS[locale];
  const { physics, specialControl } = gauge.meta;
  const pressProps = useMemo(() => holdHandlers(onThrottleChange), [onThrottleChange]);

  const speedPct = Math.min(100, Math.max(0, (telemetry.speedKmh / Math.max(1, physics.maxSpeedKmh)) * 100));
  const rpmPct = Math.min(100, Math.max(0, (telemetry.rpm / Math.max(1, physics.maxRpm)) * 100));
  const throttlePct = Math.round(Math.min(1, Math.max(0, telemetry.throttle)) * 100);
  const inRedline = telemetry.rpm >= physics.redlineRpm * 0.96;
  const isSaab = isNightPanelControl(gauge);
  const saabAwake = isSaab && specialActive && telemetry.saabTachAlpha > 0.35;

  return (
    <div className="mt-4 border border-line bg-surface/90">
      {/* Header strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-2.5 sm:px-5">
        <div className="flex items-center gap-2.5">
          <span className="led" data-on={telemetry.ignition > 0.5 ? 'true' : 'false'} />
          <span className="eyebrow">{t.deck.title}</span>
        </div>

        <div className="flex items-center gap-3">
          <span
            className={`inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.18em] ${
              manualMode ? 'text-gold' : 'text-mute'
            }`}
          >
            <Sliders size={11} />
            {manualMode ? t.deck.manual : t.deck.auto}
          </span>

          {manualMode && (
            <button
              type="button"
              onClick={onResumeAuto}
              className="inline-flex items-center gap-1 border border-gold/50 bg-gold/10 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.16em] text-gold transition-colors hover:bg-gold hover:text-void"
            >
              <RotateCcw size={10} />
              <span>{t.deck.resume}</span>
            </button>
          )}
        </div>
      </div>

      {/* Primary Control Grid */}
      <div className="grid grid-cols-1 divide-y divide-line lg:grid-cols-12 lg:divide-x lg:divide-y-0">
        {/* Column 1: Ignition & Hold to Rev (primary physical controls) */}
        <div className="flex flex-col justify-between gap-3 p-4 sm:p-5 lg:col-span-5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
            {/* IGNITION Button */}
            <button
              type="button"
              onClick={onIgnite}
              className="group flex flex-col justify-between border border-line-strong bg-void p-3.5 text-left transition-colors hover:border-gold/70 sm:col-span-5"
            >
              <div className="flex w-full items-center justify-between">
                <Power
                  size={15}
                  strokeWidth={1.6}
                  className="text-gold transition-transform group-active:scale-90"
                />
                <span className="flex items-center gap-1.5">
                  <span
                    className="led"
                    data-tone={telemetry.ignition < 0.99 ? 'green' : undefined}
                    data-on="true"
                  />
                  <kbd className="border border-line px-1 py-0.5 font-mono text-[9.5px] text-mute">
                    I
                  </kbd>
                </span>
              </div>
              <div className="mt-4">
                <div className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-ink group-hover:text-gold">
                  {t.deck.ignition}
                </div>
                <div className="mt-0.5 text-[11px] text-mute">{t.deck.ignitionHint}</div>
              </div>
            </button>

            {/* HOLD TO REV Tactile Pad */}
            <button
              type="button"
              {...pressProps}
              aria-pressed={revving}
              className={`press-pad relative flex flex-col justify-between overflow-hidden border p-3.5 text-left transition-all sm:col-span-7 ${
                revving
                  ? 'border-gold bg-gold/15 text-ink'
                  : 'border-gold/45 bg-void text-ink hover:border-gold hover:bg-gold/[0.06]'
              }`}
            >
              {/* Live throttle progress bar along bottom edge */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-[3px] bg-gold/25"
              >
                <span
                  className="block h-full bg-gold transition-[width] duration-75"
                  style={{ width: `${throttlePct}%` }}
                />
              </span>

              <div className="flex w-full items-center justify-between">
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-gold">
                  <Flame size={14} className={revving ? 'animate-pulse' : ''} />
                  {revving ? t.deck.holdActive : t.deck.hold}
                </span>
                <kbd className="border border-gold/40 bg-void/80 px-1.5 py-0.5 font-mono text-[9.5px] text-gold">
                  SPACE
                </kbd>
              </div>

              <div className="mt-4 flex items-end justify-between gap-2">
                <span className="text-[11px] text-mute">{t.deck.holdHint} Space</span>
                <span className="font-mono text-[12px] text-gold">
                  {String(throttlePct).padStart(3, '0')}%
                </span>
              </div>
            </button>
          </div>

          {/* Live Digital Telemetry Bar (strict tabular-nums) */}
          <div className="grid grid-cols-4 border border-line bg-void/70 divide-x divide-line">
            <div className="px-2.5 py-2 sm:px-3">
              <div className="label-mono">{t.deck.speed}</div>
              <div className="mt-0.5 font-mono text-[15px] text-ink sm:text-[17px]">
                {Math.round(telemetry.speedKmh)}
                <span className="ml-0.5 text-[9.5px] text-mute">{t.deck.unitKmh}</span>
              </div>
            </div>
            <div className="px-2.5 py-2 sm:px-3">
              <div className="label-mono">{t.deck.rpm}</div>
              <div
                className={`mt-0.5 font-mono text-[15px] sm:text-[17px] ${
                  inRedline ? 'text-[#ff5a4a]' : 'text-ink'
                }`}
              >
                {Math.round(telemetry.rpm)}
              </div>
            </div>
            <div className="px-2.5 py-2 sm:px-3">
              <div className="label-mono">{t.deck.gear}</div>
              <div className="mt-0.5 font-mono text-[15px] text-gold sm:text-[17px]">
                {telemetry.gear}
              </div>
            </div>
            <div className="px-2.5 py-2 sm:px-3">
              <div className="label-mono">{t.deck.throttle}</div>
              <div className="mt-0.5 font-mono text-[15px] text-ink sm:text-[17px]">
                {throttlePct}%
              </div>
            </div>
          </div>
        </div>

        {/* Column 2: Precision Speed & RPM Trim Sliders */}
        <div className="flex flex-col justify-between gap-4 p-4 sm:p-5 lg:col-span-4">
          <div className="space-y-4">
            {/* Speed Slider */}
            <div>
              <div className="mb-1 flex items-baseline justify-between">
                <label htmlFor="chrono-speed-slider" className="label-mono">
                  {t.deck.speed}
                </label>
                <span className="font-mono text-[12px] text-ink">
                  {Math.round(telemetry.speedKmh)}{' '}
                  <span className="text-mute">/ {physics.maxSpeedKmh} {t.deck.unitKmh}</span>
                </span>
              </div>
              <input
                id="chrono-speed-slider"
                type="range"
                min={0}
                max={physics.maxSpeedKmh}
                step={1}
                value={Math.min(physics.maxSpeedKmh, Math.round(telemetry.speedKmh))}
                onChange={(e) => onManualSpeed(Number(e.target.value))}
                style={{ '--p': `${speedPct}%` } as React.CSSProperties}
                className="chrono-range"
              />
            </div>

            {/* RPM Slider */}
            <div>
              <div className="mb-1 flex items-baseline justify-between">
                <label htmlFor="chrono-rpm-slider" className="label-mono">
                  {t.deck.rpm}
                </label>
                <span className={`font-mono text-[12px] ${inRedline ? 'text-[#ff5a4a]' : 'text-ink'}`}>
                  {Math.round(telemetry.rpm)}{' '}
                  <span className="text-mute">/ {physics.maxRpm} {t.deck.unitRpm}</span>
                </span>
              </div>
              <input
                id="chrono-rpm-slider"
                type="range"
                min={0}
                max={physics.maxRpm}
                step={25}
                value={Math.min(physics.maxRpm, Math.round(telemetry.rpm))}
                onChange={(e) => onManualRpm(Number(e.target.value))}
                style={{ '--p': `${rpmPct}%` } as React.CSSProperties}
                className="chrono-range"
              />
            </div>
          </div>

          <p className="text-[11px] leading-relaxed text-mute">{t.deck.dragHint}</p>
        </div>

        {/* Column 3: Illumination (Day/Night), Audio Synth & Exhibit Special Mechanism */}
        <div className="flex flex-col justify-between gap-3.5 p-4 sm:p-5 lg:col-span-3">
          {/* Day / Night + Engine Audio row */}
          <div className="grid grid-cols-2 gap-2.5">
            {/* Day / Night toggle */}
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <span className="label-mono">{t.deck.illumination}</span>
                <kbd className="font-mono text-[9px] text-mute">N</kbd>
              </div>
              <div className="grid grid-cols-2 border border-line bg-void">
                <button
                  type="button"
                  onClick={() => onNightModeChange(false)}
                  aria-pressed={!nightMode}
                  className={`flex items-center justify-center gap-1 py-2 font-mono text-[10px] uppercase tracking-[0.12em] transition-colors ${
                    !nightMode ? 'bg-gold text-void font-medium' : 'text-mute hover:text-ink'
                  }`}
                >
                  <Sun size={11} />
                  <span>{locale === 'zh' ? '日' : 'DAY'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNightModeChange(true)}
                  aria-pressed={nightMode}
                  className={`flex items-center justify-center gap-1 py-2 font-mono text-[10px] uppercase tracking-[0.12em] transition-colors ${
                    nightMode ? 'bg-gold text-void font-medium' : 'text-mute hover:text-ink'
                  }`}
                >
                  <Moon size={11} />
                  <span>{locale === 'zh' ? '夜' : 'NGT'}</span>
                </button>
              </div>
            </div>

            {/* Web Audio Engine Sound toggle */}
            <div className="flex flex-col gap-1.5">
              <span className="label-mono">{t.deck.sound}</span>
              <button
                type="button"
                onClick={onSoundToggle}
                aria-pressed={soundEnabled}
                title={t.deck.soundHint}
                className={`flex items-center justify-between border px-2.5 py-2 font-mono text-[10px] uppercase tracking-[0.12em] transition-colors ${
                  soundEnabled
                    ? 'border-gold/70 bg-gold/15 text-gold'
                    : 'border-line bg-void text-mute hover:border-line-strong hover:text-ink'
                }`}
              >
                <span className="inline-flex items-center gap-1.5">
                  {soundEnabled ? <Volume2 size={12} /> : <VolumeX size={12} />}
                  <span>{soundEnabled ? t.deck.soundOn : t.deck.soundOff}</span>
                </span>
                <span className="soundwave" data-on={soundEnabled ? 'true' : 'false'} aria-hidden="true">
                  <span />
                  <span />
                  <span />
                  <span />
                </span>
              </button>
            </div>
          </div>

          {/* Exhibit-Specific Special Mechanism */}
          <div className="border-t border-line pt-3">
            <div className="mb-1.5 flex items-center justify-between">
              <span className="label-mono flex items-center gap-1.5">
                <Sparkles size={11} className={specialControl ? 'text-gold' : 'text-mute'} />
                {t.deck.mechanism}
              </span>
              {specialControl && (
                <span
                  className="led"
                  data-tone={saabAwake ? 'green' : undefined}
                  data-on={specialActive ? 'true' : 'false'}
                />
              )}
            </div>

            {specialControl ? (
              <div>
                <button
                  type="button"
                  onClick={onSpecialToggle}
                  aria-pressed={specialControl.type === 'toggle' ? specialActive : undefined}
                  className={`flex w-full items-center justify-between gap-2 border px-3 py-2 font-mono text-[10.5px] uppercase tracking-[0.14em] transition-colors ${
                    specialActive
                      ? 'border-gold bg-gold/15 text-gold'
                      : 'border-line-strong bg-void text-ink hover:border-gold/60 hover:text-gold'
                  }`}
                >
                  <span className="truncate">
                    {specialActive && specialControl.activeLabel
                      ? pick(specialControl.activeLabel, locale)
                      : pick(specialControl.label, locale)}
                  </span>
                  <span className="shrink-0 text-[9.5px] opacity-80">
                    {specialControl.type === 'trigger'
                      ? t.deck.trigger
                      : specialActive
                        ? t.deck.on
                        : t.deck.off}
                  </span>
                </button>
                <p className="mt-1.5 text-[11px] leading-snug text-mute">
                  {pick(specialControl.description, locale)}
                  {isSaab && (
                    <span className="ml-1 text-gold/90">
                      {locale === 'zh'
                        ? '（踩破 4500 转自动唤醒转速表）'
                        : ' (Auto-wakes tachometer above 4,500 rpm)'}
                    </span>
                  )}
                </p>
              </div>
            ) : (
              <p className="text-[11px] leading-snug text-mute">{t.deck.noMechanism}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
