import type {
  AspectMode,
  CenterMode,
  GearValue,
  PhysicsProfile,
  TelemetryState,
} from '../gauges/types';

export const DEFAULT_PHYSICS_PROFILE: PhysicsProfile = {
  needleStiffness: 150,
  needleDamping: 19,
  maxSpeedKmh: 300,
  maxRpm: 8000,
  redlineRpm: 7200,
  idleRpm: 850,
  engineType: 'flat6',
};

const DEFAULT_GEAR_FRACTIONS = [0.18, 0.3, 0.43, 0.57, 0.72, 0.87, 1.0] as const;

const SWEEP_DURATION_SEC = 0.85;
const SWEEP_PEAK_SEC = 0.38;
const SAAB_WAKE_RPM = 4500;
const SAAB_HOLD_SEC = 2.0;
const SAAB_DORMANT_ALPHA = 0.06;

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function easeOutCubic(t: number): number {
  const u = 1 - clamp(t, 0, 1);
  return 1 - u * u * u;
}

export function createDefaultTelemetryState(
  overrides: Partial<TelemetryState> = {}
): TelemetryState {
  return {
    speedKmh: 0,
    rpm: 850,
    maxRpm: 8000,
    gear: 'P',
    throttle: 0,
    ignition: 1,
    nightMode: true,
    specialProgress: 0,
    nightPanelActive: false,
    saabTachAlpha: 1,
    centerMode: 'map',
    aspectMode: 'gallery',
    fuelPct: 0.72,
    coolantTempC: 88,
    elapsedSec: 0,
    ...overrides,
  };
}

export interface SimulatorInitOptions {
  nightMode?: boolean;
  centerMode?: CenterMode;
  aspectMode?: AspectMode;
  specialActive?: boolean;
  nightPanelActive?: boolean;
  initialSpeedKmh?: number;
  initialRpm?: number;
}

/**
 * Second-order spring-damper telemetry physics simulator.
 * Drives realistic ignition needle sweep, 7-speed auto-shift acceleration,
 * redline rev-limiter bounce, manual slider inspection, LFA/Audi feature easing,
 * and Saab Night Panel 4500 RPM automatic tachometer wake/fade.
 */
export class TelemetrySimulator {
  private profile: PhysicsProfile;
  private gearCeilings: number[];

  // Displayed (spring-damper filtered) values & velocities
  private curSpeed = 0;
  private speedVel = 0;
  private curRpm = 850;
  private rpmVel = 0;

  // Underlying simulation targets
  private simSpeed = 0;
  private targetSpeed = 0;
  private targetRpm = 850;
  private gearIndex = 0; // 0..6 for gears 1..7
  private gear: GearValue = 'P';

  // Control states
  private throttleHeld = false;
  private throttle = 0;
  private manualOverride = false;
  private manualRpmSet = false;

  // Ignition sweep state (0.85s: 0 -> Max -> Idle)
  private sweepActive = false;
  private sweepElapsed = 0;
  private ignition = 1;

  // Shift transient timers
  private shiftPauseTimer = 0;
  private blipTimer = 0;

  // Mode & special feature states
  private nightMode = true;
  private centerMode: CenterMode = 'map';
  private aspectMode: AspectMode = 'gallery';
  private specialActive = false;
  private specialProgress = 0;
  private nightPanelActive = false;
  private saabTachAlpha = 1;
  private saabHoldTimer = 0;

  // Auxiliary telemetry
  private fuelPct = 0.72;
  private coolantTempC = 88;
  private elapsedSec = 0;

  constructor(profile: PhysicsProfile = DEFAULT_PHYSICS_PROFILE, opts: SimulatorInitOptions = {}) {
    this.profile = { ...profile };
    this.gearCeilings = this.computeGearCeilings(this.profile);

    this.nightMode = opts.nightMode ?? true;
    this.centerMode = opts.centerMode ?? 'map';
    this.aspectMode = opts.aspectMode ?? 'gallery';
    this.specialActive = opts.specialActive ?? false;
    this.specialProgress = this.specialActive ? 1 : 0;
    this.nightPanelActive = opts.nightPanelActive ?? false;
    this.saabTachAlpha = this.nightPanelActive ? SAAB_DORMANT_ALPHA : 1;

    const initSpeed = opts.initialSpeedKmh ?? 0;
    const initRpm = opts.initialRpm ?? this.profile.idleRpm;
    this.curSpeed = initSpeed;
    this.simSpeed = initSpeed;
    this.targetSpeed = initSpeed;
    this.curRpm = initRpm;
    this.targetRpm = initRpm;
    this.gear = this.deriveGearFromSpeed(initSpeed);
  }

