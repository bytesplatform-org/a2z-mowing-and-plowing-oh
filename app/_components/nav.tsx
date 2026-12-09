"use client";

import { useRef, useState } from "react";
import { gsap, useGSAP, ScrollTrigger, MQ } from "./gsap";
import { afterIntro } from "../_lib/intro";
import { BIZ, LINKS, NAV } from "../_lib/site";
import { ArrowUpRight, Logo, Phone } from "./ui";

/**
 * Three floating pills (mark, links, quote) in the style of the references.
 * Slides away while scrolling down, comes back on the way up.
 */
export function Nav() {
  const root = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(false);

  useGSAP(
    () => {
      const el = root.current!;
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        gsap.set(el.querySelectorAll("[data-pill]"), { y: -90, autoAlpha: 0 });
        const stop = afterIntro(() => {
          gsap.to(el.querySelectorAll("[data-pill]"), { y: 0, autoAlpha: 1, duration: 1.2, stagger: 0.08, ease: "expo.out", delay: 0.5 });
        });
        const show = gsap.quickTo(el, "yPercent", { duration: 0.6, ease: "power3.out" });
        const st = ScrollTrigger.create({
          start: 0,
          end: "max",
          onUpdate: (self) => {
            if (self.scroll() < 120) show(0);
            else show(self.direction === 1 ? -160 : 0);
          },
        });
        return () => {
          stop();
          st.kill();
        };
      });
    },
    { scope: root },
  );

  return (
    <header ref={root} className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5 sm:pt-4">
      <nav className="flex items-center justify-between gap-3" aria-label="Main">
        <a data-pill href="#top" className="flex h-12 items-center gap-2 rounded-full bg-paper/95 pr-5 pl-2 text-forest shadow-[0_8px_30px_-12px_rgba(0,0,0,.35)] backdrop-blur" aria-label={`${BIZ.name}, back to top`}>
          <Logo className="w-[58px]" preload />
          <span className="text-[15px] leading-none font-semibold tracking-tight">
            A2Z <span className="hidden font-normal text-forest/55 sm:inline">Mowing &amp; Plowing</span>
          </span>
        </a>

        <ul data-pill className="hidden h-12 items-center gap-1 rounded-full bg-paper/80 px-1.5 text-[14px] text-forest shadow-[0_8px_30px_-12px_rgba(0,0,0,.35)] backdrop-blur-md lg:flex">
          {NAV.map((n) => (
            <li key={n.href}>
              <a href={n.href} className="block rounded-full px-4 py-2 transition-colors hover:bg-forest hover:text-cream">
                {n.label}
              </a>
            </li>
          ))}
        </ul>

        <div data-pill className="flex items-center gap-2">
          <a href={LINKS.phone} className="hidden h-12 items-center gap-2 rounded-full bg-paper/95 px-5 text-[14px] font-medium text-forest shadow-[0_8px_30px_-12px_rgba(0,0,0,.35)] backdrop-blur md:flex">
            <Phone className="size-4" />
            {BIZ.phone}
          </a>
          <a href="#quote" data-magnetic className="group hidden h-12 items-center gap-2 rounded-full bg-forest pr-1.5 pl-5 text-[14px] font-medium text-cream sm:flex">
            Free quote
            <span className="grid size-9 place-items-center rounded-full bg-lawn text-forest transition-transform duration-500 group-hover:rotate-45">
              <ArrowUpRight className="size-4" />
            </span>
          </a>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            className="grid size-12 place-items-center rounded-full bg-paper/95 text-forest shadow-[0_8px_30px_-12px_rgba(0,0,0,.35)] lg:hidden"
          >
            <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
            <span className="relative block h-3 w-5">
              <span className={`absolute left-0 h-[1.5px] w-full bg-current transition-all duration-300 ${open ? "top-1.5 rotate-45" : "top-0"}`} />
              <span className={`absolute left-0 h-[1.5px] w-full bg-current transition-all duration-300 ${open ? "top-1.5 -rotate-45" : "top-3"}`} />
            </span>
          </button>
        </div>
      </nav>

      <div
        id="mobile-menu"
        className={`mt-2 overflow-hidden rounded-[28px] bg-forest text-cream transition-[clip-path,opacity] duration-700 ease-out-expo lg:hidden ${open ? "opacity-100 [clip-path:inset(0_0_0_0_round_28px)]" : "pointer-events-none opacity-0 [clip-path:inset(0_0_100%_0_round_28px)]"}`}
      >
        <ul className="p-3">
          {[...NAV, { label: "Free quote", href: "#quote" }].map((n, i) => (
            <li key={n.href}>
              <a
                href={n.href}
                onClick={() => setOpen(false)}
                className="display flex items-center justify-between border-b border-cream/10 px-3 py-4 text-[2.1rem] last:border-0"
              >
                {n.label}
                <span className="eyebrow text-lawn">0{i + 1}</span>
              </a>
            </li>
          ))}
        </ul>
        <a href={LINKS.phone} className="flex items-center gap-2 bg-lawn px-6 py-4 font-medium text-forest">
          <Phone className="size-4" /> Call {BIZ.phone}
        </a>
      </div>
    </header>
  );
}
