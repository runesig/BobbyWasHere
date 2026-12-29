// The neighbourhood: a loop of road, wooden houses, a park with a pond, and the fjord.
import * as THREE from 'three';

const V = (x, y, z) => new THREE.Vector3(x, y, z), C = h => new THREE.Color(h), PI = Math.PI;
let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed & 0xfffffff) / 0x10000000; };
const rr = (a, b) => a + rnd() * (b - a), pick = a => a[Math.floor(rnd() * a.length)];

export const U = { // shared by every material in the world
  time: { value: 0 }, dog: { value: V(0, 0, 0) }, snow: { value: 0 }, wet: { value: 0 }, night: { value: 0 }, wind: { value: 1 },
  sunDir: { value: V(0, 1, 0) }, sunCol: { value: C('#fff') }, skyTop: { value: C('#58a') }, skyLow: { value: C('#fda') }, cloud: { value: C('#fff') }, cover: { value: .5 }, haze: { value: 0 },
};
export const HALF = { x: 53, z0: -44, z1: 38.2 };

const N2 = `float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n2(p);p=p*2.03+17.;a*=.5;}return s;}`;

/* ---------- drawn textures ---------- */

function canvas(w, h, draw, o = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
  if (!o.data) t.colorSpace = THREE.SRGBColorSpace; return t;
}
const grey = (v, a = 1) => `rgba(${v},${v},${v},${a})`;

const TEX = {
  boards: () => canvas(256, 256, (g, w, h) => { // vertical timber cladding, board on board
    g.fillStyle = '#e8e8e8'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 8; i++) {
      const x = i * 32, v = 215 + rnd() * 35 | 0; g.fillStyle = grey(v); g.fillRect(x, 0, 32, h);
      for (let k = 0; k < 26; k++) { g.fillStyle = grey(rnd() < .5 ? 120 : 255, .07); g.fillRect(x + rnd() * 30, rnd() * h, 1, 30 + rnd() * 120); }
      g.fillStyle = 'rgba(0,0,0,.42)'; g.fillRect(x, 0, 2, h); g.fillStyle = 'rgba(0,0,0,.16)'; g.fillRect(x + 2, 0, 3, h);
      g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(x + 6, 0, 1.5, h);
    }
  }),
  tiles: () => canvas(256, 256, (g, w, h) => {
    g.fillStyle = '#777'; g.fillRect(0, 0, w, h);
    for (let r = 0; r < 8; r++) for (let c = 0; c < 9; c++) {
      const x = c * 32 - (r % 2) * 0, y = r * 32, v = 170 + rnd() * 60, q = g.createLinearGradient(x, 0, x + 32, 0);
      q.addColorStop(0, grey(v * .55)); q.addColorStop(.3, grey(v)); q.addColorStop(.6, grey(v * .9)); q.addColorStop(1, grey(v * .5));
      g.fillStyle = q; g.fillRect(x, y, 32, 32); g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(x, y + 27, 32, 5);
    }
  }),
  windows: () => canvas(512, 256, (g) => { // four rooms, seen from outside
    for (let i = 0; i < 4; i++) {
      const x = i * 128; const q = g.createLinearGradient(0, 0, 0, 256);
      q.addColorStop(0, ['#ffd58a', '#ffc979', '#9fc4ff', '#ffdf9e'][i]); q.addColorStop(1, ['#d98b3e', '#c9762f', '#33539b', '#d99a4a'][i]);
      g.fillStyle = q; g.fillRect(x, 0, 128, 256);
      g.fillStyle = 'rgba(60,25,10,.55)';
      if (i === 0) { g.beginPath(); g.arc(x + 64, 40, 20, PI, 0); g.fill(); g.fillRect(x + 63, 0, 2, 24); g.fillRect(x, 215, 128, 41); }           // lamp over the table
      if (i === 1) { g.beginPath(); g.ellipse(x + 84, 212, 24, 30, 0, 0, 7); g.fill(); g.beginPath(); g.arc(x + 84, 172, 17, 0, 7); g.fill();                // the cat at no. 4
        g.beginPath(); g.moveTo(x + 69, 166); g.lineTo(x + 70, 142); g.lineTo(x + 82, 157); g.lineTo(x + 87, 157); g.lineTo(x + 98, 142); g.lineTo(x + 99, 166); g.fill(); g.fillRect(x, 240, 128, 16); }
      if (i === 2) { g.fillStyle = 'rgba(10,15,40,.6)'; g.beginPath(); g.arc(x + 60, 176, 22, 0, 7); g.fill(); g.fillRect(x + 22, 205, 78, 51); g.fillStyle = 'rgba(230,240,255,.8)'; g.fillRect(x + 78, 60, 40, 26); } // someone watching the match
      if (i === 3) { g.fillRect(x + 40, 218, 48, 38); for (let k = 0; k < 9; k++) { g.save(); g.translate(x + 64, 220); g.rotate(-1.3 + k * .32); g.beginPath(); g.ellipse(0, -44, 8, 42, 0, 0, 7); g.fill(); g.restore(); } } // a plant doing very well
      g.fillStyle = 'rgba(255,250,240,.75)'; if (i !== 2) for (const s of [0, 1]) { g.beginPath(); const e = x + (s ? 128 : 0), d = s ? -1 : 1; g.moveTo(e, 0); g.lineTo(e + d * 40, 0); g.quadraticCurveTo(e + d * 34, 130, e + d * 12, 256); g.lineTo(e, 256); g.fill(); }
    }
  }),
  leaf: kind => canvas(256, 256, (g) => {
    g.clearRect(0, 0, 256, 256);
    const n = { birch: 34, maple: 17, spruce: 9 }[kind];
    if (kind === 'spruce') for (let i = 0; i < n; i++) {
      g.save(); g.translate(128, 246); g.rotate(-1.1 + i * 2.2 / (n - 1)); const L = 160 + rnd() * 70;
      g.strokeStyle = grey(120); g.lineWidth = 5; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -L); g.stroke();
      for (let k = 14; k < L; k += 5) for (const s of [1, -1]) { g.strokeStyle = grey(150 + rnd() * 105 | 0); g.lineWidth = 4; g.beginPath(); g.moveTo(0, -k); g.lineTo(s * (24 - k * .06), -k - 14); g.stroke(); }
      g.restore();
    } else for (let i = 0; i < n; i++) {
      const a = rnd() * 7, d = Math.sqrt(rnd()) * 92, s = kind === 'birch' ? 17 : 32;
      g.save(); g.translate(128 + Math.cos(a) * d, 128 + Math.sin(a) * d); g.rotate(rnd() * 7);
      g.fillStyle = grey(165 + rnd() * 90 | 0); g.beginPath();
      if (kind === 'birch') { g.moveTo(0, -s * 1.3); g.bezierCurveTo(s * 1.2, -s * .4, s, s, 0, s); g.bezierCurveTo(-s, s, -s * 1.2, -s * .4, 0, -s * 1.3); }
      else for (let k = 0; k <= 20; k++) { const t = k / 20 * PI * 2, r = s * (.62 + .38 * Math.abs(Math.cos(t * 2.5))); g.lineTo(Math.sin(t) * r, -Math.cos(t) * r); }
      g.fill(); g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, -s); g.lineTo(0, s * 1.2); g.stroke(); g.restore();
    }
  }),
  bark: birch => canvas(128, 256, (g, w, h) => {
    g.fillStyle = birch ? '#e9e4da' : '#8a7564'; g.fillRect(0, 0, w, h);
    if (birch) {
      for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(150,130,115,${rnd() * .25})`; g.fillRect(rnd() * w, rnd() * h, 20 + rnd() * 50, 1.5); }
      for (let i = 0; i < 20; i++) { g.fillStyle = `rgba(28,24,22,${.6 + rnd() * .4})`; g.beginPath(); g.ellipse(rnd() * w, rnd() * h, 5 + rnd() * 17, 1.5 + rnd() * 4, rnd() * .2, 0, 7); g.fill(); }
    } else for (let i = 0; i < 240; i++) { g.fillStyle = rnd() < .6 ? `rgba(50,36,28,${rnd() * .5})` : 'rgba(200,180,160,.22)'; g.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 3, 15 + rnd() * 50); }
  }),
  glow: () => canvas(128, 128, g => { const q = g.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(.25, 'rgba(255,255,255,.45)'); q.addColorStop(.6, 'rgba(255,255,255,.1)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); }),
};

/* ---------- a small box-and-panel builder that merges everything ---------- */

class Pile {
  constructor() { this.p = []; this.n = []; this.u = []; this.c = []; }
  add(geo, m, color, uvs = 1) {
    const g = geo.index ? geo.toNonIndexed() : geo, P = g.attributes.position, N = g.attributes.normal, T = g.attributes.uv, v = V(), nm = new THREE.Matrix3().getNormalMatrix(m), c = C(color);
    for (let i = 0; i < P.count; i++) {
      v.fromBufferAttribute(P, i).applyMatrix4(m); this.p.push(v.x, v.y, v.z);
      v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); this.n.push(v.x, v.y, v.z);
      this.u.push(T ? T.getX(i) * uvs : 0, T ? T.getY(i) * uvs : 0); this.c.push(c.r, c.g, c.b);
    }
    return this;
  }
  mesh(mat, shadow = true) {
    const g = new THREE.BufferGeometry();
    for (const [k, a, s] of [['position', this.p, 3], ['normal', this.n, 3], ['uv', this.u, 2], ['color', this.c, 3]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, s));
    const m = new THREE.Mesh(g, mat); m.castShadow = shadow; m.receiveShadow = true; return m;
  }
}
const M = (x, y, z, ry = 0, s = [1, 1, 1], rx = 0, rz = 0) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), V(...s));
const box = (w, h, d) => { // box whose texture keeps real-world scale (1 uv = 1.6 m)
  const g = new THREE.BoxGeometry(w, h, d), n = g.attributes.normal, p = g.attributes.position, u = g.attributes.uv;
  for (let i = 0; i < p.count; i++) { const ax = Math.abs(n.getX(i)) > .5; u.setXY(i, (ax ? p.getZ(i) : p.getX(i)) / 1.6, (Math.abs(n.getY(i)) > .5 ? p.getZ(i) : p.getY(i)) / 1.6); }
  return g;
};

/* ---------- materials ---------- */

export function weather(m, o = {}) { // snow settles on top, rain darkens, fog of the day stays three's
  const prev = m.onBeforeCompile;
  m.onBeforeCompile = (s, r) => {
    prev?.call(m, s, r); s.uniforms.uSnow = U.snow; s.uniforms.uWet = U.wet;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWN;varying vec3 vWP;')
      .replace('#include <project_vertex>', `#include <project_vertex>
      {vec4 wp=vec4(transformed,1.);vec3 wn=normal;
      #ifdef USE_INSTANCING
      wp=instanceMatrix*wp;wn=mat3(instanceMatrix)*wn;
      #endif
      vWP=(modelMatrix*wp).xyz;vWN=normalize(mat3(modelMatrix)*wn);}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nuniform float uSnow,uWet;varying vec3 vWN;varying vec3 vWP;${N2}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      diffuseColor.rgb*=1.-uWet*.25;
      {float sn=uSnow*smoothstep(${o.lo ?? .35},${o.hi ?? .75},vWN.y+(n2(vWP.xz*3.+vWP.y*2.)-.5)*.35);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.9,.97),sn*${o.amt ?? .95});}`);
  };
  m.customProgramCacheKey = () => 'w' + (o.key || '') + (o.lo ?? '') + (o.amt ?? '');
  return m;
}

function leafMaterial(map, sway) {
  const m = new THREE.MeshLambertMaterial({ map, alphaTest: .45, side: THREE.DoubleSide, vertexColors: true });
  m.onBeforeCompile = s => {
    s.uniforms.uT = U.time; s.uniforms.uWind = U.wind; s.uniforms.uSun = U.sunCol;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT,uWind;')
      .replace('#include <begin_vertex>', `vec3 transformed=position;{vec3 o=instanceMatrix[3].xyz;float w=uT*1.3+o.x*.3+o.z*.2;
      transformed+=vec3(sin(w+position.y*.8),0.,cos(w*.8+position.x))*${sway}*uWind*position.y*.012;
      transformed+=normal*sin(uT*3.+position.x*5.+position.y*4.+o.x)*.03*uWind;}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uSun;')
      .replace('#include <normal_fragment_begin>', THREE.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0', '1.0'))
      .replace('#include <opaque_fragment>', 'outgoingLight+=diffuseColor.rgb*uSun*.1;\n#include <opaque_fragment>');
  };
  return weather(m, { lo: .1, hi: .8, amt: .8, key: 'leaf' + sway });
}

