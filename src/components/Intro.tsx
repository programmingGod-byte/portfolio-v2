import { chapterColor, profile, projects } from "@/data/portfolio";
import { Chapter } from "./Chapter";

export function Intro() {
  return (
    <Chapter id="intro">
      <h1
        id="intro-title"
        className="display text-[clamp(3.25rem,15vw,5.5rem)] leading-[0.9] lg:text-[clamp(3.5rem,6.6vw,7rem)]"
      >
        Shivam
        <br />
        Kumar
      </h1>
      <p className="mt-8 text-xl leading-snug sm:text-2xl">{profile.intro}</p>
      <p className="mt-4 leading-relaxed text-muted">{profile.availability}</p>
      <ul className="mt-10 border-t border-line">
        {projects.map((project) => (
          <li key={project.id} className="border-b border-line">
            <a href={`#${project.id}`} className="group flex min-h-13 items-center gap-4 py-2">
              <span
                aria-hidden="true"
                className="size-3 shrink-0 transition-transform group-hover:scale-150"
                style={{ backgroundColor: chapterColor(project.id) }}
              />
              <span className="font-semibold">{project.name}</span>
              <span className="ml-auto text-right text-sm text-muted transition-colors group-hover:text-fg">
                {project.headline}
              </span>
            </a>
          </li>
        ))}
      </ul>
    </Chapter>
  );
}
