/**
 * THEME TOKENS & 3D LIGHTING CONFIGURATIONS (PHASE 5)
 * 
 * Pure TypeScript configuration for dark and light themes,
 * 3D scene lighting, materials, and canvas environment colors.
 */

export type AppTheme = 'dark' | 'light';

export interface Scene3DLighting {
  readonly background: string;
  readonly ambientColor: string;
  readonly ambientIntensity: number;
  readonly keyLightColor: string;
  readonly keyLightIntensity: number;
  readonly keyLightPosition: [number, number, number];
  readonly fillLightColor: string;
  readonly fillLightIntensity: number;
  readonly fillLightPosition: [number, number, number];
  readonly rimLightColor: string;
  readonly rimLightIntensity: number;
  readonly rimLightPosition: [number, number, number];
  readonly fogColor: string;
  readonly fogNear: number;
  readonly fogFar: number;
  readonly cellCortexOpacity: number;
}

export const THEME_3D_LIGHTING: Record<AppTheme, Scene3DLighting> = {
  dark: {
    background: '#09090b', // Zinc 950
    ambientColor: '#ffffff',
    ambientIntensity: 0.65,
    keyLightColor: '#f8fafc',
    keyLightIntensity: 1.6,
    keyLightPosition: [15, 25, 20],
    fillLightColor: '#818cf8', // Indigo fill
    fillLightIntensity: 0.7,
    fillLightPosition: [-15, -20, -15],
    rimLightColor: '#38bdf8', // Cyan rim
    rimLightIntensity: 0.8,
    rimLightPosition: [0, -30, 25],
    fogColor: '#09090b',
    fogNear: 40,
    fogFar: 180,
    cellCortexOpacity: 0.18
  },
  light: {
    background: '#f8fafc', // Slate 50
    ambientColor: '#ffffff',
    ambientIntensity: 0.95,
    keyLightColor: '#ffffff',
    keyLightIntensity: 1.3,
    keyLightPosition: [15, 25, 20],
    fillLightColor: '#cbd5e1', // Slate 300 fill
    fillLightIntensity: 0.5,
    fillLightPosition: [-15, -20, -15],
    rimLightColor: '#94a3b8',
    rimLightIntensity: 0.4,
    rimLightPosition: [0, -30, 25],
    fogColor: '#f8fafc',
    fogNear: 45,
    fogFar: 200,
    cellCortexOpacity: 0.12
  }
};
