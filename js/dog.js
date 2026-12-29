// Dogs. Every dog is sculpted from a handful of soft shapes, turned into one
// smooth skin, rigged, and then given real layered fur (shell texturing).
import * as THREE from 'three';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const mix = (a, b, t) => a + (b - a) * t;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };

/* ---------- breeds ---------- */

const BASE = {
  scale: 1, leg: 1, len: 1, girth: 1, muzzle: 1, skull: 1, neck: 1,
  ear: [.024, .118, .058], earDrop: .095, earOut: .1, earUp: 0,
  tail: [[0, .47, -.33], [0, .5, -.44], [0, .5, -.55]], tailR: .024,
  coat: '#6b3a20', tip: '#a8663a', points: null, spots: null, eye: '#3a1c0c', nose: '#2c1710',
  fur: { body: .024, ear: .05, chest: .046, belly: .05, leg: .034, tail: .07, face: .007, paw: .012, neck: .034 },
  freq: 150, curl: 0, wave: 0, muzzleW: 1, legFront: .28, frontPaw: 1, eyeSink: 0, headSize: 1, thighFluff: 1, thighTrim: 1, topknot: 0, sun: null, pupil: .6, droop: 0, shells: 12, collar: '#c33', pom: false,
};

export const BREEDS = {
  bobby: { ...BASE, shells: 26, coat: '#583e32', tip: '#94705a', sun: '#c39a68', collar: null, eye: '#7a5430', pupil: .5, droop: 1, eyeR: .0168, eyeSink: .008, nose: '#4d342c', skull: 1.06, girth: 1.05,
    blaze: { at: [0, .405, .3], r: .05, color: '#f6efe4' },
    tail: [[0, .47, -.33], [0, .51, -.475], [0, .525, -.65]],
    muzzleW: 1.36, wave: 1, legFront: .13, frontPaw: 1.3, headSize: 1.09, thighFluff: .45, thighTrim: .4, topknot: .012, locks: 4600, ear: [.026, .122, .074], earDrop: .11, earOut: .104,
    fur: { body: .034, ear: .017, chest: .04, belly: .042, leg: .034, tail: .045, face: .004, paw: .02, neck: .038 } },
  poodle: { ...BASE, scale: 1.02, leg: 1.3, len: .84, girth: .78, muzzle: 1.12, neck: 1.25,
    coat: '#cfa98c', tip: '#fff0df', eye: '#1c120c', nose: '#1a1413', curl: 1, freq: 105, pom: true, collar: '#e0457b',
    ear: [.03, .1, .055], tail: [[0, .47, -.31], [0, .58, -.36], [0, .68, -.37]], tailR: .016,
    fur: { body: .03, ear: .045, chest: .05, belly: .03, leg: .008, tail: .02, face: .006, paw: .03, neck: .05 } },
  setter: { ...BASE, scale: 1.24, leg: 1.18, len: 1.04, girth: .84, muzzle: 1.25, neck: 1.15,
    coat: '#8f3a12', tip: '#e08a45', collar: '#f3d34a', ear: [.022, .1, .05],
    fur: { body: .016, ear: .05, chest: .055, belly: .06, leg: .04, tail: .1, face: .005, paw: .01, neck: .022 } },
  samoyed: { ...BASE, scale: 1.12, leg: 1.04, len: .92, girth: 1.1, muzzle: .86, coat: '#cfc6b8', tip: '#ffffff',
    eye: '#1d120b', nose: '#161213', ear: [.03, .05, .036], earUp: 1, collar: '#7a4bc2',
    tail: [[0, .5, -.3], [0, .63, -.33], [0, .68, -.2]], tailR: .034,
    fur: { body: .06, ear: .012, chest: .085, belly: .06, leg: .026, tail: .1, face: .014, paw: .016, neck: .085 } },
  dachs: { ...BASE, scale: .86, leg: .5, len: 1.22, girth: .84, muzzle: 1.15, coat: '#1f1512', tip: '#4a3226', points: '#a45f2c',
    ear: [.022, .085, .05], collar: '#39a96b', tailR: .016,
    fur: { body: .013, ear: .016, chest: .018, belly: .016, leg: .01, tail: .014, face: .005, paw: .008, neck: .013 } },
  cat: { ...BASE, scale: .74, leg: .92, len: .9, girth: .7, muzzle: .3, muzzleW: .9, skull: 1.04, neck: .72, cat: 1, shells: 14, freq: 190,
    coat: '#24211f', tip: '#5c5450', eye: '#c6e01c', glow: '#7fa000', eyeR: .0195, nose: '#a85a5c', ear: [.02, .05, .04], earUp: 1, collar: null,
    tail: [[0, .47, -.3], [0, .6, -.43], [0, .84, -.4]], tailR: .019,
    fur: { body: .018, ear: .005, chest: .03, belly: .022, leg: .01, tail: .036, face: .009, paw: .008, neck: .026 } },
  tomcat: { ...BASE, scale: .78, leg: .92, len: .9, girth: .8, muzzle: .3, muzzleW: .95, skull: 1.1, neck: .72, cat: 1, shells: 14, freq: 170,
    coat: '#6f757d', tip: '#aeb5bd', eye: '#e0a63a', eyeR: .022, pupil: .7, sweet: 1, nose: '#d98a90', ear: [.02, .05, .04], earUp: 1, collar: '#ef5f9a',
    blaze: { at: [0, .37, .29], r: .13, color: '#fbf8f2' },
    tail: [[0, .47, -.3], [0, .6, -.43], [0, .84, -.4]], tailR: .022,
    fur: { body: .024, ear: .005, chest: .038, belly: .03, leg: .012, tail: .046, face: .011, paw: .009, neck: .032 } },
  terrier: { ...BASE, scale: .82, leg: .95, len: .82, girth: .9, muzzle: .92, coat: '#d8cdbd', tip: '#fffaf0', spots: '#6b4022',
    eye: '#150d09', nose: '#151112', ear: [.02, .045, .036], earUp: .55, collar: '#222',
    tail: [[0, .48, -.31], [0, .56, -.35], [0, .62, -.38]], tailR: .016,
    fur: { body: .016, ear: .008, chest: .02, belly: .018, leg: .013, tail: .014, face: .009, paw: .009, neck: .018 } },
};

/* ---------- shapes ---------- */

