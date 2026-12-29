// Merry Manor — the world: eight scenes chained like a haunted-house walk-through.
// Produced by Jack Orville Rose Jr
import * as THREE from 'three';
import { G, LightField, PAL, MODE, strSag, strPath, spiral, ring, arch, icicles, dome, boxFrame, starburst, megaTree } from './lights.js';
import { addDetail } from './detail.js';
import { P, SPH, CYL, CONE, BOX, TOR, makeKit, Inflatable, figure, evergreen, treeR, bareTree, candyCane, lollipop, peppermint, gumdrop, gift, neonSign, starShape, groundGlow, bumpTex, snowy } from './props.js';

export const ZONES = [
  { id: 'yard', name: 'The Front Yard', tag: 'Enter if you dare… to be jolly', color: '#ffb45a', tune: 'deck', dur: 6, start: [0, 24, 0], outdoor: true },
  { id: 'tunnel', name: 'Tunnel of Lights', tag: 'Keep walking — it follows you', color: '#ff4fd8', tune: 'jingle', dur: 3.5, start: [0, -1.5, 0], mirror: true },
  { id: 'hall', name: 'The Blow-Up Ballroom', tag: 'They were asleep until you came in', color: '#ff3344', tune: 'wish', dur: 3, start: [0, -17.5, 0] },
  { id: 'candy', name: 'Candy Cane Lane', tag: 'Please do not lick the scenery', color: '#ff6fb0', tune: 'jingle', dur: 4, start: [11.5, -26, -Math.PI / 2] },
  { id: 'grotto', name: 'The Frozen Grotto', tag: 'Ten thousand icicles, none of them cold', color: '#66ccff', tune: 'bells', dur: 5, start: [20, -47.5, 0], mirror: true },
  { id: 'shop', name: "Santa's Workshop", tag: 'Mind the big present in the corner', color: '#ffc23a', tune: 'joy', dur: 4, start: [8.5, -56, Math.PI / 2] },
  { id: 'stars', name: 'Starlight Passage', tag: 'All is calm, all is bright', color: '#ffe2a0', tune: 'silent', dur: 5, start: [-3, -65.5, 0], mirror: true },
  { id: 'finale', name: 'Mega Tree Plaza', tag: 'Walk right in under the lights', color: '#42ff7a', tune: 'joy2', dur: 7, start: [-3, -83.5, 0], outdoor: true },
  { id: 'stables', name: 'The Reindeer Stables', tag: 'Eight reindeer, all wide awake', color: '#e8a04a', tune: 'jolly', dur: 4, start: [-3, -115.6, 0] },
  { id: 'post', name: 'North Pole Post Office', tag: 'Every letter gets read. Twice.', color: '#ff6a4a', tune: 'noel', dur: 4, start: [6.6, -124, -Math.PI / 2] },
  { id: 'parade', name: 'The Toy Soldier Parade', tag: 'Left, right, left, right, jingle', color: '#4a8cff', tune: 'wenceslas', dur: 4, start: [13, -133.6, 0] },
  { id: 'station', name: 'Midnight Express Station', tag: 'All aboard for the North Pole', color: '#ffd24a', tune: 'dashing', dur: 5, start: [1.4, -144, Math.PI / 2], outdoor: true },
  { id: 'beach', name: 'Christmas at the Beach', tag: 'Santa takes one week off a year', color: '#3ad8c8', tune: 'deckbeach', dur: 4, start: [-9, -159.6, 0] },
  { id: 'cosmic', name: 'Cosmic Christmas', tag: 'Deliveries to every planet by morning', color: '#a070ff', tune: 'noelspace', dur: 5, start: [2.6, -168, -Math.PI / 2], mirror: true },
  { id: 'theatre', name: 'The Nutcracker Theatre', tag: 'Tonight and every night: the snow dance', color: '#ff8fd0', tune: 'sugarplum', dur: 4, start: [10, -179.6, 0] },
  { id: 'roofs', name: 'Rooftop Run', tag: 'Mind the chimneys. He is in one of them', color: '#9fc4ff', tune: 'jolly2', dur: 5, start: [-1.6, -188, Math.PI / 2], outdoor: true },
  { id: 'fair', name: 'The Winter Carnival', tag: 'One ride on the reindeer carousel each', color: '#ff5aa8', tune: 'wishfair', dur: 5, start: [-12, -201.6, 0], outdoor: true },
  { id: 'lake', name: 'Lantern Lake', tag: 'Make a wish and let it go', color: '#ffcf7a', tune: 'auld', dur: 6, start: [3.6, -213, -Math.PI / 2], outdoor: true },
];
// x0, x1, z0, z1, ceiling height (0 = open air), zone
export const RECTS = [
  [-15, 15, 0, 26, 0, 0], [-2.2, 2.2, -16, 0, 4.2, 1], [-10, 10, -36, -16, 7, 2], [10, 14, -28, -24, 3.7, 3], [14, 26, -46, -20, 6, 3],
  [10, 30, -66, -46, 7, 4], [6, 10, -58, -54, 3.7, 5], [-12, 6, -64, -48, 5.5, 5], [-5, -1, -82, -64, 4.5, 6], [-19, 13, -114, -82, 0, 7],
  [-11, 5, -130, -114, 6, 8], [5, 21, -132, -116, 5.5, 9], [3, 23, -152, -132, 7, 10], [-21, 3, -158, -134, 0, 11], [-19, 1, -178, -158, 8, 12],
  [1, 19, -178, -160, 8, 13], [0, 20, -198, -178, 8, 14], [-24, 0, -200, -180, 0, 15], [-26, 2, -226, -200, 0, 16], [2, 30, -228, -200, 0, 17],
];
export const DOORS = [
  { axis: 'z', at: 0, c: 0, w: 3, h: 3.4 }, { axis: 'z', at: -16, c: 0, w: 3.2, h: 3.4 }, { axis: 'x', at: 10, c: -26, w: 3, h: 3.2 }, { axis: 'x', at: 14, c: -26, w: 3, h: 3.2 },
  { axis: 'z', at: -46, c: 20, w: 3.4, h: 3.4 }, { axis: 'x', at: 10, c: -56, w: 3, h: 3.2 }, { axis: 'x', at: 6, c: -56, w: 3, h: 3.2 },
  { axis: 'z', at: -64, c: -3, w: 3, h: 3.2 }, { axis: 'z', at: -82, c: -3, w: 3, h: 3.2 },
  { axis: 'z', at: -114, c: -3, w: 3.2, h: 3.4 }, { axis: 'x', at: 5, c: -124, w: 3, h: 3.2 }, { axis: 'z', at: -132, c: 13, w: 3, h: 3.2 }, { axis: 'x', at: 3, c: -144, w: 3.4, h: 3.6 },
  { axis: 'z', at: -158, c: -9, w: 3.4, h: 3.6 }, { axis: 'x', at: 1, c: -168, w: 3, h: 3.4 }, { axis: 'z', at: -178, c: 10, w: 3, h: 3.4 }, { axis: 'x', at: 0, c: -188, w: 3.2, h: 3.6 },
  { axis: 'z', at: -200, c: -12, w: 4.4, h: 4, open: true }, { axis: 'x', at: 2, c: -213, w: 4.4, h: 4, open: true },
];
const RIDE = [[0, 24.5], [0, 16], [0, 8], [0, 1], [0, -8], [0, -16], [0, -20], [-5, -24], [-5.5, -29.5], [0, -30.5], [5.5, -28], [8, -26], [10, -26], [14, -26], [18.5, -27], [20, -31], [20, -40],
  [20, -46], [22, -50], [25, -56], [22, -61.5], [16, -61], [13, -57], [10, -56], [6, -56], [2, -55.5], [-2, -51.5], [-7.5, -53.5], [-8.5, -59], [-4.5, -61.5], [-3, -63.4], [-3, -68], [-3, -76], [-3, -82],
  [-3, -87], [-11, -91], [-13.5, -98], [-11, -105.5], [-5, -109.6], [-3, -112], [-3, -114],
  [-3, -117], [-6, -121], [-3, -126], [1, -124.5], [5, -124], [8, -124], [12, -120.5], [16.5, -123], [15, -128], [13, -130.5], [13, -132],
  [13, -135], [18, -139], [18, -146], [11, -148], [6, -144.5], [3, -144], [0, -144], [-4, -142.6], [-12, -142.2], [-15.8, -146.5], [-12, -153], [-9, -156], [-9, -158],
  [-9, -161], [-13, -165], [-12, -169.2], [-6, -169.7], [-2, -168.6], [1, -168], [4, -168], [8, -164], [14, -166], [14, -172], [10, -176], [10, -178],
  [10, -181], [13.4, -184.5], [13, -190], [11, -191.65], [6.4, -191.65], [3.4, -189.4], [0, -188], [-3, -188], [-8, -185], [-16, -186], [-19, -192], [-14, -197], [-12, -199], [-12, -200],
  [-12, -203], [-18, -208], [-18, -218], [-10, -221], [-3, -217], [0, -213.5], [2, -213], [5, -213.6], [10, -214], [15, -214], [18.4, -214]];

