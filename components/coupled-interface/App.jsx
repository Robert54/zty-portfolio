"use client";
import { Component, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { EffectComposer, Bloom } from "@react-three/postprocessing";
import * as THREE from "three";
import FBOParticles from "./FBOParticles";
import { figurePoints, figureTexture, particleOrder } from "./stages";
import { chapters } from "@/lib/journey";
import { useJourneyStage } from "@/lib/journeyStage";

// Both particle groups are 100 x 100 = 10,000 particles
const COUNT = 10000;
const SIZE = Math.ceil(Math.sqrt(COUNT));

// The chapter figures stand just above the chapter line, facing the camera, at the depth of the
// white particle ball (so its particles have only a short way to fly). Sizes are in rem like the
// page around them: a figure is 16.875rem tall (270px at the default text size), but at most 30%
// of the screen height, and its lowest point stays 1.25rem above the line.
const BALL = new THREE.Vector3(0, -1.5, 0);
const FIGURE_HEIGHT = 16.875;
const FIGURE_MAX_SCREEN = 0.3;
const FIGURE_GAP = 1.25;
const UP = new THREE.Vector3(0, 1, 0);
const SWAY = 0.24; // how far a figure turns about its upright axis, in radians
// Figures that stand shorter than FIGURE_HEIGHT (rem), by chapter id. The narrow humanoid is never
// squeezed by the page text the way the wide figures are, so at full height it would tower over
// them with lighter lines (the same particles spread over a taller outline).
const FIGURE_HEIGHTS = { robots: 15 };

// Page content the figures keep clear of is marked with data-particles-clear (="round" for the
// photo). A figure may shrink to MIN_FIT of its height and move sideways by one of SHIFTS (rem) to
// stay CLEAR_MARGIN rem away from it; if it still can't, its particles dim behind the text (with a
// soft edge of CLEAR_FEATHER rem).
const CLEAR_SELECTOR = "[data-particles-clear]";
const CLEAR_MARGIN = 1; // enough for the glow around a figure's lines
const CLEAR_FEATHER = 0.75;
const MIN_FIT = 0.6;
const SHIFTS = [0, 0.75, -0.75, 1.5, -1.5, 2.25, 3];

// The tour through the chapters, in seconds
const FIRST = 1.6; // free swirl after the page opens
const HOLD = 5.5; // each chapter's figure, including the flight into shape
const REST = 3; // free swirl after the last chapter, before starting over
const GRACE = 0.4; // the chapter line may leave its spot this long before the tour pauses
const FLIGHT = 3; // particles are still flying this long after a change of figure
const CATCH = 1.5; // the last this-many seconds of FLIGHT in a rest pull particles onto the swirl

// Figure textures for the white particles (lines) and the teal ones (highlights), one per chapter
// that has a figure, and each figure's outline. Built only once the wide layout needs them. Teal
// highlights get their natural share of particles (no minimum), so a small one like the robot's
// visor stays a crisp line; the teal particles a figure doesn't use keep swirling.
const buildFigures = () => {
  const points = figurePoints(chapters.map((chapter) => chapter.id), {
    main: [6500, 9000],
    accent: [0, 2600],
  });
  const textures = (key, seed) => {
    const order = particleOrder(SIZE, seed);
    return points.map((figure) => {
      const texture = new THREE.DataTexture(figureTexture(figure[key], SIZE, order), SIZE, SIZE, THREE.RGBAFormat, THREE.FloatType);
      texture.needsUpdate = true;
      return texture;
    });
  };
  return {
    // chapter index (in lib/journey.js) of each figure, in tour order
    stops: points.map((figure) => chapters.findIndex((chapter) => chapter.id === figure.id)),
    white: textures("main", 31),
    teal: textures("accent", 57),
    outlines: points.map(({ outline }) => {
      const vectors = [];
      for (let i = 0; i < outline.length; i += 3) vectors.push(new THREE.Vector3(outline[i], outline[i + 1], outline[i + 2]));
      return vectors;
    }),
  };
};

// Where on screen the figure goes (CSS px, like the page): centered over the chapter line, its
// feet FIGURE_GAP above it. Null while the line is off screen or has no room above it.
const measureSlot = (width, height) => {
  const line = [...useJourneyStage.getState().lines].reverse().find((element) => element.isConnected);
  const rect = line ? line.getBoundingClientRect() : null;
  if (!rect || rect.width === 0) return null;
  const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
  const h = Math.min(FIGURE_HEIGHT * rem, FIGURE_MAX_SCREEN * height);
  const feet = rect.top - FIGURE_GAP * rem;
  const x = (rect.left + rect.right) / 2;
  if (rect.top >= height - 0.5 * rem || feet - h <= 0 || x <= 0 || x >= width) return null;
  // what to keep clear: boxes and circles in CSS px for fitting, and the text boxes again in clip
  // space ([min x, min y, max x, max y]) for dimming
  const avoid = [];
  const clear = [];
  const margin = CLEAR_MARGIN * rem;
  const range = document.createRange();
  document.querySelectorAll(CLEAR_SELECTOR).forEach((element) => {
    if (element.getAttribute("data-particles-clear") === "round") {
      const r = element.getBoundingClientRect();
      if (r.width > 0) avoid.push({ cx: (r.left + r.right) / 2, cy: (r.top + r.bottom) / 2, radius: Math.min(r.width, r.height) / 2 + margin });
      return;
    }
    // the box around what the element shows (its text and children), not its full width
    range.selectNodeContents(element);
    const r = range.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) return;
    avoid.push({ l: r.left - margin, t: r.top - margin, r: r.right + margin, b: r.bottom + margin });
    if (clear.length < 8) {
      clear.push([(r.left / width) * 2 - 1, 1 - (r.bottom / height) * 2, (r.right / width) * 2 - 1, 1 - (r.top / height) * 2]);
    }
  });
  const feather = CLEAR_FEATHER * rem;
  // same numbers, same placements: figures are only fitted again when something moved
  const key = [x, feet, h, ...avoid.flatMap((a) => Object.values(a))].map(Math.round).join(",");
  return { x, feet, h, rem, avoid, clear, feather: [(feather / width) * 2, (feather / height) * 2], key };
};

