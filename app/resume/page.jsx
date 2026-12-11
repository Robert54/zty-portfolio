"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import {
  FaReact,
  FaPython,
  FaAws,
} from "react-icons/fa";
import { SiCplusplus, SiPytorch, SiNvidia, SiGooglecloud, SiTypescript } from "react-icons/si";
import { Briefcase, GraduationCap, Sparkles, ChevronDown, ArrowRight, ArrowUpRight } from "lucide-react";
import DownloadButtons from "@/components/ResumeDownloadButtons"
import { splitHighlightedText } from "@/lib/utils"
import { timelineByChapter, publications, scholarProfile } from "@/lib/journey"

// Chapters with their entries, oldest first (data lives in lib/journey.js)
const timeline = timelineByChapter();

// contact details
const info = [
  { fieldName: "Name", fieldValue: "Tingyu (Robert) Zhang" },
  { fieldName: "Phone", fieldValue: "+1 (323) 943-5582" },
  { fieldName: "Experience", fieldValue: "3+ Years" },
  { fieldName: "Github", fieldValue: "https://github.com/Robert54", isLink: true },
  { fieldName: "Address", fieldValue: "San Jose, CA" },
  { fieldName: "Email", fieldValue: "zty9854@gmail.com" },
  { fieldName: "LinkedIn", fieldValue: "https://www.linkedin.com/in/tingyu-zhang-b3357314a/", isLink: true },
  { fieldName: "Languages", fieldValue: "English, Mandarin" },
];

// skills data
const skills = [
  { icon: <FaPython />, name: "Python" },
  { icon: <SiCplusplus />, name: "C/C++" },
  { icon: <SiPytorch />, name: "PyTorch" },
  { icon: <SiNvidia />, name: "CUDA" },
  { icon: <SiGooglecloud />, name: "GCP" },
  { icon: <FaAws />, name: "AWS" },
  { icon: <SiTypescript />, name: "TypeScript" },
  { icon: <FaReact />, name: "React" },
];

const highlightWords = [
  'RAG', 'multimodal', 'Simli', 'Qwen2.5-VL', 'DeepSeek', 'Gemma', 'MLC', 'MLX', 'Google', 'Edge', 'OCR', 'Sesame', 'Arize', 'Gemini', 'Hume',
  'LangManus', 'LangGraph', 'MCP', 'React Native', 'Expo', 'Solito', 'Firebase', 'Vercel', 'TypeScript', 'Next.js', 'React', 'Langchain', 'Pinecone', 'MongoDB',
  'OpenAI', 'Groq', 'GPT-4o', 'Claude', 'TTS', 'STT', 'ElevenLabs', 'Play.HT', 'Deepgram', 'LiveKit', 'Vapi', 'Daily', 'pipecat',
  'WebRTC', 'VAD', 'Omni', 'humanoid', 'ChatGPT', '3CX', 'ConceptOne',
  'GCP', 'Cosmos', 'Jetson', 'cross-embodiment', 'GPU', 'checkpoint', 'inference', 'robot',
  'Unsloth', 'Modal', 'AWS', 'Lambda', 'NestJS', 'PostgreSQL', 'Prisma', 'Porter', 'New Relic', 'Twilio', 'S3', 'Merge', 'Clearvoice',
  'Perplexity', 'GraphRAG', 'RIC', 'NVIDIA', 'NeMo', 'Guardrails', 'Flowise', 'AI', 'LLM', 'fine-tuning', 'analytics', 'dashboard', 'offline'
];

const HighlightedText = ({ text }) => {
  return (
    <span>
      {splitHighlightedText(text, highlightWords).map((segment, index) => (
        <span
          key={`${segment.text}-${index}`}
          className={segment.highlighted ? "text-accent font-semibold" : ""}
        >
          {segment.text}
        </span>
      ))}
    </span>
  );
};

const kindIcon = { work: Briefcase, education: GraduationCap, project: Sparkles };

// "July 2021 - December 2023" -> "July 2021 – December 2023"
const dateRange = (text) => text.replace(" - ", " – ");

const place = (location, country) =>
  country === "United States" ? location : `${location}, ${country}`;

const cardStyles = "rounded-xl bg-gradient-to-br from-[#2a2a30] to-[#1c1c20] border border-white/5";

