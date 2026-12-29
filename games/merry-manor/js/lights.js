// Merry Manor — light engine. Produced by Jack Orville Rose Jr
// Every bulb in the world is one instance in a handful of draw calls. Bulbs are drawn
// brighter than white (HDR) so the bloom pass turns them into real-looking glows.
import * as THREE from 'three';

export const G = {                       // uniforms shared by every bulb material
  uTime: { value: 0 }, uCalm: { value: 0 }, uBeat: { value: 0 }, uPix: { value: 0.001 },
};

export const PAL = {
  multi: [0xff2a1a, 0x18e63c, 0x2a66ff, 0xffb018, 0xff2ec0],
  warm: [0xffb45a], white: [0xdfeaff], ice: [0x66ccff, 0xffffff, 0x3f8cff, 0xbfe9ff],
  candy: [0xff2238, 0xffffff], redgreen: [0xff2a1a, 0x18e63c], gold: [0xffc23a],
  pink: [0xff5aa8, 0xffffff, 0xff2238], blue: [0x2a66ff], red: [0xff2a1a], green: [0x18e63c],
  purple: [0xa04cff, 0x38d8ff], sunset: [0xff7a18, 0xffc23a, 0xff2ec0],
};
export const MODE = { steady: 0, twinkle: 1, chase: 2, rainbow: 3, alt: 4, beat: 5, drip: 6 };

const bulbGeo = new THREE.IcosahedronGeometry(1, 1);
const _c = new THREE.Color();

const VERT = /* glsl */`
attribute vec3 aPos; attribute vec3 aColor; attribute vec4 aP; attribute vec4 aQ;
uniform float uTime, uOn, uCalm, uBeat, uGain, uPix;
varying vec3 vCol; varying float vFace;
vec3 hsv(float h, float s, float v){ vec3 k = vec3(1., 2./3., 1./3.);
  vec3 p = abs(fract(vec3(h) + k) * 6. - 3.); return v * mix(vec3(1.), clamp(p - 1., 0., 1.), s); }
void main(){
  float phase = aP.x, mode = aP.y, idx = aP.z, delay = aP.w;
  float size = aQ.x, period = aQ.w;
  float t = uTime * aQ.y * mix(1., .3, uCalm);
  float on = smoothstep(delay, delay + .035, uOn);
  float i = 1.; vec3 c = aColor;
  if (mode < .5) { i = 1.; }
  else if (mode < 1.5) { float sp = pow(max(0., sin(t * 1.3 + phase * 200.)), 24.);
    i = .62 + .3 * sin(t * 2.4 + phase * 40.) + .8 * sp; c = mix(c, vec3(1.), sp * .5); }
  else if (mode < 2.5) { float w = fract(idx / period - t * .45 + phase); i = .1 + 1.1 * w * w * w; }
  else if (mode < 3.5) { c = hsv(fract(idx / period - t * .12 + phase), .92, 1.); }
  else if (mode < 4.5) { float g = mod(idx, 2.); i = .14 + .86 * (.5 + .5 * sin(t * 1.4 + g * 3.14159)); }
  else if (mode < 5.5) { i = .45 + 1.1 * uBeat; }
  else { float w = fract(phase + idx / period - t * .5); i = .06 + 1.7 * pow(1. - w, 7.); }
  vec4 mv = modelViewMatrix * vec4(aPos, 1.);
  float minR = -mv.z * uPix;                    // never let a bulb shrink below about a pixel
  float r = max(size, minR);
  i *= min(1., (size * size) / (r * r) * 2.2);
  mv.xyz += (mat3(modelViewMatrix) * position) * r;
  vFace = normalize(normalMatrix * normal).z;
  vCol = c * i * on * uGain;
  gl_Position = projectionMatrix * mv;
}`;
const FRAG = /* glsl */`
varying vec3 vCol; varying float vFace;
void main(){ float core = pow(clamp(vFace, 0., 1.), 1.6);   // clamp: anti-aliasing can extrapolate this past 1 on tiny bulbs
  gl_FragColor = vec4(mix(vCol, vec3(dot(vCol, vec3(.4))) + vCol * .6, core * .55) * (.8 + .6 * core), 1.); }`;

