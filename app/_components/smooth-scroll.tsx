"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { gsap, ScrollTrigger, MQ } from "./gsap";

let lenis: Lenis | null = null;
let locked = false;

/** Hold or release page scroll (the intro holds it until the lawn is cut). */
export function setScrollLocked(next: boolean) {
  locked = next;
  if (lenis) {
    if (next) lenis.stop();
    else lenis.start();
  }
  document.documentElement.classList.toggle("is-locked", next);
}

/** Smooth-scroll to a selector or element; falls back to native scrolling. */
export function scrollToTarget(target: string | HTMLElement) {
  if (lenis) lenis.scrollTo(target, { duration: 1.6, offset: 0 });
  else {
    const el = typeof target === "string" ? document.querySelector(target) : target;
    el?.scrollIntoView({ behavior: "smooth" });
  }
}

/** Current scroll velocity in px/frame (0 without Lenis). */
export const scrollVelocity = () => lenis?.velocity ?? 0;

/**
 * Lenis on gsap's ticker, kept in step with ScrollTrigger. Stays off under
 * prefers-reduced-motion so the browser's own scrolling takes over.
 */
export function SmoothScroll() {
  useEffect(() => {
    history.scrollRestoration = "manual";
    window.scrollTo(0, 0);

    let tick: ((time: number) => void) | null = null;
    if (window.matchMedia(MQ.motion).matches) {
      lenis = new Lenis({ lerp: 0.09, anchors: true, autoRaf: false });
      lenis.scrollTo(0, { immediate: true, force: true });
      if (locked) lenis.stop();
      lenis.on("scroll", ScrollTrigger.update);
      tick = (time: number) => lenis?.raf(time * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
    }

    let cancelled = false;
    const refresh = () => !cancelled && ScrollTrigger.refresh();
    document.fonts?.ready.then(refresh);
    if (document.readyState === "complete") requestAnimationFrame(refresh);
    else window.addEventListener("load", refresh, { once: true });

    return () => {
      cancelled = true;
      window.removeEventListener("load", refresh);
      if (tick) gsap.ticker.remove(tick);
      lenis?.destroy();
      lenis = null;
    };
  }, []);

  return null;
}