// A job: the summary line is always visible; "What I built" opens in place
const WorkEntry = ({ item }) => (
  <details className={`group ${cardStyles} transition-colors hover:border-accent/50 open:border-accent/50`}>
    <summary className="list-none cursor-pointer p-5 xl:p-6 flex items-start justify-between gap-4 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">
      <div className="flex flex-col gap-1">
        <span className="text-accent text-sm">{dateRange(item.duration)}</span>
        <h4 className="text-lg font-semibold leading-tight">{item.position}</h4>
        <p className="text-white/60 text-sm">
          {item.company} · {place(item.location, item.country)}
        </p>
        <p className="text-white/80 text-sm leading-snug mt-1">{item.highlight}</p>
      </div>
      <ChevronDown
        size={20}
        aria-hidden="true"
        className="shrink-0 mt-1 text-white/40 transition-transform duration-300 group-open:rotate-180 group-hover:text-accent"
      />
    </summary>
    <div className="px-5 xl:px-6 pb-6">
      <h5 className="text-xs uppercase tracking-wider text-white/50 mb-3">What I built</h5>
      <ul className="list-disc pl-5 space-y-2 text-sm text-white/80 leading-relaxed">
        {item.details.map((detail, index) => (
          <li key={index}>
            <HighlightedText text={detail} />
          </li>
        ))}
      </ul>
    </div>
  </details>
);

const EducationEntry = ({ item }) => (
  <div className={`${cardStyles} p-5 xl:p-6 flex flex-col gap-1`}>
    <span className="text-accent text-sm">{dateRange(item.duration)}</span>
    <h4 className="text-lg font-semibold leading-tight">{item.degree}</h4>
    <p className="text-white/60 text-sm">
      {item.institution} · {item.city}, {item.country}
    </p>
  </div>
);

// A project: one compact row that opens its slide on the project page
const ProjectEntry = ({ item }) => (
  <Link
    href={`/project#${item.id}`}
    className="group flex flex-col gap-1 py-1 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
  >
    <span className="text-sm">
      <span className="text-accent">{item.date}</span>
      <span className="text-white/50 capitalize"> · {item.category}</span>
    </span>
    <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
      <span className="font-medium leading-snug group-hover:text-accent transition-colors">{item.title}</span>
      {/* badge and arrow wrap together */}
      <span className="inline-flex items-center gap-3">
        {item.badge && (
          <span className="text-xs px-2 py-0.5 rounded-full border border-accent/60 text-accent whitespace-nowrap">
            {item.badge}
          </span>
        )}
        <ArrowRight size={16} aria-hidden="true" className="text-white/40 group-hover:text-accent transition-colors" />
      </span>
    </span>
  </Link>
);

const entryComponents = { work: WorkEntry, education: EducationEntry, project: ProjectEntry };

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-primary";

// The author line: names don't break inside, mine is in bold, and each run of authors left out
// shows as "…" but is read out as "9 more authors", so a screen reader hears where I am in the list
const AuthorLine = ({ authors }) => {
  const count = authors.reduce((sum, author) => sum + (typeof author === "number" ? author : 1), 0);
  return (
    <p className="mt-2 text-white/60 text-sm leading-snug">
      {authors.map((author, index) => (
        <React.Fragment key={index}>
          {index > 0 && ", "}
          {typeof author === "number" ? (
            <>
              <span aria-hidden="true">…</span>
              <span className="sr-only">{author} more authors</span>
            </>
          ) : author === "Tingyu Zhang" ? (
            <strong className="font-semibold text-white whitespace-nowrap">{author}</strong>
          ) : (
            <span className="whitespace-nowrap">{author}</span>
          )}
        </React.Fragment>
      ))}{" "}
      <span className="whitespace-nowrap">({count} authors)</span>
    </p>
  );
};

