// Background — ALLOY. The engine (from v2 CHROME, extended).
//
// One canvas, one scene, one camera, ONE depth buffer: liquid chrome and
// glass (v2) and drawn porcelain (v1, in 3D) are built into the same groups,
// so a porcelain tube can fall into a chrome vortex and pass behind one blade
// and in front of the next. Section groups are placed in world space so that
// each sits at its authored viewport anchor when the camera is at that
// group's "home" scroll position; the camera travels down with scroll (one
// rate, so depth alone gives the parallax), decelerates and holds as the page
// reaches Contact, and in the Dive flies into the contact mass, where a
// liquid mirror swings round to face it and its reflected sky becomes the
// end card ("through the mirror"). Bloom is a cheap custom chain fed only by
// HDR excess.
//
// It draws with WebGL2 directly (gl.ts), and skips the work that can't reach
// a pixel: stretches of a mesh outside the frame, blending where nothing
// shows through, the empty margins of the glow.

import { END_SKY, ENV } from "./assets";
import {
  BOX, CHUNK, INST, SHARD_CHUNK, groupDefs,
  type BuiltGroup, type PackedMesh, type PackedShards, type PageSpec, type Part, type Quality,
} from "./build";
import type { GroupDef, SectionId } from "./pieces";
import {
  Compiler, SLOT, compose, cross, freeTarget, fromAxisAngle, fromEuler, frustum, imageTexture, invert, m4, mul, normalize, target,
  type M4, type Program, type Q4, type Target, type V3,
} from "./gl";
import { BREATH, whenLit } from "./bus";
import { geometry, loadImage, type Geometry } from "./prepare";
import {
  BLUR_FRAG, CHROME_FRAG, COMPOSITE_FRAG, GRAPHITE_FRAG, GRAPHITE_VERT, MIRROR_FRAG, PORCELAIN_FRAG, QUAD_VERT, RIBBON_VERT, SHARD_VERT,
} from "./shaders";
import { PAPER } from "./paper";

const FOV = 32;
const NEAR = 0.05;
const FAR = 80;
const VIS_H = 2 * Math.tan(((FOV / 2) * Math.PI) / 180); // visible height per unit depth
/** World units the camera travels per viewport-height of (camera) scroll. */
const RATE = 0.6 * VIS_H * 10; // a depth-10 group moves at 0.6× content speed

export interface PageLayout {
  /** [top, height] in viewport heights, per section id. */
  sections: Partial<Record<SectionId, [number, number]>>;
  maxScrollVH: number;
}

/** A text block (client rect, css px) that chrome must whiten behind, with its strength. */
export interface Mask { x: number; y: number; w: number; h: number; amt: number }

export interface FrameState {
  scrollVH: number;
  time: number;
  dive: number;
  velocity: number;
  /** Up to four masks; only the first `maskCount` entries are live. */
  masks: Mask[];
  maskCount: number;
}

export type { Quality };

/** Inner pages: their own groups and a plain drift instead of the home page's section curve. */
export interface PageScene {
  /** What the page's groups are built from (pieces.ts pageGroups). */
  spec: PageSpec;
  /** Camera travel per scrolled screen (the home page moves 1:1 until Contact). */
  parallax: number;
}

/** Camera scroll: linear, then decelerates over [h0,h1] and holds. */
export function makeCamScroll(layout: PageLayout): (s: number) => number {
  const c = layout.sections.contact, d = layout.sections.dive;
  const h0 = c ? c[0] - 0.25 : 1e9;
  const h1 = d ? d[0] + 0.1 : h0 + 1;
  const span = Math.max(0.3, h1 - h0);
  return (s: number) => {
    if (s <= h0) return s;
    const x = Math.min(s, h1) - h0;
    return h0 + x - (x * x) / (2 * span);
  };
}

/** Where makeCamScroll's curve bends (linear | quadratic | held), for keyframes. */
export function camBends(layout: PageLayout): number[] {
  const c = layout.sections.contact, d = layout.sections.dive;
  if (!c) return [];
  const h0 = c[0] - 0.25;
  return [h0, d ? d[0] + 0.1 : h0 + 1];
}

export function homeScroll(layout: PageLayout, section: SectionId, t: number): number {
  if (section === "hero") return 0;
  const sec = layout.sections[section];
  if (!sec) return 0;
  return Math.max(0, sec[0] + t * sec[1] - 0.5);
}

interface GroupRT {
  def: GroupDef;
  pos: V3;
  scale: number;
  /** Vortex axis the core turns about. */
  axis: V3;
  /** World matrices of the group, its turning core and its graphite plane. */
  world: M4;
  core: M4;
  smudge: M4;
  /** Where the graphite plane sits in the group. */
  smudgeAt: M4 | null;
  items: Item[];
  home: number;
  presence: number;
  phase: number;
  /** Its meshes are on the GPU. */
  built: boolean;
}

type Paint = "chrome" | "shard" | "porcelain" | "graphite";

/** One mesh of a group. */
interface Item {
  g: GroupRT;
  prog: Paint;
  world: M4;
  blended: boolean;
  /** Draw order. Opaque: layer, material, near first. Blended: layer, far first. */
  layer: number;
  mat: number;
  id: number;
  z: number;
  center: V3;
  vao: WebGLVertexArrayObject;
  count: number;
  type: number;
  /** Shards: how many, their buffer, and which of them the vertex array starts at. */
  n: number;
  inst: WebGLBuffer | null;
  first: number;
  /** Culling boxes (build.ts), and the runs of them in view this frame, as [from, to) pairs. */
  boxes: Float32Array;
  runs: number[];
  nRuns: number;
}

/** A shard's base mesh on the GPU, shared by every group's shards. */
interface Base { position: WebGLBuffer; normal: WebGLBuffer; data: WebGLBuffer; index: WebGLBuffer; count: number }

const DIVE_OFF1: V3 = [0.15, 0.1, 1.6];
const DIVE_OFF2: V3 = [0, 0, 0.55];
const MIRROR_OFF: V3 = [0.1, 0.02, 0.35];
// the mirror sheet pivots about its long axis AR, from edge-on (SIDE) to facing +Z
const MIRROR_AR = normalize([0.36, 0.93, 0]);
const MIRROR_Z: V3 = [0, 0, 1];
const MIRROR_SIDE = normalize(cross([0, 0, 0], MIRROR_AR, MIRROR_Z));
const LIGHT = normalize([-0.5, 0.72, 0.48]);
const ORIGIN: V3 = [0, 0, 0];

/** Culling boxes are grown by this much (object units, 2–3 px), so rounding never decides a pixel. */
const SLACK = 0.02;
/** Runs of boxes this close together are drawn as one. */
const GAP = 2;

