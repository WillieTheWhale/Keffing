"use client";

// Background — ALLOY: one world. v2's liquid chrome and glass lead; v1's
// drawn porcelain lives inside the same WebGL scene with true depth.
//
// Layers (all below the content at z:20):
//   z:0  paper ground + grain + scan striation + the "under" print layout
//        (sky panels, schematic overprint, blue blocks, title block, crop
//        marks, fold crease) — layout2d.tsx
//   z:2  the WebGL world: chrome, glass, porcelain, shard nucleus, graphite,
//        and in the Dive the liquid mirror that becomes the end-card sky
//   z:3  the "over" print layout (ring stars, hairline frames, rule stacks)
// One rAF loop drives both: GL frame + DOM transforms. Desktop/wide run the
// loop continuously with bloom (paused when hidden). Tablet/mobile run the
// lite path (lower tessellation, no bloom) with a slow living rotation at
// ~30 fps; reduced motion renders a still, on demand only. Where the canvas
// has nothing to show it's hidden, so the compositor doesn't blend it either.
//
// Touch devices scroll on the compositor, ahead of (and on ProMotion phones
// twice as often as) the main thread. There the print layout moves as
// scroll-driven keyframes (layout2d.tsx), and the canvas is carried between
// its frames: it renders a margin above and below the viewport, and the
// compositor slides it at the 3D groups' own screen speed (CARRY) by however
// far the scroll has moved since the frame was drawn, which each new frame
// takes back. Scroll positions there are in the large viewport height
// (lib/scrollTimeline.ts), which the browser's toolbars don't change.

import { memo, useEffect, useMemo, useRef, useState } from "react";
import { useStore } from "@/lib/store";
import { scrollVelocityRef } from "@/lib/scroll";
import { AlloyEngine, camBends, makeCamScroll, type FrameState, type Mask, type PageLayout, type PageScene } from "./engine";
import { alloyBus, firstLight } from "./bus";
import { PAGE_PARALLAX, type PageFrame, type PageKind, type SectionId } from "./pieces";
import { hashSlug } from "@/lib/generative";
import { PrintLayers, pageItems, type KeepOut, type PrintHandle, type ViewClass } from "./layout2d";
import { compositorScroll, cssNum, scrollKeyframes, styleSheet, TAG, viewportHeight } from "@/lib/scrollTimeline";
import { mover } from "@/lib/steps";

const SECTION_IDS: SectionId[] = ["hero", "about", "work", "stuff", "experience", "contact", "dive"];

/** Screen speed of the 3D groups per unit of camera scroll: 6 / depth, and
 *  they sit at depth 10–12 (pieces.ts). The compositor carries the canvas at this. */
const CARRY = 6 / 11;
/** Canvas overscan for that carry, css px (rounded to whole drawing-buffer pixels). */
const PAD = 48;

// The lite canvas is drawn at the screen's own pixel ratio, up to SHARP, as
// long as the GPU keeps up: it's timed before first light (`tune`), again
// while the page rests if that came out short (`look`), and watched while the
// page moves (`watch`). It never drops below SOFT.
const SHARP = 3;
const SOFT = 1.5;
/** alloyBus.sharp has been timed (it holds for the rest of the visit). */
let tuned = false;
/** How many times this visit it may still be timed at rest. */
let looks = 3;

function measure(page: boolean): PageLayout {
  const vh = viewportHeight();
  if (page) {
    // inner pages: "hero" is the top of the page, "contact" its last screen
    // (page groups and print items anchor to one or the other)
    const docVH = document.documentElement.scrollHeight / vh;
    return { sections: { hero: [0, docVH], contact: [Math.max(0, docVH - 1), 1] }, maxScrollVH: Math.max(0, docVH - 1) };
  }
  const sections: PageLayout["sections"] = {};
  for (const id of SECTION_IDS) {
    const el = document.getElementById(id);
    if (el) sections[id] = [el.offsetTop / vh, el.offsetHeight / vh];
  }
  return { sections, maxScrollVH: (document.documentElement.scrollHeight - vh) / vh };
}

