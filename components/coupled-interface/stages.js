// Particle figures for the career chapters in lib/journey.js, keyed by chapter id: a neural
// network, an eye in a camera's scan frame over a caption, a speech bubble with a voice wave, a
// humanoid robot waving, and two robot arms holding a box. Drawn as clean line icons (even
// strokes, few shapes, teal only for the one thing that matters). A chapter without a figure here
// is left out of the particle tour.
//
// Figures are drawn in "figure space": y runs from -1 (bottom) to 1 (top), x stays within
// about -1.25..1.25, z points at the viewer. `main` lines are drawn with the white particles,
// `accent` parts with the teal ones. The scene places this space in front of the camera where
// the white particle ball floats.

// Small seeded random, so every visit forms the same figures.
const seeded = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const TAU = Math.PI * 2;
// Points per unit of figure "mass": a line of length 1 and weight 1 gets this many particles
// (within the limits passed to figurePoints, so every figure uses a similar share of the white
// particles; teal highlights get only what they need).
const DENSITY = 700;
// A filled area of 1 counts like this much line length (fills are drawn sparser than lines).
const FILL = 7;
// Random spread around each line, in figure units (the figure is 2 units tall).
const THICKNESS = 0.012;
const DEPTH = 0.035;

class Figure {
  constructor() {
    this.strokes = [];
    this.fills = [];
  }

  // A polyline through `points` ([x, y, z] each, or [x, y] at z = 0). `weight` scales how many
  // particles it gets.
  path(points, weight = 1) {
    const lengths = [];
    let total = 0;
    for (let i = 1; i < points.length; i++) {
      const [ax, ay, az = 0] = points[i - 1];
      const [bx, by, bz = 0] = points[i];
      total += Math.hypot(bx - ax, by - ay, bz - az);
      lengths.push(total);
    }
    if (total > 0) this.strokes.push({ points, lengths, total, weight });
    return this;
  }

  line(a, b, weight = 1) {
    return this.path([a, b], weight);
  }

  // Dashed line from a to b with `count` dashes.
  dashes(a, b, count, weight = 1) {
    for (let k = 0; k < count; k++) {
      const from = k / count;
      const to = (k + 0.55) / count;
      this.line(lerp3(a, b, from), lerp3(a, b, to), weight);
    }
    return this;
  }

  arc(cx, cy, r, from, to, weight = 1, z = 0) {
    return this.path(arcPoints(cx, cy, r, from, to, z), weight);
  }

  ring(cx, cy, r, weight = 1, z = 0) {
    return this.arc(cx, cy, r, 0, TAU, weight, z);
  }

  disc(cx, cy, r, weight = 1, z = 0) {
    this.fills.push({ kind: "disc", cx, cy, r, z, mass: Math.PI * r * r * FILL * weight });
    return this;
  }

  get mass() {
    return this.strokes.reduce((sum, s) => sum + s.total * s.weight, 0) +
      this.fills.reduce((sum, f) => sum + f.mass, 0);
  }

  // `count` points spread over the figure in proportion to each part's mass, as [x, y, z, ...].
  sample(count, rand) {
    const parts = [...this.strokes.map((s) => ({ s, mass: s.total * s.weight })), ...this.fills.map((f) => ({ f, mass: f.mass }))];
    const shares = allot(parts.map((p) => p.mass), count);
    const out = new Float32Array(count * 3);
    let o = 0;
    parts.forEach((part, index) => {
      const n = shares[index];
      for (let i = 0; i < n; i++) {
        let x, y, z;
        if (part.s) {
          // stratified along the length so lines come out evenly dotted
          [x, y, z] = along(part.s, ((i + rand()) / n) * part.s.total);
          x += spread(rand) * THICKNESS;
          y += spread(rand) * THICKNESS;
        } else {
          const { cx, cy, r } = part.f;
          const d = r * Math.sqrt(rand());
          const a = rand() * TAU;
          x = cx + d * Math.cos(a);
          y = cy + d * Math.sin(a);
          z = part.f.z;
        }
        out[o++] = x;
        out[o++] = y;
        out[o++] = z + spread(rand) * DEPTH;
      }
    });
    return out;
  }
}

