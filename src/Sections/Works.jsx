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
    logo: study.logo,
    label: study.label ?? study.name,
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

  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = `
  uniform sampler2D uMap;
  uniform sampler2D uMedia;
  uniform sampler2D uCorner;
  uniform float uHeight;
  uniform float uZoom;
  varying vec2 vUv;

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
    vec2 uv = p / size * 0.5 / uZoom + 0.5;
    vec2 media = max(vec2(textureSize(uMedia, 0)), 1.0);
    float scale = (media.x / media.y) / (size.x / size.y);
    uv = scale > 1.0 ? vec2(0.5 + (uv.x - 0.5) / scale, uv.y) : vec2(uv.x, 0.5 + (uv.y - 0.5) * scale);
    color *= mix(0.45, 1.0, smoothstep(0.0, 0.06, box));
    color = mix(texture2D(uMedia, uv).rgb, color, smoothstep(-0.002, 0.002, box));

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
    gl_FragColor = vec4(mix(vec3(0.031), color.rgb, smoothstep(0.0, 0.3, gl_FragCoord.y / uHeight)), color.a);
  }
`;

function Spiral({ media, hovered, onHover }) {
  const covers = useLoader(THREE.TextureLoader, studies.map((study) => study.cover));
  const cornerTexture = useLoader(THREE.TextureLoader, corner);
  const columnTexture = useLoader(THREE.TextureLoader, column);
  const height = useThree((state) => state.size.height * state.viewport.dpr);
  const spiral = useRef(null);
  const meshes = useRef([]);
  const [speed] = useState({ value: 1 });
  const [zoom] = useState(() => tiles.map(() => ({ value: 1 })));

  useGSAP(() => {
    gsap.to(speed, { value: hovered === null ? 1 : 0, duration: 0.6, ease: "power2.out" });
    zoom.forEach((uniform, i) => gsap.to(uniform, { value: i === hovered ? 1.12 : 1, duration: 0.6, ease: "power2.out" }));
  }, [hovered]);

  useFrame((state, delta) => {
    spiral.current.rotation.y += delta * 0.12 * speed.value;
    tiles.forEach(({ radius, y, rotation }, i) => {
      meshes.current[i].position.y = y - Math.sin(spiral.current.rotation.y + rotation) * radius * 0.26;
    });
    state.events.update();
  });

  return (
    <>
      <group ref={spiral}>
        {tiles.map(({ geometry, rotation }, i) => (
          <mesh
            key={i}
            ref={(mesh) => (meshes.current[i] = mesh)}
            geometry={geometry}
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
                uHeight: { value: height },
                uZoom: zoom[i],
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
  const [hovered, setHovered] = useState(null);
  const [media] = useState(() =>
    studies.map(({ video, banner }) =>
      video ? new THREE.VideoTexture(Object.assign(document.createElement("video"), { src: video, muted: true, loop: true, playsInline: true, preload: "none" })) : new THREE.TextureLoader().load(banner),
    ),
  );

  useGSAP(() => {
    const shown = hovered === null ? -1 : hovered % studies.length;
    gsap.to(".label", { autoAlpha: (i) => (i === shown ? 1 : 0), y: (i) => (i === shown ? 0 : 16), duration: 0.4, ease: "power2.out" });
  }, { dependencies: [hovered], scope: section });

  useGSAP(
    () => {
      gsap.set(".label", { autoAlpha: 0, y: 16 });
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
      <h2 className="mt-8.75 hidden text-center font-helvetica text-[3rem] font-normal leading-[1.1] tracking-[-0.04em] text-white md:block 2xl:text-[3.75rem]">
        <Wipe delay={0.05} className="relative mx-auto w-fit">
          <span>Helping brands find their</span>
        </Wipe>
        <Wipe delay={0.11} className="relative mx-auto w-fit">
          <span>voice</span>
        </Wipe>
      </h2>
      <h2 className="mt-[1.03125rem] text-center font-helvetica text-[2rem] font-normal leading-[1.1] tracking-[-0.04em] text-white md:hidden">
        <Wipe delay={0.05} className="relative mx-auto w-fit">
          <span>Helping brands find</span>
        </Wipe>
        <Wipe delay={0.11} className="relative mx-auto w-fit">
          <span>their voice</span>
        </Wipe>
      </h2>
      <a
        href={hovered === null || innerWidth < 768 ? undefined : studies[hovered % studies.length].href}
        className={`relative block h-svh overflow-clip ${hovered === null ? "" : "cursor-pointer"}`}
      >
        <Canvas
          camera={{ fov: 45, position: [0, 0, innerWidth < 768 ? 15 : 12] }}
        >
          <Suspense fallback={null}>
            <Spiral media={media} hovered={hovered} onHover={setHovered} />
          </Suspense>
        </Canvas>
        {studies.map(({ href, logo, label }) => (
          <p key={href} className="label pointer-events-none invisible absolute bottom-26 left-1/2 hidden -translate-x-1/2 items-center gap-2.5 rounded-full border border-white/7 bg-[#0d0d0d] p-1.75 pr-2.5 shadow-lg shadow-black/60 md:flex">
            <span className="flex size-11.5 items-center justify-center rounded-full bg-[#e85626] shadow-button">
              <img src={logo} alt="" className="size-5 object-contain" />
            </span>
            <span className="whitespace-nowrap pt-1.25 font-helvetica text-[1.3125rem] leading-none tracking-[-0.03em] text-white">{label}</span>
            <svg viewBox="0 0 24 24" className="ml-2 size-6 rounded-full bg-[#6d6d6d] p-1.5 stroke-white stroke-3 fill-none">
              <path d="M4 12h16M13 5l7 7-7 7" />
            </svg>
          </p>
        ))}
      </a>
    </section>
  );
}

export default Works;
