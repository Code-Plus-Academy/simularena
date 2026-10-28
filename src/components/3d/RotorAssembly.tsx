'use client';

import React, { useRef, useMemo } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useSimulation } from '@/context/SimulationContext';
import { ArmatureCoil } from './ArmatureCoil';

interface RotorAssemblyProps {
  explodedOffset?: number;
}

export const RotorAssembly: React.FC<RotorAssemblyProps> = ({ explodedOffset = 0 }) => {
  const groupRef = useRef<THREE.Group>(null);
  const { engine, config, setInspectedComponent } = useSimulation();
  const {
    coilLength,
    coilWidth,
    wireframeMode,
    inspectedComponent,
    showShaft = true,
    showRotorCore = true,
    activeSection,
  } = config;

  const isSelected = inspectedComponent === 'rotor' || inspectedComponent === 'shaft';

  // Machined steel shaft material with subtle surface sheen
  const shaftMaterial = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: '#cbd5e1',
      roughness: 0.18,
      metalness: 0.95,
      wireframe: wireframeMode,
      emissive: isSelected ? '#60a5fa' : '#000000',
      emissiveIntensity: isSelected ? 0.35 : 0.0,
    });
  }, [wireframeMode, isSelected]);

  // Laminated silicon-steel armature core material
  const coreMaterial = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: '#334155',
      roughness: 0.5,
      metalness: 0.8,
      wireframe: wireframeMode,
      emissive: isSelected ? '#3b82f6' : '#000000',
      emissiveIntensity: isSelected ? 0.25 : 0.0,
    });
  }, [wireframeMode, isSelected]);

  // Synchronize rotation every single frame directly from physical simulation engine
  useFrame((_, delta) => {
    engine.step(delta);

    if (groupRef.current) {
      const state = engine.getState();
      groupRef.current.rotation.z = state.rotorAngle;
    }
  });

  const shaftRadius = 0.085;
  const shaftLength = coilLength + 3.4;
  const coreRadius = Math.max(0.18, (coilWidth / 2) * 0.45);
  const coreLength = coilLength * 0.85;

  return (
    <group
      ref={groupRef}
      position={[0, explodedOffset * 0.8, 0]}
      onClick={(e) => {
        e.stopPropagation();
        setInspectedComponent('rotor');
      }}
    >
      {/* ================= CENTRAL MACHINED DRIVE SHAFT ================= */}
      {showShaft && (
        <>
          <mesh
            position={[0, 0, -0.3]}
            rotation={[Math.PI / 2, 0, 0]}
            material={shaftMaterial}
            userData={{
              componentId: 'shaft',
              label: 'Drive Shaft',
              sublabel: `Ø${(shaftRadius * 200).toFixed(0)}mm Machined Steel`,
            }}
            castShadow
            receiveShadow
          >
            <cylinderGeometry args={[shaftRadius, shaftRadius, shaftLength, 32]} />
          </mesh>

          {/* ================= INDUSTRIAL STEPPED V-GROOVE DRIVE PULLEY (Z ~ +2.05) ================= */}
          <group
            position={[0, 0, coilLength / 2 + 1.15]}
            userData={{
              componentId: 'shaft',
              label: 'Drive Pulley & Hub',
              sublabel: 'Stepped V-Groove Crown',
            }}
          >
            {/* Hub collar clamped to shaft */}
            <mesh rotation={[Math.PI / 2, 0, 0]} material={shaftMaterial} castShadow>
              <cylinderGeometry args={[0.13, 0.13, 0.18, 32]} />
            </mesh>

            {/* Front pulley flange */}
            <mesh position={[0, 0, 0.06]} rotation={[Math.PI / 2, 0, 0]} material={shaftMaterial} castShadow>
              <cylinderGeometry args={[0.27, 0.27, 0.02, 32]} />
            </mesh>

            {/* V-Groove belt running crown */}
            <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
              <cylinderGeometry args={[0.22, 0.22, 0.10, 32]} />
              <meshStandardMaterial color="#475569" roughness={0.4} metalness={0.8} />
            </mesh>

            {/* Rear pulley flange */}
            <mesh position={[0, 0, -0.06]} rotation={[Math.PI / 2, 0, 0]} material={shaftMaterial} castShadow>
              <cylinderGeometry args={[0.27, 0.27, 0.02, 32]} />
            </mesh>

            {/* Keyway lock pin / set screw */}
            <mesh position={[0, 0.11, 0.02]}>
              <boxGeometry args={[0.025, 0.04, 0.08]} />
              <meshStandardMaterial color="#94a3b8" roughness={0.2} metalness={0.9} />
            </mesh>

            {/* High-visibility radial rotation witness mark for educational visual verification */}
            <mesh position={[0, 0.20, 0.071]}>
              <boxGeometry args={[0.025, 0.08, 0.005]} />
              <meshStandardMaterial color="#f59e0b" roughness={0.3} metalness={0.2} />
            </mesh>

            {/* Section Highlight for Pulley */}
            {activeSection === 'rotor-pulley' && (
              <mesh position={[0, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.31, 0.02, 16, 32]} />
                <meshStandardMaterial color="#10b981" emissive="#10b981" emissiveIntensity={0.8} />
              </mesh>
            )}
          </group>
        </>
      )}

      {/* ================= LAMINATED ARMATURE CORE WITH WINDING SLOTS ================= */}
      {showRotorCore && (
        <group
          position={[0, 0, 0]}
          userData={{
            componentId: 'rotor',
            label: 'Laminated Armature Core',
            sublabel: `Silicon-Steel Core (${(coreLength * 100).toFixed(0)}cm)`,
          }}
        >
          {/* Main cylindrical core body */}
          <mesh rotation={[Math.PI / 2, 0, 0]} material={coreMaterial} castShadow receiveShadow>
            <cylinderGeometry args={[coreRadius, coreRadius, coreLength, 32]} />
          </mesh>

          {/* Laminated slots & former ribs */}
          <mesh position={[0, coreRadius * 0.9, 0]} material={coreMaterial} castShadow>
            <boxGeometry args={[coreRadius * 0.6, 0.04, coreLength]} />
          </mesh>
          <mesh position={[0, -coreRadius * 0.9, 0]} material={coreMaterial} castShadow>
            <boxGeometry args={[coreRadius * 0.6, 0.04, coreLength]} />
          </mesh>

          {/* Section Highlight for Armature Core */}
          {activeSection === 'rotor-core' && (
            <mesh position={[0, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[coreRadius + 0.05, 0.02, 16, 32]} />
              <meshStandardMaterial color="#3b82f6" emissive="#3b82f6" emissiveIntensity={0.8} />
            </mesh>
          )}
        </group>
      )}

      {/* ================= ARMATURE COIL ================= */}
      <ArmatureCoil explodedOffset={explodedOffset * 0.2} />
    </group>
  );
};
