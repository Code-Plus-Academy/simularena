'use client';

/**
 * REPRODUCTIVE ANATOMY & TISSUE NICHE 3D MESH
 * 
 * Renders multi-scale tissue niche context for:
 * 1. Oogenesis: Ovarian follicle hierarchy (Theca, Granulosa, Antrum, Cumulus Oophorus, Zona Pellucida)
 * 2. Spermatogenesis: Seminiferous tubule epithelium (Basement membrane, Blood-Testis Barrier, Sertoli arms, Lumen)
 */

import React, { useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import type { CellStateSnapshot } from '../core/types.ts';

interface ReproductiveAnatomyMeshProps {
  snapshot: CellStateSnapshot;
  visible: boolean;
}

export const ReproductiveAnatomyMesh: React.FC<ReproductiveAnatomyMeshProps> = ({
  snapshot,
  visible
}) => {
  const follicleRef = useRef<THREE.Group>(null);
  const tubuleRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (follicleRef.current) {
      follicleRef.current.rotation.y = t * 0.04;
    }
  });

  const { process, follicle, seminiferousTubule, anatomicalContext } = snapshot;
  const level = anatomicalContext?.level;
  const isMacroScale = level === 'L0_HUMAN_BODY' || level === 'L1_REPRODUCTIVE_SYSTEM' || level === 'L2_ORGAN_OVARY_TESTIS' || level === 'L3_TISSUE_CORTEX_TUBULE';
  const isMolecular = level === 'L11_MOLECULAR_MACHINERY';

  if (!visible && !isMacroScale && !isMolecular) return null;

  // --- L0: WHOLE HUMAN ORGANISM HOLOGRAPHIC SILHOUETTE ---
  if (level === 'L0_HUMAN_BODY') {
    return (
      <group position={[0, 0, 0]}>
        {/* Holographic Body Wireframe Shell */}
        <mesh position={[0, 4, 0]}>
          <cylinderGeometry args={[8, 12, 45, 16, 8, true]} />
          <meshStandardMaterial color="#06B6D4" wireframe transparent opacity={0.25} />
        </mesh>
        <mesh position={[0, 30, 0]}>
          <sphereGeometry args={[6, 16, 16]} />
          <meshStandardMaterial color="#06B6D4" wireframe transparent opacity={0.25} />
        </mesh>
        {/* Anatomical Compass / Pelvic Locus Beacon */}
        <mesh position={[0, -2, 0]}>
          <torusGeometry args={[14, 0.3, 8, 48]} />
          <meshStandardMaterial color="#38BDF8" emissive="#0284C7" emissiveIntensity={0.8} />
        </mesh>
        <mesh position={[0, -2, 0]}>
          <sphereGeometry args={[2.0, 16, 16]} />
          <meshStandardMaterial color="#F43F5E" emissive="#BE123C" emissiveIntensity={0.9} />
        </mesh>
      </group>
    );
  }

  // --- L1: REPRODUCTIVE SYSTEM CONTEXT ---
  if (level === 'L1_REPRODUCTIVE_SYSTEM') {
    const isFemale = process === 'OOGENESIS';
    return (
      <group position={[0, 0, 0]}>
        {/* Pelvic Arches */}
        <mesh position={[-16, 0, 0]} rotation={[0, 0, 0.4]}>
          <cylinderGeometry args={[2.5, 3.5, 28, 16]} />
          <meshStandardMaterial color="#64748B" roughness={0.6} transparent opacity={0.3} />
        </mesh>
        <mesh position={[16, 0, 0]} rotation={[0, 0, -0.4]}>
          <cylinderGeometry args={[2.5, 3.5, 28, 16]} />
          <meshStandardMaterial color="#64748B" roughness={0.6} transparent opacity={0.3} />
        </mesh>
        {/* Gonadal Vascular Plexus Arches */}
        <mesh position={[0, 6, 0]}>
          <torusGeometry args={[10, 0.35, 8, 32]} />
          <meshStandardMaterial color="#EF4444" emissive="#B91C1C" emissiveIntensity={0.6} />
        </mesh>
        <mesh position={[0, -6, 0]}>
          <torusGeometry args={[10, 0.35, 8, 32]} />
          <meshStandardMaterial color="#3B82F6" emissive="#1D4ED8" emissiveIntensity={0.6} />
        </mesh>
        {/* Organ Position Sphere */}
        <mesh position={[0, 0, 0]}>
          <sphereGeometry args={[8.0, 24, 24]} />
          <meshStandardMaterial color={isFemale ? '#FDA4AF' : '#93C5FD'} transparent opacity={0.2} roughness={0.5} />
        </mesh>
      </group>
    );
  }

  // --- L2: GONADAL ORGAN GROSS ANATOMY (Ovary / Testis) ---
  if (level === 'L2_ORGAN_OVARY_TESTIS') {
    const isFemale = process === 'OOGENESIS';
    return (
      <group position={[0, 0, 0]}>
        {/* Tunica Albuginea Capsule */}
        <mesh scale={[1.4, 1.0, 1.0]}>
          <sphereGeometry args={[18.0, 32, 32]} />
          <meshPhysicalMaterial
            color={isFemale ? '#FDE047' : '#94A3B8'}
            roughness={0.4}
            transmission={0.6}
            thickness={2.0}
            transparent
            opacity={0.22}
            depthWrite={false}
          />
        </mesh>
        {/* Germinal Epithelium / Surface Lobules Wireframe */}
        <mesh scale={[1.45, 1.05, 1.05]}>
          <sphereGeometry args={[18.0, 24, 24]} />
          <meshStandardMaterial color={isFemale ? '#FB7185' : '#38BDF8'} wireframe transparent opacity={0.15} />
        </mesh>
      </group>
    );
  }

  // --- L3: TISSUE LEVEL (Ovarian Cortex / Seminiferous Epithelium) ---
  if (level === 'L3_TISSUE_CORTEX_TUBULE') {
    return (
      <group position={[0, 0, 0]}>
        {/* Interstitial Stroma Bed */}
        <mesh position={[0, 0, -10]}>
          <planeGeometry args={[60, 60]} />
          <meshStandardMaterial color="#1E293B" roughness={0.8} transparent opacity={0.35} />
        </mesh>
        {/* Neighboring Follicle / Tubule cross-sections */}
        {[-22, 22].map((xOff, idx) => (
          <mesh key={idx} position={[xOff, 0, 0]}>
            <sphereGeometry args={[12.0, 16, 16]} />
            <meshStandardMaterial color="#475569" wireframe transparent opacity={0.2} />
          </mesh>
        ))}
      </group>
    );
  }

  // --- L11: MOLECULAR MACHINERY (Kinesin, Aurora B, Separase) ---
  if (level === 'L11_MOLECULAR_MACHINERY') {
    return (
      <group position={[0, 0, 0]}>
        {/* Kinesin-5 Bipolar Homotetramer Motor Heads */}
        {[-3, 3].map((xOff, i) => (
          <group key={`kinesin_${i}`} position={[xOff, 0, 0]}>
            <mesh position={[0, 1.2, 0]}>
              <sphereGeometry args={[0.6, 12, 12]} />
              <meshStandardMaterial color="#F59E0B" emissive="#D97706" emissiveIntensity={0.8} />
            </mesh>
            <mesh position={[0, -1.2, 0]}>
              <sphereGeometry args={[0.6, 12, 12]} />
              <meshStandardMaterial color="#F59E0B" emissive="#D97706" emissiveIntensity={0.8} />
            </mesh>
            <mesh position={[0, 0, 0]}>
              <cylinderGeometry args={[0.15, 0.15, 2.4, 8]} />
              <meshStandardMaterial color="#B45309" roughness={0.3} />
            </mesh>
          </group>
        ))}
        {/* Aurora B Kinase Toroidal Catalytic Ring */}
        <mesh position={[0, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.6, 0.25, 12, 24]} />
          <meshStandardMaterial color="#A855F7" emissive="#7E22CE" emissiveIntensity={0.9} />
        </mesh>
      </group>
    );
  }

  // --- OOGENESIS FOLLICULAR ARCHITECTURE ---
  if (process === 'OOGENESIS' && follicle) {
    const isGraafian = follicle.stage === 'GRAAFIAN_PREOVULATORY';
    const isAntral = follicle.stage === 'EARLY_ANTRAL' || isGraafian;
    const isPrimordial = follicle.stage === 'PRIMORDIAL';

    return (
      <group ref={follicleRef} position={[0, 0, 0]}>
        {/* 1. Zona Pellucida: Glycoprotein Envelope immediately surrounding Oocyte */}
        <mesh>
          <sphereGeometry args={[11.5, 32, 32]} />
          <meshPhysicalMaterial
            color="#38BDF8"
            roughness={0.1}
            transmission={0.8}
            thickness={1.5}
            transparent
            opacity={0.35}
            depthWrite={false}
          />
        </mesh>

        {/* 2. Corona Radiata: Radial somatic cells anchored to Zona Pellucida */}
        {!isPrimordial && (
          <mesh>
            <sphereGeometry args={[13.0, 24, 24]} />
            <meshStandardMaterial
              color="#FBBF24"
              wireframe
              transparent
              opacity={0.25}
            />
          </mesh>
        )}

        {/* 3. Antral Fluid Cavity (Large eccentric crescent in Antral / Graafian stages) */}
        {isAntral && (
          <mesh position={[7.0, -2.0, 3.0]}>
            <sphereGeometry args={[12.0, 24, 24]} />
            <meshStandardMaterial
              color="#0284C7"
              roughness={0.3}
              transparent
              opacity={0.15}
              depthWrite={false}
            />
          </mesh>
        )}

        {/* 4. Multilayered Granulosa Shell */}
        {!isPrimordial && (
          <mesh>
            <sphereGeometry args={[20.0, 32, 32]} />
            <meshStandardMaterial
              color="#EAB308"
              roughness={0.6}
              transparent
              opacity={0.12}
              depthWrite={false}
            />
          </mesh>
        )}

        {/* 5. Theca Interna & Externa Fibrous Boundary */}
        {isAntral && (
          <mesh>
            <sphereGeometry args={[22.5, 32, 32]} />
            <meshStandardMaterial
              color="#BE123C"
              roughness={0.8}
              transparent
              opacity={0.1}
              wireframe
            />
          </mesh>
        )}
      </group>
    );
  }

  // --- SPERMATOGENESIS SEMINIFEROUS EPITHELIUM ARCHITECTURE ---
  if (process === 'SPERMATOGENESIS' && seminiferousTubule) {
    const isBasal = seminiferousTubule.activeCompartment === 'BASAL';
    const isBTB = seminiferousTubule.activeCompartment === 'BLOOD_TESTIS_BARRIER';
    const isLumen = seminiferousTubule.activeCompartment === 'LUMEN';
    const btbIntact = seminiferousTubule.btbTightJunctionsIntact;

    return (
      <group ref={tubuleRef} position={[0, 0, 0]}>
        {/* 1. Basement Membrane (Outer cylindrical wall of Seminiferous Tubule) */}
        <mesh position={[0, -14, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[24, 24, 60, 32, 1, true]} />
          <meshStandardMaterial
            color="#475569"
            roughness={0.7}
            transparent
            opacity={0.15}
            side={THREE.DoubleSide}
          />
        </mesh>

        {/* 2. Blood-Testis Barrier: Claudin-11 tight junctions ribbon */}
        <mesh position={[0, -6, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[20, 0.4, 16, 64]} />
          <meshStandardMaterial
            color={btbIntact ? '#10B981' : '#EF4444'}
            emissive={btbIntact ? '#065F46' : '#991B1B'}
            emissiveIntensity={0.6}
            roughness={0.3}
          />
        </mesh>

        {/* 3. Sertoli Nurse Cell Cytoplasmic Pillars */}
        {[-12, 0, 12].map((xOffset, i) => (
          <mesh key={`sertoli_${i}`} position={[xOffset, -2, -5]} rotation={[0, 0, 0.05 * (i - 1)]}>
            <cylinderGeometry args={[2.5, 4.0, 22, 16]} />
            <meshPhysicalMaterial
              color="#A855F7"
              roughness={0.4}
              transparent
              opacity={0.2}
              depthWrite={false}
            />
          </mesh>
        ))}

        {/* 4. Tubule Central Lumen (Adluminal inner zone) */}
        <mesh position={[0, 10, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[10, 10, 50, 24, 1, true]} />
          <meshStandardMaterial
            color="#06B6D4"
            roughness={0.5}
            transparent
            opacity={0.08}
            wireframe
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>
    );
  }

  return null;
};
