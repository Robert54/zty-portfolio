import glslCurlNoise from './glslCurlNoise';

// One step of the particle simulation; each texel is one particle.
// Particles swirl freely, as before. While a chapter figure shows, the particles picked for it
// fly into the figure, and the rest move a little outward to make room. Positions carry over
// from frame to frame, so any change of figure (or a visitor pointing at another chapter)
// turns into a smooth flight from wherever the particles are.
const fragmentShader = `
uniform sampler2D positions;  // fixed random starting points of the free swirl
uniform sampler2D uState;     // last frame: position (xyz) and figure state (w, see the end)
uniform sampler2D uTarget;    // chapter figure: point in figure space (xyz), 1 if this particle is in it (w)
uniform mat4 uFigure;         // figure space -> this particle group's space
uniform float uTime;
uniform float uDelta;         // seconds since the last frame
uniform float uFrequency;
uniform float uShape;         // 1 while a figure shows, 0 for the free swirl
uniform float uSpread;        // how far the particles left out of a figure move outward
uniform float uInit;          // 1 on the first frame (and after a lost GPU context): start on the swirl
uniform float uFree;          // 1 while every particle is back on the swirl: just follow it (cheapest)
uniform float uDrift;         // 1 while particles are still flying after a change of figure
uniform float uCatch;         // 0..1 at the end of a free-swirl rest, before the switch to uFree

varying vec2 vUv;

${glslCurlNoise}

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
}

void main() {
  // the free swirl (the same motion as before; both curl samples were always equal)
  vec3 start = texture2D(positions, vUv).rgb;
  vec3 pos = curlNoise(start * uFrequency + uTime * 0.1);
  vec3 curlPos = pos + curlNoise(pos * uFrequency * 2.0) * 0.5;
  vec3 swirl = mix(pos, curlPos, sin(uTime));

  if (uInit > 0.5 || uFree > 0.5) {
    gl_FragColor = vec4(swirl, 0.0);
    return;
  }

  vec4 last = texture2D(uState, vUv);
  vec4 target = texture2D(uTarget, vUv);
  float r = hash(vUv);
  float inFigure = target.w * uShape;

  // a faint shimmer keeps a finished figure alive
  vec3 shimmer = 0.008 * vec3(sin(uTime * 1.3 + r * 40.0), sin(uTime * 1.7 + r * 73.0), sin(uTime * 1.1 + r * 19.0));
  vec3 figure = (uFigure * vec4(target.xyz + shimmer, 1.0)).xyz;
  vec3 goal = mix(swirl * mix(1.0, uSpread, uShape), figure, inFigure);

  // Ease toward the goal at a capped speed. Particles bound for a figure ease in slowly and each
  // at its own pace, so they arrive as a stream; free particles hold tight to the swirl.
  vec3 p = last.xyz;
  vec3 toGoal = goal - p;
  float d = length(toGoal);
  float rate = mix(30.0, mix(2.5, 5.0, r), inFigure);
  float speed = mix(1.6, 3.2, fract(r * 7.31));
  float move = min(d * (1.0 - exp(-rate * uDelta)), speed * uDelta);
  if (d > 0.00001) p += toGoal / d * move;
  // drift sideways while far from the goal, so the flight paths curve
  if (uDrift > 0.5) p += curlNoise(p * 1.3 + uTime * 0.2) * min(d, 1.0) * 0.9 * uDelta;
  // The speed cap lets free particles fall behind where the swirl moves fast. Near the end of a
  // rest, pull them onto it, gently at first and tightly at the end, so the switch to the plain
  // swirl (uFree) moves nothing.
  p = mix(p, swirl, (1.0 - inFigure) * (1.0 - exp(-120.0 * uCatch * uCatch * uDelta)));

  // w, one eased number: above 0, how settled into the figure (0..1); below 0, how far a particle
  // left out of the figure has faded back. Easing the signed value means a particle always passes
  // through its plain look between the two, so sizes and brightness never jump.
  float goalW = inFigure > 0.5 ? 1.0 - smoothstep(0.03, 0.35, d) : -(1.0 - target.w) * uShape;
  gl_FragColor = vec4(p, mix(last.w, goalW, 1.0 - exp(-4.0 * uDelta)));
}
`;

export default fragmentShader;
