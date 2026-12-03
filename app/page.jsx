'use client'
import React, { useEffect, useState } from "react";
import Social from "@/components/Social";
import Photo from "@/components/Photo";
import JourneyBar from "@/components/JourneyBar";
import DownloadButtons from "@/components/DownloadButtons";
import dynamic from 'next/dynamic';

// Dynamically import Scene component
const Scene = dynamic(() => import('@/components/coupled-interface/App'), { 
  ssr: false,
  loading: () => <div className="h-full w-full fixed top-0 left-0 bg-black" />
});

export default function Home() {
  // Skip the particle background for visitors who ask for reduced motion
  const [showScene, setShowScene] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setShowScene(!query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  return (
    // At least one screen tall minus the header (6rem, 6.75rem at xl: 96px and 108px at the default text size),
    // so the chapter line sits at the bottom of the first view
    <section className="relative flex flex-col min-h-[calc(100svh-6rem)] xl:min-h-[calc(100svh-6.75rem)]">
      {/* Render the 3D Scene as a background */}
      <div className="fixed inset-0 -z-10 opacity-40 xl:opacity-100">
        {showScene && <Scene />}
      </div>
      {/* hi; data-particles-clear marks text the particle figures must not draw through */}
      {/* on very short screens the hero alone fills the first view, so the chapter line starts below the fold */}
      <div className="container mx-auto relative z-10 flex-1 flex flex-col justify-center xl-tiny:min-h-[calc(100svh-6.75rem)]">
        <div className="flex flex-col xl:flex-row items-center justify-between xl:pb-10 xl-short:pb-4">
          <div className="text-center xl:text-left order-2 xl:order-none">
            <span className="text-xl">Founding Cloud Architect @ Neural Motion</span>
            <h1 data-particles-clear className="h1 mb-6 xl-mini:mb-4">
              Hello I&apos;m <br /> <span className="text-accent">Tingyu (Robert) Zhang</span>
            </h1>
            <p data-particles-clear className="max-w-[31.25rem] mx-auto xl:mx-0 mb-9 xl-short:mb-6 xl-mini:mb-4 xl-mini:leading-relaxed text-white/80">
              From models that read data, to agents that talk with people, to robots that work among them — I now build the data and compute that let robots learn across bodies.
            </p>
            {/* Download buttons and social icons */}
            <div data-particles-clear className="flex flex-col xl:flex-row items-center gap-8">
              <DownloadButtons />
              <div className="mb-8 xl:mb-0">
                <Social
                  containerStyles="flex gap-6"
                  iconStyles="w-9 h-9 border border-accent rounded-full flex justify-center items-center text-accent text-base hover:bg-accent hover:text-primary hover:transition-all duration-500"
                />
              </div>
            </div>
          </div>
          <div className="order-1 xl:order-none mb-8 xl:mb-0">
            <Photo />
          </div>
        </div>
      </div>

      {/* the gradient dims the particles behind the chapter line so its text stays readable */}
      <div className="relative z-10 pt-10 pb-12 xl:pb-10 xl-short:pt-6 xl-short:pb-6 bg-gradient-to-b from-transparent via-primary/80 to-primary">
        <JourneyBar />
      </div>
    </section>
  );
}