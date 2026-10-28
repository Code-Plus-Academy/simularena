'use client';

/**
 * SPINDLE APPARATUS & MICROTUBULE 3D MESH
 * 
 * Renders:
 * - Two Centrosomes (North +Y and South -Y) with orthogonal centriole pairs & glowing PCM
 * - Astral Microtubules (radiating toward cortex)
 * - Interpolar Microtubules (antiparallel overlapping at equator with Kinesin-5 complexes)
 * - K-Fibers (bundles directly linking spindle poles to kinetochores)
 */

import React, { useMemo } from 'react';
import * as THREE from 'three';
import type { CentrosomeState, ChromosomeState, SimulationPhase } from '../core/types.ts';

const NO_SPINDLE_PHASES: Set<string> = new Set([
  'INTERPHASE_G2',
  'DAUGHTER_G1',
  'PREMEIOTIC_G1',
  'PREMEIOTIC_S',
  'LEPTOTENE',
  'ZYGOTENE',
  'PACHYTENE',
  'DIPLOTENE',
  'TELOPHASE_I_CYTOKINESIS_I',
  'INTERKINESIS',
  'TELOPHASE_II_CYTOKINESIS_II',
  'FOUR_HAPLOID_PRODUCTS',
  'CYTOKINESIS',
  'OOGONIA_EXPANSION',
  'DICTYATE_ARREST',
  'FOLLICULAR_RECRUITMENT',
  'SPERMATOGONIA_STEM_A',
  'SPERMATOGONIA_COMMITTED_B',
  'PRIMARY_SPERMATOCYTE_PRELEPTOTENE',
  'ROUND_SPERMATID',
  'SPERMIOGENESIS_ELONGATION',
  'PROTAMINATION_TRANSITION',
  'SPERMATOZOON_RELEASE'
]);

interface SpindleApparatusMeshProps {
  centrosomes: [CentrosomeState, CentrosomeState];
  chromosomes: ChromosomeState[];
  phase?: SimulationPhase;
  showSpindle: boolean;
  showAstral: boolean;
  showInterpolar: boolean;
  showKFibers: boolean;
  selectedEntityId: string | null;
  onSelect: (entityId: string) => void;
}

