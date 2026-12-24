// Background — ALLOY. The geometry build: every group's pieces swept into
// packed vertex arrays. It runs in a worker (geometry.worker.ts) so the
// ~100 ms of sweeping (several times that on a slow phone) never blocks the
// page; it falls back to running in place when workers are out (prepare.ts).
// The same code either way, so the arrays are bit-identical. Groups are
// handed over one by one: the first screen's needn't wait for the rest.

import { buildPlate, buildRibbon, companion, newMesh, setTessellation, tines, type MeshData, type RibbonSpec, type Spine } from "./geometry";
import { GROUPS, pageGroups, type GroupDef, type PageFrame, type PageKind, type PieceSet, type ShardSpec } from "./pieces";
import type { V3 } from "./gl";

export type Quality = "full" | "lite";

/** Inner pages: what their groups are built from (pieces.ts pageGroups). */
export interface PageSpec { kind: PageKind; seed: number; frame: PageFrame }

/** Triangles per culling box, and shards per culling box. */
export const CHUNK = 256;
export const SHARD_CHUNK = 8;
/** Numbers per culling box: centre xyz, half size xyz, the most its vertices sway. */
export const BOX = 7;

/** One draw call's vertex data (MeshData as typed arrays). */
export interface PackedMesh {
  /** Middle of the vertices' bounding box (what draws are depth-sorted by). */
  center: V3;
  /** A culling box per CHUNK triangles, in index order (BOX numbers each). */
  boxes: Float32Array;
  position: Float32Array;
  normal: Float32Array;
  data: Float32Array;
  sway: Float32Array;
  wax: Float32Array;
  hax: Float32Array;
  prof: Float32Array;
  axis: Float32Array;
  index: Uint16Array | Uint32Array;
}

/** Instanced shards of one base mesh. */
export interface PackedShards {
  /** Per shard: position 3, quaternion 4, scale 3, (kind, seed, spin, drift). */
  inst: Float32Array;
  n: number;
  center: V3;
  /** A culling box per SHARD_CHUNK shards. */
  boxes: Float32Array;
}
/** Floats per shard in PackedShards.inst. */
export const INST = 14;

/** Opaque chrome, porcelain and glass, in that order (null when empty). */
type Split = [PackedMesh | null, PackedMesh | null, PackedMesh | null];

export interface BuiltGroup {
  /** The rotating core and the static arms. */
  core: Split;
  arms: Split;
  /** Opaque blades, glass blades, pills (null when there are none). */
  shards: [PackedShards | null, PackedShards | null, PackedShards | null];
  graphite?: PieceSet["graphite"];
}

/** The build's output, piece by piece: first the base meshes of the instanced
 *  shards (a spindle blade and a pill), then every group in order. */
export type Part = { i: -1; blade: PackedMesh; pill: PackedMesh } | { i: number; group: BuiltGroup };

export function groupDefs(page: PageSpec | null): GroupDef[] {
  return page ? pageGroups(page.kind, page.seed, page.frame) : GROUPS;
}

function pack(m: MeshData, wide = m.position.length / 3 > 65535): PackedMesh {
  const position = new Float32Array(m.position);
  return {
    center: middle(position),
    boxes: meshBoxes(position, m.sway, m.index),
    position,
    normal: new Float32Array(m.normal),
    data: new Float32Array(m.data),
    sway: new Float32Array(m.sway),
    wax: new Float32Array(m.wax),
    hax: new Float32Array(m.hax),
    prof: new Float32Array(m.prof),
    axis: new Float32Array(m.axis),
    index: wide ? new Uint32Array(m.index) : new Uint16Array(m.index),
  };
}

const packOrNull = (m: MeshData) => (m.index.length === 0 ? null : pack(m));

function middle(p: ArrayLike<number>): V3 {
  const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < p.length; i += 3) {
    for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], p[i + k]); hi[k] = Math.max(hi[k], p[i + k]); }
  }
  return [(lo[0] + hi[0]) * 0.5, (lo[1] + hi[1]) * 0.5, (lo[2] + hi[2]) * 0.5];
}

