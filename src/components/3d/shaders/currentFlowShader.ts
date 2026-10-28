/**
 * Custom GLSL Shader for Animated Current / Electron Flow
 * Lights up and moves along the wire path with speed and direction
 * proportional to instantaneous current I(t)
 */

import * as THREE from 'three';

export const CurrentFlowVertexShader = `
  varying vec2 vUv;
  varying vec3 vNormal;

  void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const CurrentFlowFragmentShader = `
  uniform float uTime;
  uniform float uCurrentMagnitude;
  uniform float uCurrentDirection; // +1.0 or -1.0
  uniform vec3 uColorForward;      // Gold/Amber
  uniform vec3 uColorReverse;      // Cyan/Electric Blue
  uniform float uIntensity;

  varying vec2 vUv;
  varying vec3 vNormal;

  void main() {
    // Coordinate along wire length
    float s = vUv.x;

    // Moving electron packets / current pulse
    float flowSpeed = 3.5 * uCurrentMagnitude * uCurrentDirection;
    float wave = fract(s * 12.0 - uTime * flowSpeed);

    // Sharp pulses indicating moving charges
    float bead = smoothstep(0.0, 0.25, wave) * (1.0 - smoothstep(0.25, 0.55, wave));

    // Color based on instantaneous direction
    vec3 flowColor = uCurrentDirection >= 0.0 ? uColorForward : uColorReverse;

    // Copper base wire color
    vec3 copperBase = vec3(0.72, 0.45, 0.2);

    // Combine copper metallic tone with energetic glowing packets
    vec3 color = mix(copperBase, flowColor, min(1.0, bead * 1.5 + 0.3 * uCurrentMagnitude));

    // Dynamic brightness proportional to current
    float brightness = clamp(uCurrentMagnitude * 1.8, 0.0, 1.0);
    float alpha = clamp(0.3 + bead * 0.7 * brightness, 0.2, 1.0);

    gl_FragColor = vec4(color, alpha);
  }
`;

export function createCurrentFlowMaterial(
  forwardColor: string = '#ffd666',
  reverseColor: string = '#69c0ff'
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: CurrentFlowVertexShader,
    fragmentShader: CurrentFlowFragmentShader,
    uniforms: {
      uTime: { value: 0 },
      uCurrentMagnitude: { value: 0 },
      uCurrentDirection: { value: 1.0 },
      uColorForward: { value: new THREE.Color(forwardColor) },
      uColorReverse: { value: new THREE.Color(reverseColor) },
      uIntensity: { value: 1.0 },
    },
    transparent: true,
    side: THREE.DoubleSide,
  });
}