/** Where a box of `el`'s will come to rest: entrance animations slide things in with a translate, written on the element. */
function atRest(el: Element | null, r: DOMRect): DOMRect {
  let x = r.left, y = r.top;
  for (let e = el as HTMLElement | null; e; e = e.parentElement) {
    if (!e.style.transform || e.style.transform === "none") continue;
    const m = new DOMMatrix(getComputedStyle(e).transform);
    x -= m.e;
    y -= m.f;
  }
  return new DOMRect(x, y, r.width, r.height);
}

// Inner pages: where the content leaves room (see PageFrame), from the rendered
// page at scroll 0. Rounded to 2 % so tiny reflows don't rebuild the scene; nor
// does content that's still arriving, which is measured where it will rest.
function measureFrame(arriving: boolean): PageFrame {
  const vw = Math.max(1, window.innerWidth), vh = viewportHeight(), sy = window.scrollY;
  const q = (x: number) => Math.round(x * 50) / 50;
  const place = (el: Element | null, r: DOMRect) => (arriving ? atRest(el, r) : r);
  const rect = (el: Element) => place(el, el.getBoundingClientRect());
  const textRect = (el: Element) => { const r = document.createRange(); r.selectNodeContents(el); return place(el, r.getBoundingClientRect()); };
  let L = vw, R = 0, titleX = 0, bandY = 1;
  for (const el of document.querySelectorAll<HTMLElement>("main h1, main h2, main p, main img, main canvas, main .content-panel, main li, main table")) {
    const cs = getComputedStyle(el);
    if (cs.position === "fixed" || cs.visibility === "hidden") continue;
    const box = rect(el);
    if (box.width < 2 || box.height < 2 || box.top + sy < 70) continue; // the top bar (index link, breadcrumb)
    // headings and paragraphs: their text, not their (often full-width) block
    const r = el.tagName === "H1" || el.tagName === "H2" || el.tagName === "P" ? textRect(el) : box;
    if (el.tagName === "IMG" && box.width > vw * 0.5) {
      // a wide media band (project pages): its frame, not the scaled image
      const band = el.parentElement ? rect(el.parentElement) : box;
      bandY = Math.min(bandY, (band.top + sy) / vh);
      continue;
    }
    if (el.tagName === "H1") titleX = Math.max(titleX, r.right / vw);
    L = Math.min(L, r.left);
    R = Math.max(R, r.right);
  }
  return { colX: q(Math.min(0.97, R / vw + 0.01)), leftX: q(Math.max(0, L / vw - 0.01)), titleX: q(titleX), bandY: q(bandY) };
}

/** Where a letter of the hero's name sits when the scroll isn't shearing it off (KineticName.tsx): it slides, and turns about its middle. */
function unsheared(el: HTMLElement): DOMRect {
  const r = el.getBoundingClientRect(), cs = getComputedStyle(el), m = new DOMMatrix(cs.transform);
  if (m.isIdentity) return r;
  const w = parseFloat(cs.width), h = parseFloat(cs.height);
  return new DOMRect(r.x + (r.width - w) / 2 - m.e, r.y + (r.height - h) / 2 - m.f, w, h);
}

interface BackgroundProps {
  /** Inner pages: the page's kind and slug (its seed). Omitted on the home page. */
  pageKind?: PageKind;
  pageSlug?: string;
}