function sdCaps(p, s) { // tapered capsule
  const { a, b, r1, r2 } = s;
  const bx = b.x - a.x, by = b.y - a.y, bz = b.z - a.z, px = p.x - a.x, py = p.y - a.y, pz = p.z - a.z;
  const h = clamp((px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz));
  return Math.hypot(px - bx * h, py - by * h, pz - bz * h) - (r1 + (r2 - r1) * h);
}
function sdEll(p, s) {
  let x = p.x - s.c.x, y = p.y - s.c.y, z = p.z - s.c.z;
  if (s.rz) { const c = Math.cos(s.rz), n = Math.sin(s.rz), t = x * c + y * n; y = -x * n + y * c; x = t; }
  const { x: rx, y: ry, z: rz } = s.r;
  const k0 = Math.hypot(x / rx, y / ry, z / rz), k1 = Math.hypot(x / (rx * rx), y / (ry * ry), z / (rz * rz));
  return k1 < 1e-6 ? -Math.min(rx, ry, rz) : k0 * (k0 - 1) / k1;
}
const dist = (p, s) => s.a ? sdCaps(p, s) : sdEll(p, s);

function plan(b) {
  const lift = .36 * (b.leg - 1), g = b.girth;
  const P = (x, y, z) => V(x, y + lift, z * b.len);                 // body point
  const L = (x, y, z) => V(x, y < .36 ? y * (.36 + lift) / .36 : y + lift, z * b.len); // leg point
  const nk = b.neck, hy = .66 + lift + .16 * (nk - 1), hz = .4 * b.len + .02;
  const hs = b.headSize, H = (x, y, z) => V(x * b.skull * hs, hy - .02 + (y - .64) * hs, hz - .05 + (z - .37) * hs); // head point, sized about the head joint
  const prims = [], bones = [];
  const bone = (name, parent, at) => bones.push({ name, parent, at });
  const cap = (bn, zone, a, c, r1, r2, k = .03) => prims.push({ bone: bn, zone, a, b: c, r1, r2, k });
  const ell = (bn, zone, c, r, k = .03, rz = 0) => prims.push({ bone: bn, zone, c, r, k, rz });

  bone('body', null, P(0, .4, -.05));
  bone('hips', 'body', P(0, .41, -.14));
  bone('chest', 'body', P(0, .42, .02));
  bone('neck', 'chest', P(0, .48, .22));
  bone('head', 'neck', V(0, hy - .02, hz - .05));

  ell('chest', 'chest', P(0, .395, .11), V(.118 * g, .145 * g, .19), .05);
  cap('hips', 'body', P(0, .415, .08), P(0, .43, -.2), .112 * g, .1 * g, .05);
  ell('hips', 'body', P(0, .415, -.23), V(.112 * g, .118 * g, .12), .05);
  cap('neck', 'neck', P(0, .455, .21), V(0, hy - .03, hz - .045), .1 * g, .068, .05);
  // head
  const m = b.muzzle, mw = b.muzzleW;
  ell('head', 'face', H(0, .692, .415), V(.074, .068, .086), .03);
  ell('head', 'face', H(0, .715, .445), V(.05, .04, .05), .03);
  cap('head', 'muzzle', H(0, .672, .47), H(0, .663, .47 + .1 * m), .047 * (.45 + .55 * mw), .036 * (.4 + .6 * mw), .022);
  ell('head', 'muzzle', H(.02 * mw * 1.05, .645 - .006 * (mw - 1) * 3, .45 + .095 * m), V(.024 * mw, .03 * (.6 + .4 * mw), .042), .014);
  ell('head', 'muzzle', H(-.02 * mw * 1.05, .645 - .006 * (mw - 1) * 3, .45 + .095 * m), V(.024 * mw, .03 * (.6 + .4 * mw), .042), .014);
  ell('head', 'muzzle', H(0, .625, .47 + .045 * m), V(.026 * mw, .018, .055 * m), .012);
  for (const s of [1, -1]) {
    const n = s > 0 ? 'L' : 'R', [ex, ey, ez] = b.ear;
    if (b.earUp) {
      const e = H(s * .052, .755 + ey * .35, .4);
      bone('ear' + n, 'head', H(s * .05, .735, .4)); bone('ear2' + n, 'ear' + n, e.clone().add(V(s * .01, ey * .4, 0)));
      if (b.cat) cap('ear' + n, 'ear', H(s * .05, .728, .4), H(s * .068, .8, .398), .03, .005, .012); else ell('ear' + n, 'ear', e, V(ez * .8, ey, ex * .75), .012, -s * .22);
    } else {
      const top = H(s * .07, .7, .402);
      bone('ear' + n, 'head', top); bone('ear2' + n, 'ear' + n, top.clone().add(V(s * .026, -.085, 0).multiplyScalar(hs)));
      ell('ear' + n, 'ear', H(s * (b.earOut - .012), .69 - b.earDrop * .38, .402), V(ex, ey * .55, ez * .82), .014, s * .16);
      ell('ear2' + n, 'ear', H(s * b.earOut, .69 - b.earDrop * 1.12, .404), V(ex * .95, ey * .72, ez), .012, s * .06);
    }
    // front leg
    const x = s * .072 * Math.max(.86, g);
    bone('fu' + n, 'chest', L(x, .35, .16)); bone('fl' + n, 'fu' + n, L(x, .195, .145)); bone('fp' + n, 'fl' + n, L(x, .06, .155));
    cap('fu' + n, 'leg', L(x, .36, .165), L(x, .195, .145), .054 * g, .035, .03);
    cap('fl' + n, 'leg', L(x, .195, .145), L(x, .06, .155), .033, .026, .014);
    ell('fp' + n, 'paw', V(x, .028 * b.frontPaw, .175 * b.len + .02 * (b.frontPaw - 1)), V(.034, .027, .046).multiplyScalar(b.frontPaw), .014);
    // hind leg
    bone('hu' + n, 'hips', L(x, .37, -.22)); bone('hl' + n, 'hu' + n, L(x * 1.12, .225, -.175));
    bone('hm' + n, 'hl' + n, L(x * 1.12, .13, -.285)); bone('hp' + n, 'hm' + n, L(x * 1.12, .045, -.275));
    cap('hu' + n, 'thigh', L(x, .375, -.22), L(x * 1.12, .235, -.18), .082 * g, .047, .035);
    cap('hl' + n, 'leg', L(x * 1.12, .235, -.18), L(x * 1.12, .13, -.285), .042, .026, .018);
    cap('hm' + n, 'leg', L(x * 1.12, .13, -.285), L(x * 1.12, .045, -.275), .025, .023, .012);
    ell('hp' + n, 'paw', V(x * 1.12, .027, -.252 * b.len), V(.033, .026, .044), .012);
    if (b.pom) {
      ell('fl' + n, 'pom', L(x, .075, .155), V(.05, .05, .05), .01);
      ell('hm' + n, 'pom', L(x * 1.12, .085, -.28), V(.05, .05, .05), .01);
    }
  }
  if (hs !== 1) for (const o of prims) if (/^(head|ear)/.test(o.bone)) { o.k *= hs; if (o.r) o.r.multiplyScalar(hs); else { o.r1 *= hs; o.r2 *= hs; } }
  const t = b.tail.map(q => P(...q));
  bone('tail1', 'hips', t[0]); bone('tail2', 'tail1', t[1]); bone('tail3', 'tail2', t[1].clone().lerp(t[2], .5));
  cap('tail1', 'tail', t[0].clone().add(V(0, -.02, .04)), t[1], b.tailR * 1.25, b.tailR, .02);
  const tm = t[1].clone().lerp(t[2], .5);
  cap('tail2', 'tail', t[1], tm, b.tailR, b.tailR * .9, .012);
  cap('tail3', 'tail', tm, t[2], b.tailR * .9, b.tailR * .6, .012);
  if (b.pom) {
    ell('tail3', 'pom', t[2], V(.05, .05, .05), .01);
    ell('head', 'pom', H(0, .775, .395), V(.074, .058, .072), .02);
    ell('chest', 'pom', P(0, .42, .12), V(.125, .14, .16), .03);
  }
  return { prims, bones, H, hy, hz, P };
}

