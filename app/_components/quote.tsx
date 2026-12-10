"use client";

import Script from "next/script";
import { useRef, useState } from "react";
import { gsap, useGSAP, MQ } from "./gsap";
import { BIZ, LEAD_FORM, LINKS } from "../_lib/site";
import { Chat, Eyebrow, Facebook, Flake, Phone, ServiceIcon } from "./ui";

/**
 * Quote request. The panel is split between a mowed lawn and a winter night;
 * hovering the season chips swings the split. The form itself is the
 * client's existing LeadConnector form, so requests keep landing in their CRM.
 */
export function Quote() {
  const root = useRef<HTMLElement>(null);
  const [lean, setLean] = useState<"mowing" | "both" | "plowing">("both");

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
        gsap.from(el.querySelectorAll("[data-in]"), { y: 50, autoAlpha: 0, stagger: 0.06, duration: 1.1, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 55%" } });
      });
    },
    { scope: root },
  );

  // the winter layer's edge; same four points each time so CSS can tween it
  const clip = {
    mowing: "polygon(88% 0, 100% 0, 100% 100%, 72% 100%)",
    both: "polygon(62% 0, 100% 0, 100% 100%, 38% 100%)",
    plowing: "polygon(20% 0, 100% 0, 100% 100%, 0 100%)",
  }[lean];

  return (
    <section ref={root} id="quote" className="relative z-10 bg-coal px-2 pb-2 sm:px-3 sm:pb-3" aria-labelledby="quote-title">
      <div data-panel className="relative overflow-hidden rounded-[40px] bg-char text-bone">
        <div className="stripes absolute inset-0 opacity-60" />
        <div className="absolute inset-0 bg-night transition-[clip-path] duration-[1100ms] ease-in-out-quart" style={{ clipPath: clip }} aria-hidden>
          <div className="absolute inset-0 bg-[radial-gradient(circle,rgba(255,255,255,.35)_1px,transparent_1.5px)] bg-[length:26px_26px]" />
        </div>

        <div className="relative grid gap-12 px-5 py-20 sm:px-12 lg:grid-cols-[1fr_1.05fr] lg:px-16 lg:py-28">
          <div>
            <div data-in>
              <Eyebrow className="text-blush">Get in touch</Eyebrow>
            </div>
            <h2 id="quote-title" data-in className="display mt-5 text-[clamp(3rem,7vw,7rem)]">
              Tell us about the property.
            </h2>
            <p data-in className="mt-6 max-w-md text-[17px] leading-snug text-bone/75">
              Send us the address, what you need done and the best way to reach you. If it&apos;s easier, call and ask for Alec or Zach.
            </p>

            <div data-in className="mt-10 flex flex-wrap gap-2" role="group" aria-label="Season">
              {(
                [
                  { id: "mowing", label: "Mowing season", icon: <ServiceIcon name="mower" className="size-4" /> },
                  { id: "plowing", label: "Plowing season", icon: <Flake className="size-4" /> },
                ] as const
              ).map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onMouseEnter={() => setLean(c.id)}
                  onMouseLeave={() => setLean("both")}
                  onFocus={() => setLean(c.id)}
                  onBlur={() => setLean("both")}
                  onClick={() => setLean((l) => (l === c.id ? "both" : c.id))}
                  aria-pressed={lean === c.id}
                  className={`inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium transition-colors duration-500 ${c.id === "mowing" ? "bg-bone text-red" : "bg-frost text-night"}`}
                >
                  {c.icon} {c.label}
                </button>
              ))}
            </div>

            <ul data-in className="mt-12 space-y-4 text-[16px]">
              <li>
                <a href={LINKS.phone} className="inline-flex items-center gap-3 hover:text-blush">
                  <Phone className="size-5 text-blush" /> {BIZ.phone}
                </a>
              </li>
              <li>
                <a href={LINKS.sms} className="inline-flex items-center gap-3 hover:text-blush">
                  <Chat className="size-5 text-blush" /> Text us a photo of the property
                </a>
              </li>
              <li>
                <a href={LINKS.facebook} target="_blank" rel="noreferrer" className="inline-flex items-center gap-3 hover:text-blush">
                  <Facebook className="size-5 text-blush" /> A2Z on Facebook
                </a>
              </li>
            </ul>
          </div>

          <div data-in className="overflow-hidden rounded-[30px] bg-paper p-2 shadow-[0_30px_80px_-30px_rgba(0,0,0,.6)] sm:p-3">
            <iframe
              src={LEAD_FORM.src}
              id={`inline-${LEAD_FORM.id}`}
              title="Request a quote from A2Z Mowing and Plowing"
              className="block w-full rounded-[22px] border-0"
              style={{ height: LEAD_FORM.height }}
              data-layout="{'id':'INLINE'}"
              data-trigger-type="alwaysShow"
              data-trigger-value=""
              data-activation-type="alwaysActivated"
              data-activation-value=""
              data-deactivation-type="neverDeactivate"
              data-deactivation-value=""
              data-form-name={LEAD_FORM.name}
              data-height={LEAD_FORM.height}
              data-layout-iframe-id={`inline-${LEAD_FORM.id}`}
              data-form-id={LEAD_FORM.id}
            />
          </div>
        </div>
      </div>
      {/* sizes the form iframe to its content */}
      <Script src={LEAD_FORM.script} strategy="lazyOnload" />
    </section>
  );
}
