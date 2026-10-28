'use client';

/**
 * CONTRACTILE RING & MIDBODY 3D MESH
 * 
 * Renders:
 * - Actomyosin contractile ring assembling at equatorial cortex in Anaphase B
 * - Progressive constricting diameter during furrow ingression
 * - Midbody matrix condensation at final abscission site
 */

import React from 'react';
import type { ContractileRingState } from '../core/types.ts';

interface ContractileRingMeshProps {
  contractileRing: ContractileRingState;
  showContractileRing: boolean;
  selectedEntityId: string | null;
  onSelect: (entityId: string) => void;
}

export const ContractileRingMesh: React.FC<ContractileRingMeshProps> = ({
  contractileRing,
  showContractileRing,
  selectedEntityId,
  onSelect
}) => {
  if (!showContractileRing || !contractileRing.active) return null;

  const radius = Math.max(0.6, (contractileRing.diameter / 2));
  const isSelected = selectedEntityId === 'contractileRing';
  const rhoA = contractileRing.rhoAIntensity;

  return (
    <group 
      position={[0, 0, 0]} 
      rotation={[Math.PI / 2, 0, 0]}
      onClick={(e) => { e.stopPropagation(); onSelect('contractileRing'); }}
    >
      {/* Actomyosin Contractile Ring */}
      <mesh>
        <torusGeometry args={[radius, 0.28, 12, 40]} />
        <meshStandardMaterial
          color={isSelected ? '#F59E0B' : '#E879F9'}
          emissive={isSelected ? '#D97706' : '#C026D3'}
          emissiveIntensity={0.6 + rhoA * 0.4}
          roughness={0.3}
        />
      </mesh>

      {/* Midbody Dense Matrix (When constricted) */}
      {contractileRing.furrowDepth > 0.75 && (
        <mesh position={[0, 0, 0]}>
          <cylinderGeometry args={[0.35, 0.35, 1.2, 16]} />
          <meshStandardMaterial
            color="#A21CAF"
            emissive="#701A75"
            emissiveIntensity={0.8}
            roughness={0.2}
          />
        </mesh>
      )}
    </group>
  );
};
