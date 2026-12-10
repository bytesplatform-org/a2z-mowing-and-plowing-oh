"use client";

import { useRef, useState } from "react";
import { gsap, useGSAP, MQ } from "./gsap";
import { BIZ, FAQ, LINKS } from "../_lib/site";
import { CTA, Eyebrow, Google, Plus } from "./ui";

/** The questions people ask before they call. One open at a time; rows rise in as you arrive. */
export function Faq() {
  const root = useRef<HTMLElement>(null);
  const [open, setOpen] = useState<number | null>(0);

  useGSAP(
    () => {
      const el = root.current!;
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        gsap.fromTo(el, { borderTopLeftRadius: 80, borderTopRightRadius: 80 }, { borderTopLeftRadius: 40, borderTopRightRadius: 40, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "top 30%", scrub: true } });
        gsap.from(el.querySelectorAll("[data-row]"), { y: 40, autoAlpha: 0, stagger: 0.06, duration: 1, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 65%" } });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="faq" className="relative z-10 -mt-10 rounded-t-[40px] bg-bone px-6 pt-24 pb-28 text-coal sm:px-12 lg:px-16" aria-labelledby="faq-title">
      <div className="grid gap-12 lg:grid-cols-[1fr_1.4fr]">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <Eyebrow className="opacity-60">Questions</Eyebrow>
          <h2 id="faq-title" className="display mt-5 text-[clamp(2.8rem,6vw,6rem)]">
            Asked before
            <br />
            the first cut.
          </h2>
          <p className="mt-6 max-w-sm text-[17px] leading-snug text-coal/70">
            Anything else, call and ask for Alec or Zach. Our customers leave their own words on our Google profile.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <CTA href={LINKS.phone} variant="dark">
              {`Call ${BIZ.phone}`}
            </CTA>
            <a href={LINKS.google} target="_blank" rel="noreferrer" className="inline-flex h-12 items-center gap-2 rounded-full bg-paper px-5 text-[15px] font-medium ring-1 ring-coal/15 transition-colors hover:bg-white">
              <Google className="size-4" /> Read our reviews
            </a>
          </div>
        </div>

        <ul className="border-t border-coal/15">
          {FAQ.map((f, i) => {
            const isOpen = open === i;
            return (
              <li key={f.q} data-row className="border-b border-coal/15">
                <h3>
                  <button
                    type="button"
                    onClick={() => setOpen(isOpen ? null : i)}
                    aria-expanded={isOpen}
                    aria-controls={`faq-${i}`}
                    className="group flex w-full items-center justify-between gap-6 py-6 text-left text-[clamp(1.15rem,1.8vw,1.5rem)] font-semibold tracking-tight"
                  >
                    <span className="transition-transform duration-500 ease-out-expo group-hover:translate-x-1.5">{f.q}</span>
                    <span className={`grid size-10 shrink-0 place-items-center rounded-full transition-all duration-500 ease-out-expo ${isOpen ? "rotate-45 bg-coal text-flare" : "bg-coal/8 text-coal group-hover:bg-coal/15"}`}>
                      <Plus className="size-4" />
                    </span>
                  </button>
                </h3>
                <div
                  id={`faq-${i}`}
                  role="region"
                  className={`grid transition-[grid-template-rows,opacity] duration-600 ease-out-expo ${isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}
                >
                  <div className="overflow-hidden">
                    <p className="max-w-2xl pb-7 text-[16px] leading-relaxed text-coal/70">{f.a}</p>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
