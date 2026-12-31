import { Suspense, useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrollSmoother } from "gsap/ScrollSmoother";
import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import * as THREE from "three";
import Wipe from "../Wipe";
import { createWipe } from "../animations";
import { caseStudies } from "../data";
import sectionIcon from "../assets/images/sectionIcon.svg";
import column from "../assets/3dAssets/Corinth Column 01.png?w=1080&format=webp&lossless=true";

const covers = Object.values(caseStudies)
  .filter((study) => study.cover)
  .map((study) => study.cover.img.src);

const arc = (Math.PI * 4) / 15;
const tileHeight = 2 * 2.4 * Math.sin(arc / 2) * 0.78;

const tiles = Array.from({ length: 12 }, (_, i) => {
  const radius = 5 - i / 11;
  const positions = [];
  const uvs = [];
  const indices = [];
  for (let s = 0; s <= 24; s++) {
    const theta = -arc / 2 + arc * (s / 24);
    positions.push(
      Math.sin(theta) * radius,
      tileHeight / 2,
      Math.cos(theta) * radius,
      Math.sin(theta) * radius,
      -tileHeight / 2,
      Math.cos(theta) * radius,
    );
    uvs.push(s / 24, 1, s / 24, 0);
    if (s < 24)
      indices.push(
        s * 2,
        s * 2 + 1,
        s * 2 + 2,
        s * 2 + 1,
        s * 2 + 3,
        s * 2 + 2,
      );
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(positions, 3),
  );
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  return { geometry, y: 4.8 - i * 0.875, rotation: (i * Math.PI) / 3 };
});

const vertexShader = `
  varying vec2 vUv;
  varying vec3 vWorldPosition;

  void main() {
    vUv = uv;
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPosition = worldPosition.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const fragmentShader = `
  uniform sampler2D uMap;
  uniform vec3 uCameraPosition;
  uniform float uHeight;
  varying vec2 vUv;
  varying vec3 vWorldPosition;

  void main() {
    vec3 color = texture2D(uMap, vUv).rgb;
    float edge = mix(0.78, 1.0, 1.0 - smoothstep(0.34, 0.86, length(vUv - 0.5)));
    float depth = mix(0.48, 1.0, 1.0 - smoothstep(10.0, 16.0, distance(vWorldPosition, uCameraPosition)));
    color = mix(vec3(dot(color, vec3(0.299, 0.587, 0.114)) * 0.9), color, depth) * edge * depth;
    float fade = smoothstep(0.0, 0.15, gl_FragCoord.y / uHeight) * smoothstep(1.0, 0.85, gl_FragCoord.y / uHeight);
    gl_FragColor = vec4(mix(vec3(0.031), color, fade), 1.0);
  }
`;

const columnFragmentShader = `
  uniform sampler2D uMap;
  varying vec2 vUv;

  void main() {
    gl_FragColor = texture2D(uMap, vUv);
  }
`;

function Spiral() {
  const textures = useLoader(THREE.TextureLoader, covers);
  const columnTexture = useLoader(THREE.TextureLoader, column);
  const camera = useThree((state) => state.camera);
  const height = useThree((state) => state.size.height * state.viewport.dpr);
  const spiral = useRef(null);
  const last = useRef(null);
  const spin = useRef(0);

  useFrame((state) => {
    const scroll = ScrollSmoother.get()?.scrollTop() ?? scrollY;
    spin.current =
      spin.current * 0.9 + (scroll - (last.current ?? scroll)) * 0.0006;
    last.current = scroll;
    spiral.current.rotation.y += 0.0005 + spin.current;
    spiral.current.rotation.x +=
      (state.pointer.y * -0.1 - spiral.current.rotation.x) * 0.075;
    spiral.current.rotation.z +=
      (state.pointer.x * 0.05 - spiral.current.rotation.z) * 0.075;
  });

  return (
    <>
      <group ref={spiral}>
        {tiles.map(({ geometry, y, rotation }, i) => (
          <mesh
            key={i}
            geometry={geometry}
            position-y={y}
            rotation-y={rotation}
          >
            <shaderMaterial
              vertexShader={vertexShader}
              fragmentShader={fragmentShader}
              side={THREE.DoubleSide}
              uniforms={{
                uMap: { value: textures[i % textures.length] },
                uCameraPosition: { value: camera.position },
                uHeight: { value: height },
              }}
            />
          </mesh>
        ))}
      </group>
      <mesh position-y={1}>
        <planeGeometry args={[5.96, 10.6]} />
        <shaderMaterial
          vertexShader={vertexShader}
          fragmentShader={columnFragmentShader}
          transparent
          depthWrite={false}
          uniforms={{
            uMap: { value: columnTexture },
          }}
        />
      </mesh>
    </>
  );
}

export function Works() {
  const section = useRef(null);

  useGSAP(
    () => {
      gsap.to(".spin", {
        rotation: 360,
        duration: 8,
        ease: "none",
        repeat: -1,
      });
      const wipe = createWipe(
        gsap.utils.toArray(".wipe", section.current),
      ).pause();
      ScrollTrigger.create({
        trigger: section.current,
        start: innerWidth < 768 ? "top 95%" : "top 80%",
        once: true,
        onEnter: () => wipe.play(),
      });
    },
    { scope: section },
  );

  return (
    <section ref={section} className="py-10 md:py-22">
      <Wipe className="relative mx-auto w-fit">
        <p className="flex items-center gap-1.75 font-helvetica text-[0.875rem] font-medium leading-none tracking-[-0.04em] text-white md:gap-2.25 md:tracking-[-0.05em] md:text-[1rem] 2xl:text-[1.25rem]">
          <img src={sectionIcon} alt="" className="size-4 md:size-5.5 spin" />
          <span className="pt-0.5 md:pt-[0.1875rem]">MY WORKS</span>
        </p>
      </Wipe>
      <div className="h-svh">
        <Canvas
          camera={{ fov: 45, position: [0, 0, innerWidth < 768 ? 15 : 12] }}
        >
          <Suspense fallback={null}>
            <Spiral />
          </Suspense>
        </Canvas>
      </div>
    </section>
  );
}

export default Works;
