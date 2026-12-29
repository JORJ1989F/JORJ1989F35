// Merry Manor — inflatables, trees, sweets and signs. Produced by Jack Orville Rose Jr
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// A normal map made from a painted height picture, so flat surfaces catch the light like real ones.
export function bumpTex(size, draw, strength = 2, rx = 1, ry = 1) {
  const c = document.createElement('canvas'); c.width = c.height = size; const x = c.getContext('2d', { willReadFrequently: true }); x.fillStyle = '#808080'; x.fillRect(0, 0, size, size); draw(x, size);
  const src = x.getImageData(0, 0, size, size).data, out = x.createImageData(size, size), d = out.data, H = (i, j) => src[(((j + size) % size) * size + ((i + size) % size)) * 4] / 255;
  for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) { const dx = (H(i + 1, j) - H(i - 1, j)) * strength, dy = (H(i, j + 1) - H(i, j - 1)) * strength, l = Math.hypot(dx, dy, 1), k = (j * size + i) * 4; d[k] = (-dx / l * .5 + .5) * 255; d[k + 1] = (dy / l * .5 + .5) * 255; d[k + 2] = (1 / l * .5 + .5) * 255; d[k + 3] = 255; }
  x.putImageData(out, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; return t;
}
// Settled snow: whitens whatever faces the sky, with a ragged edge. Works on any standard material.
export function snowy(mat, amt = 1) {
  mat.onBeforeCompile = (s) => { s.uniforms.uSnow = { value: amt };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vSnowN; varying vec3 vSnowP;')
      .replace('#include <defaultnormal_vertex>', '#include <defaultnormal_vertex>\n#ifdef USE_INSTANCING\n vSnowN = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * objectNormal);\n#else\n vSnowN = normalize(mat3(modelMatrix) * objectNormal);\n#endif')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n vSnowP = (modelMatrix * vec4(transformed, 1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vSnowN; varying vec3 vSnowP; uniform float uSnow;\nfloat sHash(vec3 p){ return fract(sin(dot(floor(p), vec3(12.9898, 78.233, 37.719))) * 43758.5453); }')
      .replace('#include <color_fragment>', '#include <color_fragment>\n float sM = smoothstep(.42, .7, normalize(vSnowN).y + sHash(vSnowP * 11.) * .22 + sHash(vSnowP * 2.7) * .2 - .2) * uSnow * (gl_FrontFacing ? 1. : 0.); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.84, .89, .97), sM);')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = mix(roughnessFactor, .82, sM);'); };
  mat.customProgramCacheKey = () => 'snowy' + amt; return mat;
}
const texL = new THREE.TextureLoader(), texI = (f, rx, ry, srgb) => { const t = texL.load('tex/' + f + '.jpg'); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
const nylonN = texI('n_nylon', 3, 3);
const fabricN = bumpTex(256, (x) => { for (let i = 0; i < 256; i += 4) { x.fillStyle = 'rgba(255,255,255,.10)'; x.fillRect(i, 0, 1, 256); x.fillRect(0, i, 256, 1); x.fillStyle = 'rgba(0,0,0,.10)'; x.fillRect(i + 2, 0, 1, 256); x.fillRect(0, i + 2, 256, 1); }
  for (let i = 0; i < 46; i++) { x.strokeStyle = i % 2 ? 'rgba(255,255,255,.16)' : 'rgba(0,0,0,.18)'; x.lineWidth = 4 + Math.random() * 12; x.shadowColor = x.strokeStyle; x.shadowBlur = 12; x.beginPath(); let px = Math.random() * 256, py = Math.random() * 256; x.moveTo(px, py); x.bezierCurveTo(px + 60 - Math.random() * 120, py + 40, px + 60 - Math.random() * 120, py + 90, px + 80 - Math.random() * 160, py + 130); x.stroke(); } }, 2.2, 9, 9);

export const SPH = new THREE.SphereGeometry(1, 40, 28);
export const CYL = new THREE.CylinderGeometry(1, 1, 1, 32);
export const CONE = new THREE.ConeGeometry(1, 1, 32);
export const BOX = new THREE.BoxGeometry(1, 1, 1);
const torCache = {};
export const TOR = (r, t) => (torCache[r + '_' + t] ??= new THREE.TorusGeometry(r, t, 14, 48));

export function P(g, geo, mat, x = 0, y = 0, z = 0, sx = 1, sy = sx, sz = sx, rx = 0, ry = 0, rz = 0) {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.rotation.set(rx, ry, rz); g.add(m); return m;
}
const sub = (g, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const s = new THREE.Group(); s.position.set(x, y, z); s.rotation.set(rx, ry, rz); g.add(s); return s; };

// Material kit: one per zone, so each room can fade its inflatables' inner glow on and off.
export function makeKit() {
  const cache = new Map(), glowing = [];
  const M = (hex, o = {}) => {
    const key = hex + '|' + (o.glow ?? .26) + '|' + (o.rough ?? .5);
    if (cache.has(key)) return cache.get(key);
    const m = new THREE.MeshPhysicalMaterial({ color: hex, roughness: o.rough ?? .5, sheen: .7, sheenRoughness: .5, sheenColor: new THREE.Color(0x8899aa),
      emissive: hex, emissiveIntensity: 0, normalMap: nylonN, normalScale: new THREE.Vector2(.3, .3) });      // nylon: fine weave and soft creases
    m.userData.glow = o.glow ?? .26; if (m.userData.glow > 0) glowing.push(m);
    cache.set(key, m); return m;
  };
  M.setGlow = (k) => { for (const m of glowing) m.emissiveIntensity = m.userData.glow * k; };
  return M;
}

function eyes(g, M, y, z, dx, s = .055) {
  const k = M(0x0c0c10, { glow: 0, rough: .2 }), w = M(0xffffff, { glow: .6 });
  for (const sg of [-1, 1]) { P(g, SPH, k, sg * dx, y, z, s, s * 1.25, s * .7); P(g, SPH, w, sg * dx + s * .3, y + s * .45, z + s * .55, s * .3); }
}
function santaHat(g, M, y, r, tilt = -.3, col = 0xd81222) {
  const h = sub(g, 0, y, 0, 0, 0, tilt), wh = M(0xf6f6f2);
  P(h, TOR(r, r * .27), wh, 0, 0, 0, 1, 1, 1, Math.PI / 2);
  P(h, CONE, M(col), 0, r * 1.15, 0, r * .98, r * 2.3, r * .98);
  P(h, SPH, wh, 0, r * 2.35, 0, r * .34);
  return h;
}
function scarf(g, M, y, r, col) {
  const m = M(col); P(g, TOR(r, r * .22), m, 0, y, 0, 1, 1, 1, Math.PI / 2);
  P(g, BOX, m, r * .55, y - r * .55, r * .78, r * .34, r * 1.05, r * .16, .25, 0, -.12);
}

// ---- characters (each built about 3 units tall, then scaled to the requested height) ----
function santa(M) {
  const g = new THREE.Group(), red = M(0xd81222), wh = M(0xe4e4e0, { glow: .22 }), bl = M(0x17171c, { glow: 0, rough: .35 }), skin = M(0xf3b690), gold = M(0xf7c531, { glow: .5 });
  for (const s of [-1, 1]) { P(g, SPH, bl, s * .38, .2, .1, .32, .22, .46); P(g, SPH, red, s * .36, .58, 0, .34, .42, .34); P(g, TOR(.3, .07), wh, s * .37, .36, .02, 1, 1, 1, Math.PI / 2); }
  P(g, SPH, red, 0, 1.3, 0, .95, .86, .86);
  P(g, TOR(.72, .09), wh, 0, .74, 0, 1, .9, 1, Math.PI / 2);
  P(g, TOR(.93, .085), bl, 0, 1.3, 0, 1, .9, 1, Math.PI / 2);
  P(g, BOX, gold, 0, 1.3, .84, .3, .27, .08); P(g, BOX, bl, 0, 1.3, .86, .17, .14, .06);
  P(g, SPH, red, 0, 1.95, 0, .72, .6, .66);
  for (const y of [1.7, 2.0]) P(g, SPH, wh, 0, y, y > 1.9 ? .62 : .72, .07);
  const aL = sub(g, -.62, 2.08, 0, 0, 0, .55); P(aL, SPH, red, -.36, 0, 0, .44, .23, .23); P(aL, SPH, wh, -.74, 0, 0, .2, .22, .22); P(aL, SPH, bl, -.92, 0, 0, .2);
  const aR = sub(g, .62, 2.12, 0, 0, 0, .9); P(aR, SPH, red, .36, 0, 0, .44, .23, .23); P(aR, SPH, wh, .74, 0, 0, .2, .22, .22); P(aR, SPH, bl, .92, 0, 0, .2);
  P(g, SPH, skin, 0, 2.72, 0, .46);
  P(g, SPH, wh, 0, 2.48, .2, .47, .46, .34); P(g, SPH, wh, 0, 2.3, .26, .3, .3, .24);
  for (const s of [-1, 1]) { P(g, SPH, wh, s * .13, 2.64, .42, .17, .08, .1, 0, 0, s * .35); P(g, SPH, M(0xf08f93), s * .27, 2.73, .34, .09, .07, .06); P(g, SPH, wh, s * .17, 2.96, .4, .11, .035, .04, 0, 0, s * -.2); }
  P(g, SPH, M(0xe8767a), 0, 2.74, .46, .085); eyes(g, M, 2.86, .4, .16);
  santaHat(g, M, 3.02, .4);
  g.userData = { h: 4.0, r: 1.0, wave: aR, waveBase: .9 };
  return g;
}
function snowman(M) {
  const g = new THREE.Group(), wh = M(0xdde2ea, { glow: .22 }), bl = M(0x17171c, { glow: 0, rough: .35 }), or = M(0xff8a1e, { glow: .5 }), br = M(0x6b4a2a, { glow: .1 });
  P(g, SPH, wh, 0, .8, 0, .88, .84, .88); P(g, SPH, wh, 0, 1.95, 0, .66, .62, .66); P(g, SPH, wh, 0, 2.86, 0, .49);
  for (const y of [1.72, 2.0, 2.26]) P(g, SPH, bl, 0, y, Math.sqrt(Math.max(.02, .43 - (y - 1.95) ** 2)) * .98, .065);
  P(g, CONE, or, 0, 2.86, .66, .08, .4, .08, Math.PI / 2); eyes(g, M, 2.98, .42, .17, .06);
  for (let i = -2; i <= 2; i++) P(g, SPH, bl, i * .075, 2.68 + Math.abs(i) * .028, .45 - Math.abs(i) * .012, .032);
  scarf(g, M, 2.43, .5, 0x1c9c4a);
  const hat = sub(g, 0, 3.24, 0, 0, 0, -.12); P(hat, CYL, bl, 0, 0, 0, .56, .05, .56); P(hat, CYL, bl, 0, .32, 0, .36, .6, .36); P(hat, CYL, M(0xd81222), 0, .1, 0, .37, .12, .37);
  const aL = sub(g, -.6, 2.1, 0, 0, 0, .5); P(aL, CYL, br, -.45, 0, 0, .04, .9, .04, 0, 0, Math.PI / 2); P(aL, SPH, M(0xd81222), -.95, 0, 0, .15);
  const aR = sub(g, .6, 2.1, 0, 0, 0, .7); P(aR, CYL, br, .45, 0, 0, .04, .9, .04, 0, 0, Math.PI / 2); P(aR, SPH, M(0xd81222), .95, 0, 0, .15);
  g.userData = { h: 3.9, r: .95, wave: aR, waveBase: .7 };
  return g;
}
function penguin(M) {
  const g = new THREE.Group(), bk = M(0x20242e, { glow: .12 }), wh = M(0xdde2ea, { glow: .22 }), or = M(0xff8a1e, { glow: .5 });
  for (const s of [-1, 1]) P(g, SPH, or, s * .32, .1, .22, .28, .1, .4);
  P(g, SPH, bk, 0, 1.05, 0, .74, 1.0, .68); P(g, SPH, wh, 0, .98, .2, .58, .82, .54);
  P(g, SPH, bk, 0, 2.1, 0, .55); P(g, SPH, wh, -.17, 2.08, .3, .24, .27, .22); P(g, SPH, wh, .17, 2.08, .3, .24, .27, .22);
  P(g, CONE, or, 0, 2.0, .58, .1, .26, .1, Math.PI / 2); eyes(g, M, 2.14, .5, .17, .05);
  const aL = sub(g, -.68, 1.5, 0, 0, 0, -.3); P(aL, SPH, bk, -.1, -.4, 0, .14, .52, .3);
  const aR = sub(g, .68, 1.5, 0, 0, 0, .3); P(aR, SPH, bk, .1, -.4, 0, .14, .52, .3);
  scarf(g, M, 1.72, .5, 0xd81222); santaHat(g, M, 2.52, .34, -.4, 0x1c9c4a);
  g.userData = { h: 3.45, r: .8, wave: aR, waveBase: .3, waveAmp: .5 };
  return g;
}
function reindeer(M) {
  const g = new THREE.Group(), br = M(0x9a6233, { glow: .36 }), tan = M(0xe2bd8a, { glow: .4 }), dk = M(0x2a1a10, { glow: 0, rough: .4 }), ant = M(0xd9b27c);
  for (const s of [-1, 1]) { P(g, SPH, br, s * .34, .45, .12, .26, .46, .3); P(g, SPH, dk, s * .34, .12, .2, .25, .13, .32); }
  P(g, SPH, br, 0, 1.12, 0, .72, .86, .64); P(g, SPH, tan, 0, 1.02, .24, .5, .62, .46);
  const aL = sub(g, -.62, 1.5, .1, 0, 0, -.4); P(aL, SPH, br, -.1, -.34, 0, .18, .44, .2); P(aL, SPH, dk, -.14, -.76, 0, .17, .12, .19);
  const aR = sub(g, .62, 1.5, .1, 0, 0, .9); P(aR, SPH, br, .1, -.34, 0, .18, .44, .2); P(aR, SPH, dk, .14, -.76, 0, .17, .12, .19);
  P(g, SPH, br, 0, 2.2, 0, .52); P(g, SPH, tan, 0, 2.05, .4, .32, .26, .32); P(g, SPH, dk, 0, 2.13, .7, .1, .08, .07); eyes(g, M, 2.34, .43, .19, .06);
  for (const s of [-1, 1]) { P(g, SPH, br, s * .5, 2.5, -.02, .2, .1, .06, 0, 0, s * .5);
    const a = sub(g, s * .24, 2.62, 0, 0, 0, s * -.3); P(a, CYL, ant, 0, .32, 0, .05, .66, .05); P(a, CYL, ant, s * .14, .34, 0, .04, .34, .04, 0, 0, s * -.9); P(a, CYL, ant, s * -.1, .52, 0, .035, .26, .035, 0, 0, s * .8); P(a, SPH, ant, 0, .66, 0, .055); }
  P(g, TOR(.36, .07), M(0x1c9c4a), 0, 1.78, .02, 1, 1, 1, Math.PI / 2); P(g, SPH, M(0xf7c531, { glow: .7 }), 0, 1.66, .38, .11);
  g.userData = { h: 3.35, r: .85, wave: aR, waveBase: .9, waveAmp: .35 };
  return g;
}
function gingerbread(M) {
  const g = new THREE.Group(), f = sub(g), gb = M(0xb5713a, { glow: .38 }), ic = M(0xffffff, { glow: .6 });
  f.scale.z = .55;
  for (const s of [-1, 1]) { P(f, SPH, gb, s * .36, .5, 0, .3, .56, .3, 0, 0, s * .12); P(f, TOR(.22, .035), ic, s * .4, .22, .42, 1, 1, 1, 0, 0, 0); }
  P(f, SPH, gb, 0, 1.4, 0, .66, .72, .6);
  const aL = sub(f, -.5, 1.75, 0, 0, 0, .25); P(aL, SPH, gb, -.42, 0, 0, .5, .26, .28); P(aL, TOR(.2, .035), ic, -.74, 0, .4, 1, 1, 1, 0, 0, 0);
  const aR = sub(f, .5, 1.75, 0, 0, 0, .7); P(aR, SPH, gb, .42, 0, 0, .5, .26, .28); P(aR, TOR(.2, .035), ic, .74, 0, .4, 1, 1, 1, 0, 0, 0);
  P(f, SPH, gb, 0, 2.42, 0, .58);
  P(f, SPH, M(0xd81222, { glow: .6 }), 0, 1.66, .98, .1, .1, .16); P(f, SPH, M(0x1c9c4a, { glow: .6 }), 0, 1.36, 1.06, .1, .1, .16); P(f, SPH, M(0xd81222, { glow: .6 }), 0, 1.06, .98, .1, .1, .16);
  eyes(f, M, 2.52, .92, .2, .065);
  for (let i = -3; i <= 3; i++) P(f, SPH, ic, i * .07, 2.24 + i * i * .012, .98 - i * i * .008, .035, .035, .06);
  for (const s of [-1, 1]) P(f, SPH, M(0xff8fa0, { glow: .5 }), s * .34, 2.36, .82, .09, .07, .1);
  P(f, TOR(.3, .05), M(0xd81222), 0, 1.96, .3, 1, 1, 1, Math.PI / 2);
  g.userData = { h: 3.02, r: .8, wave: aR, waveBase: .7 };
  return g;
}
function bear(M) {
  const g = new THREE.Group(), wh = M(0xdde2ea, { glow: .22 }), dk = M(0x17171c, { glow: 0, rough: .35 }), cr = M(0xe6e2d6, { glow: .2 });
  for (const s of [-1, 1]) { P(g, SPH, wh, s * .42, .36, .16, .34, .36, .44); P(g, SPH, cr, s * .42, .3, .5, .17, .2, .1); }
  P(g, SPH, wh, 0, 1.2, 0, .86, .92, .78); P(g, SPH, cr, 0, 1.1, .34, .52, .58, .46);
  const aL = sub(g, -.74, 1.62, .08, 0, 0, -.35); P(aL, SPH, wh, -.1, -.38, 0, .24, .5, .26);
  const aR = sub(g, .74, 1.62, .08, 0, 0, .85); P(aR, SPH, wh, .1, -.38, 0, .24, .5, .26);
  P(g, SPH, wh, 0, 2.34, 0, .6); P(g, SPH, cr, 0, 2.2, .44, .3, .24, .28); P(g, SPH, dk, 0, 2.28, .7, .1, .075, .07); eyes(g, M, 2.48, .5, .21, .06);
  for (const s of [-1, 1]) { P(g, SPH, wh, s * .46, 2.84, 0, .2, .2, .12); P(g, SPH, M(0xd81222), s * .62, 2.4, 0, .16, .22, .2); }
  P(g, TOR(.6, .045), M(0xd81222), 0, 2.42, 0, 1, 1, 1, 0, Math.PI / 2, 0);
  scarf(g, M, 1.86, .56, 0x2a66ff);
  g.userData = { h: 3.06, r: .95, wave: aR, waveBase: .85, waveAmp: .35 };
  return g;
}
function nutcracker(M) {
  const g = new THREE.Group(), red = M(0xc8102e), blue = M(0x1d3f9c), bl = M(0x17171c, { glow: 0, rough: .3 }), gold = M(0xf7c531, { glow: .6 }), skin = M(0xf3b690), wh = M(0xf6f6f2);
  for (const s of [-1, 1]) { P(g, CYL, bl, s * .26, .28, 0, .2, .56, .2); P(g, SPH, bl, s * .26, .1, .12, .21, .1, .32); P(g, CYL, blue, s * .26, 1.0, 0, .19, .9, .19); P(g, CYL, gold, s * .26, .58, 0, .21, .06, .21); }
  P(g, CYL, red, 0, 2.0, 0, .52, 1.15, .42); P(g, CYL, bl, 0, 1.5, 0, .54, .14, .44); P(g, BOX, gold, 0, 1.5, .44, .2, .18, .05);
  for (const y of [1.8, 2.1, 2.4]) { P(g, SPH, gold, 0, y, .42, .055); P(g, BOX, gold, 0, y, .41, .5, .03, .02); }
  for (const s of [-1, 1]) { const a = sub(g, s * .66, 2.46, 0); P(a, SPH, gold, 0, .08, 0, .2, .1, .2); P(a, CYL, red, 0, -.45, 0, .15, .95, .15); P(a, SPH, wh, 0, -.98, 0, .16); }
  P(g, CYL, skin, 0, 2.95, 0, .4, .7, .4); P(g, BOX, wh, 0, 2.72, .34, .5, .3, .14); P(g, BOX, wh, 0, 2.5, .36, .36, .26, .1);
  for (const s of [-1, 1]) { P(g, SPH, bl, s * .16, 2.9, .4, .17, .05, .06, 0, 0, s * -.25); P(g, SPH, wh, s * .42, 2.9, 0, .1, .34, .3); }
  P(g, SPH, skin, 0, 2.98, .42, .07); eyes(g, M, 3.08, .37, .15, .05);
  P(g, CYL, bl, 0, 3.62, 0, .41, .68, .41); P(g, CYL, gold, 0, 3.34, 0, .43, .1, .43); P(g, CYL, gold, 0, 3.97, 0, .43, .05, .43); P(g, SPH, gold, 0, 3.6, .4, .1, .14, .05);
  g.userData = { h: 4.0, r: .75 };
  return g;
}
function elf(M) {
  const g = new THREE.Group(), gr = M(0x1faa4b), red = M(0xd81222), skin = M(0xf3b690), wh = M(0xf6f6f2), gold = M(0xf7c531, { glow: .6 }), bl = M(0x17171c, { glow: 0 });
  for (const s of [-1, 1]) { for (let i = 0; i < 4; i++) P(g, CYL, i % 2 ? wh : red, s * .26, .32 + i * .17, 0, .16, .17, .16);
    P(g, SPH, gr, s * .26, .12, .16, .2, .13, .36); P(g, CONE, gr, s * .26, .2, .52, .1, .28, .1, 1.0); P(g, SPH, gold, s * .26, .36, .6, .06); }
  P(g, SPH, gr, 0, 1.4, 0, .6, .62, .54); P(g, TOR(.56, .07), bl, 0, 1.25, 0, 1, .9, 1, Math.PI / 2); P(g, BOX, gold, 0, 1.25, .5, .2, .18, .06);
  for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283; P(g, CONE, red, Math.cos(a) * .44, 1.86, Math.sin(a) * .4, .15, .3, .15, Math.PI + Math.sin(a) * .9, 0, -Math.cos(a) * .9); }
  const aL = sub(g, -.5, 1.7, 0, 0, 0, .3); P(aL, SPH, gr, -.34, 0, 0, .4, .18, .18); P(aL, SPH, skin, -.72, 0, 0, .15);
  const aR = sub(g, .5, 1.7, 0, 0, 0, 1.0); P(aR, SPH, gr, .34, 0, 0, .4, .18, .18); P(aR, SPH, skin, .72, 0, 0, .15);
  P(g, SPH, skin, 0, 2.3, 0, .46);
  for (const s of [-1, 1]) { P(g, CONE, skin, s * .5, 2.36, -.02, .1, .36, .05, 0, 0, s * -1.2); P(g, SPH, M(0xf08f93), s * .26, 2.2, .36, .08, .06, .05); }
  P(g, SPH, skin, 0, 2.28, .46, .07); eyes(g, M, 2.4, .4, .16, .055);
  for (let i = -2; i <= 2; i++) P(g, SPH, bl, i * .06, 2.12 + i * i * .014, .43, .025);
  santaHat(g, M, 2.58, .4, -.5, 0x1faa4b);
  g.userData = { h: 3.65, r: .7, wave: aR, waveBase: 1.0 };
  return g;
}
function globe(M) {
  const g = new THREE.Group(), red = M(0xc8102e), gold = M(0xf7c531, { glow: .6 }), wh = M(0xf4f7fb, { glow: .5 });
  P(g, CYL, red, 0, .3, 0, 1.05, .6, 1.05); P(g, CYL, gold, 0, .62, 0, 1.1, .08, 1.1); P(g, CYL, gold, 0, .04, 0, 1.12, .08, 1.12);
  P(g, CYL, wh, 0, .7, 0, .98, .12, .98);
  // little scene inside
  P(g, CYL, M(0x6b4a2a, { glow: .1 }), -.3, .9, 0, .06, .3, .06);
  for (let i = 0; i < 3; i++) P(g, CONE, M(0x1c8c3f, { glow: .5 }), -.3, 1.15 + i * .3, 0, .42 - i * .1, .5, .42 - i * .1);
  P(g, SPH, gold, -.3, 2.08, 0, .07);
  P(g, SPH, wh, .38, .95, .1, .24); P(g, SPH, wh, .38, 1.28, .1, .17); P(g, CONE, M(0xff8a1e, { glow: .6 }), .38, 1.28, .3, .03, .14, .03, Math.PI / 2);
  const glass = new THREE.MeshPhysicalMaterial({ color: 0xcfe6ff, transparent: true, opacity: .16, roughness: .05, metalness: 0, clearcoat: 1, envMapIntensity: 3, depthWrite: false });
  P(g, SPH, glass, 0, 1.75, 0, 1.2).renderOrder = 5;
  // swirling flakes
  const n = 260, pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const u = Math.random() * 2 - 1, a = Math.random() * 6.283, r = Math.cbrt(Math.random()) * 1.1, s = Math.sqrt(1 - u * u);
    pos[i * 3] = Math.cos(a) * s * r; pos[i * 3 + 1] = u * r; pos[i * 3 + 2] = Math.sin(a) * s * r; }
  const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const fl = new THREE.Points(fg, new THREE.PointsMaterial({ color: new THREE.Color(2.2, 2.2, 2.4), size: .05, transparent: true, depthWrite: false }));
  fl.position.y = 1.75; g.add(fl);
  g.userData = { h: 2.95, r: 1.25, spin: fl };
  return g;
}
const KINDS = { santa, snowman, penguin, reindeer, gingerbread, bear, nutcracker, elf, globe };
export function figure(kind, height, M) { const b = KINDS[kind](M); b.scale.setScalar(height / b.userData.h); return b; }

const blobTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  const gr = x.createRadialGradient(64, 64, 4, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.5, 'rgba(255,255,255,.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = gr; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
const blobGeo = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
export function groundGlow(hex, size, k = .5) {
  const m = new THREE.Mesh(blobGeo, new THREE.MeshBasicMaterial({ map: blobTex, color: new THREE.Color(hex).multiplyScalar(k), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  m.scale.set(size, 1, size); m.position.y = .03; m.renderOrder = 2; return m;
}
export function blobShadow(size) {
  const m = new THREE.Mesh(blobGeo, new THREE.MeshBasicMaterial({ map: blobTex, color: 0x000000, transparent: true, opacity: .55, depthWrite: false }));
  m.scale.set(size, 1, size); m.position.y = .02; m.renderOrder = 1; return m;
}

// An inflatable: character + fan box + tethers, with sway, breathing and a blow-up animation.
export class Inflatable {
  constructor(kind, height, M, { x = 0, z = 0, ry = 0, inflated = true, delay = 0, glow = 0xffe0b0 } = {}) {
    const body = KINDS[kind](M), u = body.userData, s = height / u.h;
    this.kind = kind; this.height = height; this.radius = u.r * s; this.u = u; this.body = body;
    this.root = new THREE.Group(); this.root.position.set(x, 0, z); this.root.rotation.y = ry;
    this.pivot = new THREE.Group(); this.pivot.add(body); body.scale.setScalar(s); this.root.add(this.pivot);
    this.p = inflated ? 1 : 0; this.target = this.p; this.delay = delay; this.phase = Math.random() * 10; this.t = 0;
    const dk = M(0x17171c, { glow: 0 });
    P(this.root, BOX, dk, -this.radius * .9, .14, -this.radius * .7, .34, .28, .34);            // the fan
    this.root.add(blobShadow(this.radius * 3)); this.glowDisc = groundGlow(glow, this.radius * 5.5, .16); this.root.add(this.glowDisc);
    if (kind !== 'globe') {                                                                         // tether lines
      const pts = []; for (const a of [.6, 2.6, 4.4]) { P(this.root, CYL, dk, Math.cos(a) * this.radius * 1.9, .07, Math.sin(a) * this.radius * 1.9, .016, .2, .016, .25, a, 0); }
      for (const a of [.6, 2.6, 4.4]) pts.push(Math.cos(a) * this.radius * .7, height * .55, Math.sin(a) * this.radius * .7, Math.cos(a) * this.radius * 1.9, 0, Math.sin(a) * this.radius * 1.9);
      const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
      this.tethers = new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: 0x555a66, transparent: true, opacity: .5 })); this.root.add(this.tethers);
    }
    this.apply(0);
  }
  inflate(delay = 0) { this.target = 1; this.delay = delay; }
  deflate() { this.target = 0; this.p = 0; this.delay = 0; this.apply(0); }
  apply(time) {
    const p = this.p, e = p * p * (3 - 2 * p), wob = Math.sin(time * 9 + this.phase) * (1 - e) * e * .5;
    const sw = Math.sin(time * .9 + this.phase) * .035 + Math.sin(time * 2.3 + this.phase * 2) * .012;
    const br = 1 + Math.sin(time * 1.7 + this.phase) * .012;
    this.pivot.scale.set((.7 + .3 * e) * br, (.07 + .93 * e) * (2 - br), (.7 + .3 * e) * br);
    this.pivot.rotation.z = sw * e + (1 - e) * .5 + wob; this.pivot.rotation.x = Math.cos(time * .7 + this.phase) * .025 * e + wob * .5;
    if (this.u.wave) this.u.wave.rotation.z = this.u.waveBase + Math.sin(time * 3.2 + this.phase) * (this.u.waveAmp ?? .45) * e;
    if (this.u.spin) this.u.spin.rotation.y = time * .5;
    if (this.tethers) this.tethers.visible = e > .9;
    this.glowDisc.material.opacity = e;
  }
  update(dt, time) {
    if (this.delay > 0) this.delay -= dt; else if (this.p < this.target) this.p = Math.min(1, this.p + dt / (this.rate ?? 3.2));
    this.apply(time);
  }
}

// ---- trees ----
const barkMat = new THREE.MeshStandardMaterial({ map: texI('a_bark', 2, 3, true), normalMap: texI('n_bark', 2, 3), roughness: 1, color: 0xb0a090 });
const rng = (s) => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const treeGeos = []; let treeN = 0;
function treeGeo(k) {                    // a spruce: twelve skirts of drooping boughs with ragged tips
  if (treeGeos[k]) return treeGeos[k]; const R = rng(77 + k * 131), parts = [], layers = 12;
  for (let i = 0; i < layers; i++) { const f = i / (layers - 1), r = .3 * (1 - f * .9) * (.88 + R() * .24), hgt = .21 * (1 - f * .4), seg = 14 + ((R() * 3) | 0) * 2;
    const g = new THREE.ConeGeometry(r, hgt, seg, 1, true), q = g.attributes.position, outs = Array.from({ length: seg }, (_, j) => j % 2 ? 1 : .5 + R() * .16), dr = Array.from({ length: seg }, (_, j) => j % 2 ? .3 + R() * .45 : -.05);
    for (let v = 0; v < q.count; v++) { if (q.getY(v) > 0) continue; const j = ((Math.round(Math.atan2(q.getZ(v), q.getX(v)) / (6.2832 / seg)) % seg) + seg) % seg; q.setXYZ(v, q.getX(v) * outs[j], q.getY(v) - dr[j] * hgt, q.getZ(v) * outs[j]); }
    g.rotateY(R() * 6.2832); g.translate(0, .14 + f * .74 + hgt / 2, 0); parts.push(g); }
  const m = mergeGeometries(parts); m.computeVertexNormals(); return treeGeos[k] = m;
}
const treeMat = snowy(new THREE.MeshStandardMaterial({ color: 0x0f3a1f, roughness: .92, side: THREE.DoubleSide }), 1);
const treeMatBare = new THREE.MeshStandardMaterial({ color: 0x12421f, roughness: .92, side: THREE.DoubleSide });
export function evergreen(h, snow = true) {
  const g = new THREE.Group(); P(g, CYL, barkMat, 0, h * .1, 0, h * .026, h * .2, h * .026);
  const m = new THREE.Mesh(treeGeo(treeN++ % 4), snow ? treeMat : treeMatBare); m.scale.setScalar(h); m.rotation.y = Math.random() * 6.283; g.add(m); return g;
}
export const treeR = (h, y) => Math.max(.03, h * .3 * (1 - .9 * (y / h - .14) / .74));   // envelope radius for wrapping lights

export function bareTree(L, x, z, h, pal, o = {}) {      // leafless tree with every limb wrapped in lights
  const g = new THREE.Group(); g.position.set(x, 0, z);
  const limb = (a, b, r, depth) => {
    const d = new THREE.Vector3().subVectors(b, a), len = d.length(), m = P(g, CYL, barkMat, (a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2, r, len, r);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
    const n = Math.round(len / (depth ? .09 : .05)), side = new THREE.Vector3(1, 0, 0).cross(d).normalize(), up = new THREE.Vector3().crossVectors(d, side).normalize();
    for (let i = 0; i < n; i++) { const f = i / n, ang = f * len * 14, rr = r * (1 + .35) + .01;
      L.add(x + a.x + d.x * f + (side.x * Math.cos(ang) + up.x * Math.sin(ang)) * rr, a.y + d.y * f + (side.y * Math.cos(ang) + up.y * Math.sin(ang)) * rr,
        z + a.z + d.z * f + (side.z * Math.cos(ang) + up.z * Math.sin(ang)) * rr, pal[(depth ? depth : 0) % pal.length], { size: .022, mode: 1, ...o }); }
    if (depth < 3) { const k = depth ? 2 : 4; for (let j = 0; j < k; j++) { const yaw = Math.random() * 6.283, tilt = .5 + Math.random() * .5, l2 = len * (.62 + Math.random() * .15);
      const dir = d.clone().normalize().applyAxisAngle(side, tilt).applyAxisAngle(d.clone().normalize(), yaw);
      const st = a.clone().addScaledVector(d, depth ? .55 + Math.random() * .45 : .7 + j * .1); limb(st, st.clone().addScaledVector(dir, l2), r * .55, depth + 1); } }
  };
  limb(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, h * .5, 0), h * .035, 0);
  return g;
}

// ---- sweets ----
function stripeTex(c1, c2, diag = true) { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
  x.fillStyle = c2; x.fillRect(0, 0, 64, 64); x.fillStyle = c1; if (diag) { for (let i = -64; i < 128; i += 32) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 16, 0); x.lineTo(i + 80, 64); x.lineTo(i + 64, 64); x.fill(); } } else x.fillRect(0, 0, 32, 64);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const caneTex = stripeTex('#e01226', '#ffffff'), caneTexG = stripeTex('#18a644', '#ffffff');
const caneGeoCache = {};
export function candyCane(h, glow = .55, green = false) {
  const key = h.toFixed(2);
  if (!caneGeoCache[key]) { const hr = h * .16, pts = []; for (let i = 0; i <= 6; i++) pts.push(new THREE.Vector3(0, h * .72 * i / 6, 0));
    for (let i = 1; i <= 10; i++) { const a = Math.PI * i / 10 * 1.08; pts.push(new THREE.Vector3(hr - Math.cos(a) * hr, h * .72 + Math.sin(a) * hr, 0)); }
    caneGeoCache[key] = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 72, h * .042, 14); }
  const t = (green ? caneTexG : caneTex).clone(); t.repeat.set(Math.round(h * 5), 1); t.needsUpdate = true;
  const m = new THREE.Mesh(caneGeoCache[key], new THREE.MeshPhysicalMaterial({ map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: glow, roughness: .28, clearcoat: 1, clearcoatRoughness: .12 }));
  m.userData.glowBase = glow; return m;
}
function swirlTex(colors) { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.translate(128, 128);
  const n = colors.length * 3; for (let i = 0; i < n; i++) { x.fillStyle = colors[i % colors.length]; x.beginPath(); x.moveTo(0, 0);
    for (let r = 0; r <= 128; r += 4) { const a = i / n * 6.283 + r * .02; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
    for (let r = 128; r >= 0; r -= 4) { const a = (i + 1) / n * 6.283 + r * .02; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
export const swirls = [swirlTex(['#ff2a4a', '#ffffff']), swirlTex(['#22c05a', '#ffffff']), swirlTex(['#ff5aa8', '#ffd23a', '#38c8ff']), swirlTex(['#a04cff', '#ffffff', '#ff5aa8'])];
const discGeo = new THREE.CylinderGeometry(1, 1, 1, 48).rotateX(Math.PI / 2);
export function lollipop(h, r, k = 0, glow = .6) {
  const g = new THREE.Group(), t = swirls[k % swirls.length];
  P(g, CYL, new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: glow * .5, roughness: .4 }), 0, (h - r) / 2, 0, h * .018, h - r, h * .018);
  const mat = new THREE.MeshPhysicalMaterial({ map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: glow, roughness: .22, clearcoat: 1, clearcoatRoughness: .1 });
  const d = P(g, discGeo, mat, 0, h - r, 0, r, r, r * .22); g.userData.disc = d; return g;
}
export function peppermint(r, k = 0, glow = .5) { const t = swirls[k % 2]; const m = new THREE.Mesh(discGeo, new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: glow, roughness: .25 })); m.scale.set(r, r, r * .2); return m; }
const gumGeo = new THREE.SphereGeometry(1, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2);
export function gumdrop(r, hex, glow = .9) { const m = new THREE.Mesh(gumGeo, new THREE.MeshStandardMaterial({ color: hex, emissive: hex, emissiveIntensity: glow, roughness: .6 })); m.scale.set(r, r * 1.25, r); return m; }

export function gift(w, h, d, hex, ribbon = 0xf7c531, glow = .25) {
  const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: hex, emissive: hex, emissiveIntensity: glow, roughness: .45 }), r = new THREE.MeshStandardMaterial({ color: ribbon, emissive: ribbon, emissiveIntensity: glow * 1.5, roughness: .35, metalness: .3 });
  P(g, BOX, m, 0, h / 2, 0, w, h, d); P(g, BOX, r, 0, h / 2, 0, w * .16, h * 1.02, d * 1.02); P(g, BOX, r, 0, h / 2, 0, w * 1.02, h * 1.02, d * .16);
  for (const s of [-1, 1]) P(g, TOR(.12, .04), r, s * w * .12, h + w * .07, 0, w, w, w, 0, 0, s * .7);
  g.userData.mats = [m, r]; return g;
}

