'use client';

import React from 'react';
import { useSimulation } from '@/context/SimulationContext';
import { CameraPreset } from '@/simulation/types';
import { IconSearch } from '@/components/icons/AppIcons';

interface ComponentDetails {
  name: string;
  category: string;
  role: string;
  material: string;
  governingLaw: string;
  formula: string;
  engineeringNotes: string;
  cameraPreset: CameraPreset;
}

const COMPONENT_DATABASE: Record<string, ComponentDetails> = {
  magnets: {
    name: 'Field Magnets / Salient Pole Stator',
    category: 'Electromagnetic Field Subsystem',
    role: 'Establishes the steady magnetic flux density (B) across the armature air gap.',
    material: 'Neodymium-Iron-Boron (NdFeB) / Grain-oriented electrical silicon steel laminations',
    governingLaw: 'Gauss’s Law for Magnetism & Ampere’s Circuital Law',
    formula: 'B = μ · H, Φ = ∫ B · dA',
    engineeringNotes: 'Curved pole shoes ensure a uniform radial magnetic field across the air gap, preventing high fringing flux and cogging torque.',
    cameraPreset: 'front',
  },
  coil: {
    name: 'Armature Coil Windings',
    category: 'Active Conductor Subsystem',
    role: 'Rotates through the magnetic field to cut magnetic flux lines, inducing electromotive force.',
    material: 'Oxygen-free high-conductivity (OFHC) electrolytic copper (ρ ≈ 1.68 × 10⁻⁸ Ω·m) with polyimide enamel insulation',
    governingLaw: 'Faraday-Neumann-Lenz Law of Induction',
    formula: 'ℰ = -N · (dΦ/dt) = N · B · A · ω · sin(θ)',
    engineeringNotes: 'Multi-turn windings are tightly bound in insulated slots. High copper fill factor minimizes I²R copper thermal losses.',
    cameraPreset: 'coilCloseUp',
  },
  collector: {
    name: 'Collector Assembly (Slip Rings / Split Ring)',
    category: 'Electrical Commutation Subsystem',
    role: 'Transfers induced alternating current (Slip Rings) or mechanically rectified direct current (Split Ring) to stationary circuit.',
    material: 'Phosphor bronze / hard-drawn brass rings insulated by natural mica or phenolic resin',
    governingLaw: 'Ohm’s Law & Sliding Contact Surface Mechanics',
    formula: 'V_terminal = ℰ_induced - I · r_internal - V_brush_drop',
    engineeringNotes: 'In split-ring commutators, mica insulation gaps prevent short-circuiting opposite poles while carbon brushes bridge segments at neutral plane.',
    cameraPreset: 'collectorCloseUp',
  },
  brushes: {
    name: 'Carbon Graphite Brushes & Holders',
    category: 'Sliding Contact Subsystem',
    role: 'Maintains low-friction electrical contact with rotating slip rings or commutator segments under constant spring pressure.',
    material: 'Electrographite carbon block with braided electrolytic copper pigtail shunts and phosphor bronze tension springs',
    governingLaw: 'Contact Voltage Drop & Archard Wear Equation',
    formula: 'ΔV_brush ≈ 1.0V - 2.0V (bipolar total)',
    engineeringNotes: 'Spring pressure is calibrated (15–25 kPa) to balance minimal electrical arcing against mechanical abrasive friction.',
    cameraPreset: 'collectorCloseUp',
  },
  shaft: {
    name: 'Machined Steel Rotor Shaft & Core',
    category: 'Mechanical Drive Subsystem',
    role: 'Transmits prime-mover mechanical drive torque and provides a low-reluctance magnetic flux path.',
    material: 'High-tensile forged steel (shaft); thin laminated silicon steel sheets (0.35–0.5 mm) with varnish insulation (core)',
    governingLaw: 'Mechanical Torque & Torsional Shear Stress',
    formula: 'P_mech = τ · ω_m, τ_counter = (P_elec) / ω_m',
    engineeringNotes: 'Armature core is laminated axially to suppress circular Foucault eddy currents, slashing parasitic core losses.',
    cameraPreset: 'rotorCloseUp',
  },
  housing: {
    name: 'Generator Frame & Bearing End-Shields',
    category: 'Structural Containment Subsystem',
    role: 'Supports precision rolling-element bearings, protects internal active components, and serves as magnetic return yoke.',
    material: 'Heavy gray cast iron (ASTM A48) / Die-cast aluminum alloy',
    governingLaw: 'Structural Rigidity & Thermal Dissipation',
    formula: 'R_th = ΔT / P_loss',
    engineeringNotes: 'Precision-machined bearing spigots maintain concentricity of rotor shaft to keep the critical air gap uniform.',
    cameraPreset: 'fullMachine',
  },
  rotor: {
    name: 'Laminated Armature Rotor & Shaft Assembly',
    category: 'Rotating Core Subsystem',
    role: 'Houses the multi-turn armature winding within low-reluctance silicon steel core slots to concentrate magnetic flux.',
    material: '0.35mm high-permeability silicon steel laminations with insulating varnish coating',
    governingLaw: 'Magnetic Reluctance & Faraday Induction',
    formula: 'Φ = B · A · cos(θ_e), ℰ = -N · (dΦ/dt)',
    engineeringNotes: 'Stacking thin insulated laminations forces eddy currents into microscopic loops, reducing unwanted heat dissipation by >90%.',
    cameraPreset: 'rotorCloseUp',
  },
};

