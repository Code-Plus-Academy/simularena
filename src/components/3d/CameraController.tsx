'use client';

import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useThree, useFrame } from '@react-three/fiber';
import { useSimulation } from '@/context/SimulationContext';
import { CameraPreset } from '@/simulation/types';

export const PRESET_COORDINATES: Record<
  CameraPreset,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  isometric: { pos: [3.4, 2.3, 3.5], target: [0, 0.05, -0.1] },
  front: { pos: [0, 0.35, 4.2], target: [0, 0.05, 0] },
  side: { pos: [4.4, 0.35, 0], target: [0, 0, 0] },
  top: { pos: [0, 5.2, 0.02], target: [0, 0, -0.2] },
  rotorCloseUp: { pos: [1.5, 1.0, 1.3], target: [0, 0.05, 0.1] },
  coilCloseUp: { pos: [1.1, 0.75, 0.9], target: [0, 0.05, 0] },
  collectorCloseUp: { pos: [1.3, 0.75, -1.5], target: [0, 0, -1.75] },
  driveCloseUp: { pos: [1.3, 0.85, 2.9], target: [0, 0, 1.85] },
  internalView: { pos: [0.75, 0.35, 0.3], target: [0, 0, -0.15] },
  fullMachine: { pos: [5.2, 3.4, 5.2], target: [0, -0.15, -0.3] },
};

export const SECTION_COORDINATES: Record<
  string,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  // Coil sections along longitudinal Z-axis:
  'coil-front': { pos: [1.1, 0.75, 1.7], target: [0, 0, 0.85] },
  'coil-active': { pos: [1.2, 0.75, 0.8], target: [0, 0, 0] },
  'coil-rear': { pos: [1.1, 0.75, -0.1], target: [0, 0, -0.85] },
  'coil-leads': { pos: [1.0, 0.65, -0.7], target: [0, 0, -1.4] },

  // Rotor & Drive shaft sections:
  'rotor-pulley': { pos: [1.3, 0.85, 2.9], target: [0, 0, 2.05] },
  'rotor-front-bearing': { pos: [1.2, 0.75, 2.4], target: [0, 0, 1.65] },
  'rotor-core': { pos: [1.4, 0.9, 1.1], target: [0, 0, 0] },
  'rotor-collector': { pos: [1.2, 0.75, -1.0], target: [0, 0, -1.75] },
  'rotor-rear-bearing': { pos: [1.1, 0.75, -1.6], target: [0, 0, -2.35] },
};

interface CameraControllerProps {
  controlsRef: React.RefObject<any>;
  onHoverComponent?: (info: { id: string; label: string; sublabel: string; clientX: number; clientY: number } | null) => void;
}

