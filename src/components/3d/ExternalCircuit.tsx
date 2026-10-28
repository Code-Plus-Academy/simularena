'use client';

import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useSimulation } from '@/context/SimulationContext';
import { Text } from '@react-three/drei';

interface ExternalCircuitProps {
  baseZPosition?: number;
  explodedOffset?: number;
}

export const ExternalCircuit: React.FC<ExternalCircuitProps> = ({
  baseZPosition = -1.5,
  explodedOffset = 0,
}) => {
  const { config, engine } = useSimulation();
  const { loadResistance, showBulb, showGalvanometer, wireframeMode, collectorType, theme } = config;

  const needleRef = useRef<THREE.Group>(null);
  const filamentMaterialRef = useRef<THREE.MeshStandardMaterial>(null);
  const bulbLightRef = useRef<THREE.PointLight>(null);
  const instTextRef = useRef<any>(null);
  const rmsTextRef = useRef<any>(null);
  const peakTextRef = useRef<any>(null);

  const isDC = collectorType === 'splitRing';
  const isLight = theme === 'light';

  // Position the dedicated instrument console safely to the SIDE (+X = 1.95, Z = -0.95)
  // This ensures 100% clear line of sight to the central coil, rotor, pole shoes, and shaft!
  const benchPosition: [number, number, number] = [1.95, -0.75, baseZPosition + 0.65];

  // Dynamic 60 FPS animation of voltmeter needle, digital OLED telemetry, and incandescent filament
  useFrame(() => {
    const state = engine.getState();
    const peakV = Math.max(1.0, state.peakEMF);
    let instV = state.terminalVoltage;
    if (isDC) instV = Math.abs(instV);

    // 1. Deflect Analog Meter Needle:
    // Scale normalized from -1.0 (left) to +1.0 (right) for AC, or 0.0 to 1.0 for DC
    if (needleRef.current) {
      let normDeflection = 0;
      if (isDC) {
        normDeflection = Math.min(1.0, Math.max(0.0, instV / peakV)) * 2.0 - 1.0;
      } else {
        normDeflection = Math.min(1.0, Math.max(-1.0, instV / peakV));
      }
      // Maximum needle deflection angle = ±42 degrees (0.73 rad)
      const targetAngle = -normDeflection * (Math.PI * 0.23);
      needleRef.current.rotation.z = THREE.MathUtils.lerp(needleRef.current.rotation.z, targetAngle, 0.25);
    }

    // 2. Update Live Digital Readouts on the 3D Meter Face:
    if (instTextRef.current) {
      instTextRef.current.text = `${instV >= 0 ? '+' : ''}${instV.toFixed(1)} V`;
    }
    if (rmsTextRef.current) {
      rmsTextRef.current.text = `RMS: ${state.rmsVoltage.toFixed(1)}V`;
    }
    if (peakTextRef.current) {
      peakTextRef.current.text = `PK: ${state.peakEMF.toFixed(1)}V`;
    }

    // 3. Physical Incandescent Load Lamp:
    // Brightness derives STRICTLY from actual delivered electrical power P(t) = V(t) * I(t)
    if (filamentMaterialRef.current && bulbLightRef.current) {
      const avgP = Math.max(0.1, state.averageLoadPower);
      // Normalized power ratio with smooth gamma response
      const normPower = Math.min(1.0, Math.max(0.0, state.loadPower / (avgP * 1.8)));
      const gammaPower = Math.pow(normPower, 1.45);

      const targetEmissive = state.isGenerating && loadResistance < 9999 ? 0.08 + gammaPower * 3.8 : 0.02;
      const targetLightIntensity = state.isGenerating && loadResistance < 9999 ? gammaPower * 2.8 : 0.0;

      filamentMaterialRef.current.emissiveIntensity = THREE.MathUtils.lerp(
        filamentMaterialRef.current.emissiveIntensity,
        targetEmissive,
        0.28
      );
      bulbLightRef.current.intensity = THREE.MathUtils.lerp(
        bulbLightRef.current.intensity,
        targetLightIntensity,
        0.28
      );
    }
  });

  // Heavy flexible copper cables from carbon brushes to the side instrument bench
  const wireGeometries = useMemo(() => {
    // Wire 1: Positive terminal (+ Red cable)
    const p1_start = new THREE.Vector3(0.42, -0.05, baseZPosition + 0.15);
    const p1_sag1 = new THREE.Vector3(0.85, -1.05, baseZPosition + 0.25);
    const p1_sag2 = new THREE.Vector3(1.45, -1.15, baseZPosition + 0.45);
    const p1_end = new THREE.Vector3(1.72, -0.55, baseZPosition + 0.55);
    const curve1 = new THREE.CatmullRomCurve3([p1_start, p1_sag1, p1_sag2, p1_end]);
    const geo1 = new THREE.TubeGeometry(curve1, 36, 0.018, 8, false);

    // Wire 2: Negative terminal (- Blue cable)
    const p2_start = new THREE.Vector3(-0.42, -0.05, baseZPosition - 0.15);
    const p2_sag1 = new THREE.Vector3(0.15, -1.25, baseZPosition - 0.2);
    const p2_sag2 = new THREE.Vector3(1.25, -1.2, baseZPosition + 0.3);
    const p2_end = new THREE.Vector3(1.72, -0.55, baseZPosition + 0.75);
    const curve2 = new THREE.CatmullRomCurve3([p2_start, p2_sag1, p2_sag2, p2_end]);
    const geo2 = new THREE.TubeGeometry(curve2, 36, 0.018, 8, false);

    return { geo1, geo2 };
  }, [baseZPosition]);

  return (
    <group position={[0, -explodedOffset * 0.35, 0]}>
      {/* Heavy Insulated High-Voltage Output Wires */}
      <mesh
        geometry={wireGeometries.geo1}
        castShadow
        userData={{ componentId: 'wires', label: 'Output Conductors (+)', sublabel: 'High-current copper cable' }}
      >
        <meshStandardMaterial color="#e03131" roughness={0.35} metalness={0.15} wireframe={wireframeMode} />
      </mesh>
      <mesh
        geometry={wireGeometries.geo2}
        castShadow
        userData={{ componentId: 'wires', label: 'Output Conductors (-)', sublabel: 'High-current copper cable' }}
      >
        <meshStandardMaterial color="#1971c2" roughness={0.35} metalness={0.15} wireframe={wireframeMode} />
      </mesh>

      {/* ================= DEDICATED SIDE INSTRUMENT STATION ================= */}
      {/* Angled at -28° toward the primary front-right camera perspective */}
      <group
        position={benchPosition}
        rotation={[0.12, -0.48, 0]}
        userData={{ componentId: 'meter', label: 'Precision Voltmeter & Load Bench', sublabel: 'Analog Dial + Digital RMS' }}
      >
        {/* Heavy Pedestal Stand Base */}
        <mesh position={[0, -0.45, 0]} receiveShadow castShadow>
          <cylinderGeometry args={[0.32, 0.36, 0.45, 24]} />
          <meshStandardMaterial color={isLight ? '#94a3b8' : '#1e293b'} roughness={0.6} metalness={0.4} />
        </mesh>
        <mesh position={[0, -0.2, 0]} castShadow>
          <cylinderGeometry args={[0.08, 0.08, 0.25, 16]} />
          <meshStandardMaterial color="#475569" roughness={0.4} metalness={0.8} />
        </mesh>

        {/* Angled Instrument Console Chassis */}
        <mesh position={[0, 0.05, 0]} receiveShadow castShadow>
          <boxGeometry args={[1.15, 0.52, 0.48]} />
          <meshStandardMaterial color={isLight ? '#f1f5f9' : '#0f172a'} roughness={0.4} metalness={0.3} />
        </mesh>
        <mesh position={[0, 0.32, 0]} receiveShadow castShadow>
          <boxGeometry args={[1.18, 0.04, 0.52]} />
          <meshStandardMaterial color="#334155" roughness={0.5} metalness={0.5} />
        </mesh>

        {/* Binding Post Terminals */}
        <mesh position={[-0.24, 0.36, 0.16]} castShadow>
          <cylinderGeometry args={[0.035, 0.035, 0.08, 16]} />
          <meshStandardMaterial color="#ef4444" roughness={0.25} metalness={0.7} />
        </mesh>
        <mesh position={[-0.24, 0.36, -0.04]} castShadow>
          <cylinderGeometry args={[0.035, 0.035, 0.08, 16]} />
          <meshStandardMaterial color="#3b82f6" roughness={0.25} metalness={0.7} />
        </mesh>

        {/* ================= 1. DUAL ANALOG PRECISION VOLTMETER ================= */}
        {showGalvanometer && (
          <group position={[-0.15, 0.06, 0.25]}>
            {/* Meter Bezel & Housing */}
            <mesh castShadow receiveShadow>
              <boxGeometry args={[0.62, 0.38, 0.06]} />
              <meshStandardMaterial color="#1e293b" roughness={0.3} metalness={0.7} />
            </mesh>

            {/* Dial Face Plate */}
            <mesh position={[0, 0.02, 0.032]}>
              <planeGeometry args={[0.56, 0.32]} />
              <meshBasicMaterial color={isLight ? '#f8fafc' : '#090d16'} />
            </mesh>

            {/* Dial Scale Markings */}
            <Text position={[0, 0.12, 0.035]} fontSize={0.038} color={isLight ? '#0f172a' : '#f8fafc'} anchorX="center">
              {isDC ? '0' : '0 V'}
            </Text>
            <Text position={[-0.2, 0.08, 0.035]} fontSize={0.032} color="#ef4444" anchorX="center">
              {isDC ? '0' : '-V'}
            </Text>
            <Text position={[0.2, 0.08, 0.035]} fontSize={0.032} color="#3b82f6" anchorX="center">
              +V
            </Text>
            <Text position={[0, -0.09, 0.035]} fontSize={0.026} color="#64748b" anchorX="center">
              VOLTMETER {isDC ? '(DC RECTIFIED)' : '(AC SINUSOID)'}
            </Text>

            {/* Live Instantaneous Digital Readout Tag */}
            <Text
              ref={instTextRef}
              position={[0, -0.02, 0.036]}
              fontSize={0.045}
              color="#f59e0b"
              anchorX="center"
            >
              0.0 V
            </Text>

            {/* Secondary Peak & RMS indicators */}
            <Text
              ref={rmsTextRef}
              position={[-0.15, -0.12, 0.035]}
              fontSize={0.024}
              color="#10b981"
              anchorX="center"
            >
              RMS: 0.0V
            </Text>
            <Text
              ref={peakTextRef}
              position={[0.15, -0.12, 0.035]}
              fontSize={0.024}
              color="#06b6d4"
              anchorX="center"
            >
              PK: 0.0V
            </Text>

            {/* Pivot Center Hub */}
            <mesh position={[0, -0.05, 0.038]}>
              <cylinderGeometry args={[0.016, 0.016, 0.016, 16]} />
              <meshStandardMaterial color="#d97706" metalness={0.9} roughness={0.2} />
            </mesh>

            {/* Rotating Analog Needle Indicator */}
            <group ref={needleRef} position={[0, -0.05, 0.042]}>
              <mesh position={[0, 0.08, 0]} castShadow>
                <boxGeometry args={[0.007, 0.165, 0.002]} />
                <meshBasicMaterial color="#ef4444" />
              </mesh>
            </group>
          </group>
        )}

        {/* ================= 2. PHYSICAL LOAD LIGHT BULB ================= */}
        {showBulb && (
          <group position={[0.34, 0.38, 0.05]}>
            {/* Ceramic Socket Base */}
            <mesh castShadow>
              <cylinderGeometry args={[0.11, 0.13, 0.14, 24]} />
              <meshStandardMaterial color="#475569" roughness={0.5} metalness={0.3} />
            </mesh>

            {/* Glass Bulb Dome */}
            <mesh position={[0, 0.16, 0]}>
              <sphereGeometry args={[0.14, 24, 24]} />
              <meshPhysicalMaterial
                color="#ffffff"
                transmission={0.94}
                opacity={1}
                transparent
                roughness={0.04}
                ior={1.5}
                thickness={0.04}
              />
            </mesh>

            {/* Physically Reactive Coiled Tungsten Filament */}
            <mesh position={[0, 0.14, 0]}>
              <torusGeometry args={[0.038, 0.009, 8, 24, Math.PI]} />
              <meshStandardMaterial
                ref={filamentMaterialRef}
                color="#ffedd5"
                emissive="#ff922b"
                emissiveIntensity={0.05}
                roughness={0.15}
              />
            </mesh>

            {/* Emitted Physical Glow Point Light */}
            <pointLight
              ref={bulbLightRef}
              position={[0, 0.16, 0]}
              color="#ffc078"
              intensity={0.0}
              distance={4.2}
              decay={2}
            />

            <Text position={[0, -0.12, 0.16]} fontSize={0.032} color={isLight ? '#475569' : '#cbd5e1'} anchorX="center">
              LOAD: {loadResistance >= 9999 ? 'OPEN' : `${loadResistance} Ω`}
            </Text>
          </group>
        )}
      </group>
    </group>
  );
};
