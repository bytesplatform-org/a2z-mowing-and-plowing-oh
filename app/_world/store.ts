/**
 * The 3D world's dials. Plain numbers that GSAP tweens from anywhere on the
 * page; the renderer reads them every frame.
 *
 *  grow   0 → 1  grass grows in and the camera rises out of it (intro)
 *  cam    0 → 1 → 2  grass-level hero → overhead lawn → down the driveway
 *  mow    0 → 1  the mower cuts the lawn stripe by stripe
 *  season 0 → 1  summer → autumn sunset → winter night with snow
 *  plow   0 → 1  the plow truck clears the driveway
 */
export const world = {
  grow: 0,
  cam: 0,
  mow: 0,
  season: 0,
  plow: 0,
};

export type WorldDials = typeof world;

/** Sections that show the world through a transparent "window" register here. */
const windows = new Set<string>();
let listener: ((on: boolean) => void) | null = null;

export function setWindow(id: string, visible: boolean) {
  if (visible) windows.add(id);
  else windows.delete(id);
  listener?.(windows.size > 0);
}

export function onWindowsChange(fn: (on: boolean) => void) {
  listener = fn;
  fn(windows.size > 0);
  return () => {
    if (listener === fn) listener = null;
  };
}
