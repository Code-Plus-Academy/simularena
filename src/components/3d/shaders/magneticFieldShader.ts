/**
 * Custom GLSL Shader for Animated Magnetic Field Lines
 * Creates streaming flux vectors from North (+X) to South (-X)
 */

import * as THREE from 'three';

export const MagneticFieldVertexShader = `
  varying vec2 vUv;
  varying vec3 vPosition;
  varying vec3 vNormal;

  void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);
    vPosition = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const MagneticFieldFragmentShader = `
  uniform float uTime;
  uniform float uFieldStrength;
  uniform vec3 uColorNorth;
  uniform vec3 uColorSouth;
  uniform float uOpacity;

  varying vec2 vUv;
  varying vec3 vPosition;
  varying vec3 vNormal;

  void main() {
    // Coordinate along the field line (vUv.x runs from 0 at North to 1 at South)
    float t = vUv.x;

    // Moving pulse waves indicating field direction (N -> S)
    float pulseSpeed = 2.5;
    float wave = fract(t * 4.0 - uTime * pulseSpeed);
    float pulse = smoothstep(0.0, 0.4, wave) * (1.0 - smoothstep(0.4, 0.9, wave));

    // Color gradient transitioning from Red (N) to Cyan/Blue (S)
    vec3 baseColor = mix(uColorNorth, uColorSouth, t);

    // Glowing core
    vec3 finalColor = baseColor + vec3(0.5, 0.7, 1.0) * pulse * (uFieldStrength * 0.8);

    // Fresnel rim glow for 3D visibility
    float fresnel = 1.0 - abs(dot(vNormal, vec3(0.0, 0.0, 1.0)));
    float alpha = (0.5 + 0.5 * pulse + 0.3 * fresnel) * uOpacity * min(1.0, uFieldStrength + 0.2);

    gl_FragColor = vec4(finalColor, alpha);
  }
`;

export function createMagneticFieldMaterial(fieldStrength: number = 1.0, opacity: number = 0.85): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: MagneticFieldVertexShader,
    fragmentShader: MagneticFieldFragmentShader,
    uniforms: {
      uTime: { value: 0 },
      uFieldStrength: { value: fieldStrength },
      uColorNorth: { value: new THREE.Color('#ff4d4f') }, // Bright Red (North)
      uColorSouth: { value: new THREE.Color('#1890ff') }, // Bright Blue (South)
      uOpacity: { value: opacity },
    },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
}
