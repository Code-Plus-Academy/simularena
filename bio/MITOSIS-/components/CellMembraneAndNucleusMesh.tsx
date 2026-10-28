'use client';

/**
 * CELL MEMBRANE, CORTEX & NUCLEAR ENVELOPE 3D MESH
 * 
 * Accurately models:
 * - Spherical mother cell during G2, Prophase, Prometaphase, Metaphase, Anaphase A
 * - Elongating cell during Anaphase B
 * - Distinct cleavage into TWO daughter cells during Telophase and Cytokinesis
 *   (North daughter cell lobe + South daughter cell lobe connected by equatorial cleavage furrow)
 * - Complete physical separation into two independent cells in Daughter G1
 * - Reforming nuclear envelope around both North and South daughter nuclei
 */

import React, { useMemo } from 'react';
import * as THREE from 'three';
import type { SimulationPhase, DaughterCellState, ContractileRingState } from '../core/types.ts';

interface CellMembraneAndNucleusMeshProps {
  phase: SimulationPhase;
  nuclearEnvelopeIntegrity: number;
  nucleolusIntegrity: number;
  contractileRing: ContractileRingState;
  daughterCells?: DaughterCellState[];
  showCortex: boolean;
  showNuclearEnvelope: boolean;
  isSelectedCell: boolean;
  isSelectedNucleus: boolean;
  onSelect: (entityId: string) => void;
}

