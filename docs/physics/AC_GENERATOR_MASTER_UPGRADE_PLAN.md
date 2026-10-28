# Implementation Plan: AC Generator 3D Master Laboratory Upgrade (Refined Edition)

Elevate the existing AC Generator 3D simulator from a technically impressive interactive model into a **world-class, high-fidelity, scientifically coherent virtual engineering laboratory**.

---

## 1. Baseline Audit & Feature Classification

The current codebase ([`src/app/page.tsx`](file:///e:/code_plus_academy/Simulations_kapse_Toppers%20Academy/src/app/page.tsx)) provides a working foundation: Next.js 15, React 19, Three.js/R3F, a decoupled 60 FPS physics engine, dynamic coil turns, basic magnetic field and current flow shaders, a dual-trace oscilloscope, formula inspector, basic exploded view, and guided tour.

To ensure surgical engineering without unnecessary rewrites, all planned enhancements are categorized:

| Category | Component / Feature | Current State | Target Enhancement |
| :--- | :--- | :--- | :--- |
| **Existing (Preserve)** | Core R3F Canvas & Studio Lights | Working baseline | Refine materials, contact shadows, studio floor grid |
| **Existing (Preserve)** | Decoupled 60 FPS Engine | Working baseline | Upgrade state vector with torque, multi-pole, and energy balance |
| **Existing (Modify)** | [`ArmatureCoil.tsx`](file:///e:/code_plus_academy/Simulations_kapse_Toppers%20Academy/src/components/3d/ArmatureCoil.tsx) | Generates $N$ loops | Add "Winding Quality" system, varnish sheen, conventional vs. electron flow, EMF highlight |
| **Existing (Modify)** | [`PermanentMagnets.tsx`](file:///e:/code_plus_academy/Simulations_kapse_Toppers%20Academy/src/components/3d/PermanentMagnets.tsx) | 2-pole curved shoes | Add multi-pole stator array ($P = 2, 4, 6, 8, 12$), field coils, click-to-inspect |
| **Existing (Modify)** | [`GeneratorHousing.tsx`](file:///e:/code_plus_academy/Simulations_kapse_Toppers%20Academy/src/components/3d/GeneratorHousing.tsx) | Basic bedplate & end-shields | Add X-Ray / Transparent mode, realistic bearing journals, mounting flanges |
| **Existing (Modify)** | [`LiveWaveform.tsx`](file:///e:/code_plus_academy/Simulations_kapse_Toppers%20Academy/src/components/ui/LiveWaveform.tsx) | EMF & Flux traces | Add independent trace toggles ($V_t, I, P$), rectified DC mode, clickable phase markers, jog buttons |
| **Existing (Modify)** | [`Labels3D.tsx`](file:///e:/code_plus_academy/Simulations_kapse_Toppers%20Academy/src/components/3d/Labels3D.tsx) | Fixed billboards | Contextual display modes (Default, Inspect, Educational, Presentation) to prevent clutter |
| **Existing (Modify)** | [`CameraController.tsx`](file:///e:/code_plus_academy/Simulations_kapse_Toppers%20Academy/src/components/3d/CameraController.tsx) | 7 presets | 9 smooth cinematic presets with component close-ups and slerp interpolation |
| **Existing (Modify)** | [`ControlPanel.tsx`](file:///e:/code_plus_academy/Simulations_kapse_Toppers%20Academy/src/components/ui/ControlPanel.tsx) | Basic sliders & tabs | Grid presets, time-scale controls ($0.1\times \to 4\times$), true step mode, collector switch |
| **NEW** | [`CollectorAssembly.tsx`](file:///e:/code_plus_academy/Simulations_kapse_Toppers%20Academy/src/components/3d/CollectorAssembly.tsx) | *None* | Swappable dual slip rings (AC) vs. split-ring commutator (DC) with brush holders |
| **NEW** | [`TorqueVisualizer.tsx`](file:///e:/code_plus_academy/Simulations_kapse_Toppers%20Academy/src/components/3d/TorqueVisualizer.tsx) | *None* | 3D drive torque & Lenz counter-torque vectors attached to shaft |
| **NEW** | [`EnergyFlowVisualizer.tsx`](file:///e:/code_plus_academy/Simulations_kapse_Toppers%20Academy/src/components/3d/EnergyFlowVisualizer.tsx) | *None* | Subtle animated streamlines showing mechanical $\to$ magnetic $\to$ electrical $\to$ thermal dissipation |
| **NEW** | [`ComponentInspectionCard.tsx`](file:///e:/code_plus_academy/Simulations_kapse_Toppers%20Academy/src/components/ui/ComponentInspectionCard.tsx) | *None* | Hover highlight & persistent click modal showing specs, equations, and materials |
| **NEW** | [`StepByStepCalculationModal.tsx`](file:///e:/code_plus_academy/Simulations_kapse_Toppers%20Academy/src/components/ui/StepByStepCalculationModal.tsx) | *None* | 12-stage live mathematical derivation modal with current numerical substitutions |
| **NEW** | [`WhatIfExperimentModal.tsx`](file:///e:/code_plus_academy/Simulations_kapse_Toppers%20Academy/src/components/ui/WhatIfExperimentModal.tsx) | *None* | Guided cause-and-effect inquiry cards ("Double N", "Double RPM", "Multi-Pole", "Load Variation") |
| **NEW** | High-Res Capture Engine | *None* | Offscreen canvas rendering for 1080p, 1440p, 4K, $2\times, 4\times$ publication screenshots |

---

## 2. Top-Level Visual Fidelity & Refinement Pass

```
                   ┌─────────────────────────────────────────────────────────┐
                   │               PHYSICALLY ENGINEERED MACHINE             │
                   │  • Machined Steel Shaft & Laminated Armature Core       │
                   │  • Salient Stator Poles with Curved Shoes & Field Coils │
                   │  • Dual Slip Rings ↔ Split-Ring Commutator Assembly    │
                   │  • Spring-Loaded Graphite Brushes & Braided Pigtails    │
                   └────────────────────────────┬────────────────────────────┘
                                                │
         ┌──────────────────────────────────────┼──────────────────────────────────────┐
         ▼                                      ▼                                      ▼
┌──────────────────┐                  ┌──────────────────┐                  ┌──────────────────┐
│  Winding Quality │                  │ Studio Lighting  │                  │  Contextual HUD  │
├──────────────────┤                  ├──────────────────┤                  ├──────────────────┤
│ Exact N physics  │                  │ Controlled Key,  │                  │ Default: Clean   │
│ N <= 50: strands │                  │ Fill, Rim lights │                  │ Hover: Highlight │
│ N > 50: bundled  │                  │ Contact shadows  │                  │ Inspect: Specs   │
│ Visual status tag│                  │ Studio grid      │                  │ Present: No UI   │
└──────────────────┘                  └──────────────────┘                  └──────────────────┘
```

### 2.1 Mechanical Realism (Moving Beyond Primitives)
- **Rotor Assembly**: Steel drive shaft with keyways, knurled drive coupling, flanged end-journals, and laminated silicon-steel rotor core with distinct radial winding slots.
- **Armature Windings**: Formed copper coils with realistic rectangular loop end-turns, insulating tape wraps on slot exits, and varnish sheen.
- **Collector Switch**:
  * *Slip Rings (AC)*: Two polished brass continuous rings separated by a dark phenolic insulating spacer.
  * *Split-Ring Commutator (DC)*: Semicircular brass commutator segments separated by mica insulation slots ($180^\circ$ split), showing physical brush commutation.
- **Brushes**: Real graphite carbon blocks inside flanged brass guide boxes with helical tension springs and flexible braided copper leads.
- **Stator Assembly**: Cast-iron stator frame with curved pole shoes that closely embrace the rotor circumference with an authentic air gap.

### 2.2 Winding Visualization Quality System
- **Exact Physics**: The numerical turn count $N$ (e.g. $137$ turns) is directly fed into Faraday's equation: $\mathcal{E}(t) = N \cdot B \cdot A \cdot \omega_e \cdot \sin(\theta_e)$.
- **Adaptive Visual Density**:
  * For $N \le 20$: Exact individual wire loops with spacing.
  * For $21 \le N \le 60$: Multi-strand slot filling with realistic bundle layering.
  * For $N > 60$: High-density bundle representation (32-40 visible conductor passes packed inside the armature slots) with a visual status tag: `Turns: 137 (Visualized: Optimized Bundle)`.
- **Wire Materials**: Copper metallic PBR with subtle normal variation and specular gloss, contrasting against dark insulating wedges.

### 2.3 Studio Lighting & Shading
- Three-point lighting rig: Key directional light (1.8 intensity, crisp bias-controlled soft shadows), Fill light (0.8 intensity, cool blue bounce), and Rim light (1.2 intensity, warm highlight accentuating metallic edges).
- Studio ground grid with depth fading and realistic contact shadow beneath bedplate.
- Subtle bloom restricted to active field lines, current pulses, and bulb filament — strictly avoiding generic neon glow across machine components.

### 2.4 Information Hierarchy & Contextual 3D Labels
To eliminate visual clutter, labels are organized into 5 distinct operational modes:
1. **Default Mode**: Clean, unobtrusive view showing only essential orientation indicators.
2. **Inspection Mode**: Subtle hovering highlights components; clicking pins a detailed engineering card with live metrics and specs.
3. **Educational / Focus Mode**: Only objects pertinent to the active concept (e.g. EMF Focus highlights coil and voltage; Torque Focus highlights shaft vectors) are emphasized, dimming unrelated parts.
4. **Presentation Mode**: Completely hides all side panels, drawers, and annotations for clean classroom projection.
5. **Debug / Engineering Mode**: Shows all 3D callouts and vector coordinate axes.

### 2.5 Refined Camera System & Close-Ups
Nine camera presets with smooth cinematic interpolation:
- `Isometric`: Balanced overview of generator and load bench.
- `Front`: View along the drive shaft showing air gap and pole shoes.
- `Side`: Direct view of magnetic field profile.
- `Top`: Plan view showing coil area cutting flux.
- `Rotor Close-up`: Focused view on armature core and windings.
- `Coil Close-up`: Micro-view of conductor bundles in the air gap.
- `Collector Close-up`: Macro-view of slip rings / split-ring commutator and carbon brush contacts.
- `Internal View`: Deep perspective through transparent casing.
- `Full Machine`: Wide laboratory overview including external load bench and galvanometer.

### 2.6 Magnetic Field Visualization Levels
- **Off**: No field lines displayed.
- **Simple**: Clean, elegant magnetic streamlines flowing smoothly from North to South pole shoes.
- **Detailed**: Dense grid of streamlines with moving directional flux indicators.
- **Cinematic**: Full streamlines with field interaction glow as conductors cut flux lines.

---

## 3. Physics & Electromagnetic Model Refinements

```mermaid
flowchart LR
    RotorAngle["Rotor Angle θ_m"] --> ElecAngle["Electrical Angle θ_e = p·θ_m"]
    ElecAngle --> Flux["Magnetic Flux Φ = B·A·cos(θ_e)"]
    Flux --> FluxRate["dΦ/dt = -B·A·ω_e·sin(θ_e)"]
    FluxRate --> InducedEMF["EMF ℰ = -N·dΦ/dt"]
    InducedEMF --> Circuit["Circuit Ohm's Law"]
    Circuit --> Current["Current I = ℰ / (R_load + R_int)"]
    Current --> TermVolt["Terminal Voltage V_t = I·R_load"]
    Current --> Losses["Copper Loss P_cu = I²·R_int"]
    Current --> CounterTorque["Lenz Counter-Torque τ_counter"]
    CounterTorque --> MechPower["Mechanical Input P_mech = τ_drive·ω_m"]
```

### 3.1 Division-by-Zero Protection & Safe Torque Modeling
To avoid numerical explosions when $\omega_m \to 0$ (stationary rotor):
- **Instantaneous Electrical Power**:
  $$P_e(t) = \mathcal{E}(t) \cdot I(t)$$
- **Electromagnetic Counter-Torque**:
  $$\tau_{\text{counter}}(t) = \begin{cases} 
    \frac{\mathcal{E}(t) \cdot I(t)}{\omega_m} = N \cdot B \cdot A \cdot p \cdot I(t) \cdot \sin(\theta_e) & \text{if } |\omega_m| \ge 0.05\text{ rad/s} \\ 
    0 & \text{if } |\omega_m| < 0.05\text{ rad/s (Stationary)} 
  \end{cases}$$
- **Steady-State Average Counter-Torque**:
  $$\tau_{\text{em,avg}} = \frac{P_{\text{elec,avg}}}{\max(0.05, |\omega_m|)}$$
  When stationary, the UI displays `Torque: 0.0 N·m (Rotor at rest)`.

### 3.2 Physical Internal Resistance Model
Rather than an arbitrary constant, internal winding resistance is derived from physical copper parameters:
$$L_{\text{turn}} = 2 \cdot (W_{\text{coil}} + L_{\text{coil}}), \quad L_{\text{total}} = N \cdot L_{\text{turn}}$$
$$A_{\text{wire}} = \pi \left(\frac{d_{\text{wire}}}{2}\right)^2, \quad \rho_{\text{copper}} = 1.68 \times 10^{-8}\ \Omega\cdot\text{m}$$
$$R_{\text{int}} = \rho_{\text{copper}} \frac{L_{\text{total}}}{A_{\text{wire}}} \times K_{\text{scale}}$$
This ensures that wider coils, longer rotors, thinner wire gauges, and more turns naturally increase internal resistance, causing realistic terminal voltage droop under load!

### 3.3 Power & Energy Balance Accounting
The simulator independently calculates and displays:
1. **Electromagnetic Generated Power**: $P_{\text{gen}}(t) = \mathcal{E}(t) \cdot I(t)$
2. **Terminal Load Power**: $P_{\text{load}}(t) = I(t)^2 \cdot R_{\text{load}} = V_t(t) \cdot I(t)$
3. **Internal Copper Losses**: $P_{\text{loss}}(t) = I(t)^2 \cdot R_{\text{int}}$
4. **Mechanical Drive Power**: $P_{\text{mech}}(t) = P_{\text{gen}}(t) + P_{\text{mech,loss}}$
5. **Electrical Efficiency**: $\eta = \frac{P_{\text{load}}}{P_{\text{mech}}} \times 100\%$

### 3.4 Multi-Pole Machine Physics
For pole count $P \in \{2, 4, 6, 8, 12\}$ and mechanical rotational speed $n$ (RPM):
$$p = \frac{P}{2} \text{ (pole pairs)}, \quad f = \frac{P \cdot n}{120} \text{ (Hz)}, \quad \omega_e = 2\pi f = p \cdot \omega_m$$
$$\theta_e = (p \cdot \theta_m) \pmod{2\pi}$$
$$\Phi(\theta_m) = B \cdot A \cdot \cos(p \cdot \theta_m), \quad \mathcal{E}(t) = N \cdot B \cdot A \cdot \omega_e \cdot \sin(p \cdot \theta_m)$$
This demonstrates why hydro-electric power plants use low-speed multi-pole alternators (e.g. 12 poles at 500 RPM $\to 50$ Hz), whereas steam turbine generators use 2-pole or 4-pole high-speed alternators (3000 RPM $\to 50$ Hz or 1800 RPM $\to 60$ Hz).

---

## 4. Proposed Changes & Implementation Steps

### Priority Hierarchy
Following Section 41 of the user directives:
1. **Physical correctness & robust mathematical engine**
2. **3D model fidelity & engineered geometry**
3. **Animation synchronization & master rotor state**
4. **Visual hierarchy, contextual labels & focus modes**
5. **Educational clarity, calculations & what-if experiments**
6. **Performance & adaptive quality**
7. **Advanced presentation, high-res capture & export**

---

### Phase 1: Physical Engine & Mathematical Model (Priority 1 & 3)

#### [MODIFY] [`src/simulation/types.ts`](file:///e:/code_plus_academy/Simulations_kapse_Toppers%20Academy/src/simulation/types.ts)
- Add collector modes: `collectorType: 'slipRing' | 'splitRing'`.
- Add pole count configuration: `poleCount: 2 | 4 | 6 | 8 | 12`.
- Add current visualization type: `currentFlowType: 'conventional' | 'electron'`.
- Add label display mode: `labelMode: 'default' | 'inspection' | 'educational' | 'presentation' | 'debug'`.
- Add concept focus mode: `focusMode: 'none' | 'magnetic' | 'flux' | 'emf' | 'current' | 'torque' | 'energy'`.
- Add visual detail level: `visualDetailLevel: 'simplified' | 'detailed'`.
- Add field visualization level: `fieldQualityLevel: 'off' | 'simple' | 'detailed' | 'cinematic'`.
- Add X-Ray mode: `isXRayMode: boolean`.
- Add inspected component ID: `inspectedComponent: string | null`.
- Expand `SimulationState` to include:
  * `electricalAngle`: number (rad)
  * `electricalFrequency`: number (Hz)
  * `terminalVoltage`: number (V)
  * `terminalVoltagePeak`: number (V)
  * `terminalVoltageRMS`: number (V)
  * `counterTorque`: number (N·m)
  * `driveTorque`: number (N·m)
  * `mechanicalPower`: number (W)
  * `copperLoss`: number (W)
  * `efficiency`: number (%)
  * `isCommutatedDC`: boolean
  * `windingQualityStatus`: string

#### [MODIFY] [`src/simulation/SimulationEngine.ts`](file:///e:/code_plus_academy/Simulations_kapse_Toppers%20Academy/src/simulation/SimulationEngine.ts)
- Integrate multi-pole electrical frequency $f = \frac{P \cdot n}{120}$ and electrical angle $\theta_e = p \cdot \theta_m$.
- Implement physical copper resistance calculation based on wire gauge, coil dimensions, and turn count.
- Integrate split-ring mechanical commutation into pulsating DC:
  $$\mathcal{E}_{\text{out}}(t) = |\mathcal{E}(t)|, \quad I_{\text{out}}(t) = |I(t)|, \quad V_{t,\text{out}}(t) = |V_t(t)|$$
- Implement safe torque calculation with stationary cutoff at $|\omega_m| < 0.05$ rad/s.
- Implement step controls: step angle by $\pm 1^\circ$ and $\pm 15^\circ$ with full state updates.
- Implement time-scale multipliers ($0.1\times, 0.25\times, 0.5\times, 1\times, 2\times, 4\times$).
- Add CSV export method: `exportSimulationCSV()`.

---

### Phase 2: High-Fidelity 3D Mechanical Modeling (Priority 2)

#### [NEW] [`src/components/3d/CollectorAssembly.tsx`](file:///e:/code_plus_academy/Simulations_kapse_Toppers%20Academy/src/components/3d/CollectorAssembly.tsx)
- Unified 3D collector component that switches between:
  1. **Dual Slip Rings**: Co-axial brass rings with phenolic insulation spacers and dual brush blocks.
  2. **Split-Ring Commutator**: Segmented brass cylinder with mica insulation gaps and dual brushes positioned on the commutation plane.
- Realistic brass brush holders with tension coil springs and braided copper flexible pigtails.
- Interactive click raycasting support for component inspection.

#### [MODIFY] [`src/components/3d/PermanentMagnets.tsx`](file:///e:/code_plus_academy/Simulations_kapse_Toppers%20Academy/src/components/3d/PermanentMagnets.tsx)
- Support configurable pole counts ($P = 2, 4, 6, 8, 12$):
  * For $P = 2$: Curved concave pole shoes embracing the rotor.
  * For $P \ge 4$: Radial circular stator yoke with $P$ salient pole shoes wound with copper field coils and alternating North (Red) and South (Blue) pole faces.
- Click raycasting for magnet inspection.

#### [MODIFY] [`src/components/3d/ArmatureCoil.tsx`](file:///e:/code_plus_academy/Simulations_kapse_Toppers%20Academy/src/components/3d/ArmatureCoil.tsx)
- "Winding Visualization Quality" system: exact $N$ for $N \le 20$, multi-strand bundles for $N \le 60$, dense optimized multi-layer geometry for $N > 60$ with realistic copper varnish sheen.
- Dual-mode current flow: Conventional Current ($+ \to -$) vs. Electron Flow ($- \to +$).
- Conductors glow with dynamic intensity when induced EMF is near peak ($\theta_e = 90^\circ, 270^\circ$).
- Click raycasting for coil inspection.

#### [NEW] [`src/components/3d/TorqueVisualizer.tsx`](file:///e:/code_plus_academy/Simulations_kapse_Toppers%20Academy/src/components/3d/TorqueVisualizer.tsx)
- 3D torque vectors on the rotor shaft:
  * Green rotational arrow indicating Prime Mover Drive Torque ($\vec{\tau}_{\text{drive}}$).
  * Opposing Red arrow indicating Lenz Counter-Torque ($\vec{\tau}_{\text{counter}}$) that dynamically expands as load current rises.

#### [NEW] [`src/components/3d/EnergyFlowVisualizer.tsx`](file:///e:/code_plus_academy/Simulations_kapse_Toppers%20Academy/src/components/3d/EnergyFlowVisualizer.tsx)
- Subtle, non-intrusive animated energy streamlines showing:
  $\text{Mechanical Drive Shaft} \to \text{Electromagnetic Air Gap} \to \text{Collector} \to \text{Load Resistor \& Bulb}$.

#### [MODIFY] [`src/components/3d/GeneratorHousing.tsx`](file:///e:/code_plus_academy/Simulations_kapse_Toppers%20Academy/src/components/3d/GeneratorHousing.tsx)
- Add X-Ray / Transparent Mode with physical glass/acrylic material (`transmission: 0.88`, `roughness: 0.1`).
- Heavy cast-iron bedplate with realistic foundation bolt lugs and machined bearing end-shields.

#### [MODIFY] [`src/components/3d/GeneratorModel.tsx`](file:///e:/code_plus_academy/Simulations_kapse_Toppers%20Academy/src/components/3d/GeneratorModel.tsx)
- Integrate `CollectorAssembly`, `TorqueVisualizer`, and `EnergyFlowVisualizer`.
- Coordinate click raycasting and component selection.

---

### Phase 3: Visual Hierarchy & Contextual UI (Priority 4 & 5)

#### [MODIFY] [`src/components/3d/Labels3D.tsx`](file:///e:/code_plus_academy/Simulations_kapse_Toppers%20Academy/src/components/3d/Labels3D.tsx)
- Contextual filtering based on `config.labelMode`:
  * Minimal by default.
  * Highlights hovered and selected components.
  * Completely hides in Presentation Mode.
  * Repositions dynamically to prevent covering the rotating coil.

#### [MODIFY] [`src/components/3d/CameraController.tsx`](file:///e:/code_plus_academy/Simulations_kapse_Toppers%20Academy/src/components/3d/CameraController.tsx)
- Add camera presets: `isometric`, `front`, `side`, `top`, `rotorCloseUp`, `coilCloseUp`, `collectorCloseUp`, `internalView`, `fullMachine`.
- Smooth cinematic interpolation between angles.

#### [NEW] [`src/components/ui/ComponentInspectionCard.tsx`](file:///e:/code_plus_academy/Simulations_kapse_Toppers%20Academy/src/components/ui/ComponentInspectionCard.tsx)
- Floating engineering card appearing on component selection.
- Displays engineering specifications, material composition, operational role, governing formulas, and live metrics.

#### [MODIFY] [`src/components/ui/LiveWaveform.tsx`](file:///e:/code_plus_academy/Simulations_kapse_Toppers%20Academy/src/components/ui/LiveWaveform.tsx)
- Independent trace toggles: Induced EMF ($\mathcal{E}$), Terminal Voltage ($V_t$), Current ($I$), Flux ($\Phi$), Power ($P$).
- Immediate full-wave rectification when Split-Ring Commutator is engaged.
- Clickable interactive phase markers ($0^\circ, 90^\circ, 180^\circ, 270^\circ, 360^\circ$) that snap the rotor to that key electrical angle with instantaneous physical explanations.
- Step jog buttons: $\pm 1^\circ$ and $\pm 15^\circ$.

#### [NEW] [`src/components/ui/StepByStepCalculationModal.tsx`](file:///e:/code_plus_academy/Simulations_kapse_Toppers%20Academy/src/components/ui/StepByStepCalculationModal.tsx)
- 12-stage mathematical breakdown modal showing live substitutions from the active state.

#### [NEW] [`src/components/ui/WhatIfExperimentModal.tsx`](file:///e:/code_plus_academy/Simulations_kapse_Toppers%20Academy/src/components/ui/WhatIfExperimentModal.tsx)
- Interactive hypothesis cards for classroom discovery ("Double Turns", "Double RPM", "Double Poles", "Load Variation", "Slip vs Split Ring").

#### [MODIFY] [`src/components/ui/ControlPanel.tsx`](file:///e:/code_plus_academy/Simulations_kapse_Toppers%20Academy/src/components/ui/ControlPanel.tsx)
- Organize into clean engineering panels:
  * Machine Configuration (Presets, RPM, Direction, Poles, Collector)
  * Armature Coil (Turns, Dimensions, Gauge, Winding Quality indicator)
  * Field & Magnetics (Field Density, Gap, Field Quality level)
  * Electrical Load (Resistance, Power & Efficiency breakdown)
  * Visual & Presentation (Focus Mode, Simplified/Detailed, X-Ray, Exploded View, Presentation Mode, High-Res Capture)

#### [MODIFY] [`src/components/ui/NavBar.tsx`](file:///e:/code_plus_academy/Simulations_kapse_Toppers%20Academy/src/components/ui/NavBar.tsx)
- Add quick triggers for: Step Calculation, What-If Lab, High-Res Capture, CSV Export, and Presentation Mode.

---

### Phase 4: Performance, High-Res Capture & Export (Priority 6 & 7)

#### [NEW] Offscreen High-Resolution Capture Utility
- Allows exporting clean PNG screenshots of the 3D scene at 1080p, 1440p, 4K, $2\times$, or $4\times$ resolution using an offscreen WebGLRenderTarget, ensuring high-res capture without UI chrome.

#### Adaptive Performance Monitor
- Monitors frame time in `useFrame`: if frame rate drops below 45 FPS on low-power devices, gracefully drops shadow resolution and field line density while keeping the mathematical simulation at 100% precision.

---

## 5. Verification & Visual QA Plan

### Automated Build Verification
```powershell
npm run build
```

### Visual & Physical QA Checklist (per Section 40 of Directives)
1. **Physical Synchronization**:
   - Manually scrub or step angle to $0^\circ \to$ verify $\Phi = \Phi_{\max}$, $d\Phi/dt = 0$, $\mathcal{E} = 0$, needle at zero.
   - Step to $90^\circ \to$ verify $\Phi = 0$, $\mathcal{E} = \mathcal{E}_{\text{peak}}$, bulb at peak brightness, phase marker at peak.
   - Step to $180^\circ \to$ verify $\Phi = -\Phi_{\max}$, $\mathcal{E} = 0$.
   - Step to $270^\circ \to$ verify $\Phi = 0$, $\mathcal{E} = -\mathcal{E}_{\text{peak}}$ (or $+\mathcal{E}_{\text{peak}}$ in split-ring DC mode).
2. **Collector Swapping**:
   - Toggle Slip Ring $\leftrightarrow$ Split Ring $\to$ verify 3D collector mesh transitions smoothly; verify oscilloscope switches between sine wave and pulsating DC.
3. **Multi-Pole Machine Verification**:
   - Select 4 poles at 1800 RPM $\to$ verify $f = 60.0$ Hz.
   - Select 4 poles at 1500 RPM $\to$ verify $f = 50.0$ Hz.
   - Select 12 poles at 500 RPM $\to$ verify $f = 50.0$ Hz.
   - Verify 3D stator shows $P$ salient pole shoes with alternating N-S colors.
4. **Lenz's Law & Counter-Torque**:
   - Lower $R_{\text{load}}$ from $50\ \Omega \to 5\ \Omega \to$ verify counter-torque vector visibly expands and torque readout increases.
   - Set RPM to 0 $\to$ verify torque displays stationary state cleanly without NaN or numerical artifacts.
5. **Winding Turns Scaling**:
   - Test $N = 1, 10, 50, 100, 250, 500 \to$ verify visual density increases, status tag indicates optimization for large $N$, and output voltage scales strictly with $N$.
6. **Current Flow Toggle**:
   - Switch Conventional $\leftrightarrow$ Electron Flow $\to$ verify particle travel direction immediately inverts.
7. **Contextual Labels & Inspection**:
   - Hover and click 3D components $\to$ verify persistent highlight and inspection card with specs and formulas.
   - Toggle Presentation Mode $\to$ verify all clutter disappears, leaving an unobstructed view.
8. **High-Res Screenshot & CSV Export**:
   - Click "Export CSV" $\to$ verify file downloads with valid time-series columns.
   - Test High-Res Capture $\to$ verify crisp PNG download.
