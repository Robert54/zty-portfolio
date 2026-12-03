// One line figure per project in lib/journey.js, keyed by project id, as SVG path data on a board
// 120 wide and 100 tall (y points down). They are drawn like the figures on the home page: even
// strokes, few shapes, and teal (`accent`) only for the one thing that matters. `thin` lines are
// fainter. particles.js traces these lines with particles.
export const BOARD = { width: 120, height: 100 };

const round = (value) => +value.toFixed(2);

const circle = (x, y, r) => `M${round(x - r)} ${y}a${r} ${r} 0 1 1 ${round(2 * r)} 0a${r} ${r} 0 1 1 ${round(-2 * r)} 0`;

// A filled dot: circles inside each other, close enough to merge
const dot = (x, y, r) => Array.from({ length: Math.ceil(r / 0.4) }, (_, i) => circle(x, y, round(r - i * 0.4))).join("");

const box = (x, y, w, h, r) =>
  `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}` +
  `h${2 * r - w}a${r} ${r} 0 0 1 ${-r} ${-r}v${2 * r - h}a${r} ${r} 0 0 1 ${r} ${-r}`;

// The four corners of a square around (x, y), like a camera's focus frame
const focus = (x, y, half, arm, r) =>
  [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([sx, sy]) =>
    `M${x + sx * half} ${y + sy * (half - arm)}v${sy * (arm - r)}a${r} ${r} 0 0 ${sx * sy > 0 ? 1 : 0} ${-sx * r} ${sy * r}h${-sx * (arm - r)}`
  );

// A person carrying a box, as the joints and bones a pose-estimation model returns
const pose = [
  [[31.5, 35], [40, 41.5], [50, 38]], // far arm: shoulder, elbow, wrist on the box
  [[31.5, 35], [37, 49], [50, 51.5]], // near arm
  [[31.5, 35], [29.5, 55]], // back
  [[29.5, 55], [38.5, 65], [37, 79]], // front leg
  [[29.5, 55], [27.5, 67], [18.5, 77.5]], // back leg
];

// The fan of a graphics card: five curved blades between hub and rim
const blades = [0, 1, 2, 3, 4].map((k) => {
  const at = (r, turn) => {
    const angle = (k / 5) * 2 * Math.PI + turn;
    return `${round(88 + r * Math.cos(angle))} ${round(46.5 + r * Math.sin(angle))}`;
  };
  return `M${at(4.5, 0)}Q${at(12, -0.05)} ${at(18, 0.75)}`;
});

// Three feature maps, one above the other, seen from a corner
const layers = [18, 50, 82];
const diamond = (y, w, h) => `M60 ${round(y - h)}l${round(w)} ${round(h)}l${round(-w)} ${round(h)}l${round(-w)} ${round(-h)}z`;

