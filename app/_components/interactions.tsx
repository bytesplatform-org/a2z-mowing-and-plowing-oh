"use client";

import { useRef } from "react";
import { gsap, useGSAP, MQ } from "./gsap";

/**
 * Pointer-only niceties for mouse and trackpad users:
 * - a lawn-green cursor that grows into a labelled disc over [data-cursor]
 * - magnetic pull on [data-magnetic] buttons
 * Renders nothing useful on touch screens or with reduced motion.
 */
export function Interactions() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(`${MQ.finePointer} and ${MQ.motion}`, () => {
      const d = dot.current!;
      const r = ring.current!;
      gsap.set([d, r], { xPercent: -50, yPercent: -50 });
      let shown = false;
      const dx = gsap.quickTo(d, "x", { duration: 0.12, ease: "power3" });
      const dy = gsap.quickTo(d, "y", { duration: 0.12, ease: "power3" });
      const rx = gsap.quickTo(r, "x", { duration: 0.5, ease: "power3" });
      const ry = gsap.quickTo(r, "y", { duration: 0.5, ease: "power3" });
      let current: string | null = null;

      const move = (e: PointerEvent) => {
        // stay hidden until the pointer first moves, so nothing parks in the corner
        if (!shown) {
          shown = true;
          gsap.set([d, r], { x: e.clientX, y: e.clientY, autoAlpha: 1 });
        }
        dx(e.clientX);
        dy(e.clientY);
        rx(e.clientX);
        ry(e.clientY);
        // the nearest link, button or labelled area wins; links and buttons get no label
        const target = (e.target as HTMLElement | null)?.closest<HTMLElement>("a,button,[data-cursor]");
        const text = target?.dataset.cursor ?? null;
        if (text !== current) {
          current = text;
          if (text) label.current!.textContent = text;
          gsap.to(r, { scale: text ? 1 : 0.32, duration: 0.5, ease: "expo.out" });
          gsap.to(label.current, { autoAlpha: text ? 1 : 0, duration: 0.25 });
          gsap.to(d, { scale: text ? 0 : 1, duration: 0.3 });
        }
      };
      window.addEventListener("pointermove", move, { passive: true });

      // magnetic buttons
      const cleanups: (() => void)[] = [];
      document.querySelectorAll<HTMLElement>("[data-magnetic]").forEach((el) => {
        const qx = gsap.quickTo(el, "x", { duration: 0.6, ease: "elastic.out(1, 0.4)" });
        const qy = gsap.quickTo(el, "y", { duration: 0.6, ease: "elastic.out(1, 0.4)" });
        const over = (e: PointerEvent) => {
          const b = el.getBoundingClientRect();
          qx((e.clientX - (b.left + b.width / 2)) * 0.28);
          qy((e.clientY - (b.top + b.height / 2)) * 0.38);
        };
        const out = () => {
          qx(0);
          qy(0);
        };
        el.addEventListener("pointermove", over);
        el.addEventListener("pointerleave", out);
        cleanups.push(() => {
          el.removeEventListener("pointermove", over);
          el.removeEventListener("pointerleave", out);
        });
      });

      return () => {
        window.removeEventListener("pointermove", move);
        cleanups.forEach((fn) => fn());
      };
    });
  });

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[80] hidden [@media(hover:hover)_and_(pointer:fine)]:block">
      <div ref={dot} className="invisible fixed top-0 left-0 size-2 rounded-full bg-lawn mix-blend-difference" />
      <div
        ref={ring}
        className="invisible fixed top-0 left-0 grid size-24 scale-[0.32] place-items-center rounded-full bg-lawn text-forest"
      >
        <span ref={label} className="invisible font-mono text-[11px] uppercase tracking-[0.16em]" />
      </div>
    </div>
  );
}
