'use client';

/**
 * CHROMOSOME GENOME & KINETOCHORE 3D MESH (UNIFIED MITOSIS & MEIOSIS)
 * 
 * Renders:
 * - 46 Replicated Chromosomes / 92 Separated Daughter Chromosomes / 23 Meiotic Bivalents
 * - Dynamic condensation (euchromatin -> heterochromatin cylinders -> decondensation)
 * - Maternal (Rose) and Paternal (Blue) color differentiation
 * - Recombinant Chromatids with swapped homologous arm colors
 * - Tripartite Synaptonemal Complex (SYCP1/2/3) with dynamic zippering and ladder filaments
 * - Physical Chiasmata bridges at reciprocal crossover sites
 * - Centromeric primary constriction & Cohesin rings (Amber)
 * - Multi-scale Trilaminar Kinetochores with dynamic Mad2 corona (Green vs. Red)
 * - Dynamic Level-of-Detail (LOD) based on camera distance
 * - Selection & isolation highlighting
 */

import React from 'react';
import * as THREE from 'three';
import { Billboard, Html } from '@react-three/drei';
import type { 
  ChromosomeState, 
  BivalentState, 
  SimulationPhase 
} from '../core/types.ts';

interface ChromosomeGenomeMeshProps {
  chromosomes: ChromosomeState[];
  bivalents?: BivalentState[];
  phase: SimulationPhase;
  cameraDistance: number;
  selectedChrId: string | null;
  selectedEntityId: string | null;
  isIsolated: boolean;
  showChromosomes: boolean;
  showKinetochores: boolean;
  showCohesin: boolean;
  showSAC: boolean;
  showSynaptonemalComplex?: boolean;
  showCrossovers?: boolean;
  onSelect: (entityId: string, chrId?: string, chromatidId?: string) => void;
}

