"use client";

/**
 * Single place GSAP plugins are registered. Every animated component imports
 * gsap / ScrollTrigger / SplitText / MotionPathPlugin / useGSAP from here,
 * never from "gsap" directly. (All of these ship free with gsap ≥ 3.13.)
 */
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import { useGSAP } from "@gsap/react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, SplitText, MotionPathPlugin, useGSAP);
  gsap.defaults({ ease: "power3.out", duration: 1 });
}

/** Media queries shared by every animated section. */
export const MQ = {
  motion: "(prefers-reduced-motion: no-preference)",
  reduce: "(prefers-reduced-motion: reduce)",
  desktopMotion: "(prefers-reduced-motion: no-preference) and (min-width: 1024px)",
  mobileMotion: "(prefers-reduced-motion: no-preference) and (max-width: 1023.98px)",
  /** a mouse or trackpad, not a touch screen */
  finePointer: "(hover: hover) and (pointer: fine)",
} as const;

export { gsap, ScrollTrigger, SplitText, MotionPathPlugin, useGSAP };
