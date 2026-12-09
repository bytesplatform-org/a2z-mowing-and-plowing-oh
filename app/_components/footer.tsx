"use client";

import { useEffect, useRef } from "react";
import { gsap, useGSAP, MQ } from "./gsap";
import { BIZ, LINKS, NAV } from "../_lib/site";
import { Mark } from "./ui";

/** Footer with a giant wordmark "mowed" into stripes that shift as it scrolls in. */
export function Footer() {
  const root = useRef<HTMLElement>(null);
  const year = useRef<HTMLSpanElement>(null);

  // set after mount: reading the clock during prerender is not allowed with cacheComponents
  useEffect(() => {
    if (year.current) year.current.textContent = String(new Date().getFullYear());
  }, []);

  useGSAP(
    () => {
      const el = root.current!;
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        gsap.fromTo(el.querySelectorAll("[data-letter]"), { backgroundPosition: "0% 0%" }, { backgroundPosition: "100% 0%", ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom bottom", scrub: true } });
        gsap.from(el.querySelectorAll("[data-letter]"), {
          yPercent: 100,
          stagger: 0.07,
          ease: "none",
          scrollTrigger: { trigger: el, start: "top 90%", end: "bottom bottom", scrub: true },
        });
      });
    },
    { scope: root },
  );

  return (
    <footer ref={root} className="relative z-10 overflow-hidden bg-forest px-6 pt-20 text-cream sm:px-12 lg:px-16">
      <div className="grid gap-10 border-t border-cream/10 pt-12 sm:grid-cols-2 lg:grid-cols-4">
        <div className="lg:col-span-2">
          <div className="flex items-center gap-3">
            <Mark className="size-10" />
            <p className="text-lg font-semibold tracking-tight">{BIZ.name}</p>
          </div>
          <p className="mt-4 max-w-sm text-[15px] leading-snug text-cream/60">
            Lawn care from spring to fall and snow removal all winter, for homes and small businesses in {BIZ.region}.
          </p>
        </div>
        <div>
          <p className="eyebrow text-cream/45">Explore</p>
          <ul className="mt-4 space-y-2 text-[15px]">
            {NAV.map((n) => (
              <li key={n.href}>
                <a href={n.href} className="text-cream/80 transition-colors hover:text-lawn">
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="eyebrow text-cream/45">Contact</p>
          <ul className="mt-4 space-y-2 text-[15px]">
            <li>
              <a href={LINKS.phone} className="text-cream/80 transition-colors hover:text-lawn">
                {BIZ.phone}
              </a>
            </li>
            <li>
              <a href={LINKS.email} className="text-cream/80 transition-colors hover:text-lawn">
                {BIZ.email}
              </a>
            </li>
            <li>
              <a href="#quote" className="text-cream/80 transition-colors hover:text-lawn">
                Free quote
              </a>
            </li>
          </ul>
        </div>
      </div>

      <p
        data-word
        aria-hidden
        className="display mt-16 flex justify-center overflow-hidden text-[clamp(10rem,38vw,40rem)] leading-[0.78] tracking-[-0.06em] select-none"
      >
        {["A", "2", "Z"].map((l) => (
          <span key={l} data-letter className="stripe-text inline-block pr-[0.02em]">
            {l}
          </span>
        ))}
      </p>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-cream/10 py-6 text-xs text-cream/45">
        <p>
          © <span ref={year} /> {BIZ.name}. {BIZ.state}.
        </p>
        <p>Mowing · Trimming · Cleanups · Plowing · Salting</p>
      </div>
    </footer>
  );
}
