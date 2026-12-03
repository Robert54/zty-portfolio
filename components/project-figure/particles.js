// Draws a line figure with glowing particles, like the ones on the home page, and flies them from
// one figure into the next. Plain WebGL, so this page doesn't have to load three.js.
import { BOARD } from "./figures";

const COUNT = 19200;
const GLOWING = 12; // one particle in this many also carries the soft glow
const DENSITY = 30; // particles per board unit of line; long drawings get fewer, so they always fit
const FLIGHT = 0.62; // seconds each particle flies
const STAGGER = 0.22; // the last particle leaves this much later than the first
const STRIDE = 5; // numbers per particle: x, y, z, teal (0 white, 1 teal), light

// Small seeded random, so every visit forms the same figures
const seeded = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

// How far along a Hilbert curve over the board a point lies: neighbors get similar numbers
function hilbert(x, y) {
  const cell = (v) => Math.max(0, Math.min(255, Math.round(((v + 70) / 140) * 255)));
  let px = cell(x), py = cell(y), distance = 0;
  for (let s = 128; s > 0; s >>= 1) {
    const rx = px & s ? 1 : 0, ry = py & s ? 1 : 0;
    distance += s * s * ((3 * rx) ^ ry);
    if (!ry) {
      if (rx) {
        px = 255 - px;
        py = 255 - py;
      }
      [px, py] = [py, px];
    }
  }
  return distance;
}

// Where every particle goes to form a figure, the middle of the board at 0, 0
function formation(figure) {
  const rand = seeded(7);
  const spread = () => rand() + rand() - 1; // roughly bell-shaped, -1..1
  const beside = () => spread() ** 3 * 0.2; // mostly right on the line
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  const points = new Float32Array(COUNT * STRIDE);
  let used = 0;

  // `share` scales how many particles a line gets
  const parts = [
    { name: "main", share: 1, teal: 0, light: 1, z: 0 },
    { name: "thin", share: 0.45, teal: 0, light: 0.5, z: 0 },
    { name: "accent", share: 1, teal: 1, light: 1, z: 6 }, // nearer, so it shifts a little as the figure turns
  ];
  const lines = parts.flatMap(({ name, share, ...look }) =>
    (figure[name] ?? []).map((d) => {
      path.setAttribute("d", d);
      const length = path.getTotalLength();
      // a corner point every 1.2 units is enough for smooth curves (reading one is slow); an even
      // number of them, so the tip in the middle of a line is one of them
      const steps = 2 * Math.ceil(length / 2.4);
      const corners = Array.from({ length: steps + 1 }, (_, i) => path.getPointAtLength((length * i) / steps));
      return { corners, steps, mass: length * share, ...look };
    })
  );
  const density = Math.min(DENSITY, (COUNT * 0.97) / lines.reduce((sum, line) => sum + line.mass, 0));
  for (const { corners, steps, mass, teal, light, z } of lines) {
    const n = Math.round(mass * density);
    for (let i = 0; i < n; i++) {
      const at = ((i + rand()) / n) * steps;
      const k = Math.min(steps - 1, Math.floor(at));
      const a = corners[k], b = corners[k + 1];
      points.set([
        a.x + (b.x - a.x) * (at - k) - BOARD.width / 2 + beside(),
        a.y + (b.y - a.y) * (at - k) - BOARD.height / 2 + beside(),
        z + spread(), teal, light,
      ], used++ * STRIDE);
    }
  }
  // the particles the lines don't need wait around the figure, unlit
  for (; used < COUNT; used++) {
    const a = rand() * Math.PI * 2, r = 25 + 45 * Math.sqrt(rand());
    points.set([Math.cos(a) * r, Math.sin(a) * r * 0.8, spread() * 30, 0, 0], used * STRIDE);
  }

  // Put them in Hilbert order, so a particle flies to a nearby part of the next figure and lines
  // flow into lines. Dealt out so that the first 1/GLOWING of the buffer (the glowing ones) are
  // spread evenly over the figure.
  const order = Float64Array.from({ length: COUNT }, (_, i) => hilbert(points[i * STRIDE], points[i * STRIDE + 1]) * COUNT + i).sort();
  const out = new Float32Array(COUNT * STRIDE);
  order.forEach((key, rank) => {
    const i = (key % COUNT) * STRIDE;
    const slot = (rank % GLOWING) * (COUNT / GLOWING) + Math.floor(rank / GLOWING);
    out.set(points.subarray(i, i + STRIDE), slot * STRIDE);
  });
  return out;
}