function lerp3(a, b, t) {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, (a[2] ?? 0) + ((b[2] ?? 0) - (a[2] ?? 0)) * t];
}

function arcPoints(cx, cy, r, from, to, z = 0) {
  const steps = Math.max(6, Math.ceil(Math.abs(to - from) * Math.max(r, 0.05) * 80));
  return Array.from({ length: steps + 1 }, (_, i) => {
    const a = from + ((to - from) * i) / steps;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a), z];
  });
}

// One corner of a scan frame at (x, y): arms of length `arm` running back along the frame's edges
// (sx, sy = ±1 say which corner), joined by a quarter circle of radius r.
function scanCorner(x, y, sx, sy, arm, r, z = 0) {
  const from = sx > 0 ? 0 : Math.PI;
  const to = sy > 0 ? Math.PI / 2 : sx > 0 ? -Math.PI / 2 : Math.PI * 1.5;
  return [[x, y - sy * arm, z], ...arcPoints(x - sx * r, y - sy * r, r, from, to, z), [x - sx * arm, y, z]];
}

// Point at distance `d` along a stroke.
function along(stroke, d) {
  const { points, lengths } = stroke;
  let i = 0;
  while (i < lengths.length - 1 && lengths[i] < d) i++;
  const start = i === 0 ? 0 : lengths[i - 1];
  const t = Math.min(1, Math.max(0, (d - start) / (lengths[i] - start || 1)));
  return lerp3(points[i], points[i + 1], t);
}

// Roughly bell-shaped value in -1..1.
const spread = (rand) => rand() + rand() - 1;

// Split `count` over `masses` (largest remainder), so the shares add up exactly.
function allot(masses, count) {
  const total = masses.reduce((a, b) => a + b, 0) || 1;
  const exact = masses.map((m) => (m / total) * count);
  const shares = exact.map(Math.floor);
  let left = count - shares.reduce((a, b) => a + b, 0);
  exact
    .map((e, i) => [e - Math.floor(e), i])
    .sort((a, b) => b[0] - a[0])
    .forEach(([, i]) => {
      if (left > 0) {
        shares[i]++;
        left--;
      }
    });
  return shares;
}

// ---------------------------------------------------------------- the five figures

// 01 Foundations: a small neural network reading data, one path through it lit.
function foundations() {
  const main = new Figure();
  const accent = new Figure();
  const layers = [3, 4, 4, 2];
  const xs = [-0.86, -0.26, 0.34, 0.94];
  const zs = [0.08, -0.04, 0.04, -0.08];
  const gap = 0.44;
  const r = 0.095;
  const lit = [1, 2, 1, 0];
  const nodes = layers.map((n, l) => Array.from({ length: n }, (_, i) => [xs[l], (i - (n - 1) / 2) * gap, zs[l]]));
  nodes.forEach((layer, l) => layer.forEach(([x, y, z], i) => {
    main.ring(x, y, r, 1.5, z);
    if (lit[l] === i) accent.disc(x, y, r * 0.7, 1.3, z);
  }));
  for (let l = 0; l < nodes.length - 1; l++) {
    nodes[l].forEach((a, i) => nodes[l + 1].forEach((b, j) => {
      const dx = b[0] - a[0], dy = b[1] - a[1];
      const len = Math.hypot(dx, dy);
      const k = (r + 0.025) / len;
      const from = [a[0] + dx * k, a[1] + dy * k, a[2]];
      const to = [b[0] - dx * k, b[1] - dy * k, b[2]];
      if (lit[l] === i && lit[l + 1] === j) accent.line(from, to, 1.1);
      else main.line(from, to, 0.3);
    }));
  }
  // data flowing in from the left
  nodes[0].forEach(([x, y, z]) => accent.dashes([x - 0.5, y, z], [x - 0.15, y, z], 3, 0.9));
  return { main, accent };
}

