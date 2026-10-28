'use client';

import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useSimulation } from '@/context/SimulationContext';
import { createMagneticFieldMaterial } from './shaders/magneticFieldShader';

interface MagneticFieldLinesProps {
  explodedOffset?: number;
}

export const MagneticFieldLines: React.FC<MagneticFieldLinesProps> = ({ explodedOffset = 0 }) => {
  const { config } = useSimulation();
  const {
    showMagneticField,
    fieldQualityLevel,
    magnetStrengthB,
    coilWidth,
    coilLength,
    airGapMM,
    magnetWidth,
    magnetHeight,
    magnetDepth,
    poleCount,
    focusMode,
    isEducationalView,
  } = config;

  const shaderMaterialRef = useRef<THREE.ShaderMaterial | null>(null);

  const isVisible = (showMagneticField || focusMode === 'magnetic' || focusMode === 'flux') &&
    fieldQualityLevel !== 'off' &&
    explodedOffset < 0.85;

  const shaderMaterial = useMemo(() => {
    const mat = createMagneticFieldMaterial(magnetStrengthB);
    shaderMaterialRef.current = mat;
    return mat;
  }, [magnetStrengthB]);

  useFrame((_, delta) => {
    if (shaderMaterialRef.current && isVisible) {
      shaderMaterialRef.current.uniforms.uTime.value += delta;
      shaderMaterialRef.current.uniforms.uFieldStrength.value = magnetStrengthB;
    }
  });

  const lineGeometries = useMemo(() => {
    if (!isVisible) return [];

    const educationalGapOffset = isEducationalView ? 0.30 : 0.0;
    const gapUnits = Math.max(0.18, airGapMM * 0.02) + educationalGapOffset + (explodedOffset * 1.5);
    const halfCoilW = coilWidth / 2;
    const geometries: THREE.BufferGeometry[] = [];

    // Quality levels determine streamline density:
    let gridCount = 5;
    if (fieldQualityLevel === 'simple') gridCount = 3;
    else if (fieldQualityLevel === 'detailed') gridCount = 6;
    else if (fieldQualityLevel === 'cinematic') gridCount = 8;

    if (poleCount === 2) {
      // 1. Direct Air-Gap Streamlines (North +X -> Rotor -> South -X)
      const northX = halfCoilW + gapUnits;
      const southX = -halfCoilW - gapUnits;
      const yHalfSpan = Math.min(0.42, magnetHeight * 0.28);
      const zHalfSpan = Math.min(0.58, magnetDepth * 0.40);

      for (let iy = 0; iy < gridCount; iy++) {
        const yFrac = iy / (gridCount - 1);
        const yPos = -yHalfSpan + yFrac * (2 * yHalfSpan);

        for (let iz = 0; iz < gridCount; iz++) {
          const zFrac = iz / (gridCount - 1);
          const zPos = -zHalfSpan + zFrac * (2 * zHalfSpan);

          const radialDist = Math.sqrt(Math.pow(yPos / yHalfSpan, 2) + Math.pow(zPos / zHalfSpan, 2));
          const bulge = radialDist * 0.28;

          const pStart = new THREE.Vector3(northX, yPos, zPos);
          const pMid = new THREE.Vector3(0, yPos * (1.0 + bulge * 0.22), zPos * (1.0 + bulge * 0.22));
          const pEnd = new THREE.Vector3(southX, yPos, zPos);

          const curve = new THREE.QuadraticBezierCurve3(pStart, pMid, pEnd);
          const tubeGeo = new THREE.TubeGeometry(
            curve,
            28,
            0.012 + (magnetStrengthB * 0.004),
            6,
            false
          );
          geometries.push(tubeGeo);
        }
      }

      // 2. Realistic 3D Dipole Fringe & Return Loops (Iron-filing loops curving outward from North to South)
      // Generates concentric 3D toroidal streamlines wrapping around the generator
      const outerLoopAngles = fieldQualityLevel === 'simple' ? 8 : (fieldQualityLevel === 'detailed' ? 12 : 16);
      const outerTiers = fieldQualityLevel === 'simple' ? 2 : (fieldQualityLevel === 'detailed' ? 3 : 4);

      for (let t = 0; t < outerTiers; t++) {
        const tierRatio = (t + 1) / outerTiers; // 0.25 to 1.0
        const loopRadius = 0.95 + tierRatio * 1.55; // 1.3 to 2.5
        const launchX = northX + tierRatio * 0.35;
        const returnX = southX - tierRatio * 0.35;

        for (let a = 0; a < outerLoopAngles; a++) {
          const phi = (a / outerLoopAngles) * Math.PI * 2;
          const cosP = Math.cos(phi);
          const sinP = Math.sin(phi);

          // Dipole curve points from North pole face, bulging outward in 3D, returning to South
          const p0 = new THREE.Vector3(launchX, yHalfSpan * 0.8 * sinP, zHalfSpan * 0.8 * cosP);
          const p1 = new THREE.Vector3(launchX + 0.35 * loopRadius, loopRadius * 0.75 * sinP, loopRadius * 0.75 * cosP);
          const pApex = new THREE.Vector3(0, loopRadius * sinP, loopRadius * cosP);
          const p3 = new THREE.Vector3(returnX - 0.35 * loopRadius, loopRadius * 0.75 * sinP, loopRadius * 0.75 * cosP);
          const p4 = new THREE.Vector3(returnX, yHalfSpan * 0.8 * sinP, zHalfSpan * 0.8 * cosP);

          const curve = new THREE.CatmullRomCurve3([p0, p1, pApex, p3, p4]);
          const tubeGeo = new THREE.TubeGeometry(
            curve,
            36,
            0.008 + (magnetStrengthB * 0.003),
            5,
            false
          );
          geometries.push(tubeGeo);
        }
      }
    } else {
      // Multi-Pole: Streamlines curving between adjacent North and South salient poles
      const poleSpanAngle = (2 * Math.PI) / poleCount;
      const radius = halfCoilW + gapUnits + 0.2;

      for (let i = 0; i < poleCount; i += 2) {
        // From North (i) to adjacent South (i + 1)
        const angleN = i * poleSpanAngle;
        const angleS = (i + 1) * poleSpanAngle;

        for (let iz = 0; iz < Math.min(4, gridCount); iz++) {
          const zPos = -coilLength * 0.35 + (iz / Math.max(1, gridCount - 1)) * (coilLength * 0.7);

          const pN = new THREE.Vector3(Math.cos(angleN) * radius, Math.sin(angleN) * radius, zPos);
          const pMid = new THREE.Vector3(
            Math.cos((angleN + angleS) / 2) * (radius * 0.8),
            Math.sin((angleN + angleS) / 2) * (radius * 0.8),
            zPos
          );
          const pS = new THREE.Vector3(Math.cos(angleS) * radius, Math.sin(angleS) * radius, zPos);

          const curve = new THREE.QuadraticBezierCurve3(pN, pMid, pS);
          const tubeGeo = new THREE.TubeGeometry(curve, 24, 0.012, 6, false);
          geometries.push(tubeGeo);

          // Outer fringe arc for multi-pole
          const pMidOuter = new THREE.Vector3(
            Math.cos((angleN + angleS) / 2) * (radius * 1.35),
            Math.sin((angleN + angleS) / 2) * (radius * 1.35),
            zPos
          );
          const outerCurve = new THREE.QuadraticBezierCurve3(pN, pMidOuter, pS);
          const outerTubeGeo = new THREE.TubeGeometry(outerCurve, 28, 0.009, 5, false);
          geometries.push(outerTubeGeo);
        }
      }
    }

    return geometries;
  }, [isVisible, fieldQualityLevel, poleCount, coilWidth, coilLength, airGapMM, magnetHeight, magnetDepth, magnetStrengthB]);

  if (!isVisible || lineGeometries.length === 0) return null;

  return (
    <group>
      {lineGeometries.map((geo, idx) => (
        <mesh key={idx} geometry={geo} material={shaderMaterial} />
      ))}
    </group>
  );
};
