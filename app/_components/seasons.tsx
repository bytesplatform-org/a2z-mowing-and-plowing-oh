"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { gsap, useGSAP, MQ } from "./gsap";
import { PHOTOS } from "../_lib/site";
import { Check, Eyebrow, Flake, Leaf, Sun } from "./ui";
import { StripeReveal, bandClip } from "./stripe-reveal";

const BANDS = 9;
// season changes on the scrubbed timeline (0..1)
const TURNS = [0.22, 0.42];
const BAND_GAP = 0.012;
const BAND_LEN = 0.05;

const PHASES = [
  { word: "Summer", color: "text-flare", Icon: Sun, title: "Cut, trimmed and edged.", body: "Weekly and biweekly mowing for homes and businesses, finished with trimming and hard edging every visit." },
  { word: "Fall", color: "text-amber", Icon: Leaf, title: "Cleaned up and hauled off.", body: "Fall cleanups and leaf removal, with the debris loaded onto our own trailer instead of left at the curb." },
  { word: "Winter", color: "text-frost", Icon: Flake, title: "Open on time.", body: "Parking lots, drive aisles and driveways cleared through the storm, then salted for the refreeze." },
];

const CHECKS = ["Lot & drive aisles pushed", "City-plow bank cleared", "Salt down for the refreeze"];

/** Light snowfall over the winter photo. Only animates while it can be seen. */
function Snow({ active }: { active: React.RefObject<boolean> }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current!;
    const ctx = cv.getContext("2d")!;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let w = 0, h = 0, raf = 0, last = 0;
    const flakes = Array.from({ length: 170 }, () => ({ x: Math.random(), y: Math.random(), r: 0.5 + Math.random() ** 2 * 2.2, v: 0.03 + Math.random() * 0.06, p: Math.random() * 6.28 }));
    const size = () => {
      const d = Math.min(2, window.devicePixelRatio || 1);
      w = cv.clientWidth; h = cv.clientHeight;
      cv.width = w * d; cv.height = h * d;
      ctx.setTransform(d, 0, 0, d, 0, 0);
    };
    const frame = (t: number) => {
      raf = requestAnimationFrame(frame);
      if (!active.current) { last = t; return; }
      const dt = Math.min(0.05, (t - last) / 1000 || 0);
      last = t;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "rgba(255,255,255,.85)";
      for (const f of flakes) {
        f.y += f.v * dt * (0.6 + f.r * 0.35);
        f.p += dt * 0.8;
        if (f.y > 1.02) { f.y = -0.02; f.x = Math.random(); }
        const x = (f.x + Math.sin(f.p) * 0.006) * w;
        ctx.globalAlpha = 0.35 + f.r * 0.25;
        ctx.beginPath();
        ctx.arc(x, f.y * h, f.r, 0, 6.283);
        ctx.fill();
      }
    };
    size();
    window.addEventListener("resize", size);
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", size); };
  }, [active]);
  return <canvas ref={ref} className="pointer-events-none absolute inset-0 size-full" aria-hidden />;
}

/**
 * The year in three of the crew's own photos. The stage opens out of the
 * about panel, then each season is laid over the last in mowing passes while
 * the camera eases in: a striped summer lawn, the mowers out in the fall, and
 * the plow truck pushing snow, with snow falling over it.
 */
