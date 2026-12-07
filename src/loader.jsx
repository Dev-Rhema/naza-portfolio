import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import angel from "./assets/3dAssets/michael.webp?w=960;1920&format=webp&lossless=true&as=srcset";
import { columnCount, createLoaderTimeline } from "./animations";

gsap.registerPlugin(useGSAP);

function Reveal({ id, className = "", children }) {
  return (
    <div className={`-mx-4 overflow-hidden px-4 whitespace-nowrap ${className}`}>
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
                  sizes="(min-width: 120rem) 51.75rem, (min-width: 768px) 45rem, 30.5625rem"
                  alt=""
                  className="pointer-events-none absolute bottom-0 left-1/2 h-163 w-122.25 max-w-none -translate-x-1/2 translate-y-[10.9%] opacity-0 select-none md:h-240 md:w-180 md:translate-y-[15.66%] 2xl:h-276 2xl:w-207 statue"
                />

                <div className="absolute top-[0.8rem] left-6 font-kalnia text-[3rem] leading-[1.2] font-medium text-white font-stretch-100% md:top-auto md:bottom-[3.85625rem] md:left-20 md:text-[5rem] 2xl:text-[6.25rem]">
                  <Reveal id="quem">QUEM</Reveal>
                  <Reveal id="como">COMO</Reveal>
                  <Reveal id="deus">DEUS</Reveal>
                </div>

                <p className="absolute top-[1.42rem] right-6 font-helvetica font-medium text-[1rem] leading-[1.2] text-[#4d4d4d] fade md:top-[4.79375rem] md:right-20 md:text-[1.5rem] 2xl:text-[1.875rem]">
                  <span className="count">0</span>%
                </p>
                <p className="absolute bottom-[1.625rem] left-6 font-helvetica font-medium text-[1rem] leading-[1.2] tracking-[-0.0056em] text-[#4d4d4d] fade md:top-[4.79375rem] md:bottom-auto md:left-20 md:text-[1.5rem] 2xl:text-[1.875rem]">
                  Loading
                </p>

                <Reveal
                  id="name"
                  className="absolute right-6 bottom-[3.48rem] text-right font-helvetica font-normal text-[1.5rem] leading-[1.2] tracking-[-0.0105em] text-white md:right-20 md:bottom-[7.32rem] md:font-medium md:text-[3rem] 2xl:text-[3.75rem]"
                >
                  Chinaza Icheke
                </Reveal>
                <Reveal
                  id="role"
                  className="absolute right-6 bottom-[1.64rem] text-right font-helvetica font-normal text-[1.25rem] leading-[1.2] tracking-[-0.0105em] text-[#4d4d4d] md:right-20 md:bottom-[4.27rem] md:font-medium md:tracking-[-0.0285em] md:text-[2.25rem] 2xl:text-[2.8125rem]"
                >
                  Product Designer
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