// per-frame scratch (the frame loop allocates nothing)
const _q: Q4 = [0, 0, 0, 1];
const _m = m4();
const _f16 = new Float32Array(16);
const f16 = (m: M4) => { _f16.set(m); return _f16; };

const byMaterial = (a: Item, b: Item) => a.layer - b.layer || a.mat - b.mat || a.z - b.z || a.id - b.id;
const byDepth = (a: Item, b: Item) => a.layer - b.layer || b.z - a.z || a.id - b.id;

export class AlloyEngine {
  private gl: WebGL2RenderingContext;
  private groups: GroupRT[];
  private opaque: Item[] = [];
  private blended: Item[] = [];
  private layout: PageLayout | null = null;
  private camScroll: (s: number) => number = (s) => s;
  private bloomOn: boolean;
  private w = 1;
  private h = 1;
  private dpr = 1;
  /** Overscan (css px) rendered above and below the viewport; see resize(). */
  private pad = 0;

  private cam: V3 = [0, 0, 0];
  private camWorld = m4();
  private view = m4();
  private proj = m4();
  private viewProj = m4();
  /** Inverse of the viewport's own projection (`proj` carries the overscan). */
  private projInv0 = m4();

  // Everything that lives in the GL context: boot() makes it, and makes it
  // again if the context is lost and given back.
  /** Changes with the context: whatever was still loading for an earlier one is dropped. */
  private gen = 0;
  private prog: Record<Paint, Program> | null = null;
  private blur: Program | null = null;
  private comp: Program | null = null;
  private mirrorProg: Program | null = null;
  private env: WebGLTexture | null = null;
  private envW: WebGLTexture | null = null;
  private sky: WebGLTexture | null = null;
  private skyAspect = 1.5;
  /** Each group's graphite, and when it came in if that was after first light (else −1). */
  private smudges = new Map<GroupRT, { tex: WebGLTexture; alpha: number; since: number }>();
  /** One triangle over the whole frame. */
  private quad: WebGLVertexArrayObject | null = null;
  private buffers: WebGLBuffer[] = [];
  private targets: { src: Target; a: Target; b: Target; c: Target; d: Target } | null = null;
  /** The geometry build in flight. */
  private building: Geometry | null = null;

  // GL state as last set
  private cur: Program | null = null;
  private blending = false;
  private depthWrite = true;
  private colorWrite = true;
  /** The canvas was left empty: nothing to clear until something is drawn. */
  private blank = false;

  // this frame
  private time = 0;
  private masks = new Float32Array(16);
  private maskAmt = new Float32Array(4);
  private vel = 0;
  /** Where anything can glow: a box in clip space, x0 y0 x1 y1 (x0 > x1: nowhere). */
  private glow = [1, 1, -1, -1];
  private mir = {
    on: false, full: false, n: [0, 0, 1] as V3, v: [0, 1, 0] as V3, c: [0, 0, 0] as V3,
    width: 0.4, grow: 1, ripple: 0.05, curv: 0.2, mirror: 0, breath: 0, driftX: 0, driftY: 0,
  };

  private paper: V3;
  private paperS: V3;
  private diveTarget: V3 = [0, 0, 0];
  /** The end-card sky is loaded (the canvas can carry the finale). */
  skyReady = false;
  private skySrc: string | null = null; // (null: not asked for yet)
  ready = false;
  /** First light: the frame can be drawn. */
  onReady: (() => void) | null = null;
  /** There's more to show than there was: draw again. */
  onChange: (() => void) | null = null;

  /** `scroll`: where the page is, in viewport heights. First light waits only for what shows there. */
  constructor(private canvas: HTMLCanvasElement, private quality: Quality, private page: PageScene | null, private scroll: () => number) {
    // ?nobloom (dev aid) compares the frame without the glow chain
    this.bloomOn = quality === "full" && !(typeof location !== "undefined" && location.search.includes("nobloom"));
    const gl = canvas.getContext("webgl2", {
      alpha: true, depth: true, stencil: false, antialias: true, premultipliedAlpha: true, powerPreference: "high-performance",
    });
    if (!gl) throw new Error("no WebGL2");
    this.gl = gl;

    // the paper the depth haze fades toward (paper.ts, "#rrggbb"): as written,
    // and for the linear-light shaders (through the curve twice: how the haze was tuned)
    const hex = parseInt(PAPER.slice(1), 16);
    this.paperS = [((hex >> 16) & 255) / 255, ((hex >> 8) & 255) / 255, (hex & 255) / 255];
    this.paper = this.paperS.map((c) => toLinear(toLinear(c))) as V3;

    this.groups = groupDefs(page ? page.spec : null).map((def, i) => ({
      def, pos: [0, 0, 0], scale: 1, axis: normalize([...(def.axis ?? [0, 1, 0])] as V3),
      world: m4(), core: m4(), smudge: m4(), smudgeAt: null, items: [], home: 0, presence: 1, phase: i * 1.7, built: false,
    }));

    canvas.addEventListener("webglcontextlost", this.onLost);
    canvas.addEventListener("webglcontextrestored", this.onRestored);
    if (!gl.isContextLost()) this.boot();
  }

  private onLost = (e: Event) => {
    e.preventDefault(); // or it would never be given back
    this.drop();
  };
  private onRestored = () => this.boot();

  // ─── loading ──────────────────────────────────────────────

