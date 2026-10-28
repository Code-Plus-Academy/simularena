'use client';

import React, { useState } from 'react';
import { useThree, useFrame } from '@react-three/fiber';
import { useSimulation } from '@/context/SimulationContext';
import { Html } from '@react-three/drei';
import * as THREE from 'three';

interface Labels3DProps {
  explodedOffset?: number;
}

export const Labels3D: React.FC<Labels3DProps> = ({ explodedOffset = 0 }) => {
  const { config, setInspectedComponent, focusComponent } = useSimulation();
  const { camera } = useThree();

  const {
    showLabels,
    labelMode,
    poleCount,
    collectorType,
    coilWidth,
    coilLength,
    airGapMM,
    inspectedComponent,
    focusMode,
  } = config;

  // Track camera distance to generator center [0, 0, -0.3]
  const [camDistance, setCamDistance] = useState<number>(6.5);
  const centerVec = React.useMemo(() => new THREE.Vector3(0, 0, -0.3), []);

  useFrame(() => {
    const dist = camera.position.distanceTo(centerVec);
    // Only update state if distance tier changed significantly to avoid excess re-renders
    if (Math.abs(dist - camDistance) > 0.4) {
      setCamDistance(dist);
    }
  });

  // In presentation mode or when explicitly disabled, hide all 3D labels
  if (!showLabels || labelMode === 'presentation') return null;

  // Distance tiers:
  // < 2.8: Very close zoom (inspecting wires, commutator, brush contacts). Hide all labels to avoid obstruction!
  // 2.8 - 4.8: Medium-close zoom. Render micro-dots.
  // 4.8+: Standard/Far view. Render compact pill badges.
  const isTooClose = camDistance < 2.6;
  if (isTooClose && !inspectedComponent) return null;

  const isMicro = camDistance < 4.2;

  const gapUnits = Math.max(0.12, airGapMM * 0.015) + (config.isEducationalView ? 0.30 : 0);
  const halfCoilW = coilWidth / 2;
  const northX = halfCoilW + gapUnits + 0.42 + explodedOffset * 1.5;
  const southX = -halfCoilW - gapUnits - 0.42 - explodedOffset * 1.5;

  const pillClass = (id: string, dotColor: string) => {
    const isSelected = inspectedComponent === id;
    return `group cursor-pointer select-none inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-sans font-medium whitespace-nowrap shadow-sm backdrop-blur-md border transition-all duration-150 ${
      isSelected
        ? 'bg-zinc-900/95 border-amber-400 text-white ring-1 ring-amber-400 scale-105'
        : 'bg-zinc-950/80 hover:bg-zinc-900 border-zinc-700/60 hover:border-zinc-500 text-zinc-300 hover:text-white opacity-85 hover:opacity-100'
    }`;
  };

  const shouldShow = (category: string) => {
    if (focusMode === 'none') return true;
    if (focusMode === 'magnetic' || focusMode === 'flux') return category === 'magnets';
    if (focusMode === 'emf') return category === 'coil' || category === 'magnets';
    if (focusMode === 'current') return category === 'coil' || category === 'collector';
    if (focusMode === 'torque' || focusMode === 'energy') return category === 'shaft' || category === 'coil';
    return true;
  };

  return (
    <group>
      {/* 1. Field Magnets / Stator Label */}
      {shouldShow('magnets') && (
        <>
          {poleCount === 2 ? (
            <>
              <Html position={[northX, 1.05, 0]} center distanceFactor={8}>
                <div
                  onClick={() => focusComponent('magnets')}
                  className={pillClass('magnets', 'bg-red-500')}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-red-500 shrink-0" />
                  <span>{isMicro ? 'N' : 'North Pole'}</span>
                </div>
              </Html>

              <Html position={[southX, 1.05, 0]} center distanceFactor={8}>
                <div
                  onClick={() => focusComponent('magnets')}
                  className={pillClass('magnets', 'bg-blue-500')}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-500 shrink-0" />
                  <span>{isMicro ? 'S' : 'South Pole'}</span>
                </div>
              </Html>
            </>
          ) : (
            <Html position={[0, 2.05 + explodedOffset * 0.8, 0]} center distanceFactor={8}>
              <div
                onClick={() => focusComponent('magnets')}
                className={pillClass('magnets', 'bg-indigo-400')}
              >
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 shrink-0" />
                <span>{isMicro ? `${poleCount}P` : `${poleCount}-Pole Stator`}</span>
              </div>
            </Html>
          )}
        </>
      )}

      {/* 2. Armature Coil Label */}
      {shouldShow('coil') && (
        <Html position={[0, 1.15 + explodedOffset * 0.8, 0]} center distanceFactor={8}>
          <div
            onClick={() => focusComponent('coil')}
            className={pillClass('coil', 'bg-amber-400')}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0" />
            <span>{isMicro ? 'Coil' : 'Armature Coil'}</span>
          </div>
        </Html>
      )}

      {/* 3. Collector (Slip Rings / Commutator) Label */}
      {shouldShow('collector') && (
        <Html position={[0.65, 0.35, -1.75]} center distanceFactor={8}>
          <div
            onClick={() => focusComponent('collector')}
            className={pillClass('collector', 'bg-cyan-400')}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 shrink-0" />
            <span>{collectorType === 'slipRing' ? (isMicro ? 'Rings' : 'Slip Rings') : (isMicro ? 'Comm' : 'Commutator')}</span>
          </div>
        </Html>
      )}

      {/* 4. Drive Shaft Label */}
      {shouldShow('shaft') && !isMicro && (
        <Html position={[0, -0.4, 1.45]} center distanceFactor={8}>
          <div
            onClick={() => focusComponent('shaft')}
            className={pillClass('shaft', 'bg-slate-400')}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-slate-400 shrink-0" />
            <span>Drive Shaft</span>
          </div>
        </Html>
      )}

      {/* 5. Drive Pulley Label */}
      {shouldShow('shaft') && !isMicro && (
        <Html position={[0, 0.45, coilLength / 2 + 1.15]} center distanceFactor={8}>
          <div
            onClick={() => focusComponent('shaft')}
            className={pillClass('shaft', 'bg-emerald-400')}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
            <span>Drive Pulley</span>
          </div>
        </Html>
      )}
    </group>
  );
};