export function Seasons() {
  const root = useRef<HTMLElement>(null);
  const snowing = useRef(false);

  useGSAP(
    () => {
      const el = root.current!;
      const q = gsap.utils.selector(el);
      const temp = el.querySelector<HTMLElement>("[data-temp]")!;

      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        // the stage opens out of the about panel as this section arrives
        gsap.fromTo(
          q("[data-stage]"),
          { clipPath: "inset(8% 4% 0% 4% round 40px)" },
          { clipPath: "inset(0% 0% 0% 0% round 0px)", ease: "power1.out", scrollTrigger: { trigger: el, start: "top bottom", end: "top top", scrub: true } },
        );
        gsap.fromTo(q("[data-photo='0'] [data-zoom]"), { scale: 1.25 }, { scale: 1.12, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "top top", scrub: true } });

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          // driven by the scrubbed timeline, so it catches up after fast scrolls
          onUpdate: () => {
            // 84°F in July down to 19°F on a January night (decorative)
            const s = gsap.utils.clamp(0, 1, (tl.time() - 0.1) / 0.52);
            const t = s < 0.45 ? 84 - (s / 0.45) * 26 : 58 - ((s - 0.45) / 0.55) * 39;
            temp.textContent = String(Math.round(t));
            snowing.current = tl.time() > TURNS[1];
          },
          scrollTrigger: {
            trigger: el,
            start: "top top",
            end: () => `+=${window.innerHeight * 3.2}`,
            scrub: 0.7,
            onToggle: (self) => {
              if (!self.isActive) snowing.current = false;
            },
          },
        });

        tl.to(q("[data-photo='0'] [data-zoom]"), { scale: 1, duration: 0.3 }, 0).from(q("[data-ui]"), { y: 60, autoAlpha: 0, duration: 0.06, stagger: 0.02 }, 0.02);

        // each new season is laid down over the last, pass by pass, then eased in on
        TURNS.forEach((at, t) => {
          const layer = `[data-photo='${t + 1}']`;
          q(`${layer} [data-band]`).forEach((band, i) => {
            tl.fromTo(
              band,
              { clipPath: bandClip(i, BANDS, false) },
              { clipPath: bandClip(i, BANDS, true), duration: BAND_LEN, ease: "power2.inOut", immediateRender: false },
              at - 0.03 + i * BAND_GAP,
            );
          });
          tl.fromTo(q(`${layer} [data-zoom]`), { scale: 1.16 }, { scale: 1, duration: t ? 0.5 : 0.24, immediateRender: false }, at - 0.03);
        });
        tl.fromTo(q("[data-snow]"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.08, immediateRender: false }, TURNS[1] + 0.02);

        // season word wheel + copy swaps
        TURNS.forEach((at, i) => {
          tl.to(q("[data-wheel]"), { yPercent: (-100 / PHASES.length) * (i + 1), duration: 0.05, ease: "power2.inOut" }, at)
            .to(q(`[data-copy="${i}"]`), { autoAlpha: 0, y: -24, duration: 0.03 }, at)
            .fromTo(q(`[data-copy="${i + 1}"]`), { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.04, immediateRender: false }, at + 0.02)
            .to(q(`[data-dot="${i + 1}"]`), { backgroundColor: "#f6f3f1", scale: 1.4, duration: 0.03 }, at);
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
        gsap.set(q("[data-snow]"), { autoAlpha: 0 });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="seasons" className="relative z-10 h-[520svh] bg-bone" aria-labelledby="seasons-title">
      <div data-stage className="sticky top-0 h-svh min-h-[600px] overflow-hidden bg-coal text-bone">
        <div data-photo="0" className="absolute inset-0">
          <div data-zoom className="absolute inset-0">
            <Image src={PHOTOS.curvedStripes.src} alt="" fill sizes="100vw" className="object-cover object-[50%_72%]" />
          </div>
        </div>
        <div data-photo="1" className="absolute inset-0 motion-reduce:hidden">
          <StripeReveal photo={PHOTOS.mowersAutumn} bands={BANDS} position="50% 62%" imgClassName="saturate-[1.08] sepia-[.12]" />
        </div>
        <div data-photo="2" className="absolute inset-0 motion-reduce:hidden">
          <StripeReveal photo={PHOTOS.truckSnowWide} bands={BANDS} position="55% 60%" imgClassName="saturate-[.85] brightness-[.92]" />
        </div>
        <div data-snow className="invisible absolute inset-0 opacity-0">
          <Snow active={snowing} />
        </div>
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(12,8,9,.7),rgba(12,8,9,.25)_50%,rgba(12,8,9,.35)),linear-gradient(0deg,rgba(12,8,9,.6),transparent_50%)]" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-48 bg-gradient-to-b from-black/45 to-transparent" />

        <div className="absolute inset-x-0 top-24 px-6 sm:top-28 sm:px-12 lg:px-16">
          <Eyebrow className="text-bone/80">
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
                <p className="mt-3 text-[16px] leading-snug text-bone/80">{p.body}</p>
              </div>
            ))}
          </div>
        </div>

        {/* thermometer dial */}
        <div data-ui className="absolute top-1/2 right-24 hidden -translate-y-1/2 items-center gap-6 md:flex lg:right-32">
          <div className="text-right">
            <p className="display text-[clamp(3.5rem,7vw,6.5rem)] tabular-nums">
              <span data-temp>84</span>
              <span className="align-top text-[0.4em] text-bone/60">°F</span>
            </p>
            <p className="eyebrow mt-2 text-bone/60">Outside right now*</p>
          </div>
          <div className="relative h-64 w-px bg-bone/25">
            <div data-needle className="absolute inset-0 origin-top bg-bone" />
            {PHASES.map((p, i) => (
              <span key={p.word} className="absolute -left-[5px] flex items-center" style={{ top: `${i * 50}%` }}>
                <span data-dot={i} className={`block size-[11px] rounded-full ring-2 ring-bone/40 ${i ? "bg-bone/30" : "scale-[1.4] bg-bone"}`} />
                <span className="eyebrow ml-4 text-bone/70">{p.word}</span>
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

        <p className="eyebrow absolute right-6 bottom-3 text-[9px] text-bone/40 sm:right-12 lg:right-16">*Illustrative</p>

      </div>
    </section>
  );
}
