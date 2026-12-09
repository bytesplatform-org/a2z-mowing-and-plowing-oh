"use client";

import { useRef, useState, type FormEvent } from "react";
import { gsap, useGSAP, MQ } from "./gsap";
import { BIZ, LINKS } from "../_lib/site";
import { ArrowUpRight, Chat, Eyebrow, Flake, Mail, Phone, ServiceIcon } from "./ui";

type Pick = "mowing" | "plowing" | "both";

const PICKS: { id: Pick; label: string }[] = [
  { id: "mowing", label: "Mowing" },
  { id: "plowing", label: "Plowing" },
  { id: "both", label: "Both, all year" },
];

// the winter layer slides across the panel; same 4 points each time so CSS can tween it
const NIGHT_CLIP: Record<Pick, string> = {
  mowing: "polygon(100% 0, 100% 0, 100% 100%, 100% 100%)",
  plowing: "polygon(0 0, 100% 0, 100% 100%, 0 100%)",
  both: "polygon(62% 0, 100% 0, 100% 100%, 38% 100%)",
};

const field =
  "peer w-full rounded-2xl bg-white/8 px-4 pt-6 pb-2.5 text-[15px] text-cream ring-1 ring-white/15 outline-none transition placeholder:text-transparent focus:bg-white/12 focus:ring-2 focus:ring-lawn";
const label =
  "pointer-events-none absolute top-4 left-4 text-[15px] text-cream/55 transition-all peer-focus:top-2 peer-focus:text-[11px] peer-[:not(:placeholder-shown)]:top-2 peer-[:not(:placeholder-shown)]:text-[11px]";

/**
 * Quote request. Choosing mowing, plowing or both swings a winter-night layer
 * across the panel. Sending opens the visitor's email app with everything
 * filled in. TODO(client): swap for a real form endpoint if they want one.
 */