// 02 Perception & language: an eye inside a camera's scan frame, and a caption below it (what it
// sees, put into words). A plain icon eye: two lids and the iris ring.
function perception() {
  const main = new Figure();
  const accent = new Figure();
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) main.path(scanCorner(1.2 * sx, sy, sx, sy, 0.4, 0.16), 1.2);
  }
  // the lids: circular arcs through the eye's corners (±a, eyeY) and its top and bottom (eyeY ± h)
  const a = 0.74, h = 0.4, eyeY = 0.24, z = -0.03;
  const R = (a * a + h * h) / (2 * h);
  const half = Math.asin(a / R);
  const upper = arcPoints(0, eyeY + h - R, R, Math.PI / 2 + half, Math.PI / 2 - half, z);
  const lower = arcPoints(0, eyeY - h + R, R, -Math.PI / 2 + half, -Math.PI / 2 - half, z);
  main.path([...upper, ...lower.slice(1)], 1.15);
  accent.ring(0, eyeY, 0.21, 1.1, 0.05);
  // the caption: its teal word right under the iris
  main.line([-0.88, -0.42, 0.03], [-0.42, -0.42, 0.03], 1.15);
  accent.line([-0.28, -0.42, 0.03], [0.28, -0.42, 0.03], 1.1);
  main.line([0.42, -0.42, 0.03], [0.88, -0.42, 0.03], 1.15);
  main.line([-0.88, -0.64, 0.03], [0.16, -0.64, 0.03], 1.15);
  return { main, accent };
}

// 03 Agents that talk with people: a speech bubble carrying a voice wave.
function agents() {
  const main = new Figure();
  const accent = new Figure();
  const L = -1.06, R = 1.06, B = -0.46, T = 0.86, r = 0.34;
  const tailStart = -0.18, tailEnd = -0.52, tip = [-0.82, -0.98, 0];
  main.path([
    [tailStart, B, 0],
    ...arcPoints(R - r, B + r, r, -Math.PI / 2, 0),
    ...arcPoints(R - r, T - r, r, 0, Math.PI / 2),
    ...arcPoints(L + r, T - r, r, Math.PI / 2, Math.PI),
    ...arcPoints(L + r, B + r, r, Math.PI, Math.PI * 1.5),
    [tailEnd, B, 0],
    tip,
    [tailStart, B, 0],
  ], 1.2);
  const heights = [0.06, 0.15, 0.27, 0.4, 0.25, 0.36, 0.2, 0.11, 0.05];
  const mid = (B + T) / 2;
  heights.forEach((h, i) => {
    const x = -0.64 + i * 0.16;
    accent.line([x - 0.016, mid - h, 0.05], [x - 0.016, mid + h, 0.05], 1);
    accent.line([x + 0.016, mid - h, 0.05], [x + 0.016, mid + h, 0.05], 1);
  });
  return { main, accent };
}