const Background = memo(function Background({ pageKind, pageSlug = "" }: BackgroundProps) {
  const pageSeed = useMemo(() => (pageKind ? hashSlug(`${pageKind}/${pageSlug}`) : 0), [pageKind, pageSlug]);
  // inner pages wait for their frame: the scene is laid into the measured free space
  const [frame, setFrame] = useState<PageFrame | null>(null);
  const frameKey = frame ? `${frame.colX}/${frame.leftX}/${frame.titleX}/${frame.bandY}` : "";
  useEffect(() => {
    if (!pageKind) return;
    let t: ReturnType<typeof setTimeout> | null = null;
    const born = performance.now();
    const take = () => {
      const f = measureFrame(performance.now() - born < 1000);
      setFrame((old) => (old && old.colX === f.colX && old.leftX === f.leftX && old.titleX === f.titleX && old.bandY === f.bandY ? old : f));
    };
    const later = () => { if (t) clearTimeout(t); t = setTimeout(take, 250); };
    take();
    // fonts and images settle the layout after mount
    const settle = [300, 1200].map((ms) => setTimeout(take, ms));
    document.fonts?.ready.then(take);
    window.addEventListener("resize", later);
    return () => {
      settle.forEach(clearTimeout);
      if (t) clearTimeout(t);
      window.removeEventListener("resize", later);
    };
  }, [pageKind]);
  const pagePrint = useMemo(() => (pageKind && frame ? pageItems(pageKind, pageSeed, frame) : undefined), [pageKind, pageSeed, frame]);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const carryRef = useRef<HTMLDivElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const deviceTier = useStore((s) => s.deviceTier);
  const reducedMotion = useStore((s) => s.reducedMotion);
  const print = useRef<PrintHandle>(null);
  // portrait phones get their own print layout (layout2d `m` overrides)
  const viewClass = (): ViewClass => {
    if (typeof window === "undefined") return "full";
    if (window.innerWidth / Math.max(1, window.innerHeight) < 0.8) return "narrow";
    return window.innerWidth < 1200 ? "compact" : "full";
  };
  const [vclass, setVclass] = useState<ViewClass>(viewClass);
  useEffect(() => {
    const upd = () => setVclass(viewClass());
    window.addEventListener("resize", upd);
    return () => window.removeEventListener("resize", upd);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || (pageKind && !frame)) return;
    const full = (deviceTier === "desktop" || deviceTier === "wide") && !reducedMotion;
    // phones / tablets: the lite build, but alive — a slow rotation at ~30 fps
    const living = !reducedMotion;
    // touch: the compositor carries the canvas and the print layout
    const cmp = living && compositorScroll();
    const carryEl = carryRef.current;
    let engine: AlloyEngine | null = null;
    // set in cleanup: a disposed engine's late texture callback (onReady) must
    // not restart this effect's loop. StrictMode and device-tier changes re-run
    // the effect, and a stray loop with no engine kept writing glFinale = false.
    let disposed = false;
    try {
      const scene: PageScene | null = pageKind && frame ? { spec: { kind: pageKind, seed: pageSeed, frame }, parallax: PAGE_PARALLAX[pageKind] } : null;
      engine = new AlloyEngine(canvas, full ? "full" : "lite", scene, () => window.scrollY / viewportHeight());
    } catch {
      engine = null; // no WebGL: the print layer alone still composes the page
    }
    canvas.style.display = engine ? "block" : "none";
    if (!engine) void firstLight();
    const camSheet = cmp && engine ? styleSheet("carry") : null;
    let camName = "";
    if (camSheet && carryEl) {
      canvas.style.position = "relative";
      carryEl.style.willChange = "transform";
    }

    const camFor = (l: PageLayout) => (pageKind ? (s: number) => s * PAGE_PARALLAX[pageKind] : makeCamScroll(l));
    let layout = measure(!!pageKind);
    // tight union of the name's letters, in document coordinates
    let nameBox: DOMRect | null = null;
    const measureName = () => {
      const letters = [...document.querySelectorAll<HTMLElement>("#hero h1 [data-shear]")];
      // (each sits in a span of its own that flies it in, once the loader opens)
      const landed = letters.every((el) => new DOMMatrix(getComputedStyle(el.parentElement as HTMLElement).transform).isIdentity);
      if (!letters.length || (window.scrollY > 50 && !landed)) return;
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      letters.forEach((el) => {
        const r = landed ? unsheared(el) : el.getBoundingClientRect();
        if (r.width < 1) return;
        x0 = Math.min(x0, r.left); y0 = Math.min(y0, r.top); x1 = Math.max(x1, r.right); y1 = Math.max(y1, r.bottom);
      });
      if (x1 > x0) nameBox = new DOMRect(x0, y0 + window.scrollY, x1 - x0, y1 - y0);
    };
    // section headings: tight text width (Range), stable line box (the
    // overflow-hidden wrapper — the h2 itself is mid mask-wipe until in view)
    let heads: DOMRect[] = [];
    let chipBox: DOMRect | null = null; // the fixed INDEX chip, top right
    const measureHeads = () => {
      const chip = document.querySelector<HTMLElement>(".index-chip");
      chipBox = chip ? chip.getBoundingClientRect() : null;
      const sy = window.scrollY;
      heads = [];
      // inner pages: their titles are h1s, and the top bar's breadcrumb sits over the top-right corner
      document.querySelectorAll<HTMLElement>(pageKind ? "main h1, main h2, main .mark-caption" : "main h2").forEach((h) => {
        if (h.closest("#dive")) return;
        const wrap = h.parentElement ?? h;
        const pr = wrap.getBoundingClientRect();
        const range = document.createRange();
        range.selectNodeContents(h);
        const rr = range.getBoundingClientRect();
        if (rr.width < 1) return;
        heads.push(new DOMRect(rr.left, pr.top + sy, rr.width, pr.height));
      });
    };
    let camScroll = camFor(layout);
    const t0 = performance.now();
    let raf = 0;
    let lastScroll = -1;
    let lastDive = 0;
    let still = 0;
    let frameNo = 0;
    let dirty = true;
    // reused every frame: the masks handed to the engine, the dive origin
    const masks: Mask[] = [0, 1, 2, 3].map(() => ({ x: 0, y: 0, w: 0, h: 0, amt: 0 }));
    const diveAt: [number, number] = [0.66, 0.31];

    // DPR cap 2 (lite: see SHARP), and a pixel budget so 4K-class windows
    // don't quadruple the fill cost: ~8 MP drawing buffer at most
    let trial = 0; // the lite cap being timed, if one is
    const dpr = () => {
      const cap = Math.min(window.devicePixelRatio || 1, full ? 2 : trial || (tuned ? alloyBus.sharp : SOFT));
      const budget = Math.sqrt(8.2e6 / Math.max(1, window.innerWidth * window.innerHeight));
      return Math.max(1, Math.min(cap, budget));
    };
    // text blocks the print layer must keep clear of (document coordinates)
    const measureKeepOut = (): KeepOut[] => {
      const out: KeepOut[] = [];
      const sy = window.scrollY;
      const push = (r: DOMRect) => { if (r.width > 0 && r.height > 0) out.push({ x: r.left, y: r.top + sy, w: r.width, h: r.height }); };
      if (nameBox) out.push({ x: nameBox.x, y: nameBox.y, w: nameBox.width, h: nameBox.height });
      document.querySelectorAll<HTMLElement>("#hero .hero-tagline, #hero .hero-caption").forEach((el) => {
        const range = document.createRange();
        range.selectNodeContents(el);
        push(range.getBoundingClientRect());
      });
      for (const h of heads) out.push({ x: h.x, y: h.y, w: h.width, h: h.height });
      // inner pages: text panels and cards (print graphics stay out from under them)
      if (pageKind) document.querySelectorAll<HTMLElement>("main .content-panel, main article, main img").forEach((el) => push(el.getBoundingClientRect()));
      return out;
    };
    /** The canvas's size: the viewport, plus the overscan its carry needs. */
    const fit = () => {
      const k = dpr();
      const pad = camSheet ? Math.round(PAD * k) / k : 0;
      engine?.resize(window.innerWidth, viewportHeight(), k, pad);
      if (camSheet) {
        canvas.style.top = `${-pad}px`;
        canvas.style.height = `calc(100vh + ${2 * pad}px)`;
      }
    };
    const doResize = () => {
      layout = measure(!!pageKind);
      measureName();
      measureHeads();
      camScroll = camFor(layout);
      const vh = viewportHeight();
      fit();
      engine?.setLayout(layout);
      const bends = pageKind ? [] : camBends(layout);
      if (camSheet) {
        // the canvas's carry, as keyframes of the camera curve
        const range = Math.ceil((layout.maxScrollVH + 1.5) * vh);
        camName = camSheet.set(
          scrollKeyframes(TAG, { breaks: bends, f: (s) => -CARRY * camScroll(s) * vh, css: (v) => `transform:translate3d(0,${cssNum(v)}px,0)` }, vh, range) +
          `[data-carry="${TAG}"]{animation:${TAG} linear both;animation-timeline:scroll(root block);animation-range:0px ${range}px}`,
        );
        if (carrying) canvas.setAttribute("data-carry", camName);
      }
      print.current?.setLayout(layout, camScroll, measureKeepOut(), cmp ? { bends } : null);
      dirty = true;
      kick();
    };

    // The carry: while the page moves, the canvas sits CARRY × (camera scroll
    // at this frame) lower than its place, and the compositor's keyframes
    // lift it by CARRY × (camera scroll now), so between frames it follows
    // the scroll. Off at rest, so a settled frame is never resampled.
    let carrying = false;
    let quiet = 0;
    const slide = camSheet && carryEl ? mover(carryEl) : null;
    const carry = (moving: boolean, s: number) => {
      if (!slide) return;
      quiet = moving ? 0 : quiet + 1;
      if (quiet < 8) {
        slide(CARRY * camScroll(s) * viewportHeight());
        if (!carrying) { canvas.setAttribute("data-carry", camName); carrying = true; }
      } else if (carrying) {
        slide(null);
        canvas.removeAttribute("data-carry");
        carrying = false;
      }
    };

    /** The frame to draw: where the page is, and the text the chrome keeps clear of. */
    const frameState = (s: number, time: number, dive: number): FrameState => {
      const sy = window.scrollY, vh = viewportHeight();
      let n = 0;
      const mask = (x: number, y: number, w: number, h: number, amt: number) => {
        const m = masks[n++];
        m.x = x; m.y = y; m.w = w; m.h = h; m.amt = amt;
      };
      if (chipBox) mask(chipBox.left, chipBox.top, chipBox.width, chipBox.height, 0.6);
      if (nameBox && s < 1.2) mask(nameBox.x, nameBox.y - sy, nameBox.width, nameBox.height, 0.72 * (1 - Math.min(1, s / 0.8)));
      for (const hb of heads) {
        if (n >= 4) break;
        const top = hb.y - sy;
        if (top > vh + 80 || top + hb.height < -80) continue;
        mask(hb.x, top, hb.width, hb.height, 0.72);
      }
      return { scrollVH: s, time, dive, velocity: full ? scrollVelocityRef.current : 0, masks, maskCount: n };
    };

    // The screen's refresh interval, ms: the best 20 frames in a row so far.
    let beat = 1000 / 60, beatN = 0, beatAt = t0;
    const count = () => {
      if (++beatN < 20) return;
      const now = performance.now();
      beat = Math.max(4, Math.min(beat, (now - beatAt) / 20));
      beatN = 0;
      beatAt = now;
    };

    /** A timing is under way: it has the canvas to itself. */
    let timing = false;
    /**
     * Lite: how sharp can this frame be and still take the GPU no more than
     * `room` ms? It's timed as sharp as it is now first, so a slow GPU isn't
     * held up by frames it can't afford, and then at SHARP, unless that would
     * surely take more than `most`. Gives up once `timing` is off.
     */
    const sharpest = async (e: AlloyEngine, st: FrameState, room: number, most: number): Promise<number> => {
      const cost = async (k: number) => {
        trial = k;
        fit();
        const first = await e.cost(st, 1); // (this one warms the GPU up)
        if (!timing || first > 10 * room) return first;
        const ms = await e.cost(st, 3);
        // something else may have held up a near miss: it gets a second go
        return timing && ms > room && ms < 2 * room ? Math.min(ms, await e.cost(st, 3)) : ms;
      };
      const k0 = dpr(), ms0 = await cost(k0);
      if (!timing || ms0 > room) return k0;
      // (if all of the cost were in the pixels)
      if (ms0 * (SHARP / k0) ** 2 > most) return k0 * Math.sqrt(room / ms0);
      const ms1 = await cost(SHARP), k1 = dpr();
      // in between, the cost grows with the pixels
      return ms1 <= room ? SHARP : Math.sqrt(k0 ** 2 + ((k1 ** 2 - k0 ** 2) * (room - ms0)) / (ms1 - ms0));
    };
    const settleAt = (k: number) => {
      timing = false;
      trial = 0;
      tuned = true;
      alloyBus.sharp = Math.max(SOFT, Math.min(SHARP, k));
      fit();
      engine?.fitSky();
      dirty = true;
      kick();
    };
    const quarters = (k: number) => Math.floor(4 * k) / 4;
    /** Before first light, out of sight. */
    const tune = async () => {
      if (!engine || full || tuned) return;
      timing = true;
      // (untimed if nothing can be drawn yet: `watch` will see)
      const k = document.hidden ? SHARP : await sharpest(engine, frameState(window.scrollY / viewportHeight(), 0, 0), 0.6 * beat, Infinity);
      if (!disposed && timing) settleAt(quarters(k));
    };
    /**
     * First light is the page's busiest moment, and a timing spoiled there
     * would leave a good phone's canvas soft. So at rest, the frame on show is
     * timed again: drawn over just as it is, it only ever gets finer.
     */
    let lookTimer: ReturnType<typeof setTimeout> | undefined, movedAt = 0, seen: FrameState | null = null;
    const look = async () => {
      const was = alloyBus.sharp;
      if (disposed || !engine || full || looks <= 0 || was >= Math.min(SHARP, window.devicePixelRatio || 1)) return;
      lookTimer = setTimeout(look, 3000);
      if (timing || !seen || document.hidden || performance.now() - movedAt < 700) return;
      timing = true;
      // (the hero is the most there is to draw: elsewhere, leave room for it)
      const k = await sharpest(engine, seen, (seen.scrollVH < 0.6 ? 0.6 : 0.45) * beat, 1.5 * beat);
      if (disposed || !timing) return; // the page has moved on, see tick
      looks--;
      settleAt(Math.max(was, quarters(k)));
    };
    /** Lite, while the page moves: if the GPU is often still busy late in the refresh, the canvas gives way. */
    let late = 0, watchedAt = 0;
    const watch = () => {
      const now = performance.now();
      if (!engine || full || now - watchedAt < 100 || dpr() <= SOFT) return;
      watchedAt = now;
      const past = engine.fence();
      setTimeout(() => {
        if (disposed) return;
        late += ((past() ? 0 : 1) - late) * 0.25;
        if (late < 0.6) return;
        late = 0;
        // that may have been the page still loading: one more look, but only one
        looks = Math.min(looks - 1, 1);
        clearTimeout(lookTimer);
        lookTimer = setTimeout(look, 5000);
        settleAt(dpr() * 0.75);
      }, 0.75 * beat);
    };
    // a context lost is most likely memory: come back smaller
    const onLost = () => {
      if (full) return;
      looks = 0;
      settleAt(SOFT);
    };
    canvas.addEventListener("webglcontextlost", onLost);

    let shown = true;
    const tick = () => {
      raf = 0;
      if (disposed) return;
      count();
      const sy = window.scrollY;
      const vh = viewportHeight();
      const s = sy / vh;
      // the finale timeline (spring-smoothed by Dive.tsx; none without a Dive)
      const dive = reducedMotion ? 0 : alloyBus.diveLive ? alloyBus.dive : 0;
      const time = living ? (performance.now() - t0) / 1000 : 0;
      // at rest the motion is slow drift: render every other frame (halves
      // idle GPU); the lite path always runs at half rate
      const moving = s !== lastScroll || dirty || dive !== lastDive;
      still = moving ? 0 : still + 1;
      if (moving) movedAt = performance.now();
      if (moving && timing && tuned) { // a look at rest, cut short: back to how it was
        timing = false;
        trial = 0;
        fit();
      }
      frameNo++;
      const skip = living && (full ? still > 30 : !moving) && (frameNo & 1) === 1;
      lastDive = dive;
      const gl = !!engine && engine.ready && engine.skyReady && !reducedMotion;
      if (gl !== alloyBus.glFinale) {
        alloyBus.glFinale = gl;
        alloyBus.onFinale?.();
      }
      if (engine && !skip && !timing) {
        const st = frameState(s, time, dive), drawn = engine.frame(st);
        seen = drawn ? st : null;
        if (engine.ready) {
          if (drawn !== shown) { shown = drawn; canvas.style.visibility = drawn ? "" : "hidden"; }
          if (drawn && moving) watch();
          carry(moving, s);
        }
      }
      // also while the finale timeline is still moving after the scroll stops
      if (moving) {
        print.current?.update(s, dive, engine ? engine.diveScreen(diveAt) : diveAt);
      }
      lastScroll = s;
      dirty = false;
      if (living && !document.hidden) raf = requestAnimationFrame(tick);
    };
    const kick = () => {
      if (!raf && !disposed) raf = requestAnimationFrame(tick);
    };

    if (engine) {
      engine.onReady = async () => {
        await tune();
        if (disposed) return;
        dirty = true;
        kick();
        // first light: ease the chrome in instead of popping it over the paper
        if (wrapRef.current) wrapRef.current.style.opacity = "1";
        void firstLight();
        lookTimer = setTimeout(look, 4000);
      };
      engine.onChange = () => { dirty = true; kick(); };
    }
    doResize();

    let resizeTimer: ReturnType<typeof setTimeout> | null = null;
    const onResize = () => {
      if (resizeTimer) clearTimeout(resizeTimer);
      resizeTimer = setTimeout(doResize, 150);
    };
    // a window resize that leaves the width and the (large) viewport height
    // alone is a toolbar sliding in or out: nothing to measure or reallocate
    let winSize = `${window.innerWidth}x${viewportHeight()}`;
    const onWinResize = () => {
      const now = `${window.innerWidth}x${viewportHeight()}`;
      if (now === winSize) return;
      winSize = now;
      onResize();
    };
    const onScroll = () => { if (!living) kick(); };
    const onVis = () => { if (!document.hidden) kick(); };
    window.addEventListener("resize", onWinResize);
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("visibilitychange", onVis);
    // section heights settle after fonts / images — re-measure a few times
    const settle = [400, 1200, 2600, 5000].map((ms) => setTimeout(doResize, ms));
    const ro = new ResizeObserver(() => onResize());
    ro.observe(document.body);
    // and the name once its letters have landed, however late the loader opened
    const name = document.querySelector("#hero h1");
    const onLanded = (e: Event) => { if ((e as TransitionEvent).propertyName === "transform") onResize(); };
    name?.addEventListener("transitionend", onLanded);

    return () => {
      disposed = true;
      if (engine) engine.onReady = engine.onChange = null;
      window.removeEventListener("resize", onWinResize);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVis);
      settle.forEach(clearTimeout);
      if (resizeTimer) clearTimeout(resizeTimer);
      ro.disconnect();
      name?.removeEventListener("transitionend", onLanded);
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      clearTimeout(lookTimer);
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.style.visibility = "";
      alloyBus.glFinale = false;
      if (camSheet) {
        camSheet.remove();
        canvas.removeAttribute("data-carry");
        canvas.style.position = canvas.style.top = "";
        canvas.style.height = "100vh";
        slide?.(null);
        if (carryEl) carryEl.style.willChange = "";
      }
      engine?.dispose();
      engine = null;
    };
  }, [deviceTier, reducedMotion, print, vclass, pageKind, pageSeed, frame]);

  return (
    <div ref={rootRef} aria-hidden="true" className="pointer-events-none">
      {(!pageKind || pagePrint) && <PrintLayers key={frameKey} ref={print} vclass={vclass} items={pagePrint} />}
      <div ref={wrapRef} className="fixed inset-0" style={{ zIndex: 2, opacity: 0, transition: "opacity 1400ms cubic-bezier(0.16, 1, 0.3, 1)" }}>
        <div ref={carryRef}>
          <canvas ref={canvasRef} style={{ width: "100vw", height: "100vh", display: "block" }} />
        </div>
      </div>
    </div>
  );
});

export default Background;
