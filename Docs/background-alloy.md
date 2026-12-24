# Background — ALLOY ("one world")

The home page background since 2026-10-21 (`http://localhost:3000/`). Code: `keffer-portfolio/components/background/`; assets: `keffer-portfolio/public/assets/background/`; offline generators: `keffer-portfolio/scripts/background/`. It was chosen from a five-way background lab (CONTOUR, CHROME, OVERCAST, ALLOY, DRAWN); the other variants were removed.

## Design plan (written before the build)

**Idea.** v2's liquid chrome and glass stay the hero material, and v1's porcelain becomes a second
material *inside the same three.js scene*: white tubes with flat shading and drawn black contours
that thread through the chrome vortex with real depth, so a porcelain cable can enter the mass,
pass behind one chrome blade and in front of the next, and leave on the other side. The busy glass
centre of v2 is replaced with v1's shard nucleus (outlined white shards, black chips, a graphite
smudge), also in 3D, sitting *inside* the vortex.

**Keep from v2 (unchanged unless it was a listed weakness).** Paper `#f2f1ec` + paper-grain
(multiply) + scan striation; the swept blades/ribbons/petals and their analytic per-pixel normals;
the three registers; specular-only bloom; the per-section groups and presence windows; the print
layout and keep-out rects; the decelerating camera curve shared by the DOM and GL layers.

**Fix from v2.**
- Mass centre: fewer glass slivers and more dark chrome blades inside r < 0.5·rMax; the shard
  nucleus occupies the core.
- Ice-chrome panes: a second, structured "white room" env (softbox windows with sky in them,
  thin dark mullions, a pale floor with one dark horizon line) used only by the white register,
  so flat panes reflect structure instead of a flat grey (e12).
- Mobile/tablet: the lite path gets a slow core rotation at ~30 fps on non-reduced-motion
  devices, paused when hidden.

**Bring from v1.**
- Porcelain: sweep v2's builder with round/oval profiles; shading = paper-white body + one flat
  cool shade band (no gradient); contours in the fragment shader from `n·v / fwidth(n·v)` (≈1.4 CSS
  px), heavier on the shadow side, pressure noise along the length, small light gaps, broken
  terminator strokes. Flat porcelain ribbons and shards get edge lines from their across/edge
  coordinate the same way, so a twisting ribbon pinches to a line.
- Weight hierarchy per section: ≤ 2 heavy, a few medium, thin cables, hairline wires (solid ink).
  Companions ride a parent (including a porcelain cable riding a chrome blade — the alloy), torn
  ends, eccentric loops partly hidden by chrome.
- Nucleus: ~200 outlined white shards and splinters, black chips, fine edge fragments, in 3D
  around the vortex core; a graphite smudge as a textured plane inside the mass (chrome in front of
  it occludes it).
- Print: v1's title block, crop marks around mounted panels, a schematic overprinted on the hero
  sky panel (r04/r07: the shards sit over a schematic-on-sky), and a paper fold crease.

**Finale — "through the mirror".** In the Dive the camera flies into the contact mass; a broad
liquid-chrome mirror sheet (an analytic ray-traced plane in a full-screen pass, writing depth so
it occludes and is occluded by the scene) swings round to face the camera. Its reflection starts
as the chrome env and, as the sheet flattens and fills the frame, becomes a planar reflection of
the end-card sky; the ripples settle and the canvas *is* the end-card sky (graded from the site's
own photos into the cobalt family; replaces the cyan sky-12). The end card's components each have
their own JS motion on a scroll-scrubbed timeline, smoothed by a critically damped spring: the
eyebrow types on in Server Mono; the heading's letters fly in from reflected positions and a
chrome sheen sweeps them; the paragraph reveals word by word; the CTA frame draws, the fill wipes,
the label tracks in; the back-to-top underline draws and its arrow lifts; the © lands last. Idle
life once arrived: slow sky drift and a rare sheen. Reduced motion: a calm crossfade with a DOM
sky.


## Status (2026-10-21)

Built to the plan above by the round-2 agent. The owner stopped the agent mid-way through its last
polish round, and the orchestrator verified and finished the variant directly (no further agent).

**What is in the build** (`components/background/`):
- `engine.ts` / `shaders.ts`: v2's chrome engine extended with a porcelain material (flat white body,
  one shade band, in-shader contours from `n·v / fwidth`), a graphite plane, a second "white room"
  env for the ice register (`env-white.jpg`), and the Dive's liquid mirror (`MIRROR_FRAG`).
