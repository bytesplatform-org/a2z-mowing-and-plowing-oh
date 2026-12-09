"use client";

import { useRef } from "react";
import { gsap, useGSAP, ScrollTrigger, MQ } from "./gsap";
import { AREAS, BIZ, LINKS } from "../_lib/site";
import { CTA, Eyebrow, Pin } from "./ui";

// where each town sits on the radar (angle in degrees, ring 0..1)
const PLACES = [[-35, 0.82], [25, 0.5], [95, 0.78], [150, 0.42], [200, 0.84], [245, 0.58], [300, 0.36], [335, 0.66]];
const SPOTS = AREAS.map((name, i) => ({ name, a: PLACES[i % PLACES.length][0], r: PLACES[i % PLACES.length][1] }));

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
        gsap.fromTo(el, { borderRadius: 80 }, { borderRadius: 40, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "top 30%", scrub: true } });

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
    <section ref={root} id="area" className="relative z-10 -mt-10 overflow-hidden rounded-t-[40px] bg-forest pt-24 pb-20 text-cream" aria-labelledby="area-title">
      <div className="grid items-center gap-14 px-6 sm:px-12 lg:grid-cols-2 lg:px-16">
        <div>
          <Eyebrow className="text-lawn">Service area</Eyebrow>
          <h2 id="area-title" className="display mt-5 text-[clamp(2.8rem,6vw,6rem)]">
            Close to home in {BIZ.region}.
          </h2>
          <p className="mt-6 max-w-md text-[17px] leading-snug text-cream/70">
            We keep our routes tight so the crew is never far away, which is how the plow gets to you early on a snow day. Not sure you&apos;re in range? Text us your address.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <CTA href={LINKS.sms}>Text your address</CTA>
            <CTA href="#quote" variant="glass" icon={false}>
              Request a quote
            </CTA>
          </div>
        </div>

        <div data-radar className="relative mx-auto aspect-square w-full max-w-[520px]" aria-label={`Towns we serve: ${AREAS.join(", ")}`} role="img">
          {[1, 0.75, 0.5, 0.25].map((s) => (
            <div key={s} className="absolute rounded-full ring-1 ring-cream/12" style={{ inset: `${(1 - s) * 50}%` }} />
          ))}
          <div className="absolute inset-0 rounded-full motion-safe:animate-[spin_6s_linear_infinite] bg-[conic-gradient(from_0deg,rgba(143,209,74,.45),transparent_22%)]" />
          <div className="absolute top-1/2 left-1/2 grid size-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-lawn text-forest shadow-[0_0_0_10px_rgba(143,209,74,.15)]">
            <Pin className="size-6" />
          </div>
          {SPOTS.map((s) => {
            const rad = (s.a * Math.PI) / 180;
            const x = (50 + Math.cos(rad) * s.r * 50).toFixed(2);
            const y = (50 + Math.sin(rad) * s.r * 50).toFixed(2);
            return (
              <span key={s.name} data-spot className="absolute flex -translate-x-1/2 -translate-y-1/2 items-center gap-2" style={{ left: `${x}%`, top: `${y}%` }}>
                <span className="relative grid size-3 place-items-center">
                  <span className="absolute inset-0 rounded-full bg-lawn motion-safe:animate-ping" />
                  <span className="relative size-2 rounded-full bg-lawn" />
                </span>
                <span className="rounded-full bg-pine/90 px-2.5 py-1 text-xs whitespace-nowrap text-cream/90">{s.name}</span>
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
                  {(r ? [...AREAS].reverse() : AREAS).map((a) => (
                    <span key={a} className="flex items-center">
                      <span className={r ? "text-lawn" : "outline-type text-cream/70"}>{a}</span>
                      <span className="mx-[0.35em] inline-block size-[0.18em] rounded-full bg-current text-lawn" />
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