export class LightField {
  constructor() { this.pos = []; this.col = []; this.p = []; this.q = []; this.count = 0; this.wire = []; }
  cable(a, b) { this.wire.push(a[0], a[1], a[2], b[0], b[1], b[2]); }      // the dark cord between two bulbs
  add(x, y, z, hex, o = {}) {
    _c.setHex(hex);
    this.pos.push(x, y, z); this.col.push(_c.r, _c.g, _c.b);
    this.p.push(o.phase ?? Math.random(), o.mode ?? 0, o.idx ?? 0, o.delay ?? Math.random() * .9);
    this.q.push(o.size ?? .028, o.speed ?? 1, 0, o.period ?? 12);
    this.count++;
  }
  // returns { mesh, mirror, on } — `on` is the 0..1 switch for this whole field
  build({ mirror = false, gain = 1.75 } = {}) {
    const geo = new THREE.InstancedBufferGeometry();
    geo.index = bulbGeo.index; geo.setAttribute('position', bulbGeo.attributes.position);
    geo.setAttribute('normal', bulbGeo.attributes.normal);
    const ia = (arr, n) => new THREE.InstancedBufferAttribute(new Float32Array(arr), n);
    geo.setAttribute('aPos', ia(this.pos, 3)); geo.setAttribute('aColor', ia(this.col, 3));
    geo.setAttribute('aP', ia(this.p, 4)); geo.setAttribute('aQ', ia(this.q, 4));
    geo.instanceCount = this.count;
    const box = new THREE.Box3();
    for (let i = 0; i < this.pos.length; i += 3) box.expandByPoint(_v.set(this.pos[i], this.pos[i + 1], this.pos[i + 2]));
    geo.boundingSphere = box.getBoundingSphere(new THREE.Sphere());
    geo.boundingSphere.radius += 1;
    const on = { value: 0 };
    const mk = (g) => new THREE.ShaderMaterial({
      vertexShader: VERT, fragmentShader: FRAG, side: THREE.DoubleSide,
      uniforms: { uTime: G.uTime, uCalm: G.uCalm, uBeat: G.uBeat, uPix: G.uPix, uOn: on, uGain: { value: g } },
    });
    const mesh = new THREE.Mesh(geo, mk(gain));
    let mir = null;
    if (mirror) {                              // fake floor reflection: the same bulbs, upside down under a glassy floor
      const g2 = geo.clone(); g2.instanceCount = this.count;
      g2.boundingSphere = geo.boundingSphere.clone(); g2.boundingSphere.center.y *= -1;
      mir = new THREE.Mesh(g2, mk(gain * .55)); mir.scale.y = -1; mir.renderOrder = -1;
      mir.frustumCulled = false;
    }
    let wire = null;
    if (this.wire.length) { const wg = new THREE.BufferGeometry(); wg.setAttribute('position', new THREE.Float32BufferAttribute(this.wire, 3)); wire = new THREE.LineSegments(wg, wireMat); }
    return { mesh, mirror: mir, on, wire };
  }
}
const _v = new THREE.Vector3();
const wireMat = new THREE.LineBasicMaterial({ color: 0x0b140d, transparent: true, opacity: .85 });

// ---------- string-laying helpers ----------
const pick = (pal, i) => pal[i % pal.length];
const dl = (o, f) => (o.delay0 != null ? o.delay0 + (o.delay1 - o.delay0) * f : o.delay);

