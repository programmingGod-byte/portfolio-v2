import { COUNT, STRIDE, formations, hash, smoothstep } from "./formations";
import { HALF_FOV, type Painter } from "./painter";

const TRANSITION_SECONDS = 1.5;
/** Small stages keep this many pixels at the bottom clear for the caption. */
const CAPTION_SPACE = 44;
/** Frozen clock for visitors who prefer reduced motion. */
const STILL_TIME = 7.2;

export interface Engine {
  setChapter(index: number): void;
  dispose(): void;
}

export function createEngine(canvas: HTMLCanvasElement, painter: Painter, still: boolean, onSlow?: () => void): Engine {
  let pixelRatio = Math.min(window.devicePixelRatio, 1.5);
  let aspect = 1;

  const current = new Float32Array(COUNT * STRIDE);
  const origin = new Float32Array(COUNT * STRIDE);
  const target = new Float32Array(COUNT * STRIDE);
  const eye = { x: 0, y: 0, z: 1, targetY: 0 };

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
    }
  }

  function updateCamera(ease: number) {
    const goal = formations[chapter].camera;
    view.azimuth += (goal.azimuth - view.azimuth) * ease;
    view.elevation += (goal.elevation - view.elevation) * ease;
    view.halfWidth += (goal.halfWidth - view.halfWidth) * ease;
    view.halfHeight += (goal.halfHeight - view.halfHeight) * ease;
    view.centerY += (goal.centerY - view.centerY) * ease;

    const distance = Math.max(view.halfHeight, view.halfWidth / aspect) / HALF_FOV + 3;
    const azimuth = view.azimuth + dragYaw + (still ? 0 : Math.sin(time * 0.22) * 0.14);
    const flat = Math.cos(view.elevation) * distance;
    eye.x = Math.sin(azimuth) * flat;
    eye.y = view.centerY + Math.sin(view.elevation) * distance;
    eye.z = Math.cos(azimuth) * flat;
    eye.targetY = view.centerY;
  }

  function draw(ease: number) {
    updateCubes();
    updateCamera(ease);
    painter.draw(current, eye);
  }

  let frame = 0;
  let previous = 0;
  let slowFrames = 0;

  function tick(now: number) {
    frame = requestAnimationFrame(tick);
    const elapsed = previous ? (now - previous) / 1000 : 0;
    previous = now;
    const delta = Math.min(elapsed, 0.1);

    // Below about 40 fps drop the resolution. If it still crawls, tell the caller.
    slowFrames = elapsed > (pixelRatio > 1 ? 0.025 : 0.045) ? slowFrames + 1 : Math.max(0, slowFrames - 1);
    if (slowFrames > 30) {
      slowFrames = 0;
      if (pixelRatio > 1) {
        pixelRatio = 1;
        resize();
      } else {
        onSlow?.();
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
    const usable = clientHeight - (clientHeight < 500 ? CAPTION_SPACE : 0);
    aspect = clientWidth / usable;
    painter.resize(clientWidth, clientHeight, usable, pixelRatio);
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
      painter.dispose();
    },
  };
}
