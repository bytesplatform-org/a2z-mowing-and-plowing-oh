"use client";

/**
 * A tiny gate between the intro and everything that animates in after it.
 * The intro calls `finishIntro()` as the stripe curtain starts to lift; anything
 * that wants to wait calls `afterIntro(fn)` (runs at once if already done).
 */
let done = false;
const waiting = new Set<() => void>();

export function finishIntro() {
  if (done) return;
  done = true;
  waiting.forEach((fn) => fn());
  waiting.clear();
}

export function afterIntro(fn: () => void) {
  if (done) {
    fn();
    return () => {};
  }
  waiting.add(fn);
  return () => waiting.delete(fn);
}
