"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, useGSAP, MQ } from "./gsap";
import { afterIntro } from "../_lib/intro";
import { BIZ, LINKS, PHOTOS } from "../_lib/site";
import { ArrowUpRight, CTA, ServiceIcon } from "./ui";
import { StripeReveal, bandClip } from "./stripe-reveal";

const BADGE = "A TO Z · MOWING · PLOWING · ALL YEAR · ";
const BANDS = 10;
// where the mowing passes sit on the scrubbed timeline (0..1)
const PASS_AT = 0.3;
const PASS_GAP = 0.05;
const PASS_LEN = 0.12;

/**
 * The hero is a 360svh-tall sticky stage built from the crew's own photos:
 *  - 0 → 160svh  copy lifts away, the frame opens to full bleed and the camera
 *                eases back off the wide shot, then the close-up is laid down
 *                over it in ten alternating passes, like a mower striping a lawn
 *  - 160 → 260svh the services panel slides up over the finished lawn
 */
export function Hero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current!;
      const q = gsap.utils.selector(el);
      const stripe = el.querySelector<HTMLElement>("[data-stripe-n]")!;

      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        gsap.set(q("[data-line] > span"), { yPercent: 120 });
        gsap.set(q("[data-rise]"), { y: 24, autoAlpha: 0 });
        gsap.set(q("[data-card]"), { y: 80, autoAlpha: 0, rotateX: -25, transformOrigin: "50% 100%" });
        gsap.set(q("[data-frame]"), { "--inset": "48px", "--radius": "60px" });

        let settled = false;
        const stopIntro = afterIntro(() => {
          gsap
            .timeline({ delay: 0.35, defaults: { ease: "expo.out" }, onComplete: () => (settled = true) })
            .to(q("[data-frame]"), { "--inset": "12px", "--radius": "32px", duration: 2.2, ease: "power3.inOut" }, 0)
            .to(q("[data-line] > span"), { yPercent: 0, duration: 1.4, stagger: 0.12 }, 0.4)
            .to(q("[data-rise]"), { y: 0, autoAlpha: 1, duration: 1.1, stagger: 0.08 }, 0.8)
            .to(q("[data-card]"), { y: 0, autoAlpha: 1, rotateX: 0, duration: 1.4, stagger: 0.1 }, 0.95);
        });

        const exitTargets = q("[data-copy], [data-card], [data-hint]");
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          // the counter follows the scrubbed timeline, not the raw scroll position
          onUpdate: () => {
            const passes = Math.floor((tl.time() - PASS_AT) / PASS_GAP) + 1;
            stripe.textContent = String(Math.min(BANDS, Math.max(1, passes))).padStart(2, "0");
          },
          scrollTrigger: {
            trigger: el,
            start: "top top",
            end: () => `+=${window.innerHeight * 1.6}`,
            scrub: 0.6,
            onUpdate: (self) => {
              if (settled && self.progress < 0.002) gsap.set(exitTargets, { clearProps: "transform,opacity,visibility" });
            },
          },
        });
        tl.to(q("[data-copy]"), { y: -120, autoAlpha: 0, duration: 0.16 }, 0)
          .to(q("[data-card]"), { y: 120, autoAlpha: 0, duration: 0.14, stagger: 0.02 }, 0)
          .to(q("[data-hint]"), { autoAlpha: 0, duration: 0.05 }, 0)
          .to(q("[data-copyshade]"), { opacity: 0.35, duration: 0.2 }, 0)
          .to(q("[data-frame]"), { "--inset": "0px", "--radius": "0px", duration: 0.2 }, 0)
          .fromTo(q("[data-base]"), { scale: 1.14 }, { scale: 1, duration: 0.6, ease: "power1.inOut" }, 0)
          .to(q("[data-shade]"), { opacity: 1, duration: 0.25 }, 0.05)
          .fromTo(q("[data-reveal] [data-zoom]"), { scale: 1.12 }, { scale: 1, duration: 0.7, ease: "power1.out" }, PASS_AT)
          .fromTo(q("[data-cap] [data-cap-line] > span"), { yPercent: 110 }, { yPercent: 0, duration: 0.1, stagger: 0.03 }, 0.28)
          .fromTo(q("[data-cap-meta]"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.06 }, 0.34)
          .to(q("[data-cap]"), { autoAlpha: 0, y: -40, duration: 0.08 }, 0.92);
        q("[data-reveal] [data-band]").forEach((band, i) => {
          tl.fromTo(
            band,
            { clipPath: bandClip(i, BANDS, false) },
            { clipPath: bandClip(i, BANDS, true), duration: PASS_LEN, ease: "power2.inOut", immediateRender: false },
            PASS_AT + i * PASS_GAP,
          );
        });

        // the next panel sliding over dims the lawn a little
        gsap.to(q("[data-dim]"), {
          opacity: 0.55,
          ease: "none",
          scrollTrigger: { trigger: el, start: () => `top+=${window.innerHeight * 1.6} top`, end: () => `+=${window.innerHeight}`, scrub: true },
        });

        return () => stopIntro();
      });

      mm.add(MQ.reduce, () => {
        gsap.set(q("[data-frame]"), { "--inset": "12px", "--radius": "32px" });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="top" className="relative h-[360svh]" aria-label="Welcome">
      <div className="sticky top-0 h-svh min-h-[600px] overflow-hidden [perspective:1400px]">
        {/* the wide shot, then the close-up striped over it */}
        <div data-base className="absolute inset-0">
          <Image src={PHOTOS.mowerStripes.src} alt={PHOTOS.mowerStripes.alt} fill preload sizes="100vw" className="object-cover object-[46%_62%]" />
        </div>
        <div data-shade className="pointer-events-none absolute inset-0 bg-black/20 opacity-0" />
        <div data-reveal className="absolute inset-0 motion-reduce:hidden">
          <StripeReveal photo={PHOTOS.houseStripes} bands={BANDS} position="50% 64%" />
        </div>

        {/* shade so copy reads over the photo */}
        <div data-copyshade className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(12,8,9,.78),rgba(12,8,9,.42)_42%,transparent_72%)]" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-black/35 to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/55 to-transparent" />
        <div data-dim className="pointer-events-none absolute inset-0 bg-coal opacity-0" />

        {/* cream frame: a rounded window cut out of the page with a giant shadow */}
        <div
          data-frame
          className="pointer-events-none absolute z-10 [inset:var(--inset,12px)] rounded-[var(--radius,32px)] shadow-[0_0_0_100vmax_var(--color-bone)]"
        />

        <div data-copy className="absolute inset-x-0 top-[17%] z-20 px-6 sm:top-[19%] sm:px-12 lg:px-16">
          <p data-rise className="eyebrow mb-5 inline-flex items-center gap-2 rounded-full bg-black/35 px-3 py-1.5 text-bone ring-1 ring-white/15 backdrop-blur">
            <span className="size-1.5 rounded-full bg-red" />
            Family-run · {BIZ.city}, {BIZ.state}
          </p>
          <h1 className="display text-[clamp(3.4rem,8.6vw,9rem)] text-bone drop-shadow-[0_6px_40px_rgba(0,0,0,.25)]">
            <span data-line className="line-mask block">
              <span className="block">Every season,</span>
            </span>
            <span data-line className="line-mask flex items-center gap-[0.18em]">
              <span className="block">handled.</span>
              <span data-rise className="relative hidden size-[0.78em] shrink-0 sm:block">
                <svg viewBox="0 0 100 100" className="spin-slow absolute inset-0 size-full text-bone" aria-hidden>
                  <defs>
                    <path id="badge-circle" d="M50 50m-38 0a38 38 0 1 1 76 0a38 38 0 1 1-76 0" />
                  </defs>
                  <text className="fill-current font-mono text-[9.6px] tracking-[0.18em]">
                    <textPath href="#badge-circle">{BADGE}</textPath>
                  </text>
                </svg>
                <span className="absolute inset-[30%] grid place-items-center rounded-full bg-red text-bone">
                  <ServiceIcon name="mower" className="size-[55%]" />
                </span>
              </span>
            </span>
          </h1>
          <p data-rise className="mt-6 max-w-[30rem] text-[17px] leading-snug text-bone/85">
            Mowing all season, plowing all winter. Residential and commercial lawn care, mulch and landscaping, then snow plowing and salting for homes and businesses across {BIZ.region}.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <span data-rise>
              <CTA href="#quote" variant="lawn">
                Get a free quote
              </CTA>
            </span>
            <span data-rise>
              <CTA href={LINKS.phone} variant="glass" icon={false}>
                {`Call ${BIZ.phone}`}
              </CTA>
            </span>
          </div>
        </div>

        {/* the brothers, top right */}
        <div data-card className="absolute top-[17%] right-6 z-20 hidden w-64 overflow-hidden rounded-[26px] bg-red text-bone lg:right-16 lg:block">
          <div className="relative h-36">
            <Image src={PHOTOS.brothers.src} alt={PHOTOS.brothers.alt} fill sizes="256px" className="object-cover object-[50%_22%]" />
          </div>
          <div className="p-4">
            <p className="text-lg leading-tight font-semibold tracking-tight">Two brothers, two seasons</p>
            <p className="mt-1 text-[13px] leading-snug text-bone/85">{BIZ.owners} cut grass all summer and push snow all winter.</p>
          </div>
        </div>

        {/* summer / winter cards */}
        <div className="absolute inset-x-5 bottom-6 z-20 grid gap-3 sm:inset-x-10 md:grid-cols-2 lg:right-auto lg:left-16 lg:w-[min(820px,60vw)]">
          {[
            { season: "Spring → Fall", title: "Lawn & landscaping", body: "Mowing, trimming, edging, mulch beds and landscaping.", photo: PHOTOS.stripesField, icon: "mower" as const },
            { season: "First snow → Thaw", title: "Snow & ice", body: "Plowing and salting for businesses and driveways.", photo: PHOTOS.truckSnowWide, icon: "plow" as const },
          ].map((c, i) => (
            <a
              key={c.title}
              data-card
              href="#services"
              data-cursor="Explore"
              className={`group relative ${i ? "hidden md:block" : ""}`}
            >
              <div className="bite flex items-center gap-4 rounded-[26px] bg-paper/95 p-3 pr-16 backdrop-blur [--bite:34px]">
                <div className="relative size-[84px] shrink-0 overflow-hidden rounded-[20px]">
                  <Image src={c.photo.src} alt="" fill sizes="84px" className="object-cover transition-transform duration-700 ease-out-expo group-hover:scale-110" />
                  <span className={`absolute bottom-1.5 left-1.5 grid size-7 place-items-center rounded-full ${i ? "bg-night text-frost" : "bg-red text-bone"}`}>
                    <ServiceIcon name={c.icon} className="size-4" />
                  </span>
                </div>
                <div>
                  <p className="eyebrow text-coal/50">{c.season}</p>
                  <p className="mt-1 text-xl font-semibold tracking-tight text-coal">{c.title}</p>
                  <p className="mt-0.5 text-[13px] leading-snug text-coal/65">{c.body}</p>
                </div>
              </div>
              <span className="absolute top-0 right-0 grid size-[54px] place-items-center rounded-full bg-coal text-flare transition-transform duration-500 ease-out-expo group-hover:rotate-45">
                <ArrowUpRight className="size-5" />
              </span>
            </a>
          ))}
        </div>

        <div data-hint className="absolute right-10 bottom-8 z-20 hidden items-center gap-3 text-bone lg:flex">
          <span className="eyebrow">Scroll</span>
          <span className="relative h-10 w-[22px] rounded-full ring-1 ring-bone/60">
            <span className="absolute top-2 left-1/2 h-2 w-[2px] -translate-x-1/2 animate-bounce rounded-full bg-bone" />
          </span>
        </div>

        {/* mid-scroll caption while the lawn gets cut */}
        <div data-cap className="motion-reduce:hidden pointer-events-none absolute inset-x-0 bottom-[12%] z-20 px-6 text-center text-bone sm:px-12">
          <p className="display text-[clamp(2.6rem,7vw,7rem)] drop-shadow-[0_4px_30px_rgba(0,0,0,.35)]">
            <span data-cap-line className="line-mask block">
              <span className="block">Clean lines.</span>
            </span>
            <span data-cap-line className="line-mask block">
              <span className="block">Every week.</span>
            </span>
          </p>
          <p data-cap-meta className="eyebrow mt-5 inline-flex items-center gap-3 rounded-full bg-coal/60 px-4 py-2 opacity-0 backdrop-blur">
            Stripe <span data-stripe-n className="tabular-nums text-flare">01</span> / 10
          </p>
        </div>
      </div>
    </section>
  );
}