// A paper: date and venue, the title, the author line, what it covers, and its links
const PublicationEntry = ({ item }) => (
  <article className={`${cardStyles} p-5 xl:p-6`}>
    <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
      <span>
        <span className="text-accent">{item.date}</span>
        {/* a narrow screen breaks the line before the dot, not after it */}
        <span className="text-white/50"> ·{" "}{item.venue}</span>
      </span>
      {item.role && (
        <span className="text-xs px-2 py-0.5 rounded-full border border-accent/60 text-accent whitespace-nowrap">
          {item.role}
        </span>
      )}
    </p>
    <h3 className="mt-2 text-lg font-semibold leading-tight text-balance">
      {/* words like "Closed-Loop" stay in one piece where they fit, as on the project page */}
      {item.title
        .split(/(\S+-\S+)/)
        .map((part, i) => (i % 2 ? <span key={i} className="inline-block">{part}</span> : part))}
    </h3>
    <AuthorLine authors={item.authors} />
    <p className="mt-3 max-w-[45rem] text-white/80 text-sm leading-relaxed text-pretty">{item.summary}</p>
    <ul className="mt-5 flex flex-wrap gap-3">
      {item.links.map((link) => (
        <li key={link.href}>
          <a
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${link.label}${link.where ? ` ${link.where}` : ""}: ${item.title}`}
            className={`inline-flex items-center gap-1.5 h-9 px-4 rounded-full border border-accent/60 text-accent text-sm hover:bg-accent hover:border-accent hover:text-primary transition-colors duration-300 ${focusRing}`}
          >
            {link.label} <ArrowUpRight size={16} aria-hidden="true" />
          </a>
        </li>
      ))}
    </ul>
  </article>
);

const ChapterNav = ({ active, onSelect, className = "", listClassName = "" }) => {
  const listRef = useRef(null);

  // In the horizontal bar (phones), slide the current chapter into view.
  // Only the bar scrolls; the page itself does not move.
  useEffect(() => {
    const list = listRef.current;
    const current = list?.querySelector('[aria-current="location"]');
    if (!list || !current || list.scrollWidth <= list.clientWidth) return;
    const left = current.parentElement.offsetLeft - (list.clientWidth - current.offsetWidth) / 2;
    list.scrollTo({ left, behavior: "smooth" });
  }, [active]);

  return (
    <nav aria-label="Chapters" className={className}>
      <ol
        ref={listRef}
        className={`relative flex xl:flex-col gap-2 overflow-x-auto xl:overflow-visible [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${listClassName}`}
      >
        {timeline.map((chapter) => {
          const isActive = active === chapter.id;
          return (
            <li key={chapter.id} className="shrink-0 max-w-full">
              <a
                href={`#chapter-${chapter.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  onSelect(chapter.id);
                }}
                aria-current={isActive ? "location" : undefined}
                className={`flex items-baseline gap-2 xl:gap-3 rounded-lg px-3 xl:px-4 py-2 xl:py-3 xl-snug:py-1.5 xl-tiny:py-1 transition-colors ${
                  isActive ? "bg-[#27272c] text-white" : "text-white/60 hover:text-white"
                }`}
              >
                <span className={`text-xs ${isActive ? "text-accent" : "text-white/40"}`}>{chapter.number}</span>
                <span className="flex flex-col">
                  <span className="text-xs text-accent/80 xl-tiny:hidden">{chapter.years}</span>
                  {/* one line in the phone bar (smaller under 360px wide so the longest title still fits);
                      a chip that is still wider than the bar wraps instead of running off it */}
                  <span className="text-sm [@media(max-width:22.4375em)]:text-xs font-medium leading-snug">
                    {chapter.title}
                  </span>
                </span>
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
};

export default function Resume() {
  const [active, setActive] = useState(timeline[0].id);
  const timelineRef = useRef(null);
  // The chapter picked from the list or named in the address (/resume#chapter-agents) wins over the
  // line below, which the last chapters cannot reach on very tall windows. A pick from the list is held
  // while its smooth scroll is on its way ({ held: true }); after that, like one from the address, it
  // stays only while the chapter sits where the jump put it.
  const pickedRef = useRef(null);
  const scheduleRef = useRef(() => {});

  // Highlight the last chapter whose start has scrolled above the line: 30% down the screen, but
  // never above where chapters stop under the pinned bar on phones (96px). Checked once per frame,
  // so jumps to the end of the page land on the right one.
  // Sections are looked up inside this page's own tree: during a page transition
  // the layout briefly renders a second, outgoing copy with the same ids.
  useEffect(() => {
    const sections = [...timelineRef.current.querySelectorAll("section[data-chapter]")];
    const last = sections[sections.length - 1];
    let frame = null;
    const atEnd = () =>
      window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
    // the chapter sits where a jump to it puts it, or as close as the end of the page allows
    const landed = (section) => {
      const top = section.getBoundingClientRect().top;
      const landing = parseFloat(getComputedStyle(section).scrollMarginTop) || 0;
      return Math.abs(top - landing) < 4 || (atEnd() && top > landing && top < window.innerHeight);
    };
    const update = () => {
      frame = null;
      const picked = pickedRef.current;
      if (picked) {
        const there = landed(sections.find((s) => s.dataset.chapter === picked.id));
        if (picked.held && there) picked.held = false;
        if (picked.held || there) {
          setActive(picked.id);
          return;
        }
        pickedRef.current = null;
      }
      const line = Math.max(window.innerHeight * 0.3, 112);
      let current = sections[0];
      for (const section of sections) {
        if (section.getBoundingClientRect().top <= line) current = section;
      }
      // at the end of the page the last chapter counts once its start is on screen
      if (atEnd() && last.getBoundingClientRect().top < window.innerHeight) current = last;
      setActive(current.dataset.chapter);
    };
    const schedule = () => {
      if (frame === null) frame = requestAnimationFrame(update);
    };
    scheduleRef.current = schedule;
    // scrolling by hand (wheel, touch, keys, scrollbar) while a picked chapter is still on its way
    const release = () => {
      if (!pickedRef.current?.held) return;
      pickedRef.current = null;
      schedule();
    };
    // a chapter named in the address, on arrival or when the hash changes later (typed or back/forward);
    // a stale one (say, after a reload that restored another scroll position) is left alone
    const pickFromAddress = () => {
      const named = window.location.hash.match(/^#chapter-(.+)$/);
      const section = named && sections.find((s) => s.dataset.chapter === named[1]);
      if (!section || !landed(section)) return;
      pickedRef.current = { id: named[1], held: false };
      // keyboard visitors continue from the chapter, not from the top of the page
      section.focus({ preventScroll: true });
    };
    const onHashChange = () => {
      pickFromAddress();
      schedule();
    };
    pickFromAddress();
    update();
    const inputs = ["wheel", "touchstart", "keydown", "pointerdown"];
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    window.addEventListener("hashchange", onHashChange);
    inputs.forEach((type) => window.addEventListener(type, release, { passive: true }));
    // opening a role card or a late font changes the page height without a scroll event
    const resizeObserver = new ResizeObserver(schedule);
    resizeObserver.observe(timelineRef.current);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("hashchange", onHashChange);
      inputs.forEach((type) => window.removeEventListener(type, release));
      resizeObserver.disconnect();
      if (frame !== null) cancelAnimationFrame(frame);
    };
  }, []);

  const scrollToChapter = (id) => {
    const section = timelineRef.current?.querySelector(`section[data-chapter="${id}"]`);
    if (!section) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // set after the pointer/key event that released the previous pick
    pickedRef.current = { id, held: true };
    // like an in-page link: the next Tab continues inside the chapter
    section.focus({ preventScroll: true });
    section.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    window.history.replaceState(null, "", `#chapter-${id}`);
    setActive(id);
    scheduleRef.current();
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{
        opacity: 1,
        transition: { delay: 0.4, duration: 0.4, ease: "easeIn" },
      }}
      className="py-8 xl:py-12"
    >
      <div className="container mx-auto">
        <div className="flex flex-col xl:flex-row gap-10 xl:gap-16">
          {/* Sidebar: title, chapter list (desktop) and the PDF */}
          <aside className="xl:w-[18.75rem] xl:shrink-0">
            {/* Pinned on desktop. On shorter windows it gets more compact in two steps (xl-snug under 840px,
                xl-tiny under 750px), sized so the whole sidebar, RESUME button included, is on the first
                screen where it starts (156px down, below the header), not only once it is pinned */}
            <div className="xl:sticky xl:top-8 flex flex-col gap-8 xl-snug:gap-5 xl-tiny:gap-4 [@media(max-height:25.9375em)]:static">
              <div>
                <h1 className="text-4xl xl:text-5xl xl-snug:text-4xl font-bold leading-tight">How I got here</h1>
                <p className="mt-4 text-white/60 leading-relaxed xl-snug:hidden">
                  Five chapters, 2016 to now. Open a role to see what I built.
                </p>
              </div>
              <ChapterNav active={active} onSelect={scrollToChapter} className="hidden xl:block" />
              <div className="w-full max-w-[23.75rem]">
                <DownloadButtons />
              </div>
            </div>
          </aside>

          {/* Timeline */}
          <div className="flex-1 min-w-0">
            {/* Chapter list for phones and tablets, pinned while scrolling; the faded edges show it scrolls sideways */}
            <ChapterNav
              active={active}
              onSelect={scrollToChapter}
              className="xl:hidden sticky top-0 z-20 -mx-[0.9375rem] px-[0.9375rem] py-3 mb-8 bg-primary/95 backdrop-blur-sm border-b border-white/10"
              listClassName="[mask-image:linear-gradient(to_right,transparent,#000_16px,#000_calc(100%-16px),transparent)]"
            />

            <div ref={timelineRef} className="flex flex-col gap-16 xl:gap-20">
              {timeline.map((chapter) => (
                <section
                  key={chapter.id}
                  id={`chapter-${chapter.id}`}
                  data-chapter={chapter.id}
                  aria-labelledby={`chapter-${chapter.id}-title`}
                  // focusable from script only (chapter links move the keyboard focus here), without a ring
                  tabIndex={-1}
                  className="scroll-mt-24 xl:scroll-mt-8 focus:outline-none"
                >
                  <div className="grid grid-cols-[auto_1fr] gap-x-5 xl:gap-x-6 gap-y-2 items-center">
                    <span
                      aria-hidden="true"
                      className="row-span-2 self-start text-5xl xl:text-6xl leading-none font-extrabold text-transparent text-outline select-none"
                    >
                      {chapter.number}
                    </span>
                    <span className="text-accent text-sm">{chapter.years}</span>
                    <h2 id={`chapter-${chapter.id}-title`} className="text-2xl xl:text-3xl font-bold leading-tight">
                      {chapter.title}
                    </h2>
                    <p className="col-span-2 xl:col-span-1 xl:col-start-2 mt-2 xl:mt-0 max-w-[45rem] leading-relaxed text-white/70">
                      {chapter.summary}
                    </p>
                    {chapter.why && (
                      <p className="col-span-2 xl:col-span-1 xl:col-start-2 max-w-[45rem] border-l-2 border-accent pl-4 leading-relaxed italic text-white/90">
                        {chapter.why}
                      </p>
                    )}
                  </div>

                  <ol className="mt-8 ml-4 border-l border-white/10 flex flex-col gap-5">
                    {chapter.entries.map((item) => {
                      const Icon = kindIcon[item.kind];
                      const Entry = entryComponents[item.kind];
                      return (
                        <li key={item.id} id={item.id} className="relative pl-9 xl:pl-10 scroll-mt-24 xl:scroll-mt-8">
                          <span
                            aria-hidden="true"
                            className={`absolute -left-4 w-8 h-8 rounded-full bg-primary border flex items-center justify-center ${
                              item.kind === "project"
                                ? "top-1 border-white/10 text-white/50"
                                : "top-5 xl:top-6 border-accent/40 text-accent"
                            }`}
                          >
                            <Icon size={15} />
                          </span>
                          <Entry item={item} />
                        </li>
                      );
                    })}
                  </ol>
                </section>
              ))}

              {/* Papers, newest first, with the Scholar profile for the full list */}
              <section
                id="publications"
                aria-labelledby="publications-title"
                className="border-t border-white/10 pt-12 scroll-mt-24 xl:scroll-mt-8"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
                  <h2 id="publications-title" className="text-2xl xl:text-3xl font-bold">Publications</h2>
                  <a
                    href={scholarProfile}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex items-center gap-1 rounded text-sm text-accent hover:underline ${focusRing}`}
                  >
                    Google Scholar <ArrowUpRight size={16} aria-hidden="true" />
                  </a>
                </div>
                <ol className="mt-6 flex flex-col gap-5">
                  {publications.map((item) => (
                    <li key={item.id} id={item.id} className="scroll-mt-24 xl:scroll-mt-8">
                      <PublicationEntry item={item} />
                    </li>
                  ))}
                </ol>
              </section>

              {/* Skills and contact details */}
              <section aria-labelledby="skills-title" className="border-t border-white/10 pt-12">
                <h2 id="skills-title" className="text-2xl xl:text-3xl font-bold">Skills</h2>
                <ul className="mt-6 flex flex-wrap gap-3">
                  {skills.map((skill) => (
                    <li
                      key={skill.name}
                      className="flex items-center gap-2 rounded-full bg-[#27272c] px-4 py-2 text-sm"
                    >
                      <span className="text-lg text-accent" aria-hidden="true">{skill.icon}</span>
                      {skill.name}
                    </li>
                  ))}
                </ul>
                <dl className="mt-12 grid grid-cols-1 sm:grid-cols-2 gap-y-6 gap-x-12 max-w-[50rem]">
                  {info.map((item) => (
                    <div key={item.fieldName} className="flex flex-col">
                      <dt className="text-white/60 text-sm mb-1">{item.fieldName}</dt>
                      <dd>
                        {item.isLink ? (
                          <Link
                            href={item.fieldValue}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-lg text-accent hover:underline"
                          >
                            {item.fieldName}
                          </Link>
                        ) : (
                          <span className="text-lg">{item.fieldValue}</span>
                        )}
                      </dd>
                    </div>
                  ))}
                </dl>
              </section>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
