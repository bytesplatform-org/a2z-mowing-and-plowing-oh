"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, useGSAP, MQ } from "./gsap";
import { BIZ, LINKS, WORK } from "../_lib/site";
import { ArrowUpRight, Eyebrow, Facebook } from "./ui";

// grid slots 0..8, the centre (4) holds WORK[0]
const ORDER = [1, 2, 3, 4, 0, 5, 6, 7, 8];

/**
 * "Our work": arrives as one full-bleed photo of a striped lawn, which then
 * shrinks into the middle of a 3 × 3 mosaic while the other eight jobs fly in
 * from the edges of the screen to fill the grid around it.
 */
export function Work() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current!;
      const q = gsap.utils.selector(el);
      const tiles = q("[data-tile]");
      const centre = tiles[4];

      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const vw = () => window.innerWidth;
        const vh = () => window.innerHeight;
        // layout offsets ignore transforms, so these stay right however far the timeline has run
        const box = (t: HTMLElement) => {
          const grid = t.offsetParent as HTMLElement;
          return { cx: grid.offsetLeft + t.offsetLeft + t.offsetWidth / 2, cy: grid.offsetTop + t.offsetTop + t.offsetHeight / 2, w: t.offsetWidth, h: t.offsetHeight };
        };
        const toMiddle = (t: HTMLElement) => {
          const b = box(t);
          return { x: vw() / 2 - b.cx, y: vh() / 2 - b.cy };
        };

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: 0.8, invalidateOnRefresh: true },
        });

        tl.fromTo(
          centre,
          {
            x: () => toMiddle(centre).x,
            y: () => toMiddle(centre).y,
            scale: () => Math.max(vw() / box(centre).w, vh() / box(centre).h) * 1.01,
            borderRadius: 0,
          },
          { x: 0, y: 0, scale: 1, borderRadius: 24, duration: 0.6, ease: "power2.inOut" },
          0,
        )
          .to(q("[data-intro]"), { autoAlpha: 0, y: -60, duration: 0.18 }, 0.05)
          .fromTo(q("[data-tile]:not([data-centre]) img"), { scale: 1.4 }, { scale: 1, duration: 0.6 }, 0.15);

        tiles.forEach((t, i) => {
          if (i === 4) return;
          const col = (i % 3) - 1;
          const row = Math.floor(i / 3) - 1;
          tl.fromTo(
            t,
            { x: () => col * vw() * 0.7, y: () => row * vh() * 0.8, rotate: col * 14 + row * 6, scale: 0.6, autoAlpha: 0 },
            { x: 0, y: 0, rotate: 0, scale: 1, autoAlpha: 1, duration: 0.45, ease: "power3.out" },
            0.18 + Math.abs(col + row * 0.5) * 0.04,
          );
        });

        tl.fromTo(q("[data-outro]"), { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.12 }, 0.68).to({}, { duration: 0.2 }, 0.8);
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="work" className="relative z-10 -mt-10 h-[340svh] rounded-t-[40px] bg-forest text-cream motion-reduce:h-auto" aria-labelledby="work-title">
      <div data-stage className="sticky top-0 h-svh min-h-[620px] overflow-hidden rounded-t-[40px] motion-reduce:static motion-reduce:h-auto">
        <div className="absolute inset-x-3 top-20 bottom-24 grid grid-cols-[1fr_1.5fr_1fr] grid-rows-[1fr_1.35fr_1fr] gap-2 sm:inset-x-10 sm:top-24 sm:gap-3 lg:inset-x-16 motion-reduce:relative motion-reduce:inset-auto motion-reduce:h-[90svh] motion-reduce:p-6">
          {ORDER.map((w, i) => {
            const photo = WORK[w];
            return (
              <figure
                key={photo.src}
                data-tile
                {...(i === 4 ? { "data-centre": true } : {})}
                className={`relative overflow-hidden rounded-[24px] bg-pine will-change-transform ${i === 4 ? "z-10" : ""}`}
              >
                <Image src={photo.src} alt={photo.alt} fill sizes={i === 4 ? "100vw" : "(min-width: 1024px) 30vw, 40vw"} className="object-cover" />
              </figure>
            );
          })}
        </div>

        {/* over the full-bleed photo at the start */}
        <div data-intro className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-end bg-gradient-to-t from-black/55 via-transparent to-transparent px-6 pb-16 sm:px-12 lg:px-16 motion-reduce:hidden">
          <Eyebrow className="text-lawn">Our recent work</Eyebrow>
          <h2 id="work-title" className="display mt-4 max-w-[14ch] text-[clamp(3rem,8vw,8rem)]">
            Both seasons, all over the county.
          </h2>
        </div>

        {/* once the mosaic has formed */}
        <div data-outro className="absolute inset-x-0 bottom-6 z-20 flex flex-wrap items-center justify-center gap-3 px-6 motion-reduce:relative motion-reduce:pb-10">
          <p className="rounded-full bg-black/40 px-5 py-3 text-sm text-cream backdrop-blur">Properties we&apos;ve been out on around {BIZ.region}.</p>
          <a href={LINKS.facebook} target="_blank" rel="noreferrer" data-magnetic className="group inline-flex h-12 items-center gap-2 rounded-full bg-lawn pr-1.5 pl-5 text-sm font-medium text-forest">
            <Facebook className="size-4" /> More on Facebook
            <span className="grid size-9 place-items-center rounded-full bg-forest text-lawn transition-transform duration-500 group-hover:rotate-45">
              <ArrowUpRight className="size-4" />
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}
