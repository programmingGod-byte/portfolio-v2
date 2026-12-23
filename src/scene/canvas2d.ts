import { COUNT, STRIDE } from "./formations";
import { HALF_FOV, SHADOW_OPACITY, SKY_LIGHT, SUN, SUN_LIGHT, type Painter } from "./painter";

const sunLength = Math.hypot(SUN.x, SUN.y, SUN.z);

/** Unit cube corners, bottom ring then top ring, both in the same order. */
const CORNER_X = [-0.5, 0.5, 0.5, -0.5];
const CORNER_Z = [-0.5, -0.5, 0.5, 0.5];

/** Linear light to an sRGB byte. */
const GAMMA = Uint8Array.from({ length: 1025 }, (_, i) => {
  const v = i / 1024;
  return Math.round(255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055));
});
const byte = (linear: number) => GAMMA[Math.min(1024, (linear * 1024) | 0)];

/** Light reaching a face with this normal, matching the WebGL materials. */
function light(nx: number, ny: number, nz: number) {
  const sun = Math.max(0, (nx * SUN.x + ny * SUN.y + nz * SUN.z) / sunLength);
  const sky = 0.66 + 0.34 * (ny * 0.5 + 0.5);
  return (SKY_LIGHT * sky + SUN_LIGHT * sun) / Math.PI;
}