const formations = new Map();
export function prepare(figure) {
  if (!formations.has(figure)) formations.set(figure, formation(figure));
  return formations.get(figure);
}

const vertexShader = `
attribute vec3 aPosition;
attribute vec2 aInk; // teal, light
attribute float aRandom;
uniform vec2 uScale; // board units -> clip space
uniform float uTurn;
uniform float uTime;
uniform float uGrain; // how far the dots are scattered around their line, in board units
uniform float uSize;
uniform mediump float uGlow; // 1 while drawing the soft glow, 0 for the dots
varying vec4 vColor;

void main() {
  vec3 p = aPosition;
  // a faint shimmer keeps a finished figure alive
  p.xy += 0.06 * vec2(sin(uTime * 1.3 + aRandom * 40.0), sin(uTime * 1.7 + aRandom * 73.0));
  p.xy += uGrain * fract(aRandom * 91.7) * vec2(cos(aRandom * 6283.0), sin(aRandom * 6283.0));
  p = vec3(p.x * cos(uTurn) + p.z * sin(uTurn), p.y, p.z * cos(uTurn) - p.x * sin(uTurn));
  float near = 1500.0 / (1500.0 - p.z);
  vec2 at = p.xy * near * uScale;
  gl_Position = vec4(at.x, -at.y, 0.0, 1.0);
  // dots vary a little, and fainter ones are smaller
  gl_PointSize = uSize * near * mix((0.75 + 0.5 * aRandom) * mix(0.4, 1.0, aInk.y), 1.0, uGlow);

  // the site's teal, lit up a little in the dots; nothing is cut off at the canvas edge
  vec3 teal = mix(vec3(0.1, 0.93, 0.95), vec3(0.0, 0.808, 0.82), uGlow);
  vec2 edge = 1.0 - smoothstep(0.9, 1.0, abs(at));
  float light = aInk.y * mix(1.0, smoothstep(0.35, 1.0, aInk.y), uGlow) * edge.x * edge.y;
  vColor = vec4(mix(vec3(1.0), teal, aInk.x), light);
}`;

const fragmentShader = `
precision mediump float;
uniform mediump float uGlow;
uniform float uLight;
varying vec4 vColor;

void main() {
  float d = 2.0 * length(gl_PointCoord - 0.5);
  float dot = 1.0 - smoothstep(0.0, 1.0, d);
  float glow = pow(max(0.0, 1.0 - d), 2.0);
  float alpha = mix(dot, glow, uGlow) * vColor.a * uLight;
  gl_FragColor = vec4(vColor.rgb * alpha, alpha);
}`;

function createProgram(gl) {
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, vertexShader], [gl.FRAGMENT_SHADER, fragmentShader]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader); // goes away with the program
  }
  gl.linkProgram(program);
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null;
}

const ease = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);

