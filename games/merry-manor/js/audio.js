// Merry Manor — a synthesized music box playing traditional carols, plus sound effects.
// Everything is generated with Web Audio: no sound files. Produced by Jack Orville Rose Jr
const A = 'E4 1,E4 1,E4 2,E4 1,E4 1,E4 2,E4 1,G4 1,C4 1.5,D4 .5,E4 4,F4 1,F4 1,F4 1.5,F4 .5,F4 1,E4 1,E4 1,E4 .5,E4 .5,';
const D = 'G4 1.5,F4 .5,E4 1,D4 1,C4 1,D4 1,E4 1,C4 1,';
const TUNES = {
  jingle: { bpm: 190, bells: true, notes: A + 'E4 1,D4 1,D4 1,E4 1,D4 2,G4 2,' + A + 'G4 1,G4 1,F4 1,D4 1,C4 4' },
  deck: { bpm: 160, bells: true, notes: (D + 'D4 .5,E4 .5,F4 .5,D4 .5,E4 1.5,D4 .5,C4 1,B3 1,C4 2,').repeat(2) + 'D4 1.5,E4 .5,F4 1,D4 1,E4 1.5,F4 .5,G4 1,D4 1,E4 .5,F#4 .5,G4 1,A4 .5,B4 .5,C5 1,B4 1,A4 1,G4 2,' + D + 'A4 .5,A4 .5,A4 .5,A4 .5,G4 1.5,F4 .5,E4 1,D4 1,C4 2' },
  wish: { bpm: 170, bells: true, notes: 'G4 1,C5 1,C5 .5,D5 .5,C5 .5,B4 .5,A4 1,A4 1,A4 1,D5 1,D5 .5,E5 .5,D5 .5,C5 .5,B4 1,G4 1,G4 1,E5 1,E5 .5,F5 .5,E5 .5,D5 .5,C5 1,A4 1,G4 .5,G4 .5,A4 1,D5 1,B4 1,C5 2' },
  silent: { bpm: 96, voice: 'glass', notes: 'G4 1.5,A4 .5,G4 1,E4 3,G4 1.5,A4 .5,G4 1,E4 3,D5 2,D5 1,B4 3,C5 2,C5 1,G4 3,A4 2,A4 1,C5 1.5,B4 .5,A4 1,G4 1.5,A4 .5,G4 1,E4 3,A4 2,A4 1,C5 1.5,B4 .5,A4 1,G4 1.5,A4 .5,G4 1,E4 3,D5 2,D5 1,F5 1.5,D5 .5,B4 1,C5 3,E5 3,C5 1.5,G4 .5,E4 1,G4 1.5,F4 .5,D4 1,C4 6' },
  joy: { bpm: 132, bells: true, notes: 'C5 2,B4 1.5,A4 .5,G4 3,F4 1,E4 2,D4 2,C4 3,G4 1,A4 3,A4 1,B4 3,B4 1,C5 3,C5 1,C5 1,B4 1,A4 1,G4 1,G4 1.5,F4 .5,E4 1,C5 1,C5 1,B4 1,A4 1,G4 1,G4 1.5,F4 .5,E4 1,E4 1,E4 1,E4 1,E4 1,E4 .5,F4 .5,G4 3,F4 .5,E4 .5,D4 1,D4 1,D4 1,D4 .5,E4 .5,F4 3,E4 .5,D4 .5,C4 1,C5 2,A4 1,G4 1.5,F4 .5,E4 1,F4 1,E4 2,D4 2,C4 4' },
  bells: { bpm: 168, voice: 'glass', notes: 'A#4 1,A4 .5,A#4 .5,G4 1,'.repeat(4) + 'D5 1,C5 .5,D5 .5,A#4 1,'.repeat(4) + 'G5 1,G5 .5,G5 .5,F5 .5,D#5 .5,D5 1,D5 .5,D5 .5,C5 .5,A#4 .5,C5 1,C5 .5,C5 .5,D5 .5,C5 .5,G4 1,G4 .5,G4 .5,G4 1,' + 'A#4 1,A4 .5,A#4 .5,G4 1,'.repeat(2) + 'G4 3' },
};
TUNES.joy2 = { ...TUNES.joy, bpm: 144 };
const JOLLY = 'E4 1,E4 1,E4 1,E4 1,D4 1,D4 1,D4 2,C4 1,C4 1,C4 1,C4 1,E4 4,A3 1,A3 1,A3 1,A3 1,G3 1,G3 1,C4 2,D4 1,C4 1,D4 1,E4 1,';
const NOEL = 'E4 .5,D4 .5,C4 1.5,D4 .5,E4 .5,F4 .5,G4 2,A4 .5,B4 .5,C5 1,B4 1,A4 1,G4 2,A4 .5,B4 .5,C5 1,B4 1,A4 1,G4 1,A4 1,B4 1,C5 1,G4 1,F4 1,E4 2';
Object.assign(TUNES, {
  jolly: { bpm: 152, bells: true, notes: JOLLY + 'D4 4,' + JOLLY + 'C4 4' }, jolly2: { bpm: 128, notes: JOLLY + 'D4 4,' + JOLLY + 'C4 4' },
  noel: { bpm: 112, notes: NOEL }, noelspace: { bpm: 80, voice: 'glass', notes: NOEL },
  wenceslas: { bpm: 156, bells: true, notes: 'C4 1,C4 1,C4 1,D4 1,C4 1,C4 1,G3 2,A3 1,G3 1,A3 1,B3 1,C4 2,C4 2,'.repeat(2) + 'G4 1,F4 1,E4 1,D4 1,E4 1,D4 1,C4 2,A3 1,G3 1,A3 1,B3 1,C4 2,C4 2,G3 1,G3 1,A3 1,B3 1,C4 1,C4 1,D4 2,G4 1,F4 1,E4 1,D4 1,C4 2,F4 2,C4 4' },
  dashing: { bpm: 196, bells: true, notes: 'G3 1,E4 1,D4 1,C4 1,G3 3,G3 .5,G3 .5,G3 1,E4 1,D4 1,C4 1,A3 4,A3 1,F4 1,E4 1,D4 1,B3 4,G4 1,G4 1,F4 1,D4 1,E4 4,' + TUNES.jingle.notes },
  deckbeach: { ...TUNES.deck, bpm: 132, bells: false, voice: 'marimba' }, wishfair: { ...TUNES.wish, bpm: 184, bells: false, voice: 'organ' },
  sugarplum: { bpm: 126, voice: 'glass', notes: 'G5 .5,E5 .5,G5 1,F#5 .5,D#5 .5,E5 1,D5 .5,D5 .5,D5 1,C#5 .5,C#5 .5,C#5 1,C5 .5,C5 .5,C5 1,B4 .5,E5 .5,C5 .5,E5 .5,B4 2' },
  auld: { bpm: 88, voice: 'glass', notes: 'G3 1,C4 1.5,C4 .5,C4 1,E4 1,D4 1.5,C4 .5,D4 1,E4 1,C4 1.5,C4 .5,E4 1,G4 1,A4 3,A4 1,G4 1.5,E4 .5,E4 1,C4 1,D4 1.5,C4 .5,D4 1,E4 1,C4 1.5,A3 .5,A3 1,G3 1,C4 4' },
});
const SEMI = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 };
for (const t of Object.values(TUNES)) if (typeof t.notes === 'string') t.seq = t.notes.split(',').filter(Boolean).map(s => { const [n, d] = s.trim().split(' '), m = n.match(/^([A-G]#?)(\d)$/);
  return [440 * 2 ** ((SEMI[m[1]] - 9) / 12 + (+m[2] - 4)), +d]; });

export class Sound {
  constructor() { this.ctx = null; this.music = .55; this.sfx = .7; this.beat = 0; this.tune = 'deck'; this.i = 0; this.next = 0; this.gap = 0; }
  start() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => { }); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    try { this.ctx = new AC(); } catch { return; }
    const c = this.ctx; this.master = c.createGain(); this.master.connect(c.destination);
    this.mBus = c.createGain(); this.sBus = c.createGain(); this.mBus.connect(this.master); this.sBus.connect(this.master);
    const len = c.sampleRate * 2.6, ir = c.createBuffer(2, len, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3; }
    this.rev = c.createConvolver(); this.rev.buffer = ir; const rg = c.createGain(); rg.gain.value = .32; this.rev.connect(rg); rg.connect(this.master);
    this.mBus.connect(this.rev); this.sBus.connect(this.rev);
    const nb = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), nd = nb.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1; this.noise = nb;
    // wind bed for the outdoor scenes
    const w = c.createBufferSource(); w.buffer = nb; w.loop = true; const wf = c.createBiquadFilter(); wf.type = 'bandpass'; wf.frequency.value = 420; wf.Q.value = .6; this.windG = c.createGain(); this.windG.gain.value = 0;
    w.connect(wf); wf.connect(this.windG); this.windG.connect(this.master); w.start(); this.windF = wf;
    this.vol(); this.next = c.currentTime + .3; this.timer = setInterval(() => this.pump(), 60);
  }
  vol() { if (!this.ctx) return; this.mBus.gain.value = this.music * .5; this.sBus.gain.value = this.sfx * .8; }
  setTune(name) { if (name !== this.tune && TUNES[name]) { this.tune = name; this.i = 0; this.gap = 1.2; } }
  setWind(k) { if (this.ctx) { this.windG.gain.setTargetAtTime(k * .05 * this.sfx, this.ctx.currentTime, .6); } }
  pump() {
    const c = this.ctx; if (!c || c.state !== 'running') return; const T = TUNES[this.tune], spb = 60 / T.bpm;
    if (this.next < c.currentTime) this.next = c.currentTime + .05;
    while (this.next < c.currentTime + .25) {
      if (this.gap > 0) { this.next += this.gap; this.gap = 0; continue; }
      const [f, d] = T.seq[this.i], t = this.next; this.note(f * 2, t, d * spb, T.voice || 'box');
      if (T.bells) for (let b = 0; b < d; b++) this.jingle(t + b * spb, b === 0 ? .05 : .028);
      setTimeout(() => { this.beat = 1; }, Math.max(0, (t - c.currentTime) * 1000));
      this.next += d * spb; this.i++; if (this.i >= T.seq.length) { this.i = 0; this.gap = spb * 4; }
    }
  }
  note(f, t, dur, voice) {
    const c = this.ctx, g = c.createGain(), o = c.createOscillator(), o2 = c.createOscillator(), g2 = c.createGain(); o.type = 'sine'; o2.type = 'sine';
    o.frequency.value = f; o.connect(g); o2.connect(g2); g2.connect(g); g.connect(this.mBus);
    if (voice === 'marimba') { o2.frequency.value = f * 4; g2.gain.setValueAtTime(.25, t); g2.gain.exponentialRampToValueAtTime(.001, t + .08); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.3, t + .004); g.gain.exponentialRampToValueAtTime(.0008, t + .55); o.frequency.value = f * .5; o.start(t); o2.start(t); o.stop(t + .6); o2.stop(t + .6); return; }
    if (voice === 'organ') { o.type = 'triangle'; o2.type = 'square'; o.frequency.value = f * .5; o2.frequency.value = f; g2.gain.value = .07; const e = Math.max(.12, dur * .92); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.16, t + .02); g.gain.setValueAtTime(.16, t + e - .04); g.gain.linearRampToValueAtTime(0, t + e); o.start(t); o2.start(t); o.stop(t + e + .02); o2.stop(t + e + .02); return; }
    if (voice === 'glass') { o2.frequency.value = f * 2.003; g2.gain.value = .22; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.2, t + .04); g.gain.exponentialRampToValueAtTime(.0008, t + Math.max(1.6, dur + 1.6)); o.start(t); o2.start(t); o.stop(t + dur + 2); o2.stop(t + dur + 2); }
    else { o2.frequency.value = f * 3.01; g2.gain.setValueAtTime(.3, t); g2.gain.exponentialRampToValueAtTime(.001, t + .25); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.26, t + .004); g.gain.exponentialRampToValueAtTime(.0008, t + 1.5); o.start(t); o2.start(t); o.stop(t + 1.6); o2.stop(t + 1.6); }
  }
  burst(t, dur, type, freq, q, gain, bus = this.sBus, f2) {
    const c = this.ctx, s = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.noise; s.loop = true; fl.type = type; fl.frequency.setValueAtTime(freq, t); if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + dur); fl.Q.value = q;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + Math.min(.02, dur * .3)); g.gain.exponentialRampToValueAtTime(.0005, t + dur); s.connect(fl); fl.connect(g); g.connect(bus); s.start(t, Math.random()); s.stop(t + dur + .05); return g;
  }
  jingle(t, gain) { this.burst(t, .09, 'bandpass', 7200, 5, gain, this.mBus); }
  ok() { return this.ctx && this.ctx.state === 'running'; }
  chime() { if (!this.ok()) return; const t = this.ctx.currentTime; [1047, 1319, 1568, 2093, 2637].forEach((f, i) => { const o = this.ctx.createOscillator(), g = this.ctx.createGain(); o.frequency.value = f; g.gain.setValueAtTime(0, t + i * .07); g.gain.linearRampToValueAtTime(.16, t + i * .07 + .005); g.gain.exponentialRampToValueAtTime(.0005, t + i * .07 + 1.6); o.connect(g); g.connect(this.sBus); o.start(t + i * .07); o.stop(t + i * .07 + 1.7); }); }
  whoosh(dur = 2.4) { if (this.ok()) this.burst(this.ctx.currentTime, dur, 'bandpass', 300, 1.2, .22, this.sBus, 3200); }
  fan(dur = 5) { if (!this.ok()) return; const t = this.ctx.currentTime, g = this.burst(t, dur, 'lowpass', 180, .8, .001, this.sBus, 620); g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(.001, t); g.gain.linearRampToValueAtTime(.3, t + 1); g.gain.setValueAtTime(.3, t + dur - 1.5); g.gain.linearRampToValueAtTime(.0005, t + dur); }
  boing() { if (!this.ok()) return; const c = this.ctx, t = c.currentTime, o = c.createOscillator(), g = c.createGain(), l = c.createOscillator(), lg = c.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(160, t); o.frequency.exponentialRampToValueAtTime(520, t + .12); o.frequency.exponentialRampToValueAtTime(300, t + .9);
    l.frequency.value = 11; lg.gain.setValueAtTime(90, t); lg.gain.exponentialRampToValueAtTime(1, t + .9); l.connect(lg); lg.connect(o.frequency); g.gain.setValueAtTime(.3, t); g.gain.exponentialRampToValueAtTime(.0005, t + 1); o.connect(g); g.connect(this.sBus); o.start(t); l.start(t); o.stop(t + 1.05); l.stop(t + 1.05); this.chime(); }
  step(outdoor) { if (!this.ok()) return; const t = this.ctx.currentTime; outdoor ? this.burst(t, .13, 'bandpass', 1500 + Math.random() * 500, 1.2, .07) : this.burst(t, .07, 'lowpass', 260, 1, .12); }
  tick() { this.beat = Math.max(0, this.beat - .06); }
}