/** The same scene without WebGL: boxes sorted back to front and filled as polygons. */
export function createCanvasPainter(canvas: HTMLCanvasElement): Painter {
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas is unavailable");
  const ctx = context;

  // Shadows are painted solid on a half-size layer, then blended once. Overlaps
  // stay even, and it is far cheaper than merging them into a single path.
  const shadowCanvas = document.createElement("canvas");
  const shadowContext = shadowCanvas.getContext("2d");
  if (!shadowContext) throw new Error("Canvas is unavailable");
  const shadow = shadowContext;

  let ratio = 1;
  let width = 1;
  let height = 1;
  let usable = 1;

  const order = Array.from({ length: COUNT }, (_, i) => i);
  const depth = new Float32Array(COUNT);
  const px = new Float32Array(8);
  const py = new Float32Array(8);

  return {
    resize(nextWidth, nextHeight, nextUsable, pixelRatio) {
      width = nextWidth;
      height = nextHeight;
      usable = nextUsable;
      ratio = pixelRatio;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      shadowCanvas.width = Math.ceil(width / 2);
      shadowCanvas.height = Math.ceil(height / 2);
    },

    draw(cubes, view) {
      // Camera basis: forward, right (always level) and up.
      const length = Math.hypot(view.x, view.targetY - view.y, view.z);
      const fx = -view.x / length;
      const fy = (view.targetY - view.y) / length;
      const fz = -view.z / length;
      const flat = Math.hypot(fx, fz);
      const rx = -fz / flat;
      const rz = fx / flat;
      const ux = -rz * fy;
      const uy = rz * fx - rx * fz;
      const uz = rx * fy;
      const focal = usable / 2 / HALF_FOV;

      function project(slot: number, x: number, y: number, z: number) {
        const dx = x - view.x;
        const dy = y - view.y;
        const dz = z - view.z;
        const scale = focal / (dx * fx + dy * fy + dz * fz);
        px[slot] = width / 2 + (dx * rx + dz * rz) * scale;
        py[slot] = usable / 2 - (dx * ux + dy * uy + dz * uz) * scale;
      }

      function trace(to: CanvasRenderingContext2D, a: number, b: number, c: number, d: number) {
        // One winding for all, so the faces of a shadow merge instead of cancelling.
        const area = (px[c] - px[a]) * (py[d] - py[b]) - (px[d] - px[b]) * (py[c] - py[a]);
        to.moveTo(px[a], py[a]);
        if (area > 0) {
          to.lineTo(px[b], py[b]);
          to.lineTo(px[c], py[c]);
          to.lineTo(px[d], py[d]);
        } else {
          to.lineTo(px[d], py[d]);
          to.lineTo(px[c], py[c]);
          to.lineTo(px[b], py[b]);
        }
        to.closePath();
      }

      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.clearRect(0, 0, width, height);

      // Every box flattened onto the floor along the sun.
      shadow.setTransform(0.5, 0, 0, 0.5, 0, 0);
      shadow.clearRect(0, 0, width, height);
      for (let i = 0; i < COUNT; i++) {
        const o = i * STRIDE;
        depth[i] =
          (cubes[o] - view.x) * fx + (cubes[o + 1] - view.y) * fy + (cubes[o + 2] - view.z) * fz;
        const sx = cubes[o + 3];
        const sy = cubes[o + 4];
        const sz = cubes[o + 5];
        if (sx < 0.01 || sy < 0.01 || sz < 0.01) continue;
        const cos = Math.cos(cubes[o + 6]);
        const sin = Math.sin(cubes[o + 6]);
        for (let c = 0; c < 8; c++) {
          const lx = CORNER_X[c & 3] * sx;
          const lz = CORNER_Z[c & 3] * sz;
          const y = Math.max(0, cubes[o + 1] + (c < 4 ? -0.5 : 0.5) * sy);
          project(
            c,
            cubes[o] + cos * lx + sin * lz - (SUN.x / SUN.y) * y,
            0,
            cubes[o + 2] - sin * lx + cos * lz - (SUN.z / SUN.y) * y,
          );
        }
        shadow.beginPath();
        trace(shadow, 0, 1, 2, 3);
        trace(shadow, 4, 5, 6, 7);
        for (let s = 0; s < 4; s++) trace(shadow, s, (s + 1) & 3, 4 + ((s + 1) & 3), 4 + s);
        shadow.fill();
      }
      ctx.globalAlpha = SHADOW_OPACITY;
      ctx.drawImage(shadowCanvas, 0, 0, shadowCanvas.width * 2, shadowCanvas.height * 2);
      ctx.globalAlpha = 1;

      order.sort((a, b) => depth[b] - depth[a]);
      ctx.lineWidth = 0.6;
      ctx.lineJoin = "round";
      for (const i of order) {
        const o = i * STRIDE;
        const sx = cubes[o + 3];
        const sy = cubes[o + 4];
        const sz = cubes[o + 5];
        if (sx < 0.01 || sy < 0.01 || sz < 0.01) continue;
        const cos = Math.cos(cubes[o + 6]);
        const sin = Math.sin(cubes[o + 6]);
        for (let c = 0; c < 8; c++) {
          const lx = CORNER_X[c & 3] * sx;
          const lz = CORNER_Z[c & 3] * sz;
          project(
            c,
            cubes[o] + cos * lx + sin * lz,
            cubes[o + 1] + (c < 4 ? -0.5 : 0.5) * sy,
            cubes[o + 2] - sin * lx + cos * lz,
          );
        }
        const toX = view.x - cubes[o];
        const toZ = view.z - cubes[o + 2];
        // Sides in corner order: -z, +x, +z, -x. The top goes last.
        for (let s = 0; s < 5; s++) {
          const nx = s === 0 ? -sin : s === 1 ? cos : s === 2 ? sin : s === 3 ? -cos : 0;
          const nz = s === 0 ? -cos : s === 1 ? -sin : s === 2 ? cos : s === 3 ? sin : 0;
          if (s < 4 ? nx * toX + nz * toZ <= (s & 1 ? sx : sz) / 2 : view.y <= cubes[o + 1] + sy / 2) continue;
          const l = light(nx, s === 4 ? 1 : 0, nz);
          const color = `rgb(${byte(cubes[o + 7] * l)},${byte(cubes[o + 8] * l)},${byte(cubes[o + 9] * l)})`;
          ctx.beginPath();
          if (s === 4) trace(ctx, 4, 5, 6, 7);
          else trace(ctx, s, (s + 1) & 3, 4 + ((s + 1) & 3), 4 + s);
          ctx.fillStyle = ctx.strokeStyle = color;
          ctx.fill();
          ctx.stroke();
        }
      }
    },

    dispose() {},
  };
}
