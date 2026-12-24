"use client";

import { useEffect, useRef } from "react";
import { animate, motion, useInView } from "framer-motion";
import { CHROMIUM } from "@/lib/steps";
import { springs } from "@/lib/tokens";
import { useStore } from "@/lib/store";
import KineticName from "./KineticName";

/**
 * The line under "scroll": it grows from its middle and shrinks back, over and
 * over, while it's in view. It's a box scaled from here; but in Chrome that
 * would put all the page's layers together again on every frame, so there it's
 * a shape in an SVG that changes height, which paints the very same pixels.
 * (Safari puts such a shape half a px higher. And an animation the browser runs
 * would give the line a layer of its own, a fraction of a pixel off on screens
 * with 1.25 or 2.6 pixels to a px.)
 */
function CueLine() {
  const box = useRef<HTMLDivElement>(null);
  const line = useRef<SVGRectElement>(null);
  const inView = useInView(box);
  useEffect(() => {
    const b = box.current, l = line.current;
    if (!inView || !b || !l) return;
    if (!CHROMIUM) b.style.backgroundColor = CUE;
    const run = animate(0, [0, 1, 0], {
      duration: 2,
      repeat: Infinity,
      ease: "easeInOut",
      onUpdate: (long) => {
        if (CHROMIUM) {
          l.setAttribute("y", `${50 - long * 50}%`);
          l.setAttribute("height", `${long * 100}%`);
        } else {
          b.style.transform = `scaleY(${long})`;
        }
      },
    });
    return () => run.stop();
  }, [inView]);
  return (
    <div ref={box} className="relative w-px h-8">
      <svg className="absolute inset-0 block overflow-visible" width="100%" height="100%" aria-hidden="true">
        <rect ref={line} width="1" height="0" fill={CUE} />
      </svg>
    </div>
  );
}
const CUE = "rgba(0,0,0,0.45)";

export default function HeroSection() {
  // Hero detonates only after the entry sequence clears (W3)
  const entryDone = useStore((s) => s.entryDone);
  return (
    <section
      id="hero"
      className="relative min-h-screen flex items-center"
      aria-label="Hero"
    >
      <div className="w-full px-6 md:px-12 lg:px-20">
        {/* Name — kinetic deconstructed lockup, right-of-center per §2.2 (W5) */}
        <div className="mx-auto md:ml-auto md:mr-[8%] max-w-[900px]">
          <KineticName />

          {/* Tagline — no panel, a halo keeps it legible over the field */}
          <motion.p
            className="hero-tagline mt-5 font-sans font-normal inline-block"
            style={{
              fontSize: "clamp(15px, 1.6vw, 18px)",
              lineHeight: 1.5,
              color: "#1A1A1A",
            }}
            initial={{ opacity: 0, y: 20 }}
            animate={entryDone ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
            transition={{ type: "spring", ...springs.gentle, delay: 0.6 }}
          >
            Mostly signal, some noise.
          </motion.p>

          {/* Record line in the reference's caption voice */}
          <motion.div
            className="mt-6"
            initial={{ opacity: 0 }}
            animate={entryDone ? { opacity: 1 } : { opacity: 0 }}
            transition={{ delay: 1.0, duration: 0.8 }}
          >
            <span className="hero-caption">01/portfolio/2026 &nbsp;&middot;&nbsp; chapel hill, nc</span>
          </motion.div>
        </div>

        {/* Scroll cue */}
        <motion.div
          className="absolute bottom-12 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
          initial={{ opacity: 0 }}
          animate={entryDone ? { opacity: [0, 0.6, 0.6, 0.3] } : { opacity: 0 }}
          transition={{ duration: 3, repeat: Infinity, delay: 2 }}
        >
          <span className="hero-caption">scroll</span>
          <CueLine />
        </motion.div>
      </div>
    </section>
  );
}
