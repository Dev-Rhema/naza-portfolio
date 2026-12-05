import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import gsap from "gsap";
import model from "./assets/3dAssets/angelMichael.glb?url";

export function createAngel(canvas, slices) {
  const scale = Math.min(devicePixelRatio, 2);
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
  const view = (3.28 * height) / ((width < 768 ? 43.6875 : 64) * rem * 0.69);

  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(scale);
  renderer.setSize(width, height, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;

  const scene = new THREE.Scene();
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment()).texture;

  const camera = new THREE.PerspectiveCamera(20, width / height, 1, 100);
  camera.position.set(0, view / 2, view / 2 / Math.tan(THREE.MathUtils.degToRad(10)));

  const source = renderer.domElement;
  canvas.width = source.width;
  canvas.height = source.height;
  const context = canvas.getContext("2d");
  const strip = source.width / slices.length;

  const draw = () => {
    context.clearRect(0, 0, canvas.width, canvas.height);
    slices.forEach((slice, i) => {
      const visible = Math.min(slice.offsetHeight * scale, source.height);
      if (visible > 0) context.drawImage(source, i * strip, 0, strip, visible, i * strip, 0, strip, visible);
    });
  };

  let stopped = false;

  new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).load(model, (gltf) => {
    if (stopped) return;
    gltf.scene.position.set(0.085, 0, 0.07);
    scene.add(gltf.scene);
    renderer.render(scene, camera);
    gsap.ticker.add(draw);
    gsap.fromTo(canvas, { opacity: 0.001 }, { opacity: 1, duration: 1, ease: "loaderFade" });
  });

  return () => {
    stopped = true;
    gsap.ticker.remove(draw);
    renderer.dispose();
  };
}