// 04 Robots that interact with people: a modern humanoid robot raising one hand in greeting, built
// from shell panels. Each panel is a closed outline, and a panel in front hides the outline of any
// panel behind it (with a hairline gap), so the joints read as seams on one solid body. Teal: the
// visor.
function robots() {
  const main = new Figure();
  const accent = new Figure();
  const left = ([x, y]) => [-x, y];
  // the helmet is about a seventh of the height, like a real humanoid's; it meets the neck at 0.667
  const head = helmetOutline(0.8115, 0.1221, 0.1419, 0.1445, 0.05, 0.55, 0.8);
  const neck = roundedPolygon([[-0.04, 0.7], [0.04, 0.7], [0.04, 0.56], [-0.04, 0.56]], 0.01);
  // a chest shell tapering to a narrow waist, over a hip block
  const chest = mirroredPolygon(
    [[0.072, 0.615], [0.225, 0.57], [0.278, 0.515], [0.262, 0.4], [0.138, 0.2]],
    [0.03, 0.06, 0.05, 0.1, 0.015],
    [0.235, 0.5],
  );
  const pelvis = mirroredPolygon(
    [[0.14, 0.18], [0.205, 0.09], [0.212, -0.035]],
    [0.012, 0.06, 0.03],
    [-0.065, 0.3],
    [0.215, 0.5],
  );
  // arms: the round tops of the upper-arm shells make the shoulders. The arm on the left hangs,
  // its forearm and hand one shell narrowing at the wrist; the one on the right (the portrait's
  // side) waves with an open hand, its thumb a single stroke splayed toward the head.
  const shoulder = [0.31, 0.515];
  const upperArm = [[0, 0.07], [0.25, 0.07], [1, 0.056]];
  const elbow = [0.34, 0.225], wrist = [0.358, -0.04], fingertips = [0.365, -0.2];
  const w = Math.hypot(wrist[0] - elbow[0], wrist[1] - elbow[1]) / Math.hypot(fingertips[0] - elbow[0], fingertips[1] - elbow[1]);
  const foreArm = [[0, 0.062], [0.3 * w, 0.066], [w, 0.039], [w + (1 - w) * 0.45, 0.046], [1, 0.038]];
  const hangingUpper = limbShell(left(shoulder), left(elbow), upperArm, 0.068, 0.015);
  const hangingFore = limbShell(left(elbow), left(fingertips), foreArm, 0.015, 0.03);
  const waveElbow = [0.56, 0.3], waveWrist = [0.575, 0.6];
  const wavingUpper = limbShell(shoulder, waveElbow, upperArm, 0.068, 0.054);
  const wavingFore = limbShell(waveElbow, waveWrist, [[0, 0.062], [0.3, 0.066], [1, 0.038]], 0.015, 0.012);
  const hand = limbShell(waveWrist, [0.588, 0.81], [[0, 0.036], [0.14, 0.056], [0.6, 0.058], [1, 0.05]], 0.01, 0.045);
  // legs: thighs tapering to the knee seams, shins with a calf swell, flat feet
  const legs = [-1, 1].map((k) => ({
    thigh: limbShell([k * 0.128, 0], [k * 0.16, -0.46], [[0, 0.092], [0.3, 0.094], [1, 0.062]], 0.04, 0.015),
    foot: roundedPolygon([[k * 0.14, -0.92], [k * 0.235, -0.92], [k * 0.29, -1], [k * 0.1, -1]], [0.03, 0.03, 0.015, 0.015]),
    shin: limbShell([k * 0.162, -0.47], [k * 0.18, -0.87], [[0, 0.068], [0.22, 0.074], [1, 0.04]], 0.015, 0.02),
  }));
  // front to back: each panel is hidden behind the panels drawn before it, and its outline stops
  // `gap` short of them (a hairline seam)
  const panels = [
    [head, 1],
    [hangingUpper, 1], [wavingUpper, 1],
    [chest, 1],
    [hangingFore, 1], [wavingFore, 1],
    [hand, 0.95],
    [neck, 0.85, 0.006],
    [pelvis, 1],
    ...legs.map((leg) => [leg.thigh, 1]),
    ...legs.map((leg) => [leg.foot, 1]),
    ...legs.map((leg) => [leg.shin, 1]),
  ];
  const front = [];
  for (const [outline, weight, gap = 0.024] of panels) {
    drawUnhidden(main, outline, front, 1.13 * weight, gap);
    front.push(outline);
  }
  // the thumb: one stroke from the side of the palm (a closed shell this small fills in with glow
  // and reads as a heart)
  main.path([[0.514, 0.652], [0.452, 0.73]], 1.13 * 0.95);
  // the visor: one lit line across the helmet, a little in from its sides
  accent.line([-0.0963, 0.82, 0.05], [0.0963, 0.82, 0.05], 1.5);
  return { main, accent };
}