// Walks through the chapters (or holds the one pointed at or focused on the chapter line) and
// tells the particle groups which figure to form and where. Only on wide screens: below xl the
// layout is stacked, the figures would sit behind the name and the chapter line is out of view.
const ChapterTour = ({ tour, stops, outlines, enabled }) => {
  const clock = useRef({ stop: -1, time: -FIRST, sway: 0, lost: 0, index: -1, since: Infinity });
  const slot = useRef({ ok: false, dirty: true, age: 0, key: "", places: new Map(), place: null });
  const tools = useMemo(() => ({
    ray: new THREE.Vector3(),
    forward: new THREE.Vector3(),
    point: new THREE.Vector3(),
    turn: new THREE.Quaternion(),
    facing: new THREE.Quaternion(),
    scale: new THREE.Vector3(),
    matrix: new THREE.Matrix4(),
    screen: new Float32Array(2048),
  }), []);

  // measure again when the layout may have moved (resize, scroll, content size, chapter line),
  // and twice a second anyway for moves none of these report (a page transition ending)
  useEffect(() => {
    const mark = () => {
      slot.current.dirty = true;
    };
    window.addEventListener("resize", mark);
    window.addEventListener("scroll", mark, { passive: true });
    const observer = new ResizeObserver(mark);
    observer.observe(document.documentElement);
    const unsubscribe = useJourneyStage.subscribe((state, previous) => {
      if (state.lines !== previous.lines) mark();
    });
    return () => {
      window.removeEventListener("resize", mark);
      window.removeEventListener("scroll", mark);
      observer.disconnect();
      unsubscribe();
    };
  }, []);

  useFrame(({ camera, size }, delta) => {
    const t = clock.current;
    const s = slot.current;
    const { ray, forward, point, turn, facing, scale, matrix, screen } = tools;
    const dt = Math.min(delta, 0.1);

    // screen point (CSS px) -> world point at the white ball's depth, and screen height -> world
    // height there
    const toWorld = (x, y, out) => {
      ray.set((x / size.width) * 2 - 1, 1 - (y / size.height) * 2, 0.5).unproject(camera).sub(camera.position).normalize();
      return out.copy(camera.position).addScaledVector(ray, s.depth / ray.dot(forward));
    };
    const toWorldHeight = (h) => (h / size.height) * s.depth * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));

    // Try the figure centered at screen x, `fit` of the full height: project its outline over the
    // whole sway, lift it until its lowest point stays on its feet, and check it keeps clear of the
    // marked page content. Returns the placement, or null if it doesn't fit.
    const tryPlace = (outline, x, fit, strict) => {
      const h = s.h * fit;
      const center = toWorld(x, s.feet - h / 2, new THREE.Vector3());
      scale.setScalar(toWorldHeight(h));
      let n = 0;
      for (const angle of [-SWAY, 0, SWAY]) {
        turn.setFromAxisAngle(UP, angle);
        facing.copy(camera.quaternion).multiply(turn);
        matrix.compose(center, facing, scale);
        for (const v of outline) {
          if (n + 2 > screen.length) break;
          point.copy(v).applyMatrix4(matrix).project(camera);
          screen[n++] = ((point.x + 1) / 2) * size.width;
          screen[n++] = ((1 - point.y) / 2) * size.height;
        }
      }
      let lowest = -Infinity;
      for (let i = 1; i < n; i += 2) lowest = Math.max(lowest, screen[i]);
      const lift = Math.max(0, lowest - s.feet);
      if (strict) {
        for (let i = 0; i < n; i += 2) {
          const px = screen[i];
          const py = screen[i + 1] - lift;
          if (py < 0) return null;
          for (const a of s.avoid) {
            const inside = a.radius !== undefined
              ? Math.hypot(px - a.cx, py - a.cy) < a.radius
              : px > a.l && px < a.r && py > a.t && py < a.b;
            if (inside) return null;
          }
        }
      }
      return { fit, center: toWorld(x, s.feet - h / 2 - lift, center), half: scale.x };
    };

    // The biggest fit up to `top`, preferring no sideways move; at worst MIN_FIT, centered (then
    // the text dimming covers what still overlaps).
    const place = (outline, top) => {
      let best = null;
      for (const shift of SHIFTS) {
        const x = s.x + shift * s.rem;
        let found = tryPlace(outline, x, top, true);
        if (!found && tryPlace(outline, x, MIN_FIT, true)) {
          let lo = MIN_FIT;
          let hi = top;
          for (let k = 0; k < 6; k++) {
            const mid = (lo + hi) / 2;
            if (tryPlace(outline, x, mid, true)) lo = mid;
            else hi = mid;
          }
          found = tryPlace(outline, x, lo, true);
        }
        if (found && (!best || found.fit > best.fit + 0.03)) best = found;
        if (best && best.fit === top) break;
      }
      return best || tryPlace(outline, s.x, MIN_FIT, false);
    };

    s.age += dt;
    if (s.dirty || s.age > 0.5) {
      s.dirty = false;
      s.age = 0;
      const measured = enabled ? measureSlot(size.width, size.height) : null;
      s.ok = Boolean(measured);
      if (measured && measured.key !== s.key) {
        Object.assign(s, measured);
        camera.updateMatrixWorld();
        camera.getWorldDirection(forward);
        s.depth = forward.dot(ray.copy(BALL).sub(camera.position));
        s.places.clear();
        tour.current.clear = s.clear;
        tour.current.feather.fromArray(s.feather);
      }
    }

    // While the chapter line is away from its spot (scrolled off, or pushed for a moment), the
    // figure dissolves but the tour keeps its place and picks up from there.
    t.lost = s.ok ? 0 : t.lost + dt;
    const away = t.lost > GRACE;
    const { pointed, focused } = useJourneyStage.getState();
    const held = stops.indexOf(pointed >= 0 ? pointed : focused);
    if (!enabled) {
      t.stop = -1;
      t.time = -FIRST;
    } else if (!away) {
      if (held >= 0) {
        // hold the chapter being pointed at or focused, then carry on from it
        t.stop = held;
        t.time = 0;
      } else {
        t.time += dt;
        if (t.stop < 0 && t.time >= 0) {
          t.stop = 0;
          t.time = 0;
        } else if (t.stop >= 0 && t.time >= HOLD) {
          t.stop = t.stop + 1 < stops.length ? t.stop + 1 : -1;
          t.time = t.stop < 0 ? -REST : 0;
        }
      }
    }
    const index = enabled && !away && t.stop >= 0 ? t.stop : -1;

    // each figure is fitted once per layout (it waits if the line is away before it was fitted)
    if (index >= 0 && s.ok && !s.places.has(index)) {
      const cap = FIGURE_HEIGHTS[chapters[stops[index]].id];
      s.places.set(index, place(outlines[index], cap ? Math.min(1, (cap * s.rem) / s.h) : 1));
    }
    s.place = index >= 0 ? s.places.get(index) ?? null : s.place;
    const showing = index >= 0 && s.place ? index : -1;

    // the simulation can skip work: no sideways drift once particles have landed, and no state
    // at all once every particle is back on the free swirl
    if (showing !== t.index) {
      t.index = showing;
      t.since = 0;
    } else {
      t.since += dt;
    }
    tour.current.index = showing;
    tour.current.drift = t.since < FLIGHT;
    tour.current.catchUp = showing < 0 ? THREE.MathUtils.smoothstep(t.since, FLIGHT - CATCH, FLIGHT) : 0;
    tour.current.free = showing < 0 && t.since > FLIGHT;

    // figure space -> world: face the camera and sway gently about the figure's upright axis
    t.sway += dt;
    if (s.place) {
      turn.setFromAxisAngle(UP, Math.sin(t.sway * 0.35) * SWAY);
      facing.copy(camera.quaternion).multiply(turn);
      scale.setScalar(s.place.half);
      tour.current.figure.compose(s.place.center, facing, scale);
    }

    const shown = showing < 0 ? -1 : stops[showing];
    if (useJourneyStage.getState().shown !== shown) useJourneyStage.setState({ shown });
  });

  // the chapter line stops lighting a chapter once the particles are gone
  useEffect(() => () => useJourneyStage.setState({ shown: -1 }), []);
  return null;
};

