export interface View {
  /** Camera position. It always looks at (0, targetY, 0). */
  x: number;
  y: number;
  z: number;
  targetY: number;
}

/** Draws the cubes. The engine decides where they are. */
export interface Painter {
  /** `usable` is the height left above the caption. */
  resize(width: number, height: number, usable: number, pixelRatio: number): void;
  draw(cubes: Float32Array, view: View): void;
  dispose(): void;
}

export const FOV = 24;
export const HALF_FOV = Math.tan((FOV * Math.PI) / 360);
export const SUN = { x: -5, y: 13, z: 8 } as const;
export const SUN_LIGHT = 2.4;
export const SKY_LIGHT = 1.7;
export const SHADOW_OPACITY = 0.24;
