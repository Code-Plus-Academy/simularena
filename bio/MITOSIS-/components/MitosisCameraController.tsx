'use client';

/**
 * UNIVERSAL CAMERA CONTROLLER (AC GENERATOR & CELL BIOLOGY STANDARD)
 * 
 * Provides rock-solid, stable orbital controls:
 * - Controlled orbital rotation with smooth damping (dampingFactor: 0.05)
 * - Prevents unwanted auto-zooming on mouse release
 * - Respects manual user zoom and orientation without snap-back
 * - Double-click to focus target or reset view
 * - Screen-space panning and polar angle limits matching AC Generator
 */

import React, { useRef, useEffect } from 'react';
import * as THREE from 'three';
import { useThree, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';

export interface CameraControllerProps {
  targetPosition?: [number, number, number] | null;
  presetView?: 'FACE_ON' | 'EDGE_ON' | 'RESET' | null;
  onPresetViewApplied?: () => void;
  onDistanceChange?: (distance: number) => void;
  zoomLevel?: number;
}

const ZOOM_DISTANCES: number[] = [
  85, // L0_HUMAN_BODY (Macro wide)
  65, // L1_REPRODUCTIVE_SYSTEM
  48, // L2_ORGAN_OVARY_TESTIS
  36, // L3_TISSUE_CORTEX_TUBULE
  28, // L4_NICHE_FOLLICLE_SERTOLI
  22, // L5_CELL_GERM (Canonical cell overview)
  16, // L6_NUCLEUS_SPINDLE
  11, // L7_CHROMOSOME_BIVALENT
  7,  // L8_CHROMATID_CENTROMERE
  4.5,// L9_KINETOCHORE_COHESIN
  2.8,// L10_MACROMOLECULAR_SC_ACROSOME
  1.8 // L11_MOLECULAR_MACHINERY (Deep molecular)
];

export const MitosisCameraController: React.FC<CameraControllerProps> = ({
  targetPosition,
  presetView,
  onPresetViewApplied,
  onDistanceChange,
  zoomLevel
}) => {
  const { camera } = useThree();
  const controlsRef = useRef<any>(null);

  const desiredTarget = useRef<THREE.Vector3>(new THREE.Vector3(0, 0, 0));
  const desiredCamPos = useRef<THREE.Vector3>(new THREE.Vector3(0, 4, 30));
  const isTransitioning = useRef<boolean>(false);
  const isUserInteracting = useRef<boolean>(false);

  // Handle explicit preset views (Face-on, Edge-on, Reset)
  useEffect(() => {
    if (!presetView || !controlsRef.current) return;

    if (presetView === 'FACE_ON') {
      desiredCamPos.current.set(0, 0, 28);
      desiredTarget.current.set(0, 0, 0);
      isTransitioning.current = true;
    } else if (presetView === 'EDGE_ON') {
      desiredCamPos.current.set(0, 30, 0.1);
      desiredTarget.current.set(0, 0, 0);
      isTransitioning.current = true;
    } else if (presetView === 'RESET') {
      desiredCamPos.current.set(0, 5, 32);
      desiredTarget.current.set(0, 0, 0);
      isTransitioning.current = true;
    }

    if (onPresetViewApplied) {
      onPresetViewApplied();
    }
  }, [presetView, onPresetViewApplied]);

  // Handle semantic zoom level changes (only when triggered by UI zoom control)
  useEffect(() => {
    if (zoomLevel === undefined || !controlsRef.current || isUserInteracting.current) return;
    const targetDist = ZOOM_DISTANCES[Math.min(ZOOM_DISTANCES.length - 1, Math.max(0, zoomLevel))] ?? 24;
    const currentDirection = camera.position.clone().sub(controlsRef.current.target).normalize();
    if (currentDirection.lengthSq() < 0.001) currentDirection.set(0, 0.2, 1).normalize();

    desiredCamPos.current.copy(controlsRef.current.target).add(currentDirection.multiplyScalar(targetDist));
    isTransitioning.current = true;
  }, [zoomLevel, camera]);

  // Handle explicit targetPosition change (ONLY if deliberately focused via button, NOT on casual orbit click)
  useEffect(() => {
    if (!targetPosition || !controlsRef.current || isUserInteracting.current) return;

    // Do NOT violently collapse camera distance to 6. Keep user's current viewing distance!
    const currentDist = camera.position.distanceTo(controlsRef.current.target);
    const targetVec = new THREE.Vector3(targetPosition[0], targetPosition[1], targetPosition[2]);
    desiredTarget.current.copy(targetVec);

    const dir = camera.position.clone().sub(controlsRef.current.target).normalize();
    if (dir.lengthSq() < 0.001) dir.set(0, 0.2, 1).normalize();

    // Preserve viewing distance bounded between 12 and 35
    const safeDist = Math.max(12, Math.min(35, currentDist));
    desiredCamPos.current.copy(targetVec).add(dir.multiplyScalar(safeDist));
    isTransitioning.current = true;
  }, [targetPosition, camera]);

  // Per-frame smooth interpolation
  useFrame((_, delta) => {
    if (!controlsRef.current) return;

    if (isTransitioning.current && !isUserInteracting.current) {
      const lerpFactor = Math.min(1.0, delta * 3.5);
      camera.position.lerp(desiredCamPos.current, lerpFactor);
      controlsRef.current.target.lerp(desiredTarget.current, lerpFactor);

      if (
        camera.position.distanceTo(desiredCamPos.current) < 0.08 &&
        controlsRef.current.target.distanceTo(desiredTarget.current) < 0.08
      ) {
        camera.position.copy(desiredCamPos.current);
        controlsRef.current.target.copy(desiredTarget.current);
        isTransitioning.current = false;
      }
      controlsRef.current.update();
    }

    if (onDistanceChange) {
      const dist = camera.position.distanceTo(controlsRef.current.target);
      onDistanceChange(dist);
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.05}
      screenSpacePanning={true}
      enablePan={true}
      panSpeed={0.9}
      rotateSpeed={0.85}
      zoomSpeed={0.8}
      minDistance={2.0}
      maxDistance={65.0}
      minPolarAngle={0.08}
      maxPolarAngle={Math.PI * 0.92}
      mouseButtons={{
        LEFT: THREE.MOUSE.ROTATE,
        MIDDLE: THREE.MOUSE.DOLLY,
        RIGHT: THREE.MOUSE.PAN,
      }}
      touches={{
        ONE: THREE.TOUCH.ROTATE,
        TWO: THREE.TOUCH.DOLLY_PAN,
      }}
      onStart={() => {
        isUserInteracting.current = true;
        isTransitioning.current = false;
      }}
      onEnd={() => {
        // Small delay to allow any drag release click events to be ignored
        setTimeout(() => {
          isUserInteracting.current = false;
        }, 150);
      }}
    />
  );
};
