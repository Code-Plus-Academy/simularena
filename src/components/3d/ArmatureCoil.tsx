'use client';

import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useSimulation } from '@/context/SimulationContext';
import { createCurrentFlowMaterial } from './shaders/currentFlowShader';

interface ArmatureCoilProps {
  explodedOffset?: number;
}

export const ArmatureCoil: React.FC<ArmatureCoilProps> = ({ explodedOffset = 0 }) => {
  const { config, engine, setInspectedComponent } = useSimulation();
  const {
    coilTurns,
    coilCount = 1,
    coilWidth,
    coilLength,
    wireGaugeMM,
    showCurrentFlow,
    currentFlowType,
    wireframeMode,
    inspectedComponent,
    focusMode,
    showCoils = true,
    activeSection,
  } = config;

  const currentMaterialRef = useRef<THREE.ShaderMaterial | null>(null);
  const copperMaterialRef = useRef<THREE.MeshStandardMaterial | null>(null);

  const isSelected = inspectedComponent === 'coil';
  const isEmfFocus = focusMode === 'emf' || focusMode === 'current';

  // Realistic copper material with subtle surface sheen
  const copperMaterial = useMemo(() => {
    const mat = new THREE.MeshStandardMaterial({
      color: '#d97706',
      metalness: 0.9,
      roughness: 0.22,
      wireframe: wireframeMode,
      emissive: isSelected ? '#f59e0b' : '#000000',
      emissiveIntensity: isSelected ? 0.35 : 0.0,
    });
    copperMaterialRef.current = mat;
    return mat;
  }, [wireframeMode, isSelected]);

  // Section highlight material
  const sectionHighlightMaterial = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: '#fbbf24',
      metalness: 0.8,
      roughness: 0.2,
      emissive: '#f59e0b',
      emissiveIntensity: 0.6,
      wireframe: wireframeMode,
    });
  }, [wireframeMode]);

  // Current flow shader material
  const currentMaterial = useMemo(() => {
    const mat = createCurrentFlowMaterial();
    mat.wireframe = wireframeMode;
    currentMaterialRef.current = mat;
    return mat;
  }, [wireframeMode]);

  // Update uniforms and dynamic EMF glow each frame
  useFrame((_, delta) => {
    const state = engine.getState();
    const normCurrent = state.peakCurrent > 0 ? state.current / state.peakCurrent : 0;
    const directionMultiplier = currentFlowType === 'electron' ? -1.0 : 1.0;

    if (currentMaterialRef.current) {
      currentMaterialRef.current.uniforms.uTime.value += delta;
      currentMaterialRef.current.uniforms.uCurrentMagnitude.value = Math.abs(normCurrent);
      currentMaterialRef.current.uniforms.uCurrentDirection.value = (normCurrent >= 0 ? 1.0 : -1.0) * directionMultiplier;
    }

    if (copperMaterialRef.current) {
      const emfRatio = state.peakEMF > 0 ? Math.abs(state.inducedEMF) / state.peakEMF : 0;
      const powerCurve = Math.pow(emfRatio, 1.4);
      if (isSelected) {
        copperMaterialRef.current.emissiveIntensity = 0.35 + powerCurve * 0.45;
      } else if (isEmfFocus) {
        copperMaterialRef.current.emissiveIntensity = 0.15 + powerCurve * 0.55;
      } else {
        copperMaterialRef.current.emissiveIntensity = powerCurve * 0.22;
      }
    }
  });

  // Calculate dynamic winding geometry (Honest Winding Quality System)
  const { loops, leadGeometry1, leadGeometry2 } = useMemo(() => {
    const halfW = (coilWidth * 1.0) / 2;
    const halfL = (coilLength * 1.0) / 2;
    const wireRadius = Math.max(0.016, Math.min(0.045, (wireGaugeMM / 1000) * 8.5));

    let visualCount = coilTurns;
    let bundleScale = 1.0;

    if (coilTurns <= 20) {
      visualCount = coilTurns;
      bundleScale = 1.0;
    } else if (coilTurns <= 60) {
      visualCount = Math.round(18 + (coilTurns - 20) * 0.3);
      bundleScale = 1.35;
    } else {
      visualCount = 36; // Dense 36-pass industrial bundle
      bundleScale = 1.8 + Math.min(1.2, Math.log10(coilTurns / 60) * 0.85);
    }

    const generatedLoops: Array<{
      id: number;
      geometry: THREE.BufferGeometry;
      position: [number, number, number];
    }> = [];

    const zSpan = Math.min(halfL * 0.85, 0.45 + (visualCount * 0.016));
    const zStep = visualCount > 1 ? (zSpan * 2) / (visualCount - 1) : 0;

    for (let i = 0; i < visualCount; i++) {
      const zOffset = visualCount === 1 ? 0 : -zSpan + i * zStep;
      const layerOffset = visualCount > 20 ? Math.sin(i * 1.4) * 0.038 * bundleScale : 0;
      const effectiveW = halfW + layerOffset;

      const closedPath = new THREE.CatmullRomCurve3(
        [
          new THREE.Vector3(-effectiveW, 0, -halfL),
          new THREE.Vector3(-effectiveW, 0, 0),
          new THREE.Vector3(-effectiveW, 0, halfL),
          new THREE.Vector3(0, 0, halfL),
          new THREE.Vector3(effectiveW, 0, halfL),
          new THREE.Vector3(effectiveW, 0, 0),
          new THREE.Vector3(effectiveW, 0, -halfL),
          new THREE.Vector3(0, 0, -halfL),
        ],
        true,
        'centripetal',
        0.15
      );

      const tubeGeo = new THREE.TubeGeometry(
        closedPath,
        64,
        wireRadius * (visualCount > 40 ? 0.78 : 1.0),
        8,
        true
      );

      generatedLoops.push({
        id: i,
        geometry: tubeGeo,
        position: [0, layerOffset * 0.5, zOffset * 0.35],
      });
    }

    // Lead wire from coil to Collector Segment 1
    const lead1Curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(halfW * 0.9, 0, -halfL),
      new THREE.Vector3(halfW * 0.4, -0.1, -halfL - 0.25),
      new THREE.Vector3(0.08, -0.12, -halfL - 0.65),
    ]);
    const leadGeo1 = new THREE.TubeGeometry(lead1Curve, 24, wireRadius * 1.15, 8, false);

    // Lead wire from coil to Collector Segment 2
    const lead2Curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-halfW * 0.9, 0, -halfL),
      new THREE.Vector3(-halfW * 0.4, -0.15, -halfL - 0.3),
      new THREE.Vector3(0.08, -0.15, -halfL - 1.05),
    ]);
    const leadGeo2 = new THREE.TubeGeometry(lead2Curve, 24, wireRadius * 1.15, 8, false);

    return {
      loops: generatedLoops,
      leadGeometry1: leadGeo1,
      leadGeometry2: leadGeo2,
    };
  }, [coilTurns, coilWidth, coilLength, wireGaugeMM]);

  // Multi-Coil distribution angles
  const coilAngles = useMemo(() => {
    const count = Math.min(12, Math.max(1, coilCount || 1));
    return Array.from({ length: count }, (_, i) => i * (Math.PI / count));
  }, [coilCount]);

  if (!showCoils) return null;

  const activeMaterial = showCurrentFlow ? currentMaterial : copperMaterial;

  return (
    <group
      position={[0, explodedOffset * 0.8, 0]}
      userData={{
        componentId: 'coil',
        label: 'Armature Coil',
        sublabel: `${coilTurns} Turns • ${coilWidth.toFixed(2)}m × ${coilLength.toFixed(2)}m`,
      }}
      onClick={(e) => {
        e.stopPropagation();
        setInspectedComponent('coil');
      }}
    >
      {/* Render all distributed coil groups around the rotor core */}
      {coilAngles.map((angleRad, groupIdx) => (
        <group key={groupIdx} rotation={[0, 0, angleRad]}>
          {/* Individual or dense bundled coil turns */}
          {loops.map((loop) => (
            <mesh
              key={loop.id}
              geometry={loop.geometry}
              material={activeMaterial}
              position={loop.position}
              userData={{
                componentId: 'coil',
                label: 'Armature Coil Turn',
                sublabel: `${wireGaugeMM.toFixed(1)}mm Magnet Wire`,
              }}
              castShadow
              receiveShadow
            />
          ))}

          {/* Connecting leads extending from coil to collector */}
          <mesh
            geometry={leadGeometry1}
            material={activeSection === 'coil-leads' ? sectionHighlightMaterial : activeMaterial}
            castShadow
          />
          <mesh
            geometry={leadGeometry2}
            material={activeSection === 'coil-leads' ? sectionHighlightMaterial : activeMaterial}
            castShadow
          />
        </group>
      ))}

      {/* Central armature core slot insulation former */}
      <mesh position={[0, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[coilWidth * 0.25, 0.08, coilLength * 0.85]} />
        <meshStandardMaterial
          color="#1e293b"
          roughness={0.7}
          metalness={0.3}
          wireframe={wireframeMode}
        />
      </mesh>

      {/* Section Highlighting Ring Indicators */}
      {activeSection === 'coil-front' && (
        <mesh position={[0, 0, coilLength / 2]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[coilWidth / 2 + 0.06, 0.02, 16, 32]} />
          <meshStandardMaterial color="#f59e0b" emissive="#f59e0b" emissiveIntensity={0.8} />
        </mesh>
      )}

      {activeSection === 'coil-rear' && (
        <mesh position={[0, 0, -coilLength / 2]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[coilWidth / 2 + 0.06, 0.02, 16, 32]} />
          <meshStandardMaterial color="#f59e0b" emissive="#f59e0b" emissiveIntensity={0.8} />
        </mesh>
      )}
    </group>
  );
};