const tex = (w, h, draw, rx = 1, ry = 1) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const std = (color, rough = .9, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: rough, ...o });
// painted surface pictures from tex/ (colour a_*.jpg and relief n_*.jpg, made by tools/gen_tex.py)
THREE.Cache.enabled = true; const loader = new THREE.TextureLoader();
export const img = (file, rx = 1, ry = 1, srgb = false) => { const t = loader.load('tex/' + file + '.jpg'); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
export const mat = (name, rx = 1, ry = 1, rough = .8, o = {}) => new THREE.MeshStandardMaterial({ map: img('a_' + name, rx, ry, true), normalMap: img('n_' + name, rx, ry), roughness: rough, ...o });
const glow = (hex, k = 1.6) => new THREE.MeshBasicMaterial({ color: new THREE.Color(hex).multiplyScalar(k) });
const faceTo = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
const rnd = (a, b) => a + Math.random() * (b - a);

class Zone {
  constructor(i) { Object.assign(this, ZONES[i]); this.i = i; this.group = new THREE.Group(); this.L = new LightField(); this.M = makeKit();
    this.infl = []; this.lights = []; this.obst = []; this.anim = []; this.fades = []; this._seen = new Set(); this.on = 0; this.entered = false; this.outdoor = !!ZONES[i].outdoor; }
  light(x, y, z, hex, intensity, dist, fn) { const l = { pos: new THREE.Vector3(x, y, z), color: new THREE.Color(hex), intensity, dist, fn, k: 1 }; this.lights.push(l); return l; }
  add(o) { this.group.add(o); return o; }
  infla(kind, h, o) { const f = new Inflatable(kind, h, this.M, o); this.group.add(f.root); this.infl.push(f); this.obst.push([o.x, o.z, f.radius * .85]); this.fade(f.glowDisc); return f; }
  fade(obj) { const add = (m) => { if (this._seen.has(m)) return; this._seen.add(m); this.fades.push(m.isMeshBasicMaterial ? { m, c: m.color.clone() } : { m, e: m.emissiveIntensity }); };
    if (obj.isMaterial) add(obj); else obj.traverse(o => { if (o.material && !o.material.isShaderMaterial) add(o.material); }); return obj; }
  setOn(k) { this.on = k; this.uOn.value = k; if (this.extraOn) for (const u of this.extraOn) u.value = k; if (this.mega) this.mega.uOn.value = k; const e = Math.min(1, k * 1.4); this.M.setGlow(e);
    for (const f of this.fades) { if (f.c) f.m.color.copy(f.c).multiplyScalar(e); else if (f.env) f.m.envMapIntensity = f.env * e; else f.m.emissiveIntensity = f.e * e; } }
  fadeEnv(m) { this.fades.push({ m, env: m.envMapIntensity }); return m; }
  finish(mirror = false) { const b = this.L.build({ mirror }); this.group.add(b.mesh); if (b.mirror) this.group.add(b.mirror); if (b.wire) this.group.add(b.wire); this.uOn = b.on; this.bulbs = this.L.count * (mirror ? 2 : 1); }
}

export function buildWorld(scene) {
  const zones = ZONES.map((_, i) => new Zone(i)); const [yard, tunnel, hall, candy, grotto, shop, stars, finale] = zones;
  const common = new THREE.Group(); scene.add(common); for (const z of zones) scene.add(z.group);
  const T = .15;

  // ---------- shared textures ----------
  const snowTex = tex(256, 256, (x) => { x.fillStyle = '#dfe7f3'; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 2600; i++) { const v = 205 + Math.random() * 50 | 0; x.fillStyle = `rgba(${v},${v + 3},${v + 8},.5)`; x.fillRect(Math.random() * 256, Math.random() * 256, 1 + Math.random() * 3, 1 + Math.random() * 3); } }, 1 / 6, 1 / 6);
  const sidingTex = tex(64, 64, (x) => { x.fillStyle = '#56606e'; x.fillRect(0, 0, 64, 64); x.fillStyle = '#3d4653'; x.fillRect(0, 56, 64, 8); x.fillStyle = '#687382'; x.fillRect(0, 0, 64, 3); }, .25, 3.2);
  const plankTex = (a, b) => tex(256, 256, (x) => { for (let i = 0; i < 8; i++) { const v = Math.random(); x.fillStyle = v > .5 ? a : b; x.fillRect(i * 32, 0, 32, 256); x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(i * 32, 0, 2, 256);
    for (let k = 0; k < 14; k++) { x.fillStyle = 'rgba(0,0,0,.07)'; x.fillRect(i * 32 + Math.random() * 30, 0, 1, 256); } x.fillStyle = 'rgba(0,0,0,.4)'; x.fillRect(i * 32, Math.random() * 256, 32, 2); } });
  const brickTex = tex(128, 128, (x) => { x.fillStyle = '#2a1512'; x.fillRect(0, 0, 128, 128); for (let r = 0; r < 8; r++) for (let c = -1; c < 4; c++) { const v = 110 + Math.random() * 50 | 0; x.fillStyle = `rgb(${v},${v * .38 | 0},${v * .28 | 0})`; x.fillRect(c * 32 + (r % 2 ? 16 : 0) + 1, r * 16 + 1, 30, 14); } }, 2, 2);
  const checkTex = (a, b) => tex(128, 128, (x) => { x.fillStyle = a; x.fillRect(0, 0, 128, 128); x.fillStyle = b; x.fillRect(0, 0, 64, 64); x.fillRect(64, 64, 64, 64); });
  const windowTex = tex(128, 160, (x) => { const g = x.createLinearGradient(0, 0, 0, 160); g.addColorStop(0, '#ffe2a0'); g.addColorStop(1, '#ff9a3c'); x.fillStyle = g; x.fillRect(0, 0, 128, 160);
    x.fillStyle = 'rgba(150,30,30,.75)'; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(46, 60, 0, 160); x.fill(); x.beginPath(); x.moveTo(128, 0); x.quadraticCurveTo(82, 60, 128, 160); x.fill();
    x.fillStyle = '#1b6b34'; x.beginPath(); x.moveTo(64, 70); x.lineTo(86, 136); x.lineTo(42, 136); x.fill(); x.fillStyle = '#20232b'; x.fillRect(60, 0, 8, 160); x.fillRect(0, 76, 128, 8); x.strokeStyle = '#20232b'; x.lineWidth = 10; x.strokeRect(0, 0, 128, 160); });

  const groutN = (rx, ry) => bumpTex(128, (x) => { x.fillStyle = '#b0b0b0'; x.fillRect(0, 0, 128, 128); x.fillStyle = '#202020'; for (const v of [0, 64]) { x.fillRect(v, 0, 2, 128); x.fillRect(0, v, 128, 2); } }, 2.5, rx, ry);
  const drapeTex = tex(256, 64, (x) => { for (let i = 0; i < 8; i++) { const g = x.createLinearGradient(i * 32, 0, i * 32 + 32, 0); g.addColorStop(0, '#16030a'); g.addColorStop(.45, '#6a0f1c'); g.addColorStop(.6, '#7c1424'); g.addColorStop(1, '#16030a'); x.fillStyle = g; x.fillRect(i * 32, 0, 32, 64); } x.fillStyle = '#b8892c'; x.fillRect(0, 0, 256, 3); }, 9, 1);
  const candyWallTex = tex(128, 128, (x) => { x.fillStyle = '#3a0e2a'; x.fillRect(0, 0, 128, 128); x.fillStyle = '#6c1f4c'; x.fillRect(0, 0, 44, 128); x.fillStyle = '#e8a8c8'; x.fillRect(44, 0, 5, 128); x.fillRect(123, 0, 5, 128); x.fillStyle = '#8a2a60'; for (let i = 0; i < 5; i++) { x.beginPath(); x.arc(86, 14 + i * 26, 7, 0, 7); x.fill(); } }, 9, 3);
  const iceTex = tex(256, 256, (x) => { x.fillStyle = '#0a2238'; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 60; i++) { x.strokeStyle = `rgba(${120 + Math.random() * 100 | 0},${190 + Math.random() * 60 | 0},255,${.08 + Math.random() * .25})`; x.lineWidth = 1 + Math.random() * 2; x.beginPath(); let px = Math.random() * 256, py = Math.random() * 256; x.moveTo(px, py); for (let k = 0; k < 4; k++) { px += (Math.random() - .5) * 90; py += (Math.random() - .5) * 90; x.lineTo(px, py); } x.stroke(); }
    for (let i = 0; i < 400; i++) { x.fillStyle = `rgba(200,235,255,${Math.random() * .3})`; x.fillRect(Math.random() * 256, Math.random() * 256, 2, 2); } }, 4, 1.5);

  // ---------- sky, moon, ground ----------
  const sky = new THREE.Mesh(new THREE.SphereGeometry(450, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { uTime: G.uTime },
    vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float uTime; varying vec3 vP; void main(){ vec3 d = normalize(vP); float h = d.y; vec3 c = mix(vec3(.030,.045,.095), vec3(.004,.006,.02), smoothstep(-.05,.7,h));
      float az = atan(d.x, -d.z), band = smoothstep(.06,.26,h) * smoothstep(.8,.3,h);          // slow northern lights
      float w = sin(az * 2.6 + uTime * .05 + sin(az * 6. + uTime * .09) * .7) * .5 + .5, rays = .55 + .45 * sin(az * 70. + uTime * .35 + sin(h * 9.) * 2.);
      c += mix(vec3(.04,.85,.42), vec3(.55,.18,.9), smoothstep(.25,.7,h)) * band * w * w * w * rays * .16; gl_FragColor = vec4(c, 1.); }` }));
  common.add(sky);
  { const n = 2600, p = new Float32Array(n * 3), c = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const u = Math.random() * .97 + .03, a = Math.random() * 6.283, s = Math.sqrt(1 - u * u), b = .3 + Math.random() ** 3 * .8;
      p.set([Math.cos(a) * s * 420, u * 420, Math.sin(a) * s * 420], i * 3); c.set([b, b, b * (1 + Math.random() * .25)], i * 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('color', new THREE.BufferAttribute(c, 3));
    common.add(new THREE.Points(g, new THREE.PointsMaterial({ size: 2.2, sizeAttenuation: false, vertexColors: true, fog: false, depthWrite: false })));
    const moonTex = tex(256, 256, (x) => { const g = x.createRadialGradient(110, 100, 10, 128, 128, 128); g.addColorStop(0, '#f6f3e6'); g.addColorStop(.8, '#d8d4c4'); g.addColorStop(1, '#a8a498'); x.fillStyle = g; x.beginPath(); x.arc(128, 128, 126, 0, 7); x.fill();
      for (const [mx, my, r, a] of [[90, 80, 34, .22], [140, 70, 26, .18], [160, 120, 40, .2], [100, 150, 30, .16], [70, 120, 18, .2], [150, 180, 22, .14], [190, 90, 14, .18]]) { const m = x.createRadialGradient(mx, my, 0, mx, my, r); m.addColorStop(0, `rgba(70,74,84,${a})`); m.addColorStop(1, 'rgba(70,74,84,0)'); x.fillStyle = m; x.fillRect(0, 0, 256, 256); } });
    const moon = new THREE.Mesh(new THREE.CircleGeometry(11, 48), new THREE.MeshBasicMaterial({ map: moonTex, color: new THREE.Color(1.05, 1.05, 1.0), fog: false, transparent: true })); moon.position.set(261, 230, 235); moon.lookAt(0, 0, 0); common.add(moon);
    const halo = new THREE.Mesh(new THREE.CircleGeometry(60, 48), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec2 vUv; void main(){ float d = length(vUv - .5) * 2.; gl_FragColor = vec4(vec3(.5, .6, .85) * pow(max(0., 1. - d), 3.) * .22, 1.); }' })); halo.position.copy(moon.position).multiplyScalar(1.01); halo.lookAt(0, 0, 0); common.add(halo); }
  const snowMat = mat('snow', 1 / 8, 1 / 8, .88, { color: 0xdde6f4, normalScale: new THREE.Vector2(1.4, 1.4) });
  snowMat.onBeforeCompile = (s) => {            // ice crystals that catch the light as you move
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vGP;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vGP = (modelMatrix * vec4(transformed, 1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vGP;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n vec3 gC = floor(vGP * 130.); float gH = fract(sin(dot(gC, vec3(12.9898, 78.233, 37.719))) * 43758.5453), gA = fract(gH * 17.31) * 6.2832; vec3 gV = normalize(cameraPosition - vGP); float gD = distance(cameraPosition, vGP);\n totalEmissiveRadiance += vec3(.85, .92, 1.) * step(.9925, gH) * pow(max(0., sin(dot(gV, vec3(cos(gA), .6, sin(gA))) * 55. + gH * 40.)), 10.) * smoothstep(16., 2., gD) * 1.1;'); };
  snowMat.customProgramCacheKey = () => 'snowglint';
  { // the snowfield, laid as tiles round every indoor floor (rooms that share a wall would break a cut-out shape)
    const cut = [[-22, 32, -82, -4], [-13, 13, -4, 0], ...RECTS.slice(10).filter(r => r[4]).map(r => r.slice(0, 4))];
    const xs = [...new Set([-260, 260, ...cut.flatMap(r => [r[0], r[1]])])].sort((a, b) => a - b), zs = [...new Set([-260, 260, ...cut.flatMap(r => [r[2], r[3]])])].sort((a, b) => a - b), pos = [], uv = [], nor = [];
    for (let a = 0; a < xs.length - 1; a++) for (let b = 0; b < zs.length - 1; b++) { const x0 = xs[a], x1 = xs[a + 1], z0 = zs[b], z1 = zs[b + 1], mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
      if (cut.some(r => mx > r[0] && mx < r[1] && mz > r[2] && mz < r[3])) continue;
      for (const [x, z] of [[x0, z0], [x0, z1], [x1, z1], [x0, z0], [x1, z1], [x1, z0]]) { pos.push(x, 0, z); uv.push(x, -z); nor.push(0, 1, 0); } }
    const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); gg.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); gg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    const g = new THREE.Mesh(gg, snowMat); common.add(g); }
  const pathMat = mat('stone', 1 / 3.4, 1 / 3.4, .36, { normalScale: new THREE.Vector2(1.2, 1.2) });      // swept flagstones, still wet
  for (const [x, z, w, d] of [[0, 13, 3.4, 26], [-3, -98, 3.4, 32]]) { const pg = new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), uv = pg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w, uv.getY(i) * d); const m = new THREE.Mesh(pg, pathMat); m.position.set(x, .012, z); common.add(m); }

  // ---------- generic room shell ----------
  const box = (g, mat, x0, x1, y0, y1, z0, z1) => { if (x1 - x0 < .01 || y1 - y0 < .01 || z1 - z0 < .01) return; return P(g, BOX, mat, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, x1 - x0, y1 - y0, z1 - z0); };
  const wallLine = (g, mat, axis, at, inward, a0, a1, h) => {
    const cuts = DOORS.filter(d => d.axis === axis && Math.abs(d.at - at) < .01 && d.c > a0 && d.c < a1).sort((p, q) => p.c - q.c);
    const seg = (u0, u1, y0, y1) => { const t0 = Math.min(at, at + inward * T), t1 = Math.max(at, at + inward * T); axis === 'z' ? box(g, mat, u0, u1, y0, y1, t0, t1) : box(g, mat, t0, t1, y0, y1, u0, u1); };
    let cur = a0; for (const d of cuts) { seg(cur, d.c - d.w / 2, 0, h); seg(d.c - d.w / 2, d.c + d.w / 2, d.h, h); cur = d.c + d.w / 2; } seg(cur, a1, 0, h);
  };
  const room = (zone, ri, wallMat, floorMat, ceilMat, mirror = false) => {
    const [x0, x1, z0, z1, h] = RECTS[ri], g = zone.group, w = x1 - x0, d = z1 - z0;
    wallLine(g, wallMat, 'z', z1, -1, x0, x1, h); wallLine(g, wallMat, 'z', z0, 1, x0, x1, h); wallLine(g, wallMat, 'x', x0, 1, z0, z1, h); wallLine(g, wallMat, 'x', x1, -1, z0, z1, h);
    const f = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), floorMat); f.position.set((x0 + x1) / 2, 0, (z0 + z1) / 2); g.add(f);
    const c = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(Math.PI / 2), ceilMat); c.position.set((x0 + x1) / 2, h, (z0 + z1) / 2); g.add(c);
    if (mirror) { const pit = new THREE.Mesh(BOX, new THREE.MeshBasicMaterial({ color: 0x000000, side: THREE.BackSide })); pit.scale.set(w, 12, d); pit.position.set((x0 + x1) / 2, -6.02, (z0 + z1) / 2); g.add(pit); }
  };
  const black = std(0x030304, 1), glass = (hex) => new THREE.MeshStandardMaterial({ color: hex, transparent: true, opacity: .5, roughness: .12, metalness: .3 });
  const sign = (zone, text, color, w, x, y, z, ry, o = {}) => { const s = neonSign(text, { color, w, ...o }); s.position.set(x, y, z); s.rotation.y = ry; zone.add(s); zone.fade(s); return s; };

  // =====================================================================================
  // 0 — THE FRONT YARD
  // =====================================================================================
  {
    const Z = yard, L = Z.L, g = Z.group, siding = mat('siding', .5, .5, .7), dark = mat('siding', 4, 4, .8, { color: 0x6a707c });
    const s = new THREE.Shape(); s.moveTo(-13, 0); s.lineTo(13, 0); s.lineTo(13, 8); s.lineTo(0, 11.8); s.lineTo(-13, 8); s.closePath();
    const dh = new THREE.Path(); dh.moveTo(-1.5, 0); dh.lineTo(1.5, 0); dh.lineTo(1.5, 3.4); dh.lineTo(-1.5, 3.4); dh.closePath(); s.holes.push(dh);
    const front = new THREE.Mesh(new THREE.ShapeGeometry(s), siding); front.position.z = .02; g.add(front);
    for (const sg of [-1, 1]) { box(g, dark, sg > 0 ? 13 : -22, sg > 0 ? 32 : -13, 0, 8, -4.3, -4); box(g, dark, sg * 13 - .15, sg * 13 + .15, 0, 8, -4, .02); box(g, dark, sg > 0 ? 32 : -22.3, sg > 0 ? 32.3 : -22, 0, 8, -82, -4);
      const fas = P(g, BOX, std(0xeef3fa, .9), sg * 6.6, 9.98, .25, 13.9, .28, .7, 0, 0, sg * -Math.atan2(3.8, 13)); fas.material.emissive = new THREE.Color(0x1a2233); }
    P(g, BOX, snowy(mat('brick', 1, 2.4, .9), .9), 7.4, 10.6, -1.2, 1.3, 3.2, 1.3); P(g, BOX, std(0xeef3fa, .9), 7.4, 12.25, -1.2, 1.5, .18, 1.5);
    ring(L, 7.4, 12.4, -1.2, .95, 26, PAL.redgreen, { size: .05, delay: .88 });
    P(g, BOX, std(0x3a1414, .6), 0, 3.52, .1, 3.5, .24, .3); for (const sg of [-1, 1]) P(g, BOX, std(0xf2f4f8, .6), sg * 1.66, 1.7, .12, .3, 3.4, .3);
    // windows + their light frames
    const winMat = new THREE.MeshBasicMaterial({ map: windowTex, color: new THREE.Color(1.02, .98, .9) }); Z.fade(winMat);
    for (const [x, y, w, h] of [[-5.2, 2.3, 1.9, 2.4], [5.2, 2.3, 1.9, 2.4], [-9.8, 2.3, 1.9, 2.4], [9.8, 2.3, 1.9, 2.4], [-5.2, 6, 1.7, 1.9], [5.2, 6, 1.7, 1.9], [-9.8, 6, 1.7, 1.9], [9.8, 6, 1.7, 1.9]]) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), winMat); m.position.set(x, y, .05); g.add(m);
      const a = x - w / 2 - .12, b = x + w / 2 + .12, c = y - h / 2 - .12, d = y + h / 2 + .12;
      strPath(L, [[a, c, .1], [b, c, .1], [b, d, .1], [a, d, .1], [a, c, .1]], .13, y > 4 ? PAL.redgreen : PAL.multi, { size: .032, delay0: .5, delay1: .62 }); }
    // roofline, icicles, corners, door
    const roof = [[-13.6, 7.86, .45], [0, 11.85, .45], [13.6, 7.86, .45]];
    strPath(L, roof, .2, PAL.multi, { size: .055, delay0: .62, delay1: .9, mode: MODE.alt, speed: .6 });
    icicles(L, roof[0], roof[1], 74, .3, 1.25, PAL.white, { mode: MODE.drip, period: 9, speed: .7, delay0: .66, delay1: .78 }); icicles(L, roof[1], roof[2], 74, .3, 1.25, PAL.white, { mode: MODE.drip, period: 9, speed: .7, delay0: .78, delay1: .9 });
    for (const sg of [-1, 1]) { strPath(L, [[sg * 12.9, 0, .14], [sg * 12.9, 7.9, .14]], .14, PAL.warm, { size: .03, delay0: .4, delay1: .6 });
      strPath(L, [[sg * 13.2, 7.7, -3.7], [sg > 0 ? 31.6 : -21.6, 7.7, -3.7]], .22, PAL.warm, { size: .045, delay0: .7, delay1: .9 });
      icicles(L, [sg * 13.2, 7.6, -3.7], [sg > 0 ? 31.6 : -21.6, 7.6, -3.7], sg > 0 ? 60 : 30, .3, 1, PAL.ice, { mode: MODE.drip, period: 8, speed: .6, delay0: .7, delay1: .9 }); }
    arch(L, 0, 0, .3, 4.0, 4.05, 90, PAL.redgreen, { size: .04, mode: MODE.chase, period: 10, delay0: .3, delay1: .5 }); arch(L, 0, 0, .34, 4.3, 4.25, 70, PAL.warm, { size: .028, mode: MODE.twinkle, delay0: .3, delay1: .5 });
    // big wreath in the gable
    P(g, TOR(1.05, .26), std(0x134a25, .95), 0, 9.5, .25); P(g, SPH, Z.fade(std(0xd81222, .5, { emissive: 0xd81222, emissiveIntensity: .5 })), 0, 8.5, .5, .34, .26, .2);
    for (let i = 0; i < 46; i++) { const a = i / 46 * 6.283; L.add(Math.cos(a) * 1.05, 9.5 + Math.sin(a) * 1.05, .55, PAL.warm[0], { size: .035, mode: MODE.twinkle, delay: .9 }); }
    sign(Z, 'Merry Manor', '#ff3040', 8.4, 0, 4.75, .35, 0);
    // gate
    for (const sg of [-1, 1]) { const c = candyCane(3.6, .5); c.position.set(sg * 2.9, 0, 20); if (sg > 0) c.rotation.y = Math.PI; g.add(c); Z.fade(c); Z.obst.push([sg * 2.9, 20, .3]); }
    sign(Z, 'Enter if you dare…', '#ffd24a', 5.2, 0, 4.25, 20, 0, { sub: '…to be jolly', subColor: '#7dffa0' });
    arch(L, 0, 0, 20.1, 5.9, 3.5, 80, PAL.multi, { size: .04, mode: MODE.chase, period: 16, delay0: 0, delay1: .12 });
    // leaping arches down the path
    for (const sg of [-1, 1]) for (let k = 0; k < 5; k++) arch(L, sg * 2.5, 0, 17 - k * 2.6, 2.4, 1.5, 28, sg < 0 ? PAL.red : PAL.green, { size: .034, mode: MODE.chase, period: 140, idx0: k * 28, rev: true, phase: sg * .25, speed: 1.3, delay0: .05 + k * .05, delay1: .1 + k * .05 }, 'z');
    for (let k = 0; k < 9; k++) for (const sg of [-1, 1]) { const c = candyCane(1.15, .7, k % 2 === 1); c.position.set(sg * 1.95, 0, 3.2 + k * 1.9); c.rotation.y = sg > 0 ? Math.PI : 0; g.add(c); Z.fade(c); }
    // inflatables
    const tgt = [0, 19];
    for (const [k, h, x, z] of [['santa', 4.8, -7, 11], ['snowman', 4.2, 7, 11], ['penguin', 2.6, -10.5, 17.2], ['reindeer', 3.4, 10.5, 17.2], ['gingerbread', 3, -6, 4.6], ['bear', 3, 6, 4.6]]) Z.infla(k, h, { x, z, ry: faceTo(x, z, ...tgt) });
    for (const sg of [-1, 1]) Z.infla('nutcracker', 3.5, { x: sg * 2.95, z: 1.35, ry: 0 });
    // trees
    for (const [x, z, h, pal] of [[-12.4, 6.2, 6.2, PAL.multi], [12.4, 6.2, 6.2, PAL.multi], [-12.6, 22.6, 5, PAL.warm], [12.6, 22.6, 5, PAL.ice]]) { const t = evergreen(h); t.position.set(x, 0, z); g.add(t); Z.obst.push([x, z, h * .16]);
      for (let i = 0; i < h * 60; i++) { const f = i / (h * 60), y = h * (.16 + f * .82), a = f * 6.283 * h * 1.6; L.add(x + Math.cos(a) * (treeR(h, y) + .05), y, z + Math.sin(a) * (treeR(h, y) + .05), pal[i % pal.length], { size: .034, mode: i % 7 ? 0 : 1, delay: .15 + f * .5 }); }
      const st = new THREE.Mesh(starShape(h * .07), glow(0xffd24a, 1.7)); st.position.set(x, h + h * .04, z); g.add(st); Z.fade(st); Z.anim.push((dt, t2) => st.rotation.y = t2 * .8); }
    g.add(bareTree(L, -10.8, 12.4, 5.4, PAL.warm, { delay: .3 })); g.add(bareTree(L, 10.8, 12.4, 5.4, PAL.ice, { delay: .35 })); Z.obst.push([-10.8, 12.4, .35], [10.8, 12.4, .35]);
    for (let i = 0; i < 16; i++) { const sd = i < 10 ? (i % 2 ? 1 : -1) : 0, x = sd ? sd * rnd(17.5, 20) : rnd(-18, 18), z = sd ? 1 + (i >> 1) * 5.4 : rnd(29.5, 32), t = evergreen(rnd(7.5, 11)); t.position.set(x, 0, z); common.add(t); }
    // bushes with net lights
    const bush = snowy(std(0x10331c, 1), 1); [[-4.2, PAL.red], [-6.9, PAL.green], [-8.4, PAL.blue], [-11.2, PAL.gold], [4.2, PAL.green], [6.9, PAL.red], [8.4, PAL.gold], [11.2, PAL.blue]].forEach(([x, pal], i) => {
      P(g, SPH, bush, x, .35, 1.25, .95, .8, .8); dome(L, x, .35, 1.25, 1.0, 130, pal, { size: .026, mode: i % 2 ? 1 : 0, delay: .2 + i * .03 }); });
    // gift-box light sculptures
    [[-4.1, 8.2, 1.1, PAL.red], [-5.1, 7.3, .7, PAL.gold], [4.2, 8, .9, PAL.green], [5.2, 7, 1.3, PAL.blue], [4.6, 9.4, .6, PAL.pink]].forEach(([x, z, s, pal], i) => { boxFrame(L, x, .02, z, s, s, s, .09, pal, { size: .026, delay: .25 + i * .04 });
      strPath(L, [[x - s / 2, s, z], [x + s / 2, s, z]], .09, PAL.white, { size: .026 }); strPath(L, [[x, s, z - s / 2], [x, s, z + s / 2]], .09, PAL.white, { size: .026 }); });
    // fence of swag lights
    const posts = []; for (let z = 1; z <= 25.6; z += 3.075) { posts.push([-14.6, z], [14.6, z]); } for (let x = -11.6; x <= -2.5; x += 3) { posts.push([x, 25.6], [-x, 25.6]); }
    const post = std(0xf2f4f8, .7); for (const [x, z] of posts) { P(g, CYL, post, x, .75, z, .06, 1.5, .06); L.add(x, 1.58, z, 0xffd24a, { size: .07, delay: .1 }); }
    for (const sg of [-1, 1]) { for (let z = 1; z < 25; z += 3.075) strSag(L, [sg * 14.6, 1.45, z], [sg * 14.6, 1.45, z + 3.075], 16, .3, PAL.warm, { size: .03, delay0: .1, delay1: .2 });
      for (let x = 2.6; x < 14; x += 3) strSag(L, [sg * x, 1.45, 25.6], [sg * Math.min(14.6, x + 3), 1.45, 25.6], 16, .3, PAL.warm, { size: .03, delay: .1 }); }
    for (let i = 0; i < 14; i++) { const x = rnd(-14, 14), z = rnd(2, 25); if (Math.abs(x) < 3.4) continue; P(g, SPH, snowMat, x, -.1, z, rnd(.8, 1.8), rnd(.25, .5), rnd(.8, 1.6)); }
    Z.light(0, 2.6, 3.2, 0xffb070, 2.2, 14); Z.light(-4.5, 2.4, 14.5, 0xff5040, 2.2, 14); Z.light(4.5, 2.4, 14.5, 0x9fc4ff, 2.2, 14); Z.light(0, 2.4, 15, 0xffd28a, 1.3, 14); Z.light(-8, 2.2, 20.5, 0x6fa8ff, 1.5, 11); Z.light(8, 2.2, 20.5, 0xffb45a, 1.5, 11);
  }

  // =====================================================================================
  // 1 — TUNNEL OF LIGHTS
  // =====================================================================================
  {
    const Z = tunnel, L = Z.L; room(Z, 1, black, glass(0x05060a), black, true);
    const N = 46; for (let i = 0; i < N; i++) arch(L, 0, .04, -.5 - i * (15 / (N - 1)), 3.75, 3.6, 44, PAL.white, { size: .034, mode: MODE.rainbow, idxFixed: i, period: N, delay0: i / N * .88, delay1: i / N * .88 });
    for (let i = 0; i < 260; i++) { const a = Math.random() * Math.PI; L.add(-Math.cos(a) * 1.95, .04 + Math.sin(a) * 3.75, -rnd(.4, 15.6), 0xffffff, { size: .022, mode: MODE.twinkle, delay: Math.random() * .9 }); }
    sign(Z, 'The Blow-Up Ballroom', '#ff3344', 3.1, 0, 3.82, -15.8, 0, { k: 1.25 });
    const hue = new THREE.Color(); for (const [z, i] of [[-3, 8], [-8, 23], [-13, 38]]) Z.light(0, 2.6, z, 0xffffff, 1.5, 9, (l, t, calm) => l.color.copy(hue.setHSL(((i / N - t * .12 * (calm ? .3 : 1)) % 1 + 1) % 1, 1, .55)));
  }

  // =====================================================================================
  // 2 — THE BLOW-UP BALLROOM
  // =====================================================================================
  {
    const Z = hall, L = Z.L, g = Z.group, cx = 0, cz = -26;
    room(Z, 2, mat('velvet', 2.5, 1, .85), mat('wood_stage', 5, 5, .2, { color: 0x9a7458 }), black);
    for (let i = 0; i < 20; i++) { const a = i / 20 * 6.283, ex = THREE.MathUtils.clamp(Math.cos(a) * 14, -9.6, 9.6), ez = THREE.MathUtils.clamp(Math.sin(a) * 14, -9.6, 9.6);
      strSag(L, [cx + ex * .07, 6.72, cz + ez * .07], [cx + ex, 5.3, cz + ez], 46, 1.05, PAL.warm, { size: .03, mode: MODE.twinkle, delay0: 0, delay1: .35 }); }
    let k = 0; const drop = (x, z) => { const pal = k % 2 ? PAL.red : PAL.green; for (let j = 0; j < 15; j++) L.add(x, 5.3 - j * .12, z, pal[0], { size: .026, mode: MODE.alt, idx: k, speed: .8, delay: .35 + (k % 40) / 40 * .5 }); k++; };
    for (let u = -9.6; u <= 9.6; u += .48) { drop(u, -16.3); drop(u, -35.7); } for (let u = -35.4; u <= -16.6; u += .48) { drop(-9.7, u); drop(9.7, u); }
    const ball = new THREE.Mesh(new THREE.IcosahedronGeometry(.62, 2), new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 1, roughness: .06, flatShading: true })); ball.position.set(cx, 6.0, cz); g.add(ball); Z.anim.push((dt) => ball.rotation.y += dt * .5);
    P(g, CYL, std(0x4a0d14, .5), cx, .15, cz, 2.1, .3, 2.1); ring(L, cx, .34, cz, 2.12, 70, PAL.gold, { size: .035, mode: MODE.chase, period: 14, delay: .2 });
    const all = [['globe', 3.3, 0, -26, .2], ['santa', 5.7, 0, -33.6, .5], ['snowman', 4.3, -7.6, -20, 1.3], ['reindeer', 4.1, 7.6, -33.2, 1.8], ['bear', 3.7, -8, -27, 2.2], ['gingerbread', 3.7, 7.8, -20.2, 2.6], ['penguin', 2.7, -7.6, -33.4, 3], ['penguin', 2.1, -5.2, -34.5, 3.3], ['elf', 2.9, 4.3, -34.4, 3.6], ['nutcracker', 4.4, 3.6, -18.2, 3.9]];
    Z.hallInfl = all.map(([kind, h, x, z, delay]) => { const f = Z.infla(kind, h, { x, z, ry: kind === 'globe' ? 0 : faceTo(x, z, cx, cz + (z < -30 ? 6 : 0)), inflated: false }); f.d0 = delay; if (kind === 'globe') f.root.position.y = .3; return f; });
    sign(Z, 'Candy Cane Lane', '#ff6fb0', 3.3, 9.78, 3.6, -26, -Math.PI / 2, { k: 1.25 });
    Z.light(cx, 5.2, cz, 0xffd9a8, 3.2, 24); Z.light(-4.5, 2.6, -22.5, 0xff3a3a, 2, 13); Z.light(4.5, 2.6, -22.5, 0x3aff6a, 1.7, 13); Z.light(-4.5, 2.6, -30.2, 0x4a7dff, 2, 13); Z.light(4.5, 2.6, -30.2, 0xff4ad0, 2, 13);
  }

  // =====================================================================================
  // 3 — CANDY CANE LANE
  // =====================================================================================
  {
    const Z = candy, L = Z.L, g = Z.group, wall = std(0xffffff, .85, { map: candyWallTex });
    const fl = std(0xffffff, .18, { map: checkTex('#ffd3e6', '#ff8fbe'), normalMap: groutN(2, 2) }); room(Z, 3, wall, fl, black);
    const fl2 = std(0xffffff, .18, { map: checkTex('#ffd3e6', '#ff8fbe'), normalMap: groutN(6, 13) }); fl2.map.repeat.set(6, 13); room(Z, 4, wall, fl2, black); fl.map.repeat.set(2, 2);
    for (const z of [-27.7, -24.3]) strPath(L, [[10.2, 3.5, z], [13.8, 3.5, z]], .1, PAL.candy, { size: .03, mode: MODE.chase, period: 8, delay0: 0, delay1: .15 });
    for (let i = 0; i < 6; i++) { const z = -29.5 - i * 2.9; for (const sg of [-1, 1]) { const c = candyCane(4.3, .6, false); c.position.set(20 + sg * 2.55, 0, z); if (sg > 0) c.rotation.y = Math.PI; g.add(c); Z.fade(c); Z.obst.push([20 + sg * 2.55, z, .3]); } }
    [[15, -30.5, 3.6, .8], [25, -32, 4.4, .95], [15, -35, 4.6, 1], [25, -37, 3.4, .75], [15, -40, 3.8, .85], [25, -42, 4.6, 1], [15.2, -44.4, 3, .7]].forEach(([x, z, h, r], i) => { const l = lollipop(h, r, i); l.position.set(x, 0, z); l.rotation.y = x < 20 ? Math.PI / 2 : -Math.PI / 2; g.add(l); Z.fade(l); Z.obst.push([x, z, .25]); Z.anim.push((dt) => l.userData.disc.rotation.z += dt * (i % 2 ? .5 : -.5)); });
    const gum = [0xff2a3a, 0x22d05a, 0xffc22a, 0x3a8cff, 0xff5ac0, 0xa04cff];
    for (let i = 0; i < 30; i++) { const left = i % 2, x = left ? rnd(14.6, 16.6) : rnd(23.4, 25.4), z = rnd(-45.3, -28.5), r = rnd(.2, .42), d = gumdrop(r, gum[i % 6]); d.position.set(x, 0, z); g.add(d); Z.fade(d); }
    for (let i = 0; i < 8; i++) for (const sg of [-1, 1]) { const p = peppermint(.62, i + (sg > 0 ? 1 : 0)); p.position.set(20 + sg * 5.8, i % 2 ? 4.3 : 2.3, -29 - i * 2.2); p.rotation.y = Math.PI / 2; g.add(p); Z.fade(p); }
    for (let z = -45.4, i = 0; z < -20.5; z += 1.2, i++) strSag(L, [14.3, 5.75, z], [25.7, 5.75, z + (i % 2 ? .9 : -.9)], 42, 1, PAL.pink, { size: .03, mode: i % 3 ? 0 : 1, delay0: .1 + i * .03, delay1: .2 + i * .03 });
    // gingerbread house in the south nook
    const gb = std(0x9a5a2a, .8, { emissive: 0x4a2a10, emissiveIntensity: .5 }), ic = std(0xffffff, .5, { emissive: 0xffffff, emissiveIntensity: .14 }); Z.fade(gb); Z.fade(ic);
    P(g, BOX, gb, 20, 1.15, -21.5, 3.6, 2.3, 2.2); for (const sg of [-1, 1]) P(g, BOX, ic, 20 + sg * 1.05, 3.02, -21.5, 2.7, .22, 2.6, 0, 0, sg * -.72);
    P(g, BOX, std(0x5a2a12, .7), 20, .8, -22.62, .8, 1.6, .06); for (const sg of [-1, 1]) { P(g, BOX, Z.fade(glow(0xffc864, 1.5)), 20 + sg * 1.15, 1.4, -22.62, .6, .6, .05); const p = peppermint(.3, sg > 0 ? 1 : 0); p.position.set(20 + sg * 1.15, 2.05, -22.64); g.add(p); Z.fade(p); }
    for (const sg of [-1, 1]) { strPath(L, [[20 + sg * 2.15, 2.24, -22.85], [20, 3.95, -22.85]], .09, PAL.candy, { size: .03, delay: .5 }); icicles(L, [20 + sg * 2.15, 2.2, -22.85], [20, 3.9, -22.85], 22, .15, .5, PAL.white, { mode: MODE.drip, period: 5, delay: .6 }); }
    for (let i = 0; i < 7; i++) { const d = gumdrop(.16, gum[i % 6]); d.position.set(18.5 + i * .5, 0, -22.95 - (i % 2) * .18); g.add(d); Z.fade(d); }
    Z.obst.push([20, -21.6, 2.2]);
    Z.infla('gingerbread', 3.1, { x: 16.2, z: -21.8, ry: faceTo(16.2, -21.8, 19, -27) }); Z.infla('gingerbread', 2.4, { x: 23.9, z: -22, ry: faceTo(23.9, -22, 20, -27) });
    sign(Z, 'The Frozen Grotto', '#66ccff', 3.6, 20, 3.9, -45.8, 0, { k: 1.25 });
    Z.light(20, 4.4, -27, 0xff8ac8, 2.4, 14); Z.light(20, 4.4, -35.5, 0xffe0ee, 2.2, 14); Z.light(20, 4.4, -43, 0xff4a6a, 2, 13); Z.light(20, 2.4, -24.6, 0xffc27a, 1.2, 9); Z.light(12, 2.6, -26, 0xff9ad0, 1.2, 8);
  }

  // =====================================================================================
  // 4 — THE FROZEN GROTTO
  // =====================================================================================
  {
    const Z = grotto, L = Z.L, g = Z.group, cx = 20, cz = -56; room(Z, 5, mat('ice', 4, 1.5, .25, { metalness: .1 }), glass(0x04101e), black, true);
    for (let z = -65.4; z <= -46.5; z += .95) icicles(L, [10.5, 6.92, z + rnd(-.2, .2)], [29.5, 6.92, z + rnd(-.2, .2)], 20, .9, 3.5, PAL.ice, { mode: MODE.drip, period: 26, speed: .55, size: .023, delay0: 0, delay1: .8 });
    const ice = new THREE.MeshPhysicalMaterial({ color: 0x9fd8ff, emissive: 0x1f6fff, emissiveIntensity: .4, roughness: .08, metalness: .1, flatShading: true, transparent: true, opacity: .88, clearcoat: 1 }); Z.fade(ice);
    const crystalGeo = new THREE.ConeGeometry(1, 1, 6);
    [[11.2, -47.2], [28.8, -47.4], [28.6, -57], [28.8, -64.8], [20.5, -65], [11.2, -60.8], [17, -47], [24, -47.2], [11.4, -64.6]].forEach(([x, z], i) => { for (let j = 0; j < 6; j++) { const h = rnd(1, 3.4) * (j ? .7 : 1.1), r = h * rnd(.14, .2);
      P(g, crystalGeo, ice, x + rnd(-.7, .7), h / 2 - .05, z + rnd(-.7, .7), r, h, r, rnd(-.3, .3), rnd(0, 6), rnd(-.3, .3)); } Z.obst.push([x, z, 1.1]); Z.add(Z.fade(groundGlow(0x3f9cff, 5, .3))).position.set(x, .03, z); });
    // giant slow-turning snowflake of lights in the middle of the room
    const F = new LightField(), fl = new THREE.Group(); fl.position.set(cx, 0, cz);
    for (let a = 0; a < 6; a++) { const an = a / 6 * 6.283, dx = Math.cos(an), dy = Math.sin(an); for (let j = 1; j <= 30; j++) F.add(dx * j * .075, 3.7 + dy * j * .075, 0, j % 4 ? 0xbfe9ff : 0xffffff, { size: .036, mode: MODE.chase, idx: j, period: 30, speed: .5, delay: j / 30 * .7 });
      for (const f of [.45, .72]) for (const s of [-1, 1]) { const bn = an + s * 1.0; for (let j = 1; j <= 8 - (f > .6 ? 3 : 0); j++) F.add(dx * 2.25 * f + Math.cos(bn) * j * .075, 3.7 + dy * 2.25 * f + Math.sin(bn) * j * .075, 0, 0x66ccff, { size: .03, mode: MODE.twinkle, delay: .6 }); } }
    const fb = F.build({ mirror: true }); fl.add(fb.mesh, fb.mirror); fb.mesh.frustumCulled = false; g.add(fl); Z.extraOn = [fb.on]; Z.anim.push((dt) => fl.rotation.y += dt * .35);
    for (const [x, z, h] of [[14, -55, 3.2], [26, -55.5, 3.2], [17.2, -64, 2.6], [26.3, -53.2, 2.4], [22.6, -64.8, 2.2]]) { spiral(L, x, z, .05, h, h * .32, .02, 7, 150, PAL.ice, { size: .03, mode: MODE.twinkle, delay0: .2, delay1: .6 }); L.add(x, h + .08, z, 0xffffff, { size: .09 }); Z.obst.push([x, z, .7]); }
    // igloo
    const blockTex = tex(128, 64, (x) => { x.fillStyle = '#eef4fb'; x.fillRect(0, 0, 128, 64); x.strokeStyle = '#9fb6d0'; x.lineWidth = 3; for (let r = 0; r < 2; r++) for (let c = -1; c < 3; c++) x.strokeRect(c * 64 + (r ? 32 : 0), r * 32, 64, 32); }, 8, 4);
    const ig = new THREE.Mesh(new THREE.SphereGeometry(2.1, 36, 18, 0, 6.283, 0, Math.PI / 2), std(0xffffff, .8, { map: blockTex, emissive: 0x3a5a8a, emissiveIntensity: .35 })); ig.position.set(26.6, 0, -49.6); g.add(ig); Z.fade(ig.material);
    P(g, SPH, Z.fade(glow(0xffb45a, 1.7)), 25.3, .55, -51.2, .62, .85, .5); Z.obst.push([26.6, -49.6, 2.3]);
    for (const [k, h, x, z] of [['penguin', 2.5, 13.6, -49.4], ['penguin', 2, 15.7, -48.3], ['penguin', 1.6, 12.3, -51.4], ['bear', 4.1, 27, -62.4], ['snowman', 3.1, 12.6, -62.6]]) Z.infla(k, h, { x, z, ry: faceTo(x, z, cx, cz), glow: 0x9fd8ff });
    sign(Z, "Santa's Workshop", '#ffc23a', 3.3, 10.22, 3.6, -56, Math.PI / 2, { k: 1.25 });
    Z.light(cx, 5, cz, 0x7fc4ff, 3.4, 26); Z.light(16.5, 2.6, -51.5, 0x3ae0ff, 1.9, 12); Z.light(23.5, 3, -59.5, 0x5a6aff, 1.9, 13); Z.light(25.2, 1.1, -51.6, 0xffa850, 1.3, 7); Z.light(15, 2.6, -60, 0x9fd8ff, 1.5, 11);
  }

  // =====================================================================================
  // 5 — SANTA'S WORKSHOP
  // =====================================================================================
  {
    const Z = shop, L = Z.L, g = Z.group, wood = mat('wood_dark', 5, 1, .75), floor = mat('wood_floor', 4, 4, .32);
    room(Z, 6, wood, floor, black); room(Z, 7, wood, floor, std(0x120c08, 1));
    for (const z of [-27.7 - 30, -24.3 - 30]) strPath(L, [[6.2, 3.5, z], [9.8, 3.5, z]], .12, PAL.multi, { size: .04, delay0: 0, delay1: .1 });
    const beam = std(0x2a190e, .9); for (let z = -50; z >= -62; z -= 3) { box(g, beam, -12, 6, 5.1, 5.4, z - .15, z + .15); strSag(L, [-11.8, 5.05, z + .2], [5.8, 5.05, z + .2], 80, .5, PAL.multi, { size: .05, delay0: .1, delay1: .5 }); }
    strPath(L, [[-11.7, 4.7, -48.3], [5.7, 4.7, -48.3], [5.7, 4.7, -63.7], [-11.7, 4.7, -63.7], [-11.7, 4.7, -48.3]], .14, PAL.warm, { size: .026, mode: MODE.twinkle, delay0: 0, delay1: .4 });
    // the tree, its ornaments and the toy train
    const tx = -3.5, tz = -56.5, th = 4.7, tree = evergreen(th, false); tree.position.set(tx, 0, tz); g.add(tree); Z.obst.push([tx, tz, 1.5]);
    for (let i = 0; i < 380; i++) { const f = i / 380, y = th * (.16 + f * .82), a = f * 6.283 * 9; L.add(tx + Math.cos(a) * (treeR(th, y) + .05), y, tz + Math.sin(a) * (treeR(th, y) + .05), PAL.multi[i % 5], { size: .034, mode: i % 6 ? 0 : 1, delay: .3 + f * .5 }); }
    for (let i = 0; i < 70; i++) { const y = rnd(.9, th * .92), a = rnd(0, 6.283), r = treeR(th, y) + .02; L.add(tx + Math.cos(a) * r, y, tz + Math.sin(a) * r, [0xffc23a, 0xff2a1a, 0xdfeaff][i % 3], { size: .075, delay: .8 }); }
    const star = new THREE.Mesh(starShape(.34), glow(0xffd24a, 1.7)); star.position.set(tx, th + .2, tz); g.add(star); Z.fade(star); Z.anim.push((dt, t) => star.rotation.y = t);
    const rail = std(0x777f8c, .4, { metalness: .8 }); for (const r of [2.55, 2.85]) P(g, TOR(r, .025), rail, tx, .05, tz, 1, 1, 1, Math.PI / 2);
    const train = []; [[0xc8102e, 1], [0x1c9c4a, 0], [0x2a66ff, 0], [0xf7c531, 0]].forEach(([hex, eng], i) => { const c = new THREE.Group(), m = Z.fade(std(hex, .4, { emissive: hex, emissiveIntensity: .4 }));
      P(c, BOX, m, 0, .32, 0, .34, .3, .62); if (eng) { P(c, CYL, m, 0, .42, .22, .15, .44, .15, Math.PI / 2); P(c, CYL, std(0x17171c, .4), 0, .66, .3, .06, .24, .06); P(c, BOX, m, 0, .58, -.18, .34, .3, .26); P(c, SPH, Z.fade(glow(0xfff0c0, 2)), 0, .42, .46, .06); }
      else P(c, SPH, Z.fade(std([0xffffff, 0xff5aa8, 0x38d8ff][i - 1], .4, { emissive: [0xffffff, 0xff5aa8, 0x38d8ff][i - 1], emissiveIntensity: .5 })), 0, .56, 0, .16);
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) P(c, CYL, std(0x17171c, .4), sx * .19, .13, sz * .18, .09, .05, .09, 0, 0, Math.PI / 2); g.add(c); train.push(c); });
    Z.anim.push((dt, t) => train.forEach((c, i) => { const a = -t * .55 + i * -.29; c.position.set(tx + Math.cos(a) * 2.7, .02, tz + Math.sin(a) * 2.7); c.rotation.y = -a + Math.PI; }));
    for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283 + .3, r = rnd(1.2, 1.9), s = rnd(.35, .7), gf = gift(s, s * rnd(.6, 1), s, [0xc8102e, 0x1c9c4a, 0x2a66ff, 0xa04cff, 0xffffff][i % 5], [0xf7c531, 0xffffff, 0xd81222][i % 3]); gf.position.set(tx + Math.cos(a) * r, 0, tz + Math.sin(a) * r); gf.rotation.y = rnd(0, 3); g.add(gf); Z.fade(gf); }
    // fireplace on the west wall
    const brick = mat('brick', 1.5, 1.5, .9); box(g, brick, -11.85, -11.1, 0, 2.5, -58, -57.2); box(g, brick, -11.85, -11.1, 0, 2.5, -54.8, -54); box(g, brick, -11.85, -11.1, 1.7, 2.5, -57.2, -54.8); box(g, brick, -11.85, -11.4, 2.5, 5.5, -57.4, -54.6);
    box(g, std(0x020202, 1), -11.84, -11.6, 0, 1.7, -57.2, -54.8); box(g, beam, -11.85, -10.9, 2.5, 2.66, -58.2, -53.8); box(g, std(0x3a3a40, .8), -11.85, -10.5, 0, .1, -58.2, -53.8);
    const flames = [0, 1, 2, 3].map(i => P(g, CONE, Z.fade(glow([0xff6a10, 0xffa020, 0xffd040, 0xff5008][i], 2.2)), -11.4, .5, -56.6 + i * .42, .2, .8, .2)); Z.anim.push((dt, t) => flames.forEach((f, i) => { f.scale.y = .6 + .35 * Math.sin(t * (7 + i * 1.7) + i) + .15 * Math.sin(t * 13.1 + i * 2); f.position.y = .12 + f.scale.y / 2; }));
    for (let i = 0; i < 3; i++) P(g, CYL, std(0x24140c, 1), -11.4, .12, -56.6 + i * .5, .09, .9, .09, Math.PI / 2 - .3 + i * .3, .4);
    strSag(L, [-10.95, 2.5, -58.1], [-10.95, 2.5, -53.9], 40, .25, PAL.redgreen, { size: .035, delay: .5 });
    for (let i = 0; i < 4; i++) { const m = Z.fade(std([0xd81222, 0x1c9c4a][i % 2], .7, { emissive: [0xd81222, 0x1c9c4a][i % 2], emissiveIntensity: .25 })); P(g, BOX, m, -10.98, 2.05, -57.4 + i * .95, .08, .55, .28); P(g, BOX, m, -10.98, 1.82, -57.3 + i * .95, .08, .2, .46); P(g, BOX, std(0xf6f6f2, .8), -10.97, 2.34, -57.4 + i * .95, .1, .16, .32); }
    // toy shelves (south wall) and the elves' bench (north wall)
    const toyC = [0xd81222, 0x1c9c4a, 0x2a66ff, 0xf7c531, 0xff5aa8, 0xa04cff, 0xff8a1e, 0x38d8ff].map(h => Z.fade(std(h, .45, { emissive: h, emissiveIntensity: .3 })));
    for (let s = 0; s < 3; s++) { box(g, beam, -10.5, 4.5, .95 + s * 1.05, 1.03 + s * 1.05, -48.9, -48.2); for (let x = -10.2; x < 4.3; x += rnd(.45, .75)) { const m = toyC[Math.random() * 8 | 0], y = 1.03 + s * 1.05, k = Math.random() * 3 | 0, sz = rnd(.16, .26);
      k === 0 ? P(g, BOX, m, x, y + sz, -48.55, sz * 2, sz * 2, sz * 2, 0, rnd(0, 1)) : k === 1 ? P(g, SPH, m, x, y + sz, -48.55, sz) : P(g, CONE, m, x, y + sz * 1.2, -48.55, sz, sz * 2.4, sz); } }
    for (const x of [-10.5, -3, 4.5]) box(g, beam, x - .06, x + .06, 0, 3.4, -48.9, -48.2);
    box(g, beam, .2, 5.4, .86, .96, -63.7, -62.7); for (const x of [.4, 5.2]) box(g, beam, x - .07, x + .07, 0, .86, -63.6, -62.8);
    for (let i = 0; i < 6; i++) { const s = rnd(.25, .45), gf = gift(s, s * .8, s, [0xc8102e, 0x1c9c4a, 0x2a66ff, 0xa04cff][i % 4]); gf.position.set(.8 + i * .8, .96, -63.2); gf.rotation.y = rnd(0, 1); g.add(gf); Z.fade(gf); }
    Z.infla('elf', 2.2, { x: 1.5, z: -61.5, ry: faceTo(1.5, -61.5, -2, -56) }); Z.infla('elf', 2.0, { x: 4.2, z: -61.3, ry: faceTo(4.2, -61.3, 0, -56) });
    Z.infla('santa', 3.3, { x: -9.6, z: -50.4, ry: faceTo(-9.6, -50.4, -3, -56) });
    // the big present in the corner — walk close and it pops
    const px = -9.6, pz = -61.9, pbox = gift(1.5, 1.4, 1.5, 0xa0122a, 0xf7c531, .4); pbox.position.set(px, 0, pz); g.add(pbox); Z.fade(pbox); Z.obst.push([px, pz, 1.1]);
    const lid = new THREE.Group(), lm = Z.fade(std(0xa0122a, .45, { emissive: 0xa0122a, emissiveIntensity: .4 })); lid.position.set(px, 1.4, pz - .8); P(lid, BOX, lm, 0, .09, .8, 1.64, .18, 1.64); P(lid, BOX, Z.fade(std(0xf7c531, .4, { emissive: 0xf7c531, emissiveIntensity: .5 })), 0, .1, .8, .26, .2, 1.66); g.add(lid);
    const jack = new Inflatable('elf', 2.6, Z.M, { x: px, z: pz, ry: faceTo(px, pz, -5, -57), inflated: false }); jack.root.position.y = 1.2; jack.rate = .45; jack.root.remove(jack.tethers); jack.tethers = null; jack.root.children[1].visible = false; g.add(jack.root); Z.infl.push(jack);
    ring(L, px, 1.46, pz, 1.25, 44, PAL.gold, { size: .04, mode: MODE.chase, period: 11, delay: .7 });
    Z.pop = { x: px, z: pz, done: false, lid, jack, k: 0 };
    sign(Z, 'Starlight Passage', '#ffe2a0', 3.1, -3, 3.55, -63.78, 0, { k: 1.25 });
    Z.light(tx, 3.2, tz, 0xffc890, 3, 17); Z.light(-10.4, 1, -56, 0xff7a20, 3, 12, (l, t) => l.k = .75 + .2 * Math.sin(t * 9) + .12 * Math.sin(t * 23.7)); Z.light(2.8, 3.4, -58.6, 0xffd9a0, 2.1, 11); Z.light(-3, 3.2, -49.8, 0xffb060, 1.5, 10); Z.light(-7, 2.8, -59.5, 0xffd24a, 1.5, 9); Z.light(8, 2.6, -56, 0xffc27a, 1.1, 8);
  }

  // =====================================================================================
  // 6 — STARLIGHT PASSAGE
  // =====================================================================================
  {
    const Z = stars, L = Z.L, g = Z.group; room(Z, 8, std(0x05081a, .9), glass(0x03040c), black, true);
    for (let z = -81.7; z <= -64.3; z += .29) for (const x of [-4.78, -1.22]) { const n = 26 + (Math.random() * 9 | 0); for (let j = 0; j < n; j++) L.add(x, 4.35 - j * .115, z, j % 9 === 4 ? 0xdfeaff : 0xffb45a, { size: .02, mode: MODE.twinkle, speed: .7, delay: (z + 82) / 18 * -.8 + .85 }); }
    for (let i = 0; i < 420; i++) L.add(rnd(-4.7, -1.3), rnd(4.2, 4.45), rnd(-81.8, -64.2), i % 4 ? 0xffe2a0 : 0xbfd4ff, { size: rnd(.016, .034), mode: MODE.twinkle, speed: .6 });
    const sm = glow(0xffd24a, 1.6), sm2 = glow(0xffd24a, .8); Z.fade(sm); Z.fade(sm2); const sg = starShape(1), list = [];
    for (let i = 0; i < 30; i++) { const x = rnd(-4.3, -1.7), y = rnd(2.5, 4), z = -65 - i * .56 + rnd(-.2, .2), r = rnd(.1, .26); for (const s of [1, -1]) { const m = new THREE.Mesh(sg, s > 0 ? sm : sm2); m.position.set(x, y * s, z); m.scale.setScalar(r); g.add(m); list.push([m, i]); }
      for (let j = 1; j < (4.4 - y) / .16; j++) L.add(x, y + r + j * .16, z, 0xffe2a0, { size: .012, delay: .5 }); }
    Z.anim.push((dt, t) => { for (const [m, i] of list) m.rotation.y = t * (.4 + (i % 5) * .12) + i; });
    sign(Z, 'The Grand Finale', '#42ff7a', 2.9, -3, 3.65, -81.78, 0, { k: 1.25 });
    Z.light(-3, 3, -67.5, 0xffc27a, 1.1, 9); Z.light(-3, 3, -73, 0xffd9a0, 1.1, 9); Z.light(-3, 3, -78.5, 0xffc27a, 1.1, 9);
  }

  // =====================================================================================
  // 7 — THE GRAND FINALE
  // =====================================================================================
  {
    const Z = finale, L = Z.L, g = Z.group, cx = -3, cz = -98, dark = std(0x1c2028, .95);
    box(g, dark, -22.3, -4.5, 0, 8, -82.3, -82); box(g, dark, -1.5, 32.3, 0, 8, -82.3, -82); box(g, dark, -4.5, -1.5, 3.2, 8, -82.3, -82);
    strPath(L, [[-19, 7.9, -82.4], [13, 7.9, -82.4]], .2, PAL.multi, { size: .055, mode: MODE.alt, speed: .6, delay0: 0, delay1: .1 }); icicles(L, [-19, 7.8, -82.4], [13, 7.8, -82.4], 110, .4, 1.6, PAL.white, { mode: MODE.drip, period: 12, speed: .7, delay0: 0, delay1: .1 });
    arch(L, -3, 0, -82.45, 3.9, 3.9, 80, PAL.gold, { size: .04, mode: MODE.chase, period: 10, delay: 0 });
    for (let k = 0; k < 3; k++) arch(L, -3, 0, -84 - k * 1.7, 4.6, 3.4, 70, PAL.gold, { size: .036, mode: MODE.chase, period: 70, idx0: -k * 14, speed: 1.4, delay: .02 + k * .02 });
    // the mega tree
    const mt = megaTree(cx, cz, 12.5, 5.2, 48, 74); g.add(mt.mesh); Z.mega = mt.u; mt.mesh.frustumCulled = false;
    P(g, CYL, std(0x22252c, .6), cx, 6.25, cz, .07, 12.5, .07); Z.obst.push([cx, cz, .35]);
    const top = new THREE.Mesh(starShape(1.05, .2), glow(0xffd24a, 1.8)); top.position.set(cx, 13.3, cz); g.add(top); Z.fade(top); Z.anim.push((dt, t) => top.rotation.y = t * .6);
    starburst(L, cx, 13.3, cz, 1.9, 22, 9, PAL.gold, { delay: .85, speed: 1.2 });
    ring(L, cx, .08, cz, 5.3, 180, PAL.multi, { size: .045, mode: MODE.chase, period: 18, delay: .05 });
    for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283, x = cx + Math.cos(a) * 7.7, z = cz + Math.sin(a) * 7.7; spiral(L, x, z, .05, 2.7, .85, .02, 7, 130, i % 2 ? PAL.red : PAL.green, { size: .032, mode: MODE.alt, idx0: i, speed: .7, delay0: .1 + i * .03, delay1: .25 + i * .03 }); L.add(x, 2.8, z, 0xffffff, { size: .09, delay: .4 }); Z.obst.push([x, z, .75]); }
    [[-7.5, -90.5, 1.2, PAL.red], [1.5, -90.5, 1, PAL.blue], [-8.6, -105.6, 1.4, PAL.green], [2.4, -105.4, 1.1, PAL.pink]].forEach(([x, z, s, pal], i) => { boxFrame(L, x, .02, z, s, s, s, .09, pal, { size: .028, delay: .3 }); strPath(L, [[x - s / 2, s, z], [x + s / 2, s, z]], .09, PAL.gold, { size: .028 }); strPath(L, [[x, s, z - s / 2], [x, s, z + s / 2]], .09, PAL.gold, { size: .028 }); });
    for (const [k, h, x, z] of [['santa', 6.6, -15, -109.6], ['snowman', 5.6, 9, -109.6], ['reindeer', 4.5, -15.6, -87.4], ['nutcracker', 5.2, 9.6, -87.4], ['penguin', 3.1, -16.6, -98], ['bear', 3.7, 10.6, -98], ['gingerbread', 3.3, -9.6, -111.2], ['elf', 3.1, 3.6, -111.2]]) Z.infla(k, h, { x, z, ry: faceTo(x, z, cx, cz + 6) });
    // perimeter swags, dark backdrop trees, sign and "firework" bursts
    const post = std(0xf2f4f8, .7), pp = []; for (let z = -85; z >= -113.6; z -= 3.575) pp.push([-18.6, z], [12.6, z]); for (let x = -18.6; x <= 12.7; x += 3.9) if (Math.abs(x + 3) > 1) pp.push([x, -113.6]);
    for (const [x, z] of pp) { P(g, CYL, post, x, 1.1, z, .06, 2.2, .06); L.add(x, 2.3, z, 0xffd24a, { size: .08 }); }
    for (const sgn of [-18.6, 12.6]) for (let z = -85; z > -113.5; z -= 3.575) strSag(L, [sgn, 2.15, z], [sgn, 2.15, z - 3.575], 20, .45, PAL.multi, { size: .034, delay: .15 });
    for (let x = -18.6; x < 12.5; x += 3.9) if (x < -7.5 || x > -2) strSag(L, [x, 2.15, -113.6], [x + 3.9, 2.15, -113.6], 20, .45, PAL.multi, { size: .034, delay: .15 });
    for (let i = 0; i < 22; i++) { const s = i % 3, x = s === 0 ? rnd(-23, -20.5) : s === 1 ? rnd(14.5, 17) : (i % 2 ? rnd(-22, -13) : rnd(22.5, 26)), z = s === 2 ? rnd(-119, -116.5) : rnd(-112, -84), t = evergreen(rnd(8, 12)); t.position.set(x, 0, z); common.add(t); }
    for (const sgn of [-1, 1]) P(g, CYL, std(0x22252c, .6), cx + sgn * 7.4, 4, -113.9, .09, 8, .09);
    sign(Z, 'Merry Christmas', '#ff3040', 14.5, cx, 6.6, -113.8, 0, { sub: 'to all, and to all a good night', subColor: '#ffe2a0' });
    [[-13.5, 10.5, 0], [-8.5, 12.6, .3], [2.5, 12.6, .6], [7.5, 10.5, .15]].forEach(([x, y, ph], i) => { starburst(L, x, y, -114.06, 2, 30, 11, [PAL.red, PAL.gold, PAL.green, PAL.purple][i], { phase: ph, delay: .9, speed: .8 }); P(g, CYL, std(0x22252c, .6), x, y / 2, -114.06, .05, y, .05); });
    // Santa's sleigh circling overhead
    const fly = new THREE.Group(), sl = new THREE.Group(), red = Z.fade(std(0xc8102e, .4, { emissive: 0xc8102e, emissiveIntensity: .5 })), gold = Z.fade(std(0xf7c531, .3, { emissive: 0xf7c531, emissiveIntensity: .7, metalness: .5 }));
    P(sl, BOX, red, 0, .5, 0, 1.2, .6, 2.2); P(sl, BOX, red, 0, 1.0, -.9, 1.2, .9, .3); P(sl, BOX, red, 0, .75, 1.05, 1.2, .5, .2, -.4); for (const s of [-1, 1]) { P(sl, BOX, gold, s * .5, .08, 0, .08, .08, 2.8); P(sl, TOR(.3, .04), gold, s * .5, .36, 1.4, 1, 1, 1, 0, Math.PI / 2); }
    const sa = figure('santa', 1.9, Z.M); sa.position.set(0, .7, -.2); sl.add(sa);
    for (let i = 0; i < 4; i++) { const r = figure('reindeer', 1.7, Z.M); r.position.set(i % 2 ? .6 : -.6, .1, 2.6 + (i >> 1) * 1.9); r.rotation.x = .5; sl.add(r); }
    fly.add(sl); g.add(fly); Z.anim.push((dt, t) => { const a = t * .22; sl.position.set(Math.cos(a) * 13, 10.5 + Math.sin(t * .7) * .8, Math.sin(a) * 9.5); sl.rotation.y = -a; sl.rotation.z = -.12; }); fly.position.set(cx, 0, cz);
    Z.light(cx, 5, cz, 0xffe2c0, 3.6, 30, (l, t, calm, beat) => l.k = .8 + beat * .35); Z.light(-11.5, 3.5, -106, 0xff4a40, 2.6, 16); Z.light(5.5, 3.5, -106, 0x9fc4ff, 2.6, 16); Z.light(cx, 4, -110.6, 0xffb060, 2.2, 16); Z.light(cx, 2.8, -85, 0xffd24a, 1.4, 10); Z.light(-12, 3, -90.5, 0x42ff7a, 1.9, 13); Z.light(6, 3, -90.5, 0xff5aa8, 1.9, 13);
  }

  // ---------- the detail pass (set dressing for every scene), then bake each scene's bulbs ----------
  const blocks = [];      // places inside a scene you cannot walk: water, the train, seats, roofs
  addDetail({ zones, common, tex, std, glow, sign, box, rnd, faceTo, windowTex, DOORS, RECTS, snowMat, mat, img, room, black, glass, blocks });
  zones.forEach((z, i) => z.finish(!!ZONES[i].mirror));
  zones.forEach(z => z.setOn(0));          // every scene starts dark until you walk in
  // moonlight shadows: everything solid outdoors casts and catches them
  const solid = (o) => o.isMesh && o.material && o.material.isMeshStandardMaterial && !o.material.transparent;
  for (const z of zones.filter(z => z.outdoor)) z.group.traverse(o => { if (solid(o)) { o.castShadow = true; o.receiveShadow = true; } });
  common.traverse(o => { if (solid(o)) { o.castShadow = o.material !== snowMat && o.material !== pathMat; o.receiveShadow = true; } });

  // ---------- falling snow over both outdoor areas (camera-facing flakes) ----------
  const snowU = { uTime: { value: 0 }, uScale: { value: 30 } };
  for (const [x0, x1, z0, z1] of [[-20, 20, -2, 30], [-24, 18, -116, -80], [-25, 7, -160, -132], [-28, 4, -204, -178], [-30, 6, -230, -198], [0, 34, -232, -198]]) { const n = 4200, p = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) p[i] = Math.random();
    const q = new THREE.PlaneGeometry(1, 1), geo = new THREE.InstancedBufferGeometry(); geo.index = q.index; geo.setAttribute('position', q.attributes.position); geo.setAttribute('uv', q.attributes.uv);
    geo.setAttribute('aSeed', new THREE.InstancedBufferAttribute(p, 3)); geo.instanceCount = n; geo.boundingSphere = new THREE.Sphere(new THREE.Vector3((x0 + x1) / 2, 8, (z0 + z1) / 2), 40);
    const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uTime: snowU.uTime, uPix: G.uPix, uMin: { value: new THREE.Vector3(x0, 0, z0) }, uSize: { value: new THREE.Vector3(x1 - x0, 16, z1 - z0) } },
      vertexShader: 'attribute vec3 aSeed; uniform float uTime, uPix; uniform vec3 uMin, uSize; varying float vA; varying vec2 vUv; void main(){ vec3 s = aSeed; vec3 p = s * uSize; p.y = mod(p.y - uTime * (.7 + s.x * .7), uSize.y); p.x += sin(uTime * .5 + s.z * 40.) * .5; p.z += cos(uTime * .4 + s.x * 40.) * .5; p += uMin; vec4 mv = modelViewMatrix * vec4(p, 1.); float size = .022 + s.y * .03; float r = max(size, -mv.z * uPix * 1.3); vA = smoothstep(0., 1.2, p.y) * min(1., size * size / (r * r) * 3.); mv.xy += position.xy * r * 2.; vUv = uv; gl_Position = projectionMatrix * mv; }',
      fragmentShader: 'varying float vA; varying vec2 vUv; void main(){ float d = length(vUv - .5); gl_FragColor = vec4(vec3(.78, .84, 1.), smoothstep(.5, .12, d) * .8 * vA); }' }));
    m.renderOrder = 6; common.add(m); }

  // ---------- doorway shadows: far doorways read as pitch black until you walk up to them ----------
  const portals = DOORS.map(d => { const m = new THREE.Mesh(new THREE.PlaneGeometry(d.w, d.h), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 1, side: THREE.DoubleSide, depthWrite: false, fog: false }));
    d.axis === 'z' ? m.position.set(d.c, d.h / 2, d.at) : (m.position.set(d.at, d.h / 2, d.c), m.rotation.y = Math.PI / 2); m.renderOrder = 4; if (!d.open) common.add(m); return m; });

  // ---------- collision ----------
  const walk = RECTS.map(([x0, x1, z0, z1]) => [x0 + .6, x1 - .6, z0 + .6, z1 - .6]);
  for (const d of DOORS) walk.push(d.axis === 'z' ? [d.c - d.w / 2 + .5, d.c + d.w / 2 - .5, d.at - .75, d.at + .75] : [d.at - .75, d.at + .75, d.c - d.w / 2 + .5, d.c + d.w / 2 - .5]);
  const obst = zones.flatMap(z => z.obst);
  const inside = (x, z) => { for (const b of blocks) if (x > b[0] && x < b[1] && z > b[2] && z < b[3]) return false; for (const r of walk) if (x >= r[0] && x <= r[1] && z >= r[2] && z <= r[3]) return true; return false; };
  const zoneAt = (x, z) => { for (const r of RECTS) if (x >= r[0] - .01 && x <= r[1] + .01 && z >= r[2] - .01 && z <= r[3] + .01) return r[5]; return -1; };
  const ride = new THREE.CatmullRomCurve3(RIDE.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'centripetal');
  ride.arcLengthDivisions = 1200;

  return { zones, common, portals, snowU, inside, obst, zoneAt, ride, moonDir: new THREE.Vector3(261, 230, 235).normalize(), endLook: [26, -214] };
}
