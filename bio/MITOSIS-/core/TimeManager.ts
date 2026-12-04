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
 *
 * Automatic playback (Issue #1): startAutoAdvance() drives updateWallClock()
 * from exactly one frame loop. Repeated starts never create a second loop,
 * long frame gaps are clamped, and stopAutoAdvance() tears the loop down so
 * pause and component unmount leave no leaked timers behind.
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

/**
 * Abstraction over the browser frame loop so the automatic playback clock can
 * be driven by requestAnimationFrame in production and by a deterministic,
 * injected scheduler in tests. Timestamps are wall-clock milliseconds.
 */
export interface FrameScheduler {
  requestFrame(callback: (timestampMs: number) => void): number;
  cancelFrame(handle: number): void;
}

/**
 * Default browser scheduler. Returns null outside a DOM environment (SSR, Node)
 * so callers can detect that automatic playback is unavailable instead of
 * silently scheduling timers.
 */
export const createBrowserFrameScheduler = (): FrameScheduler | null => {
  if (typeof window === 'undefined' || typeof window.requestAnimationFrame !== 'function') {
    return null;
  }
  return {
    requestFrame: (callback) => window.requestAnimationFrame(callback),
    cancelFrame: (handle) => window.cancelAnimationFrame(handle),
  };
};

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

  // --- Automatic playback loop state (Issue #1) ---
  private frameScheduler: FrameScheduler | null;
  private autoAdvanceHandle: number | null = null;
  private lastFrameTimestampMs: number | null = null;
  /** Frame gaps longer than this (tab suspension, GC stalls) are clamped to avoid catch-up tick bursts. */
  private static readonly MAX_FRAME_DELTA_SECONDS: number = 0.25;

  constructor(
    fixedDeltaSeconds: number = 1 / 60,
    biologicalRateMultiplier: number = 60.0,
    frameScheduler?: FrameScheduler
  ) {
    this.fixedDeltaSeconds = fixedDeltaSeconds;
    this.biologicalRateMultiplier = biologicalRateMultiplier;
    this.frameScheduler = frameScheduler !== undefined ? frameScheduler : createBrowserFrameScheduler();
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
   * Start the single authoritative automatic playback loop.
   * - Idempotent: repeated calls never create a second loop.
   * - Resumes playback (clears isPaused) and anchors the frame timestamp.
   * - Returns false when no frame scheduler is available (SSR / Node without an
   *   injected scheduler); in that case the manager is still resumed but ticks
   *   must be driven manually (stepForward / updateWallClock).
   */
  public startAutoAdvance(): boolean {
    if (this.autoAdvanceHandle !== null) {
      return true; // Already running — never spawn a duplicate loop.
    }
    if (!this.frameScheduler) {
      return false;
    }
    // Capture the narrowed reference: TypeScript narrowing does not carry
    // property types into closure bodies, so tickLoop must use a local const.
    const scheduler: FrameScheduler = this.frameScheduler;
    this.isPaused = false;
    this.lastFrameTimestampMs = null;
    const tickLoop = (timestampMs: number): void => {
      if (this.lastFrameTimestampMs === null) {
        // First frame only anchors the clock; no time has elapsed yet.
        this.lastFrameTimestampMs = timestampMs;
      } else {
        const frameDeltaSeconds = (timestampMs - this.lastFrameTimestampMs) / 1000;
        this.lastFrameTimestampMs = timestampMs;
        this.updateWallClock(Math.min(frameDeltaSeconds, TimeManager.MAX_FRAME_DELTA_SECONDS));
      }
      this.autoAdvanceHandle = scheduler.requestFrame(tickLoop);
    };
    this.autoAdvanceHandle = scheduler.requestFrame(tickLoop);
    return true;
  }

  /**
   * Cancel the automatic playback loop. Safe to call when not running.
   * The pending frame request is cancelled so no callback fires after teardown.
   */
  public stopAutoAdvance(): void {
    if (this.frameScheduler !== null && this.autoAdvanceHandle !== null) {
      this.frameScheduler.cancelFrame(this.autoAdvanceHandle);
    }
    this.autoAdvanceHandle = null;
    this.lastFrameTimestampMs = null;
  }

  public isAutoAdvanceActive(): boolean {
    return this.autoAdvanceHandle !== null;
  }

  /**
   * Advance simulation by exactly one fixed delta tick.
   * Can be invoked manually during frame updates or during step-by-step debugging.
   * Works while paused: stepping is an explicit user action, not wall-clock progression.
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
    // The auto-advance loop is intentionally NOT stopped here: reset() restores
    // the documented initial state while playback intent (running vs paused)
    // is preserved. start()/pause() own loop lifetime.
  }
}
