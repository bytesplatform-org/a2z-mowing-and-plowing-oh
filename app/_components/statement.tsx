"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, useGSAP, MQ } from "./gsap";
import { PHOTOS, PROMISES, type Photo } from "../_lib/site";
import { Eyebrow, ServiceIcon } from "./ui";

type Part = string | { pill: "mower" | "plow" } | { photo: Photo; pos?: string };

// the client's own about-us copy, with photos and icons set into the sentence
const TEXT: Part[] = [
  "We're A2Z, brothers Alec and Zach Taylor",
  { photo: PHOTOS.brothers, pos: "50% 25%" },
  "out of Nelsonville. We cut grass all summer",
  { pill: "mower" },
  "and push snow all winter",
  { pill: "plow" },
  "and we treat every property on our route",
  { photo: PHOTOS.houseStripes, pos: "50% 60%" },
  "like it's our own.",
];

/**
 * About panel. It rises out of the dark quote section, growing from a card to
 * full width, while the statement fills in word by word as you scroll and the
 * crew photo opens up beside the promises.
 */
export function Statement() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current!;
      const q = gsap.utils.selector(el);
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        gsap.fromTo(
          el,
          { scale: 0.86, borderTopLeftRadius: 80, borderTopRightRadius: 80, y: 60 },
          { scale: 1, borderTopLeftRadius: 40, borderTopRightRadius: 40, y: 0, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "top 15%", scrub: true } },
        );
        const text = q("[data-text]")[0];
        gsap.fromTo(q("[data-w]"), { opacity: 0.14 }, { opacity: 1, stagger: 0.1, ease: "none", scrollTrigger: { trigger: text, start: "top 80%", end: "bottom 45%", scrub: true } });
        gsap.fromTo(
          q("[data-pill]"),
          { scale: 0, rotate: -30 },
          { scale: 1, rotate: 0, ease: "back.out(2)", stagger: 0.3, scrollTrigger: { trigger: text, start: "top 75%", end: "bottom 50%", scrub: true } },
        );
        // crew photo: opens from a thin slit, then drifts inside its frame
        const frame = q("[data-crew]")[0];
        gsap.fromTo(frame, { clipPath: "inset(45% 35% 45% 35% round 200px)" }, { clipPath: "inset(0% 0% 0% 0% round 32px)", ease: "none", scrollTrigger: { trigger: frame, start: "top 95%", end: "center 55%", scrub: true } });
        gsap.fromTo(q("[data-crew] img"), { scale: 1.35, yPercent: -6 }, { scale: 1.05, yPercent: 6, ease: "none", scrollTrigger: { trigger: frame, start: "top bottom", end: "bottom top", scrub: true } });
        gsap.from(q("[data-promise]"), { y: 50, autoAlpha: 0, stagger: 0.08, duration: 1.1, ease: "expo.out", scrollTrigger: { trigger: q("[data-promises]")[0], start: "top 85%" } });
      });
    },
    { scope: root },
  );

  let wordIndex = 0;

  return (
    <section ref={root} id="about" className="relative z-10 origin-top rounded-t-[40px] bg-bone px-6 pt-28 pb-24 sm:px-12 lg:px-16 lg:pt-36" aria-labelledby="statement-title">
      <Eyebrow className="text-coal/60">
        <span id="statement-title">Two brothers, two seasons</span>
      </Eyebrow>
      <p data-text className="mt-8 max-w-[24ch] text-[clamp(2rem,4.6vw,4.6rem)] leading-[1.08] font-semibold tracking-[-0.035em] text-coal">
        {TEXT.map((part, i) => {
          if (typeof part === "string") {
            return part.split(" ").map((w) => (
              <span key={`${i}-${wordIndex++}`} data-w className="inline-block pr-[0.24em]">
                {w}
              </span>
            ));
          }
          if ("photo" in part) {
            return (
              <span key={i} data-pill aria-hidden className="relative mr-[0.24em] inline-block h-[0.92em] w-[1.9em] translate-y-[0.12em] overflow-hidden rounded-full align-baseline ring-2 ring-bone">
                <Image src={part.photo.src} alt="" fill sizes="160px" className="object-cover" style={{ objectPosition: part.pos }} />
              </span>
            );
          }
          return (
            <span key={i} data-pill aria-hidden className={`mr-[0.24em] inline-grid h-[0.92em] w-[1.6em] translate-y-[0.1em] place-items-center rounded-full align-baseline ${part.pill === "mower" ? "bg-red text-bone" : "bg-night text-frost"}`}>
              <ServiceIcon name={part.pill} className="size-[0.6em]" />
            </span>
          );
        })}
      </p>

      <div className="mt-20 grid gap-4 lg:grid-cols-[1.1fr_1fr]">
        <div data-crew className="relative min-h-[360px] overflow-hidden rounded-[32px] bg-coal lg:min-h-0">
          <Image src={PHOTOS.team.src} alt={PHOTOS.team.alt} fill sizes="(min-width: 1024px) 55vw, 100vw" className="object-cover" />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent p-6 pt-20 text-bone">
            <p className="eyebrow text-flare">The crew</p>
            <p className="mt-2 max-w-sm text-lg leading-snug font-medium">Family-run out of Nelsonville, on the route all twelve months.</p>
          </div>
        </div>
        <div data-promises className="grid gap-px overflow-hidden rounded-[32px] bg-coal/10 sm:grid-cols-2">
          {PROMISES.map((p, i) => (
            <div key={p.title} data-promise className="bg-bone p-6 lg:p-7">
              <p className="font-mono text-xs text-coal/45">0{i + 1}</p>
              <p className="mt-8 text-xl font-semibold tracking-tight text-coal">{p.title}</p>
              <p className="mt-2 text-[15px] leading-snug text-coal/65">{p.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