- `build.ts` / `geometry.worker.ts`: the geometry build (pieces swept into packed vertex arrays),
  run in a Web Worker; the engine runs the same code in place if workers are unavailable.
- `porcelain.ts`: v1's weight hierarchy in world units (heavy / medium / cable / hairline wire),
  `tube()` / `pribbon()` builders, the 3D shard nucleus (`nucleus()`, `bold` mode for clear
  silhouettes) and combed sliver sheaves.
- `pieces.ts`: the hero vortex with a hollow, clear centre for the shard nucleus; the heavy
  porcelain tube P1 threading through the chrome (in front of the ice loop, behind the front
  blades, over the plunge) and ending in an eccentric torn hook; companions; per-section sets.
- `layout2d.tsx` / `print.tsx`: v2's print layout plus v1's title block, crop marks, schematic
  overprint and fold crease. Ground = v2's paper exactly.
- `Dive.tsx` / `Dive.module.css` / `bus.ts`: the "through the mirror" finale, each component on its
  own scroll-scrubbed, spring-smoothed timeline (see the file header). This finale was also ported
  into option 2 at the owner's request; the reduced-motion fix and the ≤520 px eyebrow wrap were
  synced there too.

**Orchestrator review notes, all addressed in the build:** the porcelain is now visible at hero
scale (P1 passes through the vortex); the round bottom-right loop became an eccentric hook partly
hidden by the plunge; the nucleus reads as distinct outlined shards and black chips.

**Verification (orchestrator, 1600×1000 @2x, headless Chrome on Metal):**
- Perf, second run: p50 16.7 ms, p95 16.7 ms, max 16.8 ms, 0 frames over 33 ms. No console errors.
  (Measured before the 2026-10-21 centre thinning, which only removes geometry. A re-measure was not
  possible afterwards: another GPU-heavy app was running and slowed every option, including the
  untouched option 2, so those numbers were not representative. Under that same load, three
  alternating runs gave option 2 / option 4 over-33 ms counts of 32/33, 8/23 and 14/27, with a
  16.7 ms median frame for both every time: option 4 tracks option 2, slightly heavier, as expected
  from its extra porcelain and nucleus geometry. Re-run `shoot.mjs 4` on an idle machine for a
  clean number.)
- Every section, the finale forward and backward, phone (390×844 @3x) and reduced motion checked.

**Captures:** `/private/tmp/bg-lab/v4/final/` — `full-0.png`, `bg-0.png`, `sec-*.png`,
`sections-sheet.jpg`, `dive-sheet.jpg` (11-frame sequence + scrub back), `dive-m-sheet.jpg`,
`m-sheet.jpg`.

**Known weaknesses:**
- The white patch just left of the mass is v2's legibility mask lightening chrome behind the name;
  it reads as a halo with the name on top, but as pale mush in a background-only capture.
- The mass centre was thinned on 2026-10-21 (fewer vortex slivers, nucleus splinters/shards,
  sheaf slivers and centre-stream shards) for a cleaner e02 silhouette; it is still the busiest
  spot on the page, by design.
- Phones and tablets get the lite build with a slow rotation (no bloom).

## Performance pass (2026-10-22)

Goal: 60 fps on much weaker devices with no visual change at all. The pre-pass code is the local
branch `pre-optimization`.

- Removed: the retired line canvas, glitch / atmosphere / dust / fragment layers, the density
  choreography and its smoothing loop, a 60 Hz mouse-tracking loop nothing read, per-scroll store
  writes, old textures and an unused motion-spec page, `@react-three/*` and `raw-loader`, dead CSS.
- The geometry build runs in a Web Worker (`build.ts`, `geometry.worker.ts`); shaders compile in
  parallel (KHR_parallel_shader_compile). The frame loop allocates nothing; the print layer and the
  finale skip style writes that would not change anything; the bloom pass skips graphite (it adds
  nothing there) and draws porcelain depth-only; the Hardware canvas redraws only when something
  it shows changed.
- Measured (headless Chrome, CPU throttled): desktop 6× — load blocking time 1007 → 301 ms,
  longest task 797 → 176 ms, script while scrolling 157 → 144 ms/s, style recalcs −45 %; phone
  4× — blocking time 338 → 31 ms, script while scrolling 81 → 68 ms/s. GPU work is unchanged by
  design (same pixels, same shaders).
