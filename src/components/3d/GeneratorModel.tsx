'use client';

import React from 'react';
import { useSimulation } from '@/context/SimulationContext';
import { PermanentMagnets } from './PermanentMagnets';
import { RotorAssembly } from './RotorAssembly';
import { CollectorAssembly } from './CollectorAssembly';
import { MagneticFieldLines } from './MagneticFieldLines';
import { ExternalCircuit } from './ExternalCircuit';
import { VectorOverlays } from './VectorOverlays';
import { TorqueVisualizer } from './TorqueVisualizer';
import { EnergyFlowVisualizer } from './EnergyFlowVisualizer';
import { GeneratorHousing } from './GeneratorHousing';
import { Labels3D } from './Labels3D';

export const GeneratorModel: React.FC = () => {
  const { config } = useSimulation();
  const { explodedViewProgress, coilLength } = config;

  return (
    <group position={[0, 0, 0]}>
      {/* Heavy Base Bedplate & Outer End-Shields */}
      <GeneratorHousing explodedOffset={explodedViewProgress} />

      {/* Field Magnets (N and S Poles with Curved Pole Shoes / Multi-Pole Stator) */}
      <PermanentMagnets explodedOffset={explodedViewProgress} />

      {/* Rotating Rotor Assembly (Shaft, Core, Dynamic Armature Coil) */}
      <RotorAssembly explodedOffset={explodedViewProgress} />

      {/* Collector Assembly: Continuous Slip Rings (AC) vs Split-Ring Commutator (DC) with Spring-Loaded Brushes */}
      <CollectorAssembly
        baseZPosition={-coilLength / 2 - 0.85}
        explodedOffset={explodedViewProgress}
      />

      {/* 3D Drive Torque & Opposing Lenz Counter-Torque Vectors */}
      <TorqueVisualizer explodedOffset={explodedViewProgress} />

      {/* Animated Energy Flow Streamlines (Mechanical -> Electromagnetic -> Electrical Load) */}
      <EnergyFlowVisualizer explodedOffset={explodedViewProgress} />

      {/* Animated Magnetic Field Streamlines */}
      <MagneticFieldLines explodedOffset={explodedViewProgress} />

      {/* External Circuit with Pulsing Bulb and Deflecting Galvanometer */}
      <ExternalCircuit
        baseZPosition={-coilLength / 2 - 0.85}
        explodedOffset={explodedViewProgress}
      />

      {/* Educational Fleming's Right-Hand Rule Vector Overlays */}
      <VectorOverlays explodedOffset={explodedViewProgress} />

      {/* 3D Component Callout Labels */}
      <Labels3D explodedOffset={explodedViewProgress} />
    </group>
  );
};