  private computeGearCeilings(profile: PhysicsProfile): number[] {
    if (profile.gearRatios && profile.gearRatios.length >= 4) {
      return [...profile.gearRatios];
    }
    return DEFAULT_GEAR_FRACTIONS.map((f) => Math.max(25, Math.round(profile.maxSpeedKmh * f)));
  }

  private deriveGearFromSpeed(speedKmh: number): GearValue {
    if (speedKmh < 0.8) return 'P';
    for (let i = 0; i < this.gearCeilings.length; i++) {
      if (speedKmh <= this.gearCeilings[i] * 0.96) {
        this.gearIndex = i;
        return String(i + 1) as GearValue;
      }
    }
    this.gearIndex = this.gearCeilings.length - 1;
    return String(Math.min(7, this.gearCeilings.length)) as GearValue;
  }

  public setProfile(
    profile: PhysicsProfile,
    options: {
      triggerIgnition?: boolean;
      defaultSpecialActive?: boolean;
      defaultNightPanelActive?: boolean;
    } = {}
  ): void {
    this.profile = { ...profile };
    this.gearCeilings = this.computeGearCeilings(this.profile);
    this.manualOverride = false;
    this.manualRpmSet = false;
    this.throttleHeld = false;
    this.throttle = 0;

    if (options.defaultSpecialActive !== undefined) {
      this.specialActive = options.defaultSpecialActive;
      this.specialProgress = this.specialActive ? 1 : 0;
    } else {
      this.specialActive = false;
      this.specialProgress = 0;
    }

    if (options.defaultNightPanelActive !== undefined) {
      this.nightPanelActive = options.defaultNightPanelActive;
      this.saabHoldTimer = 0;
      this.saabTachAlpha = this.nightPanelActive ? SAAB_DORMANT_ALPHA : 1;
    } else {
      this.nightPanelActive = false;
      this.saabHoldTimer = 0;
      this.saabTachAlpha = 1;
    }

    if (options.triggerIgnition) {
      this.triggerIgnition();
    } else {
      this.curSpeed = clamp(this.curSpeed, 0, this.profile.maxSpeedKmh);
      this.simSpeed = this.curSpeed;
      this.targetSpeed = this.curSpeed;
      this.curRpm = clamp(this.curRpm, this.profile.idleRpm, this.profile.maxRpm);
      this.targetRpm = this.curRpm;
    }
  }

  /**
   * Triggers the classic 0.85s ignition self-check needle sweep:
   * backlight fades in 0 -> 1 while needles sweep 0 -> Full Scale -> Warm Idle.
   */
  public triggerIgnition(): void {
    this.sweepActive = true;
    this.sweepElapsed = 0;
    this.ignition = 0;
    this.manualOverride = false;
    this.manualRpmSet = false;
    this.throttleHeld = false;
    this.throttle = 0;
    this.simSpeed = 0;
    this.targetSpeed = 0;
    this.curSpeed = 0;
    this.speedVel = 0;
    this.targetRpm = 0;
    this.curRpm = 0;
    this.rpmVel = 0;
    this.gearIndex = 0;
    this.gear = 'P';
    this.shiftPauseTimer = 0;
    this.blipTimer = 0;
  }

  public setThrottleHeld(held: boolean): void {
    this.throttleHeld = held;
    if (held) {
      this.manualOverride = false;
      this.manualRpmSet = false;
      if (this.sweepActive) {
        this.sweepActive = false;
        this.ignition = 1;
      }
      if (this.gear === 'P' || this.gear === 'N') {
        this.gearIndex = 0;
        this.gear = '1';
      }
    }
  }

  public isThrottleHeld(): boolean {
    return this.throttleHeld;
  }

  public isManualOverride(): boolean {
    return this.manualOverride;
  }

  public releaseManualOverride(): void {
    this.manualOverride = false;
    this.manualRpmSet = false;
  }

