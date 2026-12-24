// Background — ALLOY. A head start. The background only mounts once React has
// hydrated and the page is measured, but what its first frame needs can be on
// its way long before that: a page calls prepare() as soon as its own script
// runs, and the engine picks up from here what was asked for.

import { useSyncExternalStore } from "react";
import { breakpoints } from "@/lib/tokens";
import { ENV, GRAPHITE, PANELS } from "./assets";
import type { PageSpec, Part, Quality } from "./build";

/** Desktop windows get the full build (glow, 2k skies); smaller ones, and reduced motion, the lite one. */
const quality = (): Quality =>
  window.innerWidth >= breakpoints.desktop && !window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "full" : "lite";

/** What the background's pictures have to wait for, if anything: see prepare(). */
let first: Promise<void> | null = null;
let visited = false;

/** Called at module level by every page with a background. */
export function prepare(page: "home" | "inner") {
  if (typeof window === "undefined") return;
  const q = quality();
  const skies = () => { for (const url of ENV[q]) images.set(url, request(url, "high")); };
  // a visit that opens on an inner page came for what's in it: its cover, or the
  // sheet of a document, has the line to itself
  const own = page === "inner" && !visited ? [...document.images].filter((img) => {
    const box = img.getBoundingClientRect();
    return !img.complete && box.top < window.innerHeight && box.bottom > 0;
  }) : [];
  visited = true;
  const wait: Promise<void> | null = own.length === 0 ? null :
    Promise.race([Promise.all(own.map(settled)), new Promise((done) => setTimeout(done, 8000))]).then(() => {
      if (first !== wait) return; // (gone to another page meanwhile)
      first = null;
      skies();
    });
  first = wait;
  if (!wait) skies();
  if (page === "home") {
    // the home page's scene is the same for everyone, so it can be built already
    early = build(q, null);
    const graphite = request(GRAPHITE.nucleus, "low");
    images.set(GRAPHITE.nucleus, graphite);
    hero.graphite = settled(graphite);
    hero.panel = settled(request(PANELS + "hero-cobalt.webp")); // (the print layout shows it: this only fills the cache)
  }
  void import("./Background");
}

// ─── Images ─────────────────────────────────────────────────

const images = new Map<string, HTMLImageElement>();

/** When the pictures of the home page's first screen are in (or have failed): its sky panel, and the graphite. */
export const hero = { panel: Promise.resolve(), graphite: Promise.resolve() };

const settled = (img: HTMLImageElement) =>
  new Promise<void>((done) => { img.addEventListener("load", () => done(), { once: true }); img.addEventListener("error", () => done(), { once: true }); });

function request(url: string, priority: "high" | "auto" | "low" = "auto") {
  const img = new Image();
  img.fetchPriority = priority;
  img.src = url;
  return img;
}

const onFirst = (f: () => void) => { void first?.then(f); return () => {}; };
/** True once the background's pictures may load. */
export const useTurn = () => useSyncExternalStore(onFirst, () => !first, () => false);

/** Calls back with the image once it has loaded. */
export async function loadImage(url: string, done: (img: HTMLImageElement) => void) {
  if (first) await first;
  let img = images.get(url);
  images.delete(url);
  if (!img || (img.complete && !img.naturalWidth)) img = request(url); // not asked for, or it failed
  const got = img;
  if (got.complete && got.naturalWidth) setTimeout(() => done(got), 0);
  else got.addEventListener("load", () => done(got), { once: true });
}

// ─── Geometry ───────────────────────────────────────────────

/** A build of the scene's geometry, under way in a worker. Its parts wait in the port until they're taken. */
export interface Geometry {
  /** Hands the parts over as they come, each in a task of its own. */
  take: (fn: (part: Part) => void) => void;
  end: () => void;
}

let early: (Geometry & { key: string }) | null = null;
const keyOf = (q: Quality, page: PageSpec | null) => JSON.stringify([q, page]);

export function geometry(q: Quality, page: PageSpec | null): Geometry {
  const ready = early;
  early = null;
  if (ready?.key === keyOf(q, page)) return ready;
  ready?.end();
  return build(q, page);
}

/**
 * Sweeps the geometry off the main thread (~80–130 ms on desktop for the whole
 * page, lite about half; several times that on a slow phone), or on it if
 * workers are unavailable.
 */
function build(q: Quality, page: PageSpec | null): Geometry & { key: string } {
  let port: MessagePort, worker: Worker | null = null;
  let fn: ((part: Part) => void) | null = null;
  const listen = () => { if (fn) port.onmessage = (e: MessageEvent<Part>) => fn?.(e.data); };
  const channel = () => { const c = new MessageChannel(); port = c.port1; listen(); return c.port2; };
  const here = () => {
    worker = null;
    const to = channel();
    void import("./build").then((m) => m.sendParts(q, page, to));
  };
  try {
    worker = new Worker(new URL("./geometry.worker.ts", import.meta.url), { type: "module" });
    worker.onerror = (e) => { e.preventDefault(); if (worker) here(); };
    const to = channel();
    worker.postMessage({ quality: q, page, to }, [to]);
  } catch {
    here();
  }
  return {
    key: keyOf(q, page),
    take: (f) => { fn = f; listen(); },
    end: () => { fn = null; port.close(); worker?.terminate(); worker = null; },
  };
}
