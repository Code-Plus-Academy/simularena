'use client';

import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useSimulation } from '@/context/SimulationContext';
import { Text } from '@react-three/drei';

interface EnergyFlowVisualizerProps {
  explodedOffset?: number;
}

export const EnergyFlowVisualizer: React.FC<EnergyFlowVisualizerProps> = ({ explodedOffset = 0 }) => {
  const { config, engine } = useSimulation();
  const { showEnergyFlow, focusMode, coilLength } = config;

  const matRef = useRef<THREE.ShaderMaterial | null>(null);

  const isVisible = (showEnergyFlow || focusMode === 'energy') && explodedOffset < 0.65;

  const energyMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform vec3 uColor;
        varying vec2 vUv;
        void main() {
          float pulse = fract(vUv.x * 6.0 - uTime * 2.0);
          float glow = smoothstep(0.0, 0.3, pulse) * (1.0 - smoothstep(0.3, 0.7, pulse));
          vec3 col = mix(uColor * 0.4, uColor, glow * 1.5);
          gl_FragColor = vec4(col, clamp(0.25 + glow * 0.75, 0.0, 1.0));
        }
      `,
      uniforms: {
        uTime: { value: 0 },
        uColor: { value: new THREE.Color('#38bdf8') },
      },
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
  }, []);

  useFrame((_, delta) => {
    if (energyMaterial) {
      energyMaterial.uniforms.uTime.value += delta;
    }
  });

  // Construct curved pipeline from Drive Shaft -> Rotor -> Collector -> Load Bench
  const pathGeometry = useMemo(() => {
    const p1 = new THREE.Vector3(0, 0.8, coilLength / 2 + 1.2);   // Mechanical Input
    const p2 = new THREE.Vector3(0, 0.9, 0);                      // Air Gap Conversion
    const p3 = new THREE.Vector3(0, 0.6, -coilLength / 2 - 0.8);  // Collector
    const p4 = new THREE.Vector3(0, -0.8, -coilLength / 2 - 1.8); // Load Dissipation

    const curve = new THREE.CatmullRomCurve3([p1, p2, p3, p4]);
    return new THREE.TubeGeometry(curve, 48, 0.02, 8, false);
  }, [coilLength]);

  if (!isVisible) return null;

  return (
    <group>
      <mesh geometry={pathGeometry} material={energyMaterial} />

      {/* Educational Milestones along the flow pipeline */}
      <Text position={[0, 1.1, coilLength / 2 + 1.2]} fontSize={0.1} color="#22c55e" anchorX="center">
        1. Mechanical Input (P_mech)
      </Text>
      <Text position={[0, 1.2, 0]} fontSize={0.1} color="#38bdf8" anchorX="center">
        2. Electromagnetic Conversion
      </Text>
      <Text position={[0, 0.8, -coilLength / 2 - 0.8]} fontSize={0.1} color="#f59e0b" anchorX="center">
        3. Electrical Transfer
      </Text>
      <Text position={[0, -0.6, -coilLength / 2 - 1.8]} fontSize={0.1} color="#ef4444" anchorX="center">
        4. Load Dissipation (P_load)
      </Text>
    </group>
  );
};
