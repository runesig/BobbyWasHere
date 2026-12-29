// All sound is played live by the browser: a small strolling band, plus noses, paws and barks.
let ac, out, music, noiseBuf, duck, on = true, beatTimer, step = 0, next = 0;
export const mood = { love: 0, hurry: 0, playing: false };
const f = m => 440 * 2 ** ((m - 69) / 12);

export function start() {
  if (ac) { ac.resume?.(); return; }
  try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
  const comp = ac.createDynamicsCompressor(); out = ac.createGain(); out.gain.value = on ? .9 : 0; out.connect(comp).connect(ac.destination);
  duck = ac.createBiquadFilter(); duck.type = 'lowpass'; duck.frequency.value = 9000; music = ac.createGain(); music.gain.value = .34; music.connect(duck).connect(out);
  noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  beatTimer = setInterval(sched, 60); air();
}
export const toggle = () => { on = !on; if (out) out.gain.setTargetAtTime(on ? .9 : 0, ac.currentTime, .05); return on; };

function env(g, t, a, v, d) { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0004, t + a + d); }
function tone(type, fr, t, v, d, o = {}) {
  const s = ac.createOscillator(), g = ac.createGain(); s.type = type; s.frequency.setValueAtTime(fr, t); if (o.to) s.frequency.exponentialRampToValueAtTime(o.to, t + (o.glide || d));
  env(g, t, o.a ?? .004, v, d); let n = s; if (o.lp) { const q = ac.createBiquadFilter(); q.type = 'lowpass'; q.frequency.value = o.lp; s.connect(q); n = q; }
  if (o.vib) { const l = ac.createOscillator(), a = ac.createGain(); l.frequency.value = 5.6; a.gain.value = fr * .011; l.connect(a).connect(s.frequency); l.start(t + .12); l.stop(t + d + .2); }
  n.connect(g).connect(o.bus || out); s.start(t); s.stop(t + d + .15);
}
function hiss(t, v, d, fr, q = 1, o = {}) {
  const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noiseBuf; b.type = o.type || 'bandpass'; b.frequency.setValueAtTime(fr, t); if (o.to) b.frequency.exponentialRampToValueAtTime(o.to, t + d); b.Q.value = q;
  env(g, t, o.a ?? .005, v, d); s.connect(b).connect(g).connect(o.bus || out); s.start(t, Math.random()); s.stop(t + d + .1);
}

/* the tune: sixteen bars, upright bass, brushes, plucked chords, somebody whistling */
const CH = { F: [41, [57, 60, 65]], D7: [38, [54, 60, 66]], Gm: [43, [58, 62, 67]], C7: [36, [58, 64, 67]], Bb: [46, [58, 62, 65]], Bo: [47, [56, 62, 65]], FC: [36, [57, 60, 65]], A7: [45, [55, 61, 64]] };
const BARS = ['F', 'D7', 'Gm', 'C7', 'F', 'D7', 'Gm', 'C7', 'Bb', 'Bo', 'FC', 'D7', 'Gm', 'C7', 'F', 'C7'];
const TUNE = [[0, 77, 1], [1.5, 76, .5], [2, 74, 1], [3, 72, 1], [4, 74, 1.5], [6, 78, 1], [8, 79, 1], [9, 77, .5], [9.5, 74, 1], [11, 70, 1], [12, 72, 2.5],
  [16, 77, 1], [17.5, 76, .5], [18, 74, 1], [19, 72, 1], [20, 74, .5], [20.5, 78, .5], [21, 81, 2], [24, 82, 1], [25, 79, .5], [25.5, 77, 1], [27, 74, 1], [28, 76, 1], [29, 72, 2],
  [32, 74, 1], [33, 77, 1], [34, 82, 2], [36, 80, 1], [37, 77, .5], [37.5, 74, 1.5], [40, 81, 1], [41, 79, .5], [41.5, 77, 1], [43, 72, 1], [44, 78, 1], [45, 81, 2], [48, 79, 1], [49, 77, .5], [49.5, 74, 1], [51, 70, 1], [52, 76, 1], [53, 79, 1], [54, 76, 1], [56, 77, 2.5]];
function sched() {
  if (!mood.playing || ac.state !== 'running') { next = 0; return; }
  if (!next || next < ac.currentTime - .5) next = ac.currentTime + .08;
  duck.frequency.setTargetAtTime(9000 - mood.love * 8200, ac.currentTime, .15);
  while (next < ac.currentTime + .2) {
    const spb = 60 / (112 + mood.hurry * 34), b = step % 64, bar = b >> 2, [root, tri] = CH[BARS[bar]], q = b % 4, t = next, B = { bus: music };
    const nr = CH[BARS[(bar + 1) % 16]][0], walk = [root, root + (BARS[bar] === 'Gm' ? 3 : 4), root + 7, nr + (nr > root ? -1 : 1)][q];
    tone('triangle', f(walk), t, .85, .42, { ...B, lp: 700 }); tone('sine', f(walk) * 2, t, .1, .06, B);
    hiss(t, q % 2 ? .16 : .06, .09, 6500, .7, B); hiss(t + spb * .66, .05, .05, 8500, .8, B);
    if (q % 2) tri.forEach((n, i) => tone('triangle', f(n), t + i * .012, .13, .16, { ...B, lp: 2200 }));
    for (const [at, n, len] of TUNE) if (Math.floor(at) === b % 60 && b < 60 && ((step >> 6) % 3 !== 2)) { const u = t + (at % 1 ? .66 : 0) * spb; tone('sine', f(n) * .985, u, .26, len * spb * .95, { ...B, a: .035, to: f(n), glide: .06, vib: len >= 1 }); }
    next += spb; step++;
  }
}

