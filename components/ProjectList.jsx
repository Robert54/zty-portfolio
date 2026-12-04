import { forwardRef, useId } from "react";
import { onPlainClick } from "@/lib/onPlainClick";

// Every project by name, below the figure. On wide screens the list runs down two columns.
const ProjectList = forwardRef(function ProjectList({ projects, index, onOpen }, ref) {
  const title = useId();
  return (
    <section
      ref={ref}
      id="all-projects"
      aria-labelledby={title}
      // on wide screens as tall as the window less the footer (4.3125rem), so "All projects" under the
      // dots lands on this list alone and cuts nothing
      className="container mx-auto pt-12 pb-16 lg:min-h-[calc(100svh-4.3125rem)] lg:flex lg:flex-col lg:justify-center"
    >
      {/* tabIndex: "All projects" under the dots moves the keyboard here */}
      <h2 id={title} tabIndex={-1} className="mb-6 text-2xl xl:text-3xl font-bold text-white focus:outline-none">
        All projects
      </h2>
      <ol
        className="grid lg:grid-flow-col lg:grid-cols-2 lg:gap-x-16"
        style={{ gridTemplateRows: `repeat(${Math.ceil(projects.length / 2)}, auto)` }}
      >
        {projects.map((project, i) => (
          <li key={project.id} className="border-t border-white/10">
            <a
              href={`#${project.id}`}
              aria-current={i === index ? "true" : undefined}
              onClick={onPlainClick(() => onOpen(i))}
              className="group flex gap-5 py-4 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <span aria-hidden="true" className={`w-5 shrink-0 text-sm leading-6 ${i === index ? "text-accent" : "text-white/50"}`}>
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="min-w-0">
                <span
                  className={`block leading-6 font-medium text-pretty transition-colors duration-300 group-hover:text-accent ${
                    i === index ? "text-accent" : "text-white"
                  }`}
                >
                  {project.title}
                </span>{" "}
                <span className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm [@media(max-width:24.3125em)]:text-xs leading-normal text-white/60">
                  <span className="inline-block first-letter:uppercase">
                    {project.category} · <span className="whitespace-nowrap">{project.date}</span>
                  </span>
                  {project.badge && (
                    <span className="text-xs px-2 py-px rounded-full border border-accent/60 text-accent">{project.badge}</span>
                  )}
                </span>
              </span>
            </a>
          </li>
        ))}
      </ol>
    </section>
  );
});

export default ProjectList;
