import {
  DirectionalLight,
  DynamicDrawUsage,
  HemisphereLight,
  InstancedBufferAttribute,
  InstancedMesh,
  Mesh,
  MeshStandardMaterial,
  PCFShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  ShadowMaterial,
  WebGLRenderer,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { COUNT, STRIDE } from "./formations";
import { FOV, SHADOW_OPACITY, SKY_LIGHT, SUN, SUN_LIGHT, type Painter } from "./painter";

/** Throws if WebGL is unavailable. */
export function createWebglPainter(canvas: HTMLCanvasElement): Painter {
  // Asking first keeps three.js from logging errors when the browser refuses.
  // Where the browser admits to software WebGL, the 2D fallback is several times faster.
  const context = canvas.getContext("webgl2", {
    alpha: true,
    antialias: true,
    stencil: false,
    failIfMajorPerformanceCaveat: true,
  });
  if (!context) throw new Error("WebGL is unavailable");
  const renderer = new WebGLRenderer({ canvas, context, alpha: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;

  const scene = new Scene();
  const camera = new PerspectiveCamera(FOV, 1, 1, 120);

  scene.add(new HemisphereLight(0xffffff, 0x9aa4b5, SKY_LIGHT));
  const sun = new DirectionalLight(0xffffff, SUN_LIGHT);
  sun.position.set(SUN.x, SUN.y, SUN.z);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = sun.shadow.camera.bottom = -9;
  sun.shadow.camera.right = sun.shadow.camera.top = 9;
  sun.shadow.camera.far = 35;
  sun.shadow.normalBias = 0.04;
  sun.shadow.radius = 2;
  scene.add(sun);

  const geometry = new RoundedBoxGeometry(1, 1, 1, 1, 0.07);
  const material = new MeshStandardMaterial({ roughness: 0.6 });
  const mesh = new InstancedMesh(geometry, material, COUNT);
  const colors = new Float32Array(COUNT * 3);
  const colorAttribute = new InstancedBufferAttribute(colors, 3).setUsage(DynamicDrawUsage);
  mesh.instanceColor = colorAttribute;
  mesh.instanceMatrix.setUsage(DynamicDrawUsage);
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  scene.add(mesh);

  const floorGeometry = new PlaneGeometry(80, 80);
  const floorMaterial = new ShadowMaterial({ opacity: SHADOW_OPACITY });
  const floor = new Mesh(floorGeometry, floorMaterial);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  const matrices = mesh.instanceMatrix.array;

  return {
    resize(width, height, usable, pixelRatio) {
      renderer.setPixelRatio(pixelRatio);
      renderer.setSize(width, height, false);
      camera.aspect = width / usable;
      camera.setViewOffset(width, usable, 0, 0, width, height);
      camera.updateProjectionMatrix();
    },
    draw(cubes, view) {
      for (let i = 0; i < COUNT; i++) {
        const o = i * STRIDE;
        const cos = Math.cos(cubes[o + 6]);
        const sin = Math.sin(cubes[o + 6]);
        const m = i * 16;
        matrices[m] = cos * cubes[o + 3];
        matrices[m + 2] = -sin * cubes[o + 3];
        matrices[m + 5] = cubes[o + 4];
        matrices[m + 8] = sin * cubes[o + 5];
        matrices[m + 10] = cos * cubes[o + 5];
        matrices[m + 12] = cubes[o];
        matrices[m + 13] = cubes[o + 1];
        matrices[m + 14] = cubes[o + 2];
        matrices[m + 15] = 1;
        colors[i * 3] = cubes[o + 7];
        colors[i * 3 + 1] = cubes[o + 8];
        colors[i * 3 + 2] = cubes[o + 9];
      }
      mesh.instanceMatrix.needsUpdate = true;
      colorAttribute.needsUpdate = true;
      camera.position.set(view.x, view.y, view.z);
      camera.lookAt(0, view.targetY, 0);
      renderer.render(scene, camera);
    },
    dispose() {
      mesh.dispose();
      sun.dispose();
      geometry.dispose();
      material.dispose();
      floorGeometry.dispose();
      floorMaterial.dispose();
      renderer.dispose();
    },
  };
}
