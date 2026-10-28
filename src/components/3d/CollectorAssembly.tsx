'use client';

import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useSimulation } from '@/context/SimulationContext';
import { Text } from '@react-three/drei';

interface CollectorAssemblyProps {
  baseZPosition?: number;
  explodedOffset?: number;
}

export const CollectorAssembly: React.FC<CollectorAssemblyProps> = ({
  baseZPosition = -1.5,
  explodedOffset = 0,
}) => {
  const rotatingRingsRef = useRef<THREE.Group>(null);
  const { engine, config, setInspectedComponent } = useSimulation();
  const {
    collectorType,
    wireframeMode,
    inspectedComponent,
    showCollector = true,
    showBrushes = true,
    activeSection,
  } = config;

  // Synchronize rotating collector segments with physical rotor shaft angle
  useFrame(() => {
    if (rotatingRingsRef.current) {
      rotatingRingsRef.current.rotation.z = engine.getState().rotorAngle;
    }
  });

  const isSelected = inspectedComponent === 'collector' || inspectedComponent === 'brushes';

  // Brass material for rings / commutator segments
  const brassMaterial = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: '#d4af37',
      roughness: 0.22,
      metalness: 0.9,
      wireframe: wireframeMode,
      emissive: isSelected ? '#d4af37' : '#000000',
      emissiveIntensity: isSelected ? 0.35 : 0.0,
    });
  }, [wireframeMode, isSelected]);

  // Dark phenolic/mica insulation material
  const insulationMaterial = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: '#1c1917',
      roughness: 0.7,
      metalness: 0.1,
      wireframe: wireframeMode,
    });
  }, [wireframeMode]);

  // Carbon graphite material for brushes
  const carbonMaterial = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: '#171717',
      roughness: 0.85,
      metalness: 0.2,
      wireframe: wireframeMode,
    });
  }, [wireframeMode]);

  // Brush holder brass material
  const holderMaterial = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: '#b45309',
      roughness: 0.35,
      metalness: 0.8,
      wireframe: wireframeMode,
    });
  }, [wireframeMode]);

  // Braided copper lead material
  const braidedCopperMaterial = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: '#c2410c',
      roughness: 0.45,
      metalness: 0.85,
      wireframe: wireframeMode,
    });
  }, [wireframeMode]);

  const ringRadius = 0.23;
  const explodeX = explodedOffset * 0.85;

  return (
    <group
      position={[0, 0, baseZPosition]}
      userData={{
        componentId: 'collector',
        label: collectorType === 'slipRing' ? 'Continuous Slip Rings (AC)' : 'Split-Ring Commutator (DC)',
        sublabel: collectorType === 'slipRing' ? 'Phosphor Bronze Slip Rings' : 'Segmented Commutator',
      }}
      onClick={(e) => {
        e.stopPropagation();
        setInspectedComponent('collector');
      }}
    >
      {/* ================= 1. ROTATING COLLECTOR RINGS (SLIP RING vs SPLIT RING) ================= */}
      {showCollector && (
        <group ref={rotatingRingsRef}>
          {collectorType === 'slipRing' ? (
            /* AC GENERATOR: DUAL CONTINUOUS SLIP RINGS */
            <group>
              {/* Shaft insulation sleeve */}
              <mesh rotation={[Math.PI / 2, 0, 0]} material={insulationMaterial} castShadow>
                <cylinderGeometry args={[ringRadius * 0.75, ringRadius * 0.75, 0.85, 24]} />
              </mesh>

              {/* Slip Ring 1 (Lead A) */}
              <group position={[0, 0, 0.18]}>
                <mesh rotation={[Math.PI / 2, 0, 0]} material={brassMaterial} castShadow receiveShadow>
                  <cylinderGeometry args={[ringRadius, ringRadius, 0.14, 32]} />
                </mesh>
                <mesh position={[ringRadius * 0.95, 0, 0]} castShadow>
                  <boxGeometry args={[0.04, 0.04, 0.06]} />
                  <meshStandardMaterial color="#c2410c" metalness={0.9} roughness={0.2} />
                </mesh>
              </group>

              {/* Slip Ring 2 (Lead B) */}
              <group position={[0, 0, -0.18]}>
                <mesh rotation={[Math.PI / 2, 0, 0]} material={brassMaterial} castShadow receiveShadow>
                  <cylinderGeometry args={[ringRadius, ringRadius, 0.14, 32]} />
                </mesh>
                <mesh position={[-ringRadius * 0.95, 0, 0]} castShadow>
                  <boxGeometry args={[0.04, 0.04, 0.06]} />
                  <meshStandardMaterial color="#c2410c" metalness={0.9} roughness={0.2} />
                </mesh>
              </group>
            </group>
          ) : (
            /* DC DYNAMO: SPLIT-RING COMMUTATOR */
            <group>
              {/* Commutator Segment A (Top half cylinder) */}
              <mesh rotation={[Math.PI / 2, 0, 0]} material={brassMaterial} castShadow receiveShadow>
                <cylinderGeometry
                  args={[ringRadius, ringRadius, 0.32, 32, 1, false, 0.08, Math.PI - 0.16]}
                />
              </mesh>

              {/* Commutator Segment B (Bottom half cylinder) */}
              <mesh rotation={[Math.PI / 2, 0, 0]} material={brassMaterial} castShadow receiveShadow>
                <cylinderGeometry
                  args={[ringRadius, ringRadius, 0.32, 32, 1, false, Math.PI + 0.08, Math.PI - 0.16]}
                />
              </mesh>

              {/* Mica Insulation Gaps between segments */}
              <mesh rotation={[Math.PI / 2, 0, 0]} material={insulationMaterial}>
                <cylinderGeometry args={[ringRadius * 0.98, ringRadius * 0.98, 0.34, 24]} />
              </mesh>

              {/* Educational Commutator Split Gap Indicator */}
              <mesh position={[ringRadius * 0.98, 0, 0]} material={insulationMaterial}>
                <boxGeometry args={[0.03, 0.03, 0.32]} />
              </mesh>
              <mesh position={[-ringRadius * 0.98, 0, 0]} material={insulationMaterial}>
                <boxGeometry args={[0.03, 0.03, 0.32]} />
              </mesh>
            </group>
          )}

          {/* Section Highlight for Collector Assembly */}
          {activeSection === 'rotor-collector' && (
            <mesh position={[0, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[ringRadius + 0.08, 0.02, 16, 32]} />
              <meshStandardMaterial color="#06b6d4" emissive="#06b6d4" emissiveIntensity={0.8} />
            </mesh>
          )}
        </group>
      )}

      {/* ================= 2. STATIONARY SPRING-LOADED CARBON BRUSHES ================= */}
      {showBrushes && (
        <>
          {/* Brush 1 (+X Contact) */}
          <group position={[ringRadius + 0.08 + explodeX, 0, collectorType === 'slipRing' ? 0.18 : 0]}>
            {/* Carbon block */}
            <mesh position={[-0.05, 0, 0]} material={carbonMaterial} castShadow>
              <boxGeometry args={[0.1, 0.09, 0.09]} />
            </mesh>
            {/* Brass guide sleeve */}
            <mesh position={[0.04, 0, 0]} material={holderMaterial} castShadow>
              <boxGeometry args={[0.09, 0.12, 0.12]} />
            </mesh>
            {/* Helical coil spring */}
            <mesh position={[0.12, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={holderMaterial}>
              <cylinderGeometry args={[0.024, 0.024, 0.11, 16]} />
            </mesh>
            {/* Flexible copper braided pigtail lead */}
            <mesh position={[0.08, -0.06, 0]} rotation={[0, 0, -Math.PI / 4]} material={braidedCopperMaterial}>
              <cylinderGeometry args={[0.012, 0.012, 0.22, 12]} />
            </mesh>
          </group>

          {/* Brush 2 (-X Contact) */}
          <group position={[-ringRadius - 0.08 - explodeX, 0, collectorType === 'slipRing' ? -0.18 : 0]}>
            {/* Carbon block */}
            <mesh position={[0.05, 0, 0]} material={carbonMaterial} castShadow>
              <boxGeometry args={[0.1, 0.09, 0.09]} />
            </mesh>
            {/* Brass guide sleeve */}
            <mesh position={[-0.04, 0, 0]} material={holderMaterial} castShadow>
              <boxGeometry args={[0.09, 0.12, 0.12]} />
            </mesh>
            {/* Helical coil spring */}
            <mesh position={[-0.12, 0, 0]} rotation={[0, 0, -Math.PI / 2]} material={holderMaterial}>
              <cylinderGeometry args={[0.024, 0.024, 0.11, 16]} />
            </mesh>
            {/* Flexible copper braided lead */}
            <mesh position={[-0.08, -0.06, 0]} rotation={[0, 0, Math.PI / 4]} material={braidedCopperMaterial}>
              <cylinderGeometry args={[0.012, 0.012, 0.22, 12]} />
            </mesh>
          </group>

          {/* Rigid Mounting Bar connected to bedplate */}
          <mesh position={[0, -0.28, 0]} material={holderMaterial} castShadow>
            <boxGeometry args={[ringRadius * 3.4 + explodeX * 2, 0.05, 0.65]} />
          </mesh>
        </>
      )}
    </group>
  );
};
