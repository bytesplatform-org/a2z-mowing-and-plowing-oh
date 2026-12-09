"use client";

import { useRef } from "react";
import { gsap, useGSAP, MQ } from "./gsap";
import { STEPS } from "../_lib/site";
import { CTA, Eyebrow, ServiceIcon } from "./ui";

// a winding mower track, drawn in a 120 × 1200 box
const TRACK = "M60 0 C 60 120, 104 160, 104 260 S 16 380, 16 520 S 104 660, 104 800 S 60 1000, 60 1200";

/**
 * Rises over the winter night with a snowdrift for a top edge, then "melts"
 * from snow-white to cream as you read it. A mower drives the track between
 * the three steps, leaving a cut stripe behind it.
 */
export function Process() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current!;
      const q = gsap.utils.selector(el);
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        // snowdrift edge swells as it comes up, then the snow melts to cream
        gsap.fromTo(q("[data-drift]"), { scaleY: 0.3 }, { scaleY: 1, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "top 40%", scrub: true } });
        gsap.fromTo(
          el,
          { backgroundColor: "#f2f6fa", color: "#0b1628" },
          { backgroundColor: "#f4f1e6", color: "#0f2a1c", ease: "none", scrollTrigger: { trigger: el, start: "top 30%", end: "top -60%", scrub: true } },
        );
        gsap.fromTo(q("[data-drift] path"), { fill: "#f2f6fa" }, { fill: "#f4f1e6", ease: "none", scrollTrigger: { trigger: el, start: "top 30%", end: "top -60%", scrub: true } });
        gsap.from(q("[data-flake]"), { y: -60, autoAlpha: 0, stagger: 0.05, duration: 1.4, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 70%" } });
        gsap.to(q("[data-flake]"), { y: 40, autoAlpha: 0, stagger: 0.03, ease: "none", scrollTrigger: { trigger: el, start: "top 20%", end: "top -40%", scrub: true } });

        const steps = q("[data-steps]")[0];
        const run = { trigger: steps, start: "top 70%", end: "bottom 70%", scrub: 0.6 };
        gsap.fromTo(q("[data-cut]"), { strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: "none", scrollTrigger: run });
        const path = el.querySelector<SVGPathElement>("[data-path]")!;
        gsap.to(q("[data-rider]"), {
          ease: "none",
          motionPath: { path, align: path, alignOrigin: [0.5, 0.5] },
          scrollTrigger: run,
        });

        q("[data-step]").forEach((s) => {
          gsap.from(s.querySelectorAll("[data-in]"), { y: 60, autoAlpha: 0, stagger: 0.08, duration: 1.2, ease: "expo.out", scrollTrigger: { trigger: s, start: "top 72%" } });
          gsap.fromTo(s.querySelector("[data-num]"), { yPercent: 30 }, { yPercent: -30, ease: "none", scrollTrigger: { trigger: s, start: "top bottom", end: "bottom top", scrub: true } });
        });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="process" className="relative z-10 -mt-[100svh] bg-snow pb-28 text-night" aria-labelledby="process-title">
      {/* snowdrift top edge */}
      <svg data-drift viewBox="0 0 1440 160" preserveAspectRatio="none" className="pointer-events-none absolute inset-x-0 bottom-[calc(100%-1px)] h-[90px] w-full origin-bottom sm:h-[150px]" aria-hidden>
        <path
          d="M0 160V96c60-34 130-58 210-40s120 52 210 46 130-70 230-74 150 52 250 58 140-44 230-60 170 10 310 46v94z"
          fill="#f2f6fa"
        />
      </svg>
      {Array.from({ length: 10 }, (_, i) => (
        <span key={i} data-flake className="absolute top-10 size-2 rounded-full bg-[#b9cbe0]" style={{ left: `${6 + ((i * 41) % 88)}%`, top: `${40 + ((i * 23) % 90)}px` }} aria-hidden />
      ))}

      <div className="relative grid gap-14 px-6 pt-20 sm:px-12 lg:grid-cols-[1fr_1.15fr] lg:px-16 lg:pt-28">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <Eyebrow className="opacity-60">How it works</Eyebrow>
          <h2 id="process-title" className="display mt-5 text-[clamp(2.8rem,6vw,6rem)]">
            Three steps to a yard you stop thinking about.
          </h2>
          <p className="mt-6 max-w-md text-[17px] leading-snug opacity-70">
            Set it up once in spring, again before the first snow, and the schedule takes care of itself.
          </p>
          <div className="mt-8">
            <CTA href="#quote" variant="dark">
              Start with step one
            </CTA>
          </div>
        </div>

        <div data-steps className="relative grid grid-cols-[56px_1fr] gap-x-5 sm:grid-cols-[120px_1fr] sm:gap-x-8">
          <div className="relative row-span-3">
            <svg viewBox="0 0 120 1200" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible" aria-hidden>
              <path d={TRACK} fill="none" stroke="currentColor" strokeOpacity={0.22} strokeWidth={3} strokeDasharray="2 12" strokeLinecap="round" />
              <path data-cut d={TRACK} pathLength={1} fill="none" stroke="#8fd14a" strokeWidth={14} strokeLinecap="round" strokeDasharray="1" strokeDashoffset="1" opacity={0.9} />
              <path data-path d={TRACK} fill="none" stroke="none" />
            </svg>
            <span data-rider className="absolute top-0 left-0 grid size-12 place-items-center rounded-full bg-forest text-lawn shadow-[0_10px_30px_-8px_rgba(0,0,0,.45)] sm:size-14">
              <ServiceIcon name="mower" className="size-6" />
            </span>
          </div>

          {STEPS.map((s) => (
            <article key={s.n} data-step className="col-start-2 flex min-h-[46svh] flex-col justify-center py-10">
              <p data-num className="display text-[clamp(5rem,12vw,10rem)] leading-none opacity-[0.12]">
                {s.n}
              </p>
              <h3 data-in className="-mt-8 text-[clamp(1.6rem,2.6vw,2.4rem)] font-semibold tracking-tight sm:-mt-12">
                {s.title}
              </h3>
              <p data-in className="mt-3 max-w-md text-[17px] leading-snug opacity-70">
                {s.body}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