  public setManualSpeed(speedKmh: number): void {
    this.manualOverride = true;
    this.throttleHeld = false;
    if (this.sweepActive) {
      this.sweepActive = false;
      this.ignition = 1;
    }
    const clamped = clamp(speedKmh, 0, this.profile.maxSpeedKmh);
    this.simSpeed = clamped;
    this.targetSpeed = clamped;
    this.gear = this.deriveGearFromSpeed(clamped);

    if (!this.manualRpmSet) {
      if (clamped < 0.8) {
        this.targetRpm = this.profile.idleRpm;
        this.throttle = 0;
      } else {
        const ceiling = this.gearCeilings[this.gearIndex] || this.profile.maxSpeedKmh;
        const loadRatio = clamp(clamped / ceiling, 0, 1);
        this.targetRpm = clamp(
          this.profile.idleRpm + loadRatio * (this.profile.redlineRpm - this.profile.idleRpm),
          this.profile.idleRpm,
          this.profile.maxRpm
        );
        this.throttle = clamp(loadRatio * 0.82, 0.08, 0.92);
      }
    }
  }

  public setManualRpm(rpm: number): void {
    this.manualOverride = true;
    this.manualRpmSet = true;
    this.throttleHeld = false;
    if (this.sweepActive) {
      this.sweepActive = false;
      this.ignition = 1;
    }
    const clamped = clamp(rpm, 0, this.profile.maxRpm);
    this.targetRpm = clamped;
    const denom = Math.max(1, this.profile.redlineRpm - this.profile.idleRpm);
    this.throttle = clamp((clamped - this.profile.idleRpm) / denom, 0, 1);
  }

  public setNightMode(night: boolean): void {
    this.nightMode = night;
  }

  public setCenterMode(mode: CenterMode): void {
    this.centerMode = mode;
  }

  public setAspectMode(mode: AspectMode): void {
    this.aspectMode = mode;
  }

  public setSpecialActive(active: boolean): void {
    this.specialActive = active;
  }

  public isSpecialActive(): boolean {
    return this.specialActive;
  }

  public toggleSpecial(): boolean {
    this.specialActive = !this.specialActive;
    return this.specialActive;
  }

  public setNightPanelActive(active: boolean): void {
    this.nightPanelActive = active;
    if (!active) {
      this.saabHoldTimer = 0;
    }
  }

  public toggleNightPanel(): boolean {
    this.setNightPanelActive(!this.nightPanelActive);
    return this.nightPanelActive;
  }

  public step(rawDtSec: number): TelemetryState {
    const dt = clamp(rawDtSec, 0, 0.05);
    this.elapsedSec += dt;

    // 1. Update special feature interpolation (LFA sliding ring / Audi RS zoom)
    const specialTarget = this.specialActive ? 1 : 0;
    const specialDelta = specialTarget - this.specialProgress;
    if (Math.abs(specialDelta) < 0.001) {
      this.specialProgress = specialTarget;
    } else {
      this.specialProgress += specialDelta * (1 - Math.exp(-6.5 * dt));
    }

    // 2. Drive targets depending on active simulation mode
    if (this.sweepActive) {
      this.stepIgnitionSweep(dt);
    } else if (!this.manualOverride) {
      this.stepDrivetrain(dt);
    }

    // 3. Integrate second-order spring-damper needle physics (sub-stepped for stability)
    const subSteps = dt > 0.012 ? 2 : 1;
    const subDt = dt / subSteps;
    const stiffness = this.sweepActive
      ? Math.max(this.profile.needleStiffness, 195)
      : this.profile.needleStiffness;
    const damping = this.sweepActive
      ? Math.max(this.profile.needleDamping, 22)
      : this.profile.needleDamping;

    const speedScale = Math.max(1, this.profile.maxSpeedKmh);
    const rpmScale = Math.max(1000, this.profile.maxRpm);

    for (let s = 0; s < subSteps; s++) {
      // Speed needle spring-damper
      const spdErr = (this.targetSpeed - this.curSpeed) / speedScale;
      const spdVelNorm = this.speedVel / speedScale;
      const spdAcc = stiffness * spdErr - damping * spdVelNorm;
      this.speedVel += spdAcc * speedScale * subDt;
      this.curSpeed += this.speedVel * subDt;
      if (this.curSpeed < 0) {
        this.curSpeed = 0;
        if (this.speedVel < 0) this.speedVel = 0;
      } else if (this.curSpeed > this.profile.maxSpeedKmh * 1.015) {
        this.curSpeed = this.profile.maxSpeedKmh * 1.015;
        if (this.speedVel > 0) this.speedVel *= 0.25;
      }

      // RPM needle spring-damper (slightly crisper response than speedo)
      const rpmStiff = stiffness * 1.18;
      const rpmDamp = damping * 1.02;
      const rpmErr = (this.targetRpm - this.curRpm) / rpmScale;
      const rpmVelNorm = this.rpmVel / rpmScale;
      const rpmAcc = rpmStiff * rpmErr - rpmDamp * rpmVelNorm;
      this.rpmVel += rpmAcc * rpmScale * subDt;
      this.curRpm += this.rpmVel * subDt;
      if (this.curRpm < 0) {
        this.curRpm = 0;
        if (this.rpmVel < 0) this.rpmVel = 0;
      } else if (this.curRpm > this.profile.maxRpm * 1.02) {
        this.curRpm = this.profile.maxRpm * 1.02;
        if (this.rpmVel > 0) this.rpmVel *= 0.2;
      }
    }

    // 4. Saab Night Panel automatic wake above 4500 RPM + 2s hold + fade back to 0.06
    this.stepSaabNightPanel(dt);

    // 5. Subtle auxiliary gauges (coolant temperature & fuel)
    const targetTemp = 87 + this.throttle * 7 + (this.curRpm / rpmScale) * 4;
    this.coolantTempC += (targetTemp - this.coolantTempC) * (1 - Math.exp(-0.4 * dt));
    if (this.throttleHeld) {
      this.fuelPct = Math.max(0.18, this.fuelPct - 0.00025 * dt);
    }

    return this.getState();
  }

