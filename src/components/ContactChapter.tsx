import { profile, writing } from "@/data/portfolio";
import { Chapter } from "./Chapter";
import { CopyEmailButton } from "./CopyEmailButton";
import { ExternalLink } from "./ExternalLink";

export function ContactChapter() {
  return (
    <Chapter id="contact">
      <h2 id="contact-title" className="display text-[clamp(2rem,10.5vw,4rem)] leading-none lg:text-[clamp(2.75rem,4.6vw,4.75rem)]">
        Hire me
      </h2>
      <p className="mt-6 text-lg leading-relaxed sm:text-xl">
        I’m looking for an internship or full-time role in systems, low-latency C++, Go backend or HFT
        infrastructure. Email is the fastest way to reach me.
      </p>
      <a
        href={`mailto:${profile.email}`}
        className="mt-8 inline-block font-medium underline decoration-(--accent) decoration-2 underline-offset-8 [overflow-wrap:anywhere] hover:text-(--accent) sm:text-xl"
      >
        {profile.email}
      </a>
      <div className="mt-8 flex flex-wrap gap-3">
        <CopyEmailButton email={profile.email} />
        <ExternalLink
          href={profile.github}
          className="inline-flex min-h-12 items-center border border-muted px-5 font-semibold transition-colors hover:border-fg"
        >
          GitHub
        </ExternalLink>
      </div>
      <div className="mt-16 border-t border-line pt-10">
        <h3 className="text-2xl font-bold tracking-tight">{writing.title}</h3>
        <p className="mt-3 leading-relaxed text-muted">{writing.text}</p>
        <ExternalLink
          href={writing.cta.href}
          className="mt-6 inline-flex min-h-12 items-center bg-fg px-5 py-2 font-semibold text-bg transition-colors hover:bg-(--accent)"
        >
          {writing.cta.label}
        </ExternalLink>
        <ul className="mt-4 flex flex-wrap gap-x-6">
          {writing.links.map((link) => (
            <li key={link.href}>
              <ExternalLink
                href={link.href}
                className="inline-flex min-h-11 items-center underline decoration-muted underline-offset-4 hover:decoration-fg"
              >
                {link.label}
              </ExternalLink>
            </li>
          ))}
        </ul>
      </div>
    </Chapter>
  );
}
