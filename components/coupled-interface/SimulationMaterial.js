import simulationVertexShader from './simulationVertexShader';
import simulationFragmentShader from './simulationFragmentShader';
import * as THREE from "three";

// Random points in a ball of radius 2, one per particle: where each particle's swirl starts.
const getRandomData = (width, height) => {
  // We need to create a vec4 since we're passing the positions to the fragment shader
  // Data textures need to have 4 components: R, G, B, and A
  const count = width * height;
  const data = new Float32Array(count * 4);

  for (let i = 0; i < count; i++) {
    const stride = i * 4;

    const distance = Math.sqrt(Math.random()) * 2.0;
    const theta = THREE.MathUtils.randFloatSpread(360);
    const phi = THREE.MathUtils.randFloatSpread(360);

    data[stride] = distance * Math.sin(theta) * Math.cos(phi);
    data[stride + 1] = distance * Math.sin(theta) * Math.sin(phi);
    data[stride + 2] = distance * Math.cos(theta);
    data[stride + 3] = 1.0; // This value will not have any impact
  }

  return data;
};

class SimulationMaterial extends THREE.ShaderMaterial {
  constructor(size) {
    const positionsTexture = new THREE.DataTexture(
      getRandomData(size, size),
      size,
      size,
      THREE.RGBAFormat,
      THREE.FloatType
    );
    positionsTexture.needsUpdate = true;

    const simulationUniforms = {
      positions: { value: positionsTexture },
      uState: { value: null },
      uTarget: { value: null },
      uFigure: { value: new THREE.Matrix4() },
      uFrequency: { value: 0.25 },
      uTime: { value: 0 },
      uDelta: { value: 0 },
      uShape: { value: 0 },
      uSpread: { value: 1 },
      uInit: { value: 1 },
      uFree: { value: 1 },
      uDrift: { value: 0 },
      uCatch: { value: 0 },
    };

    super({
      uniforms: simulationUniforms,
      vertexShader: simulationVertexShader,
      fragmentShader: simulationFragmentShader,
    });
    this.positionsTexture = positionsTexture;
  }

  dispose() {
    this.positionsTexture.dispose();
    super.dispose();
  }
}

export default SimulationMaterial;