// Closed outline through `corners` ([x, y] each), each corner rounded off by a circular arc of its
// radius in `radii` (or one radius for all). Two arcs that would overlap on the edge between them
// are both scaled down by the same factor until they just meet (like CSS border-radius, except
// that only the corners on a crowded edge shrink).
function roundedPolygon(corners, radii) {
  const n = corners.length;
  const turns = corners.map((p, i) => {
    const prev = corners[(i + n - 1) % n], next = corners[(i + 1) % n];
    const l1 = Math.hypot(prev[0] - p[0], prev[1] - p[1]), l2 = Math.hypot(next[0] - p[0], next[1] - p[1]);
    const u1 = [(prev[0] - p[0]) / l1, (prev[1] - p[1]) / l1], u2 = [(next[0] - p[0]) / l2, (next[1] - p[1]) / l2];
    const angle = Math.acos(Math.max(-1, Math.min(1, u1[0] * u2[0] + u1[1] * u2[1])));
    const r = Array.isArray(radii) ? radii[i] : radii;
    return { p, u1, u2, angle, next: l2, r: r > 0 && angle <= Math.PI - 1e-3 ? r : 0 };
  });
  // an arc reaches r / tan(angle / 2) along each of its two edges
  const reach = ({ r, angle }) => (r > 0 ? r / Math.tan(angle / 2) : 0);
  const shrink = turns.map(() => 1);
  turns.forEach((turn, i) => {
    const j = (i + 1) % n;
    const need = reach(turn) + reach(turns[j]);
    if (need > turn.next) {
      shrink[i] = Math.min(shrink[i], turn.next / need);
      shrink[j] = Math.min(shrink[j], turn.next / need);
    }
  });
  const out = [];
  turns.forEach(({ p, u1, u2, angle, r: wanted }, i) => {
    const r = wanted * shrink[i];
    if (r <= 0) {
      out.push([p[0], p[1]]);
      return;
    }
    const t = r / Math.tan(angle / 2), dc = r / Math.sin(angle / 2);
    const bl = Math.hypot(u1[0] + u2[0], u1[1] + u2[1]);
    const c = [p[0] + ((u1[0] + u2[0]) / bl) * dc, p[1] + ((u1[1] + u2[1]) / bl) * dc];
    const from = Math.atan2(p[1] + u1[1] * t - c[1], p[0] + u1[0] * t - c[0]);
    let sweep = Math.atan2(p[1] + u2[1] * t - c[1], p[0] + u2[0] * t - c[0]) - from;
    if (sweep > Math.PI) sweep -= TAU;
    if (sweep < -Math.PI) sweep += TAU;
    out.push(...arcPoints(c[0], c[1], r, from, from + sweep).map(([x, y]) => [x, y]));
  });
  out.push(out[0]);
  return out;
}

// A limb's shell along the axis a -> b. `widths` = [[t, halfWidth], ...] from t = 0 (at a) to 1
// (at b); rA and rB round the corners at each end (small for a crisp end that meets the next
// shell, up to the end's half-width for a round cap), and the bends along its sides get a soft
// radius of 0.25.
function limbShell(a, b, widths, rA, rB) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const d = [(b[0] - a[0]) / len, (b[1] - a[1]) / len], n = [-d[1], d[0]];
  const at = (t, w) => [a[0] + d[0] * len * t + n[0] * w, a[1] + d[1] * len * t + n[1] * w];
  const corners = [], radii = [];
  const side = (sign, list) => list.forEach(([t, w], i) => {
    corners.push(at(t, sign * w));
    radii.push(i === 0 ? (sign > 0 ? rA : rB) : i === list.length - 1 ? (sign > 0 ? rB : rA) : 0.25);
  });
  side(1, widths);
  side(-1, widths.slice().reverse());
  return roundedPolygon(corners, radii);
}