export const ChromosomeGenomeMesh: React.FC<ChromosomeGenomeMeshProps> = ({
  chromosomes,
  bivalents,
  phase,
  cameraDistance,
  selectedChrId,
  selectedEntityId,
  isIsolated,
  showChromosomes,
  showKinetochores,
  showCohesin,
  showSAC,
  showSynaptonemalComplex = true,
  showCrossovers = true,
  onSelect
}) => {
  if (!showChromosomes) return null;

  // LOD Thresholds
  const isHighLOD = cameraDistance < 22; // Detailed chromatid arms & plates
  const isMolecularLOD = cameraDistance < 10; // High detail CCAN/KMN plates

  return (
    <group>
      {/* 1. CHROMOSOME CORPS & CHROMATID ARMS */}
      {chromosomes.map((chr) => {
        const isSelected = selectedChrId === chr.id;

        // In isolation mode, skip all non-selected chromosomes
        if (isIsolated && selectedChrId && !isSelected) {
          return null;
        }

        const pos = chr.position;
        const condensation = chr.condensationLevel;
        const armThickness = 0.12 * Math.max(0.4, condensation);
        const armLength = 0.7 * Math.max(0.6, condensation);

        return (
          <group
            key={chr.id}
            position={[pos.x, pos.y, pos.z]}
            rotation={[chr.rotation.x, chr.rotation.y, chr.rotation.z]}
            onClick={(e) => {
              e.stopPropagation();
              onSelect('chromosome', chr.id);
            }}
          >
            {/* Centromere Core */}
            <mesh position={[0, 0, 0]}>
              <sphereGeometry args={[0.15, 12, 12]} />
              <meshStandardMaterial
                color={chr.cohesinBound ? '#D97706' : '#6B7280'}
                roughness={0.4}
              />
            </mesh>

            {/* Centromeric Cohesin Rings */}
            {showCohesin && chr.cohesinBound && chr.isDuplicated && (
              <mesh position={[0, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.22, 0.04, 8, 20]} />
                <meshStandardMaterial
                  color="#F59E0B"
                  emissive="#D97706"
                  emissiveIntensity={0.6}
                  roughness={0.2}
                />
              </mesh>
            )}

            {/* Sister Chromatids */}
            {chr.chromatids.map((chromatid) => {
              if (!chromatid) return null;
              const offset = chromatid.relativeOffset;
              const kt = chromatid.kinetochore;
              const isMad2Active = kt.mad2Status === 'RECRUITED';
              const isTense = kt.tensionRatio >= 0.85;

              return (
                <group
                  key={chromatid.id}
                  position={[offset.x, offset.y, offset.z]}
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelect('chromatid', chr.id, chromatid.id);
                  }}
                >
                  {/* Chromatid Arms (p-arm and q-arm) */}
                  {/* p-arm (parental origin color) */}
                  <mesh position={[0, armLength * 0.6, 0]}>
                    <capsuleGeometry args={[armThickness, armLength, 6, isHighLOD ? 12 : 6]} />
                    <meshStandardMaterial
                      color={chromatid.colorHex}
                      roughness={0.35}
                      emissive={isSelected ? chromatid.colorHex : '#000000'}
                      emissiveIntensity={isSelected ? 0.35 : 0.0}
                    />
                  </mesh>

                  {/* q-arm (recombinant segment rendered in homolog color if crossing-over occurred) */}
                  <mesh position={[0, -armLength * 0.6, 0]}>
                    <capsuleGeometry args={[armThickness, armLength, 6, isHighLOD ? 12 : 6]} />
                    <meshStandardMaterial
                      color={chromatid.isRecombinant ? (chromatid.recombinantColorHex || '#2563EB') : chromatid.colorHex}
                      roughness={0.35}
                      emissive={isSelected ? (chromatid.isRecombinant ? (chromatid.recombinantColorHex || '#2563EB') : chromatid.colorHex) : '#000000'}
                      emissiveIntensity={isSelected ? 0.35 : 0.0}
                    />
                  </mesh>

                  {/* KINETOCHORE (Rendered when enabled) */}
                  {showKinetochores && (
                    <group
                      position={[
                        kt.localNormal.x * 0.15,
                        kt.localNormal.y * 0.15,
                        kt.localNormal.z * 0.15
                      ]}
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelect('meioticKinetochore', chr.id, chromatid.id);
                      }}
                    >
                      {/* Inner Plate (CCAN) */}
                      {isHighLOD && (
                        <mesh position={[0, 0, 0]}>
                          <cylinderGeometry args={[0.07, 0.07, 0.03, 12]} />
                          <meshStandardMaterial color="#8B5CF6" roughness={0.3} />
                        </mesh>
                      )}

                      {/* Outer Plate (Ndc80 / KMN Network) */}
                      <mesh
                        position={[
                          kt.localNormal.x * 0.04,
                          kt.localNormal.y * 0.04,
                          kt.localNormal.z * 0.04
                        ]}
                      >
                        <cylinderGeometry args={[0.08, 0.08, 0.03, 12]} />
                        <meshStandardMaterial
                          color={isTense ? '#10B981' : '#EF4444'}
                          emissive={isTense ? '#059669' : '#DC2626'}
                          emissiveIntensity={isMad2Active ? 0.9 : 0.4}
                          roughness={0.2}
                        />
                      </mesh>

                      {/* Mad2 Corona Cloud (SAC signal) */}
                      {showSAC && isMad2Active && (
                        <mesh
                          position={[
                            kt.localNormal.x * 0.08,
                            kt.localNormal.y * 0.08,
                            kt.localNormal.z * 0.08
                          ]}
                        >
                          <sphereGeometry args={[0.13, 12, 12]} />
                          <meshBasicMaterial color="#EF4444" wireframe transparent opacity={0.5} />
                        </mesh>
                      )}
                    </group>
                  )}
                </group>
              );
            })}

            {/* Selection Highlight & Label */}
            {isSelected && (
              <Billboard>
                <Html distanceFactor={14} center>
                  <div className="bg-amber-500/95 text-neutral-950 font-bold px-2 py-0.5 rounded text-xs shadow-xl backdrop-blur-sm pointer-events-none whitespace-nowrap border border-amber-300">
                    Chr {chr.pairIndex} ({chr.maternalPaternal === 'MATERNAL' ? 'Maternal' : 'Paternal'})
                  </div>
                </Html>
              </Billboard>
            )}
          </group>
        );
      })}

      {/* 2. SYNAPTONEMAL COMPLEX & CHIASMATA FOR MEIOSIS BIVALENTS */}
      {bivalents && bivalents.map((bivalent) => {
        const matPos = bivalent.maternalChromosome.position;
        const patPos = bivalent.paternalChromosome.position;
        const midPos: [number, number, number] = [
          (matPos.x + patPos.x) / 2,
          (matPos.y + patPos.y) / 2,
          (matPos.z + patPos.z) / 2
        ];

        const sc = bivalent.synaptonemalComplex;
        const hasSC = showSynaptonemalComplex && sc && sc.state !== 'ABSENT' && sc.zipperingProgress > 0.05;

        return (
          <group key={bivalent.id}>
            {/* Synaptonemal Complex Central Element Ladder */}
            {hasSC && (
              <group
                position={midPos}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelect('synaptonemalComplex', bivalent.maternalChromosome.id);
                }}
              >
                {/* Central Element Core */}
                <mesh scale={[1, sc.zipperingProgress, 1]}>
                  <cylinderGeometry args={[0.04, 0.04, 1.2, 8]} />
                  <meshStandardMaterial
                    color="#10B981"
                    emissive="#059669"
                    emissiveIntensity={0.8}
                    roughness={0.2}
                    transparent
                    opacity={sc.zipperingProgress}
                  />
                </mesh>
                {/* Transverse Filaments / Ladder Rungs */}
                {isHighLOD && [-0.4, -0.2, 0, 0.2, 0.4].map((yOffset, rIdx) => (
                  Math.abs(yOffset) <= sc.zipperingProgress * 0.6 && (
                    <mesh key={rIdx} position={[0, yOffset, 0]} rotation={[0, 0, Math.PI / 2]}>
                      <cylinderGeometry args={[0.015, 0.015, 0.6, 6]} />
                      <meshStandardMaterial color="#34D399" emissive="#10B981" emissiveIntensity={0.6} />
                    </mesh>
                  )
                ))}
              </group>
            )}

            {/* Crossovers / Chiasmata Bridges */}
            {showCrossovers && bivalent.crossovers && bivalent.crossovers.map((co) => {
              if (!co.chiasmaVisible && co.exchangeState !== 'RESOLVED_CROSSOVER') return null;
              return (
                <group
                  key={co.id}
                  position={[midPos[0], midPos[1] + (co.genomicPosition - 0.5) * 1.0, midPos[2]]}
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelect('chiasma', bivalent.maternalChromosome.id);
                  }}
                >
                  <mesh rotation={[0, 0, Math.PI / 4]}>
                    <cylinderGeometry args={[0.05, 0.05, 0.7, 8]} />
                    <meshStandardMaterial
                      color="#F59E0B"
                      emissive="#D97706"
                      emissiveIntensity={0.9}
                      roughness={0.2}
                    />
                  </mesh>
                  <mesh rotation={[0, 0, -Math.PI / 4]}>
                    <cylinderGeometry args={[0.05, 0.05, 0.7, 8]} />
                    <meshStandardMaterial
                      color="#F59E0B"
                      emissive="#D97706"
                      emissiveIntensity={0.9}
                      roughness={0.2}
                    />
                  </mesh>
                </group>
              );
            })}
          </group>
        );
      })}
    </group>
  );
};