// ---- signs ----
export function neonSign(text, { color = '#ff3344', w = 6, font = 'Mountains of Christmas', sub = null, subColor = '#ffffff', k = 1.45 } = {}) {
  const c = document.createElement('canvas'); c.width = 2048; c.height = sub ? 640 : 460; const x = c.getContext('2d');
  x.textAlign = 'center'; x.textBaseline = 'middle';
  let size = 300; const ff = (s) => `700 ${s}px "${font}", Georgia, serif`;
  x.font = ff(size); while (x.measureText(text).width > 1880 && size > 60) { size -= 10; x.font = ff(size); }
  const y = sub ? 240 : 230;
  for (let i = 0; i < 3; i++) { x.shadowColor = color; x.shadowBlur = 70 - i * 22; x.fillStyle = color; x.fillText(text, 1024, y); }
  x.shadowBlur = 0; x.lineWidth = Math.max(4, size * .03); x.strokeStyle = 'rgba(255,255,255,.9)'; x.strokeText(text, 1024, y);
  if (sub) { x.font = `italic 600 110px Georgia, serif`; x.shadowColor = subColor; x.shadowBlur = 30; x.fillStyle = subColor; x.fillText(sub, 1024, 500); x.fillText(sub, 1024, 500); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * c.height / c.width), new THREE.MeshBasicMaterial({ map: t, transparent: true, color: new THREE.Color(k, k, k), depthWrite: false, side: THREE.DoubleSide, fog: false }));
  m.renderOrder = 3; return m;
}
export function starShape(r, depth = .12) {
  const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283 + Math.PI / 2, rr = i % 2 ? r * .42 : r; i ? s.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : s.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); }
  return new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: r * .05, bevelThickness: r * .05, bevelSegments: 2 }).translate(0, 0, -depth / 2);
}
