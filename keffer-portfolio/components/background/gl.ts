// Background — ALLOY. The slice of WebGL2 and matrix maths the engine runs on.
//
// It stands in for three.js here: about a twentieth of the download, and it
// leaves the engine in charge of the state three hides (what blends, which
// part of a mesh or of the frame is drawn at all). The maths repeats three's
// operation for operation, in doubles, so a frame is the same to the bit.

export type V3 = [number, number, number];
export type Q4 = [number, number, number, number];
/** 4×4, column-major. */
export type M4 = number[];

export const m4 = (): M4 => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];

/** out = a · b */
export function mul(out: M4, a: M4, b: M4): M4 {
  const a11 = a[0], a12 = a[4], a13 = a[8], a14 = a[12];
  const a21 = a[1], a22 = a[5], a23 = a[9], a24 = a[13];
  const a31 = a[2], a32 = a[6], a33 = a[10], a34 = a[14];
  const a41 = a[3], a42 = a[7], a43 = a[11], a44 = a[15];
  for (let i = 0; i < 16; i += 4) {
    const b1 = b[i], b2 = b[i + 1], b3 = b[i + 2], b4 = b[i + 3];
    out[i] = a11 * b1 + a12 * b2 + a13 * b3 + a14 * b4;
    out[i + 1] = a21 * b1 + a22 * b2 + a23 * b3 + a24 * b4;
    out[i + 2] = a31 * b1 + a32 * b2 + a33 * b3 + a34 * b4;
    out[i + 3] = a41 * b1 + a42 * b2 + a43 * b3 + a44 * b4;
  }
  return out;
}

export function invert(out: M4, m: M4): M4 {
  const n11 = m[0], n21 = m[1], n31 = m[2], n41 = m[3];
  const n12 = m[4], n22 = m[5], n32 = m[6], n42 = m[7];
  const n13 = m[8], n23 = m[9], n33 = m[10], n43 = m[11];
  const n14 = m[12], n24 = m[13], n34 = m[14], n44 = m[15];
  const t11 = n23 * n34 * n42 - n24 * n33 * n42 + n24 * n32 * n43 - n22 * n34 * n43 - n23 * n32 * n44 + n22 * n33 * n44;
  const t12 = n14 * n33 * n42 - n13 * n34 * n42 - n14 * n32 * n43 + n12 * n34 * n43 + n13 * n32 * n44 - n12 * n33 * n44;
  const t13 = n13 * n24 * n42 - n14 * n23 * n42 + n14 * n22 * n43 - n12 * n24 * n43 - n13 * n22 * n44 + n12 * n23 * n44;
  const t14 = n14 * n23 * n32 - n13 * n24 * n32 - n14 * n22 * n33 + n12 * n24 * n33 + n13 * n22 * n34 - n12 * n23 * n34;
  const k = 1 / (n11 * t11 + n21 * t12 + n31 * t13 + n41 * t14);
  out[0] = t11 * k;
  out[1] = (n24 * n33 * n41 - n23 * n34 * n41 - n24 * n31 * n43 + n21 * n34 * n43 + n23 * n31 * n44 - n21 * n33 * n44) * k;
  out[2] = (n22 * n34 * n41 - n24 * n32 * n41 + n24 * n31 * n42 - n21 * n34 * n42 - n22 * n31 * n44 + n21 * n32 * n44) * k;
  out[3] = (n23 * n32 * n41 - n22 * n33 * n41 - n23 * n31 * n42 + n21 * n33 * n42 + n22 * n31 * n43 - n21 * n32 * n43) * k;
  out[4] = t12 * k;
  out[5] = (n13 * n34 * n41 - n14 * n33 * n41 + n14 * n31 * n43 - n11 * n34 * n43 - n13 * n31 * n44 + n11 * n33 * n44) * k;
  out[6] = (n14 * n32 * n41 - n12 * n34 * n41 - n14 * n31 * n42 + n11 * n34 * n42 + n12 * n31 * n44 - n11 * n32 * n44) * k;
  out[7] = (n12 * n33 * n41 - n13 * n32 * n41 + n13 * n31 * n42 - n11 * n33 * n42 - n12 * n31 * n43 + n11 * n32 * n43) * k;
  out[8] = t13 * k;
  out[9] = (n14 * n23 * n41 - n13 * n24 * n41 - n14 * n21 * n43 + n11 * n24 * n43 + n13 * n21 * n44 - n11 * n23 * n44) * k;
  out[10] = (n12 * n24 * n41 - n14 * n22 * n41 + n14 * n21 * n42 - n11 * n24 * n42 - n12 * n21 * n44 + n11 * n22 * n44) * k;
  out[11] = (n13 * n22 * n41 - n12 * n23 * n41 - n13 * n21 * n42 + n11 * n23 * n42 + n12 * n21 * n43 - n11 * n22 * n43) * k;
  out[12] = t14 * k;
  out[13] = (n13 * n24 * n31 - n14 * n23 * n31 + n14 * n21 * n33 - n11 * n24 * n33 - n13 * n21 * n34 + n11 * n23 * n34) * k;
  out[14] = (n14 * n22 * n31 - n12 * n24 * n31 - n14 * n21 * n32 + n11 * n24 * n32 + n12 * n21 * n34 - n11 * n22 * n34) * k;
  out[15] = (n12 * n23 * n31 - n13 * n22 * n31 + n13 * n21 * n32 - n11 * n23 * n32 - n12 * n21 * n33 + n11 * n22 * n33) * k;
  return out;
}

