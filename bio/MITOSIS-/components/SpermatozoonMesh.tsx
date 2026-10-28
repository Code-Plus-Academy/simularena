'use client';

/**
 * SPERMATOZOON CELLULAR SPECIALIZATION 3D MESH
 * 
 * Renders the cytological metamorphosis of spermiogenesis and mature sperm anatomy:
 * 1. Head: Acrosome cap & crystalline protaminated nucleus (paddle-shaped)
 * 2. Neck: Proximal centriole basal body
 * 3. Midpiece: Helical mitochondrial spiral sheath producing ATP
 * 4. Principal Piece: 9+2 flagellar axoneme with sinusoidal undulating wave
 */

import React, { useRef, useMemo } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import type { CellStateSnapshot } from '../core/types.ts';

interface SpermatozoonMeshProps {
  snapshot: CellStateSnapshot;
}

export const SpermatozoonMesh: React.FC<SpermatozoonMeshProps> = ({
  snapshot
}) => {
  const tailRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);

  const { process, spermMorphology, phase } = snapshot;

  const isSpermatogenesis = process === 'SPERMATOGENESIS';
  const isPostMeiotic = (
    phase === 'ROUND_SPERMATID' ||
    phase === 'SPERMIOGENESIS_ELONGATION' ||
    phase === 'PROTAMINATION_TRANSITION' ||
    phase === 'SPERMATOZOON_RELEASE'
  );

  // Pre-calculate segmented flagellar joints for smooth wave propagation
  const segmentCount = 18;
  const segmentLength = 1.2;

  useFrame(({ clock }) => {
    if (!tailRef.current) return;
    const t = clock.getElapsedTime() * 14.0;

    // Propagate sinusoidal wave along flagellar segments
    const children = tailRef.current.children;
    for (let i = 0; i < children.length; i++) {
      const seg = children[i] as THREE.Object3D;
      const waveOffset = i * 0.35;
      const amp = (i / segmentCount) * 0.28;
      seg.rotation.z = Math.sin(t - waveOffset) * amp;
      seg.position.x = Math.sin(t - waveOffset) * amp * 1.5;
    }
  });

  if (!isSpermatogenesis || !isPostMeiotic || !spermMorphology) {
    return null;
  }

  const { head, midpiece, principalPiece } = spermMorphology;
  const isMature = phase === 'SPERMATOZOON_RELEASE' || phase === 'PROTAMINATION_TRANSITION';

  return (
    <group position={[0, 0, 0]}>
      {/* --- SPERM HEAD --- */}
      <group ref={headRef} position={[0, 4.5, 0]}>
        {/* Condensed Crystalline Nucleus (Paddle / Flattened Ovoid) */}
        <mesh scale={[1.2, 2.0, 0.6]}>
          <sphereGeometry args={[1.5, 24, 24]} />
          <meshStandardMaterial
            color="#2563EB"
            roughness={0.2}
            metalness={0.4}
          />
        </mesh>

        {/* Acrosome Cap (Anterior 50% covering) */}
        {head.acrosomeIntegrity > 0.2 && (
          <mesh position={[0, 1.4, 0]} scale={[1.25, 1.2, 0.65]}>
            <sphereGeometry args={[1.52, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
            <meshPhysicalMaterial
              color="#06B6D4"
              roughness={0.1}
              transmission={0.65}
              transparent
              opacity={0.8}
            />
          </mesh>
        )}
      </group>

      {/* --- NECK: Proximal Centriole --- */}
      <mesh position={[0, 1.8, 0]}>
        <cylinderGeometry args={[0.3, 0.3, 0.6, 12]} />
        <meshStandardMaterial
          color="#F59E0B"
          metalness={0.6}
          roughness={0.3}
        />
      </mesh>

      {/* --- MIDPIECE: Mitochondrial Spiral Sheath --- */}
      {midpiece.mitochondrialSheathFormed && (
        <group position={[0, 0.4, 0]}>
          {/* Central Axoneme Core */}
          <mesh>
            <cylinderGeometry args={[0.25, 0.25, 2.2, 12]} />
            <meshStandardMaterial color="#94A3B8" />
          </mesh>

          {/* Mitochondrial Spiral Coils (Torus instances) */}
          {[-0.8, -0.4, 0.0, 0.4, 0.8].map((y, idx) => (
            <mesh key={`mito_${idx}`} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.42, 0.12, 12, 24]} />
              <meshStandardMaterial
                color="#EF4444"
                emissive="#7F1D1D"
                emissiveIntensity={0.6}
                roughness={0.3}
              />
            </mesh>
          ))}
        </group>
      )}

      {/* --- PRINCIPAL PIECE & FLAGELLUM: 9+2 Axoneme with Wave Motion --- */}
      {principalPiece.axonemeFormed && (
        <group ref={tailRef} position={[0, -1.0, 0]}>
          {Array.from({ length: segmentCount }).map((_, i) => (
            <mesh key={`tail_seg_${i}`} position={[0, -i * segmentLength, 0]}>
              <cylinderGeometry
                args={[
                  Math.max(0.04, 0.18 * (1.0 - i / segmentCount)),
                  Math.max(0.04, 0.18 * (1.0 - (i + 1) / segmentCount)),
                  segmentLength,
                  8
                ]}
              />
              <meshStandardMaterial
                color="#E2E8F0"
                roughness={0.4}
              />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
};
