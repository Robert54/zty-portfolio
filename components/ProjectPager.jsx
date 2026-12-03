import { ChevronLeft, ChevronRight } from "lucide-react";

const buttonStyles =
  "shrink-0 w-10 h-10 flex sideways:hidden items-center justify-center rounded-full border border-accent text-accent hover:bg-accent hover:text-primary transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-primary";

// The projects as stops on one line, like the career chapters on the home page: the open one is lit.
// Every stop is a link with the project's name, which shows under the line on hover and focus.
const ProjectPager = ({ projects, index, onOpen, className = "" }) => (
  <nav
    aria-label="Projects"
    className={`flex items-center justify-center gap-1 sm:gap-3 [@media(max-width:22.4375em)]:flex-wrap [@media(max-width:22.4375em)]:gap-x-6 ${className}`}
  >
    <button type="button" aria-label="Previous project" onClick={() => onOpen(index - 1)} className={buttonStyles}>
      <ChevronLeft className="w-5 h-5" aria-hidden="true" />
    </button>
    {/* on the narrowest phones the line takes the full width, with the buttons below it */}
    <ol className="relative flex-1 flex [@media(max-width:22.4375em)]:order-first [@media(max-width:22.4375em)]:basis-full">
      {/* the line through the dots, from the middle of the first to the middle of the last */}
      <li
        aria-hidden="true"
        className="absolute top-1/2 h-px bg-gradient-to-r from-accent to-white/20"
        style={{ left: `${50 / projects.length}%`, right: `${50 / projects.length}%` }}
      />
      {/* the count shows where the names appear; a name covers it */}
      <li
        aria-hidden="true"
        className="absolute inset-x-0 top-full text-center text-sm leading-normal text-white/60 sideways:hidden [@media(max-width:22.4375em)]:hidden"
      >
        {index + 1} / {projects.length}
      </li>
      {projects.map((project, i) => (
        <li key={project.id} className="flex-1">
          <a
            href={`#${project.id}`}
            aria-current={i === index ? "true" : undefined}
            onClick={(event) => {
              event.preventDefault();
              onOpen(i);
            }}
            className="group flex items-center justify-center h-10 rounded-full focus-visible:outline-none"
          >
            <span
              aria-hidden="true"
              className={`relative w-3 h-3 rounded-full border-2 border-accent transition-all duration-500 motion-reduce:transition-none group-focus-visible:transition-none group-focus-visible:ring-2 group-focus-visible:ring-accent group-focus-visible:ring-offset-4 group-focus-visible:ring-offset-primary ${
                i === index
                  ? "bg-accent forced-colors:bg-[Highlight] scale-125 shadow-[0_0_0.75rem_0.125rem_rgba(0,206,209,0.6)]"
                  : "bg-primary group-hover:bg-accent"
              }`}
            />
            {/* all names share this place: the one pointed at covers the one with keyboard focus */}
            <span className="absolute inset-x-0 top-full bg-primary text-center text-sm leading-normal text-white/70 opacity-0 pointer-events-none transition-opacity duration-300 [@media(hover:hover)]:group-hover:opacity-100 group-hover:pointer-events-auto group-hover:z-10 group-focus-visible:opacity-100 [@media(max-width:22.4375em)]:sr-only">
              {project.title}
            </span>
          </a>
        </li>
      ))}
    </ol>
    <button type="button" aria-label="Next project" onClick={() => onOpen(index + 1)} className={buttonStyles}>
      <ChevronRight className="w-5 h-5" aria-hidden="true" />
    </button>
    <p role="status" className="sr-only">
      Project {index + 1} of {projects.length}: {projects[index].title}
    </p>
  </nav>
);

export default ProjectPager;