const Scene = () => {
  // shared with ChapterTour and the particle groups (see FBOParticles)
  const tour = useRef({ index: -1, figure: new THREE.Matrix4(), free: true, drift: false, catchUp: 0, clear: [], feather: new THREE.Vector2() });

  // the xl breakpoint (75em, like tailwind.config.js), so it follows the browser's text size too
  const [wide, setWide] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(min-width: 75em)");
    const update = () => setWide(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  // The particles live in float render targets; where the GPU can't draw into those, no figure
  // could form, so no chapter is lit either.
  const [floats, setFloats] = useState(false);

  // Build the figures once the wide layout needs them, when the browser is idle (the first one
  // forms 1.6 s after the page opens)
  const [figures, setFigures] = useState(null);
  useEffect(() => {
    if (!wide || !floats || figures) return undefined;
    const build = () => setFigures(buildFigures());
    if (typeof window.requestIdleCallback === "function") {
      const handle = window.requestIdleCallback(build, { timeout: 1000 });
      return () => window.cancelIdleCallback(handle);
    }
    const handle = window.setTimeout(build, 50);
    return () => window.clearTimeout(handle);
  }, [wide, floats, figures]);
  useEffect(() => () => figures && [...figures.white, ...figures.teal].forEach((texture) => texture.dispose()), [figures]);

  return (
    <Canvas
      camera={{ position: [1.5, 1.5, 2.5] }}
      style={{ background: "transparent" }}
      // style={{ background: "black" }}
      onCreated={({ gl }) => setFloats(gl.extensions.has("EXT_color_buffer_float"))}
    >
      <ChapterTour
        tour={tour}
        stops={figures ? figures.stops : []}
        outlines={figures ? figures.outlines : []}
        enabled={wide && floats && Boolean(figures)}
      />
      <ambientLight intensity={0.8} />
      <FBOParticles
        // color="#FF5F1F"
        color="#00CED1"
        // color="#00FF94"
        // color="#FF5F1G"
        position={[-1.5, 0, 0]}
        timeOffset={0}
        count={COUNT}
        scale={1.3}
        opacity={0.01}
        figures={figures ? figures.teal : null}
        tour={tour}
        settledSize={0.55}
        settledOpacity={1.5}
        twinkle={0.45}
        clearDim={0.2}
      />
      {/* <FBOParticles
        color="#FF5F1G"
        position={[-1.5, 0, 0]}
        timeOffset={0}
        count={10000}
        scale={1.3}
        opacity={0.01}
      />
      <FBOParticles
        color="#00CED1"
        position={[0, -1.5, 0]}
        timeOffset={10}
        count={10000}
        scale={0.8}
        opacity={0.95}
      /> */}
      <FBOParticles
        // color="#4682B4"
        color="#FFFFFF"
        position={[0, -1.5, 0]}
        timeOffset={10}
        count={COUNT}
        scale={0.8}
        opacity={0.95}
        figures={figures ? figures.white : null}
        tour={tour}
        spread={1.6}
        settledSize={0.8}
        fadedOpacity={0.4}
        clearDim={0.2}
      />
      {/* <FBOParticles
        color="#00FF94" // "#4682B4"
        position={[1.2, 0, 0]}
        timeOffset={5}
        count={10000}
        scale={2}
        opacity={0.45}
      /> */}
      {/* <FBOParticles
        color="#00CED1" // Deep Teal
        position={[-1.8, 0, 0]}
        timeOffset={0}
        count={10000}
        scale={1.3}
        opacity={0.85}
      />
      <FBOParticles
        color="#FF5252" // Warm Coral
        position={[1.2, 0, 0]}
        timeOffset={5}
        count={10000}
        scale={1}
        opacity={0.85}
      /> */}
      <EffectComposer>
        <Bloom
          luminanceThreshold={0}
          luminanceSmoothing={0.9}
          height={300}
          intensity={1.2}
          radius={2}
        />
      </EffectComposer>
    </Canvas>
  );
};

// Without WebGL (or if the scene fails), show no particles rather than break the page
class SceneBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {}

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

const App = () => (
  <div style={{ width: "100%", height: "100%", position: "relative" }}>
    <SceneBoundary>
      <Scene />
    </SceneBoundary>
  </div>
);

export default App;
