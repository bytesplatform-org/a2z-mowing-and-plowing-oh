"use client";

import { useRef } from "react";
import { gsap, useGSAP, ScrollTrigger, MQ } from "./gsap";
import { AREAS, BIZ, LINKS, TOWNS } from "../_lib/site";
import { CTA, Eyebrow, Google, Pin } from "./ui";

// where each town sits on the radar, roughly by real bearing from Nelsonville
const SPOTS = AREAS.map((a) => ({ name: a.name, a: a.angle, r: a.r }));

/**
 * Service area: a radar sweeping over the towns we cover, and two rows of
 * huge outlined town names that run faster the harder you scroll.
 */
export function Area() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current!;
      const q = gsap.utils.selector(el);
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        gsap.fromTo(el, { borderTopLeftRadius: 80, borderTopRightRadius: 80 }, { borderTopLeftRadius: 40, borderTopRightRadius: 40, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "top 30%", scrub: true } });

        // marquees: base drift plus a kick from scroll velocity
        const rows = q("[data-row]");
        const loops = rows.map((row, i) =>
          gsap.fromTo(row, { xPercent: i ? -50 : 0 }, { xPercent: i ? 0 : -50, duration: 38, ease: "none", repeat: -1 }),
        );
        const st = ScrollTrigger.create({
          trigger: el,
          start: "top bottom",
          end: "bottom top",
          onUpdate: (self) => {
            const dir = self.direction;
            const kick = 1 + Math.min(5, Math.abs(self.getVelocity()) / 400);
            loops.forEach((l) => {
              gsap.killTweensOf(l);
              l.timeScale(kick * dir);
              gsap.to(l, { timeScale: dir, duration: 1.2, ease: "power2.out" });
            });
          },
        });

        gsap.from(q("[data-spot]"), {
          scale: 0,
          autoAlpha: 0,
          stagger: 0.08,
          duration: 0.9,
          ease: "back.out(2.4)",
          scrollTrigger: { trigger: q("[data-radar]")[0], start: "top 75%" },
        });
        return () => st.kill();
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="area" className="relative z-10 -mt-10 overflow-hidden rounded-t-[40px] bg-coal pt-24 pb-20 text-bone" aria-labelledby="area-title">
      <div className="grid items-center gap-14 px-6 sm:px-12 lg:grid-cols-2 lg:px-16">
        <div>
          <Eyebrow className="text-flare">Service area</Eyebrow>
          <h2 id="area-title" className="display mt-5 text-[clamp(2.8rem,6vw,6rem)]">
            Based in {BIZ.city}. Working the hills around it.
          </h2>
          <p className="mt-6 max-w-md text-[17px] leading-snug text-bone/70">
            We work out of Nelsonville and cover Athens, The Plains, Glouster, Chauncey, Hemlock, Buchtel and Logan. If you&apos;re near one of those and not sure whether you&apos;re in range, call and ask.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <CTA href={LINKS.phone}>{`Call ${BIZ.phone}`}</CTA>
            <a href={LINKS.google} target="_blank" rel="noreferrer" className="inline-flex h-12 items-center gap-2 rounded-full bg-white/10 px-5 text-[15px] font-medium text-white ring-1 ring-white/20 transition-colors hover:bg-white/20">
              <Google className="size-4" /> Find us on Google
            </a>
          </div>
        </div>

        <div data-radar className="relative mx-auto aspect-square w-full max-w-[520px]" aria-label={`Towns we serve: ${TOWNS.join(", ")}`} role="img">
          {[1, 0.75, 0.5, 0.25].map((s) => (
            <div key={s} className="absolute rounded-full ring-1 ring-bone/12" style={{ inset: `${(1 - s) * 50}%` }} />
          ))}
          <div className="absolute inset-0 rounded-full motion-safe:animate-[spin_6s_linear_infinite] bg-[conic-gradient(from_0deg,rgba(210,28,36,.5),transparent_22%)]" />
          <div className="absolute top-1/2 left-1/2 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center">
            <span className="grid size-14 place-items-center rounded-full bg-red text-bone shadow-[0_0_0_10px_rgba(210,28,36,.2)]">
              <Pin className="size-6" />
            </span>
            <span className="absolute top-full mt-2 rounded-full bg-red px-3 py-1 text-xs font-semibold whitespace-nowrap text-bone">{BIZ.city} · home base</span>
          </div>
          {SPOTS.map((s) => {
            const rad = (s.a * Math.PI) / 180;
            const x = (50 + Math.cos(rad) * s.r * 50).toFixed(2);
            const y = (50 + Math.sin(rad) * s.r * 50).toFixed(2);
            return (
              <span key={s.name} data-spot className="absolute flex -translate-x-1/2 -translate-y-1/2 items-center gap-2" style={{ left: `${x}%`, top: `${y}%` }}>
                <span className="relative grid size-3 place-items-center">
                  <span className="absolute inset-0 rounded-full bg-red motion-safe:animate-ping" />
                  <span className="relative size-2 rounded-full bg-red" />
                </span>
                <span className="rounded-full bg-soot/90 px-2.5 py-1 text-xs whitespace-nowrap text-bone/90">{s.name}</span>
              </span>
            );
          })}
        </div>
      </div>

      <div className="mt-24 space-y-2 select-none" aria-hidden>
        {[0, 1].map((r) => (
          <div key={r} className="overflow-hidden whitespace-nowrap">
            <div data-row className="inline-flex w-max">
              {[0, 1].map((dup) => (
                <span key={dup} className="display flex items-center text-[clamp(3.6rem,10vw,9.5rem)] leading-[1.05]">
                  {(r ? [...TOWNS].reverse() : TOWNS).map((a) => (
                    <span key={a} className="flex items-center">
                      <span className={r ? "text-flare" : "outline-type text-bone/70"}>{a}</span>
                      <span className="mx-[0.35em] inline-block size-[0.18em] rounded-full bg-current text-flare" />
                    </span>
                  ))}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