// A symmetric closed outline from its right half (listed top to bottom, x > 0; points on the
// center line go in `bottom` / `top` = [y, radius], which bow that edge).
function mirroredPolygon(half, radii, bottom = null, top = null) {
  const corners = [...half], all = [...radii];
  if (bottom) {
    corners.push([0, bottom[0]]);
    all.push(bottom[1]);
  }
  corners.push(...half.slice().reverse().map(([x, y]) => [-x, y]));
  all.push(...radii.slice().reverse());
  if (top) {
    corners.push([0, top[0]]);
    all.push(top[1]);
  }
  return roundedPolygon(corners, all);
}

// A helmet: a rounded box centered at height cy, reaching `a` to either side of the center and
// `top` / `bottom` above and below it, a little narrower at the jaw (taper); px and py set how
// boxy it is.
function helmetOutline(cy, a, top, bottom, taper, px, py) {
  const out = [];
  for (let i = 0; i <= 160; i++) {
    const t = (i / 160) * TAU + Math.PI / 2, c = Math.cos(t), s = Math.sin(t);
    out.push([a * Math.sign(c) * Math.abs(c) ** px * (1 + taper * s), cy + (s >= 0 ? top : bottom) * Math.sign(s) * Math.abs(s) ** py]);
  }
  return out;
}

function insidePolygon(polygon, x, y) {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [xi, yi] = polygon[i], [xj, yj] = polygon[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

function nearPolygon(polygon, x, y, gap) {
  for (let i = 1; i < polygon.length; i++) {
    const [ax, ay] = polygon[i - 1], [bx, by] = polygon[i];
    const dx = bx - ax, dy = by - ay;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
    if (Math.hypot(ax + dx * t - x, ay + dy * t - y) < gap) return true;
  }
  return false;
}

// Draw the closed outline on `fig`, leaving out what lies inside (or within `gap` of) any outline
// in `front`.
function drawUnhidden(fig, outline, front, weight, gap) {
  const fine = [];
  for (let i = 1; i < outline.length; i++) {
    const [ax, ay] = outline[i - 1], [bx, by] = outline[i];
    const steps = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / 0.004));
    for (let k = 0; k < steps; k++) fine.push([ax + ((bx - ax) * k) / steps, ay + ((by - ay) * k) / steps]);
  }
  fine.push(outline[outline.length - 1]);
  const boxes = front.map((f) => {
    const xs = f.map((p) => p[0]), ys = f.map((p) => p[1]);
    return [Math.min(...xs) - gap, Math.min(...ys) - gap, Math.max(...xs) + gap, Math.max(...ys) + gap];
  });
  const shown = fine.map(([x, y]) => !front.some((f, i) => {
    const [x0, y0, x1, y1] = boxes[i];
    return x >= x0 && x <= x1 && y >= y0 && y <= y1 && (insidePolygon(f, x, y) || nearPolygon(f, x, y, gap));
  }));
  const start = shown.indexOf(false); // start in a hidden stretch, so no visible run wraps around
  if (start < 0) {
    fig.path(fine, weight);
    return;
  }
  let run = [];
  const flush = () => {
    if (run.length > 2) fig.path(run, weight);
    run = [];
  };
  for (let k = 0; k < fine.length; k++) {
    const i = (start + k) % fine.length;
    if (shown[i]) run.push(fine[i]);
    else flush();
  }
  flush();
}