function field(prims) {
  return p => {
    let d = 1e3;
    for (const s of prims) {
      const e = dist(p, s), h = Math.max(s.k - Math.abs(d - e), 0) / s.k;
      d = Math.min(d, e) - h * h * s.k * .25;
    }
    return d;
  };
}

/* ---------- smooth skin from the shapes (surface nets) ---------- */

function skinMesh(f, lo, hi, c) {
  const n = [0, 1, 2].map(i => Math.ceil((hi.getComponent(i) - lo.getComponent(i)) / c) + 1), [nx, ny, nz] = n;
  const F = new Float32Array(nx * ny * nz), id = (x, y, z) => x + nx * (y + ny * z), q = V();
  for (let z = 0; z < nz; z++) for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++)
    F[id(x, y, z)] = f(q.set(lo.x + x * c, lo.y + y * c, lo.z + z * c));
  const vi = new Int32Array(nx * ny * nz).fill(-1), pos = [], idx = [];
  const E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  for (let z = 0; z < nz - 1; z++) for (let y = 0; y < ny - 1; y++) for (let x = 0; x < nx - 1; x++) {
    const v = []; let s = 0;
    for (let i = 0; i < 8; i++) { v[i] = F[id(x + (i & 1), y + (i >> 1 & 1), z + (i >> 2))]; if (v[i] < 0) s++; }
    if (!s || s === 8) continue;
    let X = 0, Y = 0, Z = 0, k = 0;
    for (const [a, b] of E) if ((v[a] < 0) !== (v[b] < 0)) {
      const t = v[a] / (v[a] - v[b]);
      X += mix(a & 1, b & 1, t); Y += mix(a >> 1 & 1, b >> 1 & 1, t); Z += mix(a >> 2, b >> 2, t); k++;
    }
    vi[id(x, y, z)] = pos.length / 3;
    pos.push(lo.x + (x + X / k) * c, lo.y + (y + Y / k) * c, lo.z + (z + Z / k) * c);
  }
  const quad = (a, b, c2, d, flip) => flip ? idx.push(a, c2, b, a, d, c2) : idx.push(a, b, c2, a, c2, d);
  for (let z = 1; z < nz - 1; z++) for (let y = 1; y < ny - 1; y++) for (let x = 1; x < nx - 1; x++) {
    const a = F[id(x, y, z)] < 0;
    if (a !== F[id(x + 1, y, z)] < 0) quad(vi[id(x, y - 1, z - 1)], vi[id(x, y, z - 1)], vi[id(x, y, z)], vi[id(x, y - 1, z)], !a);
    if (a !== F[id(x, y + 1, z)] < 0) quad(vi[id(x - 1, y, z - 1)], vi[id(x - 1, y, z)], vi[id(x, y, z)], vi[id(x, y, z - 1)], !a);
    if (a !== F[id(x, y, z + 1)] < 0) quad(vi[id(x - 1, y - 1, z)], vi[id(x, y - 1, z)], vi[id(x, y, z)], vi[id(x - 1, y, z)], !a);
  }
  return { pos, idx };
}

/* ---------- fur material ---------- */

const NOISE = `
float h31(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
 mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}`;

function furMaterial(b, h, shared) {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true });
  if (h > 0) { m.alphaTest = .5; }
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uH: { value: h }, uFreq: { value: b.freq }, uCurl: { value: b.curl }, uWave: { value: b.wave }, uSunC: { value: new THREE.Color(b.sun || b.tip) }, uTip: { value: new THREE.Color(b.tip) }, uWind: shared.wind, uWet: shared.wet, uRim: shared.rim });
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      attribute vec4 comb;attribute float sun,blaze;varying float vB;uniform float uH,uCurl,uWave;varying float vS;uniform vec3 uWind;varying vec3 vR;varying vec3 vC;varying float vL;`)
      .replace('#include <begin_vertex>', `vec3 transformed=position;vR=position;vC=comb.xyz;vL=comb.w;vS=sun;vB=blaze;
      vec3 lay=comb.xyz*(.35+uH*1.25)*(1.-uCurl*.8)+uWind*uH*uH;
      transformed+=normalize(normal+lay)*comb.w*uH;
      {vec3 sd=normalize(cross(normal,comb.xyz+vec3(.001,.002,.0)));float w=uWave*uH*comb.w;
      transformed+=sd*sin(uH*8.+position.y*46.+position.z*31.)*w*.13+normal*cos(uH*8.+position.y*46.+position.x*38.)*w*.07;}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      uniform float uH,uFreq,uCurl,uWet,uWave;uniform vec3 uTip,uRim,uSunC;varying vec3 vR,vC;varying float vL,vS,vB;${NOISE}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      vec3 q=vR-vC*vL*uH*(.9-uCurl*.7);
      float big=vn(q*34.),lock=vn(q*uFreq*.42+big*2.);
      q+=(big-.5)*.012*uH;
      q+=uWave*vL*uH*.16*vec3(sin(uH*7.+vR.y*60.),0.,cos(uH*6.+vR.y*52.+vR.x*40.));
      float strand=vn(q*uFreq*(1.-uCurl*.25));
      float fine=vn(q*uFreq*2.3+7.);
      float tuft=mix(mix(strand,lock,.4+uCurl*.2),fine,.3);
      float lum=dot(diffuseColor.rgb,vec3(.33));
      vec3 tip=mix(uTip*(.35+lum*1.2)*1.6,uTip,.55);tip=mix(tip,diffuseColor.rgb*1.1,vB);
      diffuseColor.rgb=mix(diffuseColor.rgb*mix(.5,.95,uH),mix(diffuseColor.rgb*1.2,tip,smoothstep(.006,.03,vL)*.8+.1),uH*uH*.75);
      {float st=smoothstep(.52,.8,vn(q*uFreq*.3+11.)*.6+strand*.4);diffuseColor.rgb=mix(diffuseColor.rgb,uSunC,st*vS*(1.-vB)*smoothstep(.3,1.,uH)*.22);}
      {float lg=smoothstep(.004,.018,vL);diffuseColor.rgb*=mix(.97+.06*lock,.72+.5*lock,lg);diffuseColor.rgb*=mix(1.,.86+.28*big,lg);}
      diffuseColor.rgb*=1.-uWet*.35;
      ${h > 0 ? 'diffuseColor.a=clamp((tuft-mix(.2,.74,pow(uH,.8)))*9.+.5,0.,1.);if(vL<.004*uH)diffuseColor.a=0.;' : ''}`)
      .replace('#include <opaque_fragment>', `float rim=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),3.);
      outgoingLight+=uRim*rim*(.25+uH)*diffuseColor.rgb*1.7;
      #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'fur' + (h > 0);
  return m;
}

