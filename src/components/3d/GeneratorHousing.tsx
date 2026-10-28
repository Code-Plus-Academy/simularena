'use client';

import React, { useMemo } from 'react';
import * as THREE from 'three';
import { useSimulation } from '@/context/SimulationContext';

interface GeneratorHousingProps {
  explodedOffset?: number;
}

export const GeneratorHousing: React.FC<GeneratorHousingProps> = ({ explodedOffset = 0 }) => {
  const { config, setInspectedComponent } = useSimulation();
  const { showHousing, isXRayMode, coilLength, coilWidth, wireframeMode, inspectedComponent } = config;

  const isSelected = inspectedComponent === 'housing' || inspectedComponent === 'stator';
  const totalLength = coilLength + 2.8; // ~4.6 units total shaft span

  // Cast iron material for bedplate and bearing pedestals
  const castIronMaterial = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: '#1e293b',
      roughness: 0.70,
      metalness: 0.65,
      wireframe: wireframeMode,
      emissive: isSelected ? '#38bdf8' : '#000000',
      emissiveIntensity: isSelected ? 0.25 : 0.0,
    });
  }, [wireframeMode, isSelected]);

  // Machined bronze/brass bushing material
  const brassBushingMaterial = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: '#d4af37',
      roughness: 0.25,
      metalness: 0.85,
      wireframe: wireframeMode,
    });
  }, [wireframeMode]);

  // Bearing steel material
  const bearingSteelMaterial = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: '#94a3b8',
      roughness: 0.22,
      metalness: 0.92,
      wireframe: wireframeMode,
    });
  }, [wireframeMode]);

  // Casing shell material (Normal Cast-Iron vs X-Ray Acrylic Glass)
  const casingMaterial = useMemo(() => {
    if (isXRayMode) {
      return new THREE.MeshPhysicalMaterial({
        color: '#e2e8f0',
        transmission: 0.92,
        opacity: 1,
        transparent: true,
        roughness: 0.08,
        ior: 1.5,
        thickness: 0.12,
        wireframe: wireframeMode,
      });
    }

    return new THREE.MeshStandardMaterial({
      color: '#334155',
      roughness: 0.7,
      metalness: 0.6,
      wireframe: wireframeMode,
      transparent: true,
      opacity: showHousing ? 0.85 : 0.0,
      visible: showHousing || explodedOffset > 0.05,
    });
  }, [showHousing, isXRayMode, wireframeMode, explodedOffset]);

  const explodeZ = explodedOffset * 1.5;
  const explodeY = explodedOffset * 1.2;

  // Front & rear bearing pillow block Z positions
  const frontBearingZ = coilLength / 2 + 0.75 + explodeZ;  // ~1.65 Z
  const rearBearingZ = -coilLength / 2 - 1.45 - explodeZ; // ~-2.35 Z
  const bedplateY = -1.15 - (explodedOffset * 0.3);

  return (
    <group
      onClick={(e) => {
        e.stopPropagation();
        setInspectedComponent('housing');
      }}
    >
      {/* ================= LOW-PROFILE INDUSTRIAL BEDPLATE ================= */}
      <group position={[0, bedplateY, -0.35]}>
        {/* Main Base Casting */}
        <mesh position={[0, 0, 0]} material={castIronMaterial} castShadow receiveShadow>
          <boxGeometry args={[2.8, 0.18, 4.8]} />
        </mesh>

        {/* T-Slots & Machined Mounting Rails */}
        <mesh position={[0.7, 0.09, 0]} material={bearingSteelMaterial}>
          <boxGeometry args={[0.08, 0.02, 4.6]} />
        </mesh>
        <mesh position={[-0.7, 0.09, 0]} material={bearingSteelMaterial}>
          <boxGeometry args={[0.08, 0.02, 4.6]} />
        </mesh>

        {/* 4 Heavy Foundation Bolt Mounting Pads */}
        {[
          [1.25, 0, 2.1],
          [-1.25, 0, 2.1],
          [1.25, 0, -2.1],
          [-1.25, 0, -2.1],
        ].map(([px, py, pz], idx) => (
          <group key={idx} position={[px, py, pz]}>
            <mesh material={castIronMaterial} castShadow>
              <cylinderGeometry args={[0.16, 0.18, 0.22, 16]} />
            </mesh>
            <mesh position={[0, 0.12, 0]} material={bearingSteelMaterial}>
              <cylinderGeometry args={[0.06, 0.06, 0.05, 12]} />
            </mesh>
          </group>
        ))}
      </group>

      {/* ================= FRONT BEARING PILLOW BLOCK (Supports shaft at Z = +1.65) ================= */}
      <group position={[0, 0, frontBearingZ]}>
        {/* Pedestal Foot mounted to bedplate */}
        <mesh position={[0, (bedplateY + 0.09 + (-0.22)) / 2, 0]} material={castIronMaterial} castShadow>
          <boxGeometry args={[0.65, Math.abs(bedplateY) - 0.22, 0.22]} />
        </mesh>

        {/* Split Bearing Cap (surrounding the central shaft at X=0, Y=0) */}
        <mesh position={[0, 0, 0]} rotation={[Math.PI / 2, 0, 0]} material={castIronMaterial} castShadow>
          <cylinderGeometry args={[0.22, 0.22, 0.20, 24]} />
        </mesh>

        {/* Bronze Bearing Bushing Sleeve */}
        <mesh position={[0, 0, 0]} rotation={[Math.PI / 2, 0, 0]} material={brassBushingMaterial}>
          <cylinderGeometry args={[0.10, 0.10, 0.22, 24]} />
        </mesh>

        {/* Bearing Cap Hex Bolts */}
        <mesh position={[0.22, 0.05, 0]} material={bearingSteelMaterial}>
          <boxGeometry args={[0.05, 0.12, 0.05]} />
        </mesh>
        <mesh position={[-0.22, 0.05, 0]} material={bearingSteelMaterial}>
          <boxGeometry args={[0.05, 0.12, 0.05]} />
        </mesh>

        {/* Grease / Oiler Fitting on Top */}
        <mesh position={[0, 0.26, 0]} material={brassBushingMaterial}>
          <cylinderGeometry args={[0.025, 0.02, 0.08, 12]} />
        </mesh>
      </group>

      {/* ================= REAR BEARING PILLOW BLOCK (Supports shaft at Z = -2.35) ================= */}
      <group position={[0, 0, rearBearingZ]}>
        {/* Pedestal Foot mounted to bedplate */}
        <mesh position={[0, (bedplateY + 0.09 + (-0.22)) / 2, 0]} material={castIronMaterial} castShadow>
          <boxGeometry args={[0.65, Math.abs(bedplateY) - 0.22, 0.22]} />
        </mesh>

        {/* Split Bearing Cap around shaft */}
        <mesh position={[0, 0, 0]} rotation={[Math.PI / 2, 0, 0]} material={castIronMaterial} castShadow>
          <cylinderGeometry args={[0.22, 0.22, 0.20, 24]} />
        </mesh>

        {/* Bronze Bearing Bushing Sleeve */}
        <mesh position={[0, 0, 0]} rotation={[Math.PI / 2, 0, 0]} material={brassBushingMaterial}>
          <cylinderGeometry args={[0.10, 0.10, 0.22, 24]} />
        </mesh>

        {/* Hex Bolts */}
        <mesh position={[0.22, 0.05, 0]} material={bearingSteelMaterial}>
          <boxGeometry args={[0.05, 0.12, 0.05]} />
        </mesh>
        <mesh position={[-0.22, 0.05, 0]} material={bearingSteelMaterial}>
          <boxGeometry args={[0.05, 0.12, 0.05]} />
        </mesh>

        {/* Oiler Fitting */}
        <mesh position={[0, 0.26, 0]} material={brassBushingMaterial}>
          <cylinderGeometry args={[0.025, 0.02, 0.08, 12]} />
        </mesh>
      </group>

      {/* ================= STATOR PROTECTIVE CANOPY (Shown in X-Ray or Housing toggle) ================= */}
      {(showHousing || isXRayMode) && (
        <group position={[0, explodeY, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} material={casingMaterial} castShadow receiveShadow>
            <cylinderGeometry
              args={[
                1.45,
                1.45,
                coilLength * 0.95,
                32,
                1,
                true,
                0,
                Math.PI
              ]}
            />
          </mesh>
        </group>
      )}
    </group>
  );
};
