import type { EngineType, TelemetryState } from '../gauges/types';

interface AcousticSpec {
  baseHzPerRpm: number;
  osc1Type: OscillatorType;
  osc2Type: OscillatorType;
  osc3Type: OscillatorType;
  harmonic2: number;
  harmonic3: number;
  filterBaseHz: number;
  filterMaxHz: number;
  filterQ: number;
  noiseGain: number;
  masterScale: number;
}

const ENGINE_SPECS: Record<EngineType, AcousticSpec> = {
  flat6: {
    baseHzPerRpm: 0.025, // 3rd firing order boxer rasp
    osc1Type: 'sawtooth',
    osc2Type: 'triangle',
    osc3Type: 'sawtooth',
    harmonic2: 1.5,
    harmonic3: 3.0,
    filterBaseHz: 260,
    filterMaxHz: 2200,
    filterQ: 2.8,
    noiseGain: 0.04,
    masterScale: 0.14,
  },
  v10: {
    baseHzPerRpm: 0.0416, // 5th firing order screaming V10
    osc1Type: 'sawtooth',
    osc2Type: 'sawtooth',
    osc3Type: 'triangle',
    harmonic2: 2.0,
    harmonic3: 2.5,
    filterBaseHz: 340,
    filterMaxHz: 3400,
    filterQ: 3.4,
    noiseGain: 0.05,
    masterScale: 0.13,
  },
  v12: {
    baseHzPerRpm: 0.05, // 6th firing order silky V12 howl
    osc1Type: 'triangle',
    osc2Type: 'sawtooth',
    osc3Type: 'sine',
    harmonic2: 1.5,
    harmonic3: 2.0,
    filterBaseHz: 320,
    filterMaxHz: 3100,
    filterQ: 2.2,
    noiseGain: 0.035,
    masterScale: 0.13,
  },
  v8: {
    baseHzPerRpm: 0.0167, // Deep cross-plane V8 rumble
    osc1Type: 'sawtooth',
    osc2Type: 'triangle',
    osc3Type: 'sawtooth',
    harmonic2: 2.0,
    harmonic3: 4.0,
    filterBaseHz: 180,
    filterMaxHz: 1650,
    filterQ: 3.1,
    noiseGain: 0.045,
    masterScale: 0.15,
  },
  'i4-highrev': {
    baseHzPerRpm: 0.0333, // Crisp high-revving 4-cyl cam profile
    osc1Type: 'sawtooth',
    osc2Type: 'square',
    osc3Type: 'triangle',
    harmonic2: 2.0,
    harmonic3: 3.0,
    filterBaseHz: 280,
    filterMaxHz: 2900,
    filterQ: 2.5,
    noiseGain: 0.04,
    masterScale: 0.12,
  },
  i6: {
    baseHzPerRpm: 0.025, // Balanced silky inline-6
    osc1Type: 'triangle',
    osc2Type: 'sawtooth',
    osc3Type: 'sine',
    harmonic2: 2.0,
    harmonic3: 3.0,
    filterBaseHz: 240,
    filterMaxHz: 2100,
    filterQ: 2.0,
    noiseGain: 0.03,
    masterScale: 0.13,
  },
  turbo4: {
    baseHzPerRpm: 0.0333, // Punchy 4-cyl + subtle turbo spool
    osc1Type: 'sawtooth',
    osc2Type: 'triangle',
    osc3Type: 'sine',
    harmonic2: 1.5,
    harmonic3: 6.5, // subtle turbo whistle upper partial
    filterBaseHz: 220,
    filterMaxHz: 2400,
    filterQ: 2.6,
    noiseGain: 0.055,
    masterScale: 0.13,
  },
  'ev-luxury': {
    baseHzPerRpm: 0.022, // Whisper-quiet harmonic EV choir
    osc1Type: 'sine',
    osc2Type: 'triangle',
    osc3Type: 'sine',
    harmonic2: 1.5,
    harmonic3: 2.0,
    filterBaseHz: 300,
    filterMaxHz: 1200,
    filterQ: 0.8,
    noiseGain: 0.008,
    masterScale: 0.075,
  },
};

/**
 * Lightweight zero-asset procedural Web Audio API engine sound synthesizer.
 * Muted by default; activates cleanly on user gesture and modulates continuously
 * with engine type, RPM, and throttle load.
 */
export class EngineAudioSynth {
  private ctx: AudioContext | null = null;
  private osc1: OscillatorNode | null = null;
  private osc2: OscillatorNode | null = null;
  private osc3: OscillatorNode | null = null;
  private osc3Gain: GainNode | null = null;
  private noiseGain: GainNode | null = null;
  private filter: BiquadFilterNode | null = null;
  private masterGain: GainNode | null = null;

  private enabled = false;
  private engineType: EngineType = 'flat6';
  private initialized = false;

  public isEnabled(): boolean {
    return this.enabled;
  }

  public setEngineType(type: EngineType): void {
    this.engineType = type;
    if (this.initialized && this.osc1 && this.osc2 && this.osc3 && this.filter) {
      const spec = ENGINE_SPECS[type];
      this.osc1.type = spec.osc1Type;
      this.osc2.type = spec.osc2Type;
      this.osc3.type = spec.osc3Type;
      this.filter.Q.value = spec.filterQ;
    }
  }