export function strSag(L, a, b, n, sag, pal, o = {}) {      // a,b = [x,y,z]; hangs like a real string
  let pv = null;
  for (let i = 0; i < n; i++) { const f = n > 1 ? i / (n - 1) : 0, s = 4 * f * (1 - f) * sag, p = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f - s, a[2] + (b[2] - a[2]) * f];
    L.add(p[0], p[1], p[2], pick(pal, i + (o.off ?? 0)), { ...o, idx: (o.idx0 ?? 0) + i, delay: dl(o, f) }); if (pv) L.cable(pv, p); pv = p; }
}
export function strPath(L, pts, spacing, pal, o = {}) {      // polyline through pts
  let k = 0, total = 0; const segs = [];
  for (let i = 0; i < pts.length - 1; i++) { const d = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); segs.push(d); total += d; }
  let run = 0;
  for (let i = 0; i < segs.length; i++) { const n = Math.max(1, Math.round(segs[i] / spacing)), a = pts[i], b = pts[i + 1]; L.cable(a, b);
    for (let j = 0; j < n; j++) { const f = j / n, ff = (run + segs[i] * f) / total;
      L.add(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f, pick(pal, k), { ...o, idx: (o.idx0 ?? 0) + k, delay: dl(o, ff) }); k++; }
    run += segs[i]; }
  return k;
}
export function spiral(L, cx, cz, y0, y1, r0, r1, turns, n, pal, o = {}) {
  let pv = null;
  for (let i = 0; i < n; i++) { const f = i / (n - 1), a = f * turns * Math.PI * 2 + (o.a0 ?? 0), r = r0 + (r1 - r0) * f, p = [cx + Math.cos(a) * r, y0 + (y1 - y0) * f, cz + Math.sin(a) * r];
    L.add(p[0], p[1], p[2], pick(pal, i), { ...o, idx: (o.idx0 ?? 0) + i, delay: dl(o, f) }); if (pv) L.cable(pv, p); pv = p; }
}
export function ring(L, cx, y, cz, r, n, pal, o = {}) {
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, a2 = (i + 1) / n * Math.PI * 2;
    L.add(cx + Math.cos(a) * r, y, cz + Math.sin(a) * r, pick(pal, i), { ...o, idx: (o.idx0 ?? 0) + i }); L.cable([cx + Math.cos(a) * r, y, cz + Math.sin(a) * r], [cx + Math.cos(a2) * r, y, cz + Math.sin(a2) * r]); }
}
// arch standing in the plane across `axis` ('x' = spans x, you walk through along z)
export function arch(L, cx, y0, cz, w, h, n, pal, o = {}, axis = 'x') {
  let pv = null;
  for (let i = 0; i < n; i++) { const f = i / (n - 1), a = Math.PI * f, u = -Math.cos(a) * w / 2, v = Math.sin(a) * h, p = [axis === 'x' ? cx + u : cx, y0 + v, axis === 'x' ? cz : cz + u];
    if (pv) L.cable(pv, p); pv = p;
    L.add(p[0], p[1], p[2], pick(pal, i), { ...o, idx: o.idxFixed ?? ((o.idx0 ?? 0) + (o.rev ? n - 1 - i : i)), delay: dl(o, f) }); }
}
export function icicles(L, a, b, count, minLen, maxLen, pal, o = {}) {   // drops hanging from the line a→b
  L.cable(a, b);
  for (let i = 0; i < count; i++) { const f = (i + .5) / count, len = minLen + Math.random() * (maxLen - minLen), n = Math.max(2, Math.round(len / .11)), ph = Math.random();
    L.cable([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f], [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f - (n - 1) * .11, a[2] + (b[2] - a[2]) * f]);
    for (let j = 0; j < n; j++) L.add(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f - j * .11, a[2] + (b[2] - a[2]) * f, pick(pal, i),
      { size: .02, ...o, idx: j, phase: ph, delay: dl(o, f) }); }
}
export function dome(L, cx, y, cz, r, n, pal, o = {}) {      // net lights over a bush
  for (let i = 0; i < n; i++) { const u = Math.random(), a = Math.random() * 6.283, s = Math.sqrt(1 - u * u);
    L.add(cx + Math.cos(a) * s * r, y + u * r * .8, cz + Math.sin(a) * s * r, pick(pal, i), { ...o, idx: i }); }
}
export function boxFrame(L, cx, y, cz, w, h, d, sp, pal, o = {}) {       // wire-frame light sculpture of a box
  const x0 = cx - w / 2, x1 = cx + w / 2, z0 = cz - d / 2, z1 = cz + d / 2, y1 = y + h;
  const E = [[[x0, y, z0], [x1, y, z0]], [[x1, y, z0], [x1, y, z1]], [[x1, y, z1], [x0, y, z1]], [[x0, y, z1], [x0, y, z0]],
    [[x0, y1, z0], [x1, y1, z0]], [[x1, y1, z0], [x1, y1, z1]], [[x1, y1, z1], [x0, y1, z1]], [[x0, y1, z1], [x0, y1, z0]],
    [[x0, y, z0], [x0, y1, z0]], [[x1, y, z0], [x1, y1, z0]], [[x1, y, z1], [x1, y1, z1]], [[x0, y, z1], [x0, y1, z1]]];
  for (const e of E) strPath(L, e, sp, pal, o);
}
export function starburst(L, cx, cy, cz, r, rays, per, pal, o = {}) {    // "firework" light sculpture
  for (let k = 0; k < rays; k++) { const u = Math.random() * 2 - 1, a = Math.random() * 6.283, s = Math.sqrt(1 - u * u), ph = o.phase ?? 0;
    L.cable([cx, cy, cz], [cx + Math.cos(a) * s * r, cy + u * r, cz + Math.sin(a) * s * r]);
    for (let j = 1; j <= per; j++) { const f = j / per; L.add(cx + Math.cos(a) * s * r * f, cy + u * r * f, cz + Math.sin(a) * s * r * f, pick(pal, k),
      { ...o, mode: MODE.chase, idx: per - j, period: per * 1.6, phase: ph, size: .03 }); } }
}

