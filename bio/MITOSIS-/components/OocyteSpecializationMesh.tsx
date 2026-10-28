'use client';

/**
 * OOCYTE CELLULAR SPECIALIZATION 3D MESH
 * 
 * Renders:
 * 1. Asymmetric Polar Bodies (PB1 & PB2) in perivitelline space beneath Zona Pellucida
 * 2. Formin-2/Spire cortical spindle positioning microfilament cables
 * 3. Cytosolic Calcium Oscillation wave propagation upon PLC-zeta sperm activation
 * 4. Dual Pronuclei (2PN Stage): distinct female & male pronuclei prior to syngamy
 */

import React, { useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import type { CellStateSnapshot } from '../core/types.ts';

interface OocyteSpecializationMeshProps {
  snapshot: CellStateSnapshot;
}

export const OocyteSpecializationMesh: React.FC<OocyteSpecializationMeshProps> = ({
  snapshot
}) => {
  const caWaveRef = useRef<THREE.Mesh>(null);
  const pb1Ref = useRef<THREE.Group>(null);
  const pb2Ref = useRef<THREE.Group>(null);

  const { process, polarBodies, pronuclei, calciumOscillation, oocyteSpindleCorticalOffset } = snapshot;

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (caWaveRef.current && calciumOscillation?.active) {
      const scale = 1.0 + Math.sin(t * 5.0) * 0.4;
      caWaveRef.current.scale.set(scale, scale, scale);
    }
    if (pb1Ref.current) {
      pb1Ref.current.position.y += Math.sin(t * 1.5) * 0.005;
    }
  });

  if (process !== 'OOGENESIS') return null;

  const pb1 = polarBodies?.find(p => p.id === 'polar_body_1');
  const pb2 = polarBodies?.find(p => p.id === 'polar_body_2');

  return (
    <group position={[0, 0, 0]}>
      {/* 1. Cortical Spindle Actin Filaments (Formin-2 / Spire) */}
      {oocyteSpindleCorticalOffset && (
        <group position={[oocyteSpindleCorticalOffset.x, oocyteSpindleCorticalOffset.y, oocyteSpindleCorticalOffset.z]}>
          {/* Cortical Anchor Ring */}
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[3.5, 0.1, 16, 32]} />
            <meshStandardMaterial
              color="#EC4899"
              emissive="#BE185D"
              emissiveIntensity={0.8}
              roughness={0.2}
            />
          </mesh>
        </group>
      )}

      {/* 2. First Polar Body (PB1) in Perivitelline Space */}
      {pb1 && (
        <group ref={pb1Ref} position={[pb1.position.x, pb1.position.y, pb1.position.z]}>
          {/* Mini Polar Body Membrane */}
          <mesh>
            <sphereGeometry args={[1.8, 24, 24]} />
            <meshStandardMaterial
              color="#F43F5E"
              roughness={0.4}
              transparent
              opacity={0.7}
            />
          </mesh>
          {/* Compact Chromatids inside PB1 */}
          <mesh>
            <sphereGeometry args={[0.9, 16, 16]} />
            <meshStandardMaterial
              color="#9F1239"
              emissive="#E11D48"
              emissiveIntensity={0.5}
            />
          </mesh>
        </group>
      )}

      {/* 3. Second Polar Body (PB2) in Perivitelline Space */}
      {pb2 && (
        <group ref={pb2Ref} position={[pb2.position.x, pb2.position.y, pb2.position.z]}>
          <mesh>
            <sphereGeometry args={[1.4, 24, 24]} />
            <meshStandardMaterial
              color="#E11D48"
              roughness={0.4}
              transparent
              opacity={0.65}
            />
          </mesh>
          <mesh>
            <sphereGeometry args={[0.7, 16, 16]} />
            <meshStandardMaterial
              color="#881337"
              emissive="#FB7185"
              emissiveIntensity={0.5}
            />
          </mesh>
        </group>
      )}

      {/* 4. Cytosolic Calcium Oscillation Wavefront */}
      {calciumOscillation?.active && (
        <mesh ref={caWaveRef} position={[0, -2, 0]}>
          <sphereGeometry args={[7.5, 32, 32]} />
          <meshStandardMaterial
            color="#38BDF8"
            emissive="#0284C7"
            emissiveIntensity={calciumOscillation.currentCytosolicCaLevel * 1.5}
            transparent
            opacity={0.25 * calciumOscillation.currentCytosolicCaLevel}
            wireframe
            depthWrite={false}
          />
        </mesh>
      )}

      {/* 5. Pronuclear Stage (2PN): Distinct Maternal & Paternal Pronuclei */}
      {pronuclei && !pronuclei.syngamyComplete && (
        <group>
          {/* Female Pronucleus (Maternal Genome) */}
          <group position={[pronuclei.femalePronucleus.position.x, pronuclei.femalePronucleus.position.y, pronuclei.femalePronucleus.position.z]}>
            <mesh>
              <sphereGeometry args={[3.2, 28, 28]} />
              <meshPhysicalMaterial
                color="#FB7185"
                transmission={0.7}
                roughness={0.3}
                transparent
                opacity={0.45}
                depthWrite={false}
              />
            </mesh>
            {/* Decondensed Maternal Chromatin Core */}
            <mesh>
              <sphereGeometry args={[2.0, 16, 16]} />
              <meshStandardMaterial
                color="#E11D48"
                emissive="#9F1239"
                emissiveIntensity={0.4}
                wireframe
              />
            </mesh>
          </group>

          {/* Male Pronucleus (Paternal Genome - Protamine to Histone Exchanged) */}
          <group position={[pronuclei.malePronucleus.position.x, pronuclei.malePronucleus.position.y, pronuclei.malePronucleus.position.z]}>
            <mesh>
              <sphereGeometry args={[3.2, 28, 28]} />
              <meshPhysicalMaterial
                color="#60A5FA"
                transmission={0.7}
                roughness={0.3}
                transparent
                opacity={0.45}
                depthWrite={false}
              />
            </mesh>
            {/* Decondensed Paternal Chromatin Core */}
            <mesh>
              <sphereGeometry args={[2.0, 16, 16]} />
              <meshStandardMaterial
                color="#2563EB"
                emissive="#1E40AF"
                emissiveIntensity={0.4}
                wireframe
              />
            </mesh>
          </group>

          {/* Microtubule Pronuclear Migration Bridge */}
          <mesh position={[0, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.08, 0.08, 5.8, 8]} />
            <meshStandardMaterial
              color="#A78BFA"
              emissive="#7C3AED"
              emissiveIntensity={0.6}
            />
          </mesh>
        </group>
      )}
    </group>
  );
};
