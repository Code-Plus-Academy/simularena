'use client';

import React, { useRef, useMemo, Suspense } from 'react';
import * as THREE from 'three';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, ContactShadows, Grid } from '@react-three/drei';
import { useSimulation } from '@/context/SimulationContext';
import { GeneratorModel } from './GeneratorModel';
import { CameraController } from './CameraController';

export const GeneratorScene: React.FC = () => {
  const { config, resetCameraView, focusComponent } = useSimulation();
  const { renderQuality, inspectedComponent } = config;
  const controlsRef = useRef<any>(null);
  const [hoveredInfo, setHoveredInfo] = React.useState<{
    id: string;
    label: string;
    sublabel: string;
    clientX: number;
    clientY: number;
  } | null>(null);

  // Dynamic DPR based on user selected quality
  const dpr = useMemo(() => {
    switch (renderQuality) {
      case 'performance': return 1.0;
      case 'balanced': return 1.25;
      case 'high': return 1.75;
      case 'ultra': return 2.0;
      default: return 1.5;
    }
  }, [renderQuality]);

  const handleDoubleClick = (e: React.MouseEvent) => {
    // If double-clicking the canvas, focus the inspected component or reset to clean isometric view
    if (inspectedComponent) {
      focusComponent(inspectedComponent);
    } else {
      resetCameraView();
    }
  };

  const isLight = config.theme === 'light';

  return (
    <div
      onDoubleClick={handleDoubleClick}
      className={`w-full h-full relative select-none cursor-grab active:cursor-grabbing overflow-hidden transition-colors duration-300 ${
        isLight ? 'bg-slate-100 text-slate-800' : 'bg-canvas-dark text-slate-100'
      }`}
      style={{ userSelect: 'none', WebkitUserSelect: 'none' }}
    >
      <Canvas
        camera={{ position: [4.6, 3.2, 4.6], fov: 42, near: 0.1, far: 50 }}
        dpr={dpr}
        shadows
        gl={{
          antialias: true,
          powerPreference: 'high-performance',
          alpha: true,
        }}
      >
        {/* Synchronized 3D Scene Background Color */}
        <color attach="background" args={[isLight ? '#f8fafc' : '#0a0d14']} />

        {/* Soft studio ambient light */}
        <ambientLight intensity={isLight ? 1.05 : 0.75} />

        {/* Key Light */}
        <directionalLight
          position={[6, 9, 6]}
          intensity={isLight ? 2.1 : 1.8}
          castShadow
          shadow-mapSize={[2048, 2048]}
          shadow-camera-near={0.5}
          shadow-camera-far={25}
          shadow-camera-left={-6}
          shadow-camera-right={6}
          shadow-camera-top={6}
          shadow-camera-bottom={-6}
          shadow-bias={-0.0001}
        />

        {/* Fill Light */}
        <directionalLight
          position={[-7, 5, -5]}
          intensity={isLight ? 0.9 : 0.8}
          color={isLight ? '#f0f9ff' : '#dbe4ff'}
        />

        {/* Rim Light (Highlights active conductors and shaft) */}
        <directionalLight
          position={[0, 6, -8]}
          intensity={isLight ? 1.4 : 1.2}
          color={isLight ? '#fed7aa' : '#fff4e6'}
        />

        {/* Ground grid for workbench scale reference */}
        <Grid
          position={[0, -1.75, 0]}
          args={[20, 20]}
          cellSize={0.5}
          cellThickness={0.6}
          cellColor={isLight ? '#e2e8f0' : '#262e3d'}
          sectionSize={2.0}
          sectionThickness={1.2}
          sectionColor={isLight ? '#cbd5e1' : '#3e4859'}
          fadeDistance={14}
          fadeStrength={1.5}
        />

        {/* Realistic contact shadows beneath generator bedplate */}
        <ContactShadows
          position={[0, -1.74, 0]}
          opacity={isLight ? 0.35 : 0.65}
          scale={12}
          blur={1.8}
          far={4}
          resolution={1024}
          color={isLight ? '#64748b' : '#080c14'}
        />

        {/* Master AC Generator Assembly */}
        <Suspense fallback={null}>
          <GeneratorModel />
        </Suspense>

        {/* Smooth Camera Controller & Highly Natural OrbitControls */}
        <CameraController controlsRef={controlsRef} onHoverComponent={setHoveredInfo} />
        <OrbitControls
          ref={controlsRef}
          makeDefault
          enableZoom={false}
          enableDamping
          dampingFactor={0.05}
          screenSpacePanning={true}
          enablePan={true}
          panSpeed={1.0}
          minDistance={1.0}
          maxDistance={16.0}
          minPolarAngle={0.08}
          maxPolarAngle={Math.PI * 0.88}
          target={[0, 0, -0.3]}
          mouseButtons={{
            LEFT: THREE.MOUSE.ROTATE,
            MIDDLE: THREE.MOUSE.DOLLY,
            RIGHT: THREE.MOUSE.PAN,
          }}
          touches={{
            ONE: THREE.TOUCH.ROTATE,
            TWO: THREE.TOUCH.DOLLY_PAN,
          }}
        />
      </Canvas>

      {/* Non-destructive Contextual Component Tooltip */}
      {hoveredInfo && (
        <div
          className={`pointer-events-none absolute z-30 px-3 py-1.5 rounded-lg border shadow-2xl transition-all duration-150 transform -translate-x-1/2 -translate-y-full mb-3 select-none ${
            isLight
              ? 'bg-white/95 border-slate-300 text-slate-800 shadow-slate-300/50'
              : 'bg-slate-950/95 border-slate-700/80 text-slate-100 shadow-black/70 backdrop-blur-md'
          }`}
          style={{
            left: `${hoveredInfo.clientX}px`,
            top: `${hoveredInfo.clientY - 10}px`,
          }}
        >
          <div className="flex items-center gap-1.5 font-medium whitespace-nowrap text-xs">
            <span className="w-2 h-2 rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.8)] animate-pulse" />
            <span className="font-semibold tracking-tight">{hoveredInfo.label}</span>
            {hoveredInfo.sublabel && (
              <>
                <span className={isLight ? 'text-slate-400' : 'text-slate-600'}>•</span>
                <span className={`font-mono text-[11px] ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                  {hoveredInfo.sublabel}
                </span>
              </>
            )}
          </div>
          <div className="text-[10px] text-cyan-500 font-mono mt-0.5 text-center flex items-center justify-center gap-1">
            <span>Click to lock & inspect</span>
          </div>
        </div>
      )}
    </div>
  );
};
