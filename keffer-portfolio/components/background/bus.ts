// Background — ALLOY. Module-level state shared between this variant's
// Background (the canvas) and its Dive (the finale's DOM). Plain mutable
// object: read every frame, never rendered from.

import { useSyncExternalStore } from "react";
import { hero } from "./prepare";

export const alloyBus = {
  /** The WebGL canvas is alive, animating and has the end-card sky loaded,
   *  so it carries the finale itself ("through the mirror"); otherwise the
   *  Dive shows its own DOM sky (reduced motion, no WebGL, still loading). */
  glFinale: false,
  /** Set by a mounted Dive: called when glFinale changes, as it may be at rest. */
  onFinale: null as (() => void) | null,
  /** The finale timeline: dive progress smoothed by Dive.tsx's spring (0..1).
   *  The canvas follows this, not the raw scroll, so the mirror's swing plays
   *  out at its own pace however fast the page is scrolled. */
  dive: 0,
  /** True while a Dive is mounted and writing `dive`. */
  diveLive: false,
  /** The first screen is ready for a loader to uncover: the background has
   *  drawn a frame (or has no WebGL to wait for) and the hero's sky is in.
   *  Set by firstLight(). */
  sceneReady: false,
  /** When the loader will uncover the page at the earliest (performance.now()
   *  time; 0 if there is no loader this time). */
  uncoverAt: 0,
  /** Phones and tablets: the sharpest a canvas may be drawn here (device
   *  pixels per css pixel). Background.tsx lowers it if the GPU can't keep up. */
  sharp: 3,
};

/** Strength of the haze ("a breath on the glass") behind the end card's type,
 *  shared by the GL mirror and the DOM fallback sky. */
export const BREATH = 0.34;

// ─── What can wait ──────────────────────────────────────────
//
// The first screen comes first: pictures further down the page are asked for
// once it's complete, and the Mii (three.js, its models and its shaders) once
// nothing on screen is mid-animation either. Scrolling brings all of it at
// once, whatever the first screen is up to, and so does opening the page
// somewhere further down (a reload, a link to a section).

type Gate = { open: boolean; waiting: Set<() => void> };
const lit: Gate = { open: false, waiting: new Set() };
const calm: Gate = { open: false, waiting: new Set() };

const open = (g: Gate) => {
  if (g.open) return;
  g.open = true;
  g.waiting.forEach((f) => f());
  g.waiting.clear();
};
const onScroll = () => {
  window.removeEventListener("scroll", onScroll);
  open(lit);
  open(calm);
};
let looked = false;
const wait = (g: Gate) => (f: () => void) => {
  if (!g.open) {
    g.waiting.add(f);
    window.addEventListener("scroll", onScroll, { passive: true });
    if (!looked && window.scrollY > 0) onScroll();
    looked = true;
  }
  return () => { g.waiting.delete(f); };
};
const waitLit = wait(lit), waitCalm = wait(calm);

/** The background's first frame is up (or there won't be one). */
export async function firstLight() {
  await hero.panel;
  if (alloyBus.sceneReady) return;
  alloyBus.sceneReady = true;
  // there's time behind the loader; otherwise after it has parted and the hero has settled
  setTimeout(() => open(calm), alloyBus.uncoverAt - performance.now() > 700 ? 0 : 2500);
  await hero.graphite;
  open(lit);
}

/** Calls f once pictures below the first screen may load. */
export const whenLit = (f: () => void) => { if (lit.open) f(); else waitLit(f); };
/** True from then on. */
export const useLit = () => useSyncExternalStore(waitLit, () => lit.open, () => false);
/** True once heavy work may start. */
export const useCalm = () => useSyncExternalStore(waitCalm, () => calm.open, () => false);