/* ---------- build ---------- */

const cache = {};
function sculpt(name) {
  if (cache[name]) return cache[name];
  const b = BREEDS[name], p = plan(b), f0 = field(p.prims);
  const eyesOn = f => [1, -1].map(s => march(f, p.H(s * .06, .712, .62), p.H(s * .024, .702, .44)));
  // eye sockets: a soft hollow in the skull that the eyes sit back in
  const brow = b.eyeSink ? eyesOn(f0) : [], f = b.eyeSink ? q => f0(q) + b.eyeSink * brow.reduce((a, o) => a + Math.exp(-q.distanceToSquared(o) / .0006), 0) : f0;
  const lo = V(-.21, -.012, -.75), hi = V(.21, 1.12, .72);
  const { pos, idx } = skinMesh(f, lo, hi, name === 'bobby' ? .0125 : .0165);
  const n = pos.length / 3, geo = new THREE.BufferGeometry();
  const nor = new Float32Array(n * 3), col = new Float32Array(n * 3), comb = new Float32Array(n * 4), hair = new Float32Array(n), trim = new Float32Array(n).fill(1), si = new Uint16Array(n * 4), sw = new Float32Array(n * 4), sunA = new Float32Array(n), blazeA = new Float32Array(n);
  const bi = Object.fromEntries(p.bones.map((o, i) => [o.name, i]));
  const coat = new THREE.Color(b.coat), pts = b.points && new THREE.Color(b.points), spot = b.spots && new THREE.Color(b.spots), white = b.blaze && new THREE.Color(b.blaze.color), whiteAt = b.blaze && p.P(...b.blaze.at);
  const eyeAt = eyesOn(f);
  const noseAt = march(f, p.H(0, .69, .8), p.H(0, .67, .45));
  const q = V(), c = new THREE.Color(), e = .003, F = b.fur;
  const collarAt = V(0, .48 + .36 * (b.leg - 1), .22 * b.len).lerp(V(0, p.hy - .02, p.hz - .05), .52), collarDir = V(0, p.hy - .5 - .36 * (b.leg - 1), p.hz - .05 - .22 * b.len).normalize();
  for (let i = 0; i < n; i++) {
    q.set(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]);
    const g = V(
      f(V(q.x + e, q.y, q.z)) - f(V(q.x - e, q.y, q.z)),
      f(V(q.x, q.y + e, q.z)) - f(V(q.x, q.y - e, q.z)),
      f(V(q.x, q.y, q.z + e)) - f(V(q.x, q.y, q.z - e))).normalize();
    g.toArray(nor, i * 3);
    const w = {}, z = {}; let tot = 0;
    for (const s of p.prims) {
      const d = Math.max(0, dist(q, s)), k = Math.exp(-d / .012);
      w[s.bone] = Math.max(w[s.bone] || 0, k); z[s.zone] = Math.max(z[s.zone] || 0, k);
    }
    const top = Object.entries(w).sort((a, b2) => b2[1] - a[1]).slice(0, 4), sum = top.reduce((a, o) => a + o[1], 0) || 1;
    top.forEach(([k, v], j) => { si[i * 4 + j] = bi[k]; sw[i * 4 + j] = v / sum; });
    // fur length per region
    let len = 0; tot = 0;
    for (const k in z) {
      let l = F.body; const v = z[k] ** 2;
      if (k === 'chest') l = mix(F.body, F.chest, smooth(-.1, .7, g.z * .8 - g.y * .5));
      if (k === 'chest' || k === 'body') l = Math.max(l, mix(F.body, F.belly, smooth(.35, .95, -g.y)));
      if (k === 'neck') l = mix(F.neck * .7, F.chest, smooth(.2, .9, -g.y + g.z * .3));
      if (k === 'face') l = mix(F.face * 1.3, Math.max(F.face * 1.3, b.topknot), smooth(.35, .85, g.y) * smooth(.02, -.03, q.z - p.H(0, 0, .43).z)); if (k === 'muzzle') l = F.face * .55;
      if (k === 'ear') l = F.ear; if (k === 'tail') l = mix(F.tail * .4, F.tail, smooth(-.4, .6, -g.y));
      if (k === 'thigh') l = mix(F.body, F.leg * 1.2, smooth(0, .8, -g.z)) * b.thighFluff;
      if (k === 'leg') l = mix(F.leg * b.legFront, F.leg, smooth(b.wave ? -.25 : .1, .8, -g.z)); if (k === 'paw') l = F.paw;
      if (k === 'pom') l = .042;
      len += l * v; tot += v;
    }
    len /= tot || 1;
    const ed = Math.min(q.distanceTo(eyeAt[0]), q.distanceTo(eyeAt[1])), nd = q.distanceTo(noseAt);
    len *= smooth(.016, .05, ed) * .9 + .1; len *= smooth(.02, .05, nd);
    const cd = Math.abs(q.clone().sub(collarAt).dot(collarDir)); if (z.neck > .1) len *= .35 + .65 * smooth(.012, .04, cd);
    if (q.y < .012) len *= .2;
    // clipped after the locks are dealt out, so trimming the thighs leaves the rest of the coat as it was
    trim[i] = mix(1, b.thighTrim, smooth(.3, .9, z.thigh || 0)); len *= trim[i];
    // which way the coat lies
    const lie = V(0, -.75, -.55);
    if (z.ear > .5) lie.set(0, b.earUp ? .6 : -1.1, -.1);
    if (z.muzzle > .5 || z.face > .5) lie.set(0, -.15, -.8);
    if (z.tail > .5) lie.set(0, -.75, -.7); if ((z.leg || 0) > .5) lie.set(0, -.9, -.45);
    lie.addScaledVector(g, -lie.dot(g));
    comb.set([lie.x, lie.y, lie.z, len], i * 4);
    // how long a lock of hair would hang from here
    if (b.locks) {
      const back = smooth(-.15, .7, -g.z), under = smooth(0, .8, -g.y);
      hair[i] = Math.max((z.ear > .5 ? mix(.085, .1, smooth(p.hy, p.hy - .16, q.y)) : 0),
        (z.chest > .6 ? mix(.045, .115, smooth(-.1, .7, g.z * .8 - g.y * .5)) : 0), (z.neck > .6 ? mix(.05, .1, smooth(0, .8, -g.y + g.z * .4)) : 0), ((z.body || 0) > .6 ? mix(.045, .1, under) : 0),
        (z.leg > .5 ? .085 * back : 0), (z.thigh > .5 ? mix(.045, .09, back) * b.thighFluff : 0), (z.tail > .5 ? mix(.045, .09, under) : 0), (z.paw > .5 ? .026 * smooth(-.2, .6, g.y) : 0),
        (z.face > .5 ? .06 * smooth(.3, .85, g.y) * smooth(-.005, -.04, q.z - p.H(0, 0, .43).z) : 0)) * smooth(.03, .07, ed);
    }
    // where summer has bleached it: topknot, ears, the ends of the feathering
    if (b.sun) sunA[i] = clamp((z.ear || 0) * (.75 + .3 * smooth(.05, -.1, q.y - p.hy)) + (z.face || 0) * smooth(.4, .85, g.y) + (z.leg || 0) * smooth(0, .7, -g.z) * .7 + (z.thigh || 0) * .35 + (z.chest || 0) * .25);
    // colour
    c.copy(coat);
    if (pts) { const t = Math.max(z.paw || 0, (z.leg || 0) * .9, (z.muzzle || 0) * smooth(.02, -.03, q.y - p.H(0, .67, 0).y), (z.chest || 0) * smooth(.75, .95, g.z)); c.lerp(pts, clamp(t)); }
    if (spot) { const s = Math.sin(q.x * 9 + 1) + Math.sin(q.y * 11 + 2) + Math.sin(q.z * 10); if (s > 1.05 || (z.ear || 0) > .4 || ((z.face || 0) > .6 && q.x > .01)) c.copy(spot); }
    if (white) { // a small white spot on the chest, a little ragged at the edge
      const d = Math.hypot((q.x - whiteAt.x) * 1.25, q.y - whiteAt.y, (q.z - whiteAt.z) * .6) + Math.sin(q.x * 130 + q.y * 90) * .004;
      blazeA[i] = smooth(b.blaze.r, b.blaze.r * .65, d); c.lerp(white, blazeA[i]);
    }
    if (z.ear > .5 && !spot) c.multiplyScalar(b.earUp ? .95 : .8);
    c.multiplyScalar(.45 + .55 * smooth(.012, .032, ed));
    c.multiplyScalar(.75 + .25 * smooth(-.9, .1, g.y));
    c.toArray(col, i * 3);
  }
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geo.setAttribute('comb', new THREE.BufferAttribute(comb, 4));
  geo.setAttribute('sun', new THREE.BufferAttribute(sunA, 1));
  geo.setAttribute('blaze', new THREE.BufferAttribute(blazeA, 1));
  geo.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4));
  geo.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4));
  geo.setIndex(idx);
  const locks = b.locks ? growLocks(b, n, pos, nor, comb, hair, trim, sunA, blazeA, col, si, sw) : null;
  return cache[name] = { b, p, geo, locks, snoutAt: march(f, p.H(0, .75, .538), p.H(0, .6, .538)), eyeAt, noseAt, collarAt, collarDir };
}