/* ---------- layout ---------- */

const RX = 34, RZ = 24, RC = 9;
export function ringPoint(d, off = 0) { // walk the ring road; off = metres outward
  const sx = 2 * (RX - RC), sz = 2 * (RZ - RC), q = PI * RC / 2, L = 2 * sx + 2 * sz + 4 * q; d = ((d % L) + L) % L;
  const seg = [[sx, 0], [q, 1], [sz, 0], [q, 1], [sx, 0], [q, 1], [sz, 0], [q, 1]];
  let x = -(RX - RC), z = -RZ, a = 0; // heading a: 0 = +x
  for (const [len, arc] of seg) {
    if (d <= len) {
      if (!arc) { x += Math.cos(a) * d; z += Math.sin(a) * d; } else { const cx = x - Math.sin(a) * RC, cz = z + Math.cos(a) * RC, b = a + d / RC; x = cx + Math.sin(b) * RC; z = cz - Math.cos(b) * RC; a = b; }
      return { x: x + Math.sin(a) * off, z: z - Math.cos(a) * off, a, L };
    }
    d -= len;
    if (!arc) { x += Math.cos(a) * len; z += Math.sin(a) * len; } else { const cx = x - Math.sin(a) * RC, cz = z + Math.cos(a) * RC; a += PI / 2; x = cx + Math.sin(a) * RC; z = cz - Math.cos(a) * RC; }
  }
  return { x, z, a, L };
}

const RED = '#9c2f22', OCHRE = '#d8982f', WHITE = '#eeeae0', GREEN = '#5d7a5a', BLUE = '#5b7f99', GREY = '#8d8f8c', DARK = '#3d4a52', CREAM = '#e9d9ae';
const HOUSES = [ // x, z, facing, width, depth, wall height, colour, roof, storeys
  [-39, -37, 0, 9, 7.5, 5, WHITE, '#4a4a4e'], [-25, -37.4, 0, 10, 7, 3.1, RED, '#b2573a'], [-11, -37, 0, 8, 7.5, 5, OCHRE, '#3f4146'],
  [3, -37.4, 0, 10, 7, 3.1, BLUE, '#a34f36'], [17, -37, 0, 8.4, 7.5, 5.1, CREAM, '#b2573a'], [31, -37.4, 0, 10, 7, 3.1, GREEN, '#46474b'], [44, -37, 0, 7.6, 7, 4.6, RED, '#3f4146'],
  [-47, -15, PI / 2, 9.5, 7, 3.1, GREY, '#a34f36'], [-47, 0, PI / 2, 8.4, 7, 5, RED, '#46474b'], [-47, 15, PI / 2, 9.6, 7, 3.1, WHITE, '#b2573a'],
  [47, -14, -PI / 2, 9, 7, 5, WHITE, '#a34f36'], [47, 1, -PI / 2, 9.8, 7, 3.1, OCHRE, '#46474b'], [47, 15, -PI / 2, 8.4, 7, 5, DARK, '#3a3b3f'],
  [11, -13, PI, 8.4, 7, 5, RED, '#a34f36'], [23, -13, PI, 8, 7, 3.1, WHITE, '#46474b'], [11, 13, 0, 8.4, 7, 3.1, CREAM, '#b2573a'], [23, 13, 0, 8, 7, 5, BLUE, '#46474b'],
];