// 05 Infrastructure for robot learning: two robot arms working together, their grippers holding
// one box between them.
function infrastructure() {
  const main = new Figure();
  const accent = new Figure();
  // the box, seen corner-on: a hexagon with its three near edges meeting in the middle
  const yc = 0.56, e = 0.34, z = 0.05;
  const w = e * Math.cos(Math.PI / 6);
  const top = [0, yc + e, z], ur = [w, yc + e / 2, z], lr = [w, yc - e / 2, z];
  const bottom = [0, yc - e, z], ll = [-w, yc - e / 2, z], ul = [-w, yc + e / 2, z], mid = [0, yc, z];
  accent.path([top, ur, lr, bottom, ll, ul, top], 1);
  accent.path([ul, mid, ur], 0.7);
  accent.line(mid, bottom, 0.7);
  // each arm: a base on the ground, shoulder, elbow and wrist joints, and a parallel-jaw gripper
  // clamping the box's outer edge (its jaws just clear the box's corners)
  const shoulderR = 0.13, elbowR = 0.12, wristR = 0.08;
  const gap = e / 2 + 0.045, finger = 0.15;
  const tipIn = 0.045 / Math.tan(Math.PI / 6);
  for (const s of [-1, 1]) {
    const palm = [s * (w + finger - tipIn), yc];
    const shoulder = [0.58 * s, -0.8], elbow = [0.98 * s, 0.02], wrist = [palm[0] + s * (0.05 + wristR), yc];
    armBase(main, shoulder[0], -1, 0.23, 0.2, shoulderR, 1);
    main.ring(shoulder[0], shoulder[1], shoulderR, 1.1);
    main.ring(elbow[0], elbow[1], elbowR, 1.1);
    main.ring(wrist[0], wrist[1], wristR, 1);
    armLink(main, shoulder, shoulderR, elbow, elbowR, 0.08, 0.85);
    armLink(main, elbow, elbowR, wrist, wristR, 0.066, 0.85);
    main.line([wrist[0] - s * wristR, yc, 0], [palm[0], yc, 0], 1.1);
    gripper(main, palm, [-s, 0], gap, finger, 1.2);
  }
  return { main, accent };
}

// [x, y, 0] of the point `u` along direction d and `v` across it, from c.
const offset = (c, d, u, v) => [c[0] + u * d[0] - v * d[1], c[1] + u * d[1] + v * d[0], 0];

// An arm link: its two sides, from the ring of radius ra around joint a to the ring around b.
function armLink(fig, a, ra, b, rb, halfWidth, weight) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const d = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
  const sa = Math.sqrt(Math.max(0, ra * ra - halfWidth * halfWidth));
  const sb = Math.sqrt(Math.max(0, rb * rb - halfWidth * halfWidth));
  for (const k of [-1, 1]) fig.line(offset(a, d, sa, halfWidth * k), offset(a, d, len - sb, halfWidth * k), weight);
}

// A parallel-jaw gripper: a palm at c and two fingers of length `length` reaching along d, `gap`
// either side of its center line.
function gripper(fig, c, d, gap, length, weight) {
  const r = 0.025;
  const corner = (v, from, to) => arcPoints(r, v, r, from, to).map(([u, w]) => offset(c, d, u, w));
  fig.path([
    offset(c, d, length, gap),
    ...corner(gap - r, Math.PI / 2, Math.PI),
    ...corner(r - gap, Math.PI, Math.PI * 1.5),
    offset(c, d, length, -gap),
  ], weight);
}

// An arm's base on the floor: a block of half-width hw and height h whose top meets the shoulder
// ring (radius ring) centered on it, and a foot plate.
function armBase(fig, cx, floor, hw, h, ring, weight) {
  const top = floor + h, rc = 0.07;
  fig.path([[cx + ring, top, 0], ...arcPoints(cx + hw - rc, top - rc, rc, Math.PI / 2, 0), [cx + hw, floor, 0]], weight);
  fig.path([[cx - hw, floor, 0], ...arcPoints(cx - hw + rc, top - rc, rc, Math.PI, Math.PI / 2), [cx - ring, top, 0]], weight);
  fig.line([cx - hw - 0.06, floor, 0], [cx + hw + 0.06, floor, 0], weight);
}

const FIGURES = { foundations, perception, agents, robots, infrastructure };

