'use client';

/**
 * PRODUCTION CELLULAR & REPRODUCTIVE DIVISION EXPERIENCE (PHASE 5)
 * 
 * Master Experience Container unifying:
 * - 4 Experience Modes: HOME, EXPLORE, GUIDED_LEARN, COMPARE, WHAT_IF
 * - 4 Biological Processes: MITOSIS, MEIOSIS, OOGENESIS, SPERMATOGENESIS
 * - Pure TypeScript Biological State Engine & MitosisFSM
 * - Multi-scale 3D Scene Graph across 12 Semantic Zoom Levels
 * - Dark & Light Themes with real-time 3D lighting adaptation (ambient, directional, fog)
 * - Guided Lesson Curriculum with step-by-step checkpoints and camera orientation
 * - Synchronized Comparison Laboratory & What-If Experimental Perturbation Lab
 * - Keyboard Shortcuts & Focus Mode (Minimalist Fullscreen)
 * - Developer Diagnostics / Debug Mode
 * - URL Deep-Linking & Hash State Restoration
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import * as THREE from 'three';
import { Canvas } from '@react-three/fiber';
import { MitosisFSM } from '../core/MitosisFSM.ts';
import { useAppTheme } from '../core/themeContext.tsx';
import { ALL_GUIDED_LESSONS, MITOSIS_LESSON, MEIOSIS_LESSON, type GuidedLesson } from '../core/lessonData.ts';

// 3D Scene Components
import { MitosisCameraController } from './MitosisCameraController.tsx';
import { CellMembraneAndNucleusMesh } from './CellMembraneAndNucleusMesh.tsx';
import { SpindleApparatusMesh } from './SpindleApparatusMesh.tsx';
import { ChromosomeGenomeMesh } from './ChromosomeGenomeMesh.tsx';
import { ContractileRingMesh } from './ContractileRingMesh.tsx';
import { ReproductiveAnatomyMesh } from './ReproductiveAnatomyMesh.tsx';
import { OocyteSpecializationMesh } from './OocyteSpecializationMesh.tsx';
import { SpermatozoonMesh } from './SpermatozoonMesh.tsx';

// Educational & Navigation UI Components
import { BiologyExplorerHome, type AppExperienceMode } from './BiologyExplorerHome.tsx';
import { GlobalNavigationBar } from './GlobalNavigationBar.tsx';
import { GuidedLessonOverlay } from './GuidedLessonOverlay.tsx';
import { SemanticZoomBreadcrumb } from './SemanticZoomBreadcrumb.tsx';
import { ComparisonLabView } from './ComparisonLabView.tsx';
import { WhatIfLabView } from './WhatIfLabView.tsx';
import { OnboardingModal } from './OnboardingModal.tsx';
import { ContextAwareInspector } from './ContextAwareInspector.tsx';
import { MitosisHUD } from './MitosisHUD.tsx';
import { TimelineScrubber } from './TimelineScrubber.tsx';
import { AnatomicalTimeSkipController } from './AnatomicalTimeSkipController.tsx';
import { SimulationCustomizationDrawer } from './SimulationCustomizationDrawer.tsx';

import type { 
  CellStateSnapshot, 
  VisualizationLayerConfig, 
  FailureScenario, 
  SimulationPhase,
  BiologicalProcess,
  ZoomLevelSemantic
} from '../core/types.ts';

const SEMANTIC_ZOOM_LEVELS: ZoomLevelSemantic[] = [
  'L0_HUMAN_BODY', 'L1_REPRODUCTIVE_SYSTEM', 'L2_ORGAN_OVARY_TESTIS',
  'L3_TISSUE_CORTEX_TUBULE', 'L4_NICHE_FOLLICLE_SERTOLI', 'L5_CELL_GERM',
  'L6_NUCLEUS_SPINDLE', 'L7_CHROMOSOME_BIVALENT', 'L8_CHROMATID_CENTROMERE',
  'L9_KINETOCHORE_COHESIN', 'L10_MACROMOLECULAR_SC_ACROSOME', 'L11_MOLECULAR_MACHINERY'
];

const getZoomLevelNumber = (level?: ZoomLevelSemantic): number => {
  if (!level) return 5;
  const idx = SEMANTIC_ZOOM_LEVELS.indexOf(level);
  return idx >= 0 ? idx : 5;
};

export const MitosisVerticalSliceView: React.FC = () => {
  const { theme, lighting, toggleTheme } = useAppTheme();
  const fsmRef = useRef<MitosisFSM | null>(null);
  const [snapshot, setSnapshot] = useState<CellStateSnapshot | null>(null);

  // Experience Mode states
  const [currentMode, setCurrentMode] = useState<AppExperienceMode>('EXPLORE');
  const [activeLesson, setActiveLesson] = useState<GuidedLesson | null>(null);
  const [activeLessonStepIndex, setActiveLessonStepIndex] = useState<number>(0);
  const [isFocusMode, setIsFocusMode] = useState<boolean>(false);
  const [isOnboardingOpen, setIsOnboardingOpen] = useState<boolean>(false);
  const [isDebugMode, setIsDebugMode] = useState<boolean>(false);
  const [isEvidenceDrawerOpen, setIsEvidenceDrawerOpen] = useState<boolean>(false);
  const [isCustomizationDrawerOpen, setIsCustomizationDrawerOpen] = useState<boolean>(false);

  // Selection states
  const [selectedEntityId, setSelectedEntityId] = useState<string | null>(null);
  const [selectedChrId, setSelectedChrId] = useState<string | null>(null);
  const [selectedChromatidId, setSelectedChromatidId] = useState<string | null>(null);
  const [isIsolated, setIsIsolated] = useState<boolean>(false);

  // Camera states
  const [cameraFocusPos, setCameraFocusPos] = useState<[number, number, number] | null>(null);
  const [presetView, setPresetView] = useState<'FACE_ON' | 'EDGE_ON' | 'RESET' | null>(null);
  const [cameraDistance, setCameraDistance] = useState<number>(32);

  // Playback states
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(2.0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Visualization Layer Toggles
  const [layers, setLayers] = useState<VisualizationLayerConfig>({
    cellCortex: true,
    nuclearEnvelope: true,
    chromatin: true,
    chromosomes: true,
    bivalents: true,
    synaptonemalComplex: true,
    crossovers: true,
    spindleApparatus: true,
    astralMicrotubules: true,
    interpolarMicrotubules: true,
    kinetochoreMicrotubules: true,
    kinetochores: true,
    cohesinRings: true,
    checkpointSignals: true,
    contractileRing: true,
    follicleStructure: true,
    bloodTestisBarrier: true,
    polarBodies: true,
    calciumWaves: true,
    spermAxoneme: true
  });

  // Initialize engine and subscribe to state updates
  useEffect(() => {
    const fsm = new MitosisFSM('MITOSIS');
    fsmRef.current = fsm;
    fsm.setSpeed(2.0);

    const unsubscribe = fsm.getEngine().subscribeState((snap) => {
      setSnapshot(snap);
    });

    fsm.start();

    // Check onboarding
    if (typeof window !== 'undefined') {
      const onboarded = localStorage.getItem('bio_explorer_onboarded');
      if (!onboarded) {
        setIsOnboardingOpen(true);
      }
    }

    return () => {
      fsm.destroy();
      unsubscribe();
    };
  }, []);

  // Process switcher
  const handleSwitchProcess = useCallback((process: BiologicalProcess) => {
    if (!fsmRef.current) return;
    setErrorMessage(null);
    fsmRef.current.switchProcess(process);
    setSelectedEntityId(null);
    setSelectedChrId(null);
    setSelectedChromatidId(null);
    setIsIsolated(false);
  }, []);

  // Guided Lesson Launcher
  const handleStartGuidedLesson = useCallback((lessonId: string) => {
    const lesson = ALL_GUIDED_LESSONS[lessonId] || MITOSIS_LESSON;
    setActiveLesson(lesson);
    setActiveLessonStepIndex(0);
    setCurrentMode('GUIDED_LEARN');
    handleSwitchProcess(lesson.process);

    // Apply initial step phase
    if (fsmRef.current && lesson.steps[0]) {
      fsmRef.current.jumpToPhase(lesson.steps[0].phase);
      if (lesson.steps[0].targetEntityId) {
        setSelectedEntityId(lesson.steps[0].targetEntityId);
      }
    }
  }, [handleSwitchProcess]);

  const handleLessonGoToStep = (stepIndex: number) => {
    if (!activeLesson || !fsmRef.current) return;
    const step = activeLesson.steps[stepIndex];
    if (step) {
      setActiveLessonStepIndex(stepIndex);
      fsmRef.current.jumpToPhase(step.phase);
      if (step.targetEntityId) {
        setSelectedEntityId(step.targetEntityId);
        handleSelectEntity(step.targetEntityId);
      }
    }
  };

  const handleLessonFocusTarget = (targetEntityId?: string) => {
    if (targetEntityId) {
      handleSelectEntity(targetEntityId);
      handleFocusEntity();
    }
  };

  const handleToggleLayer = (key: keyof VisualizationLayerConfig) => {
    setLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSelectEntity = (entityId: string, chrId?: string, chromatidId?: string) => {
    setSelectedEntityId(entityId);
    setSelectedChrId(chrId || null);
    setSelectedChromatidId(chromatidId || null);
    // Camera is not abruptly zoomed on casual selection or orbit drag release.
    // Explicit zoom & centering is performed via handleFocusEntity() or double click.
  };

  const handleFocusEntity = () => {
    if (!snapshot) return;
    if (selectedChrId) {
      const chr = snapshot.chromosomes.find((c) => c.id === selectedChrId);
      if (chr) setCameraFocusPos([chr.position.x, chr.position.y, chr.position.z]);
    } else if (selectedEntityId === 'centrosome' && snapshot.centrosomes.length > 0) {
      setCameraFocusPos([snapshot.centrosomes[0].position.x, snapshot.centrosomes[0].position.y, snapshot.centrosomes[0].position.z]);
    } else if (selectedEntityId === 'polarBody1' && snapshot.polarBodies) {
      const pb1 = snapshot.polarBodies.find((p) => p.id === 'polar_body_1');
      if (pb1) setCameraFocusPos([pb1.position.x, pb1.position.y, pb1.position.z]);
    } else if (selectedEntityId === 'polarBody2' && snapshot.polarBodies) {
      const pb2 = snapshot.polarBodies.find((p) => p.id === 'polar_body_2');
      if (pb2) setCameraFocusPos([pb2.position.x, pb2.position.y, pb2.position.z]);
    } else if (selectedEntityId === 'femalePronucleus' && snapshot.pronuclei) {
      const fPos = snapshot.pronuclei.femalePronucleus.position;
      setCameraFocusPos([fPos.x, fPos.y, fPos.z]);
    } else if (selectedEntityId === 'malePronucleus' && snapshot.pronuclei) {
      const mPos = snapshot.pronuclei.malePronucleus.position;
      setCameraFocusPos([mPos.x, mPos.y, mPos.z]);
    } else {
      setCameraFocusPos([0, 0, 0]);
    }
  };

  // Playback handlers
  const handleTogglePlay = useCallback(() => {
    if (!fsmRef.current) return;
    const paused = fsmRef.current.getTimeManager().togglePause();
    setIsPaused(paused);
  }, []);

  const handleStepForward = useCallback(() => {
    if (!fsmRef.current) return;
    fsmRef.current.step();
  }, []);

  const handleStepBackward = useCallback(() => {
    if (!fsmRef.current) return;
    fsmRef.current.stepBackward();
  }, []);

  const handleSeekTick = (tick: number) => {
    if (!fsmRef.current) return;
    fsmRef.current.seekTick(tick);
  };

  const handleSpeedChange = (speed: number) => {
    if (!fsmRef.current) return;
    fsmRef.current.setSpeed(speed);
    setPlaybackSpeed(speed);
  };

  const handleJumpToPhase = (phase: SimulationPhase) => {
    if (!fsmRef.current) return;
    setErrorMessage(null);
    fsmRef.current.jumpToPhase(phase);
  };

  const handleSeekPhaseProgress = useCallback((phase: SimulationPhase, progress: number) => {
    if (!fsmRef.current) return;
    setErrorMessage(null);
    fsmRef.current.seekPhaseProgress(phase, progress);
  }, []);

  const handleReset = useCallback(() => {
    if (!fsmRef.current) return;
    setErrorMessage(null);
    fsmRef.current.reset();
    setSelectedEntityId(null);
    setSelectedChrId(null);
    setSelectedChromatidId(null);
    setIsIsolated(false);
    setPresetView('RESET');
  }, []);

  // Phase 4 Biological Triggers
  const handleSetDevelopmentalAge = (years: number) => {
    if (!fsmRef.current) return;
    fsmRef.current.setDevelopmentalAge(years);
  };

  const handleTriggerLhSurge = () => {
    if (!fsmRef.current) return;
    setErrorMessage(null);
    fsmRef.current.triggerLhSurge();
  };

  const handleTriggerFertilization = () => {
    if (!fsmRef.current) return;
    setErrorMessage(null);
    fsmRef.current.triggerFertilization();
  };

  const handleSelectZoomLevel = (level: number) => {
    if (!fsmRef.current) return;
    const semanticLevel = SEMANTIC_ZOOM_LEVELS[level] || 'L5_CELL_GERM';
    fsmRef.current.setAnatomicalZoomLevel(semanticLevel);
  };

  const handleSelectScenario = (scenario: FailureScenario, process?: BiologicalProcess) => {
    if (!fsmRef.current) return;
    setErrorMessage(null);
    if (process && process !== fsmRef.current.getEngine().getProcess()) {
      fsmRef.current.switchProcess(process);
    }
    fsmRef.current.setFailureScenario(scenario);
  };

  // Keyboard shortcut listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't intercept when user is typing in an input
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement).tagName)) return;

      if (e.code === 'Space') {
        e.preventDefault();
        handleTogglePlay();
      } else if (e.code === 'ArrowRight') {
        e.preventDefault();
        handleStepForward();
      } else if (e.code === 'ArrowLeft') {
        e.preventDefault();
        handleStepBackward();
      } else if (e.code === 'KeyR') {
        e.preventDefault();
        handleReset();
      } else if (e.code === 'KeyF') {
        e.preventDefault();
        setIsFocusMode((prev) => !prev);
      } else if (e.code === 'KeyT') {
        e.preventDefault();
        toggleTheme();
      } else if (e.code === 'KeyM') {
        e.preventDefault();
        setCurrentMode((prev) => (prev === 'COMPARE' ? 'EXPLORE' : 'COMPARE'));
      } else if (e.code === 'Escape') {
        setSelectedEntityId(null);
        setSelectedChrId(null);
        setSelectedChromatidId(null);
        setIsIsolated(false);
        setIsOnboardingOpen(false);
        setIsCustomizationDrawerOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleTogglePlay, handleStepForward, handleStepBackward, handleReset, toggleTheme]);

  // If in HOME mode, render the BiologyExplorerHome gateway
  if (currentMode === 'HOME') {
    return (
      <BiologyExplorerHome
        onSelectProcess={(p) => {
          handleSwitchProcess(p);
          setCurrentMode('EXPLORE');
        }}
        onSelectMode={(m) => setCurrentMode(m)}
        onStartGuidedLesson={(lessonId) => handleStartGuidedLesson(lessonId)}
      />
    );
  }

  if (!snapshot) {
    return (
      <div className="w-full h-screen bg-neutral-950 flex flex-col items-center justify-center text-neutral-400 font-mono gap-3">
        <div className="w-10 h-10 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin" />
        <span className="text-xs text-cyan-300">Initializing Canonical Biological State Engine...</span>
      </div>
    );
  }

  return (
    <div className={`relative w-full h-screen ${theme === 'dark' ? 'bg-neutral-950 text-neutral-100' : 'bg-slate-50 text-slate-900'} flex flex-col overflow-hidden font-sans select-none transition-colors duration-300`}>
      
      {/* 1. TOP GLOBAL NAVIGATION BAR */}
      <GlobalNavigationBar
        currentMode={currentMode}
        currentProcess={snapshot.process}
        onSelectMode={(mode) => {
          if (mode === 'GUIDED_LEARN' && !activeLesson) {
            handleStartGuidedLesson(snapshot.process === 'MEIOSIS' ? 'lesson-meiosis-core' : 'lesson-mitosis-core');
          } else {
            setCurrentMode(mode);
          }
        }}
        onSelectProcess={handleSwitchProcess}
        isFocusMode={isFocusMode}
        onToggleFocusMode={() => setIsFocusMode(!isFocusMode)}
        onOpenEvidenceDrawer={() => setIsEvidenceDrawerOpen(true)}
        onOpenHelp={() => setIsOnboardingOpen(true)}
        isDebugMode={isDebugMode}
        onToggleDebugMode={() => setIsDebugMode(!isDebugMode)}
      />

      {/* 2. SUB-BAR: HUD & SEMANTIC SCALE BREADCRUMB */}
      {!isFocusMode && currentMode === 'EXPLORE' && (
        <>
          <MitosisHUD
            snapshot={snapshot}
            isPaused={isPaused}
            playbackSpeed={playbackSpeed}
            onOpenCustomization={() => setIsCustomizationDrawerOpen(true)}
            onTogglePlay={handleTogglePlay}
            onSelectPresetView={(view) => setPresetView(view)}
            onSelectScenario={(scen) => handleSelectScenario(scen)}
            onSwitchProcess={handleSwitchProcess}
            errorMessage={errorMessage}
            onClearError={() => setErrorMessage(null)}
          />

          <div className="hidden md:block absolute top-24 lg:top-28 left-1/2 -translate-x-1/2 z-10 pointer-events-auto">
            <SemanticZoomBreadcrumb
              currentZoomLevel={getZoomLevelNumber(snapshot.anatomicalContext?.level)}
              process={snapshot.process}
              onSelectZoomLevel={handleSelectZoomLevel}
            />
          </div>
        </>
      )}

      {/* 3. 3D WEBGL PRESENTATION CANVAS */}
      <main className="flex-1 w-full h-full relative cursor-grab active:cursor-grabbing">
        <Canvas
          camera={{ position: [0, 8, 34], fov: 45, near: 0.1, far: 500 }}
          gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        >
          {/* Theme-Adaptive Background & Fog */}
          <color attach="background" args={[lighting.background]} />
          <fog attach="fog" args={[lighting.fogColor, lighting.fogNear, lighting.fogFar]} />

          {/* Theme-Adaptive Multi-point Lighting System */}
          <ambientLight color={lighting.ambientColor} intensity={lighting.ambientIntensity} />
          <directionalLight
            position={lighting.keyLightPosition}
            intensity={lighting.keyLightIntensity}
            color={lighting.keyLightColor}
          />
          <directionalLight
            position={lighting.fillLightPosition}
            intensity={lighting.fillLightIntensity}
            color={lighting.fillLightColor}
          />
          <directionalLight
            position={lighting.rimLightPosition}
            intensity={lighting.rimLightIntensity}
            color={lighting.rimLightColor}
          />

          {/* Camera Controller */}
          <MitosisCameraController
            targetPosition={cameraFocusPos}
            presetView={presetView}
            onPresetViewApplied={() => setPresetView(null)}
            onDistanceChange={(d) => setCameraDistance(d)}
            zoomLevel={getZoomLevelNumber(snapshot.anatomicalContext?.level)}
          />

          {/* Cell Cortex & Nuclear Envelope */}
          <CellMembraneAndNucleusMesh
            phase={snapshot.phase}
            nuclearEnvelopeIntegrity={snapshot.nuclearEnvelopeIntegrity}
            nucleolusIntegrity={snapshot.nucleolusIntegrity}
            contractileRing={snapshot.contractileRing}
            daughterCells={snapshot.daughterCells}
            showCortex={layers.cellCortex}
            showNuclearEnvelope={layers.nuclearEnvelope}
            isSelectedCell={selectedEntityId === 'cell'}
            isSelectedNucleus={selectedEntityId === 'nucleus'}
            onSelect={(eId) => handleSelectEntity(eId)}
          />

          {/* Spindle Apparatus */}
          <SpindleApparatusMesh
            centrosomes={snapshot.centrosomes}
            chromosomes={snapshot.chromosomes}
            phase={snapshot.phase}
            showSpindle={layers.spindleApparatus}
            showAstral={layers.astralMicrotubules}
            showInterpolar={layers.interpolarMicrotubules}
            showKFibers={layers.kinetochoreMicrotubules}
            selectedEntityId={selectedEntityId}
            onSelect={(eId) => handleSelectEntity(eId)}
          />

          {/* 46 Chromosomes, 23 Bivalents, Synaptonemal Complex, & Kinetochores */}
          <ChromosomeGenomeMesh
            chromosomes={snapshot.chromosomes}
            bivalents={snapshot.bivalents}
            phase={snapshot.phase}
            cameraDistance={cameraDistance}
            selectedChrId={selectedChrId}
            selectedEntityId={selectedEntityId}
            isIsolated={isIsolated}
            showChromosomes={layers.chromosomes}
            showKinetochores={layers.kinetochores}
            showCohesin={layers.cohesinRings}
            showSAC={layers.checkpointSignals}
            showSynaptonemalComplex={layers.synaptonemalComplex}
            showCrossovers={layers.crossovers}
            onSelect={(eId, chrId, chromatidId) => handleSelectEntity(eId, chrId, chromatidId)}
          />

          {/* Cytokinesis Contractile Ring */}
          <ContractileRingMesh
            contractileRing={snapshot.contractileRing}
            showContractileRing={layers.contractileRing}
            selectedEntityId={selectedEntityId}
            onSelect={(eId) => handleSelectEntity(eId)}
          />

          {/* Reproductive Anatomy Meshes */}
          <ReproductiveAnatomyMesh
            snapshot={snapshot}
            visible={layers.follicleStructure || layers.bloodTestisBarrier}
          />

          {/* Oocyte Specialization Meshes */}
          <OocyteSpecializationMesh
            snapshot={snapshot}
          />

          {/* Spermatozoon Meshes */}
          <SpermatozoonMesh
            snapshot={snapshot}
          />
        </Canvas>
      </main>

      {/* 4. CONTEXT-AWARE INSPECTOR DRAWER (Right Side) */}
      {!isFocusMode && selectedEntityId && currentMode === 'EXPLORE' && (
        <div className="absolute right-4 top-16 bottom-32 z-20 pointer-events-auto">
          <ContextAwareInspector
            selectedEntityId={selectedEntityId}
            selectedChrId={selectedChrId}
            selectedChromatidId={selectedChromatidId}
            snapshot={snapshot}
            isIsolated={isIsolated}
            onToggleIsolation={() => setIsIsolated(!isIsolated)}
            onFocusEntity={handleFocusEntity}
            onClose={() => {
              setSelectedEntityId(null);
              setSelectedChrId(null);
              setSelectedChromatidId(null);
              setIsIsolated(false);
            }}
          />
        </div>
      )}

      {/* 5. ANATOMICAL TIME-SKIP CONTROLLER (Oogenesis & Spermatogenesis) */}
      {!isFocusMode && !selectedEntityId && !isCustomizationDrawerOpen && currentMode === 'EXPLORE' && (snapshot.process === 'OOGENESIS' || snapshot.process === 'SPERMATOGENESIS') && (
        <div className="absolute right-4 bottom-28 z-20 max-w-sm w-full pointer-events-auto">
          <AnatomicalTimeSkipController
            process={snapshot.process}
            developmentalAgeYears={snapshot.developmentalAgeYears}
            onSetDevelopmentalAge={handleSetDevelopmentalAge}
            onTriggerLhSurge={handleTriggerLhSurge}
            onTriggerFertilization={handleTriggerFertilization}
            currentPhase={snapshot.phase}
          />
        </div>
      )}

      {/* 6. GUIDED LESSON OVERLAY (Active during GUIDED_LEARN mode) */}
      {currentMode === 'GUIDED_LEARN' && activeLesson && (
        <GuidedLessonOverlay
          lesson={activeLesson}
          currentStepIndex={activeLessonStepIndex}
          onGoToStep={handleLessonGoToStep}
          onCloseLesson={() => {
            setActiveLesson(null);
            setCurrentMode('EXPLORE');
          }}
          onFocusTarget={handleLessonFocusTarget}
        />
      )}

      {/* 7. BOTTOM TIMELINE SCRUBBER (Hidden in Focus Mode) */}
      {!isFocusMode && (
        <TimelineScrubber
          snapshot={snapshot}
          isPaused={isPaused}
          playbackSpeed={playbackSpeed}
          onTogglePlay={handleTogglePlay}
          onStepForward={handleStepForward}
          onStepBackward={handleStepBackward}
          onSeekTick={handleSeekTick}
          onSeekPhaseProgress={handleSeekPhaseProgress}
          onSpeedChange={handleSpeedChange}
          onJumpToPhase={handleJumpToPhase}
          onOpenCustomization={() => setIsCustomizationDrawerOpen(true)}
          onReset={handleReset}
        />
      )}

      {/* 8. SIMULATION CUSTOMIZATION & CONFIGURATION DRAWER */}
      <SimulationCustomizationDrawer
        isOpen={isCustomizationDrawerOpen}
        onClose={() => setIsCustomizationDrawerOpen(false)}
        snapshot={snapshot}
        layers={layers}
        onToggleLayer={handleToggleLayer}
        onSelectPresetView={(view) => setPresetView(view)}
        onSelectScenario={(scen, proc) => handleSelectScenario(scen, proc)}
        onPerturbKinetochore={() => fsmRef.current?.induceSpindlePerturbation('chromatid_1')}
        onRepairKinetochore={() => fsmRef.current?.repairSpindlePerturbation('chromatid_1')}
        onTriggerCohesinCleavage={() => fsmRef.current?.forceCohesinCleavage()}
        onSetDevelopmentalAge={handleSetDevelopmentalAge}
        onTriggerLhSurge={handleTriggerLhSurge}
        onTriggerFertilization={handleTriggerFertilization}
        selectedEntityId={selectedEntityId}
        isIsolated={isIsolated}
        onToggleIsolation={() => setIsIsolated(!isIsolated)}
        onFocusEntity={handleFocusEntity}
        playbackSpeed={playbackSpeed}
      />

      {/* 8. COMPARISON LAB MODAL */}
      {currentMode === 'COMPARE' && (
        <ComparisonLabView
          onSwitchProcess={handleSwitchProcess}
          onClose={() => setCurrentMode('EXPLORE')}
        />
      )}

      {/* 9. WHAT-IF LAB MODAL */}
      {currentMode === 'WHAT_IF' && (
        <WhatIfLabView
          onApplyScenario={(scenario, proc) => {
            handleSelectScenario(scenario, proc);
            setCurrentMode('EXPLORE');
          }}
          onResetScenario={() => handleSelectScenario('NONE')}
          activeScenarioKey={snapshot.activeScenario !== 'NONE' ? snapshot.activeScenario : null}
          onClose={() => setCurrentMode('EXPLORE')}
        />
      )}

      {/* 10. ONBOARDING & HELP MODAL */}
      <OnboardingModal
        isOpen={isOnboardingOpen}
        onClose={() => setIsOnboardingOpen(false)}
      />

      {/* 11. DEVELOPER DIAGNOSTICS & DEBUG OVERLAY */}
      {isDebugMode && (
        <div className="absolute top-16 right-4 z-30 bg-neutral-950/90 border border-rose-500/50 rounded-xl p-3 shadow-2xl text-[10px] font-mono text-neutral-300 w-64 space-y-1 select-text">
          <div className="flex justify-between border-b border-neutral-800 pb-1 text-rose-400 font-bold">
            <span>DIAGNOSTICS DEBUG</span>
            <span>v5.0</span>
          </div>
          <div>Process: <span className="text-cyan-400 font-bold">{snapshot.process}</span></div>
          <div>Phase: <span className="text-amber-400">{snapshot.phase}</span></div>
          <div>Tick: <span className="text-emerald-400">{snapshot.tick}</span> ({snapshot.biologicalTimeSeconds.toFixed(1)}s)</div>
          <div>Metrics: {snapshot.metrics.ploidy} | {snapshot.metrics.chromosomeCount} Chrs | {snapshot.metrics.chromatidCount} Chrts | {snapshot.metrics.dnaContent}</div>
          <div>SAC: {snapshot.spindleAssemblyCheckpoint.satisfied ? 'SATISFIED' : 'WAIT'} | APC: {snapshot.spindleAssemblyCheckpoint.apcActivated ? 'ACTIVE' : 'INACTIVE'}</div>
          <div>Cam Dist: {cameraDistance.toFixed(1)} | Scale {snapshot.anatomicalContext?.level || 'L5'}</div>
          <div>Entities: {snapshot.chromosomes.length} Chrs | {snapshot.bivalents?.length ?? 0} Bivalents</div>
        </div>
      )}
    </div>
  );
};

export default MitosisVerticalSliceView;