export const CellMembraneAndNucleusMesh: React.FC<CellMembraneAndNucleusMeshProps> = ({
  phase,
  nuclearEnvelopeIntegrity,
  nucleolusIntegrity,
  contractileRing,
  daughterCells,
  showCortex,
  showNuclearEnvelope,
  isSelectedCell,
  isSelectedNucleus,
  onSelect
}) => {
  const furrowDepth = contractileRing?.furrowDepth ?? 0;
  const isDividingTwoCells = phase === 'CYTOKINESIS' || phase === 'DAUGHTER_G1' || (phase === 'TELOPHASE' && furrowDepth > 0.4);

  // Dynamic positions for two daughter cells during division & post-cytokinesis
  const daughterPoleOffset = useMemo(() => {
    if (phase === 'DAUGHTER_G1') return 13.5;
    if (phase === 'CYTOKINESIS') return 10.0 + furrowDepth * 3.5; // 10.0 -> 13.5
    if (phase === 'TELOPHASE') return 9.0 + furrowDepth * 2.0;
    return 8.5;
  }, [phase, furrowDepth]);

  // If in DAUGHTER_G1 stage or CYTOKINESIS with 2 distinct daughter cell lobes
  if (isDividingTwoCells) {
    return (
      <group>
        {/* NORTH DAUGHTER CELL */}
        <group 
          position={[0, daughterPoleOffset, 0]}
          onClick={(e) => { e.stopPropagation(); onSelect('cell'); }}
        >
          {showCortex && (
            <>
              <mesh scale={[1.0 - furrowDepth * 0.15, 1.05, 1.0 - furrowDepth * 0.15]}>
                <sphereGeometry args={[11.5, 32, 32]} />
                <meshStandardMaterial
                  color={isSelectedCell ? '#38BDF8' : '#0284C7'}
                  transparent
                  opacity={0.16}
                  depthWrite={false}
                  roughness={0.75}
                  side={THREE.DoubleSide}
                />
              </mesh>
              <mesh scale={[1.002 - furrowDepth * 0.15, 1.052, 1.002 - furrowDepth * 0.15]}>
                <sphereGeometry args={[11.5, 20, 20]} />
                <meshBasicMaterial
                  color="#38BDF8"
                  wireframe
                  transparent
                  opacity={0.08}
                  depthWrite={false}
                />
              </mesh>
            </>
          )}

          {/* North Daughter Nucleus */}
          {showNuclearEnvelope && nuclearEnvelopeIntegrity > 0.05 && (
            <group onClick={(e) => { e.stopPropagation(); onSelect('nucleus'); }}>
              <mesh>
                <sphereGeometry args={[5.2, 24, 24]} />
                <meshStandardMaterial
                  color={isSelectedNucleus ? '#F59E0B' : '#A78BFA'}
                  transparent
                  opacity={nuclearEnvelopeIntegrity * 0.32}
                  depthWrite={false}
                  roughness={0.5}
                  side={THREE.DoubleSide}
                />
              </mesh>
              {nucleolusIntegrity > 0.1 && (
                <mesh position={[0.4, 0.4, 0]}>
                  <sphereGeometry args={[1.2 * nucleolusIntegrity, 16, 16]} />
                  <meshStandardMaterial color="#4C1D95" roughness={0.35} />
                </mesh>
              )}
            </group>
          )}
        </group>

        {/* SOUTH DAUGHTER CELL */}
        <group 
          position={[0, -daughterPoleOffset, 0]}
          onClick={(e) => { e.stopPropagation(); onSelect('cell'); }}
        >
          {showCortex && (
            <>
              <mesh scale={[1.0 - furrowDepth * 0.15, 1.05, 1.0 - furrowDepth * 0.15]}>
                <sphereGeometry args={[11.5, 32, 32]} />
                <meshStandardMaterial
                  color={isSelectedCell ? '#38BDF8' : '#0284C7'}
                  transparent
                  opacity={0.16}
                  depthWrite={false}
                  roughness={0.75}
                  side={THREE.DoubleSide}
                />
              </mesh>
              <mesh scale={[1.002 - furrowDepth * 0.15, 1.052, 1.002 - furrowDepth * 0.15]}>
                <sphereGeometry args={[11.5, 20, 20]} />
                <meshBasicMaterial
                  color="#38BDF8"
                  wireframe
                  transparent
                  opacity={0.08}
                  depthWrite={false}
                />
              </mesh>
            </>
          )}

          {/* South Daughter Nucleus */}
          {showNuclearEnvelope && nuclearEnvelopeIntegrity > 0.05 && (
            <group onClick={(e) => { e.stopPropagation(); onSelect('nucleus'); }}>
              <mesh>
                <sphereGeometry args={[5.2, 24, 24]} />
                <meshStandardMaterial
                  color={isSelectedNucleus ? '#F59E0B' : '#A78BFA'}
                  transparent
                  opacity={nuclearEnvelopeIntegrity * 0.32}
                  depthWrite={false}
                  roughness={0.5}
                  side={THREE.DoubleSide}
                />
              </mesh>
              {nucleolusIntegrity > 0.1 && (
                <mesh position={[-0.4, -0.4, 0]}>
                  <sphereGeometry args={[1.2 * nucleolusIntegrity, 16, 16]} />
                  <meshStandardMaterial color="#4C1D95" roughness={0.35} />
                </mesh>
              )}
            </group>
          )}
        </group>

        {/* EQUATORIAL CLEAVAGE FURROW & MIDBODY BRIDGE (Active during Cytokinesis before final abscission) */}
        {phase === 'CYTOKINESIS' && furrowDepth < 0.95 && showCortex && (
          <mesh position={[0, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry 
              args={[
                Math.max(1.8, 11.5 * (1.0 - furrowDepth * 0.85)), 
                Math.max(1.8, 11.5 * (1.0 - furrowDepth * 0.85)), 
                daughterPoleOffset * 1.5, 
                24, 
                1, 
                true
              ]} 
            />
            <meshStandardMaterial
              color="#0284C7"
              transparent
              opacity={0.12 * (1.0 - furrowDepth)}
              depthWrite={false}
              roughness={0.8}
              side={THREE.DoubleSide}
            />
          </mesh>
        )}
      </group>
    );
  }

  // Single cell state (G2 -> Anaphase B -> Early Telophase)
  const isElongated = phase === 'ANAPHASE_B' || phase === 'TELOPHASE';

  return (
    <group>
      {/* 1. SINGLE CELL PLASMA MEMBRANE */}
      {showCortex && (
        <group onClick={(e) => { e.stopPropagation(); onSelect('cell'); }}>
          <mesh scale={[1.0 - furrowDepth * 0.35, isElongated ? 1.25 : 1.0, 1.0 - furrowDepth * 0.35]}>
            <sphereGeometry args={[18, 36, 36]} />
            <meshStandardMaterial
              color={isSelectedCell ? '#38BDF8' : '#0284C7'}
              transparent
              opacity={0.16}
              depthWrite={false}
              roughness={0.75}
              side={THREE.DoubleSide}
            />
          </mesh>

          {/* Cortical boundary outline - ensures outer cell is always visible at any angle and distance */}
          <mesh scale={[1.002 - furrowDepth * 0.35, isElongated ? 1.252 : 1.002, 1.002 - furrowDepth * 0.35]}>
            <sphereGeometry args={[18, 24, 24]} />
            <meshBasicMaterial 
              color={isSelectedCell ? '#38BDF8' : '#0EA5E9'} 
              wireframe 
              transparent 
              opacity={0.08} 
              depthWrite={false} 
            />
          </mesh>

          {isSelectedCell && (
            <mesh scale={[1.02 - furrowDepth * 0.35, isElongated ? 1.27 : 1.02, 1.02 - furrowDepth * 0.35]}>
              <sphereGeometry args={[18, 24, 24]} />
              <meshBasicMaterial color="#38BDF8" wireframe transparent opacity={0.3} depthWrite={false} />
            </mesh>
          )}
        </group>
      )}

      {/* 2. NUCLEAR ENVELOPE & NUCLEOLUS */}
      {showNuclearEnvelope && nuclearEnvelopeIntegrity > 0.05 && (
        <group onClick={(e) => { e.stopPropagation(); onSelect('nucleus'); }}>
          {phase === 'TELOPHASE' ? (
            /* Early Telophase reforming around two daughter poles */
            <>
              <group position={[0, 9.5, 0]}>
                <mesh>
                  <sphereGeometry args={[5.2, 24, 24]} />
                  <meshStandardMaterial
                    color={isSelectedNucleus ? '#F59E0B' : '#A78BFA'}
                    transparent
                    opacity={nuclearEnvelopeIntegrity * 0.32}
                    depthWrite={false}
                    roughness={0.5}
                    side={THREE.DoubleSide}
                  />
                </mesh>
                <mesh>
                  <sphereGeometry args={[5.22, 16, 16]} />
                  <meshBasicMaterial
                    color="#A78BFA"
                    wireframe
                    transparent
                    opacity={nuclearEnvelopeIntegrity * 0.12}
                    depthWrite={false}
                  />
                </mesh>
                {nucleolusIntegrity > 0.1 && (
                  <mesh position={[0.4, 0.4, 0]}>
                    <sphereGeometry args={[1.2 * nucleolusIntegrity, 16, 16]} />
                    <meshStandardMaterial color="#4C1D95" roughness={0.4} />
                  </mesh>
                )}
              </group>

              <group position={[0, -9.5, 0]}>
                <mesh>
                  <sphereGeometry args={[5.2, 24, 24]} />
                  <meshStandardMaterial
                    color={isSelectedNucleus ? '#F59E0B' : '#A78BFA'}
                    transparent
                    opacity={nuclearEnvelopeIntegrity * 0.32}
                    depthWrite={false}
                    roughness={0.5}
                    side={THREE.DoubleSide}
                  />
                </mesh>
                <mesh>
                  <sphereGeometry args={[5.22, 16, 16]} />
                  <meshBasicMaterial
                    color="#A78BFA"
                    wireframe
                    transparent
                    opacity={nuclearEnvelopeIntegrity * 0.12}
                    depthWrite={false}
                  />
                </mesh>
                {nucleolusIntegrity > 0.1 && (
                  <mesh position={[-0.4, -0.4, 0]}>
                    <sphereGeometry args={[1.2 * nucleolusIntegrity, 16, 16]} />
                    <meshStandardMaterial color="#4C1D95" roughness={0.4} />
                  </mesh>
                )}
              </group>
            </>
          ) : (
            /* Intact Central Nucleus (G2 / Prophase / Early Prometaphase) */
            <group position={[0, 0, 0]}>
              <mesh>
                <sphereGeometry args={[7.2, 28, 28]} />
                <meshStandardMaterial
                  color={isSelectedNucleus ? '#F59E0B' : '#8B5CF6'}
                  transparent
                  opacity={nuclearEnvelopeIntegrity * 0.30}
                  depthWrite={false}
                  roughness={0.5}
                  side={THREE.DoubleSide}
                />
              </mesh>
              <mesh>
                <sphereGeometry args={[7.22, 20, 20]} />
                <meshBasicMaterial
                  color={isSelectedNucleus ? '#F59E0B' : '#A78BFA'}
                  wireframe
                  transparent
                  opacity={nuclearEnvelopeIntegrity * 0.12}
                  depthWrite={false}
                />
              </mesh>

              {nucleolusIntegrity > 0.05 && (
                <mesh position={[0.8, 0.6, 0.4]}>
                  <sphereGeometry args={[1.8 * nucleolusIntegrity, 16, 16]} />
                  <meshStandardMaterial color="#4C1D95" roughness={0.3} />
                </mesh>
              )}
            </group>
          )}
        </group>
      )}
    </group>
  );
};
