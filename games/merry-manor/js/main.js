// Merry Manor — a Christmas light and inflatable walk-through.
// Produced by Jack Orville Rose Jr
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { G } from './lights.js';
import { buildWorld, ZONES, RECTS } from './world.js';
import { Sound } from './audio.js';

const $ = (id) => document.getElementById(id);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const coarse = matchMedia('(pointer: coarse)').matches;

// ---------- settings (remembered in this browser only) ----------
const S = { q: 'auto', glow: .75, music: .55, sfx: .7, look: 1, calm: matchMedia('(prefers-reduced-motion: reduce)').matches, map: true, real: true };
try { Object.assign(S, JSON.parse(localStorage.getItem('merry-manor-settings') || '{}')); } catch { }
const save = () => { try { localStorage.setItem('merry-manor-settings', JSON.stringify(S)); } catch { } };

async function boot(restored = {}) {
  try { await Promise.race([document.fonts.load('700 64px "Mountains of Christmas"'), new Promise(r => setTimeout(r, 1500))]); } catch { }
  const canvas = $('c');
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', stencil: false }); }
  catch { $('loading').innerHTML = '<div>This device could not start 3D graphics.<small>Try a current version of Chrome, Edge, Firefox or Safari with hardware acceleration on.</small></div>'; return; }
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.22;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
  const scene = new THREE.Scene(); scene.fog = new THREE.FogExp2(0x060914, .011); scene.background = new THREE.Color(0x02030a);
  // Live surroundings: a small cube photo of the scene, retaken continuously, lights and reflects everything.
  // So a red bulb really does tint the snow beside it, and ornaments mirror the room they hang in.
  const ENV = 2.2, cubeRT = new THREE.WebGLCubeRenderTarget(128, { type: THREE.HalfFloatType }), cubeCam = new THREE.CubeCamera(.1, 160, cubeRT);
  scene.environment = cubeRT.texture; scene.environmentIntensity = ENV; let envFace = 0, envTick = 0;
  const camera = new THREE.PerspectiveCamera(70, 1, .08, 1000); camera.rotation.order = 'YXZ';
  const hemi = new THREE.HemisphereLight(0x2a3a66, 0x0a0a14, .3), moon = new THREE.DirectionalLight(0xa9bcec, .6); scene.add(hemi, moon, moon.target);
  moon.shadow.mapSize.set(2048, 2048); Object.assign(moon.shadow.camera, { left: -36, right: 36, top: 36, bottom: -36, near: 20, far: 260 }); moon.shadow.bias = -.0004; moon.shadow.normalBias = .06;
  const pool = Array.from({ length: 10 }, () => { const l = new THREE.PointLight(0xffffff, 0, 20, 2); scene.add(l); return l; });

  const W = buildWorld(scene), zones = W.zones, sound = new Sound(); sound.music = S.music; sound.sfx = S.sfx;
  const rideLen = W.ride.getLength(); cubeCam.update(renderer, scene);
  await new Promise(r => { const lm = THREE.DefaultLoadingManager; lm.onLoad = r; lm.onError = () => { }; setTimeout(r, 9000); });      // wait for the surface pictures

  // ---------- render pipeline: HDR scene → bloom → tone map ----------
  const LEVELS = [2160, 1800, 1440, 1080, 900, 720];
  // the last touch a camera would add: darker corners, a trace of colour fringing and fine grain
  const GRADE = { uniforms: { tDiffuse: { value: null }, uTime: { value: 0 } }, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'uniform sampler2D tDiffuse; uniform float uTime; varying vec2 vUv; void main(){ vec2 d = vUv - .5; float r2 = dot(d, d), ca = .0035 * r2; vec3 c = vec3(texture2D(tDiffuse, vUv + d * ca).r, texture2D(tDiffuse, vUv).g, texture2D(tDiffuse, vUv - d * ca).b); c *= 1. - r2 * .5; float n = fract(sin(dot(gl_FragCoord.xy + fract(uTime) * 311., vec2(12.9898, 78.233))) * 43758.5453); c += (n - .5) * .016; gl_FragColor = vec4(c, 1.); }' };
  let composer, bloom, grade, level = coarse ? 3 : 0, bufH = 1;
  const targetH = () => S.q === 'auto' ? LEVELS[level] : +S.q;
  function resize() {
    const w = innerWidth, h = innerHeight, th = targetH(), pr = clamp(Math.min(th / Math.min(w, h), th * (16 / 9) / Math.max(w, h)), .3, 4);   // th = short side of the picture, so 2160 means true 4K
    renderer.setPixelRatio(pr); renderer.setSize(w, h, false);
    const rt = new THREE.WebGLRenderTarget(Math.round(w * pr), Math.round(h * pr), { type: THREE.HalfFloatType, samples: window.__samples ?? (th >= 2160 ? 2 : 4) });
    if (composer) composer.dispose();
    composer = new EffectComposer(renderer, rt); composer.setPixelRatio(pr); composer.setSize(w, h);
    composer.addPass(new RenderPass(scene, camera));
    bloom = new UnrealBloomPass(new THREE.Vector2(w * pr, h * pr), S.glow, .55, .86);
    // the stock blur is cut off at one sigma, which turns bright pin-points into squares: give it a full round falloff
    for (const m of bloom.separableBlurMaterials) { const n = m.defines.KERNEL_RADIUS, sg = n / 2.6, c = []; for (let i = 0; i < n; i++) c.push(Math.exp(-.5 * i * i / (sg * sg))); m.uniforms.gaussianCoefficients.value = c; }
    composer.addPass(bloom); composer.addPass(new OutputPass()); grade = new ShaderPass(GRADE); composer.addPass(grade);
    camera.aspect = w / h; camera.fov = w < h ? 82 : 70; camera.updateProjectionMatrix();
    bufH = Math.round(h * pr); const k = 2 * Math.tan(camera.fov * Math.PI / 360);
    G.uPix.value = k / bufH * .8; 
    $('resNote').textContent = `Rendering at ${Math.round(w * pr)} × ${bufH}` + (S.q === 'auto' ? ' (Auto picks the sharpest size your device keeps smooth)' : '');
  }
  addEventListener('resize', resize);

  // ---------- player ----------
  const st = { x: 0, z: 24, yaw: 0, pitch: 0, mode: 'ride', s: 0, hold: 0, vx: 0, vz: 0, bob: 0, cur: -1, paused: false, look: 0, lookT: 0, t: 0, out: 1, ...restored.st };
  const keys = new Set(); let locked = false, drag = null, hintT = 14, noLock = false;
  const unstick = () => { if (W.inside(st.x, st.z)) return; for (let r = .3; r < 4; r += .3) for (let a = 0; a < 6.3; a += .5) { const x = st.x + Math.cos(a) * r, z = st.z + Math.sin(a) * r; if (W.inside(x, z)) { st.x = x; st.z = z; return; } } };
  function setMode(m) { if (m === st.mode) return; st.mode = m; st.hold = 0; $('fade').style.opacity = 0;
    if (m === 'ride') { let best = 0, bd = 1e9; for (let i = 0; i <= 600; i++) { const p = W.ride.getPointAt(i / 600), d = (p.x - st.x) ** 2 + (p.z - st.z) ** 2; if (d < bd) { bd = d; best = i / 600; } } st.s = best * rideLen; st.look = 0; st.pitch = 0; if (document.pointerLockElement) document.exitPointerLock(); }
    else unstick();
    ui(); }
  function goZone(i) { const [x, z, yaw] = ZONES[i].start; st.x = x; st.z = z; st.yaw = yaw; st.pitch = 0; st.mode = 'walk'; st.vx = st.vz = 0; ui(); }
  function resetShow() { for (const z of zones) { z.entered = false; z.setOn(0); } for (const f of zones[2].hallInfl) f.deflate(); const p = zones[5].pop; p.done = false; p.k = 0; p.lid.rotation.x = 0; p.jack.deflate(); st.cur = -1; }

  // ---------- UI ----------
  const card = $('card'); let cardT = 0;
  function showCard(i) { card.querySelector('.n').textContent = `Scene ${i + 1} of ${ZONES.length}`; const t = card.querySelector('.t'); t.textContent = ZONES[i].name; t.style.color = ZONES[i].color; card.querySelector('.s').textContent = ZONES[i].tag; card.classList.add('show'); cardT = 4.5; }
  function ui() {
    $('bTour').classList.toggle('on', st.mode === 'ride'); $('bTour').textContent = st.mode === 'ride' ? '❚❚' : '▶';
    $('mTour').textContent = st.mode === 'ride' ? 'Get off and walk' : 'Take the sleigh-ride tour'; $('mResume').textContent = st.mode === 'ride' ? 'Back to the tour' : 'Keep walking';
    $('hint').innerHTML = st.mode === 'ride' ? (coarse ? '<b>Sleigh-ride tour.</b> Drag to look around · tap ▶ to walk yourself' : '<b>Sleigh-ride tour.</b> Click to get off and walk · Esc for the menu')
      : (coarse ? 'Drag the <b>left side</b> to walk · the <b>right side</b> to look' : `<b>WASD</b> walk · <b>${noLock ? 'hold and drag' : 'mouse'}</b> to look · <b>Shift</b> hurry · <b>T</b> tour · <b>Esc</b> menu`);
    $('hint').style.opacity = 1; hintT = 12; $('map').style.display = S.map ? '' : 'none';
    for (const b of $('segQ').children) b.classList.toggle('on', b.dataset.q === String(S.q));
  }
  function pause(on) { st.paused = on; $('pause').classList.toggle('open', on); if (on) { keys.clear(); if (document.pointerLockElement) document.exitPointerLock(); } }
  const lock = () => { try { const p = canvas.requestPointerLock?.(); p?.catch?.(() => { }); } catch { } };
  $('sGlow').value = S.glow; $('sMusic').value = S.music; $('sSfx').value = S.sfx; $('sLook').value = S.look; $('cCalm').checked = S.calm;
  $('sGlow').oninput = (e) => { S.glow = +e.target.value; bloom.strength = S.glow; save(); };
  $('sMusic').oninput = (e) => { S.music = sound.music = +e.target.value; sound.vol(); save(); };
  $('sSfx').oninput = (e) => { S.sfx = sound.sfx = +e.target.value; sound.vol(); save(); };
  $('sLook').oninput = (e) => { S.look = +e.target.value; save(); };
  $('cCalm').onchange = (e) => { S.calm = e.target.checked; save(); };
  $('cReal').checked = S.real; $('cReal').onchange = (e) => { S.real = e.target.checked; save(); };
  if (/github\.io$/.test(location.hostname)) { $('mLib').hidden = false; $('mLib').onclick = () => { if (parent !== window) parent.postMessage({ type: 'library:exit' }, '*'); else location.href = '../../../JORJ1989F10/index.html'; }; }
  $('segQ').onclick = (e) => { const q = e.target.dataset.q; if (!q) return; S.q = q === 'auto' ? 'auto' : +q; if (q === 'auto') level = coarse ? 3 : 0; save(); resize(); ui(); };
  $('mResume').onclick = () => { sound.start(); pause(false); if (st.mode === 'walk' && !coarse) lock(); };
  $('mTour').onclick = () => { sound.start(); setMode(st.mode === 'ride' ? 'walk' : 'ride'); pause(false); if (st.mode === 'walk' && !coarse) lock(); };
  $('mReset').onclick = () => { sound.start(); resetShow(); st.mode = 'walk'; setMode('ride'); st.s = 0; pause(false); };
  const full = () => { try { (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen())?.catch?.(() => { }); } catch { } };
  $('mFull').onclick = full; $('bMenu').onclick = () => { sound.start(); pause(!st.paused); }; $('bTour').onclick = () => { sound.start(); setMode(st.mode === 'ride' ? 'walk' : 'ride'); };
  $('map').onclick = () => { S.map = false; save(); ui(); };
  ZONES.forEach((z, i) => { const b = document.createElement('button'); b.innerHTML = `<span style="background:${z.color}"></span>${i + 1}. ${z.name}`; b.onclick = () => { sound.start(); goZone(i); pause(false); if (!coarse) lock(); }; $('jump').append(b); });
  $('pause').addEventListener('pointerdown', (e) => { if (e.target === $('pause')) $('mResume').click(); });

  // ---------- input ----------
  addEventListener('keydown', (e) => { if (e.repeat) return; sound.start();
    if (e.code === 'Escape' || e.code === 'KeyP') { pause(!st.paused); e.preventDefault(); return; }
    if (st.paused) return;
    if (e.code === 'KeyT') setMode(st.mode === 'ride' ? 'walk' : 'ride'); else if (e.code === 'KeyM') { S.map = !S.map; save(); ui(); } else if (e.code === 'KeyF') full();
    else { keys.add(e.code); if (st.mode === 'ride' && /^(Key[WASD]|Arrow)/.test(e.code)) setMode('walk'); if (/^Arrow|Space/.test(e.code)) e.preventDefault(); } });
  addEventListener('keyup', (e) => keys.delete(e.code)); addEventListener('blur', () => keys.clear());
  const turn = (dx, dy, k) => { if (st.mode === 'ride') { st.look = clamp(st.look - dx * k, -2.2, 2.2); st.lookT = 3; } else st.yaw -= dx * k; st.pitch = clamp(st.pitch - dy * k, -1.35, 1.35); };
  canvas.addEventListener('mousedown', (e) => { if (st.paused || e.button !== 0) return; sound.start(); canvas.focus(); if (st.mode === 'ride') { setMode('walk'); } lock(); drag = { x: e.clientX, y: e.clientY };
    if (!noLock) setTimeout(() => { if (!locked && !st.paused) { noLock = true; ui(); } }, 500); });   // some frames refuse mouse capture: fall back to hold-and-drag
  addEventListener('mouseup', () => drag = null);
  addEventListener('mousemove', (e) => { if (st.paused) return; if (locked) turn(e.movementX, e.movementY, .0022 * S.look); else if (drag) { turn(e.clientX - drag.x, e.clientY - drag.y, .004 * S.look); drag = { x: e.clientX, y: e.clientY }; } });
  document.addEventListener('pointerlockchange', () => { const was = locked; locked = document.pointerLockElement === canvas; if (was && !locked && !st.paused && st.mode === 'walk') pause(true); });
  // touch: left half = walk stick, right half = look
  const touch = { move: null, look: null, mx: 0, mz: 0 }, stick = $('stick');
  canvas.addEventListener('touchstart', (e) => { e.preventDefault(); sound.start(); for (const t of e.changedTouches) { if (t.clientX < innerWidth * .45 && !touch.move) { touch.move = { id: t.identifier, x: t.clientX, y: t.clientY }; stick.style.display = 'block'; stick.style.left = t.clientX + 'px'; stick.style.top = t.clientY + 'px'; if (st.mode === 'ride') setMode('walk'); } else if (!touch.look) touch.look = { id: t.identifier, x: t.clientX, y: t.clientY }; } }, { passive: false });
  canvas.addEventListener('touchmove', (e) => { e.preventDefault(); for (const t of e.changedTouches) { if (touch.move && t.identifier === touch.move.id) { const dx = clamp((t.clientX - touch.move.x) / 50, -1, 1), dy = clamp((t.clientY - touch.move.y) / 50, -1, 1); touch.mx = dx; touch.mz = dy; stick.firstElementChild.style.transform = `translate(${dx * 34}px, ${dy * 34}px)`; }
    else if (touch.look && t.identifier === touch.look.id) { turn(t.clientX - touch.look.x, t.clientY - touch.look.y, .0055 * S.look); touch.look.x = t.clientX; touch.look.y = t.clientY; } } }, { passive: false });
  const tEnd = (e) => { for (const t of e.changedTouches) { if (touch.move && t.identifier === touch.move.id) { touch.move = null; touch.mx = touch.mz = 0; stick.style.display = 'none'; stick.firstElementChild.style.transform = ''; } if (touch.look && t.identifier === touch.look.id) touch.look = null; } };
  canvas.addEventListener('touchend', tEnd); canvas.addEventListener('touchcancel', tEnd);
  let padPrev = [];
  function gamepad(dt) { const gp = (navigator.getGamepads?.() || []).find(p => p && p.connected); if (!gp) return [0, 0, false]; const dz = (v) => Math.abs(v) < .18 ? 0 : v, b = gp.buttons.map(x => x.pressed), hit = (i) => b[i] && !padPrev[i];
    if (hit(9) || hit(8)) { sound.start(); pause(!st.paused); } if (st.paused) { if (hit(1) || hit(0)) $('mResume').click(); padPrev = b; return [0, 0, false]; }
    if (hit(3)) { sound.start(); setMode(st.mode === 'ride' ? 'walk' : 'ride'); }
    const lx = dz(gp.axes[0] || 0), ly = dz(gp.axes[1] || 0), rx = dz(gp.axes[2] || 0), ry = dz(gp.axes[3] || 0);
    if (rx || ry) turn(rx * dt * 1100, ry * dt * 800, .0022 * S.look); if ((lx || ly) && st.mode === 'ride') { sound.start(); setMode('walk'); }
    padPrev = b; return [lx, ly, b[7] || b[10] || b[5]]; }

  // ---------- frame ----------
  const map = $('map'), mctx = map.getContext('2d'); map.width = 152; map.height = 372;
  const MK = 1.44, mx = (x) => (x + 28) * MK + 33, mz = (z) => (z + 230) * MK;
  function drawMap() { mctx.clearRect(0, 0, 152, 372);
    for (const [x0, x1, z0, z1, , zi] of RECTS) { const z = zones[zi]; mctx.fillStyle = z.entered ? ZONES[zi].color : 'rgba(255,255,255,.1)'; mctx.globalAlpha = z.entered ? (zi === st.cur ? .95 : .5) : 1; mctx.fillRect(mx(x0), mz(z0), (x1 - x0) * MK, (z1 - z0) * MK); mctx.globalAlpha = 1; mctx.strokeStyle = 'rgba(255,255,255,.55)'; mctx.lineWidth = 1.2; mctx.strokeRect(mx(x0), mz(z0), (x1 - x0) * MK, (z1 - z0) * MK); }
    mctx.save(); mctx.translate(mx(st.x), mz(st.z)); mctx.rotate(-st.yaw - (st.mode === 'ride' ? st.look : 0)); mctx.fillStyle = '#fff'; mctx.strokeStyle = '#000'; mctx.lineWidth = 2; mctx.beginPath(); mctx.moveTo(0, -9); mctx.lineTo(6, 7); mctx.lineTo(0, 3); mctx.lineTo(-6, 7); mctx.closePath(); mctx.stroke(); mctx.fill(); mctx.restore(); }

  const clock = new THREE.Clock(), tmp = new THREE.Vector3(), cand = []; let frames = 0, fpsT = 0, fpsN = 0, warm = 3, first = true;
  function enter(i) {
    st.cur = i; const z = zones[i]; showCard(i); sound.setTune(z.tune);
    if (!z.entered) { z.entered = true; sound.chime(); sound.whoosh(z.dur * .7); if (i === 2) { for (const f of z.hallInfl) f.inflate(f.d0); sound.fan(7.5); } }
  }
  function frame() {
    requestAnimationFrame(frame);
    const dt = Math.min(clock.getDelta(), .1); st.t += dt; const t = st.t;
    G.uTime.value = t; grade.uniforms.uTime.value = t; G.uCalm.value = S.calm ? 1 : 0; sound.beat = Math.max(0, sound.beat - dt * 3.5); G.uBeat.value = S.calm ? .3 : sound.beat; W.snowU.uTime.value = t;
    const [gx, gz, grun] = gamepad(dt);

    if (st.mode === 'ride') {
      if (!st.paused) {
        if (st.s < rideLen) st.s = Math.min(rideLen, st.s + dt * 1.55);
        else { st.hold += dt; if (st.hold > 16) $('fade').style.opacity = 1; if (st.hold > 18) { resetShow(); st.s = 0; st.hold = 0; st.yaw = 0; $('fade').style.opacity = 0; } }
      }
      const u = st.s / rideLen, p = W.ride.getPointAt(u), a = W.ride.getPointAt(Math.min(1, u + 2.8 / rideLen));
      st.x = p.x; st.z = p.z; let ty = st.s >= rideLen ? Math.atan2(-(W.endLook[0] - p.x), -(W.endLook[1] - p.z)) : Math.atan2(-(a.x - p.x), -(a.z - p.z));
      if (Number.isFinite(ty)) { let d = ty - st.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); st.yaw += d * Math.min(1, dt * 2.2); }
      if (st.lookT > 0) st.lookT -= dt; else { st.look *= Math.exp(-dt * 1.2); st.pitch *= Math.exp(-dt * 1.2); }
      if (st.s >= rideLen && st.lookT <= 0) st.pitch += (.22 - st.pitch) * Math.min(1, dt);
      camera.position.set(st.x, 1.75, st.z); camera.rotation.set(st.pitch, st.yaw + st.look, 0);
    } else {
      let f = 0, r = 0, run = keys.has('ShiftLeft') || keys.has('ShiftRight') || grun;
      if (!st.paused) { if (keys.has('KeyW') || keys.has('ArrowUp')) f += 1; if (keys.has('KeyS') || keys.has('ArrowDown')) f -= 1; if (keys.has('KeyD')) r += 1; if (keys.has('KeyA')) r -= 1;
        if (keys.has('ArrowLeft')) st.yaw += dt * 1.9; if (keys.has('ArrowRight')) st.yaw -= dt * 1.9; f -= touch.mz + gz; r += touch.mx + gx; }
      const len = Math.hypot(f, r); if (len > 1) { f /= len; r /= len; }
      const sp = run ? 5.2 : 2.7, sn = Math.sin(st.yaw), cs = Math.cos(st.yaw), wx = (-sn * f + cs * r) * sp, wz = (-cs * f - sn * r) * sp, k = Math.min(1, dt * 9);
      st.vx += (wx - st.vx) * k; st.vz += (wz - st.vz) * k;
      const nx = st.x + st.vx * dt, nz = st.z + st.vz * dt;
      if (W.inside(nx, st.z)) st.x = nx; else st.vx = 0; if (W.inside(st.x, nz)) st.z = nz; else st.vz = 0;
      for (const [ox, oz, rad] of W.obst) { const dx = st.x - ox, dz = st.z - oz, d = Math.hypot(dx, dz), m = rad + .42; if (d < m && d > 1e-4) { const px = ox + dx / d * m, pz = oz + dz / d * m; if (W.inside(px, pz)) { st.x = px; st.z = pz; } } }
      const v = Math.hypot(st.vx, st.vz), ob = st.bob; st.bob += v * dt * 2.1; if (v > .6 && Math.floor(st.bob / Math.PI) !== Math.floor(ob / Math.PI)) sound.step(zones[Math.max(0, st.cur)].outdoor);
      camera.position.set(st.x, 1.7 + Math.sin(st.bob * 2) * .028 * Math.min(1, v / 2.5), st.z); camera.rotation.set(st.pitch, st.yaw, 0);
    }
    if (!Number.isFinite(st.x + st.z + st.yaw + st.pitch)) { const [x, z, yaw] = ZONES[Math.max(0, st.cur)].start; st.x = x; st.z = z; st.yaw = yaw; st.pitch = 0; st.look = 0; st.vx = st.vz = 0; }

    // scene logic
    const zi = W.zoneAt(st.x, st.z); if (zi >= 0 && zi !== st.cur) enter(zi);
    const cur = Math.max(0, st.cur); cand.length = 0;
    for (const z of zones) {
      const vis = Math.abs(z.i - cur) <= 1; z.group.visible = vis;
      if (z.entered && z.on < 1) z.setOn(Math.min(1, z.on + dt / z.dur));
      if (!vis) continue;
      for (const f of z.infl) f.update(dt, t); for (const fn of z.anim) fn(dt, t);
      for (const l of z.lights) { if (l.fn) l.fn(l, t, S.calm, sound.beat); l.d = l.pos.distanceTo(camera.position); l.w = z.on * l.k * smooth(30, 17, l.d); if (l.w > .001) cand.push(l); }
    }
    const pop = zones[5].pop; if (!pop.done && cur === 5 && Math.hypot(st.x - pop.x, st.z - pop.z) < 4.6) { pop.done = true; pop.jack.inflate(0); sound.boing(); }
    if (pop.done && pop.k < 1) { pop.k = Math.min(1, pop.k + dt * 5); pop.lid.rotation.x = -pop.k * 1.9; }
    const mg = zones[7].mega, ph = (t / 9) % 6, id = Math.floor(ph); mg.uA.value = id; mg.uB.value = (id + 1) % 6; mg.uMix.value = smooth(.82, 1, ph - id);
    cand.sort((a, b) => a.d - b.d);
    for (let i = 0; i < pool.length; i++) { const l = cand[i], p = pool[i]; if (l) { p.position.copy(l.pos); p.color.copy(l.color); p.intensity = l.intensity * l.w * 5.2; p.distance = l.dist * 1.5; } else p.intensity = 0; }
    st.out += ((zones[cur].outdoor ? 1 : 0) - st.out) * Math.min(1, dt * 1.3); hemi.intensity = .02 + .2 * st.out; moon.intensity = .85 * st.out; sound.setWind(st.out);
    moon.target.position.set(st.x, 0, st.z); moon.position.copy(moon.target.position).addScaledVector(W.moonDir, 130); moon.target.updateMatrixWorld();
    const sh = S.real && st.out > .03; if (moon.castShadow !== sh) moon.castShadow = sh; renderer.shadowMap.needsUpdate = sh;
    W.portals.forEach((m, i) => { m.material.opacity = smooth(4, 9.5, tmp.copy(m.position).setY(1.7).distanceTo(camera.position)); m.visible = m.material.opacity > .003; });

    if (++envTick % (S.real ? 2 : 10) === 0) {          // retake one face of the surroundings photo
      if (envFace === 0) { cubeCam.position.copy(camera.position); cubeCam.updateMatrixWorld(); }
      const pix = G.uPix.value; G.uPix.value = .0125; scene.environmentIntensity = ENV * .3;
      renderer.setRenderTarget(cubeRT, envFace); renderer.render(scene, cubeCam.children[envFace]); renderer.setRenderTarget(null);
      G.uPix.value = pix; scene.environmentIntensity = ENV; renderer.shadowMap.needsUpdate = sh;
      if (++envFace === 6) { envFace = 0; cubeRT.texture.needsPMREMUpdate = true; } }
    composer.render(dt);
    if (first) { first = false; $('loading').style.opacity = 0; setTimeout(() => $('loading').remove(), 900); }
    if (cardT > 0) { cardT -= dt; if (cardT <= 0) card.classList.remove('show'); }
    if (hintT > 0) { hintT -= dt; if (hintT <= 0) $('hint').style.opacity = 0; }
    if (S.map && ++frames % 6 === 0) drawMap();
    // Auto resolution: step down a size if this device can't hold a smooth frame rate
    if (warm > 0) warm -= dt; else if (S.q === 'auto' && !document.hidden) { fpsT += dt; fpsN++; if (fpsT > 2) { const fps = fpsN / fpsT; fpsT = fpsN = 0; if (fps < 26 && level < LEVELS.length - 1) { level++; resize(); warm = 1.5; } } }
  }

  resize(); ui(); zones[0].entered = true; st.cur = -1;
  if (restored.st?.mode === 'walk') unstick();
  window.claude?.hot?.snapshot?.(() => ({ st: { x: st.x, z: st.z, yaw: st.yaw, mode: st.mode, s: st.s } }));
  window.manor = { st, zones, W, S, goZone, setMode, resetShow, resize, sound, camera, renderer,
    envNow() { cubeCam.position.copy(camera.position); cubeCam.updateMatrixWorld(); const pix = G.uPix.value; G.uPix.value = .0125; scene.environmentIntensity = ENV * .3; for (let i = 0; i < 6; i++) { renderer.setRenderTarget(cubeRT, i); renderer.render(scene, cubeCam.children[i]); } renderer.setRenderTarget(null); G.uPix.value = pix; scene.environmentIntensity = ENV; cubeRT.texture.needsPMREMUpdate = true; envFace = 0; },
    allOn() { for (const z of zones) { z.entered = true; z.setOn(1); } for (const f of zones[2].hallInfl) { f.target = 1; f.p = 1; } } };
  frame();
}
window.claude?.hot?.ready ? window.claude.hot.ready((d) => boot(d || {})) : boot(window.claude?.hot?.data ?? {});
