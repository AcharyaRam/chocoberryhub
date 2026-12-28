// Follows light around the scene on the graphics card, thousands of paths per dot.
import { buildTree } from "./geo.js";
const WGSL = /* wgsl */ `
struct Node { lo: vec3f, first: u32, hi: vec3f, count: u32 }
struct Mat { rough: f32, spec: f32, soft: f32, kind: f32, radius: vec3f, wet: f32 }
struct Light { d: vec3f, a: f32, u: vec3f, b: f32, v: vec3f, w: f32, c: vec3f, edge: f32 }
struct U { size: vec2u, row: u32, frame: u32, eye: vec3f, lens: f32, right: vec3f, focus: f32, up: vec3f, zoom: f32, fwd: vec3f, lights: u32, top: vec3f, p0: f32, side: vec3f, p1: f32, floor: vec3f, p2: f32, sleeve: vec4f, shift: vec2f, rows: u32, p3: u32 }
@group(0) @binding(0) var<storage, read> nodes: array<Node>;
@group(0) @binding(1) var<storage, read> verts: array<vec4f>;
@group(0) @binding(2) var<storage, read> paint: array<u32>;
@group(0) @binding(3) var<storage, read> tris: array<vec4u>;
@group(0) @binding(4) var<storage, read_write> film: array<vec4f>;
@group(0) @binding(5) var<uniform> u: U;
@group(0) @binding(6) var<storage, read> mats: array<Mat>;
@group(0) @binding(7) var<storage, read> lights: array<Light>;
@group(0) @binding(8) var print: texture_2d<f32>;
@group(0) @binding(9) var samp: sampler;
const PI = 3.14159265;
@group(0) @binding(10) var<storage, read> rays: array<vec4f>;
var<private> seed: u32;
var<private> baking = false;
fn rnd() -> f32 { seed = seed * 747796405u + 2891336453u; let w = ((seed >> ((seed >> 28u) + 4u)) ^ seed) * 277803737u; return f32((w >> 22u) ^ w) * 2.3283064e-10; }
fn oct(e: u32) -> vec3f { let q = unpack2x16snorm(e); var n = vec3f(q, 1.0 - abs(q.x) - abs(q.y)); if (n.z < 0.0) { n = vec3f((1.0 - abs(n.yx)) * select(vec2f(-1.0), vec2f(1.0), n.xy >= vec2f(0.0)), n.z); } return normalize(n); }
struct Hit { t: f32, tri: u32, b: vec2f }
fn slab(n: Node, o: vec3f, inv: vec3f, far: f32) -> f32 { let a = (n.lo - o) * inv; let b = (n.hi - o) * inv; let s = min(a, b); let l = max(a, b); let near = max(max(s.x, s.y), max(s.z, 0.0)); let out = min(min(l.x, l.y), min(l.z, far)); return select(1e30, near, near <= out); }
fn trace(o: vec3f, d: vec3f, far: f32, only: u32, any_hit: bool) -> Hit {
  var h = Hit(far, 0xffffffffu, vec2f(0.0)); let inv = 1.0 / select(d, vec3f(1e-9), abs(d) < vec3f(1e-9));
  var stack: array<u32, 40>; var sp = 0u; var at = 0u;
  if (slab(nodes[0], o, inv, h.t) > 1e29) { return h; }
  loop {
    let n = nodes[at];
    if (n.count > 0u) {
      for (var i = n.first; i < n.first + n.count; i++) {
        let t = tris[i]; if (only != 0u && t.w != only) { continue; }
        let a = verts[t.x].xyz; let e1 = verts[t.y].xyz - a; let e2 = verts[t.z].xyz - a;
        let p = cross(d, e2); let det = dot(e1, p); if (abs(det) < 1e-13) { continue; }
        let s = (o - a) / det; let x = dot(s, p); if (x < 0.0 || x > 1.0) { continue; }
        let q = cross(s, e1); let y = dot(d, q); if (y < 0.0 || x + y > 1.0) { continue; }
        let z = dot(e2, q); if (z > 0.0 && z < h.t) { h = Hit(z, i, vec2f(x, y)); if (any_hit) { return h; } }
      }
      if (sp == 0u) { break; } sp--; at = stack[sp]; continue;
    }
    let l = slab(nodes[n.first], o, inv, h.t); let r = slab(nodes[n.first + 1u], o, inv, h.t);
    if (l > 1e29 && r > 1e29) { if (sp == 0u) { break; } sp--; at = stack[sp]; continue; }
    if (l < r) { at = n.first; if (r < 1e29) { stack[sp] = n.first + 1u; sp++; } } else { at = n.first + 1u; if (l < 1e29) { stack[sp] = n.first; sp++; } }
  }
  return h;
}
fn room(d: vec3f) -> vec3f { var c = mix(u.side, u.top, smoothstep(-0.05, 0.95, d.y)); return mix(u.floor, c, smoothstep(-0.55, 0.12, d.y)); }
fn glow(l: Light, d: vec3f) -> vec4f { let c = dot(d, l.d); if (c <= 0.01) { return vec4f(0.0); } let x = abs(dot(d, l.u) / c) / l.a; let y = abs(dot(d, l.v) / c) / l.b; if (x > 1.0 || y > 1.0) { return vec4f(0.0); } let s = smoothstep(1.0, 1.0 - l.edge, x) * smoothstep(1.0, 1.0 - l.edge, y); return vec4f(l.c * s, l.w / (4.0 * l.a * l.b * c * c * c)); }
fn sky(d: vec3f, pdf: f32) -> vec3f { var c = room(d); for (var i = 0u; i < u.lights; i++) { let g = glow(lights[i], d); if (g.w > 0.0) { let q = g.w; c += g.rgb * select(1.0, pdf * pdf / (pdf * pdf + q * q), pdf > 0.0); } } return c; }
fn basis(n: vec3f) -> mat3x3f { let s = select(-1.0, 1.0, n.z >= 0.0); let a = -1.0 / (s + n.z); let b = n.x * n.y * a; return mat3x3f(vec3f(1.0 + s * n.x * n.x * a, s * b, -s * n.x), vec3f(b, s + n.y * n.y * a, -n.y), n); }
fn cosine(n: vec3f) -> vec3f { let r = sqrt(rnd()); let p = 2.0 * PI * rnd(); return normalize(basis(n) * vec3f(r * cos(p), r * sin(p), sqrt(max(0.0, 1.0 - r * r)))); }
fn ball() -> vec3f { let z = 1.0 - 2.0 * rnd(); let r = sqrt(max(0.0, 1.0 - z * z)); let p = 2.0 * PI * rnd(); return vec3f(r * cos(p), r * sin(p), z); }
fn ggx(nh: f32, a: f32) -> f32 { let q = nh * nh * (a * a - 1.0) + 1.0; return a * a / (PI * q * q); }
fn g1(x: f32, a: f32) -> f32 { return 2.0 * x / (x + sqrt(a * a + (1.0 - a * a) * x * x)); }
fn fresnel(f0: f32, c: f32) -> f32 { return f0 + (1.0 - f0) * pow(clamp(1.0 - c, 0.0, 1.0), 5.0); }
fn hash(p: vec3f) -> f32 { var q = fract(p * vec3f(0.1031, 0.1030, 0.0973)); q += dot(q, q.yxz + 33.33); return fract((q.x + q.y) * q.z); }
fn vnoise(p: vec3f) -> f32 { let i = floor(p); var f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(hash(i), hash(i + vec3f(1, 0, 0)), f.x), mix(hash(i + vec3f(0, 1, 0)), hash(i + vec3f(1, 1, 0)), f.x), f.y), mix(mix(hash(i + vec3f(0, 0, 1)), hash(i + vec3f(1, 0, 1)), f.x), mix(hash(i + vec3f(0, 1, 1)), hash(i + vec3f(1, 1, 1)), f.x), f.y), f.z); }
fn lamp(p: vec3f, gn: vec3f, only: u32) -> array<vec4f, 2> { // direction+pdf, light
  var out: array<vec4f, 2>; if (u.lights == 0u) { return out; } var r = rnd(); var k = 0u; loop { if (k >= u.lights - 1u || r < lights[k].w) { break; } r -= lights[k].w; k++; }
  let l = lights[k]; let d = normalize(l.d + l.u * l.a * (2.0 * rnd() - 1.0) + l.v * l.b * (2.0 * rnd() - 1.0));
  if (dot(d, gn) <= 0.0) { return out; } let g = glow(l, d); if (g.w <= 0.0) { return out; }
  if (trace(p, d, 1e9, 0u, true).tri != 0xffffffffu) { return out; }
  out[0] = vec4f(d, g.w); out[1] = vec4f(g.rgb / g.w, 1.0); return out;
}
fn path(o0: vec3f, d0: vec3f) -> vec4f {
  var o = o0; var d = d0; var T = vec3f(1.0); var L = vec3f(0.0); var pdf = 0.0; var seen = 0.0;
  for (var bounce = 0u; bounce < 9u; bounce++) {
    let first = baking && bounce == 0u; let h = trace(o, d, 1e9, select(0u, 1u, first), false);
    if (h.tri == 0xffffffffu) { if (bounce > 0u) { let c = T * sky(d, pdf); L += min(c, vec3f(select(14.0, 5.0, bounce > 1u))); } break; }
    seen = 1.0; let t = tris[h.tri]; let A = verts[t.x]; let B = verts[t.y]; let C = verts[t.z]; let w = 1.0 - h.b.x - h.b.y;
    var gn = normalize(cross(B.xyz - A.xyz, C.xyz - A.xyz)); var n = normalize(oct(bitcast<u32>(A.w)) * w + oct(bitcast<u32>(B.w)) * h.b.x + oct(bitcast<u32>(C.w)) * h.b.y);
    if (dot(gn, n) < 0.0) { gn = -gn; } if (dot(gn, d) > 0.0) { gn = -gn; n = -n; }
    let pa = paint[t.x]; let m = mats[pa >> 24u];
    var col = unpack4x8unorm(pa).rgb * w + unpack4x8unorm(paint[t.y]).rgb * h.b.x + unpack4x8unorm(paint[t.z]).rgb * h.b.y; 
    let p = o + d * h.t; var rough = m.rough;
    if (m.kind > 0.5) { // the printed sleeve
      let ang = atan2(p.x, p.z) - u.shift.x; let r = length(p.xz); let uv = vec2f(ang * r / u.sleeve.x + 0.5, (u.sleeve.z - p.y) / u.sleeve.y + 0.5);
      if (all(uv > vec2f(0.0)) && all(uv < vec2f(1.0)) && p.z > 0.0) { let ink = textureSampleLevel(print, samp, uv, 0.0); col = mix(col, ink.rgb / max(ink.a, 0.001), ink.a); }
      let f = vnoise(p * vec3f(26.0, 9.0, 26.0)); rough += 0.1 * (f - 0.5);
    }
    if (m.wet > 0.0) { let q = p * 17.0; let n0 = vnoise(q); n = normalize(n - m.wet * (vec3f(vnoise(q + vec3f(0.3, 0, 0)), vnoise(q + vec3f(0, 0.3, 0)), vnoise(q + vec3f(0, 0, 0.3))) - n0)); rough *= 0.65 + 0.8 * vnoise(p * 3.7); }
    if (dot(n, d) > -0.02) { n = normalize(n - d * (dot(n, d) + 0.03)); }
    col = pow(col, vec3f(2.2)); let v = -d; let a = max(0.002, rough * rough); let nv = max(0.02, dot(n, v));
    let F = select(fresnel(m.spec, nv), 0.0, first); let pick = select(clamp(F * 1.6, 0.12, 0.85), 0.0, first);
    let start = p + gn * 0.0015;
    if (rnd() < pick) {
      // Shine.
      let M = basis(n); let ve = transpose(M) * v; let vh = normalize(vec3f(a * ve.xy, ve.z)); let lq = dot(vh.xy, vh.xy); let t1 = select(vec3f(1, 0, 0), vec3f(-vh.y, vh.x, 0.0) / sqrt(max(lq, 1e-12)), lq > 1e-10); let t2 = cross(vh, t1);
      let r = sqrt(rnd()); let ph = 2.0 * PI * rnd(); let x = r * cos(ph); var y = r * sin(ph); let s = 0.5 * (1.0 + vh.z); y = (1.0 - s) * sqrt(max(0.0, 1.0 - x * x)) + s * y;
      let nh = x * t1 + y * t2 + sqrt(max(0.0, 1.0 - x * x - y * y)) * vh; let hm = normalize(M * vec3f(a * nh.xy, max(1e-5, nh.z)));
      let s1 = lamp(start, gn, 0u);
      if (s1[1].w > 0.0) { let l = s1[0].xyz; let nl = dot(n, l); if (nl > 0.0) { let hh = normalize(l + v); let D = ggx(max(dot(n, hh), 0.0), a); let f = fresnel(m.spec, max(dot(hh, v), 0.0)) * D * g1(nv, a) * g1(nl, a) / (4.0 * nv * nl); let q = D * g1(nv, a) / (4.0 * nv); let mis = s1[0].w * s1[0].w / (s1[0].w * s1[0].w + q * q); L += min(T * f * nl * s1[1].rgb * mis / pick, vec3f(8.0)); } }
      let l = reflect(d, hm); let nl = dot(n, l); if (nl <= 0.0 || dot(l, gn) <= 0.0) { break; }
      T *= fresnel(m.spec, max(dot(hm, v), 0.0)) * g1(nl, a) / pick; pdf = ggx(max(dot(n, hm), 0.0), a) * g1(nv, a) / (4.0 * nv); o = start; d = l;
    } else {
      T *= (1.0 - F) / (1.0 - pick); var on = n; var og = gn; var from_ = start;
      if (m.soft > 0.0) {
        // Light wanders inside before it comes back out.
        let A_ = clamp(col, vec3f(0.002), vec3f(0.985)); let al = 1.0 - exp(-5.09406 * A_ + 2.61188 * A_ * A_ - 4.31805 * A_ * A_ * A_); let s = 1.9 - A_ + 3.5 * (A_ - 0.8) * (A_ - 0.8); let sg = s / max(m.radius, vec3f(1e-3));
        var q = p - gn * 0.0015; var w_ = -cosine(gn); var Tw = vec3f(1.0); var ok = false; let id = t.w;
        for (var k = 0u; k < 110u; k++) {
          let ww = T * Tw; let sum = ww.x + ww.y + ww.z; if (sum < 1e-6) { break; } let pc = ww / sum; let r0 = rnd(); var sc = sg.z; if (r0 < pc.x) { sc = sg.x; } else if (r0 < pc.x + pc.y) { sc = sg.y; }
          let dist = -log(max(1e-9, 1.0 - rnd())) / sc; let hh = trace(q, w_, dist, id, false);
          if (hh.tri != 0xffffffffu) { let tr = exp(-sg * hh.t); Tw *= tr / dot(tr, pc); let e = tris[hh.tri]; let ea = verts[e.x]; let eb = verts[e.y]; let ec = verts[e.z]; og = normalize(cross(eb.xyz - ea.xyz, ec.xyz - ea.xyz)); on = normalize(oct(bitcast<u32>(ea.w)) * (1.0 - hh.b.x - hh.b.y) + oct(bitcast<u32>(eb.w)) * hh.b.x + oct(bitcast<u32>(ec.w)) * hh.b.y); if (dot(og, w_) < 0.0) { og = -og; } if (dot(on, og) < 0.0) { on = -on; } from_ = q + w_ * hh.t + og * 0.0015; ok = true; break; }
          let tr = exp(-sg * dist); Tw *= al * sg * tr / dot(sg * tr, pc); q += w_ * dist; w_ = ball();
          if (k > 8u) { let live = clamp(max(Tw.x, max(Tw.y, Tw.z)), 0.05, 1.0); if (rnd() > live) { break; } Tw /= live; }
        }
        if (!ok) { break; } T *= Tw;
      } else { T *= col; }
      let s1 = lamp(from_, og, 0u);
      if (s1[1].w > 0.0) { let nl = dot(on, s1[0].xyz); if (nl > 0.0) { let q = nl / PI; let mis = s1[0].w * s1[0].w / (s1[0].w * s1[0].w + q * q); L += min(T * nl / PI * s1[1].rgb * mis, vec3f(select(20.0, 5.0, bounce > 0u))); } }
      d = cosine(on); if (dot(d, og) <= 0.0) { break; } pdf = max(dot(d, on), 1e-4) / PI; o = from_;
    }
    if (bounce > 2u) { let live = clamp(max(T.x, max(T.y, T.z)), 0.05, 0.96); if (rnd() > live) { break; } T /= live; }
  }
  return vec4f(L, seen);
}
@compute @workgroup_size(8, 8) fn bake(@builtin(global_invocation_id) g: vec3u) {
  let px = vec2u(g.x, g.y + u.row); if (px.x >= u.size.x || px.y >= u.size.y || g.y >= u.rows) { return; }
  seed = (px.x * 1973u + px.y * 9277u + u.frame * 26699u) | 1u; seed = seed ^ (u.frame * 0x9e3779b9u); rnd(); rnd(); baking = true;
  let i = (px.x + px.y * u.size.x) * 2u; var c = path(rays[i].xyz, rays[i + 1u].xyz); if (any(c != c)) { c = vec4f(0.0); } film[px.x + px.y * u.size.x] += c;
}
@compute @workgroup_size(8, 8) fn main(@builtin(global_invocation_id) g: vec3u) {
  let px = vec2u(g.x, g.y + u.row); if (px.x >= u.size.x || px.y >= u.size.y || g.y >= u.rows) { return; }
  seed = (px.x * 1973u + px.y * 9277u + u.frame * 26699u) | 1u; seed = seed ^ (u.frame * 0x9e3779b9u); rnd(); rnd();
  let f = vec2f(px) + vec2f(rnd() + rnd(), rnd() + rnd()) * 0.75 - 0.25; let q = (f / vec2f(u.size) * 2.0 - 1.0) * vec2f(f32(u.size.x) / f32(u.size.y), -1.0) * u.zoom;
  let dir = u.fwd + u.right * q.x + u.up * q.y; let at = u.eye + dir * u.focus; let r = sqrt(rnd()) * u.lens; let ph = 2.0 * PI * rnd(); let o = u.eye + (u.right * cos(ph) + u.up * sin(ph)) * r;
  var c = path(o, normalize(at - o)); if (any(c != c)) { c = vec4f(0.0); }
  film[px.x + px.y * u.size.x] += c;
}`;
const packN = (x, y, z) => { const l = Math.abs(x) + Math.abs(y) + Math.abs(z) || 1; let a = x / l, b = y / l; if (z < 0) { const t = (1 - Math.abs(b)) * (a >= 0 ? 1 : -1); b = (1 - Math.abs(a)) * (b >= 0 ? 1 : -1); a = t; } const q = (v) => Math.round(Math.max(-1, Math.min(1, v)) * 32767) & 0xffff; return (q(a) | (q(b) << 16)) >>> 0; };
const n3 = (v) => { const l = Math.hypot(...v); return v.map((x) => x / l); };
const x3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