/** Translate · rotate · scale (one factor). */
export function compose(out: M4, p: V3, q: Q4, s: number): M4 {
  const x = q[0], y = q[1], z = q[2], w = q[3];
  const x2 = x + x, y2 = y + y, z2 = z + z;
  const xx = x * x2, xy = x * y2, xz = x * z2;
  const yy = y * y2, yz = y * z2, zz = z * z2;
  const wx = w * x2, wy = w * y2, wz = w * z2;
  out[0] = (1 - (yy + zz)) * s; out[1] = (xy + wz) * s; out[2] = (xz - wy) * s; out[3] = 0;
  out[4] = (xy - wz) * s; out[5] = (1 - (xx + zz)) * s; out[6] = (yz + wx) * s; out[7] = 0;
  out[8] = (xz + wy) * s; out[9] = (yz - wx) * s; out[10] = (1 - (xx + yy)) * s; out[11] = 0;
  out[12] = p[0]; out[13] = p[1]; out[14] = p[2]; out[15] = 1;
  return out;
}

/** Quaternion of XYZ Euler angles. */
export function fromEuler(q: Q4, x: number, y: number, z: number): Q4 {
  const c1 = Math.cos(x / 2), c2 = Math.cos(y / 2), c3 = Math.cos(z / 2);
  const s1 = Math.sin(x / 2), s2 = Math.sin(y / 2), s3 = Math.sin(z / 2);
  q[0] = s1 * c2 * c3 + c1 * s2 * s3;
  q[1] = c1 * s2 * c3 - s1 * c2 * s3;
  q[2] = c1 * c2 * s3 + s1 * s2 * c3;
  q[3] = c1 * c2 * c3 - s1 * s2 * s3;
  return q;
}

export function fromAxisAngle(q: Q4, axis: V3, angle: number): Q4 {
  const h = angle / 2, s = Math.sin(h);
  q[0] = axis[0] * s; q[1] = axis[1] * s; q[2] = axis[2] * s; q[3] = Math.cos(h);
  return q;
}

/** A WebGL perspective frustum. */
export function frustum(out: M4, left: number, right: number, top: number, bottom: number, near: number, far: number): M4 {
  out.fill(0);
  out[0] = (2 * near) / (right - left);
  out[5] = (2 * near) / (top - bottom);
  out[8] = (right + left) / (right - left);
  out[9] = (top + bottom) / (top - bottom);
  out[10] = -(far + near) / (far - near);
  out[11] = -1;
  out[14] = (-2 * far * near) / (far - near);
  return out;
}

export function normalize(v: V3): V3 {
  const k = 1 / (Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]) || 1);
  v[0] *= k; v[1] *= k; v[2] *= k;
  return v;
}

export function cross(out: V3, a: V3, b: V3): V3 {
  const x = a[1] * b[2] - a[2] * b[1], y = a[2] * b[0] - a[0] * b[2], z = a[0] * b[1] - a[1] * b[0];
  out[0] = x; out[1] = y; out[2] = z;
  return out;
}

// ─── programs ───────────────────────────────────────────────

/** Attribute slots, the same in every program, so vertex arrays don't wait for a link. */
export const SLOT = {
  position: 0, normal: 1, aData: 2, aSway: 3, aW: 4, aH: 5, aProf: 6, aAxis: 7, iPos: 8, iQuat: 9, iScale: 10, iMeta: 11, uv: 12,
} as const;

// the shaders (shaders.ts) are written against three's ShaderMaterial: its built-ins, in GLSL 3
const PRECISION = "precision highp float;\nprecision highp int;\nprecision highp sampler2D;\n";
const VERT = `#version 300 es
#define attribute in
#define varying out
#define texture2D texture
${PRECISION}uniform mat4 modelMatrix;
uniform mat4 modelViewMatrix;
uniform mat4 projectionMatrix;
uniform mat4 viewMatrix;
uniform vec3 cameraPosition;
attribute vec3 position;
attribute vec3 normal;
attribute vec2 uv;
`;
const FRAG = `#version 300 es
#define varying in
layout(location = 0) out highp vec4 pc_fragColor;
#define gl_FragColor pc_fragColor
#define texture2D texture
${PRECISION}uniform mat4 viewMatrix;
uniform vec3 cameraPosition;
`;

export interface Program {
  p: WebGLProgram;
  /** Uniform locations by name; setting one the program lacks does nothing. */
  u: Record<string, WebGLUniformLocation>;
}