// Particles on `canvas`, sized so that the board fills `box` (the canvas reaches past the box, to
// leave room for the glow). Returns null where WebGL is missing.
export function createParticles(canvas, box) {
  const gl = canvas.getContext("webgl", { antialias: false, powerPreference: "low-power" });
  const program = gl && createProgram(gl);
  if (!program) return null;

  gl.useProgram(program);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const uniform = Object.fromEntries(
    ["uScale", "uTurn", "uTime", "uGrain", "uSize", "uGlow", "uLight"].map((name) => [name, gl.getUniformLocation(program, name)])
  );
  const attribute = (name, size, stride, offset) => {
    const location = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(location);
    gl.vertexAttribPointer(location, size, gl.FLOAT, false, stride * 4, offset * 4);
  };

  const rand = seeded(3);
  const random = Float32Array.from({ length: COUNT }, rand);
  const stray = Float32Array.from({ length: COUNT * 3 }, () => rand() + rand() - 1);
  const buffers = [gl.createBuffer(), gl.createBuffer()];
  gl.bindBuffer(gl.ARRAY_BUFFER, buffers[0]);
  gl.bufferData(gl.ARRAY_BUFFER, random, gl.STATIC_DRAW);
  attribute("aRandom", 1, 1, 0);

  const now = new Float32Array(COUNT * STRIDE);
  const from = new Float32Array(COUNT * STRIDE);
  let to = null;
  let departed = 0;
  let flying = false;
  gl.bindBuffer(gl.ARRAY_BUFFER, buffers[1]);
  gl.bufferData(gl.ARRAY_BUFFER, now, gl.DYNAMIC_DRAW);
  attribute("aPosition", 3, STRIDE, 0);
  attribute("aInk", 2, STRIDE, 3);

  // Every particle flies a curved path; on the way it strays, so lines loosen into dust and gather again
  const fly = (seconds) => {
    for (let i = 0; i < COUNT; i++) {
      const o = i * STRIDE;
      const t = Math.max(0, Math.min(1, (seconds - random[i] * STAGGER) / FLIGHT));
      const e = ease(t), loose = Math.sin(Math.PI * t) ** 1.5;
      const dx = to[o] - from[o], dy = to[o + 1] - from[o + 1];
      now[o] = from[o] + dx * e + (stray[i * 3] * 5 - dy * 0.22) * loose;
      now[o + 1] = from[o + 1] + dy * e + (stray[i * 3 + 1] * 5 + dx * 0.22) * loose;
      now[o + 2] = from[o + 2] + (to[o + 2] - from[o + 2]) * e;
      now[o + 3] = from[o + 3] + (to[o + 3] - from[o + 3]) * e;
      now[o + 4] = (from[o + 4] + (to[o + 4] - from[o + 4]) * e) * (1 - 0.45 * loose);
    }
    gl.bufferData(gl.ARRAY_BUFFER, now, gl.DYNAMIC_DRAW);
    flying = seconds < FLIGHT + STAGGER;
  };

  const still = window.matchMedia("(prefers-reduced-motion: reduce)");
  const draw = () => {
    if (!to) return;
    const seconds = performance.now() / 1000;
    if (flying) fly(still.matches ? Infinity : seconds - departed);

    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.round(canvas.clientWidth * ratio), height = Math.round(canvas.clientHeight * ratio);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    gl.viewport(0, 0, width, height);
    gl.clear(gl.COLOR_BUFFER_BIT);
    const unit = Math.min(box.clientWidth / BOARD.width, box.clientHeight / BOARD.height); // CSS px
    const size = Math.sqrt(unit); // dots shrink with the figure, but less
    gl.uniform2f(uniform.uScale, (2 * unit * ratio) / width, (2 * unit * ratio) / height);
    gl.uniform1f(uniform.uTime, still.matches ? 0 : seconds);
    gl.uniform1f(uniform.uTurn, still.matches ? 0 : 0.12 * Math.sin(seconds / 2));
    // sharp screens show the single dots, others a clean line
    const sharp = ratio - 1;
    gl.uniform1f(uniform.uGrain, 0.32 * sharp);
    for (const pass of [
      { glow: 1, size: 18.5 * size * ratio, light: 0.05 + 0.015 * sharp, count: COUNT / GLOWING },
      { glow: 0, size: (2.2 - 0.7 * sharp) * size, light: 0.75 + 0.25 * sharp, count: COUNT },
    ]) {
      gl.uniform1f(uniform.uGlow, pass.glow);
      gl.uniform1f(uniform.uSize, pass.size);
      gl.uniform1f(uniform.uLight, pass.light);
      gl.drawArrays(gl.POINTS, 0, pass.count);
    }
  };

  // Draws only while on screen (browsers already pause hidden tabs), and once per change for
  // visitors who ask for reduced motion
  let frame = 0;
  let onScreen = true;
  let odd = false;
  const loop = () => {
    frame = requestAnimationFrame(loop);
    odd = !odd;
    if (flying || odd) draw(); // a finished figure moves slowly: half the frames are enough
  };
  const run = () => {
    cancelAnimationFrame(frame);
    if (still.matches || !onScreen) frame = requestAnimationFrame(draw);
    else loop();
  };
  const resize = new ResizeObserver(run);
  resize.observe(canvas);
  const screen = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    run();
  });
  screen.observe(canvas);
  still.addEventListener("change", run);

  return {
    show(figure) {
      const next = prepare(figure);
      if (next === to) return;
      if (to) {
        from.set(now);
      } else {
        // the first figure gathers from a loose cloud
        from.set(next);
        for (let o = 0; o < from.length; o += STRIDE) {
          from[o] = from[o] * 0.6 + (rand() - 0.5) * 60;
          from[o + 1] = from[o + 1] * 0.6 + (rand() - 0.5) * 50;
          from[o + 4] = 0;
        }
      }
      to = next;
      departed = performance.now() / 1000;
      flying = true;
      run();
    },
    stop() {
      cancelAnimationFrame(frame);
      resize.disconnect();
      screen.disconnect();
      still.removeEventListener("change", run);
      buffers.forEach((buffer) => gl.deleteBuffer(buffer));
      gl.deleteProgram(program);
    },
  };
}
