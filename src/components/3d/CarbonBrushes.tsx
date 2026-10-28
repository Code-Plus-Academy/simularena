'use client';

import React, { useMemo } from 'react';
import * as THREE from 'three';
import { useSimulation } from '@/context/SimulationContext';

interface CarbonBrushesProps {
  baseZPosition?: number;
  explodedOffset?: number;
}

export const CarbonBrushes: React.FC<CarbonBrushesProps> = ({
  baseZPosition = -1.5,
  explodedOffset = 0,
}) => {
  const { config } = useSimulation();
  const { wireframeMode } = config;

  // Graphite material for carbon blocks
  const carbonMaterial = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: '#1e1e1e',
      roughness: 0.8,
      metalness: 0.25,
      wireframe: wireframeMode,
    });
  }, [wireframeMode]);

  // Brass brush holder material
  const holderMaterial = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: '#c59b27',
      roughness: 0.35,
      metalness: 0.75,
      wireframe: wireframeMode,
    });
  }, [wireframeMode]);

  // Braided copper flexible lead material
  const braidedCopperMaterial = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: '#b87333',
      roughness: 0.45,
      metalness: 0.85,
      wireframe: wireframeMode,
    });
  }, [wireframeMode]);

  const ringRadius = 0.22;
  const brushWidth = 0.08;
  const brushHeight = 0.08;
  const brushLength = 0.16;

  // Exploded view offset moves holders outward
  const explodeX = explodedOffset * 0.8;

  return (
    <group position={[0, 0, baseZPosition]}>
      {/* ================= BRUSH 1 (Contacting Slip Ring 1 at +X) ================= */}
      <group position={[ringRadius + (brushLength / 2) + explodeX, 0, 0.2]}>
        {/* Carbon graphite contact block */}
        <mesh position={[-brushLength * 0.35, 0, 0]} material={carbonMaterial} castShadow>
          <boxGeometry args={[brushLength * 0.7, brushHeight, brushWidth]} />
        </mesh>

        {/* Brass guide sleeve / holder */}
        <mesh position={[brushLength * 0.3, 0, 0]} material={holderMaterial} castShadow>
          <boxGeometry args={[brushLength * 0.8, brushHeight * 1.25, brushWidth * 1.25]} />
        </mesh>

        {/* Tension spring coil representation */}
        <mesh position={[brushLength * 0.8, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={holderMaterial}>
          <cylinderGeometry args={[0.025, 0.025, 0.14, 16]} />
        </mesh>

        {/* Braided copper lead to external terminal 1 */}
        <mesh position={[brushLength * 0.6, -0.06, 0]} rotation={[0, 0, -Math.PI / 4]} material={braidedCopperMaterial}>
          <cylinderGeometry args={[0.012, 0.012, 0.22, 12]} />
        </mesh>
      </group>

      {/* ================= BRUSH 2 (Contacting Slip Ring 2 at -X) ================= */}
      <group position={[-ringRadius - (brushLength / 2) - explodeX, 0, -0.2]}>
        {/* Carbon graphite contact block */}
        <mesh position={[brushLength * 0.35, 0, 0]} material={carbonMaterial} castShadow>
          <boxGeometry args={[brushLength * 0.7, brushHeight, brushWidth]} />
        </mesh>

        {/* Brass guide sleeve / holder */}
        <mesh position={[-brushLength * 0.3, 0, 0]} material={holderMaterial} castShadow>
          <boxGeometry args={[brushLength * 0.8, brushHeight * 1.25, brushWidth * 1.25]} />
        </mesh>

        {/* Tension spring */}
        <mesh position={[-brushLength * 0.8, 0, 0]} rotation={[0, 0, -Math.PI / 2]} material={holderMaterial}>
          <cylinderGeometry args={[0.025, 0.025, 0.14, 16]} />
        </mesh>

        {/* Braided copper lead to external terminal 2 */}
        <mesh position={[-brushLength * 0.6, -0.06, 0]} rotation={[0, 0, Math.PI / 4]} material={braidedCopperMaterial}>
          <cylinderGeometry args={[0.012, 0.012, 0.22, 12]} />
        </mesh>
      </group>

      {/* Stationary mounting bar connecting brush holders to baseplate */}
      <mesh position={[0, -0.28, 0]} material={holderMaterial} castShadow>
        <boxGeometry args={[ringRadius * 3.2 + explodeX * 2, 0.05, 0.6]} />
      </mesh>
    </group>
  );
};
