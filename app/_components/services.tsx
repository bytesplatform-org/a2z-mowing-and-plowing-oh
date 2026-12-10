"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { gsap, useGSAP, ScrollTrigger, MQ } from "./gsap";
import { SERVICES, type Service } from "../_lib/site";
import { ArrowUpRight, Eyebrow, Flake, ServiceIcon } from "./ui";

const summer = SERVICES.filter((s) => s.season === "summer");
const winter = SERVICES.filter((s) => s.season === "winter");

function Card({ s, n }: { s: Service; n: number }) {
  const w = s.season === "winter";
  return (
    <article
      data-card
      data-cursor={w ? "Winter" : "Summer"}
      className={`group relative flex h-full max-h-[540px] w-[min(82vw,360px)] shrink-0 flex-col overflow-hidden rounded-[30px] p-3 ${w ? "bg-dusk text-frost" : "bg-soot text-bone"}`}
    >
      <div className="relative flex-1 overflow-hidden rounded-[22px] bg-black/20">
        <div data-art className="absolute inset-y-0 -inset-x-[18%]">
          <Image src={s.photo.src} alt={s.photo.alt} fill sizes="(min-width: 640px) 440px, 100vw" className="object-cover transition-transform duration-700 ease-out-expo group-hover:scale-105" />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-black/25" />
        <span className="absolute top-4 left-4 font-mono text-xs text-white/85">{String(n).padStart(2, "0")}</span>
        <span className="eyebrow absolute top-3 right-3 rounded-full bg-black/35 px-3 py-1.5 text-white backdrop-blur">{s.who}</span>
        <span className={`absolute bottom-3 left-3 grid size-12 place-items-center rounded-full transition-transform duration-700 ease-out-expo group-hover:-rotate-12 ${w ? "bg-frost text-night" : "bg-red text-bone"}`}>
          <ServiceIcon name={s.icon} className="size-6" />
        </span>
      </div>
      <div className="px-3 pt-4 pb-2 [@media(min-height:760px)]:pt-5 [@media(min-height:760px)]:pb-3">
        <h3 className="text-[1.4rem] leading-tight font-semibold tracking-tight">{s.title}</h3>
        <p className={`mt-2 text-[15px] leading-snug [@media(max-height:680px)]:hidden ${w ? "text-frost/70" : "text-bone/70"}`}>{s.blurb}</p>
      </div>
    </article>
  );
}

/**
 * Pinned horizontal run through every service. Summer cards first, then a
 * "the snow comes" card, then winter. The panel itself turns from forest to
 * winter night as the snow card crosses the middle of the screen.
 */
