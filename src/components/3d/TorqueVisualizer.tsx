'use client';

import React, { useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useSimulation } from '@/context/SimulationContext';
import { Text } from '@react-three/drei';

interface TorqueVisualizerProps {
  explodedOffset?: number;
}

export const TorqueVisualizer: React.FC<TorqueVisualizerProps> = ({ explodedOffset = 0 }) => {
  const { config, engine } = useSimulation();
  const { showTorqueVectors, focusMode, coilLength } = config;

  const driveTorqueRef = useRef<THREE.Group>(null);
  const counterTorqueRef = useRef<THREE.Group>(null);
  const counterMeshRef = useRef<THREE.Mesh>(null);

  const isVisible = (showTorqueVectors || focusMode === 'torque' || focusMode === 'energy') && explodedOffset < 0.65;

  useFrame(() => {
    if (!isVisible) return;
    const state = engine.getState();

    // Scale counter-torque indicator with instantaneous counterTorque
    if (counterMeshRef.current && counterTorqueRef.current) {
      if (state.isTorqueStationary) {
        counterTorqueRef.current.visible = false;
      } else {
        counterTorqueRef.current.visible = true;
        const normTorque = Math.min(2.5, Math.max(0.2, (state.counterTorque / Math.max(0.1, state.averageCounterTorque)) * 1.0));
        counterMeshRef.current.scale.set(normTorque, normTorque, normTorque);
      }
    }
  });

  if (!isVisible) return null;

  const zPos = coilLength / 2 + 1.1;

  return (
    <group position={[0, 0, zPos]}>
      {/* ================= 1. DRIVE TORQUE (Green Arrow, Rotation Direction) ================= */}
      <group ref={driveTorqueRef} position={[0, 0, 0.15]}>
        {/* Curving green torus segment */}
        <mesh rotation={[0, 0, 0]}>
          <torusGeometry args={[0.42, 0.024, 12, 32, Math.PI * 0.75]} />
          <meshBasicMaterial color="#22c55e" />
        </mesh>
        {/* Arrowhead */}
        <mesh position={[0.42, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
          <coneGeometry args={[0.06, 0.14, 16]} />
          <meshBasicMaterial color="#22c55e" />
        </mesh>
        <Text position={[0, 0.55, 0]} fontSize={0.11} color="#22c55e" anchorX="center">
          Drive Torque (Prime Mover)
        </Text>
      </group>

      {/* ================= 2. LENZ COUNTER-TORQUE (Red Arrow, Opposing Direction) ================= */}
      <group ref={counterTorqueRef} position={[0, 0, -0.05]}>
        <mesh ref={counterMeshRef} rotation={[0, 0, Math.PI]}>
          <torusGeometry args={[0.34, 0.026, 12, 32, Math.PI * 0.75]} />
          <meshBasicMaterial color="#ef4444" />
        </mesh>
        {/* Arrowhead pointing counter to rotation */}
        <mesh position={[-0.34, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <coneGeometry args={[0.065, 0.15, 16]} />
          <meshBasicMaterial color="#ef4444" />
        </mesh>
        <Text position={[0, -0.48, 0]} fontSize={0.11} color="#ef4444" anchorX="center">
          Lenz Counter-Torque (Load Opposing)
        </Text>
      </group>
    </group>
  );
};