export function buildWorld(scene, renderer) {
  const W = { spots: [], solids: [], rounds: [], water: [], sausages: [], upd: [] };
  const wood = new Pile(), paint = new Pile(), roof = new Pile(), glass = new Pile(), metal = new Pile();
  const solid = (x, z, w, d, tall) => W.solids.push({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2, tall });
  const round = (x, z, r) => W.rounds.push({ x, z, r });
  const doors = [];

  /* houses */
  HOUSES.forEach(([x, z, ry, w, d, h, col, rf], no) => {
    const base = M(x, 0, z, ry), at = m => base.clone().multiply(m), trim = col === WHITE ? '#f7f5ee' : '#f4f0e6', two = h > 4, pitch = two ? .72 : .8, rise = d / 2 * pitch;
    wood.add(box(w, h, d), at(M(0, .4 + h / 2, 0)), col);
    paint.add(box(w + .12, .5, d + .12), at(M(0, .25, 0)), '#8b8a88');
    // gables
    const s = new THREE.Shape([new THREE.Vector2(-d / 2, 0), new THREE.Vector2(d / 2, 0), new THREE.Vector2(0, rise)]);
    const gable = new THREE.ShapeGeometry(s); { const u = gable.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) / 1.6, u.getY(i) / 1.6); }
    for (const k of [1, -1]) wood.add(gable, at(M(k * w / 2, .4 + h, 0, k * PI / 2)), col);
    // roof slabs, bargeboards, gutters
    const sl = Math.hypot(d / 2 + .55, (d / 2 + .55) * pitch), an = Math.atan(pitch);
    for (const k of [1, -1]) {
      const cz = k * (d / 2 + .55) / 2, cy = .4 + h + rise - (d / 2 + .55) * pitch / 2 + .1;
      const g = new THREE.BoxGeometry(w + .9, .16, sl), u = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < u.count; i++) u.setXY(i, p.getX(i) / 2, p.getZ(i) * -k / 2);
      roof.add(g, at(M(0, cy, cz, 0, [1, 1, 1], k * an)), rf);
      for (const e of [1, -1]) paint.add(box(.07, .26, sl + .04), at(M(e * (w / 2 + .47), cy - .02, cz, 0, [1, 1, 1], k * an)), trim);
      paint.add(new THREE.CylinderGeometry(.07, .07, w + .9, 8), at(M(0, .4 + h + rise - (d / 2 + .55) * pitch + .02, k * (d / 2 + .6), 0, [1, 1, 1], 0, PI / 2)), '#d9d7d0');
      for (const e of [1, -1]) paint.add(box(.16, h, .16), at(M(e * w / 2, .4 + h / 2, k * d / 2)), trim); // corner boards
    }
    paint.add(box(.75, 1.7, .75), at(M(w * .22, .4 + h + rise + .25, -.5)), '#a5563c'); paint.add(box(.9, .12, .9), at(M(w * .22, .4 + h + rise + 1.1, -.5)), '#77736e');
    // windows
    const win = (lx, ly, lz, a, ww = 1.15, hh = 1.35) => {
      const m = at(M(lx, ly, lz, a)), l = q => m.clone().multiply(q), v = Math.floor(rnd() * 4);
      const g = new THREE.PlaneGeometry(ww, hh), u = g.attributes.uv; for (let i = 0; i < 4; i++) u.setX(i, (v + u.getX(i)) / 4);
      glass.add(g, l(M(0, 0, .035)), rnd() < .72 ? '#ffffff' : '#1c222c');
      for (const [a1, b1, w1, h1] of [[0, hh / 2 + .05, ww + .3, .13], [0, -hh / 2 - .05, ww + .36, .1], [ww / 2 + .06, 0, .12, hh], [-ww / 2 - .06, 0, .12, hh]]) paint.add(box(w1, h1, .1), l(M(a1, b1, .05)), trim);
      paint.add(box(.05, hh, .05), l(M(0, 0, .05)), trim); paint.add(box(ww, .05, .05), l(M(0, hh * .17, .05)), trim);
      if (ly < 3 && rnd() < .5) { paint.add(box(ww, .2, .24), l(M(0, -hh / 2 - .2, .18)), '#6d4a30'); { const fc = pick(['#e2553f', '#f0b429', '#e97fa3', '#f3efe6']); for (let i = 0; i < 22; i++) paint.add(new THREE.IcosahedronGeometry(rr(.035, .06), 0), l(M(rr(-ww / 2, ww / 2), -hh / 2 - .08 + rnd() * .14, .1 + rnd() * .2)), i % 5 < 3 ? '#4f6d33' : fc); } }
    };
    const f = d / 2, nW = Math.floor((w - 2.6) / 2.1);
    for (let i = 0; i < nW; i++) { const lx = -w / 2 + 1.3 + (i < nW / 2 ? i : i + 1) * ((w - 2.6) / nW); win(lx, 1.95, f, 0); if (two) win(lx, 4.2, f, 0, 1.05, 1.2); win(lx, 1.95, -f, PI); if (two) win(lx, 4.2, -f, PI, 1.05, 1.2); }
    for (const k of [1, -1]) { win(k * w / 2, 1.95, 1.4, k * PI / 2); win(k * w / 2, 1.95, -1.4, k * PI / 2); win(k * w / 2, .4 + h + rise * .32, 0, k * PI / 2, .95, 1.05); }
    // door, steps, porch
    const dx = -w / 2 + 1.3 + Math.ceil(nW / 2) * ((w - 2.6) / nW), dc = pick(['#28566b', '#7a2b2b', '#2f5a3c', '#c9a227', '#5b3a2a']);
    paint.add(box(1.05, 2.1, .1), at(M(dx, 1.5, f + .04)), dc); paint.add(box(1.32, 2.3, .06), at(M(dx, 1.55, f + .02)), trim);
    glass.add(new THREE.PlaneGeometry(.5, .5).translate(0, 0, 0), at(M(dx, 2.05, f + .1)), '#ffffff'); metal.add(new THREE.SphereGeometry(.045, 8, 6), at(M(dx + .4, 1.4, f + .14)), '#d6b35a');
    for (let i = 0; i < 2; i++) paint.add(box(1.9 + i * .2, .2, 1.2 - i * .0), at(M(dx, .3 - i * .2 + .0, f + .6 + i * .35)), '#9b9893');
    for (const k of [1, -1]) { paint.add(box(.1, 2.3, .1), at(M(dx + k * .85, 1.5, f + 1.1)), trim); paint.add(box(.06, .06, 1.1), at(M(dx + k * .85, 1.25, f + .6)), trim); }
    for (const k of [1, -1]) { const g = new THREE.BoxGeometry(1.25, .1, 1.6); roof.add(g, at(M(dx + k * .53, 2.92, f + .65, 0, [1, 1, 1], 0, -k * .5)), rf); }
    { const wp = V(dx, 0, f).applyMatrix4(base), o = V(dx, 0, f + 4.6).applyMatrix4(base); doors.push([wp, o, no]); }
    // house number
    const c = Math.abs(Math.cos(ry)) > .5; solid(x, z, (c ? w : d) + .1, (c ? d : w) + .1, h + rise);
    const st = V(dx, 0, f + .7).applyMatrix4(base); solid(st.x, st.z, c ? 2 : 1.4, c ? 1.4 : 2);
    // mailbox at the gate
    const mb = V(dx + 1.4, 0, f + 3.55).applyMatrix4(base); paint.add(box(.08, 1, .08), M(mb.x, .5, mb.z, ry), '#6b5a48'); metal.add(box(.34, .42, .2), M(mb.x, 1.08, mb.z, ry), pick(['#3a7d44', '#b7372c', '#2b2d31', '#d9b13b'])); round(mb.x, mb.z, .14);
  });

  /* fences */
  const pickets = [];
  const fence = (x0, z0, x1, z1, gaps = [], col = '#f4f1e8') => {
    const L = Math.hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / L, uz = (z1 - z0) / L, a = Math.atan2(ux, uz); let start = 0;
    const open = gaps.map(([gx, gz]) => (gx - x0) * ux + (gz - z0) * uz).filter(g => g > .5 && g < L - .5).sort((p, q) => p - q);
    for (const e of [...open.map(g => [g - .85, g + .85]), [L, L]]) {
      const len = e[0] - start; if (len > .3) {
        const m = (start + e[0]) / 2, cx = x0 + ux * m, cz = z0 + uz * m;
        for (const y of [.32, .72]) paint.add(box(.05, .09, len), M(cx, y, cz, a), col);
        for (let t = start + .07; t < e[0]; t += .17) pickets.push([x0 + ux * t, z0 + uz * t, a, col]);
        for (const t of [start, e[0]]) paint.add(box(.12, 1.12, .12), M(x0 + ux * t, .56, z0 + uz * t, a), col);
        solid(cx, cz, Math.abs(ux) * len + .16, Math.abs(uz) * len + .16);
      } start = e[1];
    }
  };
  W.home = { x: doors[1][1].x, z: doors[1][0].z + 2.5 }; // Bobby lives in the red house: dinner is served by the steps
  const gates = doors.map(d => [d[1].x, d[1].z]);
  const north = gates.filter(g => g[1] < -26);
  fence(-45, -29.4, -18, -29.4, north); fence(-15, -29.4, 24, -29.4, north, '#f4f1e8'); fence(26, -29.4, 48, -29.4, north);
  fence(-39.4, -21, -39.4, 21, gates); fence(39.4, -20, 39.4, 21, gates);
  fence(5.4, -18.5, 5.4, 18.5, [[5.4, 0]]); fence(28.6, -17, 28.6, 17, [[28.6, 0], [28.6, -6]]);
  fence(17, -9, 17, 9, [[17, 0], [17, 4]], '#b98a5a'); fence(5.4, 0, 28.6, 0, [[8, 0], [14, 0], [20, 0], [26, 0]], '#b98a5a');
  { const s = new THREE.Shape(); s.moveTo(-.045, 0); s.lineTo(.045, 0); s.lineTo(.045, .86); s.lineTo(0, .93); s.lineTo(-.045, .86);
    const g = new THREE.ExtrudeGeometry(s, { depth: .022, bevelEnabled: false }); g.rotateY(PI / 2);
    const im = new THREE.InstancedMesh(g, weather(new THREE.MeshLambertMaterial(), { key: 'pk' }), pickets.length); pickets.forEach(([x, z, a, c], i) => { im.setMatrixAt(i, M(x, .06, z, a, [1, 1, 1], 0, rr(-.012, .012))); im.setColorAt(i, C(c).multiplyScalar(rr(.9, 1.04))); });
    im.castShadow = im.receiveShadow = true; scene.add(im); }

  /* lamp posts */
  const lampPts = []; const RL = ringPoint(0).L;
  for (let i = 0; i < 17; i++) { const p = ringPoint(5 + i * RL / 17, i % 2 ? 4.5 : -4.5); lampPts.push([p.x, p.z]); }
  lampPts.push([-4.3, -10], [4.3, 9], [-20, 35.2], [2, 35.2], [36, 35.2], [-24, -4], [-10, 9]);
  const prof = [[.17, 0], [.17, .1], [.13, .16], [.12, .55], [.145, .6], [.1, .68], [.06, .8], [.05, 2.6], [.08, 2.64], [.05, 2.7], [.045, 3.2], [.1, 3.28], [.13, 3.3]].map(p => new THREE.Vector2(...p));
  const pole = new Pile(); pole.add(new THREE.LatheGeometry(prof, 14), M(0, 0, 0), '#37564a');
  pole.add(new THREE.CylinderGeometry(.025, .025, .7, 6), M(0, 2.95, 0, 0, [1, 1, 1], 0, PI / 2), '#37564a');
  for (const k of [0, 1, 2, 3]) pole.add(box(.022, .5, .022), M(Math.cos(k * PI / 2 + PI / 4) * .185, 3.55, Math.sin(k * PI / 2 + PI / 4) * .185, 0, [1, 1, 1]), '#37564a');
  pole.add(new THREE.CylinderGeometry(.09, .29, .18, 4), M(0, 3.87, 0, PI / 4), '#37564a'); pole.add(new THREE.SphereGeometry(.05, 8, 6), M(0, 4, 0), '#37564a');
  const poleG = pole.mesh().geometry, poles = new THREE.InstancedMesh(poleG, weather(new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 50, specular: '#445' }), { key: 'pl' }), lampPts.length);
  const lantern = new THREE.InstancedMesh(new THREE.CylinderGeometry(.23, .15, .48, 4).rotateY(PI / 4), new THREE.MeshBasicMaterial({ fog: true }), lampPts.length);
  const glowT = TEX.glow();
  lampPts.forEach(([x, z], i) => {
    poles.setMatrixAt(i, M(x, 0, z, (i % 4) * PI / 2)); lantern.setMatrixAt(i, M(x, 3.55, z, (i % 4) * PI / 2)); lantern.setColorAt(i, C('#8fa0a0')); round(x, z, .2);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, color: '#ffb84d', blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0, fog: false })); halo.position.set(x, 3.55, z); halo.scale.setScalar(3.4); halo.visible = false; scene.add(halo);
    const pool = new THREE.Mesh(new THREE.PlaneGeometry(9, 9).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ map: glowT, color: '#ff9d3a', blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0, fog: false })); pool.position.set(x, .035, z); pool.visible = false; scene.add(pool);
    W.spots.push({ type: 'lamp', x, z, r: .2, i, lit: 0, on: 0, halo, pool });
  });
  poles.castShadow = poles.receiveShadow = true; scene.add(poles, lantern);
  const glowC = C('#ffc766').multiplyScalar(5), offC = C('#7d8d8d'), tc = C('#000');

  /* trees */
  const barkB = new THREE.MeshLambertMaterial({ map: TEX.bark(1) }), barkM = new THREE.MeshLambertMaterial({ map: TEX.bark(0) });
  const trunk = (r, h, bend) => { const g = new THREE.CylinderGeometry(r * .3, r, h, 12, 9).translate(0, h / 2, 0), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), t = y / h, fl = 1 + .75 * Math.exp(-y * 4.5) * (1 + .35 * Math.sin(Math.atan2(p.getZ(i), p.getX(i)) * 5)); p.setX(i, p.getX(i) * fl + Math.sin(t * 2.4) * bend); p.setZ(i, p.getZ(i) * fl + Math.sin(t * 3 + 1) * bend * .5 - .84 * bend * .5); } g.computeVertexNormals(); return g; };
  const crown = (blobs, n, size, up) => { const pos = [], nor = [], uv = [], col = [], idx = [], e = new THREE.Euler(), v = V(), c0 = V();
    for (let i = 0; i < n; i++) { const b = blobs[i % blobs.length], a = rnd() * 7, u = rr(-.85, 1), s = Math.sqrt(1 - u * u), q = Math.pow(rnd(), .35), P = V(Math.cos(a) * s * b[3], u * b[4], Math.sin(a) * s * b[3]).multiplyScalar(q), nn = V(P.x / b[3], P.y / b[4] + up, P.z / b[3]).normalize(); P.add(V(b[0], b[1], b[2]));
      e.set(rnd() * 6, rnd() * 6, rnd() * 6); const z = size * rr(.7, 1.25), sh = .55 + .45 * q * (.6 + .4 * u) + rr(-.05, .08), k = pos.length / 3;
      for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { v.set(sx * z / 2, sy * z / 2, 0).applyEuler(e).add(P); pos.push(v.x, v.y, v.z); nor.push(nn.x, nn.y, nn.z); uv.push((sx + 1) / 2, (sy + 1) / 2); col.push(sh, sh, sh); } idx.push(k, k + 1, k + 2, k, k + 2, k + 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); return g; };
  const KIND = {
    birch: { trunk: trunk(.17, 7.4, .3), bark: barkB, crown: crown([[.3, 4.3, 0, 1.5, 1.5], [.1, 5.9, .2, 1.35, 1.5], [-.2, 7.3, 0, .95, 1.2], [.9, 5, -.5, 1, 1.1], [-.8, 5.2, .5, 1, 1.2]], 330, .85, .35), leaf: leafMaterial(TEX.leaf('birch'), 1.3), cols: ['#c9a52e', '#b9b13c', '#d9b23a', '#9aa63a'] },
    maple: { trunk: trunk(.26, 4.6, .18), bark: barkM, crown: crown([[0, 4.3, 0, 2, 1.5], [1.1, 4.6, .4, 1.4, 1.2], [-1, 4.8, -.4, 1.5, 1.3], [.1, 5.8, .1, 1.5, 1.2], [.2, 4.5, -1.2, 1.3, 1.1]], 360, 1.05, .35), leaf: leafMaterial(TEX.leaf('maple'), .8), cols: ['#c8571f', '#d8782a', '#b23c1e', '#c99a2c', '#7f8c34'] },
  };
  const put = { birch: [], maple: [] };
  const tree = (k, x, z, s = 1) => { put[k].push([x, z, s * rr(.9, 1.1), rnd() * 6]); round(x, z, k === 'birch' ? .24 : .34); W.spots.push({ type: 'tree', kind: k, x, z, r: k === 'birch' ? .24 : .34, n: put[k].length - 1, lit: 0, on: 0 }); };
  for (let i = 0; i < 17; i++) { const o = i % 2 ? -4.7 : 4.7, p = ringPoint(5 + (i + .5) * RL / 17, o); if (Math.abs(p.x) < 6 && o < 0) continue; if (p.z > 27 && i % 3 === 0) continue; tree(i % 3 ? 'maple' : 'birch', p.x, p.z); }
  [[-26, -14], [-27, 7], [-21, 14], [-13, 16], [-7, 13], [-8, -6], [-20, -9], [-11.5, 4]].forEach(([x, z], i) => tree(i % 2 ? 'birch' : 'maple', x, z, 1.1));
  [[7.6, -5], [26, 5], [15, 6.4], [26.5, -5.6], [-32, -33.5], [-4, -34], [24, -33.6], [38, -34], [-43, 7.6], [43, 8.2], [43.4, -6.6], [-43, -7.6], [-28, 32], [30, 30.8], [-2, 31.5]].forEach(([x, z], i) => tree(i % 2 ? 'maple' : 'birch', x, z, .92));
  for (const k in put) {
    const K = KIND[k], L = put[k], t = new THREE.InstancedMesh(K.trunk, weather(K.bark, { key: 'bk', lo: .5 }), L.length), c = new THREE.InstancedMesh(K.crown, K.leaf, L.length);
    L.forEach(([x, z, s, a], i) => { const m = M(x, 0, z, a, [s, s, s]); t.setMatrixAt(i, m); c.setMatrixAt(i, m); c.setColorAt(i, C(pick(K.cols))); });
    t.castShadow = c.castShadow = t.receiveShadow = true; c.receiveShadow = true; scene.add(t, c); K.crowns = c; K.base = c.instanceColor.array.slice();
  }
  // spruce forest behind the houses
  { const G = new Pile(), sprig = TEX.leaf('spruce'), pos = []; const lm = leafMaterial(sprig, .4);
    const g0 = (() => { const p = [], n = [], u = [], c = [], id = []; const v = V();
      for (let l = 0; l < 17; l++) { const y = .9 + l * .5, R = (1 - l / 17.6) * 2.35 * (l % 2 ? .86 : 1), m = 8 - (l >> 2); for (let i = 0; i < m; i++) { const a = i / m * 6.283 + l * .7, k = p.length / 3, w = R * .6 + .1; const e = new THREE.Euler(-2.2 + (i % 3) * .1, 0, 0), q = new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), a);
        for (const [sx, sy] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) { v.set(sx * w, sy * R * 1.12, 0).applyEuler(e); v.z *= -1; v.applyQuaternion(q); p.push(v.x, v.y + y, v.z); const nn = V(Math.sin(a) * .8, .75, Math.cos(a) * .8).normalize(); n.push(nn.x, nn.y, nn.z); u.push((sx + 1) / 2, sy); const s = .5 + .5 * sy; c.push(s, s, s); } id.push(k, k + 1, k + 2, k, k + 2, k + 3); } }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(id); return g; })();
    for (let i = 0; i < 760; i++) { const side = rnd(); let x, z; if (side < .56) { x = rr(-120, 120); z = -48 - Math.pow(rnd(), 1.4) * 75; } else { x = (rnd() < .5 ? -1 : 1) * (58 + Math.pow(rnd(), 1.4) * 70); z = rr(-80, 30); } pos.push([x, z]); }
    pos.push([-50.5, -41], [50.5, -31], [-34, -42.6], [10, -42.6], [38, -42.8]);
    const im = new THREE.InstancedMesh(g0, lm, pos.length), tk = new THREE.InstancedMesh(new THREE.CylinderGeometry(.05, .2, 9, 7).translate(0, 4.5, 0), barkM, pos.length);
    pos.forEach(([x, z], i) => { const s = rr(.8, 1.5), m = M(x, hill(x, z) - .1, z, rnd() * 6, [s, s * rr(.95, 1.25), s]); im.setMatrixAt(i, m); tk.setMatrixAt(i, m); im.setColorAt(i, C('#35543a').lerp(C('#5a6b35'), rnd() * .5).multiplyScalar(rr(.75, 1.1))); });
    im.castShadow = false; scene.add(im, tk); for (const p of pos.slice(-5)) round(p[0], p[1], .4); }

  /* park: pond, benches, swings */
  const pond = { x: -17, z: 2, r: 4.6 }; W.water.push({ x: pond.x, z: pond.z, r: pond.r + .55, name: 'pond' });
  for (let i = 0; i < 34; i++) { const a = i / 34 * PI * 2, r = pond.r + rr(-.05, .25), s = rr(.22, .42); paint.add(new THREE.DodecahedronGeometry(1, 0), M(pond.x + Math.cos(a) * r, .04, pond.z + Math.sin(a) * r, rnd() * 6, [s, s * .55, s]), pick(['#8d8a85', '#a19c93', '#77756f'])); }
  round(pond.x, pond.z, pond.r - .1);
  const reeds = new Pile(); for (let i = 0; i < 70; i++) { const a = rr(2.2, 4.4), r = pond.r - rr(.1, .8); reeds.add(new THREE.CylinderGeometry(.008, .016, rr(.7, 1.5), 4).translate(0, .5, 0), M(pond.x + Math.cos(a) * r, 0, pond.z + Math.sin(a) * r, 0, [1, 1, 1], rr(-.14, .14), rr(-.14, .14)), pick(['#8b8a3f', '#a7963f', '#6f7a37'])); if (rnd() < .3) reeds.add(new THREE.CapsuleGeometry(.028, .13, 3, 6), M(pond.x + Math.cos(a) * r, rr(1, 1.25), pond.z + Math.sin(a) * r), '#5b3821'); }
  scene.add(reeds.mesh(weather(new THREE.MeshLambertMaterial({ vertexColors: true }), { key: 'rd' })));
  const bench = (x, z, a) => { const at = m => M(x, 0, z, a).multiply(m); for (let i = 0; i < 3; i++) { paint.add(box(1.7, .045, .12), at(M(0, .45, -.14 + i * .14)), '#a86f3d'); paint.add(box(1.7, .1, .04), at(M(0, .62 + i * .14, -.24 - i * .03, 0, [1, 1, 1], -.2)), '#a86f3d'); } for (const k of [-.7, .7]) { metal.add(box(.05, .45, .4), at(M(k, .22, 0)), '#2b3330'); metal.add(box(.05, .6, .05), at(M(k, .7, -.25, 0, [1, 1, 1], -.2)), '#2b3330'); } const c = Math.abs(Math.cos(a)) > .5; solid(x, z, c ? 1.8 : .6, c ? .6 : 1.8); };
  bench(-17, -5.4, 0); bench(-24.4, 2.6, PI / 2); bench(-16, 9.5, PI); bench(-24, 33.4, 0); bench(12, 31, 0); bench(6, 36, 0);
  // swings
  { const x = -11, z = -14; for (const k of [-2, 2]) for (const s of [-1, 1]) metal.add(new THREE.CylinderGeometry(.045, .045, 2.75, 8), M(x + k, 1.28, z + s * .62, 0, [1, 1, 1], -s * .46), '#c8442f'); metal.add(new THREE.CylinderGeometry(.045, .045, 4.1, 8), M(x, 2.5, z, 0, [1, 1, 1], 0, PI / 2), '#c8442f'); round(x - 2, z, .5); round(x + 2, z, .5);
    for (const k of [-.9, .9]) { const g = new THREE.Group(); g.position.set(x + k, 2.5, z); const p = new Pile(); for (const e of [-.2, .2]) p.add(new THREE.CylinderGeometry(.01, .01, 1.95, 4), M(e, -.97, 0), '#888'); p.add(box(.5, .05, .2), M(0, -1.95, 0), '#27547a'); g.add(p.mesh(new THREE.MeshLambertMaterial({ vertexColors: true }))); scene.add(g); W.upd.push(t => { g.rotation.x = Math.sin(t * 1.7 + k) * .13 * U.wind.value; }); }
    paint.add(new THREE.CylinderGeometry(1.6, 1.7, .16, 8), M(-22.5, .08, -14.8), '#b98a5a'); paint.add(new THREE.CylinderGeometry(1.5, 1.5, .18, 8), M(-22.5, .09, -14.8), '#dcc594'); }

  /* garden things */
  const tramp = (x, z) => { metal.add(new THREE.TorusGeometry(1.75, .06, 8, 36), M(x, .8, z, 0, [1, 1, 1], PI / 2), '#2c5f9e'); metal.add(new THREE.CircleGeometry(1.7, 32), M(x, .79, z, 0, [1, 1, 1], -PI / 2), '#15171a'); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; metal.add(new THREE.CylinderGeometry(.035, .035, 2.6, 6), M(x + Math.cos(a) * 1.8, 1.3, z + Math.sin(a) * 1.8), '#9aa3a8'); } round(x, z, 1.85); };
  tramp(11, -4.4); tramp(-33, -33.4 - 8.2); tramp(44, 8.6 - .6);
  const pile = (x, z, a) => { for (let r = 0; r < 5; r++) for (let i = 0; i < 9 - (r % 2); i++) paint.add(new THREE.CylinderGeometry(.09, .09, .5, 7), M(x, .1 + r * .16, z, a).multiply(M((i - 4 + (r % 2) * .5) * .18, 0, 0, 0, [1, 1, 1], PI / 2)), pick(['#c79a63', '#b5834c', '#d9b27c'])); const c = Math.abs(Math.cos(a)) > .5; solid(x, z, c ? 1.7 : .6, c ? .6 : 1.7); };
  pile(23, -8.6, 0); pile(-18.6, -36, PI / 2); pile(20, 8.8, 0);
  for (const [x, z] of [[20.5, 5.4], [-5, -31.6]]) { for (const k of [-1.5, 1.5]) metal.add(new THREE.CylinderGeometry(.035, .035, 1.9, 6), M(x + k, .95, z), '#cfd4d6'), round(x + k, z, .1); metal.add(box(3, .012, .012), M(x, 1.82, z), '#eee'); [['#e8e4da', .7], ['#c8452f', .4], ['#3f78a8', .4], ['#f0c23c', .3], ['#e8e4da', .35]].forEach(([c, w], i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, .8, 4, 4).translate(0, -.4, 0), new THREE.MeshLambertMaterial({ color: c, side: 2 })); m.position.set(x - 1.2 + i * .56, 1.82, z); m.castShadow = true; scene.add(m); W.upd.push(t => { m.rotation.x = Math.sin(t * 1.8 + i * .8) * .18 * U.wind.value; }); }); }
  // flagpole with a pennant
  for (const [x, z] of [[-18.2, -31.6], [36.4, -31.8]]) { metal.add(new THREE.CylinderGeometry(.03, .07, 9, 8), M(x, 4.5, z), '#f6f6f2'); metal.add(new THREE.SphereGeometry(.09, 8, 6), M(x, 9.05, z), '#e0b64a'); round(x, z, .12);
    const g = new THREE.PlaneGeometry(3.6, .42, 24, 2), p = g.attributes.position, c = []; for (let i = 0; i < p.count; i++) { const t = (p.getX(i) + 1.8) / 3.6, y = p.getY(i); p.setXYZ(i, t * 3.6, y * (1 - t * .9), 0); const k = Math.abs(y) < .1 ? C('#1d3b72') : C('#c22b33'); c.push(k.r, k.g, k.b); } g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, side: 2 })); m.position.set(x, 8.6, z); scene.add(m);
    W.upd.push(t => { for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 2.2 - t * 5) * .16 * p.getX(i) * .5); p.needsUpdate = true; m.rotation.y = .4 + Math.sin(t * .3) * .2; }); }
  // cars
  const car = (x, z, a, col, wagon) => {
    const at = m => M(x, 0, z, a).multiply(m), s = new THREE.Shape(); s.moveTo(-2.05, .38); s.lineTo(2.08, .38); s.quadraticCurveTo(2.2, .6, 2.05, .78); s.quadraticCurveTo(1.5, .93, 1.02, .95); s.lineTo(-2, 1); s.quadraticCurveTo(-2.18, .8, -2.05, .38);
    const o = { bevelEnabled: true, bevelSize: .07, bevelThickness: .1, bevelSegments: 3, curveSegments: 8 };
    metal.add(new THREE.ExtrudeGeometry(s, { depth: 1.5, ...o }).translate(0, 0, -.75), at(M(0, 0, 0, -PI / 2)), col);
    const c = new THREE.Shape(); c.moveTo(1.05, .92); c.quadraticCurveTo(.6, 1.42, .25, 1.46); c.lineTo(wagon ? -1.7 : -.95, 1.46); c.lineTo(wagon ? -2 : -1.75, .95);
    metal.add(new THREE.ExtrudeGeometry(c, { depth: 1.24, ...o, bevelSize: .03 }).translate(0, 0, -.62), at(M(0, 0, 0, -PI / 2)), '#1a2329');
    metal.add(box(1.2, .06, wagon ? 1.9 : 1.2), at(M(0, 1.5, wagon ? -.72 : -.36)), col);
    for (const [wx, wz] of [[.78, 1.3], [-.78, 1.3], [.78, -1.3], [-.78, -1.3]]) { metal.add(new THREE.CylinderGeometry(.33, .33, .22, 20), at(M(wx, .33, wz, 0, [1, 1, 1], 0, PI / 2)), '#141414'); metal.add(new THREE.CylinderGeometry(.2, .2, .235, 12), at(M(wx, .33, wz, 0, [1, 1, 1], 0, PI / 2)), '#b7bcc0'); }
    for (const k of [-.58, .58]) { metal.add(box(.34, .13, .05), at(M(k, .7, 2.17)), '#fff6da'); metal.add(box(.24, .2, .05), at(M(k, .78, -2.19)), '#4d0b0a'); }
    metal.add(box(.52, .11, .03), at(M(0, .52, 2.2)), '#fff'); metal.add(box(.52, .11, .03), at(M(0, .58, -2.24)), '#fff'); metal.add(box(1.6, .16, .1), at(M(0, .42, -2.17)), '#202427'); metal.add(box(1.6, .16, .1), at(M(0, .4, 2.17)), '#202427');
    const v = Math.abs(Math.cos(a)) > .5; solid(x, z, v ? 1.75 : 4.4, v ? 4.4 : 1.75, 1.5);
  };
  car(-10, -21.9, PI / 2, '#b3362b', 1); car(16, 21.9, -PI / 2, '#2f6f8f'); car(-36.2, 6, 0, '#d8d4c8', 1); car(36.2, -8, PI, '#3f5b46'); car(2.1, -13, PI, '#e2b13c'); car(-27, 21.9, PI / 2, '#7c8a92', 1);

  /* waterfront */
  const kx = -12, kz = 34.6; // kiosk
  wood.add(box(4.2, 2.6, 2.4), M(kx, 1.3, kz), '#f0e6cf'); paint.add(box(4.6, .12, 2.9), M(kx, 2.68, kz), '#c43d2e'); paint.add(box(3.1, .08, .5), M(kx, 1.08, kz - 1.4), '#c98f56'); glass.add(new THREE.PlaneGeometry(3, 1.1), M(kx, 1.7, kz - 1.22, PI), '#ffffff'); solid(kx, kz, 4.4, 2.8, 2.7);
  for (let i = 0; i < 9; i++) paint.add(box(.44, .03, 1), M(kx - 1.76 + i * .44, 2.35, kz - 1.62, 0, [1, 1, 1], -.35), i % 2 ? '#f7f3ea' : '#c43d2e');
  const sign = (txt, w, h, bg, fg, x, y, z, ry, font = '700 60px "Overpass",sans-serif', back) => { const t = canvas(512, Math.round(512 * h / w), (g, W1, H1) => { g.fillStyle = bg; g.fillRect(0, 0, W1, H1); if (back) { g.strokeStyle = fg; g.lineWidth = 6; g.strokeRect(9, 9, W1 - 18, H1 - 18); } g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; const L = txt.split('\n'); L.forEach((s, i) => { g.font = font.replace(/\d+px/, (i && L.length > 2 ? 30 : +font.match(/(\d+)px/)[1]) + 'px'); g.fillText(s, W1 / 2, H1 * (i + .5) / L.length + 4, W1 - 40); }); }); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: t, emissiveMap: t, emissive: '#666' })); m.position.set(x, y, z); m.rotation.y = ry; scene.add(m); return m; };
  sign('KIOSK\nPølse  Is  Kaffe', 3, .75, '#f7f0dc', '#b5321f', kx, 3.12, kz - .9, PI, '800 78px "Grandstander",sans-serif'); paint.add(box(3.06, .8, .06), M(kx, 3.12, kz - .86), '#7a2b1f');
  for (const [i, c] of [[0, RED], [1, OCHRE], [2, RED]]) { const x = 18 + i * 5.6, z = 35, at = m => M(x, 0, z).multiply(m); wood.add(box(3.8, 2.6, 4.6), at(M(0, 1.4, 0)), c); const s = new THREE.Shape([new THREE.Vector2(-1.9, 0), new THREE.Vector2(1.9, 0), new THREE.Vector2(0, 1.7)]); for (const k of [1, -1]) wood.add(new THREE.ShapeGeometry(s), at(M(0, 2.7, k * 2.3, k > 0 ? 0 : PI)), c); for (const k of [1, -1]) { const g = new THREE.BoxGeometry(2.95, .14, 5.2), u = g.attributes.uv, p = g.attributes.position; for (let j = 0; j < u.count; j++) u.setXY(j, p.getZ(j) / 2, p.getX(j) * k / 2); roof.add(g, at(M(k * 1.08, 3.5, 0, 0, [1, 1, 1], 0, -k * .73)), '#46474b'); } paint.add(box(2.2, 2.1, .08), at(M(0, 1.1, -2.32)), '#f1ede2'); for (const k of [-.55, .55]) { paint.add(box(.98, 1.95, .1), at(M(k, 1.05, -2.35)), '#2f4b45'); paint.add(box(.1, 2.3, .06), at(M(k, 1.05, -2.41, 0, [1, 1, 1], 0, k > 0 ? .42 : -.42)), '#f1ede2'); } solid(x, z, 3.9, 4.7, 4); }
  for (let x = -52; x < 53; x += 4.2) { metal.add(new THREE.CylinderGeometry(.13, .16, .55, 10), M(x, .27, 38.6), '#2d3437'); metal.add(new THREE.SphereGeometry(.16, 10, 8), M(x, .58, 38.6), '#2d3437'); for (let k = 0; k < 6; k++) { const t = (k + .5) / 6; metal.add(box(.7, .035, .035), M(x + t * 4.2, .5 - Math.sin(t * PI) * .24, 38.6, 0, [1, 1, 1], 0, Math.cos(t * PI) * -.18), '#3a4347'); } }
  paint.add(box(130, 1.6, .5), M(0, -.78, 39.2), '#7c7a76');
  const jet = 6; paint.add(box(2.2, .14, 11), M(jet, -.25, 44.6), '#8f7a60'); for (let k = 0; k < 5; k++) for (const s of [-1, 1]) paint.add(new THREE.CylinderGeometry(.11, .11, 2, 7), M(jet + s, -.6, 41 + k * 2.3), '#5d4c3b');
  const boat = (x, z, a, c, cabin) => { const g = new THREE.Group(), p = new Pile(), L = 11, H = new THREE.BufferGeometry(), P = [], id = []; for (let i = 0; i <= L; i++) { const t = i / L * 2 - 1, w = .95 * Math.pow(1 - Math.pow(Math.abs(t), 2.6), .8), y = .48 + t * t * .32; for (const [sx, yy] of [[-1, y], [-.72, .05], [0, -.12], [.72, .05], [1, y]]) P.push(sx * w, yy, t * 2.5); } for (let i = 0; i < L; i++) for (let k = 0; k < 4; k++) { const q = i * 5 + k; id.push(q, q + 1, q + 5, q + 1, q + 6, q + 5); } H.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); H.setIndex(id); H.computeVertexNormals(); const h = new THREE.Mesh(H, new THREE.MeshLambertMaterial({ color: c, side: 2 })); h.castShadow = true; g.add(h);
    for (const t of [-1.2, 0, 1.1]) p.add(box(1.5, .06, .3), M(0, .38, t), '#b98a5a'); if (cabin) { p.add(box(1.1, 1, 1.4), M(0, .85, .3), '#f2efe6'); p.add(box(1.3, .08, 1.7), M(0, 1.4, .3), '#3a6b80'); p.add(box(.9, .4, .02), M(0, 1, 1.01), '#1d2a33'); p.add(new THREE.CylinderGeometry(.03, .03, 1.6, 6), M(0, 2.1, -.2), '#ddd'); } g.add(p.mesh(new THREE.MeshLambertMaterial({ vertexColors: true }))); g.position.set(x, -.75, z); g.rotation.y = a; scene.add(g); W.upd.push(t => { g.position.y = -.78 + Math.sin(t * .9 + x) * .06; g.rotation.z = Math.sin(t * .8 + z) * .05; g.rotation.x = Math.sin(t * .6 + x) * .025; }); };
  boat(8.4, 43.5, .06, '#f1efe8'); boat(3.6, 45.5, 3.1, '#2d5f7c', 1); boat(8.5, 49, .02, '#a63a2a', 1); boat(-24, 47, 1.4, '#e8d9a8'); boat(32, 52, 1.8, '#f1efe8', 1);

  /* street furniture and drinking bowls */
  for (const [x, z, a, t] of [[-29.5, -28.6, 0, 'Bakkeveien'], [29.6, 28.6, PI, 'Strandgata'], [4.2, -19.9, PI / 2, 'Hundremeteren'], [-4.4, 19.8, -PI / 2, 'Parkveien']]) { metal.add(new THREE.CylinderGeometry(.03, .03, 2.5, 8), M(x, 1.25, z), '#8e979b'); metal.add(box(1.24, .3, .03), M(x, 2.35, z, a), '#cfd6d9'); for (const k of [0, PI]) sign(t, 1.2, .26, '#f7f7f4', '#111', x + Math.sin(a + k) * .02, 2.35, z + Math.cos(a + k) * .02, a + k, '700 74px "Overpass",sans-serif', 1); round(x, z, .1); }
  sign('SAVNET\nEn pølse. Sist sett ved kiosken.\nVet du noe? Ring Rolf.', .5, .5, '#fbf8ec', '#222', -12, 1.75, 33.17 + .2, PI, '800 84px "Overpass",sans-serif').rotation.z = .04;
  const bowlWater = new THREE.MeshStandardMaterial({ color: '#5f8fa5', roughness: .1 });
  for (const [x, z, c] of [[-9.4, 32.4, '#c43d2e'], [30.6, 8.6, '#2f6f8f'], [-30.6, -27.9, '#e0a52b'], [7, -1.4, '#3a7d44'], [37, -26.6, '#c43d2e'], [-38.2, 19, '#2f6f8f']]) { metal.add(new THREE.CylinderGeometry(.16, .2, .11, 22, 1, true), M(x, .055, z), c); metal.add(new THREE.TorusGeometry(.16, .014, 6, 24), M(x, .11, z, 0, [1, 1, 1], PI / 2), c); const m = new THREE.Mesh(new THREE.CircleGeometry(.155, 20).rotateX(-PI / 2), bowlWater); m.position.set(x, .085, z); scene.add(m); W.water.push({ x, z, r: .75, name: 'bowl' }); }
  for (const [x, z, c] of [[-29.6, -29.2 + .8, '#3a7d44'], [30.6, 19.6, '#2f6f8f']]) { metal.add(box(.55, .95, .6), M(x, .55, z), c); metal.add(box(.6, .08, .66), M(x, 1.05, z, 0, [1, 1, 1], .06), C(c).multiplyScalar(.75)); round(x, z, .42); }

  /* hedge around the edge of the world */
  { const hg = [], q = V(); const add = (x, z) => hg.push([x, z]); for (let x = -54; x <= 54; x += 1.1) if (Math.abs(x) > 0) add(x, -45.2); for (let z = -45; z <= 38; z += 1.1) { add(-54.2, z); add(54.2, z); }
    const im = new THREE.InstancedMesh(crown([[0, .75, 0, .85, .85]], 46, .62, .4), leafMaterial(TEX.leaf('birch'), .3), hg.length); hg.forEach(([x, z], i) => { im.setMatrixAt(i, M(x, 0, z, rnd() * 6, [1, rr(.9, 1.15), 1])); im.setColorAt(i, C('#4c6632').lerp(C('#8a7a34'), rnd() * .5)); }); im.castShadow = im.receiveShadow = true; scene.add(im); }

  /* merged meshes */
  const std = o => new THREE.MeshLambertMaterial({ vertexColors: true, ...o });
  scene.add(wood.mesh(weather(std({ map: TEX.boards() }), { key: 'wd' })), paint.mesh(weather(std(), { key: 'pt' })), roof.mesh(weather(std({ map: TEX.tiles() }), { key: 'rf', lo: .2, hi: .5 })), metal.mesh(weather(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .35, metalness: .15, side: 2 }), { key: 'mt' })));
  const winMat = new THREE.MeshBasicMaterial({ map: TEX.windows(), vertexColors: true });
  winMat.onBeforeCompile = s => { s.uniforms.uN = U.night; s.uniforms.uSkyL = U.skyLow; s.uniforms.uSkyT = U.skyTop; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vRf;').replace('#include <project_vertex>', '#include <project_vertex>\nvec3 vw=(modelMatrix*vec4(transformed,1.)).xyz-cameraPosition;vRf=reflect(normalize(vw),normalize(mat3(modelMatrix)*normal));');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uN;uniform vec3 uSkyL,uSkyT;varying vec3 vRf;').replace('#include <opaque_fragment>', 'vec3 sk=mix(uSkyL,uSkyT,clamp(vRf.y*1.6+.1,0.,1.));outgoingLight=outgoingLight*mix(.16,1.9,uN)+sk*mix(.5,.12,uN);\n#include <opaque_fragment>'); };
  scene.add(glass.mesh(winMat, false));

  /* ground */
  scene.add(ground(renderer, doors, pond));
  /* kerbs */
  { const K = new Pile(); for (const o of [3.05, -3.05]) for (let d = 0; d < RL; d += 1) { const p = ringPoint(d + .5, o); if (Math.abs(p.x) < 3.6 && o < 0) continue; K.add(box(1.06 + (o > 0 ? .06 : -.02), .09, .16), M(p.x, .035, p.z, -p.a), rnd() < .5 ? '#a9a6a0' : '#9b9892'); } for (const s of [-3.05, 3.05]) for (let z = -20.4; z < 20.6; z += 1) K.add(box(.16, .09, .99), M(s, .035, z), rnd() < .5 ? '#a9a6a0' : '#9b9892'); const m = K.mesh(weather(std(), { key: 'kb' })); scene.add(m); }

  grass(scene, W); leaves(scene);
  scene.add(water(pond), far(), sky()); W.mower = mower(scene);
  W.clouds = null;

  /* which lamps are lit, which trees have turned gold */
  const lights = [0, 1, 2].map(() => { const l = new THREE.PointLight('#ffac4d', 0, 13, 1.7); scene.add(l); return l; });
  W.setLit = (s, v) => { s.lit = v; };
  W.update = (dt, t, focus) => {
    U.time.value = t; for (const f of W.upd) f(t, dt); W.mower.update(dt, W);
    let dirty = 0; const near = [];
    for (const s of W.spots) {
      if (Math.abs(s.on - s.lit) > .002) { s.on += (s.lit - s.on) * (1 - Math.exp(-dt * 3)); dirty = 1;
        if (s.type === 'lamp') { const fl = s.lit && s.on < .6 && Math.random() < .3 ? .2 : 1; lantern.setColorAt(s.i, tc.copy(offC).multiplyScalar(1 - U.night.value * .75).lerp(glowC, s.on * fl)); lantern.instanceColor.needsUpdate = true; }
        else { const K = KIND[s.kind], a = K.crowns.instanceColor.array, b = K.base, g = [1.35, .72, .06]; for (let k = 0; k < 3; k++) a[s.n * 3 + k] = b[s.n * 3 + k] + (g[k] - b[s.n * 3 + k]) * s.on; K.crowns.instanceColor.needsUpdate = true; } }
      if (s.type === 'lamp') { const n = s.on * (.35 + .65 * U.night.value); s.halo.visible = s.pool.visible = n > .01; s.halo.material.opacity = n * .8; s.pool.material.opacity = n * .5; if (s.on > .05) near.push([Math.hypot(s.x - focus.x, s.z - focus.z), s]); }
    }
    near.sort((a, b) => a[0] - b[0]);
    lights.forEach((l, i) => { const s = near[i]?.[1]; if (s) { l.position.set(s.x, 3.4, s.z); l.intensity = s.on * (8 + 34 * U.night.value) * THREE.MathUtils.smoothstep(24 - near[i][0], 0, 8); } else l.intensity = 0; });
  };
  W.resetLit = () => { for (const s of W.spots) { s.lit = 0; s.on = .01; } };
  return W;
}

