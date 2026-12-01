import Link from "next/link";
import { chapters } from "@/lib/journey";

// The five career chapters as one line on the home page; each stop opens its
// chapter on the résumé timeline. Horizontal at xl, vertical below.
// Sizes are in rem so the dots and the line stay lined up with the text at any browser text size.
const JourneyBar = () => {
  return (
    <nav aria-label="Career chapters" className="container mx-auto">
      <ol className="relative grid grid-cols-1 gap-5 max-w-[21.25rem] mx-auto xl:max-w-none xl:grid-cols-5 xl:gap-8">
        {/* the line through the dots */}
        <span
          aria-hidden="true"
          className="absolute left-[0.4375rem] top-2 bottom-2 w-px bg-gradient-to-b from-white/20 to-accent xl:left-0 xl:right-0 xl:top-[0.4375rem] xl:bottom-auto xl:w-auto xl:h-px xl:bg-gradient-to-r"
        />
        {chapters.map((chapter, index) => {
          const current = index === chapters.length - 1;
          return (
            <li key={chapter.id} className="relative">
              <Link
                href={`/resume#chapter-${chapter.id}`}
                className="group flex items-start gap-4 xl:flex-col xl:gap-0 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <span
                  aria-hidden="true"
                  className={`relative mt-[0.3125rem] xl:mt-0 w-[0.9375rem] h-[0.9375rem] shrink-0 rounded-full border-2 border-accent transition-colors duration-300 ${
                    current ? "bg-accent" : "bg-primary group-hover:bg-accent"
                  }`}
                >
                  {current && (
                    <span className="absolute -inset-[2px] rounded-full bg-accent opacity-60 motion-safe:animate-ping" />
                  )}
                </span>
                <span className="flex flex-col gap-1 xl:mt-4">
                  <span className="text-sm text-accent">{chapter.years}</span>
                  <span className="leading-snug text-white/80 transition-colors duration-300 group-hover:text-accent">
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
