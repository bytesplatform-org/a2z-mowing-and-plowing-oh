"use client";

import { useRef } from "react";
import { gsap, useGSAP, MQ } from "./gsap";
import { PROMISES } from "../_lib/site";
import { Eyebrow, Flake, ServiceIcon, Sun } from "./ui";

type Part = string | { pill: "mower" | "plow" | "sun" | "flake" };

const TEXT: Part[] = [
  "We're the local crew that keeps lawns",
  { pill: "mower" },
  "sharp from April to October, and driveways",
  { pill: "plow" },
  "clear from the first snow",
  { pill: "flake" },
  "to the last. One number to call,",
  { pill: "sun" },
  "A to Z.",
];

const PILL_STYLE = {
  mower: "bg-lawn text-forest",
  plow: "bg-night text-frost",
  sun: "bg-amber text-forest",
  flake: "bg-frost text-night",
};

/**
 * First opaque panel. It rises over the mowed lawn, growing from a card to
 * full width, while the statement fills in word by word as you scroll.
 */
export function Statement() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current!;
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        gsap.fromTo(
          el,
          { scale: 0.86, borderRadius: 80, y: 60 },
          { scale: 1, borderRadius: 40, y: 0, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "top 15%", scrub: true } },
        );
        gsap.fromTo(
          el.querySelectorAll("[data-w]"),
          { opacity: 0.14 },
          { opacity: 1, stagger: 0.1, ease: "none", scrollTrigger: { trigger: el.querySelector("[data-text]"), start: "top 80%", end: "bottom 45%", scrub: true } },
        );
        gsap.fromTo(
          el.querySelectorAll("[data-pill]"),
          { scale: 0, rotate: -40 },
          { scale: 1, rotate: 0, ease: "back.out(2)", stagger: 0.25, scrollTrigger: { trigger: el.querySelector("[data-text]"), start: "top 75%", end: "bottom 50%", scrub: true } },
        );
        gsap.from(el.querySelectorAll("[data-promise]"), {
          y: 50,
          autoAlpha: 0,
          stagger: 0.08,
          duration: 1.1,
          ease: "expo.out",
          scrollTrigger: { trigger: el.querySelector("[data-promises]"), start: "top 85%" },
        });
      });
    },
    { scope: root },
  );

  let wordIndex = 0;

  return (
    <section ref={root} className="relative z-10 -mt-[100svh] origin-top rounded-t-[40px] bg-cream px-6 pt-28 pb-24 sm:px-12 lg:px-16 lg:pt-36" aria-labelledby="statement-title">
      <Eyebrow className="text-forest/60">About A2Z</Eyebrow>
      <h2 id="statement-title" className="sr-only">
        About A2Z
      </h2>
      <p data-text className="mt-8 max-w-[22ch] text-[clamp(2rem,4.6vw,4.6rem)] leading-[1.06] font-semibold tracking-[-0.035em] text-forest">
        {TEXT.map((part, i) => {
          if (typeof part !== "string") {
            const Icon = part.pill === "sun" ? Sun : part.pill === "flake" ? Flake : null;
            return (
              <span key={i} data-pill className={`mx-[0.12em] inline-grid h-[0.92em] w-[1.6em] translate-y-[0.1em] place-items-center rounded-full align-baseline ${PILL_STYLE[part.pill]}`}>
                {Icon ? <Icon className="size-[0.55em]" /> : <ServiceIcon name={part.pill as "mower" | "plow"} className="size-[0.6em]" />}
              </span>
            );
          }
          return part.split(" ").map((w) => (
            <span key={`${i}-${wordIndex++}`} data-w className="inline-block pr-[0.24em]">
              {w}
            </span>
          ));
        })}
      </p>

      <div data-promises className="mt-20 grid gap-px overflow-hidden rounded-[28px] bg-forest/10 sm:grid-cols-2 lg:grid-cols-4">
        {PROMISES.map((p, i) => (
          <div key={p.title} data-promise className="bg-cream p-6 lg:p-7">
            <p className="font-mono text-xs text-forest/45">0{i + 1}</p>
            <p className="mt-8 text-xl font-semibold tracking-tight text-forest">{p.title}</p>
            <p className="mt-2 text-[15px] leading-snug text-forest/65">{p.body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