  /** Starts everything first light needs at once: programs, env maps, geometry. */
  private boot() {
    const gl = this.gl;
    const gen = ++this.gen;
    gl.getExtension("EXT_color_buffer_float"); // the glow's targets
    gl.getExtension("EXT_color_buffer_half_float");
    gl.clearColor(0, 0, 0, 0);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.depthMask(true);
    gl.colorMask(true, true, true, true);
    gl.disable(gl.CULL_FACE);
    gl.disable(gl.SCISSOR_TEST);
    gl.disable(gl.BLEND);
    gl.blendEquation(gl.FUNC_ADD);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    this.blending = this.blank = false;
    this.depthWrite = this.colorWrite = true;
    this.cur = null;

    this.quad = gl.createVertexArray();
    gl.bindVertexArray(this.quad);
    this.attribute(SLOT.position, this.buffer(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0])), 3);

    const cc = new Compiler(gl);
    const prog = {
      chrome: cc.add(RIBBON_VERT, CHROME_FRAG), shard: cc.add(SHARD_VERT, CHROME_FRAG),
      porcelain: cc.add(RIBBON_VERT, PORCELAIN_FRAG), graphite: cc.add(GRAPHITE_VERT, GRAPHITE_FRAG),
    };
    const blur = this.bloomOn ? cc.add(QUAD_VERT, BLUR_FRAG) : null;
    const comp = this.bloomOn ? cc.add(QUAD_VERT, COMPOSITE_FRAG) : null;
    cc.whenDone(() => gen === this.gen, () => {
      this.prog = prog;
      this.blur = blur;
      this.comp = comp;
      this.constants();
      this.check();
    });
    const [sky, white] = ENV[this.quality];
    this.image(sky, (img) => { this.env = imageTexture(gl, img, true, true); this.check(); });
    this.image(white, (img) => { this.envW = imageTexture(gl, img, true, true); this.check(); });

    let base: [Base, Base] | null = null, left = this.groups.length;
    this.building = geometry(this.quality, this.page ? this.page.spec : null);
    this.building.take((part: Part) => {
      if (!("group" in part)) { base ??= [this.base(part.blade), this.base(part.pill)]; return; }
      const g = this.groups[part.i];
      if (!base || g.items.length) return;
      this.attach(g, part.i, part.group, base);
      if (--left === 0) this.endBuild();
    });
  }

  private image(url: string, done: (img: HTMLImageElement) => void) {
    const gen = this.gen;
    loadImage(url, (img) => { if (gen === this.gen) done(img); });
  }

  private endBuild() {
    this.building?.end();
    this.building = null;
  }

  /** Something first light waits for is in; the last one brings it. */
  private check() {
    if (this.ready || !this.prog || !this.env || !this.envW || !this.layout) return;
    const s = this.scroll();
    if (this.groups.some((g) => !g.built && this.presence(g, s, 0) > 0.002)) return;
    // (on the canvas itself, which is still covered, so its own states are compiled too)
    for (const g of this.groups) if (g.built) this.warm(g);
    this.state(false, true, true);
    this.gl.clear(this.gl.COLOR_BUFFER_BIT | this.gl.DEPTH_BUFFER_BIT);
    this.ready = true;
    this.onReady?.();
    if (!this.page) this.whenLit(() => this.loadSky()); // the finale is the home page's only
  }

  /** Once the first screen has everything of its own, unless the context is gone by then. */
  private whenLit(f: () => void) {
    const gen = this.gen;
    whenLit(() => { if (gen === this.gen) f(); });
  }

  /** The finale's mirror and the end-card sky. */
  private loadSky() {
    const gl = this.gl, gen = this.gen;
    const cc = new Compiler(gl);
    const prog = cc.add(QUAD_VERT, MIRROR_FRAG);
    cc.whenDone(() => gen === this.gen, () => { this.mirrorProg = prog; this.constants(); this.skyReady = !!this.sky; });
    this.skySrc = "";
    this.fitSky();
  }

  /** The end card is all sky: a phone gets the big one once it draws this sharply. */
  fitSky() {
    const gl = this.gl, src = END_SKY[this.dpr > 1.5 ? "full" : this.quality];
    if (this.skySrc === null || this.skySrc === src || this.skySrc === END_SKY.full) return;
    this.skySrc = src;
    this.image(src, (img) => {
      if (src !== this.skySrc) return;
      gl.deleteTexture(this.sky);
      this.sky = imageTexture(gl, img, true);
      this.skyAspect = img.naturalWidth / Math.max(1, img.naturalHeight);
      this.skyReady = !!this.mirrorProg;
    });
  }

  // ─── construction ─────────────────────────────────────────

  private buffer(data: Float32Array | Uint16Array | Uint32Array, index = false): WebGLBuffer {
    const gl = this.gl, b = gl.createBuffer() as WebGLBuffer, T = index ? gl.ELEMENT_ARRAY_BUFFER : gl.ARRAY_BUFFER;
    gl.bindBuffer(T, b);
    gl.bufferData(T, data, gl.STATIC_DRAW);
    this.buffers.push(b);
    return b;
  }

  private attribute(slot: number, b: WebGLBuffer, size: number) {
    const gl = this.gl;
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.enableVertexAttribArray(slot);
    gl.vertexAttribPointer(slot, size, gl.FLOAT, false, 0, 0);
  }

  private base(m: PackedMesh): Base {
    this.gl.bindVertexArray(null);
    return { position: this.buffer(m.position), normal: this.buffer(m.normal), data: this.buffer(m.data), index: this.buffer(m.index, true), count: m.index.length };
  }

  /** A group's meshes, uploaded. The arrays aren't kept: a lost context builds them again. */
  private attach(g: GroupRT, i: number, set: BuiltGroup, base: [Base, Base]) {
    const gl = this.gl;
    const item = (k: number, prog: Paint, world: M4, blended: boolean, layer: number, mat: number, center: V3, boxes: Float32Array, count: number, type: number): Item => {
      const it: Item = {
        g, prog, world, blended, layer, mat: i * 5 + mat, id: i * 10 + k, z: 0, center, vao: gl.createVertexArray() as WebGLVertexArrayObject,
        count, type, n: 0, inst: null, first: 0, boxes, runs: [], nRuns: 0,
      };
      g.items.push(it);
      gl.bindVertexArray(it.vao);
      return it;
    };
    const mesh = (k: number, m: PackedMesh | null, prog: Paint, world: M4, blended: boolean, mat: number) => {
      if (!m) return;
      item(k, prog, world, blended, blended ? 10 : 0, mat, m.center, m.boxes, m.index.length, m.index instanceof Uint32Array ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT);
      this.buffer(m.index, true);
      this.attribute(SLOT.position, this.buffer(m.position), 3);
      this.attribute(SLOT.normal, this.buffer(m.normal), 3);
      this.attribute(SLOT.aData, this.buffer(m.data), 4);
      this.attribute(SLOT.aSway, this.buffer(m.sway), 1);
      this.attribute(SLOT.aW, this.buffer(m.wax), 3);
      this.attribute(SLOT.aH, this.buffer(m.hax), 3);
      this.attribute(SLOT.aProf, this.buffer(m.prof), 4);
      this.attribute(SLOT.aAxis, this.buffer(m.axis), 3);
    };
    const shards = (k: number, s: PackedShards | null, b: Base, blended: boolean, mat: number) => {
      if (!s) return;
      const it = item(k, "shard", g.world, blended, blended ? 11 : 1, mat, s.center, s.boxes, b.count, gl.UNSIGNED_SHORT);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b.index);
      this.attribute(SLOT.position, b.position, 3);
      this.attribute(SLOT.normal, b.normal, 3);
      this.attribute(SLOT.aData, b.data, 4);
      it.n = s.n;
      it.inst = this.buffer(s.inst);
      for (const slot of [SLOT.iPos, SLOT.iQuat, SLOT.iScale, SLOT.iMeta]) {
        gl.enableVertexAttribArray(slot);
        gl.vertexAttribDivisor(slot, 1);
      }
      this.shardsFrom(it, 0);
    };

    // materials, in order: opaque chrome, glass, porcelain, opaque shards, glass shards
    mesh(0, set.core[0], "chrome", g.core, false, 0);
    mesh(1, set.core[1], "porcelain", g.core, false, 2);
    mesh(2, set.core[2], "chrome", g.core, true, 1);
    mesh(3, set.arms[0], "chrome", g.world, false, 0);
    mesh(4, set.arms[1], "porcelain", g.world, false, 2);
    mesh(5, set.arms[2], "chrome", g.world, true, 1);
    shards(6, set.shards[0], base[0], false, 3);
    shards(7, set.shards[1], base[0], true, 4);
    shards(8, set.shards[2], base[1], false, 3);

    const gr = set.graphite;
    if (gr) {
      const x = gr.size[0] / 2, y = gr.size[1] / 2;
      g.smudgeAt = compose(m4(), gr.pos, [0, 0, 0, 1], 1);
      item(9, "graphite", g.smudge, true, 5, 0, [0, 0, 0], new Float32Array([0, 0, 0, x, y, 0, 0]), 6, gl.UNSIGNED_SHORT);
      this.buffer(new Uint16Array([0, 2, 1, 2, 3, 1]), true);
      this.attribute(SLOT.position, this.buffer(new Float32Array([-x, y, 0, x, y, 0, -x, -y, 0, x, -y, 0])), 3);
      this.attribute(SLOT.uv, this.buffer(new Float32Array([0, 1, 1, 1, 0, 0, 1, 0])), 2);
      // the smudge is a big file: first light doesn't wait for it (it fades in if
      // it's late), and one further down the page doesn't compete with the first screen
      const get = () => this.image(gr.src, (img) => {
        this.smudges.set(g, { tex: imageTexture(gl, img, false), alpha: gr.alpha, since: this.ready ? this.time : -1 });
        if (this.ready) this.arrived(g);
      });
      if (this.presence(g, this.scroll(), 0) > 0.002) get(); else this.whenLit(get);
    }
    gl.bindVertexArray(null);
    g.built = true;
    if (this.ready) this.arrived(g); else this.check();
  }

  /** Something came in after first light. */
  private arrived(g: GroupRT) {
    this.warm(g);
    this.onChange?.();
  }

  /** Starts an item's vertex array at one of its shards. */
  private shardsFrom(it: Item, first: number) {
    const gl = this.gl, stride = INST * 4, at = first * stride;
    gl.bindBuffer(gl.ARRAY_BUFFER, it.inst);
    gl.vertexAttribPointer(SLOT.iPos, 3, gl.FLOAT, false, stride, at);
    gl.vertexAttribPointer(SLOT.iQuat, 4, gl.FLOAT, false, stride, at + 12);
    gl.vertexAttribPointer(SLOT.iScale, 3, gl.FLOAT, false, stride, at + 28);
    gl.vertexAttribPointer(SLOT.iMeta, 4, gl.FLOAT, false, stride, at + 40);
    it.first = first;
  }

  /**
   * Draw a group once, tiny, in every state it will be drawn in: a driver
   * finishes uploading and compiling on first use, which would otherwise be a
   * hitch the first time the group scrolls into view. Once the canvas is on
   * show it's drawn off it.
   */
  private warm(g: GroupRT) {
    const gl = this.gl;
    if (!this.prog) return;
    let tiny: WebGLRenderbuffer | null = null, fb: WebGLFramebuffer | null = null;
    if (this.ready) {
      tiny = gl.createRenderbuffer();
      fb = gl.createFramebuffer();
      gl.bindRenderbuffer(gl.RENDERBUFFER, tiny);
      gl.renderbufferStorage(gl.RENDERBUFFER, gl.RGBA8, 4, 4);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, tiny);
    }
    gl.viewport(0, 0, 4, 4);
    for (const it of g.items) {
      it.runs[0] = 0;
      it.runs[1] = it.boxes.length / BOX;
      it.nRuns = 1;
      for (const solid of it.blended ? [false] : [false, true]) {
        this.state(!solid, !it.blended, true);
        this.draw(it);
      }
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.deleteFramebuffer(fb);
    gl.deleteRenderbuffer(tiny);
  }

  // ─── layout ───────────────────────────────────────────────

  setLayout(layout: PageLayout) {
    this.layout = layout;
    const k = this.page?.parallax;
    this.camScroll = k != null ? (s) => s * k : makeCamScroll(layout);
    this.place();
    this.check();
  }

  private place() {
    if (!this.layout) return;
    const aspect = this.w / this.h;
    const narrow = aspect < 0.9;
    for (const g of this.groups) {
      const d = g.def;
      g.home = homeScroll(this.layout, d.section, d.t);
      const anchor = narrow && d.narrow ? d.narrow.anchor : d.anchor;
      const visH = VIS_H * d.depth;
      const visW = visH * aspect;
      const camY = -RATE * this.camScroll(g.home);
      g.pos[0] = (anchor[0] - 0.5) * visW;
      g.pos[1] = camY + (0.5 - anchor[1]) * visH;
      g.pos[2] = -d.depth;
      g.scale = narrow && d.narrow ? d.narrow.scale : (d.scale ?? 1) * (aspect < 1.25 ? 0.82 : 1);
      if (d.id === "contact") this.diveTarget = [...g.pos];
    }
  }

  /**
   * Viewport size, pixel ratio and overscan. With `pad` > 0 the canvas is
   * that much taller above and below the viewport (the caller offsets it by
   * −pad) and the camera renders the extra rows with the viewport's own
   * projection, so the viewport's pixels are unchanged: the compositor can
   * then shift the canvas between frames without uncovering an edge.
   */
  resize(w: number, h: number, dpr: number, pad = 0) {
    w = Math.max(1, w);
    h = Math.max(1, h);
    // same size: setting the canvas size would only clear and reallocate it
    if (w === this.w && h === this.h && dpr === this.dpr && pad === this.pad) { this.place(); return; }
    this.w = w;
    this.h = h;
    this.dpr = dpr;
    this.pad = pad;
    this.canvas.width = Math.floor(w * dpr);
    this.canvas.height = Math.floor((h + 2 * pad) * dpr);
    const top = NEAR * Math.tan((Math.PI / 180) * 0.5 * FOV), height = 2 * top, width = (w / h) * height, left = -0.5 * width;
    invert(this.projInv0, frustum(this.proj, left, left + width, top, top - height, NEAR, FAR));
    if (pad) {
      const t = top - (-pad * height) / h, tall = height * ((h + 2 * pad) / h);
      frustum(this.proj, left, left + width, t, t - tall, NEAR, FAR);
    }
    this.freeTargets();
    this.constants();
    this.place();
  }

  /** Uniforms that never change, or only with the window. */
  private constants() {
    const gl = this.gl;
    for (const P of [...(this.prog ? Object.values(this.prog) : []), this.mirrorProg, this.blur, this.comp]) {
      if (!P) continue;
      const u = P.u;
      this.use(P);
      gl.uniformMatrix4fv(u.projectionMatrix, false, f16(this.proj));
      gl.uniform2f(u.uFragOff, 0, this.pad * this.dpr);
      gl.uniform1f(u.uDpr, this.dpr);
      gl.uniform1f(u.uNameSoft, 56 * this.dpr);
      gl.uniform3fv(u.uPaper, this.paper);
      gl.uniform3fv(u.uPaperS, this.paperS);
      gl.uniform3fv(u.uLight, LIGHT);
      gl.uniform1f(u.uHot, 2.6);
      gl.uniform1f(u.uRipple, 0.1);
      gl.uniform1f(u.uTiltDark, -0.42);
      gl.uniform1f(u.uTiltWhite, 0.3);
      gl.uniform1f(u.uFrost, 1.6);
      gl.uniform1f(u.uLineW, 1.38);
      gl.uniform1f(u.uStrength, 0.9);
      // texture units: the env maps keep 0 and 1; the graphite, the sky and the glow take turns on 2
      gl.uniform1i(u.uEnv, 0);
      gl.uniform1i(u.uEnvW, 1);
      gl.uniform1i(u.uTex ?? u.uSky ?? u.uSrc ?? u.uB, 2);
    }
  }

  // ─── the mirror (Dive) ────────────────────────────────────

  /** Mirror state for dive progress dv; `on` is false while it is not in play. */
  private mirror(dv: number, t: number) {
    const mir = this.mir;
    mir.on = dv >= 0.08 && this.skyReady;
    mir.full = mir.on && dv > 0.84;
    if (!mir.on) return;
    // the sheet pivots about its long axis from edge-on to facing the camera
    // timeline (dv): swing 0.10–0.50, the eye opens 0.18–0.54, the reflection
    // turns to sky 0.30–0.64, the sheet grows to fill the frame 0.46–0.80
    const turn = smooth01((dv - 0.1) / 0.4);
    const phi = 1.5 * (1 - turn);
    const c = Math.cos(phi), s = Math.sin(phi);
    for (let k = 0; k < 3; k++) mir.n[k] = MIRROR_Z[k] * c + MIRROR_SIDE[k] * s;
    normalize(cross(mir.v, normalize(mir.n), MIRROR_AR));
    for (let k = 0; k < 3; k++) mir.c[k] = this.diveTarget[k] + MIRROR_OFF[k];
    mir.width = 0.3 + 0.34 * smooth01((dv - 0.18) / 0.36);
    mir.grow = 1 + 9 * Math.pow(smooth01((dv - 0.46) / 0.34), 2.2);
    mir.ripple = 0.05 * (1 - smooth01((dv - 0.52) / 0.3)) + 0.0026;
    mir.curv = 0.26 * (1 - smooth01((dv - 0.5) / 0.3));
    mir.mirror = smooth01((dv - 0.3) / 0.34);
    mir.breath = BREATH * smooth01((dv - 0.66) / 0.22);
    mir.driftX = Math.sin(t * 0.021) * 0.006;
    mir.driftY = Math.sin(t * 0.017 + 1.0) * 0.004;
  }

  private drawMirror(t: number, yaw: number) {
    const gl = this.gl, P = this.mirrorProg, mir = this.mir;
    if (!P) return;
    const u = P.u;
    this.use(P);
    gl.uniform1f(u.uTime, t);
    gl.uniform1f(u.uEnvYaw, yaw);
    gl.uniform1f(u.uSkyAspect, this.skyAspect);
    gl.uniform2f(u.uRes, this.w * this.dpr, this.h * this.dpr);
    gl.uniformMatrix4fv(u.uInvProj, false, f16(this.projInv0));
    gl.uniformMatrix4fv(u.uCamWorld, false, f16(this.camWorld));
    gl.uniformMatrix4fv(u.uView, false, f16(this.view));
    gl.uniformMatrix4fv(u.uViewProj, false, f16(this.viewProj));
    gl.uniform3fv(u.uCamPos, this.cam);
    gl.uniform3fv(u.uMC, mir.c);
    gl.uniform3fv(u.uMU, MIRROR_AR);
    gl.uniform3fv(u.uMV, mir.v);
    gl.uniform3fv(u.uMN, mir.n);
    gl.uniform2f(u.uMSize, 0.5, 0.5);
    gl.uniform1f(u.uWidth, mir.width);
    gl.uniform1f(u.uBow, 0.14);
    gl.uniform1f(u.uGrow, mir.grow);
    gl.uniform1f(u.uRippleAmp, mir.ripple);
    gl.uniform1f(u.uMirror, mir.mirror);
    gl.uniform1f(u.uCurv, mir.curv);
    gl.uniform1f(u.uFull, mir.full ? 1 : 0);
    gl.uniform1f(u.uMirTilt, 0.32);
    gl.uniform1f(u.uBreath, mir.breath);
    gl.uniform2f(u.uDrift, mir.driftX, mir.driftY);
    this.state(true, true, true);
    this.texture(2, this.sky);
    gl.bindVertexArray(this.quad);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  // ─── frame ────────────────────────────────────────────────

  /** How present a group is at scroll s (0..1): its scroll window, and the Dive clearing the stage. */
  private presence(gr: GroupRT, s: number, dv: number): number {
    const relS = s - gr.home;
    const [w0, w1] = gr.def.window;
    let p = Math.min(smooth01((relS - w0) / 0.4), 1 - smooth01((relS - w1) / 0.45));
    if (gr.def.id === "contact" && dv > 0) p = 1;
    // in the Dive every other piece fades out while the mirror is still a
    // sliver (0.04–0.28), so the camera flies through the mirror alone
    if (dv > 0) p *= 1 - smooth01((dv - 0.04) / 0.24);
    return p;
  }

  /** Draws the frame. False if there is nothing on the canvas (nothing is drawn then). */
  frame(st: FrameState): boolean {
    if (!this.layout) return false;
    const gl = this.gl, t = st.time, s = st.scrollVH, dv = st.dive;
    const g = this.camScroll(s);
    this.time = t;

    // camera: travel + a small push into the hero mass + the dive (aimed even
    // before there's anything to draw: the print layer asks for diveScreen())
    const cam = this.cam, at = this.diveTarget;
    cam[0] = 0;
    cam[1] = -RATE * g;
    cam[2] = this.page ? 0 : -0.9 * smooth01(s / 1.1);
    let lift = 0, roll = 0;
    if (dv > 0) {
      // 1) fly to the contact mass, looking up into it and rolling
      const e1 = Math.pow(smooth01(dv / 0.5), 1.25);
      for (let k = 0; k < 3; k++) cam[k] += (at[k] + DIVE_OFF1[k] - cam[k]) * e1;
      // 2) settle square-on in front of the mirror, rolling level again
      const e2 = smooth01((dv - 0.32) / 0.46);
      for (let k = 0; k < 3; k++) cam[k] += (at[k] + MIRROR_OFF[k] + DIVE_OFF2[k] - cam[k]) * e2;
      lift = Math.sin(Math.min(1, dv / 0.5) * Math.PI) * 0.12 * (1 - e2);
      roll = e1 * 0.2 * (1 - e2);
    }
    invert(this.view, compose(this.camWorld, cam, fromEuler(_q, lift, 0, roll), 1));
    mul(this.viewProj, this.proj, this.view);
    if (!this.ready) return false;
    this.mirror(dv, t);

    // what's in view, and in what order
    this.vel = Math.min(1.2, Math.abs(st.velocity) * 0.025);
    this.opaque.length = this.blended.length = 0;
    this.glow[0] = this.glow[1] = Infinity;
    this.glow[2] = this.glow[3] = -Infinity;
    for (const gr of this.groups) {
      const p = this.mir.full ? 0 : this.presence(gr, s, dv);
      gr.presence = p;
      if (p <= 0.002 || !gr.built) continue;
      this.pose(gr, t);
      for (const it of gr.items) {
        if (!this.cull(it)) continue;
        const e = it.world, c = it.center, v = this.viewProj;
        const x = e[0] * c[0] + e[4] * c[1] + e[8] * c[2] + e[12];
        const y = e[1] * c[0] + e[5] * c[1] + e[9] * c[2] + e[13];
        const z = e[2] * c[0] + e[6] * c[1] + e[10] * c[2] + e[14];
        it.z = v[2] * x + v[6] * y + v[10] * z + v[14];
        (it.blended ? this.blended : this.opaque).push(it);
      }
    }
    this.opaque.sort(byMaterial);
    this.blended.sort(byDepth);

    const scene = this.opaque.length + this.blended.length > 0;
    if (!scene && !this.mir.on) {
      if (!this.blank) { this.state(false, true, true); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); }
      this.blank = true;
      return false;
    }
    this.blank = false;

    const yaw = 0.18 + t * 0.011 + g * 0.045;
    this.texture(0, this.env);
    this.texture(1, this.envW);
    if (scene) this.uniforms(st, t, yaw);

    const glowing = scene && this.blur && this.comp && this.glow[0] <= this.glow[2];
    const glow = glowing ? this.bloom(this.blur as Program) : null;

    // clear, then the mirror (it writes depth), then the scene over it
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    this.state(false, true, true);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    if (this.mir.on) this.drawMirror(t, yaw);
    this.paint(false);
    if (glow) this.composite(this.comp as Program, glow);
    return true;
  }

  /** The group's breathing tilt and its core's slow turn. */
  private pose(gr: GroupRT, t: number) {
    const d = gr.def, br = d.breathe ?? 0;
    fromEuler(_q, br * 0.6 * Math.sin(t * 0.05 + gr.phase), br * Math.sin(t * 0.041 + gr.phase * 2.1), br * 0.5 * Math.sin(t * 0.063 + gr.phase));
    compose(gr.world, gr.pos, _q, gr.scale);
    mul(gr.core, gr.world, compose(_m, ORIGIN, fromAxisAngle(_q, gr.axis, d.spin ? t * d.spin + gr.phase : 0), 1));
    if (gr.smudgeAt) mul(gr.smudge, gr.world, gr.smudgeAt);
  }

  /**
   * Finds the runs of an item that can reach the frame: boxes wholly past one
   * of its edges are left out. What's left is drawn in the same order, so the
   * frame is the same to the pixel. Also widens `glow` by what's in view.
   */
  private cull(it: Item): boolean {
    const m = mul(_m, this.viewProj, it.world), b = it.boxes, glow = this.glow;
    const x0 = m[0], x1 = m[4], x2 = m[8], x3 = m[12], y0 = m[1], y1 = m[5], y2 = m[9], y3 = m[13];
    const z0 = m[2], z1 = m[6], z2 = m[10], z3 = m[14], w0 = m[3], w1 = m[7], w2 = m[11], w3 = m[15];
    const abs = Math.abs;
    const l0 = abs(w0 + x0), l1 = abs(w1 + x1), l2 = abs(w2 + x2), r0 = abs(w0 - x0), r1 = abs(w1 - x1), r2 = abs(w2 - x2);
    const d0 = abs(w0 + y0), d1 = abs(w1 + y1), d2 = abs(w2 + y2), u0 = abs(w0 - y0), u1 = abs(w1 - y1), u2 = abs(w2 - y2);
    const n0 = abs(w0 + z0), n1 = abs(w1 + z1), n2 = abs(w2 + z2);
    // the most the vertex shader can sway a vertex, per unit of its weight
    const sway = ((it.g.def.sway ?? 1) + this.vel) * 0.06;
    const shiny = this.blur && (it.prog === "chrome" || it.prog === "shard");
    let n = 0, end = -GAP - 1;
    for (let i = 0, k = 0; i < b.length; i += BOX, k++) {
      const cx = b[i], cy = b[i + 1], cz = b[i + 2], grow = b[i + 6] * sway + SLACK;
      const ex = b[i + 3] + grow, ey = b[i + 4] + grow, ez = b[i + 5] + grow;
      const X = x0 * cx + x1 * cy + x2 * cz + x3, Y = y0 * cx + y1 * cy + y2 * cz + y3;
      const Z = z0 * cx + z1 * cy + z2 * cz + z3, W = w0 * cx + w1 * cy + w2 * cz + w3;
      if (W + X + l0 * ex + l1 * ey + l2 * ez < 0 || W - X + r0 * ex + r1 * ey + r2 * ez < 0) continue;
      if (W + Y + d0 * ex + d1 * ey + d2 * ez < 0 || W - Y + u0 * ex + u1 * ey + u2 * ez < 0) continue;
      if (W + Z + n0 * ex + n1 * ey + n2 * ez < 0) continue;
      if (k - end > GAP) { it.runs[n * 2] = k; n++; }
      end = k + 1;
      it.runs[n * 2 - 1] = end;
      if (!shiny) continue;
      const rw = abs(w0) * ex + abs(w1) * ey + abs(w2) * ez, near = W - rw, far = W + rw;
      if (near < 0.01) { glow[0] = glow[1] = -1; glow[2] = glow[3] = 1; continue; }
      const rx = abs(x0) * ex + abs(x1) * ey + abs(x2) * ez, ry = abs(y0) * ex + abs(y1) * ey + abs(y2) * ez;
      glow[0] = Math.min(glow[0], (X - rx) / (X < rx ? near : far));
      glow[1] = Math.min(glow[1], (Y - ry) / (Y < ry ? near : far));
      glow[2] = Math.max(glow[2], (X + rx) / (X + rx > 0 ? near : far));
      glow[3] = Math.max(glow[3], (Y + ry) / (Y + ry > 0 ? near : far));
    }
    it.nRuns = n;
    return n > 0;
  }

  /** The scene programs' uniforms for this frame. */
  private uniforms(st: FrameState, t: number, yaw: number) {
    const gl = this.gl, k = this.dpr, H = this.h * k;
    for (let i = 0; i < 4; i++) {
      const m = i < st.maskCount ? st.masks[i] : null;
      this.maskAmt[i] = m ? m.amt : 0;
      this.masks[i * 4] = m ? m.x * k : -1e4;
      this.masks[i * 4 + 1] = m ? H - (m.y + m.h) * k : -1e4;
      this.masks[i * 4 + 2] = m ? (m.x + m.w) * k : -1e4 + 1;
      this.masks[i * 4 + 3] = m ? H - m.y * k : -1e4 + 1;
    }
    for (const P of Object.values(this.prog as Record<Paint, Program>)) {
      const u = P.u;
      this.use(P);
      gl.uniform1f(u.uTime, t);
      gl.uniform1f(u.uEnvYaw, yaw);
      gl.uniformMatrix4fv(u.viewMatrix, false, f16(this.view));
      gl.uniform3fv(u.cameraPosition, this.cam);
      gl.uniform4fv(u.uMasks, this.masks);
      gl.uniform4fv(u.uMaskAmt, this.maskAmt);
    }
  }

  /** Every item in view, into the bound target: the frame itself, or only what glows. */
  private paint(glow: boolean) {
    const gl = this.gl, prog = this.prog as Record<Paint, Program>;
    if (this.bloomOn) {
      for (const P of [prog.chrome, prog.shard, prog.porcelain]) { this.use(P); gl.uniform1f(P.u.uBloom, glow ? 1 : 0); }
    }
    for (const it of this.opaque) {
      // At full presence an opaque piece replaces what's behind it, so it
      // needs no blending: the pixels are the same, and the GPU can skip
      // whatever it hides. (The glow pass adds up instead: its alpha is 0.)
      // Porcelain never glows; there it only lays down the depth that hides
      // the chrome behind it.
      this.state(glow || it.g.presence !== 1, true, !glow || it.prog !== "porcelain");
      this.draw(it);
    }
    for (const it of this.blended) {
      if (glow && it.prog === "graphite") continue; // nor does graphite
      this.state(true, false, true);
      this.draw(it);
    }
  }

  private draw(it: Item) {
    const gl = this.gl, g = it.g, P = (this.prog as Record<Paint, Program>)[it.prog], u = P.u;
    this.use(P);
    gl.uniform1f(u.uPresence, g.presence);
    if (it.prog === "graphite") {
      const sm = this.smudges.get(g);
      if (!sm) return;
      gl.uniformMatrix4fv(u.modelViewMatrix, false, f16(mul(_m, this.view, it.world)));
      // (time stands still with reduced motion: no fade then)
      gl.uniform1f(u.uAlpha, sm.since < 0 || !this.time ? sm.alpha : sm.alpha * smooth01((this.time - sm.since) / 0.9));
      this.texture(2, sm.tex);
    } else {
      gl.uniformMatrix4fv(u.modelMatrix, false, f16(it.world));
      gl.uniform1f(u.uHaze, g.def.haze ?? 0);
      gl.uniform1f(u.uSwayAmp, g.def.sway ?? 1);
      gl.uniform1f(u.uSwayVel, this.vel);
    }
    gl.bindVertexArray(it.vao);
    const size = it.type === gl.UNSIGNED_INT ? 4 : 2;
    for (let r = 0; r < it.nRuns; r++) {
      const a = it.runs[r * 2], b = it.runs[r * 2 + 1];
      if (it.n) {
        const first = a * SHARD_CHUNK;
        if (first !== it.first) this.shardsFrom(it, first);
        gl.drawElementsInstanced(gl.TRIANGLES, it.count, it.type, 0, Math.min(it.n, b * SHARD_CHUNK) - first);
      } else {
        const first = a * CHUNK * 3;
        gl.drawElements(gl.TRIANGLES, Math.min(it.count, b * CHUNK * 3) - first, it.type, first * size);
      }
    }
  }

  // ─── timing ───────────────────────────────────────────────

  /** Marks a place in the GPU's queue. The function it returns says whether the GPU is past it. */
  fence(): () => boolean {
    const gl = this.gl, sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    let past = !sync;
    return () => {
      if (!past && sync && (gl.isContextLost() || gl.getSyncParameter(sync, gl.SYNC_STATUS) === gl.SIGNALED)) {
        past = true;
        gl.deleteSync(sync);
      }
      return past;
    };
  }

  /** Draws the frame `n` times over and tells what each one cost, in ms, once the GPU is through (or has had a second). */
  cost(st: FrameState, n: number): Promise<number> {
    const t0 = performance.now();
    for (let i = 0; i < n; i++) { this.frame(st); this.gl.flush(); }
    const past = this.fence();
    return new Promise((done) => {
      const poll = () => {
        const ms = performance.now() - t0;
        if (past() || ms > 1000) done(ms / n); else setTimeout(poll, 1);
      };
      setTimeout(poll, 1);
    });
  }

  // ─── glow ─────────────────────────────────────────────────

  /**
   * The highlights, blurred: a tight pass at quarter res and a wide one (×2)
   * at eighth. Each step only touches as much of its target as the light can
   * have spread to. Returns that box for the last one, in 0..1 of the frame.
   */
  private bloom(blur: Program): { tex: WebGLTexture; box: number[] } {
    const gl = this.gl, T = (this.targets ??= this.makeTargets()), u = blur.u;
    gl.bindFramebuffer(gl.FRAMEBUFFER, T.src.fb);
    gl.viewport(0, 0, T.src.w, T.src.h);
    this.state(false, true, true);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    this.paint(true);
    gl.invalidateFramebuffer(gl.FRAMEBUFFER, [gl.DEPTH_ATTACHMENT]);

    const box = this.glow.map((v) => v * 0.5 + 0.5);
    this.use(blur);
    this.state(false, false, true);
    gl.disable(gl.DEPTH_TEST);
    gl.bindVertexArray(this.quad);
    const pass = (src: Target, dst: Target, dx: number, dy: number) => {
      gl.uniform2f(u.uDir, dx / src.w, dy / src.h);
      this.texture(2, src.tex);
      gl.bindFramebuffer(gl.FRAMEBUFFER, dst.fb);
      gl.viewport(0, 0, dst.w, dst.h);
      gl.clear(gl.COLOR_BUFFER_BIT);
      // the furthest tap (3.23 steps) and the texels it's filtered from
      this.scissor(spread(box, (3.24 * dx + 2) / src.w, (3.24 * dy + 2) / src.h), dst.w, dst.h);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.disable(gl.SCISSOR_TEST);
    };
    pass(T.src, T.a, 1.5, 0);
    pass(T.a, T.b, 0, 1.5);
    pass(T.b, T.c, 1.5, 0);
    pass(T.c, T.d, 0, 1.5);
    pass(T.d, T.c, 2.5, 0);
    pass(T.c, T.d, 0, 2.5);
    pass(T.d, T.c, 3.5, 0);
    pass(T.c, T.d, 0, 3.5);
    gl.enable(gl.DEPTH_TEST);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return { tex: T.d.tex, box: spread(box, 2 / T.d.w, 2 / T.d.h) };
  }

  /** Adds the blurred highlights to the frame. */
  private composite(comp: Program, glow: { tex: WebGLTexture; box: number[] }) {
    const gl = this.gl;
    this.use(comp);
    this.texture(2, glow.tex);
    this.state(true, false, true);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.disable(gl.DEPTH_TEST);
    this.scissor(glow.box, this.canvas.width, this.canvas.height);
    gl.bindVertexArray(this.quad);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.disable(gl.SCISSOR_TEST);
    gl.enable(gl.DEPTH_TEST);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  }

  private scissor(box: number[], w: number, h: number) {
    const gl = this.gl;
    const x = Math.max(0, Math.floor(box[0] * w) - 1), y = Math.max(0, Math.floor(box[1] * h) - 1);
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(x, y, Math.max(0, Math.min(w, Math.ceil(box[2] * w) + 1) - x), Math.max(0, Math.min(h, Math.ceil(box[3] * h) + 1) - y));
  }

  private makeTargets() {
    const gl = this.gl;
    const w = Math.max(64, Math.round((this.w * this.dpr) / 4));
    const h = Math.max(64, Math.round(((this.h + 2 * this.pad) * this.dpr) / 4));
    const w2 = Math.round(w / 2), h2 = Math.round(h / 2);
    gl.activeTexture(gl.TEXTURE2);
    return { src: target(gl, w, h, true), a: target(gl, w, h), b: target(gl, w, h), c: target(gl, w2, h2), d: target(gl, w2, h2) };
  }

  private freeTargets() {
    if (this.targets) for (const t of Object.values(this.targets)) freeTarget(this.gl, t);
    this.targets = null;
  }

  // ─── GL state ─────────────────────────────────────────────

  private use(P: Program) {
    if (this.cur !== P) { this.gl.useProgram(P.p); this.cur = P; }
  }

  private texture(unit: number, tex: WebGLTexture | null) {
    this.gl.activeTexture(this.gl.TEXTURE0 + unit);
    this.gl.bindTexture(this.gl.TEXTURE_2D, tex);
  }

  private state(blend: boolean, depthWrite: boolean, color: boolean) {
    const gl = this.gl;
    if (blend !== this.blending) { this.blending = blend; if (blend) gl.enable(gl.BLEND); else gl.disable(gl.BLEND); }
    if (depthWrite !== this.depthWrite) { this.depthWrite = depthWrite; gl.depthMask(depthWrite); }
    if (color !== this.colorWrite) { this.colorWrite = color; gl.colorMask(color, color, color, color); }
  }

  /** Screen position (0..1) of the dive target — for the DOM layer's dolly origin. */
  diveScreen(out: [number, number]): [number, number] {
    const [x, y, z] = this.diveTarget, v = this.viewProj;
    const w = v[3] * x + v[7] * y + v[11] * z + v[15];
    out[0] = ((v[0] * x + v[4] * y + v[8] * z + v[12]) / w) * 0.5 + 0.5;
    out[1] = 0.5 - ((v[1] * x + v[5] * y + v[9] * z + v[13]) / w) * 0.5;
    if (this.pad) out[1] = (out[1] * (this.h + 2 * this.pad) - this.pad) / this.h;
    return out;
  }

  // ─── the end of it ────────────────────────────────────────

  /** Forget everything that lived in the context. */
  private drop() {
    this.gen++;
    this.endBuild();
    this.ready = this.skyReady = false;
    this.prog = this.blur = this.comp = this.mirrorProg = this.cur = null;
    this.env = this.envW = this.sky = this.quad = this.targets = null;
    this.skySrc = null;
    this.smudges.clear();
    this.buffers = [];
    this.opaque.length = this.blended.length = 0;
    for (const g of this.groups) { g.items = []; g.built = false; }
  }

  dispose() {
    const gl = this.gl;
    this.onReady = this.onChange = null;
    this.canvas.removeEventListener("webglcontextlost", this.onLost);
    this.canvas.removeEventListener("webglcontextrestored", this.onRestored);
    this.freeTargets();
    for (const b of this.buffers) gl.deleteBuffer(b);
    for (const g of this.groups) for (const it of g.items) gl.deleteVertexArray(it.vao);
    gl.deleteVertexArray(this.quad);
    for (const t of [this.env, this.envW, this.sky, ...[...this.smudges.values()].map((s) => s.tex)]) gl.deleteTexture(t);
    for (const P of [...(this.prog ? Object.values(this.prog) : []), this.blur, this.comp, this.mirrorProg]) if (P) gl.deleteProgram(P.p);
    this.drop();
    // (the browser would get round to the canvas's own memory only later: a sharp one holds a lot)
    this.canvas.width = this.canvas.height = 1;
  }
}

/** Widens a box (x0 y0 x1 y1, in place) by dx and dy on each side. */
function spread(box: number[], dx: number, dy: number): number[] {
  box[0] -= dx; box[1] -= dy; box[2] += dx; box[3] += dy;
  return box;
}

function toLinear(c: number) {
  return c < 0.04045 ? c * 0.0773993808 : Math.pow(c * 0.9478672986 + 0.0521327014, 2.4);
}

function smooth01(x: number) {
  const t = Math.min(1, Math.max(0, x));
  return t * t * (3 - 2 * t);
}
