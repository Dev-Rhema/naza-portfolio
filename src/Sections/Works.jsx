import { Suspense, useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import * as THREE from "three";
import Wipe from "../Wipe";
import { createWipe } from "../animations";
import { caseStudies } from "../data";
import sectionIcon from "../assets/images/sectionIcon.svg";
import corner from "../assets/images/corner.webp";
import column from "../assets/3dAssets/Corinth Column 01.png?w=1080&format=webp&lossless=true";

const studies = Object.entries(caseStudies)
  .filter(([, study]) => study.cover)
  .map(([slug, study]) => ({
    href: `/works/${slug}`,
    cover: study.cover.img.src,
    video: (study.recordingVideo ?? study.video)?.src,
    banner: study.banner.img.src,
  }));

const arc = Math.PI / 5;
const tiles = Array.from({ length: 12 }, (_, i) => {
  const radius = 5 - i / 11;
  return {
    radius,
    geometry: new THREE.CylinderGeometry(radius, radius, (radius * arc * 960) / 1232, 32, 1, true, -arc / 2, arc),
    y: 3.85 - i * 0.7,
    rotation: (i * Math.PI) / 3,
  };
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
  uniform sampler2D uMedia;
  uniform sampler2D uCorner;
  uniform vec3 uCameraPosition;
  uniform float uHeight;
  varying vec2 vUv;
  varying vec3 vWorldPosition;

  void main() {
    float aspect = 1232.0 / 960.0;
    vec2 p = vec2((vUv.x - 0.5) * aspect, vUv.y - 0.5);
    vec3 color = texture2D(uMap, vUv).rgb;

    vec2 corner = vec2(aspect * 0.5 - abs(p.x), 0.5 - abs(p.y)) / 0.22;
    vec4 ornament = texture2D(uCorner, vec2(corner.x, 1.0 - corner.y));
    color = mix(color, ornament.rgb, ornament.a * step(max(corner.x, corner.y), 1.0));

    vec2 size = vec2(0.4375 * aspect, 0.4375 * aspect * 566.0 / 1120.0);
    vec2 q = abs(p) - size + 0.02;
    float box = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - 0.02;
    vec2 uv = p / size * 0.5 + 0.5;
    vec2 media = max(vec2(textureSize(uMedia, 0)), 1.0);
    float scale = (media.x / media.y) / (size.x / size.y);
    uv = scale > 1.0 ? vec2(0.5 + (uv.x - 0.5) / scale, uv.y) : vec2(uv.x, 0.5 + (uv.y - 0.5) * scale);
    color *= mix(0.45, 1.0, smoothstep(0.0, 0.06, box));
    color = mix(texture2D(uMedia, uv).rgb, color, smoothstep(-0.002, 0.002, box));

    float depth = mix(0.48, 1.0, 1.0 - smoothstep(10.0, 16.0, distance(vWorldPosition, uCameraPosition)));
    color = mix(vec3(dot(color, vec3(0.299, 0.587, 0.114)) * 0.9), color, depth) * depth;
    float fade = smoothstep(0.0, 0.15, gl_FragCoord.y / uHeight) * smoothstep(1.0, 0.85, gl_FragCoord.y / uHeight);
    gl_FragColor = vec4(mix(vec3(0.031), color, fade), 1.0);
  }
`;

const columnFragmentShader = `
  uniform sampler2D uMap;
  uniform float uHeight;
  varying vec2 vUv;

  void main() {
    vec4 color = texture2D(uMap, vUv);
    gl_FragColor = vec4(color.rgb, color.a * smoothstep(0.0, 0.3, gl_FragCoord.y / uHeight));
  }
`;

function Spiral({ media, hovered, onHover, badgeRef }) {
  const covers = useLoader(THREE.TextureLoader, studies.map((study) => study.cover));
  const cornerTexture = useLoader(THREE.TextureLoader, corner);
  const columnTexture = useLoader(THREE.TextureLoader, column);
  const camera = useThree((state) => state.camera);
  const height = useThree((state) => state.size.height * state.viewport.dpr);
  const spiral = useRef(null);
  const meshes = useRef([]);

  useFrame((state, delta) => {
    spiral.current.rotation.y += delta * 0.12;
    spiral.current.rotation.x +=
      (state.pointer.y * -0.1 - spiral.current.rotation.x) * 0.075;
    spiral.current.rotation.z +=
      (state.pointer.x * 0.05 - spiral.current.rotation.z) * 0.075;
      state.events.update();
    if (hovered !== null) {
      const center = meshes.current[hovered].localToWorld(new THREE.Vector3(0, 0, tiles[hovered].radius)).project(camera);
      gsap.set(badgeRef.current, { x: ((center.x + 1) / 2) * state.size.width, y: ((1 - center.y) / 2) * state.size.height });
    }
});

  return (
    <>
      <group ref={spiral}>
        {tiles.map(({ geometry, y, rotation }, i) => (
          <mesh
            key={i}
            ref={(mesh) => (meshes.current[i] = mesh)}
            geometry={geometry}
            position-y={y}
            rotation-y={rotation}
            onPointerOver={(e) => {
              e.stopPropagation();
              onHover(i);
            }}
            onPointerOut={() => onHover(null)}
            onClick={() => {
              if (innerWidth >= 768) return;
              history.pushState(null, "", studies[i % studies.length].href);
              dispatchEvent(new PopStateEvent("popstate"));
            }}
          >
            <shaderMaterial
              vertexShader={vertexShader}
              fragmentShader={fragmentShader}
              side={THREE.DoubleSide}
              uniforms={{
                uMap: { value: covers[i % studies.length] },
                uMedia: { value: media[i % studies.length] },
                uCorner: { value: cornerTexture },
                uCameraPosition: { value: camera.position },
                uHeight: { value: height },
              }}
            />
          </mesh>
        ))}
      </group>
      <mesh position-y={-7} onPointerOver={(e) => e.stopPropagation()}>
        <planeGeometry args={[20.26, 36.04]} />
        <shaderMaterial
          vertexShader={vertexShader}
          fragmentShader={columnFragmentShader}
          transparent
          depthWrite={false}
          uniforms={{
            uMap: { value: columnTexture },
            uHeight: { value: height },
          }}
        />
      </mesh>
    </>
  );
}

export function Works() {
  const section = useRef(null);
  const badge = useRef(null);
  const [hovered, setHovered] = useState(null);
  const [media] = useState(() =>
    studies.map(({ video, banner }) =>
      video ? new THREE.VideoTexture(Object.assign(document.createElement("video"), { src: video, muted: true, loop: true, playsInline: true, preload: "none" })) : new THREE.TextureLoader().load(banner),
    ),
  );

  useGSAP(() => {
    gsap.to(badge.current, { scale: hovered === null ? 0 : 1, duration: 0.5, ease: "power3.out" });
  }, [hovered]);

  useGSAP(
    () => {
      gsap.set(badge.current, { xPercent: -50, yPercent: -50, scale: 0 });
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
      const play = (active) => media.forEach(({ image }) => image.play && (active ? image.play().catch(() => {}) : image.pause()));
      ScrollTrigger.create({
        trigger: section.current,
        start: "top bottom",
        end: "bottom top",
        onToggle: (self) => play(self.isActive),
        onRefresh: (self) => play(self.isActive),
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
      <a
        href={hovered === null || innerWidth < 768 ? undefined : studies[hovered % studies.length].href}
        className={`relative block h-svh overflow-clip ${hovered === null ? "" : "cursor-pointer"}`}
      >
        <Canvas
          camera={{ fov: 45, position: [0, 0, innerWidth < 768 ? 15 : 12] }}
        >
          <Suspense fallback={null}>
            <Spiral media={media} hovered={hovered} onHover={setHovered} badgeRef={badge} />
          </Suspense>
        </Canvas>
        <svg ref={badge} viewBox="0 0 100 100" className="pointer-events-none absolute top-0 left-0 hidden size-16 md:block md:size-28">
          <path id="badge" d="M50 50m-37 0a37 37 0 1 1 74 0a37 37 0 1 1-74 0" className="fill-none" />
          <circle cx="50" cy="50" r="50" className="fill-[#d75f3a]" />
          <text className="fill-white text-[0.625rem] font-medium">
            <textPath href="#badge" textLength="230" lengthAdjust="spacing">
              READ CASESTUDY · READ CASESTUDY ·
            </textPath>
          </text>
        </svg>
      </a>
    </section>
  );
}

export default Works;