/** The rows of a sweep are laid down in order, so consecutive triangles sit together. */
function meshBoxes(p: Float32Array, sway: number[], index: number[]): Float32Array {
  const step = CHUNK * 3, n = Math.ceil(index.length / step);
  const out = new Float32Array(n * BOX);
  for (let c = 0; c < n; c++) {
    let x0 = Infinity, y0 = Infinity, z0 = Infinity, x1 = -Infinity, y1 = -Infinity, z1 = -Infinity, w = 0;
    for (let j = c * step, e = Math.min(index.length, j + step); j < e; j++) {
      const v = index[j], x = p[v * 3], y = p[v * 3 + 1], z = p[v * 3 + 2];
      if (x < x0) x0 = x; if (x > x1) x1 = x;
      if (y < y0) y0 = y; if (y > y1) y1 = y;
      if (z < z0) z0 = z; if (z > z1) z1 = z;
      w = Math.max(w, Math.abs(sway[v]));
    }
    out.set([(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, (x1 - x0) / 2, (y1 - y0) / 2, (z1 - z0) / 2, w], c * BOX);
  }
  return out;
}

/** The furthest a mesh reaches from its origin along x, y and z. */
const extent = (p: Float32Array): number[] => [0, 1, 2].map((k) => p.reduce((m, v, i) => (i % 3 === k ? Math.max(m, Math.abs(v)) : m), 0));

/** `half` is the base mesh's extent: a tumbling shard stays inside a ball of its scaled one. */
function packShards(half: number[], specs: ShardSpec[]): PackedShards | null {
  const n = specs.length;
  if (!n) return null;
  const inst = new Float32Array(n * INST), at: number[] = [], reach: number[] = [];
  specs.forEach((s, i) => {
    // the turn that takes +X to the shard's direction
    const l = 1 / (Math.sqrt(s.dir[0] * s.dir[0] + s.dir[1] * s.dir[1] + s.dir[2] * s.dir[2]) || 1);
    const dx = s.dir[0] * l, dy = s.dir[1] * l, dz = s.dir[2] * l;
    const r = dx + 1;
    let q = r < 1e-8 ? [0, 1, 0, 0] : [0, -dz, dy, r];
    const k = 1 / Math.sqrt(q[0] * q[0] + q[1] * q[1] + q[2] * q[2] + q[3] * q[3]);
    q = q.map((v) => v * k);
    const scale = [s.len, s.wid * s.thick, s.wid];
    inst.set([...s.pos, ...q, ...scale, s.kind, (i * 0.618034) % 1, s.spin, s.drift], i * INST);
    at.push(...s.pos);
    reach.push(Math.hypot(half[0] * scale[0], half[1] * scale[1], half[2] * scale[2]) + Math.abs(s.drift));
  });
  const boxes = new Float32Array(Math.ceil(n / SHARD_CHUNK) * BOX);
  for (let c = 0; c * SHARD_CHUNK < n; c++) {
    const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
    for (let i = c * SHARD_CHUNK; i < Math.min(n, (c + 1) * SHARD_CHUNK); i++) {
      for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], at[i * 3 + k] - reach[i]); hi[k] = Math.max(hi[k], at[i * 3 + k] + reach[i]); }
    }
    for (let k = 0; k < 3; k++) { boxes[c * BOX + k] = (lo[k] + hi[k]) / 2; boxes[c * BOX + 3 + k] = (hi[k] - lo[k]) / 2; }
  }
  return { inst, n, center: middle(at), boxes };
}

