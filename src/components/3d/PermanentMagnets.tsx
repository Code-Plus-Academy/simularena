'use client';

import React, { useMemo } from 'react';
import * as THREE from 'three';
import { useSimulation } from '@/context/SimulationContext';
import { Text } from '@react-three/drei';

interface PermanentMagnetsProps {
  explodedOffset?: number;
}

export const PermanentMagnets: React.FC<PermanentMagnetsProps> = ({ explodedOffset = 0 }) => {
  const { config, setInspectedComponent } = useSimulation();
  const {
    coilWidth,
    coilLength,
    airGapMM,
    magnetWidth,
    magnetHeight,
    magnetDepth,
    magnetStrengthB,
    poleCount,
    wireframeMode,
    showPoles,
    showMagnets = true,
    inspectedComponent,
    isEducationalView,
    focusMode,
  } = config;

  if (showMagnets === false || showPoles === false) return null;

  const isSelected = inspectedComponent === 'magnets';

  // Educational air gap expansion and clear visibility
  const baseGap = Math.max(0.18, airGapMM * 0.02);
  const educationalGapOffset = isEducationalView ? 0.30 : 0.0;
  const gapUnits = baseGap + educationalGapOffset;
  const halfCoilW = coilWidth / 2;
  const rotorRadius = halfCoilW + gapUnits;

  // Proportional machine dimensions
  const poleLength = Math.min(coilLength * 0.75, magnetDepth); // 1.35 vs 1.80 coil length -> coil ends completely exposed!
  const poleHeight = magnetHeight; // 1.45
  const poleWidth = magnetWidth;   // 0.85
  const shoeThickness = 0.11;
  const rOuter = rotorRadius + shoeThickness;

  const isSemiTransparent = isEducationalView || (focusMode === 'emf' || focusMode === 'current');

  // North (Red) & South (Blue) materials
  const northMaterial = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: '#dc2626',
      roughness: 0.32,
      metalness: 0.6,
      wireframe: wireframeMode,
      emissive: isSelected ? '#ef4444' : '#000000',
      emissiveIntensity: isSelected ? 0.35 : 0.0,
      transparent: isSemiTransparent,
      opacity: isSemiTransparent ? 0.90 : 1.0,
    });
  }, [wireframeMode, isSelected, isSemiTransparent]);

  const southMaterial = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: '#2563eb',
      roughness: 0.32,
      metalness: 0.6,
      wireframe: wireframeMode,
      emissive: isSelected ? '#3b82f6' : '#000000',
      emissiveIntensity: isSelected ? 0.35 : 0.0,
      transparent: isSemiTransparent,
      opacity: isSemiTransparent ? 0.90 : 1.0,
    });
  }, [wireframeMode, isSelected, isSemiTransparent]);

  const steelYokeMaterial = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: '#334155',
      roughness: 0.38,
      metalness: 0.85,
      wireframe: wireframeMode,
      transparent: isSemiTransparent,
      opacity: isSemiTransparent ? 0.88 : 1.0,
    });
  }, [wireframeMode, isSemiTransparent]);

  const fieldCoilMaterial = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: '#b45309',
      roughness: 0.35,
      metalness: 0.75,
      wireframe: wireframeMode,
    });
  }, [wireframeMode]);

  // Curved concave pole shoes extruded in Z to frame the cylindrical rotor in the X-Y plane
  const { northShoeGeo, southShoeGeo } = useMemo(() => {
    const arcSteps = 24;
    const halfAngle = Math.PI * 0.20; // 36 degrees half-angle -> 72 degrees total arc (leaves ~108 degrees open at top and bottom!)

    // 1. North Pole Shoe Shape (in X-Y plane, centered at X=0, Y=0)
    const northShape = new THREE.Shape();
    northShape.moveTo(rotorRadius * Math.cos(halfAngle), rotorRadius * Math.sin(halfAngle));
    for (let i = 1; i <= arcSteps; i++) {
      const a = halfAngle - (i / arcSteps) * (2 * halfAngle);
      northShape.lineTo(rotorRadius * Math.cos(a), rotorRadius * Math.sin(a));
    }
    // Flat mounting back against magnet block
    northShape.lineTo(rOuter, -rotorRadius * Math.sin(halfAngle));
    northShape.lineTo(rOuter, rotorRadius * Math.sin(halfAngle));
    northShape.closePath();

    const northGeo = new THREE.ExtrudeGeometry(northShape, {
      depth: poleLength,
      bevelEnabled: true,
      bevelThickness: 0.015,
      bevelSize: 0.015,
      bevelSegments: 2,
    });
    northGeo.translate(0, 0, -poleLength / 2);

    // 2. South Pole Shoe Shape (mirrored on -X)
    const southShape = new THREE.Shape();
    southShape.moveTo(-rotorRadius * Math.cos(halfAngle), rotorRadius * Math.sin(halfAngle));
    for (let i = 1; i <= arcSteps; i++) {
      const a = halfAngle - (i / arcSteps) * (2 * halfAngle);
      southShape.lineTo(-rotorRadius * Math.cos(a), rotorRadius * Math.sin(a));
    }
    southShape.lineTo(-rOuter, -rotorRadius * Math.sin(halfAngle));
    southShape.lineTo(-rOuter, rotorRadius * Math.sin(halfAngle));
    southShape.closePath();

    const southGeo = new THREE.ExtrudeGeometry(southShape, {
      depth: poleLength,
      bevelEnabled: true,
      bevelThickness: 0.015,
      bevelSize: 0.015,
      bevelSegments: 2,
    });
    southGeo.translate(0, 0, -poleLength / 2);

    return { northShoeGeo: northGeo, southShoeGeo: southGeo };
  }, [rotorRadius, rOuter, poleLength]);

  // Handle Multi-Pole vs Two-Pole Geometry
  const multiPoleElements = useMemo(() => {
    if (poleCount === 2) return null;

    const elements = [];
    const poleSpanAngle = (2 * Math.PI) / poleCount;
    const shoeAngle = poleSpanAngle * 0.52; // leaves 48% circumference open between poles!
    const radialPoleDist = rotorRadius + (poleWidth * 0.45);

    for (let i = 0; i < poleCount; i++) {
      const angle = i * poleSpanAngle;
      const isNorth = i % 2 === 0;
      const explodeDist = (explodedOffset + (isEducationalView ? 0.25 : 0)) * 1.2;
      const x = Math.cos(angle) * (radialPoleDist + explodeDist);
      const y = Math.sin(angle) * (radialPoleDist + explodeDist);

      elements.push({
        id: i,
        angle,
        isNorth,
        position: [x, y, 0] as [number, number, number],
        shoeAngle,
      });
    }

    return elements;
  }, [poleCount, rotorRadius, poleWidth, explodedOffset, isEducationalView]);

  const explodeX = (explodedOffset + (isEducationalView ? 0.22 : 0)) * 1.5;

  return (
    <group
      userData={{
        componentId: 'magnets',
        label: poleCount === 2 ? 'Stator Field Magnets' : `${poleCount}-Pole Stator Assembly`,
        sublabel: `${magnetStrengthB.toFixed(2)} T Magnetic Flux Density`,
      }}
      onClick={(e) => {
        e.stopPropagation();
        setInspectedComponent('magnets');
      }}
    >
      {poleCount === 2 ? (
        /* ================= 2-POLE STATOR GEOMETRY ================= */
        <group>
          {/* North Pole Assembly (+X) */}
          <group
            position={[explodeX, 0, 0]}
            userData={{
              componentId: 'magnets',
              label: 'North Magnetic Pole (N)',
              sublabel: `${magnetStrengthB.toFixed(2)} T • Pole Shoe`,
            }}
          >
            {/* Curved concave pole shoe framing the rotor */}
            <mesh geometry={northShoeGeo} material={northMaterial} castShadow receiveShadow />

            {/* Permanent Magnet Block */}
            <mesh
              position={[rOuter + (poleWidth / 2), 0, 0]}
              material={northMaterial}
              castShadow
              receiveShadow
            >
              <boxGeometry args={[poleWidth, poleHeight, poleLength]} />
            </mesh>

            {/* Steel Back Yoke */}
            <mesh
              position={[rOuter + poleWidth + 0.08, 0, 0]}
              material={steelYokeMaterial}
              castShadow
            >
              <boxGeometry args={[0.16, poleHeight * 1.05, poleLength * 1.05]} />
            </mesh>

            {/* Heavy Base Mounting Foot */}
            <mesh
              position={[rOuter + poleWidth * 0.5, -poleHeight * 0.56, 0]}
              material={steelYokeMaterial}
              castShadow
            >
              <boxGeometry args={[poleWidth * 1.25, 0.12, poleLength * 0.95]} />
            </mesh>

            {/* North Pole Readout Label on top face */}
            {showPoles && (
              <group
                position={[rOuter + poleWidth * 0.45, poleHeight * 0.53 + 0.04, 0]}
                rotation={[-Math.PI / 6, 0, 0]}
              >
                <Text
                  fontSize={0.28}
                  color="#ffffff"
                  anchorX="center"
                  anchorY="bottom"
                  outlineWidth={0.025}
                  outlineColor="#991b1b"
                >
                  N
                </Text>
                <Text
                  position={[0, -0.06, 0.14]}
                  fontSize={0.11}
                  color="#fecaca"
                  anchorX="center"
                  anchorY="top"
                >
                  {magnetStrengthB.toFixed(2)} T
                </Text>
              </group>
            )}
          </group>

          {/* South Pole Assembly (-X) */}
          <group
            position={[-explodeX, 0, 0]}
            userData={{
              componentId: 'magnets',
              label: 'South Magnetic Pole (S)',
              sublabel: `${magnetStrengthB.toFixed(2)} T • Pole Shoe`,
            }}
          >
            {/* Curved concave pole shoe framing the rotor */}
            <mesh geometry={southShoeGeo} material={southMaterial} castShadow receiveShadow />

            {/* Permanent Magnet Block */}
            <mesh
              position={[-rOuter - (poleWidth / 2), 0, 0]}
              material={southMaterial}
              castShadow
              receiveShadow
            >
              <boxGeometry args={[poleWidth, poleHeight, poleLength]} />
            </mesh>

            {/* Steel Back Yoke */}
            <mesh
              position={[-rOuter - poleWidth - 0.08, 0, 0]}
              material={steelYokeMaterial}
              castShadow
            >
              <boxGeometry args={[0.16, poleHeight * 1.05, poleLength * 1.05]} />
            </mesh>

            {/* Heavy Base Mounting Foot */}
            <mesh
              position={[-rOuter - poleWidth * 0.5, -poleHeight * 0.56, 0]}
              material={steelYokeMaterial}
              castShadow
            >
              <boxGeometry args={[poleWidth * 1.25, 0.12, poleLength * 0.95]} />
            </mesh>

            {/* South Pole Readout Label on top face */}
            {showPoles && (
              <group
                position={[-rOuter - poleWidth * 0.45, poleHeight * 0.53 + 0.04, 0]}
                rotation={[-Math.PI / 6, 0, 0]}
              >
                <Text
                  fontSize={0.28}
                  color="#ffffff"
                  anchorX="center"
                  anchorY="bottom"
                  outlineWidth={0.025}
                  outlineColor="#1e40af"
                >
                  S
                </Text>
                <Text
                  position={[0, -0.06, 0.14]}
                  fontSize={0.11}
                  color="#bfdbfe"
                  anchorX="center"
                  anchorY="top"
                >
                  {magnetStrengthB.toFixed(2)} T
                </Text>
              </group>
            )}
          </group>
        </group>
      ) : (
        /* ================= MULTI-POLE STATOR GEOMETRY (P = 4, 6, 8, 12) ================= */
        <group>
          {/* Outer Stator Yoke Ring */}
          <mesh rotation={[0, 0, 0]} material={steelYokeMaterial} castShadow receiveShadow>
            <torusGeometry
              args={[
                rotorRadius + poleWidth + 0.22 + explodeX * 0.8,
                0.14,
                16,
                48,
              ]}
            />
          </mesh>

          {/* Salient Pole Shoes around the circumference */}
          {multiPoleElements?.map((pole) => (
            <group
              key={pole.id}
              position={pole.position}
              rotation={[0, 0, pole.angle]}
            >
              {/* Salient Pole Core */}
              <mesh material={pole.isNorth ? northMaterial : southMaterial} castShadow receiveShadow>
                <boxGeometry args={[poleWidth * 0.55, poleHeight * 0.38, poleLength * 0.85]} />
              </mesh>

              {/* Concentric Copper Field Winding around pole core */}
              <mesh position={[0, 0, 0]} material={fieldCoilMaterial} castShadow>
                <boxGeometry args={[poleWidth * 0.68, poleHeight * 0.48, poleLength * 0.52]} />
              </mesh>

              {/* Salient Pole Shoe facing rotor */}
              <mesh position={[-poleWidth * 0.32, 0, 0]} material={pole.isNorth ? northMaterial : southMaterial} castShadow>
                <boxGeometry args={[0.08, poleHeight * 0.55, poleLength * 0.88]} />
              </mesh>

              {/* Pole Label */}
              {showPoles && (
                <Text
                  position={[-poleWidth * 0.44, 0, poleLength * 0.46]}
                  fontSize={0.20}
                  color="#ffffff"
                  anchorX="center"
                  anchorY="middle"
                  outlineWidth={0.02}
                  outlineColor={pole.isNorth ? '#991b1b' : '#1e40af'}
                >
                  {pole.isNorth ? 'N' : 'S'}
                </Text>
              )}
            </group>
          ))}
        </group>
      )}
    </group>
  );
};