/* ---------- land ---------- */

function hill(x, z) { const e = Math.max(0, -z - 47, Math.abs(x) - 57), k = Math.min(1, e / 60); return k * k * (3 - 2 * k) * 34 * (z > 0 ? Math.max(0, 1 - z / 40) : 1) + Math.sin(x * .07) * Math.sin(z * .05) * k * 4; }

function ground(renderer, doors, pond) {
  const S = 15.4, W = 132, H = 100, mask = canvas(W * S, H * S, (g, w, h) => { // red road, green paving, blue gravel
    g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.scale(S, S); g.translate(W / 2, H / 2); g.lineJoin = 'round'; g.globalCompositeOperation = 'lighter';
    const ring = (lw, c) => { g.beginPath(); for (let d = 0; d <= 200; d++) { const p = ringPoint(d / 200 * ringPoint(0).L * .99999); g[d ? 'lineTo' : 'moveTo'](p.x, p.z); } g.closePath(); g.lineWidth = lw; g.strokeStyle = c; g.stroke(); };
    const src = c => { g.globalCompositeOperation = 'source-over'; g.fillStyle = c; g.strokeStyle = c; };
    src('#00f'); g.lineWidth = 1.7; g.beginPath(); g.ellipse(pond.x, pond.z, 7, 6.6, 0, 0, 7); g.stroke(); for (const [a, b, c, d] of [[-17, -8, -17, -20], [-17, 8.4, -17, 20], [-10, 2, -3, 2], [-24, 2, -30, 2], [-22, 7, -28, 15], [-12, -3, -8, -12]]) { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); }
    g.fillRect(-14, -16.5, 6, 5);
    src('#0f0'); g.fillRect(-66, 29.4, 132, 30); for (const [p, o] of doors) { g.lineWidth = 1.25; g.beginPath(); g.moveTo(p.x, p.z); g.lineTo(o.x, o.z); g.stroke(); } g.fillRect(-5.4, -24, 10.8, 48); ring(10.8, '#0f0');
    src('#f00'); g.fillRect(-3, -24, 6, 48); ring(6, '#f00');
  }, { data: 1 });
  mask.wrapS = mask.wrapT = THREE.ClampToEdgeWrapping; mask.flipY = false;
  const lines = canvas(1024, 776, (g, w, h) => { g.clearRect(0, 0, w, h); g.scale(w / W, h / H); g.translate(W / 2, H / 2); g.fillStyle = '#fff'; for (const [x, z, v] of [[0, -19.4, 1], [0, 19.4, 1], [-20, -24, 0], [14, 24, 0], [-34, 2, 1], [34, 2, 1], [-17, 24, 0]]) for (let i = -2; i <= 2; i++) v ? g.fillRect(x + i * 1.15 - .28, z - 1.3, .56, 2.6) : g.fillRect(x - 1.3, z + i * 1.15 - .28, 2.6, .56); }, { data: 1 });
  lines.wrapS = lines.wrapT = THREE.ClampToEdgeWrapping; lines.flipY = false;
  const g = new THREE.PlaneGeometry(420, 260, 140, 90).rotateX(-PI / 2).translate(0, 0, -91), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, hill(p.getX(i), p.getZ(i)));
  g.computeVertexNormals();
  const m = new THREE.MeshStandardMaterial({ roughness: 1 });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uMask: { value: mask }, uLines: { value: lines }, uSnow: U.snow, uWet: U.wet, uSkyL: U.skyLow, uSkyT: U.skyTop });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nuniform sampler2D uMask,uLines;uniform float uSnow,uWet;uniform vec3 uSkyL,uSkyT;varying vec3 vP;float gRough;float gPud;${N2}`)
      .replace('#include <color_fragment>', `
      vec2 w=vP.xz;float wob=n2(w*6.)-.5,big=fbm(w*.12);
      vec2 uv=(w+vec2(66.,50.))/vec2(132.,100.);vec3 k=vec3(0.);
      if(uv.x>0.&&uv.x<1.&&uv.y>0.)k=texture2D(uMask,vec2(uv.x,min(uv.y,.999))+wob*.0012).rgb;
      k=smoothstep(.42,.58,k);
      float fine=n2(w*70.),mid=n2(w*17.);
      vec3 lawn=mix(vec3(.13,.2,.045),vec3(.3,.31,.085),big*1.1-.1);lawn*=.7+.5*mid;lawn=mix(lawn,vec3(.3,.2,.08),smoothstep(.62,.8,fbm(w*.6+9.))*.55);
      float fd=smoothstep(60.,20.,-vP.z)*1.;lawn=mix(lawn*vec3(.42,.4,.5),lawn,smoothstep(-52.,-45.,vP.z)*smoothstep(62.,55.,abs(vP.x)));
      vec3 road=vec3(.115,.115,.125)*(.75+.4*fine)*(.85+.3*big);road=mix(road,vec3(.07),smoothstep(.57,.6,fbm(w*.35+3.))*.35);
      float crack=smoothstep(.025,.0,abs(fbm(w*.7+30.)-.5))*.5;road*=1.-crack*.6;
      vec2 b=w/vec2(.62,.42);b.x+=.5*floor(mod(b.y,2.));vec2 bf=fract(b);float gap=smoothstep(0.,.06,bf.x)*smoothstep(1.,.94,bf.x)*smoothstep(0.,.09,bf.y)*smoothstep(1.,.91,bf.y);
      vec3 pav=vec3(.36,.335,.3)*(.8+.35*h21(floor(b)))*(.85+.25*fine)*mix(.5,1.,gap);
      vec3 grav=mix(vec3(.38,.32,.24),vec3(.52,.46,.36),fine)*(.8+.3*mid);
      vec3 col=lawn;col=mix(col,grav,k.b);col=mix(col,pav,k.g);col=mix(col,road,k.r);
      float ln=0.;if(uv.x>0.&&uv.x<1.&&uv.y>0.&&uv.y<1.)ln=texture2D(uLines,uv).a*smoothstep(.2,.5,n2(w*9.)+.25);col=mix(col,vec3(.62,.61,.57),ln*k.r*.9);
      float hard=max(k.r,k.g);
      float pud=smoothstep(.56,.62,fbm(w*.33+50.))*hard*uWet;col*=1.-uWet*(.3+.25*hard);col*=1.-pud*.35;gPud=pud;
      float trod=k.r*(.5+.5*smoothstep(.35,.6,fbm(w*vec2(.3,.3)+4.)));float sn=uSnow*(1.-trod*.62*(.6+.4*mid));
      vec3 snowc=vec3(.8,.85,.95)*(.9+.14*fbm(w*1.6))+step(.985,h21(floor(w*60.)))*.25;col=mix(col,snowc,sn);
      gRough=mix(1.,mix(.95,.3,hard),uWet);
      diffuseColor.rgb=col;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(gRough,.04,gPud);')
      .replace('#include <opaque_fragment>', `{vec3 vd=normalize(vViewPosition);float f=pow(1.-clamp(dot(vd,normal),0.,1.),3.);outgoingLight+=mix(uSkyT,uSkyL,f)*(gPud*(.12+f*.75)+uWet*f*.12);}\n#include <opaque_fragment>`);
  };
  const o = new THREE.Mesh(g, m); o.receiveShadow = true; return o;
}

