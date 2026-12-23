import { profile } from "@/data/portfolio";
import { ExternalLink } from "./ExternalLink";

const link = "flex min-h-11 items-center transition-colors hover:text-muted";

export function Header() {
  return (
    <header className="bg-bg lg:fixed lg:left-0 lg:top-0 lg:z-20 lg:w-1/2">
      <nav
        aria-label="Main"
        className="flex items-center gap-5 px-5 py-2 text-sm font-medium sm:gap-7 sm:px-10 lg:px-14 lg:py-4"
      >
        <a href="#intro" className={`${link} mr-auto`}>
          {profile.name}
        </a>
        <a href="#fluxio" className={link}>
          Work
        </a>
        <a href="#stack" className={link}>
          Stack
        </a>
        <a href="#contact" className={link}>
          Contact
        </a>
        <ExternalLink href={profile.github} className={`${link} max-sm:hidden`}>
          GitHub
        </ExternalLink>
      </nav>
    </header>
  );
}
