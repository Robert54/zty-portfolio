import { useFBO } from "@react-three/drei";
import { useFrame, useThree, extend, createPortal } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

import SimulationMaterial from "./SimulationMaterial";

import vertexShader from "./vertexShader";
import fragmentShader from "./fragmentShader";

extend({ SimulationMaterial });

// Full-screen quad for the simulation pass
const positions = new Float32Array([
  -1, -1, 0, 1, -1, 0, 1, 1, 0,
  -1, -1, 0, 1, 1, 0, -1, 1, 0
]);

const uvs = new Float32Array([
  0, 0, 1, 0, 1, 1,
  0, 0, 1, 1, 0, 1
]);

// Particle positions live in float textures, one texel per particle
const bufferSettings = {
  minFilter: THREE.NearestFilter,
  magFilter: THREE.NearestFilter,
  format: THREE.RGBAFormat,
  stencilBuffer: false,
  depthBuffer: false,
  type: THREE.FloatType,
};

const FBOParticles = ({
  color,
  position = [0, 0, 0],
  timeOffset = 0,
  seed = 0,
  count = 100000,
  scale = 1,
  opacity = 1,
  visible = true,
  // Chapter figures (one DataTexture per chapter in the tour, see stages.js), or none to only swirl
  figures = null,
  // Shared with the chapter tour (see ChapterTour in App.jsx): index of the figure to form (-1 for
  // none), figure (Matrix4, figure space -> world), free, drift and catchUp (simulation shortcuts),
  // and clear/feather (page text the figures must not draw through, in clip space)
  tour = null,
  spread = 1,
  settledSize = 1,
  settledOpacity = 1,
  fadedOpacity = 1,
  twinkle = 0,
  clearDim = 1,
}) => {
  const size = Math.ceil(Math.sqrt(count));

  const group = useRef(null);
  const points = useRef(null);
  const simulationMaterialRef = useRef(null);

  // Off-screen scene for the simulation pass; built once, not on every render
  const scene = useMemo(() => new THREE.Scene(), []);
  const camera = useMemo(() => {
    const orthoCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 10);
    orthoCamera.position.z = 1;
    return orthoCamera;
  }, []);

  // Two position buffers: each frame reads the last positions from one and writes the next to
  // the other, so particles carry their positions over and glide between shapes.
  const bufferA = useFBO(size, size, bufferSettings);
  const bufferB = useFBO(size, size, bufferSettings);
  const frame = useRef(0);
  const toGroup = useMemo(() => new THREE.Matrix4(), []);

  // New, empty buffers (new targets, or the GPU context lost and restored) restart the particles
  // on the swirl instead of at the origin.
  const gl = useThree((state) => state.gl);
  useEffect(() => {
    frame.current = 0;
  }, [bufferA, bufferB]);
  useEffect(() => {
    const canvas = gl.domElement;
    const restart = () => {
      frame.current = 0;
    };
    canvas.addEventListener("webglcontextrestored", restart);
    return () => canvas.removeEventListener("webglcontextrestored", restart);
  }, [gl]);

  // Each particle reads its own texel: texel centers, row by row
  const particlesPosition = useMemo(() => {
    const length = size * size;
    const particles = new Float32Array(length * 3);
    for (let i = 0; i < length; i++) {
      let i3 = i * 3;
      particles[i3 + 0] = ((i % size) + 0.5) / size;
      particles[i3 + 1] = (Math.floor(i / size) + 0.5) / size;
      particles[i3 + 2] = 0;
    }
    return particles;
  }, [size]);

  const uniforms = useMemo(() => ({
    uPositions: { value: null },
    uColor: { value: new THREE.Color(color) },
    uTime: { value: 0 },
    uSeed: { value: seed },
    uFrequency: { value: 0.3 },
    uAmplitude: { value: 0.3 * scale },
    uMaxDistance: { value: 0.4 * scale },
    uSize: { value: 20 * scale },
    uScale: { value: scale },
    uOpacity: { value: opacity },
    uSettledSize: { value: settledSize },
    uSettledOpacity: { value: settledOpacity },
    uFadedOpacity: { value: fadedOpacity },
    uTwinkle: { value: twinkle },
    uClear: { value: Array.from({ length: 8 }, () => new THREE.Vector4()) },
    uClearCount: { value: 0 },
    uClearFeather: { value: new THREE.Vector2() },
    uClearDim: { value: clearDim },
  }), [color, seed, scale, opacity, settledSize, settledOpacity, fadedOpacity, twinkle, clearDim]);

  useFrame((state, delta) => {
    const { gl, clock } = state;
    const elapsedTime = clock.elapsedTime + timeOffset;
    const simulation = simulationMaterialRef.current;
    if (!simulation) return;

    const read = frame.current % 2 === 0 ? bufferB : bufferA;
    const write = frame.current % 2 === 0 ? bufferA : bufferB;
    const u = simulation.uniforms;
    u.uTime.value = elapsedTime;
    // a long pause (a hidden tab) resumes where it left off instead of jumping; the same cap as
    // the chapter tour's clock, so figures keep pace with it on slow devices
    u.uDelta.value = Math.min(delta, 0.1);
    u.uInit.value = frame.current === 0 ? 1 : 0;
    u.uState.value = read.texture;
    u.uSpread.value = spread;
    u.uFree.value = tour ? (tour.current.free ? 1 : 0) : 1;
    u.uDrift.value = tour?.current.drift ? 1 : 0;
    u.uCatch.value = tour?.current.catchUp ?? 0;

    const index = tour?.current.index ?? -1;
    if (figures && figures[index] && group.current) {
      u.uTarget.value = figures[index];
      u.uShape.value = 1;
      // figure space -> world -> this group's own space
      group.current.updateMatrixWorld();
      toGroup.copy(group.current.matrixWorld).invert();
      u.uFigure.value.multiplyMatrices(toGroup, tour.current.figure);
    } else {
      u.uShape.value = 0;
    }

    gl.setRenderTarget(write);
    gl.clear();
    gl.render(scene, camera);
    gl.setRenderTarget(null);
    frame.current += 1;

    if (points.current && points.current.material instanceof THREE.ShaderMaterial) {
      const p = points.current.material.uniforms;
      p.uPositions.value = write.texture;
      p.uTime.value = elapsedTime;
      const clear = tour?.current.clear ?? [];
      p.uClearCount.value = Math.min(clear.length, p.uClear.value.length);
      for (let i = 0; i < p.uClearCount.value; i++) p.uClear.value[i].fromArray(clear[i]);
      if (tour) p.uClearFeather.value.copy(tour.current.feather);
    }
  });

  return (
    <group ref={group} position={position} scale={scale} visible={visible}>
      {createPortal(
        <mesh>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              count={positions.length / 3}
              array={positions}
              itemSize={3}
            />
            <bufferAttribute
              attach="attributes-uv"
              count={uvs.length / 2}
              array={uvs}
              itemSize={2}
            />
          </bufferGeometry>
          <simulationMaterial ref={simulationMaterialRef} args={[size]} />
        </mesh>,
        scene
      )}
      {/* the particles' real positions come from the simulation texture, so never cull by the geometry */}
      <points ref={points} frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={particlesPosition.length / 3}
            array={particlesPosition}
            itemSize={3}
          />
        </bufferGeometry>
        <shaderMaterial
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          fragmentShader={fragmentShader}
          vertexShader={vertexShader}
          uniforms={uniforms}
          transparent={true}
        />
      </points>
    </group>
  );
};

export default FBOParticles;
