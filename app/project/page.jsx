"use client";

import { motion } from "framer-motion";
import React, { useEffect, useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import { BsArrowUpRight, BsGithub } from "react-icons/bs";
import { ArrowRight } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import Link from "next/link";
import Image from "next/image";
import WorkSliderBtns from "@/components/WorkSliderBtns";
import { chapterById, projects } from "@/lib/journey";

// Bullets that add to the description (the first bullet often repeats it)
const extraBullets = (project) =>
  (project.bullets || []).filter((bullet) => !project.description.includes(bullet.replace(/\.$/, "")));

const Work = () => {
  const [project, setProject] = useState(projects[0]);
  const [swiper, setSwiper] = useState(null);
  const chapter = chapterById(project.chapter);
  const bullets = extraBullets(project);

  // Open the project named in the URL (/project#cuda-codegen), e.g. from the résumé timeline
  useEffect(() => {
    if (!swiper) return;
    const openFromHash = () => {
      const index = projects.findIndex((p) => p.id === window.location.hash.slice(1));
      if (index >= 0 && index !== swiper.activeIndex) swiper.slideTo(index, 0);
    };
    openFromHash();
    window.addEventListener("hashchange", openFromHash);
    return () => window.removeEventListener("hashchange", openFromHash);
  }, [swiper]);

  const handleSlideChange = (swiper) => {
    const next = projects[swiper.activeIndex];
    setProject(next);
    // Keep the address on the open project so it can be shared
    window.history.replaceState(null, "", `#${next.id}`);
  };

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{
        opacity: 1,
        transition: { delay: 0.4, duration: 0.4, ease: "easeIn" },
      }}
      className="min-h-[80vh] flex flex-col justify-center py-12 xl:px-0"
    >
      <div className="container mx-auto">
        <div className="flex flex-col xl:flex-row xl:gap-[1.875rem]">
          {/* Left side content */}
          <div className="w-full xl:w-[50%] xl:min-h-[43.125rem] flex flex-col xl:justify-between order-2 xl:order-none">
            <div className="flex flex-col gap-[1.875rem]">
              <div className="flex items-center gap-6">
                <div className="text-8xl leading-none font-extrabold text-transparent text-outline">
                  {String(projects.findIndex(p => p.title === project.title) + 1).padStart(2, "0")}
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-xl text-accent">{project.date}</span>
                  {chapter && (
                    <Link
                      href={`/resume#chapter-${chapter.id}`}
                      className="text-sm text-white/50 hover:text-accent transition-colors"
                    >
                      Chapter {chapter.number} · {chapter.title.split(" ").slice(0, -1).join(" ")}{" "}
                      {/* an icon rather than "→", which the web font subset lacks; it stays on the last word's line */}
                      <span className="whitespace-nowrap">
                        {chapter.title.split(" ").at(-1)}
                        <ArrowRight size={14} aria-hidden="true" className="inline-block ml-1.5 -mt-0.5" />
                      </span>
                    </Link>
                  )}
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <p className="text-sm uppercase tracking-wider text-white/60">{project.category}</p>
                <h2 className="text-[2rem] xl:text-[2.5rem] font-bold leading-tight text-balance text-white group-hover:text-accent transition-all duration-500">
                  {project.title}
                </h2>
              </div>
              <p className="text-white/60">{project.description}</p>
              {bullets.length > 0 && (
                <ul className="list-disc pl-5 -mt-3 space-y-1 text-white/60">
                  {bullets.map((bullet) => (
                    <li key={bullet}>{bullet}</li>
                  ))}
                </ul>
              )}
              <ul className="flex flex-wrap gap-x-4 gap-y-2">
                {project.stack.map((item, index) => (
                  <li key={index} className="text-xl text-accent whitespace-nowrap">
                    {item.name}
                    {index !== project.stack.length - 1 && ","}
                  </li>
                ))}
              </ul>
              {(project.live || project.github) && (
                <>
              <div className="border border-white/20" />
              <div className="flex items-center gap-4">
                {project.live && (
                <Link
                  href={project.live}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Open live project: ${project.title}`}
                >
                  <TooltipProvider delayDuration={100}>
                    <Tooltip>
                      <TooltipTrigger className="w-[4.375rem] h-[4.375rem] rounded-full bg-white/5 flex justify-center items-center group">
                        <BsArrowUpRight className="text-white text-3xl group-hover:text-accent" />
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Live project</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </Link>
                )}
                {project.github && (
                <Link
                  href={project.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Open GitHub repository: ${project.title}`}
                >
                  <TooltipProvider delayDuration={100}>
                    <Tooltip>
                      <TooltipTrigger className="w-[4.375rem] h-[4.375rem] rounded-full bg-white/5 flex justify-center items-center group">
                        <BsGithub className="text-white text-3xl group-hover:text-accent" />
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Github repository</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </Link>
                )}
              </div>
                </>
              )}
            </div>
          </div>
          
          {/* Right side slider */}
          <div className="w-full xl:w-[50%]">
            <Swiper
              spaceBetween={30}
              slidesPerView={1}
              className="h-auto xl:h-[32.5rem] mb-12"
              onSwiper={setSwiper}
              onSlideChange={handleSlideChange}
            >
              {projects.map((project, index) => (
                <SwiperSlide key={index} className="w-full">
                  <div className="relative aspect-[4/3] w-full group">
                    <div className="absolute inset-0 bg-black/10 z-10" />
                    <Image
                      src={project.image}
                      alt={project.title}
                      fill
                      className="object-contain bg-pink-50/20"
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      priority={index === 0}
                    />
                  </div>
                </SwiperSlide>
              ))}
              <WorkSliderBtns
                containerStyles="flex gap-2 justify-center mt-4 xl:mt-0 xl:absolute xl:right-0 xl:bottom-0 z-20 xl:w-max"
                btnStyles="bg-accent hover:bg-accent-hover text-primary text-[1.375rem] w-11 h-11 flex justify-center items-center transition-all"
              />
            </Swiper>
          </div>
        </div>
      </div>
    </motion.section>
  );
};

export default Work;