export function* buildParts(quality: Quality, page: PageSpec | null): Generator<Part> {
  if (quality === "full") setTessellation(34, 1);
  else setTessellation(20, 0.75);

  // base shard: a spindle blade along +X; pill: a capsule
  const bladeMesh = newMesh();
  buildRibbon(bladeMesh, {
    pts: [[-0.5, 0, 0], [-0.17, 0.035, 0], [0.17, 0.035, 0], [0.5, 0, 0]],
    width: 1, profile: "lens", kind: 0, thick: 1, a: 0.85, b: 1.05, twist: 0.9, segs: 22, ring: 7, up: [0, 0, 1], sway: 0,
  });
  const pillMesh = newMesh();
  buildRibbon(pillMesh, {
    pts: [[-0.5, 0, 0], [0.5, 0, 0]], width: 1, profile: "round", kind: 0, a: 0.5, b: 0.5, segs: 18, ring: 12, sway: 0,
  });

  const blade = pack(bladeMesh, false), pill = pack(pillMesh, false);
  // (measured now: the arrays move with the part)
  const bladeHalf = extent(blade.position), pillHalf = extent(pill.position);
  yield { i: -1, blade, pill };

  const defs = groupDefs(page);

  for (let i = 0; i < defs.length; i++) {
    const set = defs[i].build();
    const split = () => {
      const o = newMesh(), g = newMesh(), p = newMesh();
      return { o, g, p, add: (s: RibbonSpec): Spine => buildRibbon(s.kind === 2 ? g : s.kind >= 3 ? p : o, s) };
    };
    const c = split();
    for (const s of set.core) c.add(s);
    for (const s of set.coreP ?? []) c.add(s);
    for (const pl of set.plates ?? []) buildPlate(c.p, pl.c, pl.ring, pl.kind, pl.seed, 0.6);
    const a = split();
    const spines = set.arms.map((s) => a.add(s));
    for (const sp of set.splits ?? []) {
      const parent = set.arms[sp.arm];
      for (const t of tines(spines[sp.arm], parent, sp.from, sp.count, {
        spread: sp.spread, width: sp.width, kind: parent.kind, extend: sp.extend, lift: sp.lift, seed: (parent.seed ?? 0.5) + 0.3,
        roll: parent.roll, twist: 1.1,
      })) a.add(t);
    }
    for (const cr of set.comps ?? []) {
      const parent = set.arms[cr.arm];
      a.add(companion(spines[cr.arm], parent, {
        u0: cr.u0, u1: cr.u1, angle: cr.angle, gap: cr.gap, peel: cr.peel, width: cr.width, kind: cr.kind,
        follow: cr.follow, spin: cr.spin, tube: cr.tube,
      }));
    }
    const blades = set.shards.filter((s) => !s.pill);
    const pills = set.shards.filter((s) => s.pill);
    yield {
      i,
      group: {
        core: [packOrNull(c.o), packOrNull(c.p), packOrNull(c.g)],
        arms: [packOrNull(a.o), packOrNull(a.p), packOrNull(a.g)],
        shards: [
          packShards(bladeHalf, blades.filter((s) => s.kind !== 2)),
          packShards(bladeHalf, blades.filter((s) => s.kind === 2)),
          packShards(pillHalf, pills.map((p) => ({ ...p, kind: 0 as const }))),
        ],
        graphite: set.graphite,
      },
    };
  }
}

/** Builds everything and posts it to `to`, part by part. */
export function sendParts(quality: Quality, page: PageSpec | null, to: MessagePort) {
  for (const part of buildParts(quality, page)) to.postMessage(part, transferables(part));
}

/** The buffers a Part owns (moved, not copied, across postMessage). */
function transferables(part: Part): ArrayBuffer[] {
  const out: ArrayBuffer[] = [];
  const add = (m: PackedMesh | PackedShards | null) => {
    if (m) for (const a of Object.values(m)) if (ArrayBuffer.isView(a)) out.push(a.buffer as ArrayBuffer);
  };
  if ("group" in part) { part.group.core.forEach(add); part.group.arms.forEach(add); part.group.shards.forEach(add); }
  else { add(part.blade); add(part.pill); }
  return out;
}