export function Services() {
  const root = useRef<HTMLElement>(null);
  const [half, setHalf] = useState<"summer" | "winter">("summer");
  const tlRef = useRef<gsap.core.Timeline | null>(null);

  useGSAP(
    () => {
      const el = root.current!;
      const track = el.querySelector<HTMLElement>("[data-track]")!;
      const bar = el.querySelector<HTMLElement>("[data-bar]")!;
      const cards = gsap.utils.toArray<HTMLElement>("[data-card]", el);
      const divider = el.querySelector<HTMLElement>("[data-divider]")!;

      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const dist = () => track.scrollWidth - window.innerWidth;
        // where the snow card sits in the run (0..1)
        const turn = () => Math.min(1, Math.max(0, (divider.offsetLeft + divider.offsetWidth / 2 - window.innerWidth / 2) / dist()));

        // header rises in while the panel slides up over the hero lawn
        gsap.from(el.querySelectorAll("[data-head]"), {
          y: 80,
          autoAlpha: 0,
          stagger: 0.1,
          ease: "none",
          scrollTrigger: { trigger: el, start: "top 85%", end: "top 25%", scrub: true },
        });

        // every panel in the run leans with scroll speed, the snow card included
        const panels = [...cards, divider];
        const skew = gsap.quickTo(panels, "skewX", { duration: 0.6, ease: "power3" });
        // onUpdate stops firing when scrolling stops, so settle back upright
        const settle = gsap.delayedCall(0.12, () => skew(0)).pause();
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: el,
            start: "top top",
            end: () => `+=${dist()}`,
            pin: el.querySelector("[data-pin]"),
            scrub: 0.8,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              setHalf(self.progress > turn() ? "winter" : "summer");
              skew(gsap.utils.clamp(-5, 5, self.getVelocity() / -400));
              settle.restart(true);
            },
            onLeave: () => skew(0),
            onLeaveBack: () => skew(0),
          },
        });
        tlRef.current = tl;
        tl.to(track, { x: () => -dist(), duration: 1 }, 0).fromTo(bar, { scaleX: 0 }, { scaleX: 1, duration: 1 }, 0);

        // panels that start off-screen swing in from the right as they enter;
        // the ones already in view when the section arrives stay flat
        panels.forEach((card) => {
          const art = card.querySelector("[data-art]");
          if (art) gsap.fromTo(art, { xPercent: 9 }, { xPercent: -9, ease: "none", scrollTrigger: { trigger: card, containerAnimation: tl, start: "left right", end: "right left", scrub: true } });
          if (card.offsetLeft < window.innerWidth * 0.92) return;
          gsap.fromTo(
            card,
            { rotateY: -28, rotateZ: 3, y: 40, opacity: 0.35, transformOrigin: "0% 50%" },
            {
              rotateY: 0,
              rotateZ: 0,
              y: 0,
              opacity: 1,
              ease: "power2.out",
              scrollTrigger: { trigger: card, containerAnimation: tl, start: "left 100%", end: "left 55%", scrub: true },
            },
          );
        });

        gsap.from(divider.querySelectorAll("[data-flake]"), {
          y: -120,
          rotate: 180,
          opacity: 0,
          stagger: 0.05,
          ease: "power2.out",
          scrollTrigger: { trigger: divider, containerAnimation: tl, start: "left 90%", end: "left 40%", scrub: true },
        });

        return () => {
          settle.kill();
          tlRef.current = null;
        };
      });
    },
    { scope: root },
  );

  const jump = (to: "summer" | "winter") => {
    const st = tlRef.current?.scrollTrigger;
    if (!st) {
      root.current?.querySelector(to === "winter" ? "[data-divider]" : "[data-card]")?.scrollIntoView({ behavior: "smooth", inline: "start", block: "nearest" });
      return;
    }
    const divider = root.current!.querySelector<HTMLElement>("[data-divider]")!;
    const track = root.current!.querySelector<HTMLElement>("[data-track]")!;
    const dist = track.scrollWidth - window.innerWidth;
    const p = to === "summer" ? 0 : Math.min(1, (divider.offsetLeft - 40) / dist);
    window.scrollTo({ top: st.start + (st.end - st.start) * p, behavior: "smooth" });
    ScrollTrigger.update();
  };

  return (
    <section ref={root} id="services" className={`relative z-10 -mt-[100svh] rounded-t-[40px] text-bone transition-colors duration-[1200ms] ${half === "winter" ? "bg-night" : "bg-coal"}`} aria-labelledby="services-title">
      <div data-pin className="relative flex h-svh min-h-[640px] flex-col overflow-x-auto overflow-y-hidden motion-safe:overflow-x-hidden">
        <div className="flex flex-wrap items-end justify-between gap-6 px-6 pt-[clamp(5rem,11svh,7rem)] sm:px-12 lg:px-16">
          <div data-head>
            <Eyebrow className="text-flare">Services</Eyebrow>
            <h2 id="services-title" className="display mt-4 text-[clamp(2.4rem,min(6vw,8.5svh),5.8rem)]">
              Two seasons.
              <br />
              <span className="text-bone/45">One crew.</span>
            </h2>
          </div>
          <div data-head className="flex flex-col items-end gap-4">
            <div className="flex gap-2 rounded-full bg-white/8 p-1.5 ring-1 ring-white/10" role="group" aria-label="Jump to season">
              {(["summer", "winter"] as const).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => jump(k)}
                  aria-pressed={half === k}
                  className={`rounded-full px-5 py-2.5 text-sm font-medium capitalize transition-colors duration-500 ${half === k ? (k === "summer" ? "bg-red text-bone" : "bg-frost text-night") : "text-bone/70 hover:text-bone"}`}
                >
                  {k} <span className="opacity-60">({k === "summer" ? summer.length : winter.length})</span>
                </button>
              ))}
            </div>
            <a href="#quote" className="group hidden items-center gap-2 text-sm text-bone/70 hover:text-bone sm:flex">
              Not sure what you need? Ask us
              <ArrowUpRight className="size-4 transition-transform duration-500 group-hover:rotate-45" />
            </a>
          </div>
        </div>

        <div className="relative mt-[clamp(1rem,3svh,2rem)] min-h-0 flex-1 py-1 [perspective:1600px]">
          <div data-track className="flex h-full w-max items-center gap-4 px-6 sm:px-12 lg:px-16">
            {summer.map((s, i) => (
              <Card key={s.title} s={s} n={i + 1} />
            ))}

            <div
              data-divider
              className="relative flex h-full max-h-[540px] w-[min(86vw,520px)] shrink-0 flex-col justify-between overflow-hidden rounded-[30px] bg-frost p-8 text-night"
            >
              {Array.from({ length: 9 }, (_, i) => (
                <span key={i} data-flake className="absolute text-night/25" style={{ left: `${(i * 37) % 90}%`, top: `${(i * 53) % 80}%` }}>
                  <Flake className="size-6" />
                </span>
              ))}
              <p className="eyebrow relative">When the weather turns</p>
              <p className="display relative text-[clamp(2.6rem,5vw,4.4rem)]">
                Then the
                <br />
                snow comes.
              </p>
              <p className="relative max-w-xs text-[15px] leading-snug text-night/70">Same brothers, same number. The mowers go on the trailer and the plows go on the trucks, for lots, drive aisles and driveways.</p>
            </div>

            {winter.map((s, i) => (
              <Card key={s.title} s={s} n={summer.length + i + 1} />
            ))}
            <div className="w-6 shrink-0 sm:w-12" aria-hidden />
          </div>
        </div>

        <div className="mx-6 mt-[clamp(0.75rem,2.5svh,1.5rem)] mb-[clamp(1rem,3svh,2rem)] flex items-center gap-4 sm:mx-12 lg:mx-16">
          <span className="eyebrow w-16 text-bone/60">{half}</span>
          <div className="relative h-px flex-1 bg-white/15">
            <div data-bar className={`absolute inset-0 origin-left transition-colors duration-500 ${half === "winter" ? "bg-frost" : "bg-red"}`} />
          </div>
          <span className="eyebrow text-bone/60">{String(SERVICES.length).padStart(2, "0")} services</span>
        </div>
      </div>
    </section>
  );
}
