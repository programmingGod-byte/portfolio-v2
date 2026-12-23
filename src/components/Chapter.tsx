import type { CSSProperties, ReactNode } from "react";
import { chapterColor, type ChapterId } from "@/data/portfolio";

/** One full-height section of the left column, tied to one state of the 3D stage. */
export function Chapter({ id, children }: { id: ChapterId; children: ReactNode }) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      style={{ "--accent": chapterColor(id) } as CSSProperties}
      className="flex scroll-mt-[38svh] flex-col justify-center px-5 py-14 sm:px-10 lg:min-h-svh lg:scroll-mt-0 lg:px-14 lg:py-28"
    >
      <div className="w-full max-w-xl">{children}</div>
    </section>
  );
}
