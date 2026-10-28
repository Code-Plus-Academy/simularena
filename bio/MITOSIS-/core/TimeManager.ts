/**
 * MULTI-DOMAIN TIME & PLAYBACK MANAGER
 * 
 * Manages 3 independent time dimensions:
 * 1. Biological Time: Process progression in minutes/hours
 * 2. Simulation Clock: Deterministic fixed-step delta (dt) scaled by timeScale
 * 3. Wall Clock: Real-world rendering frames
 * 
 * Supports: pause, resume, time-dilation (0.1x to 100x), forward/reverse step,
 * and deterministic time scrubbing.
 */

export interface TimeState {
  wallTimeSeconds: number;
  simulationTimeSeconds: number;
  biologicalTimeSeconds: number;
  timeScale: number;
  isPaused: boolean;
  tickCount: number;
  fixedDeltaSeconds: number;
}

export type TimeTickCallback = (dtSimSeconds: number, dtBioSeconds: number, tick: number) => void;

export class TimeManager {
  private wallTimeSeconds: number = 0;
  private simulationTimeSeconds: number = 0;
  private biologicalTimeSeconds: number = 0;
  private timeScale: number = 1.0;
  private isPaused: boolean = false;
  private tickCount: number = 0;
  private readonly fixedDeltaSeconds: number; // e.g. 1/60th of a second (0.016667s)
  
  // Biological rate multiplier: e.g. 1 second of simulation time = 60 seconds of biological time
  private biologicalRateMultiplier: number = 60.0;

  private tickListeners: Set<TimeTickCallback> = new Set();

  constructor(fixedDeltaSeconds: number = 1 / 60, biologicalRateMultiplier: number = 60.0) {
    this.fixedDeltaSeconds = fixedDeltaSeconds;
    this.biologicalRateMultiplier = biologicalRateMultiplier;
  }

  public subscribeTick(listener: TimeTickCallback): () => void {
    this.tickListeners.add(listener);
    return () => this.tickListeners.delete(listener);
  }

  public setTimeScale(scale: number): void {
    if (scale < 0) {
      throw new Error(`Time scale cannot be negative: ${scale}`);
    }
    this.timeScale = scale;
  }

  public getTimeScale(): number {
    return this.timeScale;
  }

  public pause(): void {
    this.isPaused = true;
  }

  public resume(): void {
    this.isPaused = false;
  }

  public togglePause(): boolean {
    this.isPaused = !this.isPaused;
    return this.isPaused;
  }

  public getIsPaused(): boolean {
    return this.isPaused;
  }

  /**
   * Advance simulation by exactly one fixed delta tick.
   * Can be invoked manually during frame updates or during step-by-step debugging.
   */
  public stepForward(): void {
    const dtSim = this.fixedDeltaSeconds * this.timeScale;
    const dtBio = dtSim * this.biologicalRateMultiplier;

    this.simulationTimeSeconds += dtSim;
    this.biologicalTimeSeconds += dtBio;
    this.tickCount += 1;

    for (const listener of this.tickListeners) {
      listener(dtSim, dtBio, this.tickCount);
    }
  }

  /**
   * Update called from animation loop with real wall clock delta.
   * Uses an accumulator to ensure fixed, deterministic simulation updates.
   */
  private accumulator: number = 0;
  public updateWallClock(wallDeltaSeconds: number): void {
    this.wallTimeSeconds += wallDeltaSeconds;

    if (this.isPaused) return;

    this.accumulator += wallDeltaSeconds;
    const maxSubSteps = 10; // Prevent spiral of death
    let subSteps = 0;

    while (this.accumulator >= this.fixedDeltaSeconds && subSteps < maxSubSteps) {
      this.stepForward();
      this.accumulator -= this.fixedDeltaSeconds;
      subSteps++;
    }

    if (subSteps >= maxSubSteps) {
      this.accumulator = 0; // Drop excess time to maintain stability
    }
  }

  public getState(): TimeState {
    return {
      wallTimeSeconds: this.wallTimeSeconds,
      simulationTimeSeconds: this.simulationTimeSeconds,
      biologicalTimeSeconds: this.biologicalTimeSeconds,
      timeScale: this.timeScale,
      isPaused: this.isPaused,
      tickCount: this.tickCount,
      fixedDeltaSeconds: this.fixedDeltaSeconds
    };
  }

  public restoreTimeState(state: Partial<TimeState>): void {
    if (state.simulationTimeSeconds !== undefined) this.simulationTimeSeconds = state.simulationTimeSeconds;
    if (state.biologicalTimeSeconds !== undefined) this.biologicalTimeSeconds = state.biologicalTimeSeconds;
    if (state.tickCount !== undefined) this.tickCount = state.tickCount;
    if (state.timeScale !== undefined) this.timeScale = state.timeScale;
    if (state.isPaused !== undefined) this.isPaused = state.isPaused;
  }

  public reset(): void {
    this.wallTimeSeconds = 0;
    this.simulationTimeSeconds = 0;
    this.biologicalTimeSeconds = 0;
    this.tickCount = 0;
    this.accumulator = 0;
  }
}