/** Compiles programs without blocking on them where the browser can (KHR_parallel_shader_compile). */
export class Compiler {
  private shaders = new Map<string, WebGLShader>();
  private made: Program[] = [];
  private ext: { COMPLETION_STATUS_KHR: number } | null;

  constructor(private gl: WebGL2RenderingContext) {
    this.ext = gl.getExtension("KHR_parallel_shader_compile");
  }

  /** One shader object per source, shared by the programs that use it. */
  private shader(type: number, src: string): WebGLShader {
    let s = this.shaders.get(src);
    if (!s) {
      s = this.gl.createShader(type) as WebGLShader;
      this.gl.shaderSource(s, src);
      this.gl.compileShader(s);
      this.shaders.set(src, s);
    }
    return s;
  }

  add(vert: string, frag: string): Program {
    const gl = this.gl;
    const p = gl.createProgram() as WebGLProgram;
    gl.attachShader(p, this.shader(gl.VERTEX_SHADER, VERT + vert));
    gl.attachShader(p, this.shader(gl.FRAGMENT_SHADER, FRAG + frag));
    for (const [name, slot] of Object.entries(SLOT)) gl.bindAttribLocation(p, slot, name);
    gl.linkProgram(p);
    const out: Program = { p, u: {} };
    this.made.push(out);
    return out;
  }

  /** Calls back once every program added so far is linked and its uniforms are known. */
  whenDone(live: () => boolean, done: () => void) {
    const gl = this.gl;
    const poll = () => {
      if (!live()) return;
      const ext = this.ext;
      if (ext && !this.made.every((m) => gl.getProgramParameter(m.p, ext.COMPLETION_STATUS_KHR))) { setTimeout(poll, 10); return; }
      for (const m of this.made) {
        if (!gl.getProgramParameter(m.p, gl.LINK_STATUS)) console.error("background shader:", gl.getProgramInfoLog(m.p));
        const n = gl.getProgramParameter(m.p, gl.ACTIVE_UNIFORMS) as number;
        for (let i = 0; i < n; i++) {
          const name = gl.getActiveUniform(m.p, i)?.name;
          const at = name && gl.getUniformLocation(m.p, name);
          if (at) m.u[name.replace("[0]", "")] = at;
        }
        // (the program keeps the code; the shader objects are done with)
        for (const s of gl.getAttachedShaders(m.p) ?? []) gl.detachShader(m.p, s);
      }
      for (const s of this.shaders.values()) gl.deleteShader(s);
      this.shaders.clear();
      this.made = [];
      done();
    };
    poll();
  }
}

// ─── textures and targets ───────────────────────────────────

/** An image as a mipmapped texture; `srgb` ones are decoded to linear by the sampler. */
export function imageTexture(gl: WebGL2RenderingContext, img: HTMLImageElement, srgb: boolean, repeatS = false): WebGLTexture {
  const t = gl.createTexture() as WebGLTexture;
  const w = img.naturalWidth, h = img.naturalHeight, T = gl.TEXTURE_2D;
  gl.bindTexture(T, t);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
  gl.texParameteri(T, gl.TEXTURE_WRAP_S, repeatS ? gl.REPEAT : gl.CLAMP_TO_EDGE);
  gl.texParameteri(T, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(T, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(T, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texStorage2D(T, Math.floor(Math.log2(Math.max(w, h))) + 1, srgb ? gl.SRGB8_ALPHA8 : gl.RGBA8, w, h);
  gl.texSubImage2D(T, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, img);
  gl.generateMipmap(T);
  return t;
}

export interface Target { fb: WebGLFramebuffer; tex: WebGLTexture; depth: WebGLRenderbuffer | null; w: number; h: number }

/** A half-float colour target, optionally with depth. */
export function target(gl: WebGL2RenderingContext, w: number, h: number, depth = false): Target {
  const T = gl.TEXTURE_2D, F = gl.FRAMEBUFFER;
  const tex = gl.createTexture() as WebGLTexture;
  gl.bindTexture(T, tex);
  gl.texParameteri(T, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(T, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(T, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(T, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texImage2D(T, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
  const fb = gl.createFramebuffer() as WebGLFramebuffer;
  gl.bindFramebuffer(F, fb);
  gl.framebufferTexture2D(F, gl.COLOR_ATTACHMENT0, T, tex, 0);
  let rb: WebGLRenderbuffer | null = null;
  if (depth) {
    rb = gl.createRenderbuffer();
    gl.bindRenderbuffer(gl.RENDERBUFFER, rb);
    gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h);
    gl.framebufferRenderbuffer(F, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rb);
  }
  gl.bindFramebuffer(F, null);
  return { fb, tex, depth: rb, w, h };
}

export function freeTarget(gl: WebGL2RenderingContext, t: Target) {
  gl.deleteFramebuffer(t.fb);
  gl.deleteTexture(t.tex);
  if (t.depth) gl.deleteRenderbuffer(t.depth);
}