  private stepIgnitionSweep(dt: number): void {
    this.sweepElapsed += dt;
    this.ignition = easeOutCubic(this.sweepElapsed / 0.3);

    if (this.sweepElapsed < SWEEP_PEAK_SEC) {
      this.targetSpeed = this.profile.maxSpeedKmh;
      this.targetRpm = this.profile.maxRpm;
    } else if (this.sweepElapsed < SWEEP_DURATION_SEC) {
      this.targetSpeed = 0;
      this.targetRpm = this.profile.idleRpm;
    } else {
      this.sweepActive = false;
      this.ignition = 1;
      this.targetSpeed = 0;
      this.targetRpm = this.profile.idleRpm;
    }
  }

  private stepDrivetrain(dt: number): void {
    const maxSpd = this.profile.maxSpeedKmh;
    const redline = this.profile.redlineRpm;
    const maxRpm = this.profile.maxRpm;
    const idle = this.profile.idleRpm;
    const topGearIdx = this.gearCeilings.length - 1;

    if (this.shiftPauseTimer > 0) {
      this.shiftPauseTimer = Math.max(0, this.shiftPauseTimer - dt);
    }
    if (this.blipTimer > 0) {
      this.blipTimer = Math.max(0, this.blipTimer - dt);
    }

    if (this.throttleHeld) {
      this.throttle += (1 - this.throttle) * (1 - Math.exp(-10 * dt));

      if (this.shiftPauseTimer <= 0) {
        const gearPower = 62 / Math.pow(this.gearIndex + 1, 0.56);
        const speedScaleFactor = maxSpd / 280;
        const aeroDrag = 0.00038 * this.simSpeed * this.simSpeed;
        const netAccel = Math.max(4, gearPower * speedScaleFactor - aeroDrag);
        this.simSpeed = clamp(this.simSpeed + netAccel * dt, 0, maxSpd);
      }

      const gearMaxSpd = this.gearCeilings[this.gearIndex] ?? maxSpd;
      const ratioProgress = this.simSpeed / Math.max(1, gearMaxSpd);
      const coupledRpm = idle + ratioProgress * (redline - idle * 0.55);

      // Upshift when hitting redline in gears 1..6
      if (this.gearIndex < topGearIdx && coupledRpm >= redline * 0.99) {
        this.gearIndex += 1;
        this.shiftPauseTimer = 0.095;
      }

      this.gear = String(Math.min(7, this.gearIndex + 1)) as GearValue;
      this.targetSpeed = this.simSpeed;

      if (this.shiftPauseTimer > 0) {
        // Momentary upshift RPM drop
        const nextGearMax = this.gearCeilings[this.gearIndex] ?? maxSpd;
        const nextCoupled =
          idle + (this.simSpeed / Math.max(1, nextGearMax)) * (redline - idle * 0.55);
        this.targetRpm = clamp(nextCoupled * 0.94, idle, maxRpm);
      } else if (this.gearIndex >= topGearIdx && coupledRpm >= redline * 0.97) {
        // High-frequency rev limiter fuel-cut bounce
        const headroom = Math.max(250, maxRpm - redline);
        const limiterOsc =
          Math.sin(this.elapsedSec * 96) * headroom * 0.42 +
          Math.sin(this.elapsedSec * 151) * headroom * 0.16;
        this.targetRpm = clamp(redline + headroom * 0.48 + limiterOsc, redline * 0.94, maxRpm);
      } else {
        this.targetRpm = clamp(coupledRpm, idle, maxRpm);
      }
    } else {
      // Coasting & engine braking
      this.throttle += (0 - this.throttle) * (1 - Math.exp(-8 * dt));

      if (this.simSpeed > 0.35) {
        const decel = 19 + this.simSpeed * 0.21;
        this.simSpeed = Math.max(0, this.simSpeed - decel * dt);
        this.targetSpeed = this.simSpeed;

        const gearMaxSpd = this.gearCeilings[this.gearIndex] ?? maxSpd;
        let coupledRpm = idle + (this.simSpeed / Math.max(1, gearMaxSpd)) * (redline - idle * 0.55);

        // Realistic downshift with throttle blip
        const downshiftThreshold = Math.max(idle * 1.85, redline * 0.34);
        if (this.gearIndex > 0 && coupledRpm < downshiftThreshold) {
          this.gearIndex -= 1;
          this.blipTimer = 0.085;
          const lowerMaxSpd = this.gearCeilings[this.gearIndex] ?? maxSpd;
          coupledRpm =
            idle + (this.simSpeed / Math.max(1, lowerMaxSpd)) * (redline - idle * 0.55);
        }

        this.gear = String(Math.min(7, this.gearIndex + 1)) as GearValue;
        const blipBonus = this.blipTimer > 0 ? 480 : 0;
        this.targetRpm = clamp(coupledRpm + blipBonus, idle, maxRpm);
      } else {
        this.simSpeed = 0;
        this.targetSpeed = 0;
        this.gearIndex = 0;
        this.gear = 'P';
        // Subtle organic idle micro-breathing
        const idleBreath = idle > 0 ? Math.sin(this.elapsedSec * 3.1) * 14 : 0;
        this.targetRpm = Math.max(0, idle + idleBreath);
      }
    }
  }

