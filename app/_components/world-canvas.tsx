"use client";

import { useEffect, useRef, useState } from "react";
import { MQ } from "./gsap";
import { onWindowsChange, setWindow, world } from "../_world/store";

/**
 * The fixed 3D backdrop. Sections without a background ("windows") show it;
 * every other section is an opaque panel sliding over it. The renderer only
 * runs while a window is on screen. Without WebGL, a painted lawn stands in.
 */
export function WorldCanvas() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading");

  useEffect(() => {
    let cancelled = false;
    let handle: { stop: () => void; setRunning: (on: boolean) => void } | null = null;
    let unwatch = () => {};
    const still = window.matchMedia(MQ.reduce).matches;
    if (still) world.grow = 1;

    // three.js is the heaviest thing on the page; load it after first paint
    import("../_world/world").then(({ startWorld }) => {
      if (cancelled || !canvas.current) return;
      handle = startWorld(canvas.current, world, {
        still,
        onReady: () => !cancelled && setState("ready"),
        onFail: () => !cancelled && setState("failed"),
      });
      unwatch = onWindowsChange((on) => handle?.setRunning(on));
    });

    return () => {
      cancelled = true;
      unwatch();
      handle?.stop();
    };
  }, []);

  return (
    <div aria-hidden className="fixed inset-0 z-0 bg-[#f6efd6]">
      <div
        className={`absolute inset-0 transition-opacity duration-700 ${state === "ready" ? "opacity-0" : "opacity-100"}`}
        style={{
          background:
            "linear-gradient(to bottom, #8cc6ea 0%, #f6efd6 46%, #3d7a2c 46.2%, #2b5a20 100%), repeating-linear-gradient(90deg, rgba(255,255,255,.08) 0 8vw, rgba(0,0,0,.08) 8vw 16vw)",
          backgroundBlendMode: "overlay",
        }}
      />
      <canvas ref={canvas} className={`absolute inset-0 size-full ${state === "failed" ? "hidden" : ""}`} />
    </div>
  );
}

/** Registers a section as a window onto the world while it is on screen. */
export function useWorldWindow(id: string, el: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const node = el.current;
    if (!node) return;
    const io = new IntersectionObserver(([entry]) => setWindow(id, entry.isIntersecting), { rootMargin: "10% 0px" });
    io.observe(node);
    return () => {
      io.disconnect();
      setWindow(id, false);
    };
  }, [id, el]);
}
