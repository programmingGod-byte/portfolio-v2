import { ContactChapter } from "@/components/ContactChapter";
import { Header } from "@/components/Header";
import { Intro } from "@/components/Intro";
import { ProjectChapter } from "@/components/ProjectChapter";
import { StackChapter } from "@/components/StackChapter";
import { Stage } from "@/components/Stage";
import { projects } from "@/data/portfolio";

export default function Home() {
  return (
    <>
      <Header />
      <Stage />
      <main className="lg:w-1/2">
        <Intro />
        {projects.map((project) => (
          <ProjectChapter key={project.id} project={project} />
        ))}
        <StackChapter />
        <ContactChapter />
      </main>
    </>
  );
}