  public setEnabled(enable: boolean): boolean {
    this.enabled = enable;
    if (enable) {
      this.ensureInitialized();
      if (this.ctx && this.ctx.state === 'suspended') {
        void this.ctx.resume().catch(() => {
          // Ignore autoplay restriction errors until next user gesture
        });
      }
    } else if (this.ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.04);
    }
    return this.enabled;
  }

  public toggle(): boolean {
    return this.setEnabled(!this.enabled);
  }

  private ensureInitialized(): void {
    if (this.initialized || typeof window === 'undefined') return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    try {
      const ctx = new AudioCtx();
      const spec = ENGINE_SPECS[this.engineType];

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = spec.filterBaseHz;
      filter.Q.value = spec.filterQ;

      const masterGain = ctx.createGain();
      masterGain.gain.value = 0;

      const osc1 = ctx.createOscillator();
      osc1.type = spec.osc1Type;
      osc1.frequency.value = 50;
      const g1 = ctx.createGain();
      g1.gain.value = 0.52;

      const osc2 = ctx.createOscillator();
      osc2.type = spec.osc2Type;
      osc2.frequency.value = 100;
      const g2 = ctx.createGain();
      g2.gain.value = 0.34;

      const osc3 = ctx.createOscillator();
      osc3.type = spec.osc3Type;
      osc3.frequency.value = 150;
      const g3 = ctx.createGain();
      g3.gain.value = 0.16;

      // Subtle induction / exhaust texture noise buffer
      const bufferSize = ctx.sampleRate;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      const noiseSrc = ctx.createBufferSource();
      noiseSrc.buffer = noiseBuffer;
      noiseSrc.loop = true;

      const noiseBand = ctx.createBiquadFilter();
      noiseBand.type = 'bandpass';
      noiseBand.frequency.value = 720;
      noiseBand.Q.value = 1.2;

      const noiseGain = ctx.createGain();
      noiseGain.gain.value = 0;

      osc1.connect(g1).connect(filter);
      osc2.connect(g2).connect(filter);
      osc3.connect(g3).connect(filter);
      noiseSrc.connect(noiseBand).connect(noiseGain).connect(filter);

      filter.connect(masterGain).connect(ctx.destination);

      osc1.start();
      osc2.start();
      osc3.start();
      noiseSrc.start();

      this.ctx = ctx;
      this.osc1 = osc1;
      this.osc2 = osc2;
      this.osc3 = osc3;
      this.osc3Gain = g3;
      this.noiseGain = noiseGain;
      this.filter = filter;
      this.masterGain = masterGain;
      this.initialized = true;
    } catch {
      this.initialized = false;
    }
  }

  public update(state: TelemetryState): void {
    if (!this.enabled || !this.initialized || !this.ctx || !this.masterGain || !this.filter) {
      return;
    }
    if (this.ctx.state === 'suspended') return;

    const now = this.ctx.currentTime;
    const spec = ENGINE_SPECS[this.engineType];
    const rpmNorm = Math.max(0, Math.min(1.1, state.rpm / Math.max(1000, state.maxRpm)));
    const effectiveRpm = Math.max(450, state.rpm);

    const fundamental = Math.max(24, effectiveRpm * spec.baseHzPerRpm);
    this.osc1?.frequency.setTargetAtTime(fundamental, now, 0.03);
    this.osc2?.frequency.setTargetAtTime(fundamental * spec.harmonic2, now, 0.03);
    this.osc3?.frequency.setTargetAtTime(fundamental * spec.harmonic3, now, 0.03);

    // Extra upper harmonic presence on high-rev engines or turbo under boost
    const upperPresence =
      this.engineType === 'turbo4'
        ? 0.04 + state.throttle * 0.14
        : this.engineType === 'i4-highrev' && state.rpm > 5800
          ? 0.28
          : 0.16;
    this.osc3Gain?.gain.setTargetAtTime(upperPresence, now, 0.04);

    // Low-pass filter opens up smoothly with RPM and throttle load
    const cutoff =
      spec.filterBaseHz +
      (spec.filterMaxHz - spec.filterBaseHz) * Math.min(1, rpmNorm * 0.72 + state.throttle * 0.45);
    this.filter.frequency.setTargetAtTime(cutoff, now, 0.035);

    this.noiseGain?.gain.setTargetAtTime(
      spec.noiseGain * (0.25 + state.throttle * 0.85 + rpmNorm * 0.3),
      now,
      0.04
    );

    const targetGain =
      state.ignition *
      spec.masterScale *
      (0.32 + rpmNorm * 0.45 + state.throttle * 0.38);
    this.masterGain.gain.setTargetAtTime(targetGain, now, 0.04);
  }

  public dispose(): void {
    this.enabled = false;
    if (this.ctx) {
      void this.ctx.close().catch(() => {});
      this.ctx = null;
    }
    this.osc1 = null;
    this.osc2 = null;
    this.osc3 = null;
    this.osc3Gain = null;
    this.noiseGain = null;
    this.filter = null;
    this.masterGain = null;
    this.initialized = false;
  }
}
