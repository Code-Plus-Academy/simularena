'use client';

import React, { useMemo } from 'react';
import * as THREE from 'three';
import { useSimulation } from '@/context/SimulationContext';

interface SlipRingsProps {
  baseZPosition?: number;
}

export const SlipRings: React.FC<SlipRingsProps> = ({ baseZPosition = -1.5 }) => {
  const { config } = useSimulation();
  const { wireframeMode } = config;

  // Polished brass material for slip rings
  const brassMaterial = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: '#d4af37',
      roughness: 0.25,
      metalness: 0.85,
      wireframe: wireframeMode,
    });
  }, [wireframeMode]);

  // Dark phenolic insulation sleeve material
  const insulatorMaterial = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: '#1a1a1a',
      roughness: 0.65,
      metalness: 0.1,
      wireframe: wireframeMode,
    });
  }, [wireframeMode]);

  const ringRadius = 0.22;
  const ringWidth = 0.16;
  const ringSpacing = 0.38;

  return (
    <group position={[0, 0, baseZPosition]}>
      {/* Insulating core sleeve mounted on the shaft */}
      <mesh rotation={[Math.PI / 2, 0, 0]} material={insulatorMaterial} castShadow>
        <cylinderGeometry args={[ringRadius * 0.72, ringRadius * 0.72, ringSpacing * 2.4, 24]} />
      </mesh>

      {/* Slip Ring 1 (Connected to Coil Lead 1) */}
      <group position={[0, 0, 0.2]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} material={brassMaterial} castShadow receiveShadow>
          <cylinderGeometry args={[ringRadius, ringRadius, ringWidth, 32]} />
        </mesh>
        {/* Terminal solder lug */}
        <mesh position={[ringRadius * 0.95, 0, 0]} castShadow>
          <boxGeometry args={[0.04, 0.04, 0.08]} />
          <meshStandardMaterial color="#c86f34" metalness={0.9} roughness={0.2} />
        </mesh>
      </group>

      {/* Slip Ring 2 (Connected to Coil Lead 2) */}
      <group position={[0, 0, -0.2]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} material={brassMaterial} castShadow receiveShadow>
          <cylinderGeometry args={[ringRadius, ringRadius, ringWidth, 32]} />
        </mesh>
        {/* Terminal solder lug */}
        <mesh position={[-ringRadius * 0.95, 0, 0]} castShadow>
          <boxGeometry args={[0.04, 0.04, 0.08]} />
          <meshStandardMaterial color="#c86f34" metalness={0.9} roughness={0.2} />
        </mesh>
      </group>
    </group>
  );
};
