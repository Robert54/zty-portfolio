"use client";
import { useEffect, useRef } from "react";
import Link from "next/link";
import { chapters } from "@/lib/journey";
import { useJourneyStage } from "@/lib/journeyStage";

// Pointing at a chapter (mouse or pen; a tap just opens the chapter) or tabbing to it makes the
// particles above form that chapter's figure. Pointer and keyboard are kept apart, so moving the
// mouse across the line doesn't drop a chapter picked with Tab. Only keyboard-style focus counts
// (the browser shows a focus ring): a link focused by a click (say, to open it in a new tab) would
// otherwise hold its figure, with no ring, when the visitor comes back to this tab.
const point = (index) => (event) => {
  if (event.pointerType !== "touch") useJourneyStage.setState({ pointed: index });
};
const unpoint = () => useJourneyStage.setState({ pointed: -1 });
const focusVisible = (element) => {
  try {
    return element.matches(":focus-visible");
  } catch {
    return true; // browsers without :focus-visible
  }
};
const focus = (index) => (event) => {
  if (focusVisible(event.currentTarget)) useJourneyStage.setState({ focused: index });
};
const unfocus = () => useJourneyStage.setState({ focused: -1 });

// The five career chapters as one line on the home page; each stop opens its
// chapter on the résumé timeline. Horizontal at xl, vertical below.
// The stop whose figure the particles are forming lights up (the particles walk through the
// chapters on their own; with reduced motion there are no particles and no stop is lit).
// Sizes are in rem so the dots and the line stay lined up with the text at any browser text size.
const JourneyBar = () => {
  const shown = useJourneyStage((state) => state.shown);
  const nav = useRef(null);

  // Let the particle scene find the line (it stands the figures just above it). When the bar goes
  // away (its link was followed), no chapter is pointed at or focused any more.
  useEffect(() => {
    const element = nav.current;
    useJourneyStage.setState((state) => ({ lines: [...state.lines, element] }));
    // A link focused by a click gets its focus ring only once a key is pressed, and no new focus
    // event comes then: count it as focused from that moment.
    const keyUp = () => {
      const active = document.activeElement;
      const index = Number(active?.dataset?.chapter);
      if (!element.contains(active) || !Number.isInteger(index) || !focusVisible(active)) return;
      if (useJourneyStage.getState().focused !== index) useJourneyStage.setState({ focused: index });
    };
    document.addEventListener("keyup", keyUp, true);
    return () => {
      document.removeEventListener("keyup", keyUp, true);
      useJourneyStage.setState((state) => ({
        pointed: -1,
        focused: -1,
        lines: state.lines.filter((line) => line !== element),
      }));
    };
  }, []);

  return (
    <nav ref={nav} aria-label="Career chapters" className="container mx-auto">
      <ol className="relative grid grid-cols-1 gap-5 max-w-[21.25rem] mx-auto xl:max-w-none xl:grid-cols-5 xl:gap-8">
        {/* the line through the dots */}
        <span
          aria-hidden="true"
          className="absolute left-[0.4375rem] top-2 bottom-2 w-px bg-gradient-to-b from-white/20 to-accent xl:left-0 xl:right-0 xl:top-[0.4375rem] xl:bottom-auto xl:w-auto xl:h-px xl:bg-gradient-to-r"
        />
        {chapters.map((chapter, index) => {
          const current = index === chapters.length - 1;
          const lit = index === shown;
          return (
            <li key={chapter.id} className="relative">
              <Link
                href={`/resume#chapter-${chapter.id}`}
                data-chapter={index}
                onPointerEnter={point(index)}
                onPointerLeave={unpoint}
                onFocus={focus(index)}
                onBlur={unfocus}
                className="group flex items-start gap-4 xl:flex-col xl:gap-0 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <span
                  aria-hidden="true"
                  className={`relative mt-[0.3125rem] xl:mt-0 w-[0.9375rem] h-[0.9375rem] shrink-0 rounded-full border-2 border-accent transition-all duration-500 ${
                    current || lit ? "bg-accent" : "bg-primary group-hover:bg-accent"
                  } ${lit ? "scale-125 shadow-[0_0_0.75rem_0.125rem_rgba(0,206,209,0.6)]" : ""}`}
                >
                  {current && (
                    <span className="absolute -inset-[2px] rounded-full bg-accent opacity-60 motion-safe:animate-ping" />
                  )}
                </span>
                <span className="flex flex-col gap-1 xl:mt-4">
                  <span className="text-sm text-accent">{chapter.years}</span>
                  <span
                    className={`leading-snug transition-colors duration-500 group-hover:text-accent ${
                      lit ? "text-white" : "text-white/80"
                    }`}
                  >
                    {chapter.title}
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
    </nav>
  );
};

export default JourneyBar;
