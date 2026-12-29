// Merry Manor — the detail pass: light sculptures, garlands, ornaments, fireworks and set dressing for all eight scenes.
// Produced by Jack Orville Rose Jr
import * as THREE from 'three';
import { G, LightField, PAL, MODE, strSag, strPath, spiral, ring, icicles } from './lights.js';
import { addMore } from './more.js';
import { P, SPH, CYL, CONE, BOX, TOR, figure, candyCane, peppermint, gumdrop, gift, neonSign, starShape, groundGlow, swirls } from './props.js';

export function addDetail(C) {
  const { zones, common, tex, std, glow, sign, box, rnd, faceTo, windowTex, DOORS, snowMat } = C;
  const [yard, tunnel, hall, candy, grotto, shop, stars, finale] = zones;
  const col = zones.map(() => ({ orn: [], tuft: [], lum: [] })), GREEN = [0x14401f, 0x1b5228, 0x0f3418], JEWEL = [0xd81222, 0x1c9c4a, 0x2a66ff, 0xf7c531, 0xa04cff, 0xe8e8f0, 0xff5aa8, 0x18c8d8];
  const lowSph = new THREE.SphereGeometry(1, 22, 16), tuftGeo = new THREE.IcosahedronGeometry(1, 0), HPI = Math.PI / 2;
  const inst = (Z, geo, mat, items) => { if (!items.length) return null; const m = new THREE.InstancedMesh(geo, mat, items.length), o = new THREE.Object3D(), c = new THREE.Color();
    items.forEach((it, i) => { o.position.set(it[0], it[1], it[2]); o.scale.set(it[3], it[4] ?? it[3], it[5] ?? it[3]); o.rotation.set(it[6] || 0, it[7] || 0, it[8] || 0); o.updateMatrix(); m.setMatrixAt(i, o.matrix); if (it[9] != null) m.setColorAt(i, c.setHex(it[9])); });
    m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; Z.group.add(m); return m; };
  const orn = (Z, x, y, z, r, hex) => col[Z.i].orn.push([x, y, z, r, r, r, 0, 0, 0, hex ?? JEWEL[Math.random() * JEWEL.length | 0]]);
  const tuft = (Z, x, y, z, s, hex) => col[Z.i].tuft.push([x, y, z, s, s, s, rnd(0, 3), rnd(0, 3), 0, hex ?? GREEN[Math.random() * 3 | 0]]);
  const lum = (Z, x, z) => { col[Z.i].lum.push([x, .17, z, .22, .34, .16, 0, rnd(0, 3), 0]); Z.L.add(x, .36, z, 0xffb45a, { size: .022, mode: MODE.twinkle, speed: .5 }); };
  // evergreen garland hung between two points, with a bulb every few tufts
  const garland = (Z, a, b, sag = 0, pal = PAL.warm, off = [0, 0], hex) => { const len = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), n = Math.max(4, Math.round(len / .085));
    for (let i = 0; i < n; i++) { const f = i / (n - 1), x = a[0] + (b[0] - a[0]) * f, y = a[1] + (b[1] - a[1]) * f - 4 * f * (1 - f) * sag, z = a[2] + (b[2] - a[2]) * f;
      tuft(Z, x + rnd(-.03, .03), y + rnd(-.03, .03), z + rnd(-.03, .03), rnd(.075, .12), hex); if (pal && i % 4 === 2) Z.L.add(x + off[0] * .1, y - .03, z + off[1] * .1, pal[(i >> 2) % pal.length], { size: .026, mode: i % 3 ? 0 : 1 }); } };
  const wreath = (Z, x, y, z, r, ry = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; Z.add(g); P(g, TOR(r, r * .24), std(0x134a25, .95)); P(g, SPH, Z.fade(std(0xd81222, .5, { emissive: 0xd81222, emissiveIntensity: .5 })), 0, -r, r * .25, r * .3, r * .22, r * .16);
    const cs = Math.cos(ry), sn = Math.sin(ry); for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283, u = Math.cos(a) * r, d = r * .3; Z.L.add(x + u * cs + d * sn, y + Math.sin(a) * r, z - u * sn + d * cs, PAL.warm[0], { size: .026, mode: MODE.twinkle }); } };
  const lamp = (Z, x, z, h = 3.1) => { const g = Z.group, iron = std(0x15171c, .5, { metalness: .6 }); P(g, CYL, iron, x, h / 2, z, .05, h, .05); P(g, CYL, iron, x, .12, z, .13, .24, .13); P(g, BOX, Z.fade(glow(0xffc070, 1.5)), x, h + .2, z, .26, .36, .26); P(g, CONE, iron, x, h + .49, z, .27, .2, .27);
    P(g, CYL, std(0xeef3fa, .9), x, h + .62, z, .2, .06, .2); P(g, TOR(.2, .055), std(0x14401f, 1), x, h - .5, z + .07); P(g, SPH, Z.fade(std(0xd81222, .5, { emissive: 0xd81222, emissiveIntensity: .5 })), x, h - .69, z + .11, .08, .055, .04);
    Z.obst.push([x, z, .2]); Z.add(Z.fade(groundGlow(0xffb060, 5.5, .2))).position.set(x, .03, z); };

  // ---------- light sculptures: outlines drawn in bulbs ----------
  const close = (p) => [...p, p[0]], circ = (cx, cy, r, n, sq = 1) => Array.from({ length: n + 1 }, (_, i) => [cx + Math.cos(i / n * 6.283) * r, cy + Math.sin(i / n * 6.283) * r * sq]);
  const flake = []; for (let a = 0; a < 6; a++) { const an = a / 6 * 6.283 + HPI, dx = Math.cos(an), dy = Math.sin(an); flake.push([[.5, .5], [.5 + dx * .5, .5 + dy * .5]]);
    for (const f of [.26, .38]) for (const s of [-1, 1]) flake.push([[.5 + dx * f, .5 + dy * f], [.5 + dx * f + Math.cos(an + s * .95) * (.44 - f) * .9, .5 + dy * f + Math.sin(an + s * .95) * (.44 - f) * .9]]); }
  const SH = {
    star: [close([[.5, 1], [.62, .63], [1, .62], [.69, .4], [.81, .02], [.5, .25], [.19, .02], [.31, .4], [0, .62], [.38, .63]])],
    deer: [close([[.95, 0], [.95, .55], [1.05, .8], [1.1, 1.05], [1.3, 1], [1.28, 1.12], [1.12, 1.2], [1.15, 1.5], [1.05, 1.3], [1, 1.5], [.98, 1.22], [.95, 1.05], [.85, .82], [.3, .8], [.18, .9], [.22, .72], [.2, 0], [.3, 0], [.38, .5], [.8, .5], [.84, 0]])],
    tree: [close([[.5, 1.3], [.25, .9], [.38, .9], [.12, .5], [.28, .5], [0, .15], [.42, .15], [.42, 0], [.58, 0], [.58, .15], [1, .15], [.72, .5], [.88, .5], [.62, .9], [.75, .9]])],
    sleigh: [close([[0, .3], [.15, .12], [1, .12], [1.15, .32], [1.1, .58], [.85, .5], [.5, .45], [.3, .78], [.08, .82], [.12, .5]]), [[-.05, 0], [1.2, 0], [1.32, .16]]],
    bell: [close([[.5, 1.08], [.4, 1], [.3, .85], [.25, .45], [.08, .2], [.92, .2], [.75, .45], [.7, .85], [.6, 1]]), circ(.5, .1, .09, 8)],
    angel: [close([[.5, .9], [.2, 0], [.8, 0]]), circ(.5, 1.04, .13, 10), [[.42, .8], [.05, 1.05], [.1, .6], [.38, .6]], [[.58, .8], [.95, 1.05], [.9, .6], [.62, .6]], circ(.5, 1.27, .1, 8, .35)],
    flake,
  };
  const LET = { J: [[[.8, 1.4], [.8, .3], [.6, 0], [.3, 0], [.1, .3]]], O: [circ(.5, .7, .5, 16, 1.4)], Y: [[[0, 1.4], [.5, .7], [1, 1.4]], [[.5, .7], [.5, 0]]], N: [[[0, 0], [0, 1.4], [1, 0], [1, 1.4]]],
    E: [[[1, 1.4], [0, 1.4], [0, 0], [1, 0]], [[0, .7], [.7, .7]]], L: [[[0, 1.4], [0, 0], [.9, 0]]], H: [[[0, 0], [0, 1.4]], [[1, 0], [1, 1.4]], [[0, .7], [1, .7]]] };
  const sculpt = (L, name, X, Y, Z0, s, ry, pal, o = {}) => { const cs = Math.cos(ry), sn = Math.sin(ry), W = o.w ?? 1;
    (typeof name === 'string' ? SH[name] : name).forEach((line) => strPath(L, line.map(([u, v]) => { const uu = (o.flip ? W - u : u) * s; return [X + uu * cs, Y + v * s, Z0 - uu * sn]; }), o.sp ?? .075, pal, { size: .03, mode: MODE.twinkle, ...o })); };
  const word = (L, text, X, Y, Z0, s, ry, pals, o = {}) => [...text].forEach((ch, i) => { if (LET[ch]) sculpt(L, LET[ch], X + i * 1.38 * s * Math.cos(ry), Y, Z0 - i * 1.38 * s * Math.sin(ry), s, ry, pals[i % pals.length], o); });

  // ---------- garlands around the doorways (on the side you approach from) ----------
  [[2, hall, -1], [3, candy, -1], [4, candy, 1], [5, grotto, 1], [6, shop, 1], [7, shop, 1], [8, stars, 1]].forEach(([di, Z, side]) => { const d = DOORS[di], k = .24 * side, a = d.c - d.w / 2 - .1, b = d.c + d.w / 2 + .1, pal = Z === grotto ? PAL.ice : Z === candy ? PAL.candy : PAL.warm;
    const pt = (u, y) => d.axis === 'z' ? [u, y, d.at + k] : [d.at + k, y, u], off = d.axis === 'z' ? [0, side] : [side, 0];
    garland(Z, pt(a, 0), pt(a, d.h + .05), 0, pal, off); garland(Z, pt(a, d.h + .05), pt(b, d.h + .05), .12, pal, off); garland(Z, pt(b, d.h + .05), pt(b, 0), 0, pal, off);
    for (const u of [a, b]) { const p = pt(u, d.h + .05); P(Z.group, SPH, Z.fade(std(0xd81222, .5, { emissive: 0xd81222, emissiveIntensity: .45 })), p[0] + off[0] * .08, p[1], p[2] + off[1] * .08, .14, .11, .14); } });

  // =============================== 0 — FRONT YARD ===============================
  {
    const Z = yard, L = Z.L, g = Z.group;
    // Santa taking off from the roof, drawn in lights
    sculpt(L, 'sleigh', -1.6, 12.25, .3, 1.7, 0, PAL.red, { flip: true, w: 1.3, mode: MODE.steady, size: .04, delay: .92 });
    [[-4.4, 12.75], [-6.4, 13.5], [-8.4, 14.25]].forEach(([x, y], i) => sculpt(L, 'deer', x, y, .3, 1.25, 0, PAL.warm, { flip: true, w: 1.3, size: .036, mode: MODE.chase, period: 60, idx0: i * 20, delay: .93 + i * .01 }));
    strPath(L, [[-3.3, 12.9, .3], [-4.6, 13.6, .3], [-6.6, 14.35, .3], [-8.6, 15.1, .3]], .12, PAL.gold, { size: .022, delay: .94 });
    for (const sg of [-1, 1]) { sculpt(L, 'flake', sg * 7.5 - .75, 1.55, .12, 1.5, 0, PAL.ice, { size: .03, delay: .6 }); sculpt(L, 'star', sg * 7.5 - .6, 5.4, .12, 1.2, 0, PAL.gold, { size: .032, delay: .65 }); }
    word(L, 'JOY', -10.5, .08, 19.5, 1.1, 0, [PAL.red, PAL.white, PAL.green], { size: .04, mode: MODE.steady, sp: .09, delay: .3 });
    [[6.1, PAL.green, 1.5], [7.7, PAL.white, 1.15], [9, PAL.red, 1.4]].forEach(([x, pal, s], i) => { sculpt(L, 'tree', x, .05, 19.4 + i * .25, s, 0, pal, { size: .034, mode: i % 2 ? MODE.twinkle : MODE.steady, delay: .35 }); L.add(x + s * .5, s * 1.36, 19.4 + i * .25, 0xffd24a, { size: .07, delay: .4 }); });
    sculpt(L, 'deer', -12.6, .05, 9.6, 1.5, -.5, PAL.white, { size: .034, delay: .45 }); sculpt(L, 'deer', 11.5, .05, 9.4, 1.5, .5, PAL.white, { size: .034, flip: true, w: 1.3, delay: .45 });
    sculpt(L, 'deer', 9.4, .05, 7.4, 1.05, .4, PAL.warm, { size: .03, flip: true, w: 1.3, delay: .5 });
    for (const sg of [-1, 1]) { lamp(Z, sg * 4.5, 14.5); lamp(Z, sg * 4.3, 23.6); spiral(L, sg * 1.66, .12, .1, 3.3, .2, .2, 9, 90, PAL.candy, { size: .026, delay: .3 }); }
    for (const x of [-9.8, -5.2, 5.2, 9.8]) wreath(Z, x, 2.3, .16, .42);
    wreath(Z, 0, 3.05, .32, .3);
    for (const [x] of [[-4.2], [-6.9], [-8.4], [-11.2], [4.2], [6.9], [8.4], [11.2]]) P(g, SPH, std(0xeef3fa, .95), x, .98, 1.25, .62, .2, .55);
    // Santa stuck in the chimney
    const legs = new THREE.Group(); legs.position.set(7.4, 12.3, -1.2); g.add(legs); const red = Z.M(0xd81222), bl = Z.M(0x17171c, { glow: 0, rough: .35 }), wh = Z.M(0xe4e4e0, { glow: .22 });
    const leg = [-1, 1].map(s => { const l = new THREE.Group(); l.position.x = s * .26; legs.add(l); P(l, SPH, red, 0, .42, 0, .2, .46, .2); P(l, TOR(.19, .06), wh, 0, .8, 0, 1, 1, 1, HPI); P(l, SPH, bl, 0, 1.0, .08, .2, .2, .3); return l; });
    Z.anim.push((dt, t) => { leg[0].rotation.x = Math.sin(t * 5) * .35; leg[1].rotation.x = Math.sin(t * 5 + 2.4) * .35; legs.rotation.z = Math.sin(t * 1.3) * .08; });
    // mailbox, sled, snow caps, extra presents
    const wood = std(0x6b4a2a, .85); P(g, CYL, wood, 3.5, .6, 22.4, .05, 1.2, .05); P(g, BOX, Z.fade(std(0xc8102e, .4, { emissive: 0xc8102e, emissiveIntensity: .3 })), 3.5, 1.32, 22.4, .32, .28, .52); P(g, BOX, std(0xf7c531, .4, { metalness: .5 }), 3.68, 1.42, 22.3, .03, .2, .1);
    sign(Z, 'Letters to Santa', '#ffd24a', 1.5, 3.5, 1.85, 22.42, 0, { k: 1.2 }); Z.obst.push([3.5, 22.4, .3]);
    const sled = new THREE.Group(); sled.position.set(9, 0, 22); sled.rotation.y = -.6; g.add(sled); for (const s of [-1, 1]) { P(sled, BOX, std(0xc8102e, .4, { metalness: .4 }), s * .32, .08, 0, .05, .05, 1.5); P(sled, TOR(.14, .025), std(0xc8102e, .4, { metalness: .4 }), s * .32, .2, .75, 1, 1, 1, 0, HPI); P(sled, BOX, wood, s * .32, .2, -.2, .05, .22, .05); P(sled, BOX, wood, s * .32, .2, .4, .05, .22, .05); }
    for (let i = -2; i <= 2; i++) P(sled, BOX, wood, i * .15, .33, -.05, .13, .04, 1.3);
    const sg1 = gift(.5, .4, .5, 0x1c9c4a); sg1.position.set(0, .35, -.2); sled.add(sg1); const sg2 = gift(.34, .3, .34, 0xc8102e, 0xffffff); sg2.position.set(.05, .75, -.2); sg2.rotation.y = .5; sled.add(sg2); Z.fade(sled); Z.obst.push([9, 22, .8]);
    for (const [x, z] of [[-14.6, 1], [14.6, 1], [-14.6, 13.3], [14.6, 13.3], [-14.6, 25.6], [14.6, 25.6]]) garland(Z, [x, 1.5, z], [x, .15, z], 0, PAL.red);
    garland(Z, [-13.5, 7.95, .22], [0, 11.75, .22], 0, null); garland(Z, [0, 11.75, .22], [13.5, 7.95, .22], 0, null);
    for (let i = 0; i < 26; i++) { const sgn = i % 2 ? 1 : -1, f = Math.random(); orn(Z, sgn * 13.4 * f, 7.75 + 3.8 * (1 - f), .3, rnd(.09, .16)); }
  }

  // ---- the house itself: trim, shutters, snowy sills, real icicles, open doors, porch lamps, shovelled snow ----
  {
    const Z = yard, L = Z.L, g = Z.group, trim = std(0xe6eaf0, .6), shut = std(0x12301e, .7), doorM = std(0x5c1519, .45), brass = std(0xd9a83a, .3, { metalness: .9 });
    for (const [x, y, w, h] of [[-5.2, 2.3, 1.9, 2.4], [5.2, 2.3, 1.9, 2.4], [-9.8, 2.3, 1.9, 2.4], [9.8, 2.3, 1.9, 2.4], [-5.2, 6, 1.7, 1.9], [5.2, 6, 1.7, 1.9], [-9.8, 6, 1.7, 1.9], [9.8, 6, 1.7, 1.9]]) {
      for (const s of [-1, 1]) { P(g, BOX, trim, x + s * (w / 2 + .05), y, .05, .1, h + .2, .06); P(g, BOX, trim, x, y + s * (h / 2 + .05), .05, w + .2, .1, .06); P(g, BOX, shut, x + s * (w / 2 + .48), y, .05, .44, h + .1, .06); for (let k = 0; k < 7; k++) P(g, BOX, std(0x0c2416, .8), x + s * (w / 2 + .48), y - h / 2 + .2 + k * (h - .3) / 6, .085, .36, .04, .02); }
      P(g, BOX, trim, x, y - h / 2 - .14, .15, w + .5, .07, .28); P(g, lowSph, snowMat, x, y - h / 2 - .09, .17, (w + .46) / 2, .09, .15); }
    for (const s of [-1, 1]) { P(g, BOX, trim, s * 12.88, 4, .05, .24, 8, .07); P(g, BOX, trim, s * 6.5, .16, .05, 12.8, .32, .07);
      const dl = new THREE.Group(); dl.position.set(s * 1.5, 0, .14); dl.rotation.y = s * 1.74; g.add(dl); P(dl, BOX, doorM, -s * .75, 1.68, 0, 1.5, 3.36, .07);
      for (const py of [.9, 2.4]) P(dl, BOX, std(0x47100f, .5), -s * .75, py, s * .04, 1.1, py < 1 ? 1.1 : 1.5, .02); P(dl, SPH, brass, -s * 1.32, 1.5, s * .07, .05);
      P(g, BOX, std(0x15171c, .5, { metalness: .6 }), s * 2.3, 2.95, .1, .2, .06, .2); P(g, BOX, Z.fade(glow(0xffc070, 1.5)), s * 2.3, 2.75, .12, .15, .3, .15); P(g, BOX, std(0x15171c, .5, { metalness: .6 }), s * 2.3, 2.58, .1, .2, .05, .2); L.add(s * 2.3, 2.75, .22, 0xffb45a, { size: .05, delay: .3 }); }
    const matT = tex(256, 128, (x) => { x.fillStyle = '#6a1016'; x.fillRect(0, 0, 256, 128); x.strokeStyle = '#e8c88a'; x.lineWidth = 6; x.strokeRect(8, 8, 240, 112); x.fillStyle = '#f2e6c8'; x.font = '700 38px Georgia'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('Come in!', 128, 66); });
    const dm = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.1).rotateX(-HPI), std(0xffffff, .95, { map: matT })); dm.position.set(0, .03, 1.15); g.add(dm);
    // icicles of real ice along every eave
    const ice = new THREE.MeshPhysicalMaterial({ color: 0xd6ebff, roughness: .06, transparent: true, opacity: .5, clearcoat: 1 }), ic = [];
    for (let i = 0; i < 170; i++) { const sgn = i % 2 ? 1 : -1, f = Math.random(), l = rnd(.14, .7) * (Math.random() > .85 ? 1.6 : 1); ic.push([sgn * 13.6 * (1 - f), 7.84 + 3.98 * f - l / 2, .52, l * .055, l, l * .055, Math.PI, 0, 0]); }
    for (let i = 0; i < 90; i++) { const sgn = i % 3 ? 1 : -1, l = rnd(.14, .6); ic.push([sgn > 0 ? rnd(13.2, 31.6) : rnd(-21.6, -13.2), 7.62 - l / 2, -3.72, l * .055, l, l * .055, Math.PI, 0, 0]); }
    for (let i = 0; i < 40; i++) { const k = i % 8, wx = [-5.2, 5.2, -9.8, 9.8][k % 4], wy = k < 4 ? 1.0 : 4.95, l = rnd(.08, .26); ic.push([wx + rnd(-1.1, 1.1), wy - l / 2, .26, l * .06, l, l * .06, Math.PI, 0, 0]); }
    inst(Z, new THREE.ConeGeometry(1, 1, 6), ice, ic);
    // snow shovelled off the path, drifted against the house and heaped round the trees
    const bank = []; for (let z = 1.6; z < 25.4; z += .8) for (const s of [-1, 1]) bank.push([s * rnd(2.05, 2.5), -.02, z + rnd(-.2, .2), rnd(.45, .8), rnd(.1, .22), rnd(.5, .8), 0, rnd(0, 3), 0]);
    for (let x = -12.6; x <= 12.6; x += .9) { if (Math.abs(x) < 3.9) continue; bank.push([x, -.02, rnd(.35, .6), rnd(.7, 1.1), rnd(.16, .34), rnd(.4, .6)]); }
    for (const [tx, tz, r] of [[-12.4, 6.2, 1.5], [12.4, 6.2, 1.5], [-12.6, 22.6, 1.3], [12.6, 22.6, 1.3], [-10.8, 12.4, .8], [10.8, 12.4, .8]]) for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283; bank.push([tx + Math.cos(a) * r * .7, -.03, tz + Math.sin(a) * r * .7, r * rnd(.5, .7), rnd(.14, .24), r * rnd(.5, .7)]); }
    for (let z = 1; z < 25.6; z += 1.1) for (const s of [-1, 1]) bank.push([s * rnd(14.3, 14.9), -.03, z, rnd(.6, 1), rnd(.14, .3), rnd(.7, 1.1)]);
    inst(Z, lowSph, snowMat, bank);
    for (const [x, z] of [[-14.6, 1], [14.6, 1], [-14.6, 13.3], [14.6, 13.3], [-14.6, 25.6], [14.6, 25.6]]) P(g, lowSph, snowMat, x, 1.52, z, .1, .06, .1);
  }

  // =============================== 1 — TUNNEL OF LIGHTS ===============================
  {
    const Z = tunnel, L = Z.L;
    for (let i = 0; i < 640; i++) { const f = i / 640, a = f * 6.283 * 9, s = Math.max(0, Math.sin(a)); if (Math.sin(a) < -.05) continue; L.add(Math.cos(a) * 1.72, .04 + s * 3.42, -.5 - f * 15, 0xffffff, { size: .03, mode: MODE.chase, idx: i, period: 70, speed: 1.5, delay: f * .9 }); }
    for (const sg of [-1, 1]) strPath(L, [[sg * 1.98, .05, -.4], [sg * 1.98, .05, -15.6]], .12, PAL.white, { size: .028, mode: MODE.chase, period: 24, speed: 2, delay0: 0, delay1: .9 });
    for (let i = 0; i < 12; i++) { const z = -1.2 - i * 1.25, y = 3.15 - (i % 3) * .22, r = .13 + (i % 2) * .05; orn(Z, 0, y, z, r, JEWEL[i % JEWEL.length]); for (let j = 1; j < 5; j++) L.add(0, y + r + j * .1, z, 0xffe2a0, { size: .012 }); }
    for (const z of [-4, -8, -12]) sculpt(L, 'flake', -.25, 3.66, z, .5, 0, PAL.white, { size: .018, sp: .04 });
  }

  // =============================== 2 — BLOW-UP BALLROOM ===============================
  {
    const Z = hall, L = Z.L, g = Z.group, cx = 0, cz = -26;
    // light sculptures on the walls under the curtain lights
    sculpt(L, 'bell', -9.78, 1, -22.3, 2, HPI, PAL.gold); sculpt(L, 'star', -9.78, 1, -29.1, 2.1, HPI, PAL.white); sculpt(L, 'tree', 9.78, .9, -23.7, 1.9, -HPI, PAL.green); sculpt(L, 'angel', 9.78, .9, -31.4, 2, -HPI, PAL.white);
    sculpt(L, 'star', -4.6, 1.2, -35.78, 1.9, 0, PAL.gold); sculpt(L, 'bell', 2.2, 1.1, -35.78, 1.8, 0, PAL.red); sculpt(L, 'tree', -3.6, .9, -16.22, 1.9, Math.PI, PAL.green); sculpt(L, 'flake', 8.9, 1.1, -16.22, 2, Math.PI, PAL.ice);
    word(L, 'HOHOHO', -3.16, 5.62, -35.76, .8, 0, [PAL.red, PAL.white, PAL.green], { size: .03, mode: MODE.alt, speed: .7, sp: .07 });
    // giant ornaments hanging from the ceiling
    for (let i = 0; i < 34; i++) { const a = i / 34 * 6.283 + rnd(-.08, .08), rr = rnd(4.6, 8.6), x = THREE.MathUtils.clamp(cx + Math.cos(a) * rr, -9, 9), z = THREE.MathUtils.clamp(cz + Math.sin(a) * rr, -35, -17), r = rnd(.14, .3), y = rnd(4.6, 5.9);
      orn(Z, x, y, z, r); P(g, CYL, std(0xf7c531, .3, { metalness: .8 }), x, y + r + .04, z, r * .22, .1, r * .22); for (let j = 1; j * .14 < 6.95 - y - r; j++) L.add(x, y + r + .06 + j * .14, z, 0xffe2a0, { size: .013, delay: .2 }); }
    // sweeping spot beams
    const beamU = { value: 0 }; (Z.extraOn ??= []).push(beamU);
    const beamGeo = new THREE.ConeGeometry(1.5, 7, 28, 1, true).translate(0, -3.5, 0);
    [[-7, -19, 0xff3a3a], [7, -19, 0x3aff6a], [-7, -33, 0x4a7dff], [7, -33, 0xffc23a]].forEach(([x, z, hex], i) => { const m = new THREE.Mesh(beamGeo, new THREE.ShaderMaterial({ transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, uniforms: { uOn: beamU, uC: { value: new THREE.Color(hex) } },
      vertexShader: 'varying float vH; varying vec3 vN; varying vec3 vV; void main(){ vH = 1. + position.y / 7.; vec4 mv = modelViewMatrix * vec4(position, 1.); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }',
      fragmentShader: 'uniform float uOn; uniform vec3 uC; varying float vH; varying vec3 vN; varying vec3 vV; void main(){ float e = pow(abs(dot(normalize(vN), normalize(vV))), 1.5); gl_FragColor = vec4(uC * (.012 + .1 * vH * vH) * e * uOn, 1.); }' }));
      m.position.set(x, 6.95, z); m.renderOrder = 7; g.add(m); P(g, CYL, std(0x15171c, .4, { metalness: .7 }), x, 6.85, z, .18, .3, .18); const spot = Z.add(Z.fade(groundGlow(hex, 4.2, .3)));
      Z.anim.push((dt, t) => { const ax = Math.sin(t * .5 + i * 1.7) * .5 + (z < cz ? -.35 : .35), az = Math.cos(t * .37 + i * 2.3) * .5 + (x < 0 ? .3 : -.3); m.rotation.set(ax, 0, az); spot.position.set(x + Math.sin(az) * 6.9, .04, z - Math.sin(ax) * 6.9); }); });
    // velvet ropes round the snow globe, floor medallion, present stacks, tinsel swags
    const brass = std(0xd9a83a, .3, { metalness: .9 }); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283, a2 = (i + 1) / 10 * 6.283, x = cx + Math.cos(a) * 3.4, z = cz + Math.sin(a) * 3.4; P(g, CYL, brass, x, .5, z, .04, 1, .04); P(g, CYL, brass, x, .03, z, .16, .06, .16); P(g, SPH, brass, x, 1.03, z, .07);
      garland(Z, [x, .95, z], [cx + Math.cos(a2) * 3.4, .95, cz + Math.sin(a2) * 3.4], .22, null, [0, 0], 0x8a0f1c); Z.obst.push([x, z, .12]); }
    const med = new THREE.Mesh(new THREE.RingGeometry(2.15, 4.4, 64).rotateX(-HPI), std(0xffffff, .3, { metalness: .2, map: tex(512, 512, (x) => { x.fillStyle = '#1a0c08'; x.fillRect(0, 0, 512, 512); x.translate(256, 256); for (let i = 0; i < 24; i++) { x.rotate(6.283 / 24); x.fillStyle = i % 2 ? '#b8892c' : '#5a1018'; x.beginPath(); x.moveTo(0, 0); x.lineTo(30, -250); x.lineTo(-30, -250); x.fill(); } x.strokeStyle = '#e8c060'; x.lineWidth = 10; x.beginPath(); x.arc(0, 0, 246, 0, 7); x.stroke(); x.beginPath(); x.arc(0, 0, 150, 0, 7); x.stroke(); }) })); med.position.set(cx, .006, cz); g.add(med);
    [[-8.7, -17.3], [8.8, -17.2], [8.9, -34.9]].forEach(([x, z], k) => { [[0, 0, 1.3, 0], [.9, .3, .9, 0], [-.2, 1.0, .8, 1.3], [.1, .2, .6, 2.1]].forEach(([dx, dz, s, y], i) => { const gf = gift(s, s * .85, s, [0xc8102e, 0x1c9c4a, 0x2a66ff, 0xa04cff][(i + k) % 4], [0xf7c531, 0xffffff][i % 2], .3); gf.position.set(x + dx * (x < 0 ? 1 : -1), i === 2 ? 1.1 : 0, z + (i === 3 ? 1.1 : dz) * (z < cz ? 1 : -1)); gf.rotation.y = rnd(-.3, .3); g.add(gf); Z.fade(gf); }); Z.obst.push([x, z, 1.4]); });
    for (let i = 0; i < 8; i++) { const a = [-9.72, -35.72], w = i < 4; const u0 = -8 + (i % 4) * 4.2; w ? garland(Z, [u0, 3.5, -35.72], [u0 + 4, 3.5, -35.72], .5, PAL.gold, [0, 1]) : garland(Z, [-9.72, 3.5, -34 + (i % 4) * 4.3], [-9.72, 3.5, -30 + (i % 4) * 4.3], .5, PAL.gold, [1, 0]); }
    for (let i = 0; i < 4; i++) garland(Z, [9.72, 3.5, -34 + i * 4.3 + (i > 1 ? 1.3 : 0)], [9.72, 3.5, -30.6 + i * 4.3 + (i > 1 ? 1.3 : 0)], .5, PAL.gold, [-1, 0]);
    for (const [x, z, ry] of [[-9.6, -24.9, HPI], [-9.6, -31.6, HPI], [9.6, -29, -HPI], [0, -35.62, 0]]) wreath(Z, x, 4.2, z, .5, ry);
  }

  // =============================== 3 — CANDY CANE LANE ===============================
  {
    const Z = candy, L = Z.L, g = Z.group, gm = (hex, e = .5, r = .35) => Z.fade(std(hex, r, { emissive: hex, emissiveIntensity: e }));
    // wrapped sweets turning overhead
    const wrapGeo = new THREE.SphereGeometry(1, 20, 14);
    for (let i = 0; i < 11; i++) { const c = new THREE.Group(), hex = [0xff2a4a, 0x22c05a, 0xffc22a, 0x3a8cff, 0xff5ac0, 0xa04cff][i % 6], m = gm(hex, .6); c.position.set(rnd(18.6, 21.4), rnd(3.9, 4.35), -28.5 - i * 1.55); g.add(c);
      P(c, wrapGeo, m, 0, 0, 0, .34, .24, .24); for (const s of [-1, 1]) P(c, CONE, m, s * .46, 0, 0, .2, .3, .2, 0, 0, s * HPI); P(c, TOR(.235, .03), gm(0xffffff, .5), 0, 0, 0, 1, 1, 1, 0, HPI);
      for (let j = 1; j < 8; j++) L.add(c.position.x, c.position.y + .24 + j * .16, c.position.z, 0xffffff, { size: .012 }); Z.anim.push((dt, t) => { c.rotation.y = t * (.4 + i * .05) + i; c.rotation.z = Math.sin(t + i) * .15; }); }
    // cotton-candy clouds along the ceiling edges
    const puff = [gm(0xffa8d0, .34, .9), gm(0x9fd8ff, .3, .9), gm(0xfff0f6, .3, .9)]; const puffs = [[], [], []];
    for (let k = 0; k < 9; k++) { const x = k % 2 ? rnd(15, 16.6) : rnd(23.4, 25), z = -22.5 - k * 2.6, y = rnd(4.9, 5.4); for (let j = 0; j < 6; j++) puffs[(k + (j > 3 ? 2 : 0)) % 3].push([x + rnd(-.7, .7), y + rnd(-.2, .25), z + rnd(-.6, .6), rnd(.32, .6)]); }
    puffs.forEach((it, i) => inst(Z, lowSph, puff[i], it));
    // gumball machine
    { const x = 24.3, z = -27.2; P(g, CYL, gm(0xd81222, .3), x, .55, z, .55, 1.1, .55); P(g, CYL, gm(0xf7c531, .5), x, 1.14, z, .62, .1, .62); P(g, CYL, gm(0xd81222, .3), x, 3.02, z, .4, .16, .4); P(g, SPH, gm(0xf7c531, .5), x, 3.16, z, .1); P(g, BOX, std(0x22252c, .4, { metalness: .8 }), x - .2, .55, z - .56, .26, .34, .06);
      const balls = []; for (let i = 0; i < 150; i++) { const a = rnd(0, 6.283), u = rnd(-1, .25), s = Math.sqrt(1 - u * u) * Math.cbrt(Math.random()); balls.push([x + Math.cos(a) * s * .78, 2.1 + u * .8, z + Math.sin(a) * s * .78, .1, .1, .1, 0, 0, 0, JEWEL[i % 8]]); }
      const bm = inst(Z, lowSph, Z.fade(std(0xffffff, .25, { emissive: 0x666666, emissiveIntensity: .5 })), balls); P(g, SPH, new THREE.MeshPhysicalMaterial({ color: 0xdff0ff, transparent: true, opacity: .16, roughness: .04, clearcoat: 1, depthWrite: false }), x, 2.1, z, .95).renderOrder = 5; Z.obst.push([x, z, .9]); ring(L, x, 1.22, z, .66, 30, PAL.candy, { size: .028, mode: MODE.chase, period: 10 }); }
    // cupcakes
    const cupGeo = new THREE.CylinderGeometry(1, .72, 1, 24);
    [[24.5, -34.6, 0xff8fbe], [15.4, -37.6, 0x9fd8ff], [24.5, -44.8, 0xfff0a0], [15.3, -28.9, 0xc8a0ff]].forEach(([x, z, hex], i) => { const s = 1 + (i % 2) * .25; P(g, cupGeo, gm([0xd81222, 0x2a66ff, 0x1c9c4a, 0xff5aa8][i], .3, .6), x, .4 * s, z, .55 * s, .8 * s, .55 * s);
      for (let j = 0; j < 4; j++) P(g, TOR(.4 - j * .1, .17), gm(hex, .45, .5), x, (.92 + j * .23) * s, z, s, s, s, HPI); P(g, SPH, gm(0xe01226, .7, .2), x, 1.86 * s, z, .14 * s); Z.obst.push([x, z, .6 * s]);
      for (let j = 0; j < 14; j++) { const a = rnd(0, 6.283); L.add(x + Math.cos(a) * .42 * s, rnd(.95, 1.5) * s, z + Math.sin(a) * .42 * s, PAL.multi[j % 5], { size: .02 }); } });
    // donuts on the walls
    [[14.2, 2.4, -22.4, HPI, 0xff8fbe], [14.2, 2.2, -31.6, HPI, 0xfff0a0], [25.8, 2.6, -24.4, -HPI, 0x9fd8ff], [25.8, 2.3, -39.6, -HPI, 0xff8fbe], [14.2, 2.5, -42.3, HPI, 0xc8a0ff]].forEach(([x, y, z, ry, hex]) => { const d = new THREE.Group(); d.position.set(x, y, z); d.rotation.y = ry; g.add(d);
      P(d, TOR(.5, .24), gm(0xb5713a, .25, .7)); P(d, TOR(.5, .2), gm(hex, .5, .4), 0, 0, .1, 1, 1, .7); for (let j = 0; j < 22; j++) { const a = rnd(0, 6.283), rr = rnd(.38, .62); P(d, BOX, gm(JEWEL[j % 8], .8), Math.cos(a) * rr, Math.sin(a) * rr, .25, .08, .025, .025, 0, 0, rnd(0, 3)); } });
    // peppermint stepping stones down both sides of the walk
    const stone = Z.fade(new THREE.MeshStandardMaterial({ map: swirls[0], emissiveMap: swirls[0], emissive: 0xffffff, emissiveIntensity: .35, roughness: .3 })), st = [];
    for (let z = -28.6; z > -45.6; z -= .78) for (const x of [18.25, 21.75]) st.push([x, .02, z, .2, .04, .2, 0, rnd(0, 6), 0]); inst(Z, CYL, stone, st);
    for (const x of [18.25, 21.75]) strPath(L, [[x, .09, -28.4], [x, .09, -45.6]], .39, PAL.candy, { size: .024, mode: MODE.chase, period: 10, speed: 1.2 });
    // gingerbread house trim
    const icing = [], drops = []; for (let i = 0; i < 26; i++) for (const sg of [-1, 1]) icing.push([20 + sg * (2.12 - i * .083), 2.2 + i * .068, -22.82, .075]);
    for (let i = 0; i < 44; i++) { const sg = i % 2 ? 1 : -1, f = Math.random(), d = rnd(-1.1, 1.1); drops.push([20 + sg * (2.05 - f * 1.9), 2.36 + f * 1.56, -21.5 + d, .09, .11, .09, 0, 0, sg * -.72, [0xff2a3a, 0x22d05a, 0xffc22a, 0x3a8cff, 0xff5ac0][i % 5]]); }
    for (let x = 18.3; x <= 21.7; x += .17) icing.push([x, .08, -22.64, .07]); inst(Z, lowSph, gm(0xffffff, .5), icing); inst(Z, lowSph, Z.fade(std(0xffffff, .5, { emissive: 0x777777, emissiveIntensity: .6 })), drops);
    for (const sg of [-1, 1]) { const c = candyCane(1.7, .6); c.position.set(20 + sg * .52, 0, -22.72); c.rotation.y = sg > 0 ? Math.PI : 0; g.add(c); Z.fade(c); }
    P(g, BOX, gm(0x9a5a2a, .3, .8), 21.1, 3.5, -21.8, .5, 1, .5); P(g, BOX, gm(0xffffff, .4), 21.1, 4.04, -21.8, .62, .12, .62);
    sign(Z, 'Sweet Shop', '#ff8fd0', 2.6, 20, 2.55, -22.74, Math.PI, { k: 1.2 });
    for (let i = 0; i < 5; i++) { const l = new THREE.Group(), hex = [0xff2a3a, 0x22d05a, 0xffc22a, 0x3a8cff, 0xff5ac0][i]; l.position.set(17.7 + i * 1.05 + (i > 1 ? .5 : 0), 0, -23.2 - (i % 2) * .25); P(l, CYL, gm(0xffffff, .4), 0, .3, 0, .02, .6, .02); P(l, SPH, gm(hex, .9, .3), 0, .68, 0, .13); g.add(l); }
    for (let i = 0; i < 12; i++) garland(Z, [14.25, 3.3, -44.8 + i * 1.6 + (i > 9 ? 3.4 : 0)], [14.25, 3.3, -43.4 + i * 1.6 + (i > 9 ? 3.4 : 0)], .3, PAL.pink, [1, 0], [0xff8fbe, 0xffffff, 0xff5aa8][i % 3]);
    for (let i = 0; i < 15; i++) garland(Z, [25.75, 3.3, -44.8 + i * 1.6], [25.75, 3.3, -43.4 + i * 1.6], .3, PAL.pink, [-1, 0], [0xff8fbe, 0xffffff, 0xff5aa8][i % 3]);
  }

  // =============================== 4 — FROZEN GROTTO ===============================
  {
    const Z = grotto, L = Z.L, g = Z.group, cx = 20, cz = -56, ext = (Z.extraOn ??= []);
    // skaters circling under the snowflake, with a rink edge
    const sk = [1.5, 1.2, 1.35].map((h, i) => { const p = figure('penguin', h, Z.M), w = new THREE.Group(); w.add(p); g.add(w); return w; });
    Z.anim.push((dt, t) => sk.forEach((w, i) => { const a = t * .55 + i * 2.2 + Math.sin(t * .4 + i) * .3, r = 3.1 + Math.sin(t * .3 + i * 2) * .35; w.position.set(cx + Math.cos(a) * r, 0, cz + Math.sin(a) * r); w.rotation.set(0, -a, Math.sin(t * 2.2 + i * 2) * .16); }));
    ring(L, cx, .06, cz, 4.45, 150, PAL.ice, { size: .03, mode: MODE.chase, period: 25, speed: .8, delay: .3 });
    const mounds = []; for (let i = 0; i < 30; i++) { const a = i / 30 * 6.283; mounds.push([cx + Math.cos(a) * 4.75, 0, cz + Math.sin(a) * 4.75, rnd(.4, .6), rnd(.14, .24), rnd(.3, .45), 0, -a, 0]); }
    for (let i = 0; i < 46; i++) { const s = i % 4, u = rnd(-9.4, 9.4); if ((s === 0 || s === 2) && Math.abs(u) < 2.4) continue; mounds.push([s === 0 ? 10.5 : s === 1 ? 29.5 : cx + u, 0, s === 2 ? -46.5 : s === 3 ? -65.5 : cz + u, rnd(.6, 1.2), rnd(.2, .45), rnd(.6, 1.1)]); }
    inst(Z, lowSph, std(0xdfe9f6, .9, { emissive: 0x1a3a66, emissiveIntensity: .5 }), mounds);
    // stalactites and boulders
    const iceM = new THREE.MeshPhysicalMaterial({ color: 0xa8dcff, emissive: 0x1f6fff, emissiveIntensity: .35, roughness: .1, flatShading: true, transparent: true, opacity: .85, clearcoat: 1 }); Z.fade(iceM);
    const stal = []; for (let i = 0; i < 110; i++) { const l = rnd(.4, 1.7); stal.push([rnd(10.6, 29.4), 7 - l / 2, rnd(-65.4, -46.6), l * rnd(.08, .13), l, l * rnd(.08, .13), Math.PI, rnd(0, 6), 0]); } inst(Z, new THREE.ConeGeometry(1, 1, 5), iceM, stal);
    const rocks = []; for (let i = 0; i < 40; i++) { const s = i % 4, u = rnd(-9.6, 9.6), r = rnd(.4, 1.1); if ((s === 0 || s === 2) && Math.abs(u) < 2.4) continue; rocks.push([s === 0 ? 10.3 : s === 1 ? 29.7 : cx + u, r * .4, s === 2 ? -46.3 : s === 3 ? -65.7 : cz + u, r, r * rnd(.6, 1.1), r, rnd(0, 3), rnd(0, 3), 0]); }
    inst(Z, new THREE.IcosahedronGeometry(1, 0), std(0x16324e, .5, { flatShading: true, metalness: .2 }), rocks);
    // northern lights shimmering on two walls
    const aurU = { value: 0 }; ext.push(aurU);
    const aur = (w, x, y, z, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, 4.6, 1, 1), new THREE.ShaderMaterial({ transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, uniforms: { uTime: G.uTime, uOn: aurU, uCalm: G.uCalm },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: 'uniform float uTime, uOn, uCalm; varying vec2 vUv; void main(){ float t = uTime * mix(.25, .1, uCalm); float x = vUv.x * 7.; float w = sin(x + t + sin(x * 2.3 - t * 1.3) * .8) * .5 + .5; float base = .25 + .2 * sin(x * .7 + t * .6); float v = smoothstep(base - .25, base, vUv.y) * smoothstep(1., base + .1, vUv.y); float rays = .6 + .4 * sin(vUv.x * 160. + t * 2. + sin(vUv.y * 6.)); vec3 c = mix(vec3(.05, .95, .5), vec3(.5, .25, 1.), vUv.y); gl_FragColor = vec4(c * v * w * w * rays * .5 * uOn * smoothstep(0., .06, vUv.x) * smoothstep(1., .94, vUv.x), 1.); }' }));
      m.position.set(x, y, z); m.rotation.y = ry; m.renderOrder = 2; g.add(m); };
    aur(19.4, cx, 4.4, -65.78, 0); aur(19.4, 29.78, 4.4, cz, -HPI);
    // snowflake sculptures on the walls, ice pillars at the way out, floor gobos
    sculpt(L, 'flake', 10.24, 1.3, -49.2, 1.8, -HPI, PAL.ice, { sp: .06 }); sculpt(L, 'flake', 14.4, 1.4, -65.74, 1.9, 0, PAL.white, { sp: .06 }); sculpt(L, 'flake', 23.9, 1.2, -65.74, 2.3, 0, PAL.ice, { sp: .06 }); sculpt(L, 'flake', 29.74, 1.4, -51.2, 1.9, HPI, PAL.white, { sp: .06 }); sculpt(L, 'flake', 29.74, 1.3, -58.2, 1.6, HPI, PAL.ice, { sp: .06 });
    const pillar = new THREE.CylinderGeometry(1, 1.15, 1, 6); for (const z of [-58.3, -53.7]) { P(g, pillar, iceM, 10.75, 1.7, z, .36, 3.4, .36); P(g, crystalTop(), iceM, 10.75, 3.75, z, .36, .7, .36); spiral(L, 10.75, z, .1, 3.3, .44, .44, 5, 70, PAL.ice, { size: .026 }); Z.obst.push([10.75, z, .5]); }
    function crystalTop() { return new THREE.ConeGeometry(1, 1, 6); }
    const gobo = tex(256, 256, (x) => { x.translate(128, 128); x.strokeStyle = '#fff'; x.lineCap = 'round'; x.lineWidth = 9; for (let a = 0; a < 6; a++) { x.rotate(6.283 / 6); x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -110); x.stroke(); for (const d of [40, 72]) for (const s of [-1, 1]) { x.beginPath(); x.moveTo(0, -d); x.lineTo(s * (112 - d) * .6, -d - (112 - d) * .6); x.stroke(); } } });
    [[15.5, -53], [24.6, -60], [16, -62.5], [24, -50.5], [20, -48.6]].forEach(([x, z], i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-HPI), Z.fade(new THREE.MeshBasicMaterial({ map: gobo, color: new THREE.Color(i % 2 ? 0x66ccff : 0xdfeaff).multiplyScalar(.45), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }))); m.scale.setScalar(2.4 + (i % 3) * .5); m.position.set(x, .025, z); m.renderOrder = 2; g.add(m); Z.anim.push((dt) => m.rotation.y += dt * (i % 2 ? .25 : -.2)); });
    // the ice-fishing penguin by the igloo
    { const x = 23.4, z = -48.3, p = figure('penguin', 1.15, Z.M); p.position.set(x, 0, z); p.rotation.y = 2.4; g.add(p); P(g, CYL, std(0x02060c, 1), x + .75, .012, z - .75, .42, .02, .42); P(g, TOR(.44, .05), std(0xdfe9f6, .9), x + .75, .03, z - .75, 1, 1, 1, HPI);
      P(g, CYL, std(0x6b4a2a, .8), x + .42, .95, z - .42, .014, 1.1, .014, .9, -.78, 0); P(g, CYL, std(0xeeeeee, .5), x + .75, .52, z - .75, .004, .9, .004); const fish = P(g, SPH, Z.fade(std(0xff8a1e, .4, { emissive: 0xff8a1e, emissiveIntensity: .7 })), x + .75, .2, z - .75, .13, .07, .04); Z.anim.push((dt, t) => { fish.position.y = .22 + Math.abs(Math.sin(t * 1.4)) * .3; fish.rotation.z = Math.sin(t * 9) * .4; }); Z.obst.push([x, z, .45]); }
    P(g, lowSph, std(0xffffff, .8, { emissive: 0x3a5a8a, emissiveIntensity: .35 }), 25.1, .55, -51.35, .75, .95, .75); P(g, SPH, glow(0xffb45a, 1.6), 24.85, .5, -51.75, .42, .62, .3);
    for (let i = 0; i < 16; i++) orn(Z, rnd(11, 29), rnd(3.3, 4.6), rnd(-65, -47), rnd(.1, .2), [0xbfe9ff, 0xffffff, 0x66ccff, 0x8a9cff][i % 4]);
  }

  // =============================== 5 — SANTA'S WORKSHOP ===============================
  {
    const Z = shop, L = Z.L, g = Z.group, wood = std(0x3a2416, .85), gm = (hex, e = .35, r = .45) => Z.fade(std(hex, r, { emissive: hex, emissiveIntensity: e }));
    // rug under the tree
    const rug = new THREE.Mesh(new THREE.CircleGeometry(3.5, 64).rotateX(-HPI), std(0xffffff, .95, { map: tex(512, 512, (x) => { x.fillStyle = '#7a1420'; x.fillRect(0, 0, 512, 512); x.translate(256, 256); x.strokeStyle = '#e8c88a'; x.lineWidth = 8; for (const r of [246, 226, 120]) { x.beginPath(); x.arc(0, 0, r, 0, 7); x.stroke(); } x.fillStyle = '#1c6b3a'; for (let i = 0; i < 16; i++) { x.rotate(6.283 / 16); x.beginPath(); x.moveTo(0, -215); x.lineTo(16, -180); x.lineTo(0, -140); x.lineTo(-16, -180); x.fill(); } }) })); rug.position.set(-3.5, .008, -56.5); g.add(rug);
    // the Wrap-O-Matic and its conveyor
    { const mx = 5.08, steel = std(0x9aa3b0, .35, { metalness: .85 }), body = gm(0x1c7a3c, .12, .5);
      box(g, body, 4.3, 5.84, 0, 2.5, -50.2, -48.2); box(g, gm(0xc8102e, .15, .5), 4.25, 5.84, 2.5, 2.7, -50.25, -48.2); box(g, std(0x050505, 1), 4.6, 5.56, .9, 1.7, -50.24, -50.1); P(g, CONE, steel, mx, 3.25, -49.2, .7, 1.1, .7, Math.PI); P(g, CYL, steel, 5.5, 4.1, -48.6, .13, 2.8, .13);
      for (let i = 0; i < 3; i++) { P(g, CYL, std(0xf2f2ee, .4), 4.29, 2.05, -48.6 - i * .5, .15, .04, .15, 0, 0, HPI); const nd = P(g, BOX, std(0xc8102e, .4), 4.26, 2.05, -48.6 - i * .5, .02, .13, .02); Z.anim.push((dt, t) => nd.rotation.x = Math.sin(t * (1.3 + i * .7) + i) * 1.1); }
      for (let i = 0; i < 6; i++) L.add(4.27, 1.5 - (i >> 1) * .22, -48.6 - (i % 2) * .5 - .25, [0xff2a1a, 0x18e63c, 0xffb018][i % 3], { size: .04, mode: MODE.alt, idx: i, speed: 2.2 });
      sign(Z, 'Wrap-O-Matic', '#7dffa0', 1.9, 4.27, 2.38, -49.2, -HPI, { k: 1.15 });
      box(g, std(0x15171c, .7), 4.56, 5.6, .8, .9, -53.3, -50.2); for (const z of [-53.2, -51.8, -50.4]) for (const x of [4.62, 5.54]) P(g, CYL, steel, x, .4, z, .04, .8, .04); for (let z = -53.25; z < -50.2; z += .3) P(g, CYL, steel, 5.08, .86, z, .05, 1.1, .05, 0, 0, HPI);
      const belt = [0xc8102e, 0x2a66ff, 0xa04cff, 0xf7c531, 0x1c9c4a].map((hex, i) => { const s = .34 + (i % 3) * .07, gf = gift(s, s * .8, s, hex, i % 2 ? 0xffffff : 0xf7c531, .3); g.add(gf); Z.fade(gf); return gf; });
      Z.anim.push((dt, t) => belt.forEach((gf, i) => { const u = (t * .42 + i * .62) % 3.1; gf.position.set(mx + Math.sin(i * 5) * .12, .92, -50.25 - u); gf.rotation.y = i; gf.visible = u > .08; }));
      box(g, wood, 4.6, 5.56, 0, .62, -54.15, -53.4); const cg = gift(.4, .34, .4, 0xc8102e); cg.position.set(5, .5, -53.8); cg.rotation.set(.3, .5, .2); g.add(cg); Z.fade(cg);
      Z.obst.push([5.1, -49.3, 1.15], [5.1, -51.3, .75], [5.1, -52.7, .75], [5.1, -53.7, .7]); Z.light(3.2, 2.6, -51.4, 0x9fffc0, 1.3, 8); }
    // frosty windows with wreaths
    const nightTex = tex(256, 256, (x) => { const gr = x.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#0a1a3c'); gr.addColorStop(1, '#274a86'); x.fillStyle = gr; x.fillRect(0, 0, 256, 256); x.fillStyle = '#dfeaff'; for (let i = 0; i < 90; i++) { x.globalAlpha = rnd(.3, 1); x.beginPath(); x.arc(rnd(0, 256), rnd(0, 256), rnd(1, 3.2), 0, 7); x.fill(); } x.globalAlpha = 1; x.fillStyle = '#eef4ff'; x.beginPath(); x.moveTo(0, 256); x.quadraticCurveTo(128, 190, 256, 256); x.fill();
      for (const [cx2, cy2] of [[0, 0], [256, 0]]) { const fr = x.createRadialGradient(cx2, cy2, 0, cx2, cy2, 110); fr.addColorStop(0, 'rgba(235,245,255,.9)'); fr.addColorStop(1, 'rgba(235,245,255,0)'); x.fillStyle = fr; x.fillRect(0, 0, 256, 256); } x.fillStyle = '#2a190e'; x.fillRect(122, 0, 12, 256); x.fillRect(0, 122, 256, 12); x.strokeStyle = '#2a190e'; x.lineWidth = 18; x.strokeRect(0, 0, 256, 256); });
    const nm = Z.fade(new THREE.MeshBasicMaterial({ map: nightTex, color: new THREE.Color(.75, .8, .95) }));
    for (const x of [-7.2, 2.8]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.5), nm); m.position.set(x, 3.1, -63.83); g.add(m); wreath(Z, x, 3.1, -63.72, .34); box(g, wood, x - 1, x + 1, 2.24, 2.32, -63.85, -63.62); garland(Z, [x - .95, 3.92, -63.75], [x + .95, 3.92, -63.75], .16, PAL.warm, [0, 1]); }
    // armchair, milk and cookies, toy sack, lists, lanterns, candles, blocks, teddies
    { const ch = new THREE.Group(), fab = gm(0x1c5a34, .08, .9); ch.position.set(-10.1, 0, -52.6); ch.rotation.y = 2.0; g.add(ch); P(ch, BOX, fab, 0, .42, 0, .95, .3, .9); P(ch, BOX, fab, 0, .95, -.4, .95, 1.1, .22); for (const s of [-1, 1]) { P(ch, BOX, fab, s * .5, .62, 0, .2, .55, .9); P(ch, CYL, wood, s * .4, .13, .35, .04, .26, .04); P(ch, CYL, wood, s * .4, .13, -.35, .04, .26, .04); } P(ch, BOX, gm(0xd81222, .2, .9), 0, .64, .05, .6, .14, .55); Z.obst.push([-10.1, -52.6, .7]);
      P(g, CYL, wood, -9.2, .32, -53.6, .04, .64, .04); P(g, CYL, wood, -9.2, .66, -53.6, .32, .04, .32); P(g, CYL, gm(0xffffff, .5, .2), -9.28, .8, -53.56, .055, .22, .055); P(g, CYL, std(0xf2f2ee, .4), -9.08, .69, -53.66, .13, .02, .13); for (let i = 0; i < 3; i++) P(g, CYL, std(0xb5713a, .8), -9.08 + i * .03, .715 + i * .022, -53.66, .08, .02, .08); Z.obst.push([-9.2, -53.6, .35]);
      P(g, SPH, std(0x7a5232, .95), -8.3, .62, -49.5, .72, .68, .66); P(g, TOR(.3, .07), std(0xe8c88a, .8), -8.3, 1.2, -49.5, 1, 1, 1, HPI); [[0xc8102e, -.25, 1.32, .1], [0x2a66ff, .2, 1.3, -.1], [0x1c9c4a, 0, 1.45, .15]].forEach(([hex, dx, y, dz]) => { const gf = gift(.3, .26, .3, hex); gf.position.set(-8.3 + dx, y - .13, -49.5 + dz); gf.rotation.set(rnd(-.3, .3), rnd(0, 3), rnd(-.3, .3)); g.add(gf); Z.fade(gf); }); Z.obst.push([-8.3, -49.5, .75]); }
    const listTex = tex(256, 420, (x) => { x.fillStyle = '#f2e6c8'; x.fillRect(0, 0, 256, 420); x.fillStyle = '#1c6b3a'; x.font = '700 34px Georgia'; x.textAlign = 'center'; x.fillText('NICE', 68, 46); x.fillStyle = '#a0122a'; x.fillText('NAUGHTY', 180, 46); x.strokeStyle = '#6b4a2a'; x.lineWidth = 2; x.beginPath(); x.moveTo(128, 20); x.lineTo(128, 400); x.stroke(); x.lineWidth = 3;
      for (let i = 0; i < 16; i++) { x.strokeStyle = '#3a2a1a'; x.beginPath(); x.moveTo(18, 78 + i * 21); x.lineTo(18 + rnd(50, 95), 78 + i * 21); x.stroke(); if (i < 3) { x.beginPath(); x.moveTo(146, 78 + i * 21); x.lineTo(146 + rnd(40, 80), 78 + i * 21); x.stroke(); } x.strokeStyle = '#1c6b3a'; x.beginPath(); x.moveTo(4, 74 + i * 21); x.lineTo(9, 80 + i * 21); x.lineTo(15, 68 + i * 21); x.stroke(); } });
    { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 2.05), Z.fade(std(0xffffff, .9, { map: listTex, emissive: 0xffffff, emissiveMap: listTex, emissiveIntensity: .22 }))); m.position.set(-11.83, 2.3, -60.2); m.rotation.y = HPI; g.add(m); for (const y of [3.36, 1.24]) P(g, CYL, wood, -11.8, y, -60.2, .05, 1.4, .05, HPI); }
    for (const [x, z] of [[-8, -53], [1.5, -53], [-8, -59], [1.5, -59], [-3.2, -50], [-3.2, -62]]) { P(g, CYL, std(0x15171c, .5), x, 4.75, z, .012, .7, .012); P(g, BOX, std(0x15171c, .5, { metalness: .6 }), x, 4.34, z, .26, .04, .26); P(g, BOX, Z.fade(glow(0xffb45a, 1.5)), x, 4.16, z, .2, .32, .2); P(g, BOX, std(0x15171c, .5, { metalness: .6 }), x, 3.98, z, .26, .04, .26); L.add(x, 4.16, z, 0xffb45a, { size: .07 }); }
    for (let i = 0; i < 4; i++) { const z = -57.7 + i * 1.15; P(g, CYL, gm(0xf6f0e0, .25, .6), -11.3, 2.82, z, .045, .32, .045); const f = P(g, SPH, Z.fade(glow(0xffc050, 2)), -11.3, 3.05, z, .035, .08, .035); L.add(-11.3, 3.06, z, 0xffb040, { size: .03, mode: MODE.twinkle, speed: 2 }); Z.anim.push((dt, t) => f.scale.y = .07 + Math.sin(t * 11 + i * 2) * .015); }
    garland(Z, [-10.95, 2.74, -58.15], [-10.95, 2.74, -53.85], .2, null);
    [...'TOYS'].forEach((ch, i) => { const t = tex(128, 128, (x) => { x.fillStyle = ['#c8102e', '#1c7a3c', '#2a56c8', '#e8a818'][i]; x.fillRect(0, 0, 128, 128); x.strokeStyle = '#f6efe0'; x.lineWidth = 10; x.strokeRect(9, 9, 110, 110); x.fillStyle = '#f6efe0'; x.font = '700 88px Georgia'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(ch, 64, 70); }); P(g, BOX, Z.fade(std(0xffffff, .6, { map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: .25 })), -.9 + i * .47, .2, -60.3 + (i % 2) * .08, .4, .4, .4, 0, rnd(-.25, .25), 0); });
    Z.obst.push([-.3, -60.3, .8]);
    [[-9.4, 1.03, -48.55, .5, .2], [-.6, 2.08, -48.55, .46, -.3], [2.2, .96, -63.1, .5, .1]].forEach(([x, y, z, h, ry]) => { const b = figure('bear', h, Z.M); b.position.set(x, y, z); b.rotation.y = ry + (z < -60 ? 0 : 0); if (z < -60) b.rotation.y = 0; g.add(b); });
    // garlands with lights round the room, hanging ornaments, toy soldiers on the bench
    for (let i = 0; i < 6; i++) { garland(Z, [-11.5 + i * 2.9, 4.55, -48.3], [-8.6 + i * 2.9, 4.55, -48.3], .4, PAL.multi, [0, -1]); if (i < 5) garland(Z, [-11.72, 4.55, -63.4 + i * 3], [-11.72, 4.55, -60.4 + i * 3], .4, PAL.multi, [1, 0]); }
    for (let i = 0; i < 26; i++) { const z = -50 - (i % 5) * 3, x = rnd(-11.2, 5.2), r = rnd(.08, .15), y = rnd(4.1, 4.7); orn(Z, x, y, z + .02, r); for (let j = 1; j * .12 < 5.0 - y - r; j++) L.add(x, y + r + j * .12, z + .02, 0xffe2a0, { size: .011 }); }
    for (let i = 0; i < 5; i++) { const n = figure('nutcracker', .55, Z.M); n.position.set(3.2 + i * .42, .96, -63.42); g.add(n); }
  }

  // =============================== 6 — STARLIGHT PASSAGE ===============================
  {
    const Z = stars, L = Z.L, g = Z.group;
    for (let z = -65.2; z > -81.5; z -= 1.45) { lum(Z, -4.5, z); lum(Z, -1.5, z); }
    // crescent moon and drifting clouds
    const ms = new THREE.Shape(); ms.absarc(0, 0, .62, 1.0, 5.283, false); ms.absarc(.42, 0, .527, -1.733, 1.733, true);
    const mg = new THREE.ExtrudeGeometry(ms, { depth: .14, bevelEnabled: true, bevelSize: .03, bevelThickness: .03, bevelSegments: 2 }).translate(0, 0, -.07), mm = Z.fade(glow(0xffe9a8, 1.5));
    const moons = [1, -1].map(s => { const m = new THREE.Mesh(mg, s > 0 ? mm : Z.fade(glow(0xffe9a8, .7))); m.position.set(-3, 3.3 * s, -73); m.rotation.z = .35; g.add(m); return m; }); Z.anim.push((dt, t) => moons.forEach(m => m.rotation.y = Math.sin(t * .4) * .5));
    for (let j = 1; j < 7; j++) L.add(-3, 3.95 + j * .08, -73, 0xffe2a0, { size: .012 });
    const cl = []; [[-4.1, 3.5, -67.4], [-1.9, 3.8, -70], [-4.2, 3.9, -75.4], [-1.8, 3.4, -77.6], [-3.4, 4, -79.8], [-2.4, 3.9, -66]].forEach(([x, y, z]) => { for (let j = 0; j < 6; j++) cl.push([x + rnd(-.5, .5), y + rnd(-.1, .14), z + rnd(-.25, .25), rnd(.18, .34), rnd(.14, .22), rnd(.18, .3)]); });
    inst(Z, lowSph, Z.fade(std(0xeef2ff, .95, { emissive: 0xbfd0ff, emissiveIntensity: .32 })), cl);
    // shooting stars streaking over your head, and a ribbon of light down the middle of the floor
    for (let i = 0; i < 7; i++) { const z = -65.5 - i * 2.3, sg = i % 2 ? 1 : -1; strPath(L, [[-3 - sg * 1.6, 4.3, z], [-3 + sg * 1.6, 3.9 - (i % 3) * .1, z - 1.5]], .05, PAL.white, { size: .018, mode: MODE.chase, period: 110, speed: 1.6 + (i % 3) * .5, phase: i * .23, delay: .3 + i * .08 }); }
    for (let i = 0; i < 12; i++) orn(Z, rnd(-4.4, -1.6), rnd(2.9, 4.1), -65 - i * 1.4, rnd(.07, .13), [0xf7c531, 0xe8e8f0, 0xffe2a0][i % 3]);
  }

  // =============================== 7 — GRAND FINALE ===============================
  {
    const Z = finale, L = Z.L, g = Z.group, cx = -3, cz = -98, ext = (Z.extraOn ??= []);
    // fireworks over the back fence
    { const bursts = [[-15, 19, -121, 5.3, 0], [-8, 24, -124, 6.7, 1.9], [0, 21, -120, 4.9, 3.1], [8, 23, -123, 7.3, .8], [-4, 27, -126, 8.1, 4.4], [13, 18, -119, 6.1, 2.6], [-20, 23, -116, 7.7, 5.2], [4, 28, -128, 9.2, 6.3]], per = 150, n = bursts.length * per;
      const q = new THREE.PlaneGeometry(1, 1), geo = new THREE.InstancedBufferGeometry(); geo.index = q.index; geo.setAttribute('position', q.attributes.position); geo.setAttribute('uv', q.attributes.uv);
      const aO = new Float32Array(n * 3), aD = new Float32Array(n * 3), aT = new Float32Array(n * 4);
      bursts.forEach(([x, y, z, period, phase], b) => { for (let i = 0; i < per; i++) { const k = b * per + i, u = Math.random() * 2 - 1, a = Math.random() * 6.283, s = Math.sqrt(1 - u * u), sp = 12 * (.8 + Math.random() * .3) * (b % 3 === 1 && i % 2 ? .55 : 1); aO.set([x, y, z], k * 3); aD.set([Math.cos(a) * s * sp, u * sp, Math.sin(a) * s * sp], k * 3); aT.set([period, phase, b * .173, Math.random()], k * 4); } });
      geo.setAttribute('aO', new THREE.InstancedBufferAttribute(aO, 3)); geo.setAttribute('aD', new THREE.InstancedBufferAttribute(aD, 3)); geo.setAttribute('aT', new THREE.InstancedBufferAttribute(aT, 4)); geo.instanceCount = n;
      const fu = { value: 0 }; ext.push(fu);
      const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, uniforms: { uTime: G.uTime, uPix: G.uPix, uCalm: G.uCalm, uOn: fu },
        vertexShader: `attribute vec3 aO, aD; attribute vec4 aT; uniform float uTime, uPix, uOn, uCalm; varying vec3 vC; varying vec2 vUv;
          vec3 hsv(float h, float s, float v){ vec3 k = vec3(1., 2./3., 1./3.); vec3 p = abs(fract(vec3(h) + k) * 6. - 3.); return v * mix(vec3(1.), clamp(p - 1., 0., 1.), s); }
          void main(){ float T = uTime + aT.y, tt = mod(T, aT.x), cyc = floor(T / aT.x), life = tt / 2.9;
            vec3 p = aO + vec3(sin(cyc * 12.9) * 4., sin(cyc * 7.3) * 2.5, 0.) + aD * (1. - exp(-tt * 1.5)) * .62 + vec3(0., -.42 * tt * tt, 0.);
            float a = step(life, 1.) * pow(1. - min(life, 1.), 1.3) * (.7 + .3 * sin(tt * 26. + aT.w * 40.));
            vec3 c = mix(hsv(fract(aT.z + cyc * .37), .85, 1.), vec3(1.), smoothstep(.22, 0., life) * .7);
            vec4 mv = modelViewMatrix * vec4(p, 1.); float size = .19, r = max(size, -mv.z * uPix * 1.6); a *= min(1., size * size / (r * r) * 3.);
            mv.xy += position.xy * r * 2.; vUv = uv; vC = c * a * uOn * mix(3., 1.2, uCalm); gl_Position = projectionMatrix * mv; }`,
        fragmentShader: 'varying vec3 vC; varying vec2 vUv; void main(){ float d = length(vUv - .5); gl_FragColor = vec4(vC * smoothstep(.5, .1, d), 1.); }' }));
      m.frustumCulled = false; m.renderOrder = 6; g.add(m); }
    // a turning wheel of lights beyond the east fence
    { const F = new LightField(), wh = new THREE.Group(), R = 5.2; wh.position.set(17.6, 6.6, cz);
      for (let i = 0; i < 170; i++) { const a = i / 170 * 6.283; F.add(0, Math.cos(a) * R, Math.sin(a) * R, 0xffffff, { size: .05, mode: MODE.rainbow, idx: i, period: 170, speed: 1.4, delay: .2 }); if (i % 2 === 0) F.add(0, Math.cos(a) * R * .5, Math.sin(a) * R * .5, 0xffffff, { size: .04, mode: MODE.rainbow, idx: i, period: 85, speed: 1.4, delay: .3 }); }
      for (let s = 0; s < 14; s++) { const a = s / 14 * 6.283, pal = s % 2 ? PAL.gold : PAL.white; for (let j = 2; j <= 26; j++) F.add(0, Math.cos(a) * R * j / 26, Math.sin(a) * R * j / 26, pal[0], { size: .034, mode: MODE.chase, idx: j, period: 26, speed: 1.1, phase: s % 2 * .5, delay: .4 }); F.add(.05, Math.cos(a) * (R + .35), Math.sin(a) * (R + .35), JEWEL[s % 8], { size: .15, delay: .6 }); }
      const fb = F.build(); fb.mesh.frustumCulled = false; wh.add(fb.mesh); ext.push(fb.on); g.add(wh); Z.anim.push((dt, t) => wh.rotation.x = t * .16);
      const iron = std(0x22252c, .5, { metalness: .5 }); for (const s of [-1, 1]) { const l = P(g, CYL, iron, 17.9, 3.3, cz + s * 1.9, .09, 7.6, .09); l.rotation.x = s * -.5; } P(g, CYL, iron, 17.75, 6.6, cz, .22, .5, .22, 0, 0, HPI); }
    // NOEL in lights on the west side
    word(L, 'NOEL', -19.5, 3.6, -92.6, 1.55, HPI, [PAL.red, PAL.green, PAL.red, PAL.green], { size: .05, mode: MODE.steady, sp: .1, delay: .5 }); for (const z of [-92.4, -96, -99.6]) P(g, CYL, std(0x22252c, .6), -19.55, 1.8, z - .6, .06, 3.6, .06);
    // giant ornaments between the little trees, a train circling the mega tree, presents at its foot
    for (let i = 0; i < 10; i++) { if (i === 2) continue; const a = i / 10 * 6.283 + .314, r = .42 + (i % 3) * .1, x = cx + Math.cos(a) * 7.7, z = cz + Math.sin(a) * 7.7; orn(Z, x, r, z, r, JEWEL[i % 8]); P(g, CYL, std(0xf7c531, .3, { metalness: .8 }), x, r * 2 + .03, z, r * .2, .1, r * .2); Z.obst.push([x, z, r * .9]); }
    const tr = [[0xc8102e, 1], [0x1c9c4a, 0], [0xf7c531, 0], [0x2a66ff, 0], [0xa04cff, 0]].map(([hex, eng], i) => { const c = new THREE.Group(), m = Z.fade(std(hex, .4, { emissive: hex, emissiveIntensity: .45 })), dk = std(0x17171c, .4); c.scale.setScalar(2.5);
      P(c, BOX, m, 0, .32, 0, .34, .3, .62); if (eng) { P(c, CYL, m, 0, .42, .22, .15, .44, .15, HPI); P(c, CYL, dk, 0, .68, .3, .06, .26, .06); P(c, BOX, m, 0, .6, -.18, .34, .32, .26); P(c, SPH, Z.fade(glow(0xfff0c0, 2.2)), 0, .42, .46, .07); P(c, CONE, dk, 0, .14, .5, .17, .16, .17, HPI); }
      else { P(c, BOX, Z.fade(glow(0xffd98a, 1.2)), 0, .36, 0, .345, .12, .5); const gf = gift(.2, .16, .2, JEWEL[(i * 3) % 8]); gf.position.y = .47; c.add(gf); Z.fade(gf); }
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) P(c, CYL, dk, sx * .19, .1, sz * .18, .09, .05, .09, 0, 0, HPI); g.add(c); return c; });
    Z.anim.push((dt, t) => tr.forEach((c, i) => { const a = -t * .2 - i * .29; c.position.set(cx + Math.cos(a) * 6.4, .04, cz + Math.sin(a) * 6.4); c.rotation.y = -a + Math.PI; }));
    for (const r of [6.18, 6.62]) P(g, TOR(r, .035), std(0x777f8c, .4, { metalness: .8 }), cx, .05, cz, 1, 1, 1, HPI);
    for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283 + .2, r = rnd(1.2, 3.6), s = rnd(.5, 1.1), gf = gift(s, s * rnd(.6, 1), s, [0xc8102e, 0x1c9c4a, 0x2a66ff, 0xa04cff, 0xffffff][i % 5], [0xf7c531, 0xffffff, 0xd81222][i % 3], .35); gf.position.set(cx + Math.cos(a) * r, 0, cz + Math.sin(a) * r); gf.rotation.y = rnd(0, 3); g.add(gf); Z.fade(gf); Z.obst.push([gf.position.x, gf.position.z, s * .6]); }
    // luminaries round the loop, lamp posts, hot cocoa stand
    for (let i = 0; i < 44; i++) { const a = i / 44 * 6.283; if (Math.abs(Math.sin(a)) > .97 && Math.cos(a) * 0 === 0 && Math.sin(a) > 0) continue; lum(Z, cx + Math.cos(a) * 9.5, cz + Math.sin(a) * 9.5); lum(Z, cx + Math.cos(a + .07) * 11.7, cz + Math.sin(a + .07) * 11.7); }
    for (const [x, z] of [[4.4, -86.4], [-10.4, -86.4], [-17, -92.6], [11, -103.5], [-17.2, -104]]) lamp(Z, x, z, 3.4);
    { const x = 10.6, z = -92.8, st = new THREE.Group(); st.position.set(x, 0, z); st.rotation.y = -HPI; g.add(st); const wd = std(0x6b4a2a, .8), aw = tex(128, 64, (c) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#f2f2ee' : '#c8102e'; c.fillRect(i * 16, 0, 16, 64); } });
      P(st, BOX, wd, 0, .55, 0, 2.4, 1.1, .9); P(st, BOX, std(0x8a6238, .7), 0, 1.13, .05, 2.6, .07, 1.1); for (const s of [-1, 1]) P(st, CYL, wd, s * 1.15, 1.75, -.38, .05, 2.4, .05); P(st, BOX, Z.fade(std(0xffffff, .7, { map: aw, emissive: 0xffffff, emissiveMap: aw, emissiveIntensity: .25 })), 0, 2.8, .1, 2.7, .08, 1.5, .28);
      for (let i = 0; i < 5; i++) { P(st, CYL, Z.fade(std(0xc8102e, .4, { emissive: 0xc8102e, emissiveIntensity: .3 })), -.8 + i * .4, 1.26, .2, .07, .16, .07); P(st, SPH, std(0xf6f6f2, .8), -.8 + i * .4, 1.36, .2, .065, .04, .065); }
      P(st, CYL, std(0x9aa3b0, .3, { metalness: .9 }), .75, 1.45, -.15, .2, .55, .2); const steam = [0, 1, 2].map(i => P(st, lowSph, new THREE.MeshBasicMaterial({ color: 0xdfe6f0, transparent: true, opacity: .16, depthWrite: false }), .75, 1.9, -.15, .12)); Z.anim.push((dt, t) => steam.forEach((s, i) => { const u = (t * .35 + i / 3) % 1; s.position.set(.75 + Math.sin(u * 5 + i) * .08, 1.75 + u * .9, -.15); s.scale.setScalar(.08 + u * .2); s.material.opacity = .22 * (1 - u); }));
      const sg = neonSign('Hot Cocoa', { color: '#ffb45a', w: 2.3, k: 1.2 }); sg.position.set(0, 3.25, .75); st.add(sg); Z.fade(sg); strSag(L, [x - .78, 2.5, z - 1.3], [x - .78, 2.5, z + 1.3], 24, .18, PAL.multi, { size: .034 });
      const el = figure('elf', 1.5, Z.M); el.position.set(-.2, 0, -.75); st.add(el); Z.obst.push([x, z - .7, .8], [x, z + .7, .8], [x + .4, z, .8]); Z.light(x - 1.6, 2.2, z, 0xffb45a, 1.4, 8); }
    // windows, wreath and garlands on the back of the manor
    const wm = Z.fade(new THREE.MeshBasicMaterial({ map: windowTex, color: new THREE.Color(1.0, .96, .88) }));
    for (const [x, y, w, h] of [[-14.5, 2.4, 1.9, 2.4], [-9.6, 2.4, 1.9, 2.4], [3.6, 2.4, 1.9, 2.4], [8.5, 2.4, 1.9, 2.4], [-14.5, 5.9, 1.7, 1.8], [-9.6, 5.9, 1.7, 1.8], [3.6, 5.9, 1.7, 1.8], [8.5, 5.9, 1.7, 1.8]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), wm); m.position.set(x, y, -82.34); m.rotation.y = Math.PI; g.add(m);
      const a = x - w / 2 - .12, b = x + w / 2 + .12, c = y - h / 2 - .12, d = y + h / 2 + .12; strPath(L, [[a, c, -82.4], [b, c, -82.4], [b, d, -82.4], [a, d, -82.4], [a, c, -82.4]], .13, y > 4 ? PAL.redgreen : PAL.multi, { size: .032, delay: .1 }); if (y < 4) wreath(Z, x, y, -82.46, .4, Math.PI); }
    wreath(Z, -3, 5.6, -82.5, .95, Math.PI); for (let i = 0; i < 8; i++) garland(Z, [-19 + i * 4, 7.2, -82.42], [-15 + i * 4, 7.2, -82.42], .6, PAL.warm, [0, -1]);
    sculpt(L, 'angel', -5.5, 4.3, -82.42, 1.7, Math.PI, PAL.white, { size: .034 }); sculpt(L, 'angel', 1.2, 4.3, -82.42, 1.7, Math.PI, PAL.white, { size: .034 });
    // reindeer team in lights grazing by the west fence, stars on poles, snow drifts
    [[-17.6, -108.2, 1.7, .3], [-17.4, -101.5, 1.4, -.2], [-17.6, -95, 1.6, .2]].forEach(([x, z, s, r], i) => sculpt(L, 'deer', x, .05, z, s, HPI + r, i % 2 ? PAL.warm : PAL.white, { size: .036, delay: .4 }));
    [[11.6, -107.5], [11.8, -90], [-17.8, -89.6]].forEach(([x, z], i) => { P(g, CYL, std(0x22252c, .6), x, 2, z, .04, 4, .04); sculpt(L, 'star', x, 3.6, z + (i === 2 ? .7 : -.7), 1.4, i === 2 ? HPI : -HPI, PAL.gold, { size: .036, mode: MODE.chase, period: 40, sp: .07 }); });
    const dr = []; for (let i = 0; i < 40; i++) { const s = i % 3, x = s === 0 ? rnd(-18.4, -16.5) : s === 1 ? rnd(10.5, 12.4) : rnd(-18, 12), z = s === 2 ? rnd(-113.4, -112) : rnd(-113, -84); dr.push([x, -.08, z, rnd(.7, 1.7), rnd(.22, .5), rnd(.7, 1.5)]); } inst(Z, lowSph, std(0xc8d4e6, .96), dr);
  }

  addMore({ ...C, inst, orn, tuft, garland, wreath, lamp, sculpt, word, lum, lowSph, JEWEL });      // scenes 9 to 18

  // ---------- bake the shared instanced pieces ----------
  zones.forEach((Z, i) => { const c = col[i];
    if (c.orn.length) inst(Z, lowSph, new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: .9, roughness: .1 }), c.orn);
    if (c.tuft.length) inst(Z, tuftGeo, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, flatShading: true }), c.tuft);
    if (c.lum.length) inst(Z, BOX, Z.fade(new THREE.MeshBasicMaterial({ color: new THREE.Color(.95, .47, .15) })), c.lum); });
}
