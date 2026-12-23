"use client";

import { useEffect, useRef, useState } from "react";
import { chapters } from "@/data/portfolio";
import type { Engine } from "@/scene/engine";

/** Fixed 3D panel. Follows whichever section crosses the reading line. */
export function Stage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<Engine | null>(null);
  const activeRef = useRef(0);
  const [active, setActive] = useState(0);
  // Browsers can refuse WebGL, or lose it mid-visit after a graphics driver reset.
  const [webgl, setWebgl] = useState(true);

  useEffect(() => {
    const sections = chapters.flatMap(({ id }) => document.getElementById(id) ?? []);
    const wide = window.matchMedia("(min-width: 1024px)");
    let queued = 0;

    function update() {
      queued = 0;
      // On small screens the stage covers the top, so read from lower down.
      const line = window.innerHeight * (wide.matches ? 0.55 : 0.72);
      let index = 0;
      sections.forEach((section, i) => {
        if (section.getBoundingClientRect().top <= line) index = i;
      });
      if (index === activeRef.current) return;
      activeRef.current = index;
      setActive(index);
      engineRef.current?.setChapter(index);
    }
    function onScroll() {
      if (!queued) queued = requestAnimationFrame(update);
    }

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(queued);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let cancelled = false;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fallBack = () => setWebgl(false);

    // The scene loads after the text is already readable.
    async function load(target: HTMLCanvasElement) {
      const [{ createEngine }, createPainter] = await Promise.all([
        import("@/scene/engine"),
        webgl
          ? import("@/scene/webgl").then((module) => module.createWebglPainter)
          : import("@/scene/canvas2d").then((module) => module.createCanvasPainter),
      ]);
      if (cancelled) return;
      const engine = createEngine(target, createPainter(target), still, webgl ? fallBack : undefined);
      engine.setChapter(activeRef.current);
      engineRef.current = engine;
    }

    if (webgl) canvas.addEventListener("webglcontextlost", fallBack);
    load(canvas).catch(() => {
      if (!cancelled && webgl) fallBack();
    });
    return () => {
      cancelled = true;
      canvas.removeEventListener("webglcontextlost", fallBack);
      engineRef.current?.dispose();
      engineRef.current = null;
    };
  }, [webgl]);

  return (
    <aside
      aria-hidden="true"
      className="sticky top-0 z-10 h-[38svh] overflow-hidden transition-colors duration-1000 lg:fixed lg:inset-y-0 lg:right-0 lg:h-auto lg:w-1/2"
      style={{ backgroundColor: chapters[active].color }}
    >
      {/* A canvas keeps its first context type for life, so the fallback needs a fresh one. */}
      <canvas
        key={webgl ? "webgl" : "2d"}
        ref={canvasRef}
        className="block size-full cursor-grab touch-pan-y active:cursor-grabbing"
      />
        <p className="pointer-events-none absolute inset-x-5 bottom-4 text-sm font-medium leading-snug text-bg lg:inset-x-8 lg:bottom-7 lg:max-w-sm lg:text-base">
          {chapters[active].caption}
        </p>
    </aside>
  );
}
