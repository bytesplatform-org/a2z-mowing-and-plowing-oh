"use client";

import { useRef } from "react";
import { gsap, useGSAP, MQ } from "./gsap";
import { world } from "../_world/store";
import { useWorldWindow } from "./world-canvas";
import { Check, Eyebrow, Flake, Leaf, Sun } from "./ui";

const STRIPES = 9;

const PHASES = [
  { word: "Summer", color: "text-lawn", Icon: Sun, title: "Cut, trimmed and edged.", body: "Weekly and biweekly mowing for homes and businesses, finished with trimming and hard edging every visit." },
  { word: "Fall", color: "text-amber", Icon: Leaf, title: "Cleaned up and hauled off.", body: "Fall cleanups and leaf removal, with the debris loaded onto our own trailer instead of left at the curb." },
  { word: "Winter", color: "text-frost", Icon: Flake, title: "Open on time.", body: "Parking lots, drive aisles and driveways cleared through the storm, then salted for the refreeze." },
];

const CHECKS = ["Lot & drive aisles pushed", "City-plow bank cleared", "Salt down for the refreeze"];

/**
 * A long window onto the world. The navy services panel splits into mowing
 * stripes to reveal the lawn again; the camera swings down the driveway and
 * the year turns: summer, an autumn sunset with leaves, then a winter night
 * where the plow truck comes down the drive with its strobe going.
 */
