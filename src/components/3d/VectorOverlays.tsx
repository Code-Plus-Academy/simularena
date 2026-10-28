'use client';

import React, { useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useSimulation } from '@/context/SimulationContext';
import { Text } from '@react-three/drei';

interface VectorOverlaysProps {
  explodedOffset?: number;
}

export const VectorOverlays: React.FC<VectorOverlaysProps> = ({ explodedOffset = 0 }) => {
  const { config, engine } = useSimulation();
  const { showVectors, coilWidth, coilLength, visualizationMode, focusMode } = config;

  const velGroupRef = useRef<THREE.Group>(null);

  const isVisible =
    (showVectors ||
      visualizationMode === 'electromagnetic' ||
      visualizationMode === 'complete' ||
      focusMode === 'emf' ||
      focusMode === 'flux') &&
    explodedOffset < 0.7;

  useFrame(() => {
    if (!isVisible) return;
    const state = engine.getState();
    if (velGroupRef.current) {
      velGroupRef.current.rotation.z = state.rotorAngle;
    }
  });

  if (!isVisible) return null;

  const halfW = (coilWidth * 1.0) / 2;

  return (
    <group position={[0, 0, 0]}>
      {/* ================= STATIONARY MAGNETIC FIELD VECTOR B ================= */}
      <group position={[0, 1.45, 0]}>
        <mesh position={[0, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.02, 0.02, 1.8, 16]} />
          <meshBasicMaterial color="#38d9a9" />
        </mesh>
        <mesh position={[-0.95, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <coneGeometry args={[0.07, 0.2, 16]} />
          <meshBasicMaterial color="#38d9a9" />
        </mesh>
        <Text position={[0, 0.2, 0]} fontSize={0.14} color="#38d9a9" anchorX="center">
          Field Vector B (N → S)
        </Text>
      </group>

      {/* ================= ROTATING VECTORS (Attached to Coil) ================= */}
      <group ref={velGroupRef}>
        {/* Conductor Side A */}
        <group position={[halfW, 0, 0]}>
          {/* Velocity arrow v */}
          <mesh position={[0, 0.35, 0]}>
            <cylinderGeometry args={[0.018, 0.018, 0.7, 16]} />
            <meshBasicMaterial color="#ffd43b" />
          </mesh>
          <mesh position={[0, 0.75, 0]}>
            <coneGeometry args={[0.06, 0.16, 16]} />
            <meshBasicMaterial color="#ffd43b" />
          </mesh>
          <Text position={[0.2, 0.5, 0]} fontSize={0.12} color="#ffd43b" anchorX="left">
            Velocity v
          </Text>

          {/* Induced EMF Vector along Z conductor */}
          <mesh position={[0, 0, 0.4]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.02, 0.02, 0.8, 16]} />
            <meshBasicMaterial color="#ff922b" />
          </mesh>
          <mesh position={[0, 0, 0.85]} rotation={[-Math.PI / 2, 0, 0]}>
            <coneGeometry args={[0.06, 0.16, 16]} />
            <meshBasicMaterial color="#ff922b" />
          </mesh>
          <Text position={[0, -0.15, 0.5]} fontSize={0.11} color="#ff922b" anchorX="center">
            Induced EMF
          </Text>
        </group>

        {/* Conductor Side B */}
        <group position={[-halfW, 0, 0]}>
          <mesh position={[0, -0.35, 0]}>
            <cylinderGeometry args={[0.018, 0.018, 0.7, 16]} />
            <meshBasicMaterial color="#ffd43b" />
          </mesh>
          <mesh position={[0, -0.75, 0]} rotation={[Math.PI, 0, 0]}>
            <coneGeometry args={[0.06, 0.16, 16]} />
            <meshBasicMaterial color="#ffd43b" />
          </mesh>
          <Text position={[-0.2, -0.5, 0]} fontSize={0.12} color="#ffd43b" anchorX="right">
            Velocity v
          </Text>

          <mesh position={[0, 0, -0.4]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.02, 0.02, 0.8, 16]} />
            <meshBasicMaterial color="#ff922b" />
          </mesh>
          <mesh position={[0, 0, -0.85]} rotation={[Math.PI / 2, 0, 0]}>
            <coneGeometry args={[0.06, 0.16, 16]} />
            <meshBasicMaterial color="#ff922b" />
          </mesh>
        </group>

        {/* Coil Surface Normal Vector n */}
        <group position={[0, 0, coilLength / 2 + 0.1]}>
          <mesh position={[0, 0.35, 0]}>
            <cylinderGeometry args={[0.014, 0.014, 0.7, 16]} />
            <meshBasicMaterial color="#a5d8ff" />
          </mesh>
          <mesh position={[0, 0.75, 0]}>
            <coneGeometry args={[0.05, 0.15, 16]} />
            <meshBasicMaterial color="#a5d8ff" />
          </mesh>
          <Text position={[0, 0.9, 0]} fontSize={0.11} color="#a5d8ff" anchorX="center">
            Coil Normal n
          </Text>
        </group>
      </group>
    </group>
  );
};