// Center the figure and scale it to 2 units tall (or 2.5 wide, whichever is smaller).
function fit(main, accent) {
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const pts of [main, accent]) {
    for (let i = 0; i < pts.length; i += 3) {
      minX = Math.min(minX, pts[i]); maxX = Math.max(maxX, pts[i]);
      minY = Math.min(minY, pts[i + 1]); maxY = Math.max(maxY, pts[i + 1]);
    }
  }
  const s = Math.min(2 / (maxY - minY), 2.5 / (maxX - minX));
  const mx = (minX + maxX) / 2, my = (minY + maxY) / 2;
  for (const pts of [main, accent]) {
    for (let i = 0; i < pts.length; i += 3) {
      pts[i] = (pts[i] - mx) * s;
      pts[i + 1] = (pts[i + 1] - my) * s;
      pts[i + 2] *= s;
    }
  }
}

// The figure's outermost points: the lowest and highest in each of `bins` columns, and the
// leftmost and rightmost in each of `bins` rows, as [x, y, z, ...].
function outlineOf(main, accent, bins = 32) {
  const best = new Map();
  const keep = (key, i, pts, better) => {
    const current = best.get(key);
    if (!current || better(pts, i, current)) best.set(key, [pts[i], pts[i + 1], pts[i + 2]]);
  };
  const cell = (v, lo, hi) => Math.min(bins - 1, Math.max(0, Math.floor(((v - lo) / (hi - lo)) * bins)));
  for (const pts of [main, accent]) {
    for (let i = 0; i < pts.length; i += 3) {
      const col = cell(pts[i], -1.3, 1.3);
      const row = cell(pts[i + 1], -1.05, 1.05);
      keep(`b${col}`, i, pts, (p, j, c) => p[j + 1] < c[1]);
      keep(`t${col}`, i, pts, (p, j, c) => p[j + 1] > c[1]);
      keep(`l${row}`, i, pts, (p, j, c) => p[j] < c[0]);
      keep(`r${row}`, i, pts, (p, j, c) => p[j] > c[0]);
    }
  }
  return Float32Array.from([...best.values()].flat());
}

function shuffle(points, rand) {
  for (let i = points.length / 3 - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    for (let k = 0; k < 3; k++) [points[i * 3 + k], points[j * 3 + k]] = [points[j * 3 + k], points[i * 3 + k]];
  }
}

// Points for each chapter id in `ids` that has a figure: [{ id, main, accent, outline }], where main
// and accent are Float32Arrays of [x, y, z, ...] in a random order (so each particle flies to a
// random spot of the next figure), and outline holds the figure's outermost points (for fitting
// it between the page text). `main` and `accent` give the [fewest, most] particles to use.
export function figurePoints(ids, { main: [mainMin, mainMax], accent: [accentMin, accentMax] }) {
  return ids.filter((id) => FIGURES[id]).map((id, index) => {
    const rand = seeded(1009 + index * 7919);
    const { main, accent } = FIGURES[id]();
    const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, Math.round(v)));
    const m = main.sample(clamp(main.mass * DENSITY, mainMin, mainMax), rand);
    const a = accent.sample(clamp(accent.mass * DENSITY, accentMin, accentMax), rand);
    fit(m, a);
    shuffle(m, rand);
    shuffle(a, rand);
    return { id, main: m, accent: a, outline: outlineOf(m, a) };
  });
}

// RGBA float data for one particle group and one figure. Particle texels are taken in `order`
// (a fixed shuffle per group): the first ones get a figure point and alpha 1, the rest alpha 0
// (they keep swirling).
export function figureTexture(points, size, order) {
  const data = new Float32Array(size * size * 4);
  const count = Math.min(points.length / 3, order.length);
  for (let k = 0; k < count; k++) {
    const t = order[k] * 4;
    data[t] = points[k * 3];
    data[t + 1] = points[k * 3 + 1];
    data[t + 2] = points[k * 3 + 2];
    data[t + 3] = 1;
  }
  return data;
}

// A fixed shuffle of the texel indices 0..size*size-1.
export function particleOrder(size, seed) {
  const rand = seeded(seed);
  const order = Array.from({ length: size * size }, (_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}