export async function createTracer() {
  const adapter = await navigator.gpu.requestAdapter({ powerPreference: "high-performance" });
  const L = adapter.limits;
  const gpu = await adapter.requestDevice({ requiredLimits: { maxStorageBufferBindingSize: L.maxStorageBufferBindingSize, maxBufferSize: L.maxBufferSize, maxStorageBuffersPerShaderStage: 10 } });
  gpu.addEventListener("uncapturederror", (e) => console.error("gpu " + e.error.message.slice(0, 600)));
  const program = gpu.createShaderModule({ code: WGSL });
  const info = await program.getCompilationInfo(); for (const m of info.messages) if (m.type === "error") console.error(`line ${m.lineNum}: ${m.message}`);
  const make = (entryPoint) => gpu.createComputePipelineAsync({ layout: "auto", compute: { module: program, entryPoint } }); const camera = await make("main"); let wrap;
  const store = (data) => { const b = gpu.createBuffer({ size: Math.ceil(data.byteLength / 16) * 16, usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST }); gpu.queue.writeBuffer(b, 0, data); return b; };
  return {
    load(world) {
      const P = world.p.done, N = world.nrm.done, nv = P.length / 3; const v = new ArrayBuffer(nv * 16), vf = new Float32Array(v), vu = new Uint32Array(v);
      for (let i = 0; i < nv; i++) { vf[i * 4] = P[i * 3]; vf[i * 4 + 1] = P[i * 3 + 1]; vf[i * 4 + 2] = P[i * 3 + 2]; vu[i * 4 + 3] = packN(N[i * 3], N[i * 3 + 1], N[i * 3 + 2]); }
      const { nodes, tris } = buildTree(P, world.t.done);
      return { count: tris.length / 4, nodes: store(nodes), verts: store(v), paint: store(world.c.done.slice()), tris: store(tris) };
    },
    async render(scene, { width, height, samples, eye, target, fov = 20, lens = 0, materials, lights, room, print, sleeve = [1, 1, 0, 0], spin = 0, exposure = 1, rays, onStep }) {
      const pipe = rays ? (wrap ??= await make("bake")) : camera;
      const mats = new Float32Array(materials.length * 8); materials.forEach((m, i) => mats.set([m.rough, m.spec ?? 0.04, m.radius ? 1 : 0, m.kind ?? 0, ...(m.radius ?? [0, 0, 0]), m.wet ?? 0], i * 8));
      const total = !lights.length ? 1 : lights.reduce((s, l) => s + l.power * l.a * l.b, 0); const lt = new Float32Array(Math.max(1, lights.length) * 16);
      lights.forEach((l, i) => { const d = n3(l.dir), uu = n3(x3(Math.abs(d[1]) > 0.95 ? [0, 0, 1] : [0, 1, 0], d)), vv = x3(d, uu); const c = Math.cos(l.turn ?? 0), s = Math.sin(l.turn ?? 0); const U = uu.map((x, k) => x * c + vv[k] * s), V = vv.map((x, k) => x * c - uu[k] * s); lt.set([...d, l.a, ...U, l.b, ...V, (l.power * l.a * l.b) / total, ...l.colour.map((x) => x * l.power), l.edge ?? 0.35], i * 16); });
      const tex = gpu.createTexture({ size: [print.width, print.height], format: "rgba8unorm", usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST | GPUTextureUsage.RENDER_ATTACHMENT }); gpu.queue.copyExternalImageToTexture({ source: print }, { texture: tex, premultipliedAlpha: true }, [print.width, print.height]);
      const film = gpu.createBuffer({ size: width * height * 16, usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_SRC }); const uni = gpu.createBuffer({ size: 176, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST });
      const M = store(mats), G = store(lt); const list = [scene.nodes, scene.verts, scene.paint, scene.tris, film, uni, M, G];
      const R = rays && store(rays);
      const bind = gpu.createBindGroup({ layout: pipe.getBindGroupLayout(0), entries: [...list.map((b, i) => ({ binding: i, resource: { buffer: b } })), { binding: 8, resource: tex.createView() }, { binding: 9, resource: gpu.createSampler({ magFilter: "linear", minFilter: "linear" }) }, ...(R ? [{ binding: 10, resource: { buffer: R } }] : [])] });
      const fwd = n3(target.map((x, i) => x - eye[i])), right = n3(x3(fwd, [0, 1, 0])), up = x3(right, fwd), focus = Math.hypot(...target.map((x, i) => x - eye[i]));
      const buf = new ArrayBuffer(176), f = new Float32Array(buf), q = new Uint32Array(buf);
      const strip = 96;
      for (let s = 0; s < samples; s++) {
        for (let row = 0; row < height; row += strip) {
          q.set([width, height, row, s + 1], 0); f.set([...eye, lens, ...right, focus, ...up, Math.tan((fov * Math.PI) / 360), ...fwd], 4); q[19] = lights.length; f.set([...room.top, 0, ...room.side, 0, ...room.floor, 0, ...sleeve, spin, 0], 20); q[38] = strip;
          gpu.queue.writeBuffer(uni, 0, buf); const e = gpu.createCommandEncoder(), c = e.beginComputePass(); c.setPipeline(pipe); c.setBindGroup(0, bind); c.dispatchWorkgroups(Math.ceil(width / 8), strip / 8); c.end(); gpu.queue.submit([e.finish()]);
        }
        if (s % 2 === 1) { await gpu.queue.onSubmittedWorkDone(); onStep?.(s + 1); }
      }
      const read = gpu.createBuffer({ size: width * height * 16, usage: GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST }); const e = gpu.createCommandEncoder(); e.copyBufferToBuffer(film, 0, read, 0, width * height * 16); gpu.queue.submit([e.finish()]); await read.mapAsync(GPUMapMode.READ); const out = new Float32Array(read.getMappedRange().slice(0)); read.unmap();
      for (const b of [film, uni, M, G, read]) b.destroy(); tex.destroy();
      for (let i = 0; i < out.length; i++) out[i] /= samples; for (let i = 0; i < out.length; i += 4) for (let k = 0; k < 3; k++) out[i + k] *= exposure;
      return out;
    },
  };
}
/** Light to screen colours. Keeps reds red (Khronos neutral curve). */
export function develop(film, width, height) {
  const img = new ImageData(width, height);
  for (let i = 0; i < film.length; i += 4) {
    const a = Math.min(1, film[i + 3]); if (a <= 0.002) continue; let r = film[i] / a, g = film[i + 1] / a, b = film[i + 2] / a;
    const x = Math.min(r, g, b), off = (x < 0.08 ? x - 6.25 * x * x : 0.04) * 0.45; r -= off; g -= off; b -= off; const pk = Math.max(r, g, b), st = 0.76;
    if (pk > st) { const dd = 1 - st, np = 1 - (dd * dd) / (pk + dd - st); r *= np / pk; g *= np / pk; b *= np / pk; const w = 1 - 1 / (0.15 * (pk - np) + 1); r += (np - r) * w; g += (np - g) * w; b += (np - b) * w; }
    const enc = (v) => 255 * (v <= 0.0031308 ? 12.92 * Math.max(0, v) : 1.055 * v ** (1 / 2.4) - 0.055); img.data[i] = enc(r); img.data[i + 1] = enc(g); img.data[i + 2] = enc(b); img.data[i + 3] = a * 255;
  }
  return img;
}
