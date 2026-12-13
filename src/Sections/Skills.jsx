import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Wipe from "../Wipe";
import { createWipe } from "../animations";
import sectionIcon from "../assets/images/sectionIcon.svg";
import hippusMov from "../assets/videos/swords/hippus.mov";
import hippusWebm from "../assets/videos/swords/hippus.webm";
import hippusPoster from "../assets/videos/swords/hippus.webp";
import footiumMov from "../assets/videos/swords/footium.mov";
import footiumWebm from "../assets/videos/swords/footium.webm";
import footiumPoster from "../assets/videos/swords/footium.webp";
import vidaioMov from "../assets/videos/swords/vidaio.mov";
import vidaioWebm from "../assets/videos/swords/vidaio.webm";
import vidaioPoster from "../assets/videos/swords/vidaio.webp";
import attentionMov from "../assets/videos/swords/attention.mov";
import attentionWebm from "../assets/videos/swords/attention.webm";
import attentionPoster from "../assets/videos/swords/attention.webp";
import taoMov from "../assets/videos/swords/tao.mov";
import taoWebm from "../assets/videos/swords/tao.webm";
import taoPoster from "../assets/videos/swords/tao.webp";

const swords = [
  { name: "Tao", mov: taoMov, webm: taoWebm, poster: taoPoster, angle: 50 },
  { name: "Attention", mov: attentionMov, webm: attentionWebm, poster: attentionPoster, angle: 25 },
  { name: "Footium", mov: footiumMov, webm: footiumWebm, poster: footiumPoster, angle: 0 },
  { name: "Vidaio", mov: vidaioMov, webm: vidaioWebm, poster: vidaioPoster, angle: -25 },
  { name: "Hippus", mov: hippusMov, webm: hippusWebm, poster: hippusPoster, angle: -50 },
];

const animateSword = (element, angle, lifted) => {
  const radians = (angle * Math.PI) / 180;
  gsap.to(element, {
    x: lifted ? Math.sin(radians) * 48 : 0,
    y: lifted ? -Math.cos(radians) * 48 : 0,
    duration: 0.65,
    ease: "wipe",
    overwrite: "auto",
  });
};

export function Skills() {
  const section = useRef(null);
  const fanArea = useRef(null);
  const activeTouchSword = useRef(null);

  useGSAP(
    () => {
      gsap.to(".spin", { rotation: 360, duration: 8, ease: "none", repeat: -1 });
      const wipe = createWipe(gsap.utils.toArray(".wipe", section.current)).pause();
      const fan = gsap.fromTo(".sword", { rotation: 0, transformOrigin: "69% 100%" }, { rotation: (i) => swords[i].angle, duration: 1.2, ease: "power3.out", paused: true });
      const videos = gsap.utils.toArray("video", section.current);
      videos.forEach((video) => video.requestVideoFrameCallback(() => gsap.set(video.previousElementSibling, { autoAlpha: 0 })));
      ScrollTrigger.create({ trigger: section.current, start: innerWidth < 768 ? "top 95%" : "top 80%", once: true, onEnter: () => wipe.play() });
      ScrollTrigger.create({ trigger: fanArea.current, start: "bottom bottom", once: true, onEnter: () => fan.play() });
      ScrollTrigger.create({ trigger: section.current, start: "top 200%", end: "bottom -100%", onToggle: ({ isActive }) => videos.forEach((video) => (isActive ? video.play().catch(() => {}) : video.pause())) });
    },
    { scope: section },
  );

  return (
    <section ref={section} className="px-6 py-10 md:px-20 md:py-22">
      <Wipe className="relative mx-auto w-fit">
        <p className="flex items-center gap-1.75 font-helvetica text-[0.875rem] font-medium leading-none tracking-[-0.04em] text-white md:gap-2.25 md:tracking-[-0.05em] md:text-[1rem] 2xl:text-[1.25rem]">
          <img src={sectionIcon} alt="" className="size-4 md:size-5.5 spin" />
          <span className="pt-0.5 md:pt-[0.1875rem]">WORKING WITH INCREDIBLE COMPANIES</span>
        </p>
      </Wipe>

      <h2 className="mt-8.75 hidden text-center font-helvetica text-[3rem] font-normal leading-[1.1] tracking-[-0.04em] text-white md:block 2xl:text-[3.75rem]">
        <Wipe delay={0.05} className="relative mx-auto w-fit">
          <span>Over the years I have designed</span>
        </Wipe>
        <Wipe delay={0.11} className="relative mx-auto w-fit">
          <span>for amazing companies</span>
        </Wipe>
      </h2>

      <h2 className="mt-[1.03125rem] text-center font-helvetica text-[2rem] font-normal leading-[1.1] tracking-[-0.04em] text-white md:hidden">
        <Wipe delay={0.05} className="relative mx-auto w-fit">
          <span>Over the years I have</span>
        </Wipe>
        <Wipe delay={0.11} className="relative mx-auto w-fit">
          <span>designed for amazing</span>
        </Wipe>
        <Wipe delay={0.16} className="relative mx-auto w-fit">
          <span>companies</span>
        </Wipe>
      </h2>

      <div className="relative mt-12 md:mt-16">
        <div
          ref={fanArea}
          className="relative -mx-6 h-[16.2rem] overflow-visible md:mx-0 md:h-138"
          style={{ clipPath: "inset(-48px 0 0)" }}
        >
          {swords.map(({ name, mov, webm, poster, angle }) => (
            <div
              key={name}
              className="absolute -bottom-6 left-1/2 -ml-[6.777rem] h-[17.7rem] w-[9.588rem] md:-bottom-12 md:-ml-[14.04rem] md:h-150 md:w-[20.3125rem] sword"
              onMouseEnter={(event) => {
                if (!window.matchMedia("(hover: none)").matches) animateSword(event.currentTarget, angle, true);
              }}
              onMouseLeave={(event) => {
                if (!window.matchMedia("(hover: none)").matches) animateSword(event.currentTarget, angle, false);
              }}
              onClick={(event) => {
                if (!window.matchMedia("(hover: none)").matches) return;

                const sword = event.currentTarget;
                if (activeTouchSword.current?.element === sword) {
                  activeTouchSword.current = null;
                  animateSword(sword, angle, false);
                  return;
                }

                if (activeTouchSword.current) {
                  animateSword(activeTouchSword.current.element, activeTouchSword.current.angle, false);
                }
                activeTouchSword.current = { element: sword, angle };
                animateSword(sword, angle, true);
              }}
            >
              <img src={poster} alt="" className="absolute inset-0 size-full" />
              <video muted loop playsInline preload="none" aria-label={name} className="relative size-full">
                <source src={mov} type='video/quicktime; codecs="hvc1"' />
                <source src={webm} type="video/webm" />
              </video>
            </div>
          ))}
        </div>
        <div className="pointer-events-none absolute bottom-0 left-1/2 h-24 w-130 -translate-x-1/2 translate-y-1/2 bg-[radial-gradient(closest-side,#080808_35%,transparent)] md:h-50 md:w-275" />
      </div>
    </section>
  );
}

export default Skills;
