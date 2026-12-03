const vertexShader = `
  uniform sampler2D uPositions;
  uniform float uTime;
  uniform float uSize;
  uniform float uSettledSize;   // size factor for particles settled into a chapter figure
  // Page text the figures must not draw through (rectangles in clip space: min x, min y, max x,
  // max y). Settled figure particles behind them dim, so the text stays easy to read.
  uniform vec4 uClear[8];
  uniform float uClearCount;
  uniform vec2 uClearFeather;   // soft edge, in clip space units

  varying float vSettled;
  varying float vFaded;
  varying float vSeed;
  varying float vBehindText;

  void main() {
    // position.xy is this particle's texel in the simulation output; w > 0: settled into a figure,
    // w < 0: left out of the figure that shows
    vec4 data = texture2D(uPositions, position.xy);
    float settled = max(data.w, 0.0);
    vec3 pos = data.xyz;

    vec4 modelPosition = modelMatrix * vec4(pos, 1.0);
    vec4 viewPosition = viewMatrix * modelPosition;
    vec4 projectedPosition = projectionMatrix * viewPosition;

    gl_Position = projectedPosition;

    // Use the new uSize uniform, but keep the original logic
    float size = uSize;

    // Keep the original size variation
    size += sin(uTime * 0.5 + pos.x * 10.0) * 1.5;
    size += cos(uTime * 0.5 + pos.y * 10.0) * 1.5;

    // finer points once a particle sits in a figure, so its lines stay crisp
    size *= mix(1.0, uSettledSize, settled);

    // Size attenuation
    size *= (1.0 / -viewPosition.z);

    gl_PointSize = size;

    vSettled = settled;
    vFaded = max(-data.w, 0.0);
    vSeed = fract(sin(dot(position.xy, vec2(12.9898, 78.233))) * 43758.5453);

    vBehindText = 0.0;
    if (settled > 0.0) {
      vec2 at = projectedPosition.xy / projectedPosition.w;
      for (int i = 0; i < 8; i++) {
        if (float(i) >= uClearCount) break;
        vec4 box = uClear[i];
        vec2 inLow = smoothstep(box.xy - uClearFeather, box.xy, at);
        vec2 inHigh = 1.0 - smoothstep(box.zw, box.zw + uClearFeather, at);
        vBehindText = max(vBehindText, inLow.x * inLow.y * inHigh.x * inHigh.y);
      }
    }
  }

`;

export default vertexShader;