export const ComponentInspectionCard: React.FC = () => {
  const { config, setInspectedComponent, setCameraPreset } = useSimulation();
  const { inspectedComponent } = config;

  if (!inspectedComponent) return null;

  const details = COMPONENT_DATABASE[inspectedComponent] || COMPONENT_DATABASE['coil'];

  return (
    <div className="fixed bottom-24 right-6 z-40 max-w-sm w-full bg-surface-dark/95 border border-amber-500/40 rounded-xl shadow-2xl backdrop-blur-md overflow-hidden animate-in fade-in slide-in-from-bottom-2 duration-200">
      {/* Card Header */}
      <div className="px-4 py-2.5 bg-gradient-to-r from-amber-950/80 to-canvas-dark border-b border-border-dark flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
          <span className="font-semibold text-xs text-amber-200 uppercase tracking-wider">
            Component Inspector
          </span>
        </div>
        <button
          onClick={() => setInspectedComponent(null)}
          className="text-zinc-400 hover:text-white text-sm font-mono px-1 rounded hover:bg-zinc-800"
          title="Close inspection"
        >
          ✕
        </button>
      </div>

      {/* Card Body */}
      <div className="p-4 space-y-3 text-xs">
        <div>
          <span className="text-[10px] uppercase font-mono text-zinc-400">{details.category}</span>
          <h3 className="text-sm font-bold text-white mt-0.5">{details.name}</h3>
          <p className="text-zinc-300 text-[11px] mt-1 leading-relaxed">{details.role}</p>
        </div>

        {/* Engineering Material Specs */}
        <div className="p-2.5 bg-canvas-dark rounded-lg border border-border-dark space-y-1 font-mono text-[10px]">
          <div className="text-zinc-400 font-semibold">Material &amp; Construction:</div>
          <div className="text-amber-300 leading-normal">{details.material}</div>
        </div>

        {/* Governing Equation */}
        <div className="p-2.5 bg-canvas-dark rounded-lg border border-border-dark space-y-1 font-mono text-[10px]">
          <div className="text-zinc-400 font-semibold">{details.governingLaw}:</div>
          <div className="text-cyan-300 font-bold">{details.formula}</div>
        </div>

        {/* Practical Engineering Notes */}
        <div className="text-[11px] text-zinc-300 leading-normal bg-zinc-900/60 p-2.5 rounded-lg border border-zinc-800">
          <span className="font-semibold text-zinc-400 block text-[10px] uppercase font-mono mb-1">
            Engineering Insights:
          </span>
          {details.engineeringNotes}
        </div>

        {/* Card Actions */}
        <div className="pt-1 flex items-center justify-between gap-2">
          <button
            onClick={() => setCameraPreset(details.cameraPreset)}
            className="flex-1 py-1.5 px-3 bg-amber-600 hover:bg-amber-500 text-black font-semibold text-xs rounded-lg transition-colors flex items-center justify-center gap-1.5 shadow-sm"
          >
            <IconSearch className="w-3.5 h-3.5" />
            <span>Camera Close-Up</span>
          </button>
          <button
            onClick={() => setInspectedComponent(null)}
            className="py-1.5 px-3 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs rounded-lg transition-colors"
          >
            Dismiss
          </button>
        </div>
      </div>
    </div>
  );
};
