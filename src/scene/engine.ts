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
import { COUNT, STRIDE, formations, hash, smoothstep } from "./formations";

const FOV = 24;
const HALF_FOV = Math.tan((FOV * Math.PI) / 360);
const TRANSITION_SECONDS = 1.5;
/** Small stages keep this many pixels at the bottom clear for the caption. */
const CAPTION_SPACE = 44;
/** Frozen clock for visitors who prefer reduced motion. */
const STILL_TIME = 7.2;

export interface Engine {
  setChapter(index: number): void;
  dispose(): void;
}

/** Throws if WebGL is unavailable. */
export function createEngine(canvas: HTMLCanvasElement, still: boolean): Engine {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  let pixelRatio = Math.min(window.devicePixelRatio, 1.75);

  const scene = new Scene();
  const camera = new PerspectiveCamera(FOV, 1, 1, 120);

  scene.add(new HemisphereLight(0xffffff, 0x9aa4b5, 1.7));
  const sun = new DirectionalLight(0xffffff, 2.4);
  sun.position.set(-5, 13, 8);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = sun.shadow.camera.bottom = -9;
  sun.shadow.camera.right = sun.shadow.camera.top = 9;
  sun.shadow.camera.far = 35;
  sun.shadow.normalBias = 0.03;
  sun.shadow.radius = 3;
  scene.add(sun);

  const geometry = new RoundedBoxGeometry(1, 1, 1, 2, 0.07);
  const material = new MeshStandardMaterial({ roughness: 0.6 });
  const cubes = new InstancedMesh(geometry, material, COUNT);
  const colors = new Float32Array(COUNT * 3);
  cubes.instanceColor = new InstancedBufferAttribute(colors, 3).setUsage(DynamicDrawUsage);
  cubes.instanceMatrix.setUsage(DynamicDrawUsage);
  cubes.castShadow = cubes.receiveShadow = true;
  cubes.frustumCulled = false;
  scene.add(cubes);

  const floorGeometry = new PlaneGeometry(80, 80);
  const floorMaterial = new ShadowMaterial({ opacity: 0.24 });
  const floor = new Mesh(floorGeometry, floorMaterial);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  const current = new Float32Array(COUNT * STRIDE);
  const origin = new Float32Array(COUNT * STRIDE);
  const target = new Float32Array(COUNT * STRIDE);
  const matrices = cubes.instanceMatrix.array;

  let chapter = 0;
  let progress = 1;
  let time = still ? STILL_TIME : 0;
  const view = { ...formations[0].camera };

  let dragYaw = 0;
  let dragging = false;
  let lastPointerX = 0;

  function updateCubes() {
    formations[chapter].write(target, time);
    for (let i = 0; i < COUNT; i++) {
      const o = i * STRIDE;
      if (progress >= 1) {
        for (let c = 0; c < STRIDE; c++) current[o + c] = target[o + c];
      } else {
        // Staggered per cube, so the block dissolves instead of sliding.
        const delay = hash(i + 0.5) * 0.45;
        const k = smoothstep(delay, delay + 0.55, progress);
        for (let c = 0; c < STRIDE; c++) current[o + c] = origin[o + c] + (target[o + c] - origin[o + c]) * k;
        current[o + 1] += Math.sin(k * Math.PI) * (0.3 + hash(i + 8) * 1.4);
      }
      const cos = Math.cos(current[o + 6]);
      const sin = Math.sin(current[o + 6]);
      const m = i * 16;
      matrices[m] = cos * current[o + 3];
      matrices[m + 2] = -sin * current[o + 3];
      matrices[m + 5] = current[o + 4];
      matrices[m + 8] = sin * current[o + 5];
      matrices[m + 10] = cos * current[o + 5];
      matrices[m + 12] = current[o];
      matrices[m + 13] = current[o + 1];
      matrices[m + 14] = current[o + 2];
      matrices[m + 15] = 1;
      colors[i * 3] = current[o + 7];
      colors[i * 3 + 1] = current[o + 8];
      colors[i * 3 + 2] = current[o + 9];
    }
    cubes.instanceMatrix.needsUpdate = true;
    if (cubes.instanceColor) cubes.instanceColor.needsUpdate = true;
  }

  function updateCamera(ease: number) {
    const goal = formations[chapter].camera;
    view.azimuth += (goal.azimuth - view.azimuth) * ease;
    view.elevation += (goal.elevation - view.elevation) * ease;
    view.halfWidth += (goal.halfWidth - view.halfWidth) * ease;
    view.halfHeight += (goal.halfHeight - view.halfHeight) * ease;
    view.centerY += (goal.centerY - view.centerY) * ease;

    const distance = Math.max(view.halfHeight, view.halfWidth / camera.aspect) / HALF_FOV + 3;
    const azimuth = view.azimuth + dragYaw + (still ? 0 : Math.sin(time * 0.22) * 0.14);
    const flat = Math.cos(view.elevation) * distance;
    camera.position.set(
      Math.sin(azimuth) * flat,
      view.centerY + Math.sin(view.elevation) * distance,
      Math.cos(azimuth) * flat,
    );
    camera.lookAt(0, view.centerY, 0);
  }

  function draw(ease: number) {
    updateCubes();
    updateCamera(ease);
    renderer.render(scene, camera);
  }

  let frame = 0;
  let previous = 0;
  let slowFrames = 0;

  function tick(now: number) {
    frame = requestAnimationFrame(tick);
    const elapsed = previous ? (now - previous) / 1000 : 0;
    previous = now;
    const delta = Math.min(elapsed, 0.1);

    // Drop resolution once on GPUs that cannot hold about 40 fps.
    if (pixelRatio > 1) {
      slowFrames = elapsed > 0.025 ? slowFrames + 1 : Math.max(0, slowFrames - 1);
      if (slowFrames > 60) {
        pixelRatio = 1;
        resize();
      }
    }

    time += delta;
    progress = Math.min(1, progress + delta / TRANSITION_SECONDS);
    if (!dragging) dragYaw *= Math.exp(-delta * 1.6);
    draw(1 - Math.exp(-delta * 3.2));
  }

  function resize() {
    const { clientWidth, clientHeight } = canvas;
    if (!clientWidth || !clientHeight) return;
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(clientWidth, clientHeight, false);
    const usable = clientHeight - (clientHeight < 500 ? CAPTION_SPACE : 0);
    camera.aspect = clientWidth / usable;
    camera.setViewOffset(clientWidth, usable, 0, 0, clientWidth, clientHeight);
    camera.updateProjectionMatrix();
    draw(still ? 1 : 0);
  }

  function start() {
    if (still || frame || document.hidden) return;
    previous = 0;
    frame = requestAnimationFrame(tick);
  }

  function onVisibility() {
    if (document.hidden) {
      cancelAnimationFrame(frame);
      frame = 0;
    } else {
      start();
    }
  }

  function onPointerDown(event: PointerEvent) {
    dragging = true;
    lastPointerX = event.clientX;
    canvas.setPointerCapture(event.pointerId);
  }
  function onPointerMove(event: PointerEvent) {
    if (!dragging) return;
    dragYaw -= (event.clientX - lastPointerX) * 0.008;
    lastPointerX = event.clientX;
    if (still) draw(1);
  }
  function onPointerEnd() {
    dragging = false;
    // Unwind whole turns so letting go never spins the model round and round.
    dragYaw = Math.atan2(Math.sin(dragYaw), Math.cos(dragYaw));
  }

  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  document.addEventListener("visibilitychange", onVisibility);
  canvas.addEventListener("pointerdown", onPointerDown);
  canvas.addEventListener("pointermove", onPointerMove);
  canvas.addEventListener("pointerup", onPointerEnd);
  canvas.addEventListener("pointercancel", onPointerEnd);
  resize();
  start();

  return {
    setChapter(index) {
      if (index === chapter) return;
      origin.set(current);
      chapter = index;
      progress = still ? 1 : 0;
      if (still) draw(1);
    },
    dispose() {
      cancelAnimationFrame(frame);
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerup", onPointerEnd);
      canvas.removeEventListener("pointercancel", onPointerEnd);
      cubes.dispose();
      geometry.dispose();
      material.dispose();
      floorGeometry.dispose();
      floorMaterial.dispose();
      renderer.dispose();
    },
  };
}