export function Seasons() {
  const root = useRef<HTMLElement>(null);
  useWorldWindow("seasons", root);

  useGSAP(
    () => {
      const el = root.current!;
      const q = gsap.utils.selector(el);
      const temp = el.querySelector<HTMLElement>("[data-temp]")!;
      const mid = (STRIPES - 1) / 2;

      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        // the navy panel above splits into stripes as this section arrives
        gsap.fromTo(
          q("[data-wipe]"),
          { yPercent: 0 },
          {
            yPercent: (i) => (i % 2 ? 101 : -101),
            ease: "power2.inOut",
            stagger: (i) => Math.abs(i - mid) * 0.04,
            scrollTrigger: { trigger: el, start: "top 85%", end: "top top", scrub: true },
          },
        );

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: el,
            start: "top top",
            end: () => `+=${window.innerHeight * 3.2}`,
            scrub: 0.7,
            onUpdate: () => {
              // 84°F in July down to 19°F on a January night (decorative)
              const s = world.season;
              const t = s < 0.45 ? 84 - (s / 0.45) * 26 : 58 - ((s - 0.45) / 0.55) * 39;
              temp.textContent = String(Math.round(t));
            },
          },
        });

        tl.fromTo(world, { cam: 1 }, { cam: 2, duration: 0.15, ease: "power1.inOut", immediateRender: false }, 0)
          .fromTo(world, { season: 0 }, { season: 1, duration: 0.52, immediateRender: false }, 0.1)
          .fromTo(world, { plow: 0 }, { plow: 1, duration: 0.34, immediateRender: false }, 0.64)
          .from(q("[data-ui]"), { y: 60, autoAlpha: 0, duration: 0.06, stagger: 0.02 }, 0.02);

        // season word wheel + copy swaps
        [0.22, 0.42].forEach((at, i) => {
          tl.to(q("[data-wheel]"), { yPercent: (-100 / PHASES.length) * (i + 1), duration: 0.05, ease: "power2.inOut" }, at)
            .to(q(`[data-copy="${i}"]`), { autoAlpha: 0, y: -24, duration: 0.03 }, at)
            .fromTo(q(`[data-copy="${i + 1}"]`), { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.04, immediateRender: false }, at + 0.02)
            .to(q(`[data-dot="${i + 1}"]`), { backgroundColor: "#f4f1e6", scale: 1.4, duration: 0.03 }, at);
        });
        tl.fromTo(q("[data-needle]"), { scaleY: 0 }, { scaleY: 1, duration: 0.62 }, 0.1);

        // plow checklist
        tl.from(q("[data-checks]"), { y: 40, autoAlpha: 0, duration: 0.04 }, 0.64);
        q("[data-check]").forEach((c, i) => {
          tl.fromTo(c, { opacity: 0.35 }, { opacity: 1, duration: 0.02 }, 0.72 + i * 0.09).fromTo(
            c.querySelector("[data-tick]"),
            { scale: 0 },
            { scale: 1, duration: 0.02, ease: "back.out(3)", immediateRender: false },
            0.72 + i * 0.09,
          );
        });
        tl.to({}, { duration: 0.02 }, 0.98);
      });

      mm.add(MQ.reduce, () => {
        gsap.set(q("[data-wipe]"), { display: "none" });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="seasons" className="relative z-10 h-[520svh]" aria-labelledby="seasons-title">
      <div className="sticky top-0 h-svh min-h-[600px] overflow-hidden text-cream">
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(6,14,10,.55),transparent_55%),linear-gradient(0deg,rgba(6,14,10,.5),transparent_45%)]" />

        <div className="absolute inset-x-0 top-24 px-6 sm:top-28 sm:px-12 lg:px-16">
          <Eyebrow className="text-cream/80">
            <span id="seasons-title">Mowing all season, plowing all winter</span>
          </Eyebrow>
        </div>

        {/* season word wheel */}
        <div data-ui className="absolute bottom-[34%] left-6 sm:left-12 lg:bottom-[30%] lg:left-16">
          <div className="display h-[0.95em] overflow-hidden text-[clamp(4.4rem,15vw,15rem)] leading-[0.95]">
            <div data-wheel>
              {PHASES.map((p) => (
                <p key={p.word} data-word className={`h-[0.95em] ${p.color}`}>
                  {p.word}
                </p>
              ))}
            </div>
          </div>
        </div>

        {/* copy */}
        <div data-ui className="absolute bottom-10 left-6 w-[min(86vw,28rem)] sm:left-12 lg:left-16">
          <div className="relative min-h-[8.5rem]">
            {PHASES.map((p, i) => (
              <div key={p.word} data-copy={i} className={`absolute inset-x-0 bottom-0 ${i ? "invisible opacity-0" : ""}`}>
                <p className="flex items-center gap-3 text-2xl font-semibold tracking-tight sm:text-3xl">
                  <span className={`grid size-10 place-items-center rounded-full bg-black/30 backdrop-blur ${p.color}`}>
                    <p.Icon className="size-5" />
                  </span>
                  {p.title}
                </p>
                <p className="mt-3 text-[16px] leading-snug text-cream/80">{p.body}</p>
              </div>
            ))}
          </div>
        </div>

        {/* thermometer dial */}
        <div data-ui className="absolute top-1/2 right-24 hidden -translate-y-1/2 items-center gap-6 md:flex lg:right-32">
          <div className="text-right">
            <p className="display text-[clamp(3.5rem,7vw,6.5rem)] tabular-nums">
              <span data-temp>84</span>
              <span className="align-top text-[0.4em] text-cream/60">°F</span>
            </p>
            <p className="eyebrow mt-2 text-cream/60">Outside right now*</p>
          </div>
          <div className="relative h-64 w-px bg-cream/25">
            <div data-needle className="absolute inset-0 origin-top bg-cream" />
            {PHASES.map((p, i) => (
              <span key={p.word} className="absolute -left-[5px] flex items-center" style={{ top: `${i * 50}%` }}>
                <span data-dot={i} className={`block size-[11px] rounded-full ring-2 ring-cream/40 ${i ? "bg-cream/30" : "scale-[1.4] bg-cream"}`} />
                <span className="eyebrow ml-4 text-cream/70">{p.word}</span>
              </span>
            ))}
          </div>
        </div>

        {/* plow checklist */}
        <div data-checks className="absolute top-40 right-6 w-[min(80vw,300px)] sm:top-auto sm:right-12 sm:bottom-10 sm:w-[320px] rounded-[26px] bg-night/70 p-5 ring-1 ring-white/10 backdrop-blur-xl sm:right-12 lg:right-16">
          <p className="eyebrow text-amber">Snow day · 5:40 AM</p>
          <ul className="mt-4 space-y-3">
            {CHECKS.map((c) => (
              <li key={c} data-check className="flex items-center gap-3 text-[15px]">
                <span className="grid size-6 place-items-center rounded-full bg-white/10">
                  <span data-tick className="grid size-6 place-items-center rounded-full bg-amber text-night">
                    <Check className="size-3.5" />
                  </span>
                </span>
                {c}
              </li>
            ))}
          </ul>
        </div>

        <p className="eyebrow absolute right-6 bottom-3 text-[9px] text-cream/40 sm:right-12 lg:right-16">*Illustrative</p>

        {/* mowing-stripe wipe from the navy panel above */}
        <div className="pointer-events-none absolute inset-0 flex" aria-hidden>
          {Array.from({ length: STRIPES }, (_, i) => (
            <div key={i} data-wipe className="h-full flex-1 bg-night" />
          ))}
        </div>
      </div>
    </section>
  );
}
