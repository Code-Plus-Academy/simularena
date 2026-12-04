/**
 * UNIFIED BIOLOGICAL STATE CONTROLLER (MITOSIS & MEIOSIS FSM)
 * 
 * Orchestrates biological state transitions for both Mitosis and Meiosis.
 * Binds TimeManager and BiologicalStateEngine together into an executable simulation loop.
 *
 * Playback clock (Issue #1): start()/pause() own the single authoritative
 * automatic playback loop inside TimeManager. No component-level timers or
 * animation loops drive simulation time.
 */

import { BiologicalStateEngine } from './BiologicalStateEngine.ts';
import { TimeManager } from './TimeManager.ts';
import type { CellStateSnapshot, SimulationPhase, BiologicalProcess, FailureScenario, ZoomLevelSemantic, AnatomicalScaleContext } from './types.ts';

export class MitosisFSM {
  private engine: BiologicalStateEngine;
  private timeManager: TimeManager;
  private unsubscribeTimeTick: (() => void) | null = null;

  constructor(
    processOrEngine?: BiologicalProcess | SimulationPhase | BiologicalStateEngine,
    initialPhaseOrTimeManager?: SimulationPhase | TimeManager,
    timeManager?: TimeManager
  ) {
    if (processOrEngine instanceof BiologicalStateEngine) {
      this.engine = processOrEngine;
      this.timeManager = (initialPhaseOrTimeManager instanceof TimeManager)
        ? initialPhaseOrTimeManager
        : (timeManager || new TimeManager(1 / 60, 60.0));
    } else if (typeof processOrEngine === 'string') {
      const initialPhase = typeof initialPhaseOrTimeManager === 'string' ? initialPhaseOrTimeManager : undefined;
      this.engine = new BiologicalStateEngine(processOrEngine, initialPhase);
      this.timeManager = (initialPhaseOrTimeManager instanceof TimeManager)
        ? initialPhaseOrTimeManager
        : (timeManager || new TimeManager(1 / 60, 60.0));
    } else {
      this.engine = new BiologicalStateEngine('MITOSIS', 'INTERPHASE_G2');
      this.timeManager = timeManager || new TimeManager(1 / 60, 60.0);
    }

    // Bind time tick to engine update
    this.unsubscribeTimeTick = this.timeManager.subscribeTick((dtSim, dtBio, tick) => {
      this.engine.update(dtSim, dtBio, tick);
    });
  }

  public getEngine(): BiologicalStateEngine {
    return this.engine;
  }

  public getCurrentSnapshot(): CellStateSnapshot {
    return this.engine.getSnapshot();
  }

  public getTimeManager(): TimeManager {
    return this.timeManager;
  }

  public start(): void {
    this.timeManager.resume();
    this.timeManager.startAutoAdvance();
  }

  public pause(): void {
    this.timeManager.pause();
    this.timeManager.stopAutoAdvance();
  }

  public step(): void {
    this.timeManager.stepForward();
  }

  public seekTick(tick: number): boolean {
    const success = this.engine.seekTick(tick);
    if (success) {
      this.timeManager.restoreTimeState({ tickCount: tick });
    }
    return success;
  }

  public stepBackward(ticks: number = 10): void {
    const currentTick = this.getCurrentSnapshot().tick;
    if (currentTick > 0) {
      const targetTick = Math.max(0, currentTick - ticks);
      this.seekTick(targetTick);
    } else {
      this.jumpToPreviousPhase();
    }
  }

  public jumpToPreviousPhase(): void {
    const snap = this.getCurrentSnapshot();
    const phases = this.getProcessPhases(snap.process);
    const currIdx = phases.indexOf(snap.phase);
    if (currIdx > 0) {
      this.jumpToPhase(phases[currIdx - 1]);
    }
  }

  public jumpToNextPhase(): void {
    const snap = this.getCurrentSnapshot();
    const phases = this.getProcessPhases(snap.process);
    const currIdx = phases.indexOf(snap.phase);
    if (currIdx >= 0 && currIdx < phases.length - 1) {
      this.jumpToPhase(phases[currIdx + 1]);
    }
  }