// ---------- the mega tree ----------
const MT_VERT = /* glsl */`
attribute vec3 aPos; attribute vec3 aD;   // angle 0..1, height 0..1, random
uniform float uTime, uOn, uCalm, uBeat, uPix, uA, uB, uMix;
varying vec3 vCol; varying float vFace;
vec3 hsv(float h, float s, float v){ vec3 k = vec3(1., 2./3., 1./3.);
  vec3 p = abs(fract(vec3(h) + k) * 6. - 3.); return v * mix(vec3(1.), clamp(p - 1., 0., 1.), s); }
vec3 pat(float id, float a, float h, float t, float rnd){
  if (id < .5) { float s = smoothstep(.42, .58, abs(fract(a * 4. + h * 2.5 - t * .22) - .5) * 2.); return mix(vec3(1., .04, .06), vec3(1.), s); }
  if (id < 1.5) return hsv(fract(h * 1.1 - t * .16), .95, 1.);
  if (id < 2.5) { float sp = pow(max(0., sin(t * 1.7 + rnd * 300.)), 30.); return mix(vec3(.04, .9, .16), vec3(1.), sp) * (.6 + sp * .8); }
  if (id < 3.5) { float b = fract(h * .9 - t * .14) * 3.; vec3 c = b < 1. ? vec3(1., .05, .05) : (b < 2. ? vec3(.05, 1., .15) : vec3(1., .7, .1));
    return c * (.35 + .65 * smoothstep(0., .25, fract(b)) * smoothstep(1., .75, fract(b))); }
  if (id < 4.5) { float s = smoothstep(.4, .6, abs(fract(a * 6. - t * .2 + h * .6) - .5) * 2.); return mix(vec3(.1, .3, 1.), vec3(.9, .95, 1.), s); }
  return vec3(1., .72, .36) * (.35 + .65 * (.5 + .5 * sin(t * 1.6 + rnd * 80.))) * (.75 + .5 * uBeat);
}
void main(){
  float t = uTime * mix(1., .3, uCalm);
  vec3 c = mix(pat(uA, aD.x, aD.y, t, aD.z), pat(uB, aD.x, aD.y, t, aD.z), uMix);
  float on = smoothstep(aD.y * .8, aD.y * .8 + .05, uOn);
  vec4 mv = modelViewMatrix * vec4(aPos, 1.);
  float size = .036, r = max(size, -mv.z * uPix);
  c *= min(1., (size * size) / (r * r) * 2.2);
  mv.xyz += (mat3(modelViewMatrix) * position) * r;
  vFace = normalize(normalMatrix * normal).z; vCol = c * on * 1.25;
  gl_Position = projectionMatrix * mv;
}`;
export function megaTree(cx, cz, height, radius, strings, per) {
  const pos = [], d = [];
  for (let s = 0; s < strings; s++) { const a = s / strings;
    for (let j = 0; j < per; j++) { const h = (j + .5) / per, r = radius * (1 - h) + .08;
      pos.push(cx + Math.cos(a * 6.2832) * r, .35 + h * (height - .35), cz + Math.sin(a * 6.2832) * r); d.push(a, h, Math.random()); } }
  const geo = new THREE.InstancedBufferGeometry();
  geo.index = bulbGeo.index; geo.setAttribute('position', bulbGeo.attributes.position); geo.setAttribute('normal', bulbGeo.attributes.normal);
  geo.setAttribute('aPos', new THREE.InstancedBufferAttribute(new Float32Array(pos), 3));
  geo.setAttribute('aD', new THREE.InstancedBufferAttribute(new Float32Array(d), 3));
  geo.instanceCount = strings * per;
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(cx, height / 2, cz), height);
  const u = { uTime: G.uTime, uCalm: G.uCalm, uBeat: G.uBeat, uPix: G.uPix, uOn: { value: 0 }, uA: { value: 0 }, uB: { value: 1 }, uMix: { value: 0 } };
  const mesh = new THREE.Mesh(geo, new THREE.ShaderMaterial({ vertexShader: MT_VERT, fragmentShader: FRAG, uniforms: u, side: THREE.DoubleSide }));
  const w = []; for (let s = 0; s < strings; s++) { const a = s / strings * 6.2832; w.push(cx + Math.cos(a) * (radius + .08), .35, cz + Math.sin(a) * (radius + .08), cx, height, cz); }
  const wg = new THREE.BufferGeometry(); wg.setAttribute('position', new THREE.Float32BufferAttribute(w, 3)); mesh.add(new THREE.LineSegments(wg, wireMat));
  return { mesh, u };
}