// Long wavy locks: tapered ribbons rooted in the skin, moving with the same bones.
function growLocks(b, n, pos, nor, comb, hair, trim, sunA, blazeA, col, si, sw) {
  let sd = 11; const R = () => (sd = sd * 16807 % 2147483647) / 2147483647, S = 7;
  const P = [], N = [], C = [], U = [], I = [], W = [], T = [], id = [], tip = new THREE.Color(b.tip), sun = new THREE.Color(b.sun), c = new THREE.Color(), o = V(), d = V(), g = V(), side = V(), q = V(), nn = V();
  const cum = []; let tot = 0; for (let i = 0; i < n; i++) { tot += hair[i] > .012 ? .02 + hair[i] : 0; cum.push(tot); }
  for (let l = 0; l < b.locks; l++) {
    const t = R() * tot; let a = 0, z = n - 1; while (a < z) { const m = a + z >> 1; cum[m] < t ? a = m + 1 : z = m; } const i = a;
    const len = hair[i] * trim[i] * (.65 + R() * .6), w = (.0065 + R() * .006) * (len < .035 ? .7 : 1), bleached = R() < .1 + sunA[i] * .32, k0 = P.length / 3, ph = R() * 6.3, turns = 5 + R() * 4, curl = .004 + len * .055 * (.6 + R());
    o.set(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]); g.set(nor[i * 3], nor[i * 3 + 1], nor[i * 3 + 2]); d.set(comb[i * 4], comb[i * 4 + 1], comb[i * 4 + 2]).multiplyScalar(.9).addScaledVector(g, sunA[i] > .7 ? .22 : .75).add(V((R() - .5) * .35, (R() - .5) * .2 - (sunA[i] > .7 ? .2 : 0), (R() - .5) * .35)).normalize();
    o.addScaledVector(g, .004); q.copy(o); const root = c.fromArray(col, i * 3).multiplyScalar(.8 + R() * .35).clone(), end = root.clone().lerp(bleached ? sun : tip, bleached ? .45 + R() * .4 : .35 + R() * .5); if (blazeA[i] > 0) end.lerp(root, blazeA[i]);
    for (let j = 0; j <= S; j++) {
      const u = j / S; side.crossVectors(d, g).normalize(); if (j) { d.y -= .16; d.addScaledVector(g, -.05).normalize(); q.addScaledVector(d, len / S); }
      const wv = Math.sin(u * turns + ph) * curl * u, wn = Math.cos(u * turns + ph) * curl * u * .8, tw = u * 1.1 * Math.sin(ph), ww = w * (u < .25 ? .7 + u * 1.2 : 1 - (u - .25) * .75);
      nn.copy(g).multiplyScalar(.8).addScaledVector(side, Math.sin(u * turns + ph) * .5).normalize(); c.copy(root).lerp(end, smooth(.1, .95, u));
      for (const e of [-1, 1]) { P.push(q.x + side.x * (wv + e * ww * Math.cos(tw)) + g.x * (wn + e * ww * Math.sin(tw)), Math.max(.006, q.y + side.y * (wv + e * ww * Math.cos(tw)) + g.y * (wn + e * ww * Math.sin(tw))), q.z + side.z * (wv + e * ww * Math.cos(tw)) + g.z * (wn + e * ww * Math.sin(tw)));
        N.push(nn.x, nn.y, nn.z); C.push(c.r, c.g, c.b); U.push((e + 1) / 2, u); T.push(u * len * 10); for (let k = 0; k < 4; k++) { I.push(si[i * 4 + k]); W.push(sw[i * 4 + k]); } }
      if (j) { const k = k0 + j * 2; id.push(k - 2, k - 1, k, k - 1, k + 1, k); }
    }
  }
  const G = new THREE.BufferGeometry(); for (const [k, v, m] of [['position', P, 3], ['normal', N, 3], ['color', C, 3], ['uv', U, 2], ['along', T, 1], ['skinWeight', W, 4]]) G.setAttribute(k, new THREE.Float32BufferAttribute(v, m));
  G.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(I, 4)); G.setIndex(id); return G;
}
function lockMaterial(shared) { // one drawn lock: fine hairs that thin out towards the end
  const cv = document.createElement('canvas'); cv.width = 64; cv.height = 256; const x = cv.getContext('2d');
  for (let i = 0; i < 70; i++) { const a = 5 + Math.random() * 54, e = 32 + (a - 32) * .45, L = 256 * (.6 + Math.random() * .4) * (1 - Math.abs(a - 32) / 110), v = 130 + Math.random() * 125 | 0; x.strokeStyle = `rgb(${v},${v},${v})`; x.lineWidth = 2.2 + Math.random() * 1.8; x.beginPath(); x.moveTo(a, 256); x.quadraticCurveTo(a + (Math.random() - .5) * 8, 256 - L * .6, e, 256 - L); x.stroke(); }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const m = new THREE.MeshLambertMaterial({ map: t, vertexColors: true, side: THREE.DoubleSide, alphaTest: .35 });
  m.onBeforeCompile = s => { s.uniforms.uWind = shared.wind; s.uniforms.uWet = shared.wet; s.uniforms.uRim = shared.rim;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float along;uniform vec3 uWind;').replace('#include <begin_vertex>', 'vec3 transformed=position;transformed+=uWind*along*along*.035;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uWet;uniform vec3 uRim;').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb*=1.4-uWet*.45;')
      .replace('#include <normal_fragment_begin>', THREE.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0', '1.0'))
      .replace('#include <opaque_fragment>', 'float rim=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),3.);outgoingLight+=uRim*rim*diffuseColor.rgb*1.3;\n#include <opaque_fragment>'); };
  m.customProgramCacheKey = () => 'locks'; return m;
}

function march(f, from, to) {
  const d = to.clone().sub(from), L = d.length(), q = from.clone(); d.divideScalar(L);
  for (let t = 0; t < L; t += .001) { q.copy(from).addScaledVector(d, t); if (f(q) < 0) break; }
  return q;
}

const OFF_TROT = { fL: 0, fR: .5, hL: .5, hR: 0 }, OFF_GALLOP = { fL: 0, fR: .1, hL: .52, hR: .6 };

export class Dog {
  constructor(name) {
    const S = sculpt(name), b = S.b;
    this.breed = b; this.group = new THREE.Group(); this.rig = new THREE.Group(); this.group.add(this.rig);
    this.rig.scale.setScalar(b.scale);
    this.bones = {}; this.rest = {};
    const list = S.p.bones.map(o => { const k = new THREE.Bone(); this.bones[o.name] = k; return k; });
    S.p.bones.forEach((o, i) => {
      const par = o.parent && S.p.bones.find(x => x.name === o.parent);
      list[i].position.copy(o.at); if (par) { list[i].position.sub(par.at); this.bones[o.parent].add(list[i]); }
      this.rest[o.name] = list[i].position.clone();
    });
    const root = this.bones.body; this.rig.add(root); this.rig.updateMatrixWorld(true);
    const inv = S.p.bones.map(o => new THREE.Matrix4().makeTranslation(-o.at.x, -o.at.y, -o.at.z));
    const skel = new THREE.Skeleton(list, inv);
    this.shared = { wind: { value: V() }, wet: { value: 0 }, rim: { value: new THREE.Color(1, .8, .6) } };
    for (let i = 0; i <= b.shells + (S.locks ? 1 : 0); i++) {
      const lk = i > b.shells, m = lk ? new THREE.SkinnedMesh(S.locks, lockMaterial(this.shared)) : new THREE.SkinnedMesh(S.geo, furMaterial(b, i / b.shells, this.shared)); m.userData.keep = lk;
      m.bind(skel, new THREE.Matrix4()); m.frustumCulled = false; m.castShadow = lk || i === 0 || i === Math.round(b.shells * .4); m.receiveShadow = true;
      m.bindMode = 'detached'; m.bindMatrix.identity(); m.bindMatrixInverse.identity();
      this.rig.add(m);
      // bones live in world space, so undo nothing: detached mode expects world matrices
      m.matrixAutoUpdate = false; m.matrix.identity(); m.updateMatrixWorld = function () { this.matrixWorld.identity(); };
    }
    this.face(S); this.t = Math.random() * 9; this.phase = 0; this.ear = { L: [0, 0, 0, 0], R: [0, 0, 0, 0] }; this.cur = {}; this.blink = 2;
  }

  attach(mesh, bone, at) {
    const o = this.boneRest(bone); mesh.position.copy(at).sub(o); this.bones[bone].add(mesh); mesh.castShadow = false; return mesh;
  }
  boneRest(n) { const q = V(); for (let k = this.bones[n]; k && k.isBone; k = k.parent) q.add(k.position); return q; }

  face(S) {
    const b = this.breed, std = (c, r, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, ...o });
    const eyeM = std(b.eye, .08, b.glow ? { emissive: b.glow, emissiveIntensity: 1.3 } : {}), pupil = std('#050302', .05), glint = new THREE.MeshBasicMaterial({ color: '#fff' }), lid = new THREE.MeshLambertMaterial({ color: new THREE.Color(b.coat).multiplyScalar(.55) });
    this.lids = [];
    S.eyeAt.forEach((at, i) => {
      const s = i ? -1 : 1, e = new THREE.Group(), R = b.eyeR || .0155;
      e.add(new THREE.Mesh(new THREE.SphereGeometry(R, 18, 14), eyeM));
      const p = new THREE.Mesh(new THREE.SphereGeometry(R * b.pupil, 14, 10), pupil); p.position.set(s * .001, 0, R * (1.035 - b.pupil * .94)); if (b.cat) p.scale.x = b.sweet ? .85 : .36; e.add(p);
      const g = new THREE.Mesh(new THREE.SphereGeometry(R * .2, 8, 6), glint); g.position.set(.004, .006, R * .95); e.add(g);
      const L = new THREE.Mesh(new THREE.SphereGeometry(R * 1.12, 16, 10, 0, 6.3, 0, 1.45), lid); L.rotation.x = -.35; e.add(L); this.lids.push(L);
      if (b.droop) { // the soft, sorrowful lower lid
        const haw = new THREE.Mesh(new THREE.SphereGeometry(R * 1.05, 16, 8, 0, 6.3, 0, 1.12), std('#8d4a44', .35)); haw.rotation.x = Math.PI - .28; e.add(haw);
        const low = new THREE.Mesh(new THREE.SphereGeometry(R * 1.13, 16, 8, 0, 6.3, 0, .98), lid); low.rotation.x = Math.PI - .2; e.add(low); }
      e.rotation.y = s * (b.droop ? .3 : .42); if (b.droop) e.rotation.z = -s * .24;
      e.scale.setScalar(b.headSize); this.attach(e, 'head', at.clone().add(V(-s * (.002 + b.eyeSink * .2), 0, -.0065 - b.eyeSink * .5).multiplyScalar(b.headSize)));
    });
    const nose = new THREE.Group(), nm = std(b.nose, b.droop ? .42 : .28);
    const n = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), nm); n.scale.set(.0225 * (.6 + .4 * b.muzzleW), .0165, .0145); nose.add(n);
    for (const s of [1, -1]) { const h = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), std('#060303', .6)); h.scale.set(.0052, .0045, .005); h.position.set(s * .0105 * (.35 + .65 * b.muzzleW), -.003, .0095); nose.add(h); }
    nose.scale.setScalar(b.headSize); this.nose = this.attach(nose, 'head', S.noseAt.clone().add(V(0, -.002, -.003)));
    if (b.cat) for (const s of [1, -1]) for (const k of [-1, 0, 1]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(.0006, .0012, .1, 4).translate(0, .05, 0), new THREE.MeshBasicMaterial({ color: '#cfc8c0' })); this.attach(w, 'head', S.p.H(s * .024, .652 + k * .007, .488)); w.rotation.set(-.15, 0, -s * (1.5 - k * .2)); }
    if (S.b === BREEDS.bobby) { // for after the cat
      const pl = this.plaster = new THREE.Group(), pm = std('#e9b98f', .7), pad = std('#f6dcc0', .8); for (const a of [.75, -.75]) { const m = new THREE.Mesh(new THREE.CapsuleGeometry(.0085, .044, 4, 10), pm); m.scale.z = .3; m.rotation.set(Math.PI / 2, 0, a, 'YXZ'); pl.add(m); } const q = new THREE.Mesh(new THREE.BoxGeometry(.017, .0035, .017), pad); q.rotation.y = .78; q.position.y = .0025; pl.add(q);
      this.attach(pl, 'head', S.snoutAt.clone().add(V(0, .001, 0))); pl.rotation.x = .3; pl.scale.setScalar(1.15); pl.visible = false;
    }
    const tongue = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), std('#e8707e', .45)); tongue.scale.set(.016, .006, .036).multiplyScalar(b.headSize);
    this.tongue = this.attach(tongue, 'head', S.p.H(.004, .618, .47 + .085 * b.muzzle)); this.tongue.rotation.x = .75;
    if (!b.collar) return;
    const col = new THREE.Group(), r = .08 * Math.max(.86, b.girth) + b.fur.neck * .2;
    const band = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.03, .022, 28, 1, true), std(b.collar, .6, { side: 2 })); col.add(band);
    const tag = new THREE.Mesh(new THREE.CylinderGeometry(.017, .017, .004, 18), std('#e9b949', .3, { metalness: .7 })); tag.rotation.x = 1.5; tag.position.set(0, -.012, r + .008); col.add(tag);
    this.attach(col, 'neck', S.collarAt); col.quaternion.setFromUnitVectors(V(0, 1, 0), S.collarDir);
  }

  noseWorld(v) { return this.nose.getWorldPosition(v); }

  // s: {speed, turn, sniff, lift(-1..1), sit, shake, wag, lookX, lookY, happy, bark, drink}
  update(dt, s) {
    const B = this.bones, R = this.rest, C = this.cur, k = 1 - Math.exp(-dt * 9), sc = this.breed.scale * Math.sqrt(this.breed.leg);
    for (const n of ['speed', 'turn', 'sniff', 'lift', 'sit', 'shake', 'wag', 'lookX', 'lookY', 'happy', 'bark', 'drink', 'arch', 'swipe']) C[n] = mix(C[n] || 0, s[n] || 0, n === 'bark' || n === 'swipe' ? 1 - Math.exp(-dt * 25) : k);
    this.t += dt; const t = this.t, sp = C.speed;
    const run = smooth(3.6, 5.6, sp / sc), amp = clamp(sp / sc / 2.2) * (.5 + run * .32);
    this.phase += dt * sp / sc / mix(.72, 1.55, run);
    const still = 1 - clamp(sp), breathe = Math.sin(t * (2.2 + C.happy * 6)) * still, tau = Math.PI * 2, ph = this.phase * tau;
    const head = Math.max(C.sniff, C.drink), low = head * (1 - run);

    const body = B.body;
    const bob = Math.abs(Math.sin(ph)) * .016 * amp * 2 * (1 - run) + run * Math.sin(ph + 1) * .035;
    body.position.copy(R.body); body.position.y += bob + breathe * .002 - low * .055 - C.sit * .155; body.position.z -= C.sit * .03;
    body.rotation.set(run * Math.sin(ph + .4) * .13 + low * .1 - C.sit * .62 + C.bark * -.06, C.turn * .06, Math.sin(ph) * .035 * amp - C.turn * .05 * (.4 + run) - C.lift * .13 + Math.sin(t * 38) * .3 * C.shake);
    B.hips.rotation.set(run * Math.sin(ph + 2.4) * .16 - breathe * .005, -C.turn * .16 + Math.sin(ph) * .05 * amp + Math.sin(t * 13) * .1 * C.wag * still, 0);
    B.chest.rotation.set(-run * Math.sin(ph + 2.4) * .1 + breathe * .008, C.turn * .2, Math.sin(t * 38 + .6) * .22 * C.shake);
    B.neck.rotation.set(low * 1.36 + run * .22 - run * Math.sin(ph + .4) * .1 + Math.sin(ph * 2) * .03 * amp + C.sit * .42 + C.drink * .06 - C.bark * .25, C.turn * .28 + C.lookX * .45 + low * Math.sin(t * 2.1) * .22 * (1 - C.drink), 0);
    B.head.rotation.set(low * .12 - run * .12 + C.sit * .16 - C.lookY * .4 + C.sniff * Math.sin(t * 17) * .035 + C.drink * Math.sin(t * 14) * .07 - C.bark * .3, C.turn * .2 + C.lookX * .5 + low * Math.sin(t * 2.1 + .7) * .12, Math.sin(t * .8) * .05 * still * (1 - low) + C.sit * .16 * Math.sin(t * 1.1) + Math.sin(t * 38 + 1.2) * .4 * C.shake);

    for (const n of ['L', 'R']) {
      const sd = n === 'L' ? 1 : -1;
      const g = (leg) => { const o = mix(OFF_TROT[leg + n], OFF_GALLOP[leg + n], run) * tau; return [Math.sin(ph + o), Math.max(0, -Math.cos(ph + o))]; };
      let [a, up] = g('f');
      const ups = -body.rotation.x;
      B['fu' + n].rotation.set(a * amp - run * .12 - up * amp * .3 + ups * (.9) + low * .24 - C.sit * .08, 0, sd * C.lift * -.0);
      B['fl' + n].rotation.set(up * amp * 1.9 - low * .3, 0, 0); B['fp' + n].rotation.set(up * amp * 1.1 - a * amp * .25 + low * .1, 0, 0);
      [a, up] = g('h');
      const lf = clamp(C.lift * sd);
      B['hu' + n].rotation.set(a * amp * .95 + run * .1 - up * amp * .25 + ups * .85 * (1 - C.sit) - C.sit * .55 + lf * .25, sd * lf * .35, sd * lf * 1.32 + sd * C.sit * .22 + C.lift * .13);
      B['hl' + n].rotation.set(up * amp * 1.1 + C.sit * .82 + lf * .3, 0, 0);
      B['hm' + n].rotation.set(-up * amp * .5 + a * amp * .2 + C.sit * .42 - lf * .35, 0, 0); B['hp' + n].rotation.set(up * amp * .8 - C.sit * .42, 0, 0);
      // ears: two-link springs, thrown about by the head
      const E = this.ear[n], tx = (B.neck.rotation.x + B.head.rotation.x + body.rotation.x) * -.85, vz = run * (.55 + Math.sin(ph * 1 + 1.5) * .45) + Math.abs(Math.sin(t * 38)) * C.shake * 1.7 + amp * .1 * Math.abs(Math.sin(ph));
      if (!this.breed.earUp) {
        const step = Math.min(dt, .033);
        E[1] += ((tx + run * .35 - E[0]) * 130 - E[1] * 11) * step; E[0] += E[1] * step;
        E[3] += ((vz - E[2]) * 150 - E[3] * 10) * step; E[2] += E[3] * step;
        B['ear' + n].rotation.set(clamp(E[0], -1.7, .8), 0, sd * clamp(E[2], -.05, 1.5));
        B['ear2' + n].rotation.set(clamp(E[1] * -.02, -.4, .4), 0, sd * clamp(E[3] * .05, -.3, .6));
      } else B['ear' + n].rotation.set(-run * .5 - C.happy * .2, 0, Math.sin(t * 2.3 + sd) * .04);
    }
    const w = Math.sin(t * (9 + C.wag * 9)) * (.12 + C.wag * .75), up = C.happy * .3 + C.wag * .15 - low * .1;
    B.tail1.rotation.set(up - run * .15 + C.sit * .3, w * .55, 0); B.tail2.rotation.set(up * .5, w * .6, 0); B.tail3.rotation.set(up * .3, w * .7, 0);

    if (C.arch > .01 || C.swipe > .01) { // back up, tail up, claws out
      const a = C.arch; body.position.y += a * .035; B.chest.rotation.x += a * .5; B.hips.rotation.x -= a * .5; B.neck.rotation.x -= a * .55; B.head.rotation.x += a * .1; B.tail1.rotation.x += a * .5; B.tail2.rotation.x += a * .25;
      for (const n of ['L', 'R']) { B['fu' + n].rotation.x -= a * .5; B['hu' + n].rotation.x += a * .5; } B.fuR.rotation.x -= C.swipe * 1.9; B.flR.rotation.x += C.swipe * .5; B.fuR.rotation.z -= C.swipe * .3; body.rotation.x -= C.swipe * .25;
    }
    this.blink -= dt; if (this.blink < -.14) this.blink = 1.5 + Math.random() * 4;
    const shut = this.blink < 0 ? 1 : C.happy * .42 + low * .3;
    this.lids.forEach(l => { l.rotation.x = mix(-.42 + this.breed.droop * .06 - (this.breed.sweet ? .4 : 0), .95, shut); });
    const pant = clamp(run + C.happy * (this.breed.cat ? 0 : .9) + C.drink); this.tongue.visible = pant > .15;
    this.tongue.scale.z = .02 + .022 * pant; this.tongue.rotation.x = .85 + Math.sin(t * 15) * .12;
    this.shared.wind.value.set(Math.sin(t * 2) * .12, -.1, -run * .9);
  }
}