const figures = {
  // a video camera, and the person and object reconstructed from what it sees
  "v2d-challenge": {
    main: [box(4, 13, 86, 74, 11), "M90 43l21 -14a2.4 2.4 0 0 1 3.8 2v38a2.4 2.4 0 0 1 -3.8 2l-21 -14"],
    accent: [
      circle(34, 24, 4.6), "M33 28.5l-1.5 6.5",
      ...pose.map((bones) => `M${bones.join("L")}`),
      ...[...new Set(pose.flat().map(String))].map((joint) => dot(...joint.split(",").map(Number), 1.2)),
      "M62.5 31.5l12.5 6.5v13.5l-12.5 6.5l-12.5 -6.5v-13.5z", "M50 38l12.5 6.5l12.5 -6.5", "M62.5 44.5v13.5",
    ],
  },
  // a chip that sees
  "cosmos-edge-vlm": {
    main: [
      box(27, 17, 66, 66, 9),
      ...[-17, 0, 17].flatMap((p) => [`M${60 + p} 17v-12`, `M${60 + p} 83v12`, `M27 ${50 + p}h-12`, `M93 ${50 + p}h12`]),
      "M37 50a29 29 0 0 1 46 0a29 29 0 0 1 -46 0z",
    ],
    accent: [circle(60, 50, 6.5)],
  },
  // a book opened on world models
  "reading-club": {
    main: [
      "M60 94c0 -5 -5 -8 -11 -8h-41v-34h32c12 0 20 6 20 14",
      "M60 94c0 -5 5 -8 11 -8h41v-34h-32c-12 0 -20 6 -20 14",
      "M60 66v28",
    ],
    accent: [circle(60, 25, 20), "M60 5a31.5 31.5 0 0 0 0 40a31.5 31.5 0 0 0 0 -40", "M40 25h40"],
  },
  // a robot's attention on one person among several
  "cosmos-egocentric": {
    main: [
      circle(60, 34, 10.5), "M36 86v-3a24 24 0 0 1 48 0v3",
      circle(24, 44, 8), "M6 86v-4a18 18 0 0 1 27 -15.6",
      circle(96, 44, 8), "M114 86v-4a18 18 0 0 0 -27 -15.6",
    ],
    accent: focus(60, 34, 20, 12, 5),
  },
  // a video call with an AI voice
  "inflection-livekit": {
    main: [
      "M69 81h-53a9 9 0 0 1 -9 -9v-54a9 9 0 0 1 9 -9h88a9 9 0 0 1 9 9v28",
      circle(46, 33, 10.5), "M24 71v-1a22 22 0 0 1 44 0v1",
      box(76, 53, 40, 38, 8),
    ],
    accent: [[84, 3.5], [90, 9], [96, 13], [102, 7.5], [108, 3.5]].map(([x, h]) => `M${x} ${72 - h}v${2 * h}`),
  },
  // the universal access sign written as code
  "accessible-codegen": {
    main: ["M34 12l-29 38l29 38", "M86 12l29 38l-29 38"],
    accent: [circle(60, 50, 26), dot(60, 36, 2.4), "M45.5 43.5l14.5 3.5l14.5 -3.5", "M60 47v9", "M52 69.5l8 -13.5l8 13.5"],
  },
  // a graphics card running generated code
  "cuda-codegen": {
    main: [
      "M2 13h6v74", "M8 20h97a9 9 0 0 1 9 9v35a9 9 0 0 1 -9 9h-97", "M26 73v10h34v-10", "M68 73v10h16v-10",
      circle(88, 46.5, 18), circle(88, 46.5, 4.5), ...blades,
    ],
    accent: ["M30 35.5l-10 11l10 11", "M48 35.5l10 11l-10 11", "M43 32.5l-8 28"],
  },
  // a city hall, approved
  compllama: {
    main: ["M60 6l45 22v6h-90v-6z", "M24 44v30", "M37 44v30", "M83 44v30", "M96 44v30", "M14 83h92", "M6 93h108"],
    accent: ["M46 59l10 11l19 -23"],
  },
  // a car ahead, between its lane lines
  "lane-simulation": {
    main: [
      "M44 45l4.6 -10.4a4.5 4.5 0 0 1 4.1 -2.6h14.6a4.5 4.5 0 0 1 4.1 2.6l4.6 10.4",
      box(37, 45, 46, 20, 5), "M37 53h46",
      "M42 65v4.5a2 2 0 0 0 2 2h4a2 2 0 0 0 2 -2v-4.5", "M70 65v4.5a2 2 0 0 0 2 2h4a2 2 0 0 0 2 -2v-4.5",
    ],
    accent: ["M50 8l-5 9.5", "M40 27l-7 13.5", "M27 52l-21 40", "M70 8l44 84"],
  },
  // feature maps, each filtered by a kernel of its own
  "depthwise-conv": {
    main: layers.map((y) => diamond(y, 46, 14)),
    thin: layers.flatMap((y) => [1, 2].flatMap((k) => [-1, 1].map((side) =>
      `M${round(60 + (side * 46 * k) / 3)} ${round(y - 14 + (14 * k) / 3)}l${-46 * side} 14`
    ))),
    accent: layers.map((y) => diamond(y, 46 / 3, 14 / 3)),
  },
};

// Plain code brackets, until a new project gets a figure of its own
const fallback = { main: ["M34 12l-29 38l29 38", "M86 12l29 38l-29 38"], accent: ["M70 16l-20 68"] };

export const figureFor = (id) => figures[id] ?? fallback;
