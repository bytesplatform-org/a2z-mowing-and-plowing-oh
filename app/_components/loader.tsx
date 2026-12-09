"use client";

import { useRef, useState } from "react";
import { gsap, useGSAP, MQ } from "./gsap";
import { setScrollLocked } from "./smooth-scroll";
import { finishIntro } from "../_lib/intro";
import { world } from "../_world/store";
import { BIZ } from "../_lib/site";
import { Mark } from "./ui";

const STRIPES = 9;

/**
 * Opening curtain: a freshly mowed lawn of light and dark stripes. A counter
 * runs while a little mower crosses the bar, then the stripes slide away in
 * alternate directions (the way a mower lays them) and the grass behind
 * grows up out of the ground.
 */
export function Loader() {
  const root = useRef<HTMLDivElement>(null);
  const [gone, setGone] = useState(false);

  useGSAP(
    () => {
      if (window.matchMedia(MQ.reduce).matches) {
        world.grow = 1;
        finishIntro();
        setGone(true);
        return;
      }
      setScrollLocked(true);
      const count = root.current!.querySelector<HTMLElement>("[data-count]")!;
      const n = { v: 0 };
      const mid = (STRIPES - 1) / 2;

      const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
      tl.from("[data-word] > span", { yPercent: 120, duration: 1, stagger: 0.06 }, 0.15)
        .from("[data-meta]", { autoAlpha: 0, y: 12, duration: 0.8 }, 0.35)
        .to(n, { v: 100, duration: 1.7, ease: "power2.inOut", onUpdate: () => (count.textContent = String(Math.round(n.v)).padStart(3, "0")) }, 0.35)
        .fromTo("[data-bar]", { scaleX: 0 }, { scaleX: 1, duration: 1.7, ease: "power2.inOut" }, 0.35)
        .fromTo("[data-mower]", { left: "0%" }, { left: "100%", duration: 1.7, ease: "power2.inOut" }, 0.35)
        .to("[data-center]", { autoAlpha: 0, y: -30, duration: 0.55, ease: "power2.in" }, ">-0.05")
        .add(() => finishIntro(), "<0.25")
        .to(
          "[data-stripe]",
          {
            yPercent: (i) => (i % 2 ? 102 : -102),
            duration: 1.15,
            ease: "power4.inOut",
            stagger: (i) => Math.abs(i - mid) * 0.06,
          },
          "<0.05",
        )
        .to(world, { grow: 1, duration: 2.6, ease: "power2.out" }, "<0.2")
        .add(() => setScrollLocked(false), "<0.9")
        .add(() => setGone(true), "<0.5");
    },
    { scope: root },
  );

  if (gone) return null;

  return (
    <div ref={root} className="fixed inset-0 z-[100] overflow-hidden" role="status" aria-label={`Loading ${BIZ.name}`}>
      <div className="absolute inset-0 flex">
        {Array.from({ length: STRIPES }, (_, i) => (
          <div key={i} data-stripe className={`h-full flex-1 ${i % 2 ? "bg-[#2f6a2a]" : "bg-[#3a7c33]"}`} />
        ))}
      </div>
      <div data-center className="absolute inset-0 grid place-items-center text-cream">
        <div className="flex w-[min(78vw,420px)] flex-col items-center">
          <Mark className="mb-6 size-14" />
          <p data-word className="display line-mask flex gap-[0.2em] text-[clamp(3rem,9vw,5.5rem)]">
            <span className="block">A2Z</span>
          </p>
          <p data-word className="line-mask mt-1 text-sm tracking-tight text-cream/75">
            <span className="block">Mowing &amp; Plowing · {BIZ.state}</span>
          </p>
          <div data-meta className="mt-10 w-full">
            <div className="eyebrow flex justify-between text-cream/60">
              <span>Sharpening blades</span>
              <span>
                <span data-count className="tabular-nums text-lawn">
                  000
                </span>
                %
              </span>
            </div>
            <div className="relative mt-3 h-px bg-cream/20">
              <div data-bar className="absolute inset-0 origin-left bg-lawn" />
              <div data-mower className="absolute -top-[22px] -translate-x-1/2 text-lawn">
                <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d="m3 4 6 9" />
                  <path d="M6 13h11.5a2.5 2.5 0 0 1 2.5 2.5v.5H6z" />
                  <circle cx="8.5" cy="18.5" r="2" />
                  <circle cx="17" cy="18.5" r="2" />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