  private stepSaabNightPanel(dt: number): void {
    if (!this.nightPanelActive) {
      this.saabTachAlpha += (1 - this.saabTachAlpha) * (1 - Math.exp(-7 * dt));
      if (this.saabTachAlpha > 0.998) this.saabTachAlpha = 1;
      return;
    }

    if (this.curRpm > SAAB_WAKE_RPM) {
      this.saabHoldTimer = SAAB_HOLD_SEC;
      this.saabTachAlpha += (1 - this.saabTachAlpha) * (1 - Math.exp(-11 * dt));
    } else if (this.saabHoldTimer > 0) {
      this.saabHoldTimer = Math.max(0, this.saabHoldTimer - dt);
      this.saabTachAlpha += (1 - this.saabTachAlpha) * (1 - Math.exp(-6 * dt));
    } else {
      this.saabTachAlpha += (SAAB_DORMANT_ALPHA - this.saabTachAlpha) * (1 - Math.exp(-2.4 * dt));
    }
  }

  public getState(): TelemetryState {
    return {
      speedKmh: clamp(this.curSpeed, 0, this.profile.maxSpeedKmh * 1.015),
      rpm: clamp(this.curRpm, 0, this.profile.maxRpm * 1.02),
      maxRpm: this.profile.maxRpm,
      gear: this.gear,
      throttle: clamp(this.throttle, 0, 1),
      ignition: clamp(this.ignition, 0, 1),
      nightMode: this.nightMode,
      specialProgress: clamp(this.specialProgress, 0, 1),
      nightPanelActive: this.nightPanelActive,
      saabTachAlpha: clamp(this.saabTachAlpha, 0, 1),
      centerMode: this.centerMode,
      aspectMode: this.aspectMode,
      fuelPct: this.fuelPct,
      coolantTempC: this.coolantTempC,
      elapsedSec: this.elapsedSec,
    };
  }
}