export const SpindleApparatusMesh: React.FC<SpindleApparatusMeshProps> = ({
  centrosomes,
  chromosomes,
  phase,
  showSpindle,
  showAstral,
  showInterpolar,
  showKFibers,
  selectedEntityId,
  onSelect
}) => {
  const north = centrosomes[0];
  const south = centrosomes[1];

  const isNoSpindle = phase ? NO_SPINDLE_PHASES.has(phase) : false;
  const isProphase = phase === 'PROPHASE' || phase === 'DIAKINESIS' || phase === 'PROPHASE_II';
  const isTelophase = phase === 'TELOPHASE';

  // Generate deterministic astral microtubules radiating outward
  const astralLines = useMemo(() => {
    // In G2, cytokinesis, and daughter G1: ZERO spindle/astral fibers
    if (isNoSpindle) return [];

    const lines: THREE.BufferGeometry[] = [];
    const countPerPole = isProphase ? 14 : 24;
    const rayLength = isProphase ? 2.8 : 5.8;

    for (const pole of [north, south]) {
      const isNorth = pole.poleIndex === 0;
      const polePos = pole.position;

      for (let i = 0; i < countPerPole; i++) {
        const phi = (i / countPerPole) * Math.PI * 2;
        const theta = ((i % 5) / 5) * (Math.PI / 3); // cone pointing outward
        const dirY = isNorth ? Math.cos(theta) : -Math.cos(theta);
        const dirX = Math.sin(theta) * Math.cos(phi);
        const dirZ = Math.sin(theta) * Math.sin(phi);

        const endX = polePos.x + dirX * rayLength;
        const endY = polePos.y + dirY * rayLength;
        const endZ = polePos.z + dirZ * rayLength;

        const geo = new THREE.BufferGeometry().setFromPoints([
          new THREE.Vector3(polePos.x, polePos.y, polePos.z),
          new THREE.Vector3(endX, endY, endZ)
        ]);
        lines.push(geo);
      }
    }
    return lines;
  }, [north.position.x, north.position.y, south.position.x, south.position.y, isNoSpindle, isProphase]);

  // Generate interpolar overlapping microtubules
  const interpolarLines = useMemo(() => {
    // Interpolar fibers do NOT exist in G2, Prophase (nuclear envelope intact), Cytokinesis, or Daughter G1
    if (isNoSpindle || isProphase) return [];

    const lines: THREE.BufferGeometry[] = [];
    const count = 16;

    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2;
      const radius = 3.5;
      const midX = Math.cos(angle) * radius;
      const midZ = Math.sin(angle) * radius;

      // North interpolar fiber reaching slightly past equator
      const geoN = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(north.position.x, north.position.y, north.position.z),
        new THREE.Vector3(midX, -2.0, midZ)
      ]);
      lines.push(geoN);

      // South interpolar fiber reaching slightly past equator
      const geoS = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(south.position.x, south.position.y, south.position.z),
        new THREE.Vector3(midX, 2.0, midZ)
      ]);
      lines.push(geoS);
    }
    return lines;
  }, [north.position.x, north.position.y, south.position.x, south.position.y, isNoSpindle, isProphase]);

  if (!showSpindle) return null;

  return (
    <group>
      {/* 1. CENTROSOME POLES */}
      {[north, south].map((pole) => {
        const isSelected = selectedEntityId === 'centrosome';
        return (
          <group 
            key={pole.id} 
            position={[pole.position.x, pole.position.y, pole.position.z]}
            onClick={(e) => { e.stopPropagation(); onSelect('centrosome'); }}
          >
            {/* Glowing Pericentriolar Material (PCM) */}
            <mesh>
              <sphereGeometry args={[0.7, 24, 24]} />
              <meshStandardMaterial
                color={isSelected ? '#F59E0B' : '#38BDF8'}
                emissive={isSelected ? '#D97706' : '#0284C7'}
                emissiveIntensity={0.8}
                roughness={0.2}
              />
            </mesh>

            {/* Mother and Daughter Centrioles (Orthogonal Cylinders) */}
            <mesh position={[0, 0, 0]}>
              <cylinderGeometry args={[0.09, 0.09, 0.5, 16]} />
              <meshStandardMaterial color="#E0F2FE" metalness={0.4} roughness={0.3} />
            </mesh>
            <mesh position={[0, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.09, 0.09, 0.5, 16]} />
              <meshStandardMaterial color="#E0F2FE" metalness={0.4} roughness={0.3} />
            </mesh>
          </group>
        );
      })}

      {/* 2. ASTRAL MICROTUBULES */}
      {showAstral && astralLines.map((geo, idx) => (
        <primitive
          key={`astral_${idx}`}
          object={new THREE.Line(
            geo,
            new THREE.LineBasicMaterial({
              color: '#7DD3FC',
              transparent: true,
              opacity: 0.45,
              linewidth: 1
            })
          )}
        />
      ))}

      {/* 3. INTERPOLAR MICROTUBULES */}
      {showInterpolar && interpolarLines.map((geo, idx) => (
        <primitive
          key={`interpolar_${idx}`}
          object={new THREE.Line(
            geo,
            new THREE.LineBasicMaterial({
              color: '#38BDF8',
              transparent: true,
              opacity: 0.4,
              linewidth: 1.5
            })
          )}
        />
      ))}

      {/* 4. K-FIBERS (KINETOCHORE MICROTUBULES) */}
      {showKFibers && !isNoSpindle && !isProphase && chromosomes.map((chr) => {
        return chr.chromatids.map((chromatid) => {
          if (!chromatid) return null;
          const kt = chromatid.kinetochore;
          if (kt.attachmentStatus === 'UNATTACHED') return null;

          const isNorth = kt.localNormal.y > 0;
          const pole = isNorth ? north : south;

          const ktWorldX = chr.position.x + chromatid.relativeOffset.x + kt.localNormal.x * 0.15;
          const ktWorldY = chr.position.y + chromatid.relativeOffset.y + kt.localNormal.y * 0.15;
          const ktWorldZ = chr.position.z + chromatid.relativeOffset.z + kt.localNormal.z * 0.15;

          const points = [
            new THREE.Vector3(pole.position.x, pole.position.y, pole.position.z),
            new THREE.Vector3(ktWorldX, ktWorldY, ktWorldZ)
          ];
          const lineGeo = new THREE.BufferGeometry().setFromPoints(points);

          const isBioriented = (kt.attachmentStatus === 'AMPHOTELIC' && kt.tensionRatio >= 0.85);

          return (
            <primitive
              key={`kfiber_${chromatid.id}`}
              object={new THREE.Line(
                lineGeo,
                new THREE.LineBasicMaterial({
                  color: isBioriented ? '#38BDF8' : '#F43F5E',
                  transparent: true,
                  opacity: isBioriented ? 0.75 : 0.9,
                  linewidth: isBioriented ? 2 : 2.5
                })
              )}
            />
          );
        });
      })}
    </group>
  );
};