- Verified with `scripts/visual-diff` (frozen clock, same frames in both builds): bit-exact under
  SwiftShader except where the original differs from itself run to run (the rail numerals' text
  antialiasing, the Mii's wave timing); on the GPU and in Chrome, differences stay within the
  GPU's own frame-to-frame jitter (≈20–50 isolated pixels in the porcelain speckle). Side-by-side
  in Chrome: `Docs/perf-chrome-compare.png`.
- Tried and reverted because they changed pixels: clipping the mirror pass to the sheet's bounds
  (lost the edge-on sliver's AA band) and rewriting two shader branches (one pixel off by one on
  the GPU).

## Leave a message (2026-10-22)

The Pure Signal card keeps its heading and animation; the eyebrow and the paragraph are gone. Under
the heading the address types on (the old eyebrow's caret and decoding glyphs) with a copy link,
and the CTA "Send me a message" unfolds the "Leave a message" sheet in place of the buttons
(`LeaveMessage.tsx`): Bone paper and grain, an offset hairline frame, crop marks, a rule stack,
ledger rows for name and message, the message on ruled lines, a typed receipt once sent. While
the sheet is open the finale holds fully on screen, as it does for focus.

The form posts to the `keffer-contact` Cloudflare Worker (`workers/contact-form`, deployed at
keffer-contact.williamkeffer2005.workers.dev), which emails each message from signal@keffer.cafe to
williamkeffer2005@gmail.com through Cloudflare Email Routing. keffer.cafe's DNS moved from Namecheap
BasicDNS to Cloudflare for it (same website records, DNS only); a catch-all forwards any other
@keffer.cafe mail to the same Gmail. Deploys: GitHub Pages rebuilds the site on every push to
main (`.github/workflows/deploy.yml`); Cloudflare Workers Builds redeploys the Worker on pushes to
main that touch `workers/contact-form/`.

## Performance pass (2026-12-24)

Goal: faster loading, higher frame rates and less lag on weak laptops and phones without changing
the look, and a canvas that is no longer pixelated on phones.

**Engine.** `engine.ts` draws with WebGL2 directly (`gl.ts`) instead of three.js, with the same
shaders. three.js is now only loaded for the Mii and the Hardware page. The engine leaves out what
can't reach a pixel: stretches of a mesh outside the frame (`BOX` culling boxes from `build.ts`),
blending where a piece is fully opaque, the empty margins of the glow, and whole frames with
nothing on them (the canvas is hidden then). Draw order is unchanged, so the frame is too.

**Loading order.** `prepare()` starts the downloads and the geometry worker as soon as a page's
script runs. Two gates in `bus.ts` hold back what isn't needed yet: `lit` (the first screen is
complete) releases pictures further down, `calm` (nothing on screen is mid-animation) releases the
Mii. The first scroll opens both, and so does opening the page somewhere further down. On a visit that
starts on an inner page, what's on its first screen (the cover, the sheet of a document) has the line to
itself: the background's pictures wait for it (`useTurn`), for 8 s at most.

**Sharpness on phones and tablets.** The lite canvas was drawn at 1.5× at most; now it's drawn at
the screen's own pixel ratio, up to 3×, if the GPU can afford it. `Background.tsx` times it before
first light (`tune`), again at rest if that came out short (`look`), and steps down while the page
moves if the GPU falls behind (`watch`). It never goes below the old 1.5×.

**Moving things.** Whenever a script writes a `transform`, Chrome puts all the page's layers together
again, however small the thing that moved. The print layout, the canvas's carry and the finale's zoom
now go through `lib/steps.ts` instead: in Chrome a paused animation is stepped to the same place, which
shows the same pixels and leaves the layers alone (other browsers get the written style, as before).
Generated keyframes (`lib/scrollTimeline.ts`) are only written again if they changed. On phones the
section rail keeps its width while its ticks change length.

**Smaller things.** The line under "scroll" costs half as much per frame and stops when it's out of
view; the hero's letters no longer cost a render pass each; background images were repacked without
loss (identical pixels); leaving a page frees its canvases at once; `/resume` and `/CV` build their
artwork once instead of twice.

**Fixed on the way.**
- The space kept clear around the hero's name was measured on timers only, so scrolling away right
  after the loader opened (or a very slow start) left the chrome washed out and some prints missing for
  the whole visit. It's now measured again once the letters have landed.
- Reloading in the middle of the page. It came back to the wrong place, because the Mii's space was
  missing at first (`MiiStill` now holds it); the rail said "01" until the next scroll (`LenisProvider`
  now also asks when it measures); in the finale the print layer zoomed from a wrong point for a moment
  (the engine aims its camera before it's ready), and the page's own sky could stay on behind the
  canvas's (`alloyBus.onFinale`).

**Measured** (headless Chrome on an M4 Max, old and new alternating; medians of seven visits for the home
page's loading, three for the inner pages', six for scrolling, two at rest):

| | old | new |
|---|---|---|
| Phone, 1.6 Mbps, CPU ÷4: page opens / chrome on screen | 7.5 s / 13.3 s | 5.6 s / 5.6 s |
| downloaded before the chrome | 2142 KB | 848 KB |
| Laptop, 10 Mbps, CPU ÷4: page opens / chrome on screen | 3.8 s / 3.7 s | 2.9 s / 1.9 s |
| downloaded before the chrome | 3236 KB | 1498 KB |
| Scrolling the home page, CPU ÷10: laptop / phone | 38 / 33 fps | 48 / 48 fps |
| Main thread busy at rest, CPU ÷6: laptop / phone | 47 % / 61 % | 26 % / 37 % |
| Phone, 1.6 Mbps, CPU ÷4: `/work/bragg-peak`, largest picture | 7.4 s | 5.1 s |
| Phone, 1.6 Mbps, CPU ÷4: `/resume`, the sheet | 5.0 s | 4.4 s |

GPU time per frame falls most where there's most to draw: at the top and at the contact section, by
a fifth to a third on a 2× laptop. That was measured on an Apple GPU and comes partly from how Apple's chips
skip hidden surfaces. A phone's canvas at 3× costs the GPU about what 1.5× did before. Drawn without any GPU
(SwiftShader), a frame takes about as long as before.

**Verified** with frozen-clock captures of every page type at five sizes (127 shots, SwiftShader): 96
bit-identical to a capture of the old build. The rest differ only where the old build also differs
from itself: the Mii's pose, the rail numerals, photos that Chrome rescales a little differently from
visit to visit, ±1 in whole raster tiles. Two more only show up when drawn in software: a softer AI Safety
cover (on a real GPU it was equally sharp in all 144 visits compared) and the first Hardware model, which the
old captures hadn't drawn yet. Also compared: fractional pixel ratios (1.25, 1.5, 2.625), reloads
at every section, first visits with the loader on a real GPU, macOS WebKit, and the screen of an iPhone 17 Pro
simulator (iOS 26.2) on the home page and five inner pages. Two things did change by a hair: the edges
of the hero's letters while they shear apart, and on an iPhone the last third of a pixel of one hairline
frame, both by at most 2 of 255. Not tested: Firefox, and real phones.

**Good to know**
- Compare at fractional pixel ratios too (1.25, 1.5, 2.625), and after a reload in the middle of the
  page. Both showed real differences that scrolled captures at 1× to 3× didn't.
- Chrome draws a big picture softer if it has `decoding="async"` and arrives after the first paint. The
  project covers load late now, so in Chrome they go without it.
- A layer (`will-change: transform`) keeps the zoom and the sub-pixel place it was first drawn at.
- Text mustn't be moved by an animation the browser runs itself: between two pixels it turns soft. An
  animated opacity, even of exactly 1, resamples what's in it.
- At fractional ratios the paper's fine lines can round differently from visit to visit (up to 4 of 255),
  depending on the size of Chrome's raster tiles.
- An SVG shape sits half a px higher in Safari than a scaled box in the same place. The CSS minifier
  shortens lengths (90.953125px → 90.9531px), which can move a thing by 1/64 px.
- framer-motion runs a `scaleY` on the main thread but a whole `transform` on the compositor, and
  there a single `ease` spans all keyframes: pass one easing per segment.
- The same photo can come out slightly softer or crisper in Chrome depending on when it loaded. Compare
  against several captures of the old build, not one.
- The Hardware page's coarse pixels are intended (PS2-style models), on phones too.
- Safari rounds an enlarged RGB picture differently from a greyscale one (±1), so the paper's grain stays a
  greyscale PNG. Packed without row filters it's as small as a WebP: `save_grey` in `make_panels.py`.
- On a desktop GPU, Chrome shrinks the grain differently (±1) depending on whether it was there at the first
  paint. Both versions occur on the old build as well. SwiftShader doesn't show this.
- On an iPhone the sky panels come out in one of two versions (up to 9 of 255 apart), on the old build too.
  WebKit's own page snapshots can differ from what's on the screen, so compare the simulator's screen
  (`xcrun simctl io <device> screenshot`).
- `graphite-nucleus.png` and `graphite-contact.png` were replaced by lossless WebP versions and are no
  longer used.