export const CameraController: React.FC<CameraControllerProps> = ({ controlsRef, onHoverComponent }) => {
  const { camera, gl, scene } = useThree();
  const { config, focusComponent, setInspectedComponent } = useSimulation();
  const { cameraPreset, activeSection, inspectedComponent } = config;

  const targetCameraPos = useRef<THREE.Vector3>(new THREE.Vector3(...PRESET_COORDINATES.isometric.pos));
  const targetControlsLook = useRef<THREE.Vector3>(new THREE.Vector3(...PRESET_COORDINATES.isometric.target));

  const isPresetTransitioning = useRef<boolean>(false);
  const isZoomDamping = useRef<boolean>(false);
  const prevTrigger = useRef<string>('');

  const raycaster = useRef(new THREE.Raycaster());
  const mouseNDC = useRef(new THREE.Vector2());

  // Handle Preset, Section, or Inspected Component camera transitions smoothly
  useEffect(() => {
    let key = '';
    let coords: { pos: [number, number, number]; target: [number, number, number] } | null = null;

    if (activeSection && SECTION_COORDINATES[activeSection]) {
      key = `section:${activeSection}`;
      coords = SECTION_COORDINATES[activeSection];
    } else if (inspectedComponent) {
      // Find object with matching componentId in the scene
      let matchedObj: THREE.Object3D | null = null;
      scene.traverse((obj) => {
        if (!matchedObj && obj.userData && obj.userData.componentId === inspectedComponent) {
          matchedObj = obj;
        }
      });

      if (matchedObj) {
        const box = new THREE.Box3().setFromObject(matchedObj);
        if (!box.isEmpty()) {
          const center = new THREE.Vector3();
          box.getCenter(center);
          const size = new THREE.Vector3();
          box.getSize(size);
          const maxDim = Math.max(size.x, size.y, size.z, 0.45);

          // Position camera at an elevated isometric offset relative to dynamic bounds
          const offset = new THREE.Vector3(maxDim * 1.6, maxDim * 1.1, maxDim * 1.5);
          const pos = center.clone().add(offset);

          key = `inspect:${inspectedComponent}:${center.x.toFixed(2)}_${center.y.toFixed(2)}_${center.z.toFixed(2)}`;
          coords = {
            pos: [pos.x, pos.y, pos.z],
            target: [center.x, center.y, center.z],
          };
        }
      }

      // Fallback to preset coordinates if object bounds not resolved
      if (!coords) {
        key = `preset:${cameraPreset}`;
        coords = PRESET_COORDINATES[cameraPreset] || PRESET_COORDINATES.isometric;
      }
    } else {
      key = `preset:${cameraPreset}`;
      coords = PRESET_COORDINATES[cameraPreset] || PRESET_COORDINATES.isometric;
    }

    if (prevTrigger.current !== key && coords) {
      prevTrigger.current = key;
      targetCameraPos.current.set(...coords.pos);
      targetControlsLook.current.set(...coords.target);
      isPresetTransitioning.current = true;
      isZoomDamping.current = false;
    }
  }, [cameraPreset, activeSection, inspectedComponent, scene]);

  // When user begins manual orbit/pan interaction, yield full control immediately
  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;

    const onUserInteractionStart = () => {
      isPresetTransitioning.current = false;
      isZoomDamping.current = false;
    };

    controls.addEventListener('start', onUserInteractionStart);
    return () => {
      controls.removeEventListener('start', onUserInteractionStart);
    };
  }, [controlsRef]);

  // =========================================================================
  // TRUE ZOOM-TO-CURSOR & DYNAMIC ORBIT PIVOT
  // =========================================================================
  useEffect(() => {
    const dom = gl.domElement;
    if (!dom) return;

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      e.stopPropagation();

      const controls = controlsRef.current;
      if (!controls) return;

      isPresetTransitioning.current = false;

      const rect = dom.getBoundingClientRect();
      const clientX = e.clientX - rect.left;
      const clientY = e.clientY - rect.top;

      mouseNDC.current.x = (clientX / rect.width) * 2 - 1;
      mouseNDC.current.y = -(clientY / rect.height) * 2 + 1;

      raycaster.current.setFromCamera(mouseNDC.current, camera);

      // Raycast against scene objects (exclude ground grid and shadow planes)
      const intersects = raycaster.current.intersectObjects(scene.children, true).filter((hit) => {
        const obj = hit.object;
        if (!obj || !obj.visible) return false;
        const name = obj.name || '';
        if (name.includes('Grid') || name.includes('Shadow') || name.includes('Helper')) return false;
        // Exclude huge ground plane
        if (hit.point.y < -1.70) return false;
        return hit.distance > 0.1 && hit.distance < 40;
      });

      const anchor = new THREE.Vector3();

      if (intersects.length > 0) {
        // Pointer is over a generator component! Use exact 3D hit point as zoom anchor:
        anchor.copy(intersects[0].point);
      } else {
        // Pointer is in empty space!
        // Project onto a sensible virtual interaction plane passing through controls.target perpendicular to line-of-sight
        const camDir = new THREE.Vector3();
        camera.getWorldDirection(camDir);
        const virtualPlane = new THREE.Plane().setFromNormalAndCoplanarPoint(camDir, controls.target);
        const planeHit = raycaster.current.ray.intersectPlane(virtualPlane, anchor);
        if (!planeHit) {
          const distToTarget = camera.position.distanceTo(controls.target);
          anchor.copy(camera.position).addScaledVector(raycaster.current.ray.direction, Math.max(1.2, distToTarget));
        }
      }

      // Continuous exponential zoom factor based on wheel delta
      const zoomFactor = Math.exp(THREE.MathUtils.clamp(e.deltaY * 0.0016, -0.26, 0.26));

      const currentDist = camera.position.distanceTo(anchor);
      let effectiveZoom = zoomFactor;
      const minDistance = 0.70;
      const maxDistance = 16.0;

      if (currentDist * effectiveZoom < minDistance) {
        effectiveZoom = minDistance / currentDist;
      }
      if (currentDist * effectiveZoom > maxDistance) {
        effectiveZoom = maxDistance / currentDist;
      }

      // Mathematical Zoom-to-Cursor Transformation:
      // Camera moves along ray to/from the anchor:
      const newCameraPos = anchor.clone().add(
        camera.position.clone().sub(anchor).multiplyScalar(effectiveZoom)
      );

      // Orbit target scales with the exact same factor around the anchor,
      // plus dynamic convergence toward the anchor when zooming in:
      const targetDelta = anchor.clone().sub(controls.target);
      const convergenceRate = effectiveZoom < 1 ? (1 - effectiveZoom) * 0.42 : 0;
      const newTarget = anchor.clone().add(
        controls.target.clone().sub(anchor).multiplyScalar(effectiveZoom)
      ).addScaledVector(targetDelta, convergenceRate);

      targetCameraPos.current.copy(newCameraPos);
      targetControlsLook.current.copy(newTarget);
      isZoomDamping.current = true;
    };

    dom.addEventListener('wheel', handleWheel, { passive: false });
    return () => {
      dom.removeEventListener('wheel', handleWheel);
    };
  }, [gl, camera, scene, controlsRef]);

  // =========================================================================
  // HOVER COMPONENT DETECTION (NON-DESTRUCTIVE) & TOOLTIP
  // =========================================================================
  useEffect(() => {
    const dom = gl.domElement;
    if (!dom) return;

    let lastHoverTime = 0;

    const handlePointerMove = (e: PointerEvent) => {
      const now = performance.now();
      // Throttle raycasting to ~30 FPS for silky performance
      if (now - lastHoverTime < 32) return;
      lastHoverTime = now;

      const rect = dom.getBoundingClientRect();
      const clientX = e.clientX - rect.left;
      const clientY = e.clientY - rect.top;

      mouseNDC.current.x = (clientX / rect.width) * 2 - 1;
      mouseNDC.current.y = -(clientY / rect.height) * 2 + 1;

      raycaster.current.setFromCamera(mouseNDC.current, camera);

      const intersects = raycaster.current.intersectObjects(scene.children, true).filter((hit) => {
        const obj = hit.object;
        if (!obj || !obj.visible) return false;
        const name = obj.name || '';
        if (name.includes('Grid') || name.includes('Shadow') || name.includes('Helper')) return false;
        if (hit.point.y < -1.70) return false;
        return hit.distance > 0.1 && hit.distance < 40;
      });

      if (intersects.length > 0) {
        // Find component identity from userData (or parent userData)
        let curr: THREE.Object3D | null = intersects[0].object;
        let compInfo: { id: string; label: string; sublabel: string } | null = null;

        while (curr && curr !== scene) {
          if (curr.userData && curr.userData.componentId) {
            compInfo = {
              id: curr.userData.componentId,
              label: curr.userData.label || curr.userData.componentId,
              sublabel: curr.userData.sublabel || '',
            };
            break;
          }
          curr = curr.parent;
        }

        if (compInfo) {
          dom.style.cursor = 'pointer';
          if (onHoverComponent) {
            onHoverComponent({
              id: compInfo.id,
              label: compInfo.label,
              sublabel: compInfo.sublabel,
              clientX: clientX,
              clientY: clientY,
            });
          }
          return;
        }
      }

      // Empty space / non-interactive component
      dom.style.cursor = 'grab';
      if (onHoverComponent) {
        onHoverComponent(null);
      }
    };

    const handlePointerLeave = () => {
      dom.style.cursor = 'default';
      if (onHoverComponent) onHoverComponent(null);
    };

    let pointerDownPos: { x: number; y: number } | null = null;

    const handlePointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const handleClick = (e: MouseEvent) => {
      // If pointer moved more than 5px since pointerdown, this was an orbit/pan drag release!
      // Strictly do not focus or select to avoid abrupt zoom on mouse release.
      if (pointerDownPos) {
        const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
        if (dist > 5) {
          return;
        }
      }

      const rect = dom.getBoundingClientRect();
      const clientX = e.clientX - rect.left;
      const clientY = e.clientY - rect.top;

      mouseNDC.current.x = (clientX / rect.width) * 2 - 1;
      mouseNDC.current.y = -(clientY / rect.height) * 2 + 1;

      raycaster.current.setFromCamera(mouseNDC.current, camera);
      const intersects = raycaster.current.intersectObjects(scene.children, true).filter((hit) => {
        const obj = hit.object;
        if (!obj || !obj.visible) return false;
        const name = obj.name || '';
        if (name.includes('Grid') || name.includes('Shadow') || name.includes('Helper')) return false;
        if (hit.point.y < -1.70) return false;
        return hit.distance > 0.1 && hit.distance < 40;
      });

      if (intersects.length > 0) {
        let curr: THREE.Object3D | null = intersects[0].object;
        while (curr && curr !== scene) {
          if (curr.userData && curr.userData.componentId) {
            // Stationary click inspects component without abrupt camera disruption
            setInspectedComponent(curr.userData.componentId);
            break;
          }
          curr = curr.parent;
        }
      }
    };

    dom.addEventListener('pointerdown', handlePointerDown);
    dom.addEventListener('pointermove', handlePointerMove);
    dom.addEventListener('pointerleave', handlePointerLeave);
    dom.addEventListener('click', handleClick);

    return () => {
      dom.removeEventListener('pointerdown', handlePointerDown);
      dom.removeEventListener('pointermove', handlePointerMove);
      dom.removeEventListener('pointerleave', handlePointerLeave);
      dom.removeEventListener('click', handleClick);
    };
  }, [gl, camera, scene, onHoverComponent, focusComponent, setInspectedComponent]);

  // =========================================================================
  // ANIMATION & DAMPING FRAME LOOP
  // =========================================================================
  useFrame((_, delta) => {
    const controls = controlsRef.current;
    if (!controls) return;

    // 1. Preset / Section Transition Damping
    if (isPresetTransitioning.current) {
      const t = Math.min(1, delta * 3.8);
      camera.position.lerp(targetCameraPos.current, t);
      controls.target.lerp(targetControlsLook.current, t);
      controls.update();

      if (camera.position.distanceTo(targetCameraPos.current) < 0.02) {
        camera.position.copy(targetCameraPos.current);
        controls.target.copy(targetControlsLook.current);
        controls.update();
        isPresetTransitioning.current = false;
      }
      return;
    }

    // 2. Zoom-to-Cursor Inertial Damping
    if (isZoomDamping.current) {
      const t = Math.min(1, delta * 16.0); // Fast responsive damping
      camera.position.lerp(targetCameraPos.current, t);
      controls.target.lerp(targetControlsLook.current, t);
      controls.update();

      if (camera.position.distanceTo(targetCameraPos.current) < 0.004) {
        camera.position.copy(targetCameraPos.current);
        controls.target.copy(targetControlsLook.current);
        controls.update();
        isZoomDamping.current = false;
      }
    }
  });

  return null;
};
