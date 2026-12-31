import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Wipe from "../Wipe";
import { createWipe } from "../animations";
import sectionIcon from "../assets/images/sectionIcon.svg";

export function Works() {
  const section = useRef(null);

  useGSAP(
    () => {
      gsap.to(".spin", { rotation: 360, duration: 8, ease: "none", repeat: -1 });
      const wipe = createWipe(gsap.utils.toArray(".wipe", section.current)).pause();
      ScrollTrigger.create({ trigger: section.current, start: innerWidth < 768 ? "top 95%" : "top 80%", once: true, onEnter: () => wipe.play() });
    },
    { scope: section },
  );

  return (
    <section ref={section} className="px-6 py-10 md:px-20 md:py-22">
      <Wipe className="relative mx-auto w-fit">
        <p className="flex items-center gap-1.75 font-helvetica text-[0.875rem] font-medium leading-none tracking-[-0.04em] text-white md:gap-2.25 md:tracking-[-0.05em] md:text-[1rem] 2xl:text-[1.25rem]">
          <img src={sectionIcon} alt="" className="size-4 md:size-5.5 spin" />
          <span className="pt-0.5 md:pt-[0.1875rem]">MY WORKS</span>
        </p>
      </Wipe>
    </section>
  );
}

export default Works;
