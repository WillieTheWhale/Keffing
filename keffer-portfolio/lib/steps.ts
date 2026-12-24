// Moving things from a script, frame by frame, without the whole page paying.
//
// Each time a script writes a transform, Chrome puts all the page's layers
// together again, however small the thing that moved: on a slow computer that
// was a third of every scrolled frame. A paused animation, stepped to the same
// place, shows the same numbers and leaves the layers as they are. (Not if it
// turns, like the letters of the name: a new angle always costs all of it.)

/** Chrome and its kin (only they have this property). Others take a written style as it comes. */
export const CHROMIUM = typeof navigator !== "undefined" && "userAgentData" in navigator;

/** The furthest a mover goes either way, px (a power of two, so the sums come out exact). */
const REACH = 2 ** 17;

/** Moves an element up and down: `y` in px, or null for back to its own place. */
export function mover(el: HTMLElement): (y: number | null) => void {
  let run: Animation | null = null;
  return (y) => {
    if (y === null) {
      run?.cancel();
      run = null;
      el.style.transform = "";
    } else if (CHROMIUM) {
      if (!run) {
        run = el.animate(
          { transform: [`translate3d(0,${-REACH}px,0)`, `translate3d(0,${REACH}px,0)`] },
          { duration: 2 * REACH * 1000, fill: "both" },
        );
        run.pause();
      }
      run.currentTime = (y + REACH) * 1000;
    } else {
      el.style.transform = `translate3d(0,${y}px,0)`;
    }
  };
}

/** What a poser sets. */
export interface Pose { transform: string; transformOrigin: string; opacity: string }

/** Sets a transform, its origin and an opacity together; `moving` while they change from frame to frame. */
export function poser(el: HTMLElement): (pose: Pose, moving: boolean) => void {
  let run: Animation | null = null;
  return (pose, moving) => {
    if (moving && CHROMIUM) {
      // (a full opacity is left to the style: animated, it would send the whole
      // group through a picture of its own, and that resamples it slightly)
      const { opacity, ...rest } = pose;
      const full = +opacity === 1;
      if (full) el.style.opacity = opacity;
      const held = full ? [rest, { ...rest }] : [pose, { ...pose }];
      if (run) {
        (run.effect as KeyframeEffect).setKeyframes(held);
      } else {
        run = el.animate(held, { duration: 1, fill: "both" });
        run.pause();
      }
    } else {
      Object.assign(el.style, pose);
      run?.cancel();
      run = null;
    }
  };
}