function soft(x, z) { // true where grass may grow
  if (z > 29 || z < -45 || Math.abs(x) > 53.5) return false; if (Math.abs(x) < 5.6 && Math.abs(z) < 24) return false;
  const q = V(Math.abs(x) - (RX - RC), 0, Math.abs(z) - (RZ - RC)), d = Math.hypot(Math.max(q.x, 0), Math.max(q.z, 0)) + Math.min(Math.max(q.x, q.z), 0) - RC; if (Math.abs(d) < 5.6) return false;
  const e = Math.hypot((x + 17) / 1, (z - 2)); if (e < 8) return e > 4.9 && e < 5.4;
  if (x < -5 && x > -31 && Math.abs(z) < 20) { if (Math.abs(x + 17) < 1 || (Math.abs(z - 2) < 1 && Math.abs(x + 17) > 6)) return false; if (x > -14.2 && x < -7.8 && z > -16.7 && z < -11.3) return false; }
  return true;
}

function grass(scene, W) {
  const g = new THREE.BufferGeometry(), p = [], n = [], c = [];
  for (let i = 0; i < 13; i++) { const a = rnd() * 6.3, r = rnd() * .22, x = Math.cos(a) * r, z = Math.sin(a) * r, h = rr(.07, .17), l = rr(-.05, .05), b = rnd() * 6.3, w = .011; p.push(x + Math.cos(b) * w, 0, z + Math.sin(b) * w, x - Math.cos(b) * w, 0, z - Math.sin(b) * w, x + l, h, z + l); for (let k = 0; k < 3; k++) { n.push(0, 1, 0); const s = k === 2 ? 1.15 : .45; c.push(s, s, s); } }
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, side: 2 });
  m.onBeforeCompile = s => { s.uniforms.uT = U.time; s.uniforms.uDog = U.dog; s.uniforms.uWind = U.wind; s.uniforms.uSnow = U.snow;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT,uWind,uSnow;uniform vec3 uDog;').replace('#include <begin_vertex>', `vec3 transformed=position;{vec2 o=instanceMatrix[3].xz;float y=position.y*7.;transformed.x+=sin(uT*2.+o.x*.7+o.y*.4)*.02*y*uWind;vec2 d=o-uDog.xz;float l=length(d);transformed.xz+=d/max(l,.05)*smoothstep(.55,.1,l)*.1*y;transformed.y*=1.-.6*smoothstep(.5,.1,l);transformed.y*=1.-uSnow*.55;}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uSnow;').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb=mix(diffuseColor.rgb,vec3(.8,.82,.84),uSnow*.75);').replace('#include <normal_fragment_begin>', THREE.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0', '1.0')); };
  // cut into tiles so far lawns cost nothing
  const T = {}; let k = 0; while (k < 58000) { const x = rr(-53, 53), z = rr(-44.5, 30); k++; if (!soft(x, z) || W.solids.some(s => x > s.x0 && x < s.x1 && z > s.z0 && z < s.z1)) continue; (T[Math.floor(x / 18) + ',' + Math.floor(z / 18)] ||= []).push([x, z]); }
  const tiles = []; for (const q in T) { const im = new THREE.InstancedMesh(g, m, T[q].length); T[q].forEach(([x, z], i) => { const s = rr(.7, 1.35); im.setMatrixAt(i, M(x, 0, z, rnd() * 6, [s, s, s])); im.setColorAt(i, C('#6f8f2c').lerp(C('#a89a3c'), rnd() * .8)); }); im.receiveShadow = true; im.computeBoundingSphere(); scene.add(im); tiles.push(im); }
  const v = V(); W.upd.push(() => { for (const im of tiles) im.visible = v.copy(im.boundingSphere.center).sub(U.dog.value).setY(0).length() < 30; });
}