  public getProcessPhases(process: BiologicalProcess): SimulationPhase[] {
    switch (process) {
      case 'OOGENESIS':
        return [
          'OOGONIA_EXPANSION', 'DICTYATE_ARREST', 'FOLLICULAR_RECRUITMENT',
          'LH_SURGE_RESUMPTION', 'GERMINAL_VESICLE_BREAKDOWN',
          'METAPHASE_I_ACENTROSOMAL', 'FIRST_POLAR_BODY_EXTRUSION',
          'METAPHASE_II_ARREST', 'FERTILIZATION_ACTIVATION',
          'SECOND_POLAR_BODY_EXTRUSION', 'PRONUCLEAR_STAGE_2PN'
        ];
      case 'SPERMATOGENESIS':
        return [
          'SPERMATOGONIA_STEM_A', 'SPERMATOGONIA_COMMITTED_B',
          'PRIMARY_SPERMATOCYTE_PRELEPTOTENE', 'PRIMARY_SPERMATOCYTE_PROPHASE_I',
          'MEIOSIS_I_SPERMATOCYTE', 'SECONDARY_SPERMATOCYTE',
          'MEIOSIS_II_SPERMATOCYTE', 'ROUND_SPERMATID',
          'SPERMIOGENESIS_ELONGATION', 'PROTAMINATION_TRANSITION',
          'SPERMATOZOON_RELEASE'
        ];
      case 'MEIOSIS':
        return [
          'PREMEIOTIC_G1', 'PREMEIOTIC_S', 'LEPTOTENE', 'ZYGOTENE', 'PACHYTENE',
          'DIPLOTENE', 'DIAKINESIS', 'METAPHASE_I', 'ANAPHASE_I',
          'TELOPHASE_I_CYTOKINESIS_I', 'INTERKINESIS', 'PROPHASE_II',
          'METAPHASE_II', 'ANAPHASE_II', 'TELOPHASE_II_CYTOKINESIS_II',
          'FOUR_HAPLOID_PRODUCTS'
        ];
      default:
        return [
          'INTERPHASE_G2', 'PROPHASE', 'PROMETAPHASE', 'METAPHASE',
          'ANAPHASE_A', 'ANAPHASE_B', 'TELOPHASE', 'CYTOKINESIS', 'DAUGHTER_G1'
        ];
    }
  }

  public setSpeed(scale: number): void {
    this.timeManager.setTimeScale(scale);
  }

  public switchProcess(process: BiologicalProcess, phase?: SimulationPhase): void {
    this.engine.setProcess(process, phase);
    this.timeManager.reset();
  }

  public jumpToPhase(phase: SimulationPhase): void {
    this.engine.transitionToPhase(phase);
  }

  public seekPhaseProgress(phase: SimulationPhase, progress: number): void {
    this.engine.seekPhaseProgress(phase, progress);
  }

  public reset(initialPhase?: SimulationPhase): void {
    this.timeManager.reset();
    this.engine.resetTimeline();
    const proc = this.engine.getProcess();
    const defaultPhase = 
      proc === 'MITOSIS' ? 'INTERPHASE_G2' :
      proc === 'MEIOSIS' ? 'PREMEIOTIC_G1' :
      proc === 'OOGENESIS' ? 'DICTYATE_ARREST' :
      'SPERMATOGONIA_STEM_A';
    this.engine.initializeGenomeForPhase(initialPhase || defaultPhase);
  }

  public setFailureScenario(scenario: FailureScenario): void {
    this.engine.setFailureScenario(scenario);
  }

  public forceCohesinCleavage(): void {
    this.engine.triggerCohesinCleavage();
  }

  public induceSpindlePerturbation(chromatidId: string): void {
    this.engine.perturbKinetochore(chromatidId, 'UNATTACHED', 0.0);
  }

  public repairSpindlePerturbation(chromatidId: string): void {
    this.engine.perturbKinetochore(chromatidId, 'AMPHOTELIC', 0.95);
  }

  // --- Phase 4 Gametogenesis & Reproductive Anatomy Forwarders ---

  public triggerLhSurge(mode: 'NATURAL' | 'EXOGENOUS_HCG' = 'NATURAL'): void {
    this.engine.triggerLhSurge(mode);
  }

  public triggerFertilization(): void {
    this.engine.triggerFertilization();
  }

  public setDevelopmentalAge(years: number): void {
    this.engine.setDevelopmentalAge(years);
  }

  public setAnatomicalZoomLevel(level: ZoomLevelSemantic): void {
    this.engine.setAnatomicalZoomLevel(level);
  }

  public getAnatomicalContext(): AnatomicalScaleContext {
    return this.engine.getAnatomicalContext();
  }

  public destroy(): void {
    this.timeManager.stopAutoAdvance();
    if (this.unsubscribeTimeTick) {
      this.unsubscribeTimeTick();
      this.unsubscribeTimeTick = null;
    }
  }
}

// Backward-compatible alias
export const BiologicalSimulationFSM = MitosisFSM;
