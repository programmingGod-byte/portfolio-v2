import { stack } from "@/data/portfolio";
import { Chapter } from "./Chapter";

export function StackChapter() {
  return (
    <Chapter id="stack">
      <h2 id="stack-title" className="display text-[clamp(2rem,10.5vw,4rem)] leading-none lg:text-[clamp(2.75rem,4.6vw,4.75rem)]">
        What I work with
      </h2>
      <dl className="mt-10 space-y-8">
        {stack.map((group) => (
          <div key={group.title}>
            <dt className="text-muted">{group.title}</dt>
            <dd className="mt-1 text-xl font-medium leading-snug sm:text-2xl">{group.items}</dd>
          </div>
        ))}
      </dl>
    </Chapter>
  );
}
