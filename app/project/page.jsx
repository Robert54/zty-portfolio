"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { BsGithub } from "react-icons/bs";
import ProjectFigure from "@/components/project-figure/ProjectFigure";
import ProjectList from "@/components/ProjectList";
import ProjectPager from "@/components/ProjectPager";
import { chapterById, projects } from "@/lib/journey";

// Bullets that add to the description (the first bullet often repeats it)
const extraBullets = (project) =>
  (project.bullets || []).filter((bullet) => !project.description.includes(bullet.replace(/\.$/, "")));

const linkStyles =
  "inline-flex items-center gap-2 h-11 px-5 rounded-full border border-accent text-accent text-sm hover:bg-accent hover:text-primary transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-primary";

const ProjectText = ({ project, number, open }) => {
  const chapter = chapterById(project.chapter);
  const bullets = extraBullets(project);
  // the badge next to the category already says "1st place"
  const description = project.description.replace(new RegExp(`^${project.badge}: `, "i"), "");
  return (
    // Beside the figure all projects share one grid cell, as tall as the longest text, so switching
    // moves nothing. Below the figure (phones) only the open one takes up space.
    <article
      className={`[grid-area:1/1] flex-col gap-6 sideways:gap-4 xl-tiny:gap-4 ${
        open
          ? "flex transition-none motion-safe:animate-in motion-safe:fade-in-50 motion-safe:duration-300"
          : "hidden sideways:flex sideways:invisible lg:flex lg:invisible"
      }`}
    >
      <div className="flex items-center gap-6 [@media(max-width:22.4375em)]:gap-4">
        <div className="text-6xl lg:text-8xl xl-tiny:text-7xl xl-mini:text-6xl leading-none font-extrabold text-transparent text-outline">
          {number}
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-xl text-accent">{project.date}</span>
          {chapter && (
            <Link
              href={`/resume#chapter-${chapter.id}`}
              className="py-0.5 text-sm text-white/60 hover:text-accent transition-colors"
            >
              {/* one string: a space on its own between two texts is dropped from what screen readers say */}
              {`Chapter ${chapter.number} · ${chapter.title.split(" ").slice(0, -1).join(" ")} `}
              {/* an icon rather than "→", which the web font subset lacks; it stays on the last word's line */}
              <span className="whitespace-nowrap">
                {chapter.title.split(" ").at(-1)}
                <ArrowRight aria-hidden="true" className="inline-block w-3.5 h-3.5 ml-1.5 -mt-0.5" />
              </span>
            </Link>
          )}
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <p className="flex flex-wrap items-center gap-x-3 min-h-[1.375rem] leading-normal text-sm uppercase tracking-wider text-white/60">
          {project.category}
          {project.badge && (
            <span className="text-xs normal-case tracking-normal px-2 py-0.5 rounded-full border border-accent/60 text-accent">
              {project.badge}
            </span>
          )}
        </p>
        {/* tabIndex: opening a project from the list moves the keyboard here */}
        <h2 tabIndex={-1} className="focus:outline-none text-[2rem] xl:text-[2.5rem] xl-tiny:text-[2.25rem] xl-mini:text-[2rem] [@media(max-width:22.4375em)]:text-[1.75rem] font-bold leading-tight text-balance text-white">
          {/* words like "Front-End" stay in one piece where they fit */}
          {project.title
            .split(/(\S+-\S+)/)
            .map((part, i) => (i % 2 ? <span key={i} className="inline-block">{part}</span> : part))}
        </h2>
      </div>
      <p className="leading-relaxed text-pretty text-white/70">{description}</p>
      {bullets.length > 0 && (
        <ul className="list-disc pl-5 -mt-2 space-y-1 leading-relaxed text-pretty text-white/70">
          {bullets.map((bullet) => (
            <li key={bullet}>{bullet}</li>
          ))}
        </ul>
      )}
      <ul aria-label="Built with" className="flex flex-wrap gap-2">
        {project.stack.map((item) => (
          <li key={item.name} className="rounded-full bg-[#27272c] px-4 py-1.5 text-sm leading-normal whitespace-nowrap">
            {item.name}
          </li>
        ))}
      </ul>
      {(project.live || project.github) && (
        <div className="flex flex-wrap gap-4">
          {project.live && (
            <Link
              href={project.live}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${project.liveLabel}: ${project.title}`}
              className={linkStyles}
            >
              {project.liveLabel} <ArrowUpRight className="w-5 h-5" aria-hidden="true" />
            </Link>
          )}
          {project.github && (
            <Link
              href={project.github}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`GitHub repository: ${project.title}`}
              className={linkStyles}
            >
              GitHub <BsGithub className="w-[1.125rem] h-[1.125rem]" aria-hidden="true" />
            </Link>
          )}
        </div>
      )}
    </article>
  );
};

const Work = () => {
  const [index, setIndex] = useState(0);
  const touch = useRef(null);
  const texts = useRef(null);
  const list = useRef(null);

  // Open the project named in the URL (/project#cuda-codegen), e.g. from the résumé timeline
  useEffect(() => {
    const openFromHash = () => {
      const named = projects.findIndex((p) => p.id === window.location.hash.slice(1));
      if (named >= 0) setIndex(named);
      else if (!window.location.hash) setIndex(0);
    };
    openFromHash();
    window.addEventListener("hashchange", openFromHash);
    return () => window.removeEventListener("hashchange", openFromHash);
  }, []);

  // Past the last project comes the first again. Choosing from the list makes a step back in the
  // history ("pushState"), going through the projects doesn't.
  const open = (next, save = "replaceState") => {
    const i = (next + projects.length) % projects.length;
    setIndex(i);
    // Keep the address on the open project so it can be shared
    window.history[save](null, "", `#${projects[i].id}`);
  };

  const scrolling = () => (window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth");

  // The list of all projects is below the first screen. Keyboard focus moves along, both ways.
  const showAll = () => {
    list.current.scrollIntoView({ behavior: scrolling() });
    list.current.querySelector("h2").focus({ preventScroll: true });
  };
  const openFromList = (i) => {
    open(i, "pushState");
    // once the project's text is showing: up to the top, or on small screens until its title shows
    requestAnimationFrame(() => {
      const title = texts.current.children[i].querySelector("h2");
      const end = title.getBoundingClientRect().bottom + window.scrollY + 16;
      window.scrollTo({ top: Math.max(0, end - window.innerHeight), behavior: scrolling() });
      title.focus({ preventScroll: true });
    });
  };

  // On touch screens, swipe the figure sideways for the next or previous project
  const endSwipe = (event) => {
    if (!touch.current) return;
    const dx = event.clientX - touch.current.x, dy = event.clientY - touch.current.y;
    touch.current = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > 2 * Math.abs(dy)) open(index + (dx < 0 ? 1 : -1));
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{
        opacity: 1,
        transition: { delay: 0.4, duration: 0.4, ease: "easeIn" },
      }}
    >
      <section
        // at least the first screen below the header (6rem, 6.75rem at xl), so the list starts under it
        className="pb-12 lg:py-6 xl-tiny:py-3 min-h-[calc(100svh-6rem)] xl:min-h-[calc(100svh-6.75rem)] flex flex-col lg:justify-center"
      >
        <div className="container mx-auto">
          <h1 className="sr-only">Projects</h1>
          <div className="grid gap-10 sideways:grid-cols-2 sideways:gap-x-6 sideways:items-center lg:grid-cols-2 lg:gap-10 xl:gap-16 lg:items-center [reading-flow:grid-order]">
            <div ref={texts} className="order-2 sideways:order-none lg:order-none grid">
              {projects.map((project, i) => (
                <ProjectText key={project.id} project={project} number={String(i + 1).padStart(2, "0")} open={i === index} />
              ))}
            </div>
            {/* sticky: where the text is taller than the window, the pager still starts on the first screen */}
            <div className="flex flex-col items-center gap-4 sideways:gap-2 sideways:sticky sideways:bottom-3 lg:gap-8 xl-tiny:gap-6 lg:sticky lg:bottom-11">
              <div
                className="w-full touch-pan-y touch-pinch-zoom"
                onPointerDown={(event) => {
                  // the first finger only, so pinching to zoom isn't taken for a swipe
                  touch.current = event.pointerType === "touch" && event.isPrimary ? { x: event.clientX, y: event.clientY } : null;
                }}
                onPointerUp={endSwipe}
                onPointerCancel={() => (touch.current = null)}
              >
                <ProjectFigure
                  projects={projects}
                  index={index}
                  className="w-full aspect-[6/5] max-h-[min(17rem,30svh)] sm:max-h-[min(20rem,55svh)] sideways:max-h-[calc(100svh-10.5rem)] lg:max-h-[min(28rem,calc(100svh-14.5rem))]"
                />
              </div>
              <ProjectPager
                projects={projects}
                index={index}
                onOpen={open}
                onShowAll={showAll}
                className="w-full max-w-[32rem] lg:max-w-none"
              />
            </div>
          </div>
        </div>
      </section>
      <ProjectList ref={list} projects={projects} index={index} onOpen={openFromList} />
    </motion.div>
  );
};

export default Work;