export function Quote() {
  const root = useRef<HTMLElement>(null);
  const [pick, setPick] = useState<Pick>("both");

  useGSAP(
    () => {
      const el = root.current!;
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        gsap.fromTo(
          el.querySelector("[data-panel]"),
          { clipPath: "inset(12% 6% 0% 6% round 60px)" },
          { clipPath: "inset(0% 0% 0% 0% round 40px)", ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "top 20%", scrub: true } },
        );
        gsap.from(el.querySelectorAll("[data-in]"), {
          y: 50,
          autoAlpha: 0,
          stagger: 0.06,
          duration: 1.1,
          ease: "expo.out",
          scrollTrigger: { trigger: el, start: "top 55%" },
        });
      });
    },
    { scope: root },
  );

  const send = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const service = PICKS.find((p) => p.id === pick)!.label;
    const body = [
      `Service: ${service}`,
      `Name: ${f.get("name")}`,
      `Phone: ${f.get("phone")}`,
      `Address: ${f.get("address")}`,
      "",
      String(f.get("notes") || ""),
    ].join("\n");
    window.open(`${LINKS.email}?subject=${encodeURIComponent(`Quote request: ${service}`)}&body=${encodeURIComponent(body)}`, "_self");
  };

  return (
    <section ref={root} id="quote" className="relative z-10 bg-forest px-2 pb-2 sm:px-3 sm:pb-3" aria-labelledby="quote-title">
      <div data-panel className="relative overflow-hidden rounded-[40px] bg-moss text-cream">
        <div className="stripes absolute inset-0 opacity-60" />
        <div
          className="absolute inset-0 bg-night transition-[clip-path] duration-[1100ms] ease-in-out-quart"
          style={{ clipPath: NIGHT_CLIP[pick] }}
          aria-hidden
        >
          <div className="absolute inset-0 bg-[radial-gradient(circle,rgba(255,255,255,.35)_1px,transparent_1.5px)] bg-[length:26px_26px]" />
        </div>

        <div className="relative grid gap-12 px-6 py-20 sm:px-12 lg:grid-cols-[1fr_1.05fr] lg:px-16 lg:py-28">
          <div>
            <Eyebrow className="text-lawn" >
              <span data-in>Free estimate</span>
            </Eyebrow>
            <h2 id="quote-title" data-in className="display mt-5 text-[clamp(3rem,7vw,7rem)]">
              Get a free quote.
            </h2>
            <p data-in className="mt-6 max-w-md text-[17px] leading-snug text-cream/75">
              Tell us what you need and where. We&apos;ll come take a look and give you one clear price, usually within a day or two.
            </p>

            <div data-in className="mt-10 flex items-center gap-4">
              <span className={`grid size-16 place-items-center rounded-full transition-colors duration-700 ${pick === "plowing" ? "bg-frost text-night" : "bg-lawn text-forest"}`}>
                {pick === "plowing" ? <ServiceIcon name="plow" className="size-8" /> : <ServiceIcon name="mower" className="size-8" />}
              </span>
              {pick === "both" && (
                <span className="grid size-16 place-items-center rounded-full bg-frost text-night">
                  <Flake className="size-7" />
                </span>
              )}
              <p className="text-sm text-cream/70">
                {pick === "mowing" && "Weekly or bi-weekly, spring through fall."}
                {pick === "plowing" && "Per push or for the whole season."}
                {pick === "both" && "One contract, one crew, all twelve months."}
              </p>
            </div>

            <ul data-in className="mt-12 space-y-3 text-[15px]">
              <li>
                <a href={LINKS.phone} className="group inline-flex items-center gap-3 hover:text-lawn">
                  <Phone className="size-5 text-lawn" /> Call {BIZ.phone}
                </a>
              </li>
              <li>
                <a href={LINKS.sms} className="group inline-flex items-center gap-3 hover:text-lawn">
                  <Chat className="size-5 text-lawn" /> Text a photo of the property
                </a>
              </li>
              <li>
                <a href={LINKS.email} className="group inline-flex items-center gap-3 hover:text-lawn">
                  <Mail className="size-5 text-lawn" /> {BIZ.email}
                </a>
              </li>
            </ul>
          </div>

          <form data-in onSubmit={send} className="rounded-[30px] bg-black/20 p-4 ring-1 ring-white/10 backdrop-blur-xl sm:p-6">
            <fieldset>
              <legend className="eyebrow mb-3 text-cream/60">What do you need?</legend>
              <div className="grid grid-cols-3 gap-1.5 rounded-full bg-white/8 p-1.5">
                {PICKS.map((p) => (
                  <label
                    key={p.id}
                    className={`cursor-pointer rounded-full px-2 py-3 text-center text-sm font-medium transition-colors duration-500 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-lawn ${pick === p.id ? (p.id === "plowing" ? "bg-frost text-night" : "bg-lawn text-forest") : "text-cream/70 hover:text-cream"}`}
                  >
                    <input type="radio" name="service" value={p.id} checked={pick === p.id} onChange={() => setPick(p.id)} className="sr-only" />
                    {p.label}
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <div className="relative">
                <input id="q-name" name="name" required autoComplete="name" placeholder="Name" className={field} />
                <label htmlFor="q-name" className={label}>
                  Name
                </label>
              </div>
              <div className="relative">
                <input id="q-phone" name="phone" type="tel" required autoComplete="tel" placeholder="Phone" className={field} />
                <label htmlFor="q-phone" className={label}>
                  Phone
                </label>
              </div>
              <div className="relative sm:col-span-2">
                <input id="q-address" name="address" required autoComplete="street-address" placeholder="Property address" className={field} />
                <label htmlFor="q-address" className={label}>
                  Property address
                </label>
              </div>
              <div className="relative sm:col-span-2">
                <textarea id="q-notes" name="notes" rows={4} placeholder="Anything we should know?" className={`${field} resize-none`} />
                <label htmlFor="q-notes" className={label}>
                  Anything we should know? (lot size, gate code, steep drive…)
                </label>
              </div>
            </div>

            <button
              type="submit"
              data-magnetic
              className={`group mt-5 flex h-14 w-full items-center justify-between rounded-full pr-2 pl-6 text-[16px] font-semibold transition-colors duration-500 ${pick === "plowing" ? "bg-amber text-night" : "bg-lawn text-forest"}`}
            >
              <span className="roll">
                <span data-text="Send my request">Send my request</span>
              </span>
              <span className="grid size-10 place-items-center rounded-full bg-forest text-lawn transition-transform duration-500 group-hover:rotate-45">
                <ArrowUpRight className="size-4" />
              </span>
            </button>
            <p className="mt-3 text-center text-xs text-cream/50">Opens your email app with the details filled in.</p>
          </form>
        </div>
      </div>
    </section>
  );
}
