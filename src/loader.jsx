import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import angel from "./assets/3dAssets/michael.webp?w=768;1536&format=webp&lossless=true&as=srcset";
import { columnCount, createLoaderTimeline } from "./animations";

gsap.registerPlugin(useGSAP);

function Reveal({ id, className, children }) {
  return (
    <div className={`absolute -mx-4 overflow-hidden px-4 whitespace-nowrap ${className}`}>
      <div className={id}>{children}</div>
    </div>
  );
}

export function Loader({ onComplete, onReveal, quick }) {
  const root = useRef(null);

  useGSAP(() => {
    const timeline = createLoaderTimeline(root.current, { onComplete, onReveal });
    if (quick) timeline.seek("columns");
  });

  return (
    <div ref={root} role="status" aria-label="Loading" className="fixed inset-0 z-50 flex overflow-hidden">
      {Array.from({ length: columnCount() }, (_, i) => (
        <div key={i} aria-hidden={i > 0} className="relative h-full flex-1 overflow-hidden bg-[#030303] slice">
          <div className="absolute top-0 left-0 h-screen w-[400%] md:w-[1200%] slice-inner">
            {!quick && (
              <>
                <img
                  srcSet={angel}
                  sizes="(min-width: 768px) 46.1875rem, 131vw"
                  alt=""
                  className="pointer-events-none absolute bottom-0 left-1/2 h-174.75 w-131 max-w-none -translate-x-1/2 translate-y-[12%] opacity-0 select-none md:h-246.25 md:w-184.75 md:translate-y-[14.4%] statue"
                />

                <Reveal
                  id="quem"
                  className="top-1/2 -mt-51 inset-x-0 text-center font-kalnia text-[3.5rem] leading-[1.2] font-medium text-white font-stretch-100% md:top-14 md:mt-0 md:right-auto md:left-20 md:text-left md:text-[6rem] md:h-29.25 2xl:h-[9.140625rem] 2xl:text-[7.5rem]"
                >
                  QUEM
                </Reveal>
                <p className="absolute top-[1.4rem] right-6 font-helvetica font-medium text-[1rem] leading-[1.2] text-[#4d4d4d] fade md:top-[4.79375rem] md:right-20 md:text-[1.5rem] 2xl:text-[1.875rem]">
                  <span className="count">0</span>%
                </p>

                <Reveal
                  id="name"
                  className="top-1/2 -mt-24.25 inset-x-0 text-center font-helvetica font-normal text-[1.5rem] leading-[1.2] tracking-[-0.0105em] text-white md:mt-[-1.478125rem] md:right-auto md:font-medium md:left-20 md:text-left md:text-[3rem] md:h-[3.1625rem] 2xl:h-[3.953125rem] 2xl:text-[3.75rem]"
                >
                  Chinaza Icheke
                </Reveal>
                <Reveal
                  id="como"
                  className="top-1/2 -mt-8.75 inset-x-0 text-center font-kalnia text-[3.5rem] leading-[1.2] font-medium text-white font-stretch-100% md:mt-[-3.68125rem] md:text-[6rem] md:h-[7.4625rem] 2xl:mt-[-4.6015625rem] 2xl:h-[9.328125rem] 2xl:text-[7.5rem]"
                >
                  COMO
                </Reveal>
                <Reveal
                  id="role"
                  className="top-1/2 mt-[4.53125rem] inset-x-0 text-center font-helvetica font-normal text-[1.5rem] leading-[1.2] tracking-[-0.0105em] text-[#4d4d4d] md:mt-[-1.075rem] md:tracking-[-0.0285em] md:left-auto md:font-medium md:right-[5.0875rem] md:text-left md:text-[2.5rem] md:h-[2.8875rem] 2xl:h-[3.609375rem] 2xl:text-[3.125rem]"
                >
                  Product Designer
                </Reveal>

                <p className="absolute bottom-[1.65625rem] left-6 font-helvetica font-medium text-[1rem] leading-[1.2] tracking-[-0.0056em] text-[#4d4d4d] fade md:bottom-[4.475rem] md:left-20 md:text-[1.5rem] 2xl:text-[1.875rem]">
                  Loading
                </p>
                <Reveal
                  id="deus"
                  className="top-1/2 mt-[8.40625rem] inset-x-0 text-center font-kalnia text-[3.5rem] leading-[1.2] font-medium text-white font-stretch-100% md:top-auto md:mt-0 md:left-auto md:right-20 md:bottom-[3.56875rem] md:text-left md:text-[6rem] 2xl:text-[7.5rem]"
                >
                  DEUS
                </Reveal>
              </>
            )}
          </div>
          <div className="absolute top-0 left-0 h-screen w-full origin-bottom bg-[#e85626] will-change-transform decor" />
        </div>
      ))}
    </div>
  );
}

export default Loader;
