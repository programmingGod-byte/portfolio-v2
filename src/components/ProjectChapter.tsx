import type { Project } from "@/data/portfolio";
import { Chapter } from "./Chapter";
import { ExternalLink } from "./ExternalLink";

function Evidence({ evidence }: { evidence: NonNullable<Project["evidence"]> }) {
  const peak = Math.max(...evidence.rows.map((row) => row.amount ?? 0));
  return (
    <figure className="mt-9">
      <figcaption className="font-semibold">{evidence.title}</figcaption>
      <dl className="mt-3 space-y-3">
        {evidence.rows.map((row) => (
          <div key={row.label}>
            <div className="flex items-baseline justify-between gap-4">
              <dt className="text-muted">{row.label}</dt>
              <dd className="shrink-0 font-mono text-lg font-medium">{row.value}</dd>
            </div>
            <div
              aria-hidden="true"
              className={`mt-1 ${row.amount ? "h-2 rounded-r-xs bg-(--accent)" : "h-px bg-line"}`}
              style={row.amount ? { width: `${(row.amount / peak) * 100}%` } : undefined}
            />
          </div>
        ))}
      </dl>
      <p className="mt-4 text-sm leading-relaxed text-muted">{evidence.note}</p>
    </figure>
  );
}

export function ProjectChapter({ project }: { project: Project }) {
  return (
    <Chapter id={project.id}>
      <h2 id={`${project.id}-title`} className="display text-[clamp(2rem,10.5vw,4rem)] leading-none lg:text-[clamp(2.75rem,4.6vw,4.75rem)]">
        {project.name}
      </h2>
      <p className="mt-3 font-medium text-(--accent)">{project.kind}</p>
      <p className="mt-6 text-lg leading-relaxed sm:text-xl">{project.summary}</p>
      {project.evidence && <Evidence evidence={project.evidence} />}
      <dl className="mt-9 space-y-5">
        {project.details.map((detail) => (
          <div key={detail.term}>
            <dt className="font-semibold">{detail.term}</dt>
            <dd className="mt-1 leading-relaxed text-muted">{detail.text}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-8 text-sm text-muted">Built with {project.tools}.</p>
      <ExternalLink
        href={project.href}
        className="mt-6 inline-flex min-h-12 items-center bg-(--accent) px-5 font-semibold text-bg transition-colors hover:bg-fg"
      >
        Read the code
      </ExternalLink>
    </Chapter>
  );
}
