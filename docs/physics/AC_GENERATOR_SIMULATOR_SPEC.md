# AC Generator 3D Educational Simulator

A high-fidelity, interactive 3D AC Generator educational laboratory built for the web using Next.js (App Router), TypeScript, React 19, Three.js, React Three Fiber (R3F), and `@react-three/drei`.

---

## 1. System Architecture

```
                    ┌────────────────────────────────────────────────────────┐
                    │            Mathematical Simulation Engine              │
                    │         (Decoupled from React Render Loop)             │
                    └──────────────────────────┬─────────────────────────────┘
                                               │
                       ┌───────────────────────┴───────────────────────┐
                       │ 60 FPS useFrame Tick                          │ Throttled (~30 FPS)
                       ▼                                               ▼
         ┌───────────────────────────┐                   ┌───────────────────────────┐
         │     3D Visualization      │                   │     React UI & State      │
         │  (Three.js / R3F Scenes)  │                   │  (Controls & Metrics HUD) │
         ├───────────────────────────┤                   ├───────────────────────────┤
         │ • Central Shaft           │                   │ • Parameter Sliders       │
         │ • Slotted Armature Core   │                   │ • Mode Selectors          │
         │ • Dynamic Turns Coil (N)  │                   │ • Camera Presets          │
         │ • Dual Brass Slip Rings   │                   │ • Formula Inspector       │
         │ • Carbon Graphite Brushes │                   │ • Dual-Trace Oscilloscope │
         │ • N & S Field Magnets     │                   │ • Guided Cinematic Tour   │
         │ • Animated Flux Lines     │                   │ • Knowledge Check Quiz    │
         │ • Glowing Current Flow    │                   └───────────────────────────┘
         │ • Pulsing Load Bulb & Galv│
         └───────────────────────────┘
```

---

## 2. Mathematical & Electromagnetic Foundations

The simulator strictly couples 3D mechanical and electrical behavior to **Faraday's Law of Electromagnetic Induction** and **Ohm's Law**:

1. **Rotor Kinematics:**
   $$\theta(t) = (\omega \cdot t) \pmod{2\pi}, \quad \omega = \frac{2\pi \cdot \text{RPM} \cdot \text{direction}}{60}$$

2. **Magnetic Flux ($\Phi_B$):**
   $$\Phi_B(t) = B \cdot A \cdot \cos(\theta(t))$$
   * At $\theta = 0^\circ$ (coil perpendicular to $\vec{B}$): $\Phi_B = \Phi_{\max} = B \cdot A$
   * At $\theta = 90^\circ$ (coil parallel to $\vec{B}$): $\Phi_B = 0$

3. **Faraday-Lenz Induced Electromotive Force ($\mathcal{E}$):**
   $$\mathcal{E}(t) = -N \frac{d\Phi_B}{dt} = N \cdot B \cdot A \cdot \omega \cdot \sin(\theta(t))$$
   $$\mathcal{E}_{\text{peak}} = N \cdot B \cdot A \cdot |\omega|, \quad V_{\text{RMS}} = \frac{\mathcal{E}_{\text{peak}}}{\sqrt{2}}$$

4. **Electrical Load Dynamics:**
   $$I(t) = \frac{\mathcal{E}(t)}{R_{\text{load}} + N \cdot R_{\text{internal}}}, \quad P(t) = I(t)^2 \cdot R_{\text{load}}$$

---

## 3. Key Simulator Features

- **Customizable Coil Turns ($N = 1$ to $500$):**
  Adjusting $N$ dynamically transforms both the 3D copper winding geometry (from a single loop to a dense multi-strand industrial winding) and multiplies the induced EMF proportionally.
- **Permanent Magnets with Curved Pole Shoes:**
  North (Red) and South (Blue) poles with curved pole faces, embossed pole markers, and adjustable flux density ($B = 0.1\text{ T}$ to $2.5\text{ T}$) and air gap distance.
- **Slip Rings & Carbon Brushes:**
  Two brass slip rings rotate co-axially with the shaft, while stationary graphite carbon brushes maintain continuous contact, directing alternating current out to the external circuit without tangled leads.
- **Pulsing Load Bulb & Analog Galvanometer:**
  The external load circuit features an incandescent bulb whose tungsten filament glow pulses with $P(t) = I^2 R$ (120 Hz flicker at 60 Hz AC) and a center-zero galvanometer needle that deflects left and right with instantaneous current.
- **Custom GLSL Field & Current Shaders:**
  - `magneticFieldShader.ts`: Animated flux streamline pulses flowing from N to S.
  - `currentFlowShader.ts`: Energetic charge pulses moving along conductors that reverse direction every $180^\circ$ of rotation.
- **Synchronized Oscilloscope & Phase Cursor:**
  Dual-trace canvas scope displaying $\mathcal{E}(t)$ (Sine) and $\Phi(t)$ (Cosine) with an active glowing cursor tracking the rotor's exact angular position ($\theta$).
- **5 Progressive Educational Modes:**
  Basic $\to$ Magnetic $\to$ Electromagnetic $\to$ Electrical $\to$ Complete.
- **Exploded View:** Smooth separation of housing, magnets, coil, rotor, slip rings, and brushes.
- **Cinematic Guided Tour:** Scripted 5-step interactive walkthrough with subtitle narration.
- **Student Knowledge Check:** 4-question interactive quiz evaluating comprehension of flux change, Fleming's rule, and generator parameters.