function leaves(scene) {
  const n = 2600, g = new THREE.PlaneGeometry(.1, .08, 2, 1).rotateX(-PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, Math.abs(p.getX(i)) * .4);
  const m = new THREE.MeshLambertMaterial({ side: 2 });
  m.onBeforeCompile = s => { s.uniforms.uT = U.time; s.uniforms.uDog = U.dog; s.uniforms.uSnow = U.snow; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT,uSnow;uniform vec3 uDog;').replace('#include <project_vertex>', `vec4 mvPosition=instanceMatrix*vec4(transformed*(1.-uSnow*.75),1.);vec2 d=mvPosition.xz-uDog.xz;float l=length(d),k=smoothstep(.8,.15,l)*uDog.y;mvPosition.xz+=d/max(l,.05)*k*.4;mvPosition.y+=k*.3*fract(sin(dot(instanceMatrix[3].xz,vec2(12.9,78.2)))*43758.5);mvPosition=modelViewMatrix*mvPosition;gl_Position=projectionMatrix*mvPosition;`); };
  const im = new THREE.InstancedMesh(g, m, n), cs = ['#c8571f', '#d8902a', '#b23c1e', '#cfae3a', '#8c5a2a'];
  for (let i = 0; i < n; i++) { let x = rr(-52, 52), z = rr(-43, 38); if (i % 3) { const q = ringPoint(rnd() * 260, rr(2.4, 6) * (rnd() < .5 ? 1 : -1)); x = q.x; z = q.z; } im.setMatrixAt(i, M(x, .012 + rnd() * .02, z, rnd() * 6, [1, 1, 1], rr(-.2, .2), rr(-.2, .2))); im.setColorAt(i, C(pick(cs)).multiplyScalar(rr(.7, 1.1))); }
  im.receiveShadow = true; im.frustumCulled = false; scene.add(im);
}

/* ---------- water, mountains, sky ---------- */

function water(pond) {
  const mat = new THREE.ShaderMaterial({ uniforms: { uT: U.time, uSun: U.sunDir, uSC: U.sunCol, uLow: U.skyLow, uTop: U.skyTop, uN: U.night }, vertexShader: 'varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader: `uniform float uT,uN;uniform vec3 uSun,uSC,uLow,uTop;varying vec3 vW;${N2}
    float hgt(vec2 p){return fbm(p*.35+vec2(uT*.12,uT*.07))+.45*fbm(p*1.3-vec2(uT*.2,-uT*.1))+.12*n2(p*5.+uT);}
    void main(){vec3 v=normalize(cameraPosition-vW);float d=length(cameraPosition-vW);vec2 p=vW.xz;float e=.12,h=hgt(p),a=.42/(1.+d*.012);
    vec3 n=normalize(vec3((h-hgt(p+vec2(e,0.)))/e*a,1.,(h-hgt(p+vec2(0.,e)))/e*a));float f=.04+.96*pow(1.-max(dot(n,v),0.),5.);vec3 r=reflect(-v,n);r.y=abs(r.y);
    vec3 sk=mix(uLow,uTop,pow(clamp(r.y,0.,1.),.55));float land=smoothstep(.16,.05,r.y)*step(vW.z,400.);sk=mix(sk,uTop*.35,land*.45);
    vec3 c=mix(vec3(.012,.06,.075)*(1.-uN*.7)+uTop*.06,sk,f);c+=uSC*pow(max(dot(r,uSun),0.),260.)*9.+uSC*pow(max(dot(r,uSun),0.),24.)*.22;
    c=mix(c,uLow,smoothstep(150.,900.,d)*.75);gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }` });
  const g = new THREE.Group(), s = new THREE.Mesh(new THREE.PlaneGeometry(2400, 1000).rotateX(-PI / 2), mat); s.position.set(0, -.95, 539.2); const q = new THREE.Mesh(new THREE.CircleGeometry(pond.r, 40).rotateX(-PI / 2), mat); q.position.set(pond.x, .03, pond.z); g.add(s, q); return g;
}

function far() {
  const g = new THREE.Group();
  for (const [d, h, k, sd, sn] of [[960, 230, .8, 3, 1], [690, 150, .6, 11, .5], [430, 74, .34, 23, 0]]) {
    const n = 170, p = [], c = [], id = []; const f = x => { let s = 0, a = 1, q = .011; for (let i = 0; i < 5; i++) { s += a * Math.abs(Math.sin(x * q + sd * (i + 1) * 1.7)); a *= .48; q *= 2.13; } return s / 1.9; };
    for (let i = 0; i <= n; i++) { const a = PI * (1.62 * i / n - .31), y = h * (.25 + f(i * 7)), cx = Math.cos(a) * d, cz = Math.sin(a) * d; for (const t of [0, .35, .62, 1]) { const w = 1 + (1 - t) * -.12; p.push(cx * w, -2 + y * t, cz * w); c.push(t, 0, 0); } }
    for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) { const q = i * 4 + j; id.push(q, q + 1, q + 4, q + 1, q + 5, q + 4); }
    const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); b.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); b.setIndex(id);
    g.add(new THREE.Mesh(b, new THREE.ShaderMaterial({ side: 2, uniforms: { uLow: U.skyLow, uTop: U.skyTop, uSC: U.sunCol, uSun: U.sunDir, uSnow: U.snow, uK: { value: k }, uS: { value: sn }, uCover: U.cover, uHaze: U.haze }, vertexShader: 'varying vec3 vP;varying float vT;attribute vec3 color;void main(){vP=position;vT=color.r;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `uniform vec3 uLow,uTop,uSC,uSun;uniform float uK,uS,uSnow,uCover,uHaze;varying vec3 vP;varying float vT;${N2}
      void main(){vec2 q=vec2(atan(vP.z,vP.x)*46.+vP.y*.05,vP.y*.13);float n=fbm(q),r=fbm(q*vec2(2.4,.8)+4.);vec3 c=mix(vec3(.05,.085,.06),vec3(.13,.12,.11),smoothstep(.3,.75,vT+n*.4-.2));
      float s=smoothstep(.62,.78,vT+(r-.5)*.8)*max(uS,uSnow);c=mix(c,vec3(.62,.68,.78),s);float li=.5+.9*smoothstep(.35,.7,r);c*=uTop*.9+uSC*.5*li;
      c=mix(c,uLow,max(uK*mix(1.12,.72,vT),uHaze));gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }` })));
  }
  return g;
}

function sky() {
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { uT: U.time, uSun: U.sunDir, uSC: U.sunCol, uLow: U.skyLow, uTop: U.skyTop, uN: U.night, uCl: U.cloud, uCover: U.cover, uHaze: U.haze }, vertexShader: 'varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
    fragmentShader: `uniform float uT,uN,uCover,uHaze;uniform vec3 uSun,uSC,uLow,uTop,uCl;varying vec3 vD;${N2}
    void main(){vec3 d=normalize(vD);float y=max(d.y,0.);vec3 c=mix(uLow,uTop,pow(y,.5));float s=max(dot(d,uSun),0.);c+=uSC*(pow(s,900.)*14.+pow(s,60.)*.35+pow(s,7.)*.16)*(1.-uCover*.6);
    vec2 q=d.xz/(y+.14);float f=fbm(q*vec2(.9,1.7)+vec2(uT*.006,0.)),g=fbm(q*vec2(2.6,4.6)+uT*.01+f*2.);float k=smoothstep(1.02-uCover,1.35-uCover,f+g*.45)*smoothstep(.0,.16,y);
    vec3 cc=mix(uCl*.62+uTop*.2,uCl+uSC*pow(s,5.)*.55,smoothstep(.35,.7,g));c=mix(c,cc,k*.85);
    float st=step(.9975,h21(floor(d.xz/(y+.3)*150.)))*uN*uN*(1.-k)*smoothstep(.1,.4,y);c+=st*.9;c=mix(c,uLow,uHaze*smoothstep(1.,.3,y));gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }` });
  const o = new THREE.Mesh(new THREE.SphereGeometry(10, 32, 20), m); o.frustumCulled = false; o.renderOrder = -1; return o;
}

function mower(scene) { // the robot mower. It started it.
  const g = new THREE.Group(), p = new Pile(), sh = new THREE.Shape(); sh.moveTo(-.34, .05); sh.lineTo(.3, .05); sh.quadraticCurveTo(.38, .16, .2, .23); sh.lineTo(-.24, .27); sh.quadraticCurveTo(-.38, .2, -.34, .05);
  p.add(new THREE.ExtrudeGeometry(sh, { depth: .36, bevelEnabled: true, bevelSize: .04, bevelThickness: .05, bevelSegments: 3 }).translate(0, 0, -.18), M(0, 0, 0, -PI / 2), '#e8792b'); for (const k of [-.25, .25]) p.add(new THREE.CylinderGeometry(.12, .12, .07, 14), M(k, .12, -.2, 0, [1, 1, 1], 0, PI / 2), '#1b1b1b'); p.add(box(.2, .02, .26), M(0, .29, -.05), '#1b1b1b');
  const mesh = p.mesh(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .4 })); g.add(mesh); const eye = new THREE.Mesh(new THREE.SphereGeometry(.025, 8, 6), new THREE.MeshBasicMaterial({ color: '#5dff7a' })); eye.position.set(0, .25, .24); g.add(eye); g.position.set(22, 0, 4); scene.add(g);
  const o = { group: g, a: .5, r: .36, upset: 0, update(dt) { if (o.upset > 0) { o.upset -= dt; eye.material.color.set(o.upset * 6 % 1 > .5 ? '#ff3b30' : '#401010'); if (o.upset <= 0) { o.a += 2.4; eye.material.color.set('#5dff7a'); } return; } const x = g.position.x + Math.sin(o.a) * .4 * dt, z = g.position.z + Math.cos(o.a) * .4 * dt; if (x < 18 || x > 27.6 || z < 1 || z > 8 || Math.hypot(x - 26, z - 5) < 1 || Math.hypot(x - 20, z - 8.8) < 1.4 || Math.hypot(x - 19, z - 5.4) < .7 || Math.hypot(x - 22, z - 5.4) < .7) o.a += dt * 2.5; else { g.position.x = x; g.position.z = z; } g.rotation.y = o.a; } }; return o;
}
