import { Suspense, useRef } from "react";
import { Canvas, useFrame, useLoader } from "@react-three/fiber";
import { ScrollSmoother } from "gsap/ScrollSmoother";
import * as THREE from "three";
import cover from "../assets/images/CaseStudyImages/attentionFactory.png?w=1232&format=webp";
import overviewL from "../assets/images/CaseStudyImages/attentionFactory/overviewL.png?w=1232&format=webp";
import overviewR from "../assets/images/CaseStudyImages/attentionFactory/overviewR.png?w=1232&format=webp";
import problemL from "../assets/images/CaseStudyImages/attentionFactory/problemL.png?w=1232&format=webp";
import problemR from "../assets/images/CaseStudyImages/attentionFactory/problemR.png?w=1232&format=webp";
import impact1 from "../assets/images/CaseStudyImages/attentionFactory/impact1.png?w=1232&format=webp";
import impact2 from "../assets/images/CaseStudyImages/attentionFactory/impact2.png?w=1232&format=webp";

const images = [cover, overviewL, overviewR, problemL, problemR, impact1, impact2, cover, overviewL, overviewR, problemL, problemR, impact1, impact2];

const geometry = new THREE.PlaneGeometry(1, 1, 16, 16);

const total = images.length * 1.95;

const vertexShader = `
  uniform float uScrollSpeed;
  varying vec2 vUv;

  void main() {
    vec3 pos = position;
    vec3 world = (modelMatrix * vec4(position, 1.0)).xyz;
    pos.y += 0.4 * cos(world.x) - 0.4;
    pos.x -= sin(uv.y * 3.141592653) * uScrollSpeed;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
    vUv = uv;
  }
`;

const fragmentShader = `
  uniform sampler2D uTexture;
  varying vec2 vUv;

  void main() {
    gl_FragColor = texture2D(uTexture, vUv);
  }
`;

function Strip({ dragRef }) {
  const textures = useLoader(THREE.TextureLoader, images);
  const meshes = useRef([]);
  const last = useRef(null);
  const target = useRef(0);
  const offset = useRef(0);
  const velocity = useRef(0);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 1 / 30);
    const scroll = ScrollSmoother.get()?.scrollTop() ?? scrollY;
    target.current += dt * -0.25 + (scroll - (last.current ?? scroll)) * 0.0015 + (dragRef.current * state.viewport.width) / state.size.width;
    last.current = scroll;
    dragRef.current = 0;
    velocity.current += ((target.current - offset.current) * 90 - velocity.current * 11) * dt;
    offset.current += velocity.current * dt;
    meshes.current.forEach((mesh, i) => {
      mesh.position.x = ((((i * 1.95 + offset.current + total / 2) % total) + total) % total) - total / 2;
      mesh.material.uniforms.uScrollSpeed.value = -velocity.current / 60;
    });
  });

  return (
    <group position-y={0.4}>
      {textures.map((texture, i) => (
        <mesh key={i} ref={(mesh) => (meshes.current[i] = mesh)} geometry={geometry} scale={[1.8, 1.4, 1]}>
          <shaderMaterial vertexShader={vertexShader} fragmentShader={fragmentShader} uniforms={{ uTexture: { value: texture }, uScrollSpeed: { value: 0 } }} />
        </mesh>
      ))}
    </group>
  );
}

export function Carousel() {
  const drag = useRef(0);
  const pointer = useRef(null);
  const fling = useRef(0);

  const release = () => {
    if (pointer.current !== null) drag.current += fling.current * 12;
    pointer.current = null;
    fling.current = 0;
  };

  return (
    <section className="py-10 md:py-22">
      <div
        onPointerDown={(e) => (pointer.current = e.clientX)}
        onPointerMove={(e) => {
          if (pointer.current === null) return;
          fling.current = e.clientX - pointer.current;
          drag.current += fling.current;
          pointer.current = e.clientX;
        }}
        onPointerUp={release}
        onPointerLeave={release}
        onPointerCancel={release}
        onWheel={(e) => (drag.current -= e.deltaX)}
        className="h-100 cursor-grab touch-pan-y select-none active:cursor-grabbing md:h-150"
      >
        <Canvas camera={{ position: [0, 0, 2] }}>
          <Suspense fallback={null}>
            <Strip dragRef={drag} />
          </Suspense>
        </Canvas>
      </div>
    </section>
  );
}
