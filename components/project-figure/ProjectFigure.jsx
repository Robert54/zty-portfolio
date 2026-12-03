"use client";

import { useEffect, useRef, useState } from "react";
import { BOARD, figureFor } from "./figures";
import { createParticles, prepare } from "./particles";

const lineColor = { thin: "text-white/50", main: "text-white", accent: "text-accent" };

// The open project's line figure, drawn with particles that fly from one project's figure to the
// next. Decoration only, so screen readers skip it.
const ProjectFigure = ({ projects, index, className = "" }) => {
  const box = useRef(null);
  const canvas = useRef(null);
  const [particles, setParticles] = useState(); // null where WebGL is missing: the lines show as a plain drawing
  const figure = figureFor(projects[index].id);

  useEffect(() => {
    const element = canvas.current;
    let current;
    const start = () => {
      current = createParticles(element, box.current);
      setParticles(current);
    };
    const lost = (event) => {
      event.preventDefault(); // asks the browser to give the GPU context back later
      current?.stop();
      current = null;
      setParticles(null);
    };
    start();
    element.addEventListener("webglcontextlost", lost);
    element.addEventListener("webglcontextrestored", start);
    return () => {
      element.removeEventListener("webglcontextlost", lost);
      element.removeEventListener("webglcontextrestored", start);
      current?.stop();
      // Browsers keep about 16 GPU contexts per tab and drop the oldest, so give this one back once
      // the page is left (in development React also runs this while the canvas stays)
      if (!element.isConnected) element.getContext("webgl")?.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, []);

  useEffect(() => {
    particles?.show(figure);
  }, [particles, figure]);

  // Work out the other figures while the page is idle, so switching starts at once
  useEffect(() => {
    if (!particles) return;
    const queue = projects.map((project) => figureFor(project.id));
    let timer;
    const next = () => {
      const figure = queue.shift();
      if (!figure) return;
      prepare(figure);
      timer = setTimeout(next, 120);
    };
    timer = setTimeout(next, 1500);
    return () => clearTimeout(timer);
  }, [particles, projects]);

  return (
    <div ref={box} aria-hidden="true" className={`relative ${className}`}>
      {/* reaches past the box to leave room for the glow, but not past the page's own margins */}
      <canvas
        ref={canvas}
        className="absolute -left-[0.9375rem] -top-8 w-[calc(100%+1.875rem)] h-[calc(100%+4rem)] pointer-events-none"
      />
      {particles === null && (
        <svg
          viewBox={`0 0 ${BOARD.width} ${BOARD.height}`}
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="w-full h-full overflow-visible"
        >
          {Object.entries(lineColor).map(([part, color]) => (
            <g key={part} className={`${color} [filter:drop-shadow(0_0_2px_currentColor)]`}>
              {figure[part]?.map((d) => <path key={d} d={d} />)}
            </g>
          ))}
        </svg>
      )}
    </div>
  );
};

export default ProjectFigure;