let airG, rainG;
function air() {
  const mk = (fr, type, v) => { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noiseBuf; s.loop = true; b.type = type; b.frequency.value = fr; g.gain.value = v; s.connect(b).connect(g).connect(out); s.start(); return g; };
  airG = mk(320, 'lowpass', .035); rainG = mk(2600, 'highpass', 0);
  setInterval(() => { if (!mood.playing || rainG.gain.value > .01 || ac.state !== 'running') return; const t = ac.currentTime, b = 2600 + Math.random() * 1800; for (let i = 0; i < 2 + Math.random() * 4; i++) tone('sine', b * (1 + Math.random() * .3), t + i * .13, .012, .08, { to: b * .8 }); }, 4300);
}
export const rain = v => ac && rainG.gain.setTargetAtTime(v * .05, ac.currentTime, .5);

const S = {
  sniff: t => { hiss(t, .16, .07, 1500, 1.2, { to: 2600 }); hiss(t + .11, .13, .06, 1700, 1.2, { to: 2900 }); },
  step: t => hiss(t, .045, .035, 900 + Math.random() * 500, 1.5),
  pee: t => hiss(t, .06, .11, 3200 + Math.random() * 1500, 2.5),
  bark: t => { for (const [d, p] of [[0, 1], [.19, 1.1]]) { tone('sawtooth', 330 * p, t + d, .34, .11, { to: 170, lp: 1500 }); tone('square', 520 * p, t + d, .1, .08, { to: 240, lp: 2200 }); hiss(t + d, .22, .07, 1100, .9); } },
  hiss: t => { hiss(t, .3, .55, 5200, .7, { a: .06, to: 3200 }); hiss(t, .12, .5, 2300, 2, { a: .05 }); },
  yowl: t => { for (const [d, f0, f1] of [[0, 430, 720], [.3, 740, 380]]) tone('sawtooth', f0, t + d, .16, .42, { to: f1, lp: 1900, a: .05 }); },
  mew: t => { tone('triangle', 620, t, .2, .5, { to: 980, a: .06, lp: 2600, glide: .2 }); tone('sawtooth', 640, t + .02, .04, .45, { to: 930, a: .06, lp: 1800 }); },
  purr: t => { for (let i = 0; i < 9; i++) hiss(t + i * .045, .1, .035, 170, 1.4, { type: 'lowpass' }); },
  scream: t => { tone('sawtooth', 700, t, .22, .4, { to: 1250, lp: 3200, a: .02 }); hiss(t, .2, .35, 4200, .8); },
  scratch: t => { for (const d of [0, .07, .14]) hiss(t + d, .3, .07, 3400, 1.2, { to: 1500 }); },
  yelp: t => { tone('triangle', 900, t + .12, .3, .16, { to: 1500 }); tone('triangle', 1300, t + .3, .22, .3, { to: 700 }); },
  yap: t => { for (const d of [0, .12, .24]) tone('sawtooth', 780, t + d, .13, .06, { to: 430, lp: 3000 }); },
  good: t => [65, 69, 72, 77].forEach((n, i) => tone('triangle', f(n + 12), t + i * .07, .2, .35)),
  perfect: t => { [65, 69, 72, 77, 81, 84].forEach((n, i) => tone('triangle', f(n + 12), t + i * .055, .2, .5)); hiss(t + .1, .04, .5, 9000, 1); },
  dud: t => { tone('triangle', 250, t, .25, .16, { to: 180 }); tone('triangle', 200, t + .17, .25, .28, { to: 120 }); },
  swoon: t => [60, 64, 67, 71, 74, 79, 83, 86].forEach((n, i) => tone('sine', f(n + 5), t + i * .06, .14, .9)),
  shake: t => { for (let i = 0; i < 6; i++) hiss(t + i * .055, .12, .05, 700 + (i % 2) * 500, 1); },
  lap: t => { hiss(t, .1, .05, 900, 4, { to: 1800 }); tone('sine', 420, t, .06, .05, { to: 900 }); },
  eat: t => { for (let i = 0; i < 4; i++) hiss(t + i * .1, .16, .05, 1300, 1.5); tone('triangle', 520, t + .4, .2, .2, { to: 780 }); },
  beep: t => { for (const d of [0, .16, .32]) tone('square', 1180, t + d, .05, .08); },
  tap: t => tone('triangle', 620, t, .12, .07), lost: t => [65, 63, 60, 56, 53].forEach((n, i) => tone('triangle', f(n), t + i * .2, .26, .4)),
  whistle: t => { tone('sine', 1500, t, .2, .28, { to: 2300, a: .02 }); tone('sine', 2200, t + .36, .2, .45, { to: 1500, a: .02 }); },
  win: t => [[65, 0], [69, .14], [72, .28], [77, .42], [74, .7], [77, .84], [81, 1.1], [84, 1.1], [77, 1.1]].forEach(([n, d]) => tone('triangle', f(n + 5), t + d, .22, d > 1 ? 1.4 : .3)),
};
export function play(n) { if (ac && ac.state === 'running') S[n](ac.currentTime + .005); }
