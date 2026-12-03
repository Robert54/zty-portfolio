const fragmentShader = `
  uniform vec3 uColor;
  uniform float uOpacity;
  uniform float uTime;
  uniform float uSettledOpacity; // brightness factor for particles settled into a figure
  uniform float uFadedOpacity;   // brightness factor for particles left out while a figure shows
  uniform float uTwinkle;        // how much settled particles flicker, like status lights
  uniform float uClearDim;       // brightness of settled particles behind page text

  varying float vSettled;
  varying float vFaded;
  varying float vSeed;
  varying float vBehindText;

  void main() {
    float distanceToCenter = length(gl_PointCoord - 0.5);
    float strength = 1.0 - smoothstep(0.0, 0.5, distanceToCenter);

    // Slightly enhance the particle core
    strength = pow(strength, 1.5);

    strength *= mix(1.0, uSettledOpacity, vSettled) * mix(1.0, uFadedOpacity, vFaded);
    strength *= 1.0 + vSettled * uTwinkle * sin(uTime * 3.0 + vSeed * 40.0);
    strength *= mix(1.0, uClearDim, vBehindText * vSettled);

    vec3 color = uColor * strength;

    // Use the new uOpacity uniform, but ensure it doesn't make particles disappear
    float alpha = strength * max(uOpacity, 0.5);

    gl_FragColor = vec4(color, alpha);
  }
`;

export default fragmentShader;
