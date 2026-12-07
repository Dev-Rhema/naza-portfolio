import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Wipe from "../Wipe";
import { createWipe } from "../animations";
import sectionIcon from "../assets/images/sectionIcon.svg";

export function Skills() {
  const section = useRef(null);

  useGSAP(
    () => {
      const wipe = createWipe(gsap.utils.toArray(".wipe", section.current)).pause();
      ScrollTrigger.create({ trigger: section.current, start: innerWidth < 768 ? "top 95%" : "top 80%", once: true, onEnter: () => wipe.play() });
    },
    { scope: section },
  );

  return (
    <section ref={section} className="px-6 py-10 md:px-20 md:py-22">
      <Wipe className="relative mx-auto w-fit">
        <p className="flex items-center gap-1.75 font-helvetica text-[0.875rem] font-medium leading-none tracking-[-0.04em] text-white md:gap-2.25 md:tracking-[-0.05em] md:text-[1rem] 2xl:text-[1.25rem]">
          <img src={sectionIcon} alt="" className="size-4 md:size-5.5" />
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
    </section>
  );
}

export default Skills;
