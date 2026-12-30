// Bobby was here: the evening round.
import * as THREE from 'three';
import { Dog } from './dog.js';
import { buildWorld, U, HALF, ringPoint } from './world.js';
import * as snd from './audio.js';
import { L as tr, speak, language, missing } from './text.js';

const $ = i => document.getElementById(i), V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), C = h => new THREE.Color(h);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t, ease = (r, dt) => 1 - Math.exp(-r * dt), rand = (a, b) => a + Math.random() * (b - a), any = a => a[Math.random() * a.length | 0];
const angDiff = (a, b) => { let d = (a - b) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };
const smooth = THREE.MathUtils.smoothstep;
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- the week ---------- */

const SKY = {
  gold: { a: { top: '#3f7fd0', low: '#ffd3a0', sun: '#ffc489', cl: '#ffe6d0', el: .42, I: 4.2, h: 1.5 }, b: { top: '#1b2750', low: '#e8794a', sun: '#ff6a2e', cl: '#d8697a', el: .03, I: 1.1, h: .8 }, fog: .005, cover: .42 },
  rose: { a: { top: '#5f8fc9', low: '#ffd9c4', sun: '#ffd0a8', cl: '#fff0ea', el: .5, I: 4, h: 1.6 }, b: { top: '#2a2354', low: '#ef7f8e', sun: '#ff5f5a', cl: '#c9608c', el: .03, I: 1, h: .8 }, fog: .005, cover: .66 },
  rain: { a: { top: '#5d6c7a', low: '#a9b4b8', sun: '#cfd6d8', cl: '#aab4ba', el: .7, I: 1.6, h: 2.9 }, b: { top: '#161e2b', low: '#3d4b5c', sun: '#6d7f92', cl: '#465262', el: .5, I: .5, h: 1.6 }, fog: .016, cover: 1.15 },
  fog: { a: { top: '#a9b6bb', low: '#ccd3d2', sun: '#fff2dc', cl: '#d9dedd', el: .4, I: 1.6, h: 2.1 }, b: { top: '#27313f', low: '#5b6877', sun: '#a0a8b5', cl: '#667382', el: .2, I: .5, h: 1.4 }, fog: .038, cover: .9 },
  snow: { a: { top: '#6f93bd', low: '#f3dfdc', sun: '#ffe0c0', cl: '#f4eef0', el: .4, I: 2.6, h: 1.7 }, b: { top: '#141b3c', low: '#5a6699', sun: '#8a93d0', cl: '#525c8c', el: .15, I: .7, h: 1.3 }, fog: .012, cover: .85 },
};
const DAYS = [
  { name: 'Monday', sub: 'Clear evening', n: 5, time: 150, ladies: ['poodle'], sky: 'gold', text: ['Five messages came in today, and every one of them needs an answer. When you are done, run home: dinner is in the bowl outside the red house where you start. Do not be late, or the other dogs will eat it.', 'Hold Space to put your nose down and follow the golden scent. Hold E at the post, and let go in the pale part of the ring for a perfect aim.', 'And watch your snout. The Evil Cat from no. 4 is out. Bark and keep barking (B), or lift your leg at it (E), as long as there is something left in the tank.', 'The grey cat with the white chest is only Mons. He is in love with you, and you do want to say hi. But he will talk until somebody else has eaten your dinner, so keep away.'] },
  { name: 'Tuesday', sub: 'Pink clouds', n: 6, time: 160, ladies: ['poodle', 'dachs'], sky: 'rose', text: ['Frida the dachshund is out as well. She is small, she is patient, and she will follow you.', 'Keep your distance or run. If your knees go soft, tap left and right to shake it off.'] },
  { name: 'Wednesday', sub: 'Rain', n: 6, time: 165, ladies: ['setter', 'dachs'], sky: 'rain', wet: 1, text: ['Rain washes the scent away, so trails fade quickly.', 'Ronja the setter loves this weather. She is faster than she looks, and she looks fast.'] },
  { name: 'Thursday', sub: 'Fog, and Tyson', n: 7, time: 190, ladies: ['samoyed', 'poodle'], rival: 1, sky: 'fog', text: ['Tyson from number 9 has been let out. He writes over your messages.', 'Press B to bark him off. The ladies will hear it too, so choose your moment.'] },
  { name: 'Friday', sub: 'First snow', n: 8, time: 215, ladies: ['samoyed', 'setter', 'dachs', 'poodle'], rival: 1, sky: 'snow', snow: 1, text: ['Fresh snow. No dog has ever been given a cleaner sheet of paper.', 'Everybody is out tonight. Write your name while it lasts.'] },
  { name: 'Weekend', sub: 'No clock', n: 99, time: Infinity, ladies: ['poodle', 'samoyed', 'dachs'], sky: 'gold', free: 1, text: ['No clock and no dinner bell. Every tree and lamp post in the neighbourhood is yours to sign.', 'See how many you can light before you want your basket.'] },
];
const LADY = {
  poodle: { name: 'Fifi', line: 'Straight from the hairdresser, and she knows you noticed', walk: 1.25, chase: 2, range: 8, pull: .3 },
  dachs: { name: 'Frida', line: 'Just happens to be going your way. Again', walk: 1.2, chase: 2.6, range: 10, pull: .24 },
  setter: { name: 'Ronja', line: 'Wind in her feathers, mud on her knees', walk: 2.6, chase: 3.9, range: 8, pull: .3 },
  samoyed: { name: 'Snøfrid', line: 'Mostly cloud', walk: 1.2, chase: 2, range: 9.5, pull: .36 },
};
const MAIL = [
  ['Rolf, boxer, no. 7', 'My lamp post. Has been since they put the kerb in.'], ['Kompis, labrador', 'HI! HI! HI!'], ['Kompis, labrador', 'Forgot to say: HI!'],
  ['Pølsa, dachshund', 'This is as high as I go. Do not make it a thing.'], ['Sir Winston, pug', 'Walked eleven metres today. Personal best.'], ['Odin, elkhound', 'Smelled a moose in 2019. Still thinking about it.'],
  ['Balder, retriever', 'Vet on Thursday. If I am not back, my stick is under the trampoline.'], ['Unsigned', 'Whoever got the salmon behind no. 12: was there any left?'], ['The cat at no. 4', 'You did not smell this. I was never here.'],
  ['Tyson, terrier', 'I will fight this post. I will fight the light in it.'], ['Greta, great dane', 'Sorry about the height.'], ['Buster, no. 11', 'The robot mower started it.'],
  ['Trym, collie', 'Counted everyone on the street. One short. Who is missing?'], ['Nansen, husky', 'It is far too warm. Wake me in January.'], ['Pontus, beagle', 'The kiosk drops things at closing time. You did not hear it from me.'],
  ['Fant, mongrel', 'The postman came back. I had already told him.'], ['Lord Byron, whippet', 'They have put me in a jumper. Tell no one.'], ['Bamse, newfoundland', 'I drank the pond. It came back.'],
  ['Rolf, boxer, no. 7', 'Somebody has written on my lamp post. I have written back.'], ['Ludo, shih tzu', 'New haircut. I can see! Everything is enormous.'], ['Tara, sheepdog', 'The ducks are now in order of size. You are welcome.'],
  ['Kompis, labrador', 'I found a ball! Then I lost it. Then I found it!'], ['Unsigned', 'He says "just five minutes" but he is talking to Hansen. Send help.'], ['Pontus, beagle', 'Third bin from the left. That is all I will say.'],
  ['Odin, elkhound', 'Update on the moose: no update.'], ['Sir Winston, pug', 'Was carried home. Magnificent.'],
  ['Mons, cat', 'Dear Bobby, I could not reach. I have sat here for a bit instead.'], ['Mons, cat', 'Ladies\' meeting on Tuesday. Fifi says I am not on the list. I think it is a mistake.'],
];
const REPLY = ['Bobby was here.', 'Noted. Signed, Bobby.', 'Mine now. Warm regards, Bobby.', 'Read and understood. Bobby.', 'Bobby was here, and here, and a bit on the kerb.', 'Counter-offer: no. Bobby.', 'See above. Bobby.', 'Seconded. Bobby.'];

/* ---------- renderer and lens ---------- */

const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.02;
document.body.prepend(renderer.domElement); renderer.domElement.tabIndex = 0;
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(52, 1, .08, 2400); scene.fog = new THREE.FogExp2('#fff', .005);
const hemi = new THREE.HemisphereLight('#fff', '#8a7050', 1.4), sun = new THREE.DirectionalLight('#fff', 4); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, near: 1, far: 130 }); sun.shadow.normalBias = .045; sun.shadow.bias = -.0004; scene.add(hemi, sun, sun.target);

const RT = new THREE.WebGLRenderTarget(8, 8, { type: THREE.HalfFloatType, samples: 4, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
const lens = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { t: { value: RT.texture }, uSniff: { value: 0 }, uLove: { value: 0 }, uFade: { value: 1 }, uT: U.time, uA: { value: 1 } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader: `uniform sampler2D t;uniform float uSniff,uLove,uFade,uT,uA;varying vec2 u;
  vec3 gl(float l){vec2 e=exp2(l)/vec2(textureSize(t,0))*.75;vec3 s=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,i%2==0?-1.:1.)*e;s+=max(textureLod(t,u+o,l).rgb-.95,0.);}return s*.25;}
  void main(){vec2 c=u-.5;float r=length(c*vec2(uA>1.?1.1:.8,1.));vec2 p=u+c*uLove*.02*sin(uT*3.)*r;
  vec4 K=texture2D(t,p);vec3 k=K.rgb;vec3 b=gl(2.)+gl(3.)+gl(4.)+gl(5.)+gl(6.);k+=b*(.2+uSniff*.12);
  float L=dot(k,vec3(.3,.59,.11)),hot=clamp((K.a-1.)*3.5,0.,1.);
  vec3 nose=mix(vec3(L)*vec3(.55,.8,1.25),vec3(k.r*.5+k.g*.5,k.r*.45+k.g*.5,k.b),.35)*(.95-.55*smoothstep(.2,.75,r));
  k=mix(k,mix(nose,k,hot),uSniff);
  k=mix(k,vec3(1.,.36,.55)*(L*.8+.32),uLove*smoothstep(.2,.8,r)*.75);
  k*=1.-smoothstep(.38,.95,r)*.42;k*=uFade;gl_FragColor=vec4(k,1.);
  #include <tonemapping_fragment>
  gl_FragColor.rgb=mix(gl_FragColor.rgb,smoothstep(0.,1.,gl_FragColor.rgb),.16);
  #include <colorspace_fragment>
  }` });
const fsq = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), lens); fsq.frustumCulled = false; const fscene = new THREE.Scene(); fscene.add(fsq); const fcam = new THREE.Camera();
let quality = 1, auto = 1;
function size() {
  const w = innerWidth || 800, h = innerHeight || 600, pr = Math.min(devicePixelRatio || 1, 1.75) * quality;
  renderer.setPixelRatio(pr); renderer.setSize(w, h, false); RT.setSize(Math.max(8, w * pr | 0), Math.max(8, h * pr | 0)); cam.aspect = w / h; cam.updateProjectionMatrix(); lens.uniforms.uA.value = w / h;
}
addEventListener('resize', size);

/* ---------- little floating things: scent, drops, hearts, flakes ---------- */

class Motes {
  constructor(n, blending) {
    this.n = n; this.i = 0; const g = this.g = new THREE.BufferGeometry(); this.a = {};
    for (const [k, s] of [['position', 3], ['vel', 3], ['dat', 4], ['col', 4]]) { const b = new THREE.BufferAttribute(new Float32Array(n * s), s); b.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, this.a[k] = b); }
    for (let i = 0; i < n; i++) this.a.dat.setXYZW(i, -99, 1, 0, 0);
    this.m = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending, uniforms: { uT: U.time, uP: { value: 700 } }, vertexShader: `attribute vec3 vel;attribute vec4 dat;attribute vec4 col;uniform float uT,uP;varying vec4 vC;varying float vA,vR;
      void main(){float a=(uT-dat.x)/dat.y;vA=a;vC=col;vec3 p=position;float t=uT-dat.x;vR=dat.x*7.;if(a<0.||a>1.){gl_Position=vec4(9.,9.,9.,1.);gl_PointSize=0.;return;}
      p+=vel*t;p.y+=dat.w*t*t*.5;if(col.a<.5)p+=vec3(sin(t*1.7+position.x*9.),sin(t*1.3+position.z*7.)*.5,cos(t*1.5+position.z*8.))*.09*t;p.y=max(p.y,.012);
      vec4 m=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=min(dat.z*uP/-m.z*(col.a<.5?.55+a*.9:1.),120.);if(col.a<.5)vC.rgb*=smoothstep(.5,1.6,-m.z);}`,
      fragmentShader: `varying vec4 vC;varying float vA,vR;void main(){vec2 p=gl_PointCoord*2.-1.;float k=0.;vec3 c=vC.rgb;
      if(vC.a<.5){float r=length(p);k=pow(max(0.,1.-r),1.8)*sin(3.14*min(1.,vA*1.02))*.8;}
      else if(vC.a<1.5){p.y=-p.y;p*=1.25;p.y+=.12;float h=p.x*p.x+p.y*p.y-.55;k=step(h*h*h-p.x*p.x*p.y*p.y*p.y*1.6,0.)*smoothstep(1.,.75,vA);c*=1.1-.35*length(p-vec2(-.3,.35));}
      else if(vC.a<2.5){float r=length(p);k=smoothstep(1.,.7,r);c*=.75+.7*smoothstep(.6,.0,length(p-vec2(-.25,-.3)));}
      else{float s=sin(vR+vA*14.),q=cos(vR+vA*14.);p=mat2(q,-s,s,q)*p;p.y*=1.7+sin(vA*20.+vR);k=step(length(p),.8);k*=smoothstep(1.,.85,vA);}
      if(k<.01)discard;gl_FragColor=vec4(c,k);}` }));
    this.m.frustumCulled = false; scene.add(this.m);
  }
  add(p, v, life, sz, grav, c, type) { const i = this.i = (this.i + 1) % this.n, A = this.a; A.position.setXYZ(i, p.x, p.y, p.z); A.vel.setXYZ(i, v.x, v.y, v.z); A.dat.setXYZW(i, U.time.value, life, sz, grav); A.col.setXYZW(i, c.r, c.g, c.b, type); this.dirty = 1; }
  flush() { if (this.dirty) for (const k in this.a) this.a[k].needsUpdate = true; this.dirty = 0; this.m.material.uniforms.uP.value = RT.height / (2 * Math.tan(cam.fov * Math.PI / 360)); }
}
const COL = { trail: C('#ff9408').multiplyScalar(1.7), food: C('#ff4a1a').multiplyScalar(1.7), lady: C('#ff2f86').multiplyScalar(1.7), heart: C('#ff5f93'), pee: C('#ffd21f'), fluff: C('#3a3431'), gold: C('#f3b41c'), water: C('#cfe9f5') };

/* ---------- boot ---------- */

let W, glow, bits, bobby, girls = {}, tyson, cat, mons, prints, falling, sausages = [], G = { mode: 'load', day: 0 }, NAV;
const save = (() => { try { return JSON.parse(localStorage.getItem('bobby-was-here')) || {}; } catch { return {}; } })(); save.open ??= 0; save.paws ??= {};
const store = () => { try { localStorage.setItem('bobby-was-here', JSON.stringify(save)); } catch { /* private window */ } };
const wait = (p, txt, done) => { $('bar').firstChild.style.width = p + '%'; if (txt) $('ltext').textContent = done ? txt : tr(txt); return new Promise(r => setTimeout(r, 30)); };

speak();
(async () => {
  size(); await Promise.race([document.fonts?.ready.then(() => Promise.all([document.fonts.load('700 40px Overpass'), document.fonts.load('800 40px Grandstander'), document.fonts.load('40px Knewave')])), new Promise(r => setTimeout(r, 2500))]).catch(() => { });
  await wait(12, 'Brushing Bobby'); bobby = actor('bobby');
  await wait(38, 'Painting the houses'); W = buildWorld(scene, renderer); nav();
  let k = 55; for (const b of ['poodle', 'dachs', 'setter', 'samoyed']) { await wait(k += 7, tr('{0} is getting ready', LADY[b].name), 1); girls[b] = actor(b); }
  await wait(90, 'Tyson is barking at the door'); tyson = actor('terrier'); await wait(93, 'The cat is sharpening something'); cat = actor('cat'); await wait(95, 'Mons is choosing a collar'); mons = actor('tomcat');
  glow = new Motes(900, THREE.AdditiveBlending); bits = new Motes(900, THREE.NormalBlending); pawPrints(); weatherFall(); makeSausages(); makeDinner(); marks();
  await wait(96, 'Finding the lead'); title(); renderer.compile(scene, cam); await wait(100); $('load').classList.remove('on'); last = performance.now(); requestAnimationFrame(loop);
})();

function actor(breed) {
  const d = new Dog(breed), a = { dog: d, breed, x: 0, z: 0, h: 0, sp: 0, turn: 0, st: {}, path: [], steps: 0, r: .3 * d.breed.scale };
  scene.add(d.group); d.group.visible = false; a.v = V(); return a;
}

/* ---------- finding the way ---------- */

const NX = 213, NZ = 165, cx = x => clamp(Math.round((x + 53) * 2), 0, NX - 1), cz = z => clamp(Math.round((z + 44) * 2), 0, NZ - 1), wx = i => i / 2 - 53, wz = j => j / 2 - 44, cid = (x, z) => cx(x) + cz(z) * NX;
const blocked = (x, z, r) => { if (Math.abs(x) > HALF.x || z < HALF.z0 || z > HALF.z1) return true; for (const s of W.solids) if (x > s.x0 - r && x < s.x1 + r && z > s.z0 - r && z < s.z1 + r) return true; for (const s of W.rounds) if (Math.hypot(x - s.x, z - s.z) < s.r + r) return true; return false; };
function nav() {
  NAV = new Uint8Array(NX * NZ); for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) NAV[i + j * NX] = blocked(wx(i), wz(j), .29) ? 1 : 0;
  const f = flood([{ x: -20, z: -20 }]); W.spots = W.spots.filter(s => { let ok = 0; for (let a = 0; a < 8; a++) { const x = s.x + Math.cos(a * .785) * 1.1, z = s.z + Math.sin(a * .785) * 1.1; if (!blocked(x, z, .28) && f[cid(x, z)] < 9e3) ok++; } s.open = ok; return ok >= 3 && Math.abs(s.x) < 51; });
}
const open = (x0, z0, x1, z1) => { for (let i = 1; i < 12; i++) { const x = mix(x0, x1, i / 12), z = mix(z0, z1, i / 12); for (const s of W.solids) if (x > s.x0 && x < s.x1 && z > s.z0 && z < s.z1) return false; } return true; };
const D8 = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
function flood(goals) { // steps to the nearest goal, from everywhere
  const f = new Float32Array(NX * NZ).fill(1e4); let q = []; for (const g of goals) for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) { const x = cx(g.x) + i, z = cz(g.z) + j, k = x + z * NX, c = Math.hypot(i, j); if (c < 3.2 && x >= 0 && z >= 0 && x < NX && z < NZ && !NAV[k] && f[k] > c && open(wx(x), wz(z), g.x, g.z)) { f[k] = c; q.push(k); } }
  while (q.length) { const n = []; for (const k of q) { const x = k % NX, z = k / NX | 0; for (const [i, j] of D8) { const X = x + i, Z = z + j; if (X < 0 || Z < 0 || X >= NX || Z >= NZ) continue; const m = X + Z * NX; if (NAV[m] || (i && j && (NAV[x + i + z * NX] || NAV[x + (z + j) * NX]))) continue; const c = f[k] + (i && j ? 1.414 : 1); if (c < f[m] - .01) { f[m] = c; n.push(m); } } } q = n; }
  return f;
}
function route(f, x, z, max = 500) {
  let i = cx(x), j = cz(z); const p = []; if (NAV[i + j * NX]) { let b = 1e9, I = i, J = j; for (let a = -3; a <= 3; a++) for (let c = -3; c <= 3; c++) { const k = clamp(i + a, 0, NX - 1) + clamp(j + c, 0, NZ - 1) * NX; if (!NAV[k] && f[k] < 9e3 && Math.hypot(a, c) < b) { b = Math.hypot(a, c); I = k % NX; J = k / NX | 0; } } i = I; j = J; }
  for (let s = 0; s < max; s++) { p.push([wx(i), wz(j)]); let b = f[i + j * NX], B = null; for (const [a, c] of D8) { const X = i + a, Z = j + c; if (X < 0 || Z < 0 || X >= NX || Z >= NZ || NAV[X + Z * NX]) continue; if (a && c && (NAV[i + a + j * NX] || NAV[i + (j + c) * NX])) continue; if (f[X + Z * NX] < b - .01) { b = f[X + Z * NX]; B = [X, Z]; } } if (!B) break; [i, j] = B; }
  return p;
}
const clear = (x0, z0, x1, z1, tall) => { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.ceil(L / .4); for (let i = 1; i < n; i++) { const x = mix(x0, x1, i / n), z = mix(z0, z1, i / n); for (const s of W.solids) if ((!tall || s.tall) && x > s.x0 - (tall ? 0 : .25) && x < s.x1 + (tall ? 0 : .25) && z > s.z0 - (tall ? 0 : .25) && z < s.z1 + (tall ? 0 : .25)) return false; if (!tall) for (const s of W.rounds) if (Math.hypot(x - s.x, z - s.z) < s.r + .25) return false; } return true; };
const freeSpot = (min = 0, fx = 0, fz = 0) => { for (let i = 0; i < 400; i++) { const x = Math.round(rand(-50, 50)), z = Math.round(rand(-32, 36)); if (!NAV[cid(x, z)] && Math.hypot(x - fx, z - fz) > min && reach[cid(x, z)] < 9e3) return { x, z }; } return { x: 0, z: 20 }; };
let reach;

function push(a, r) { // keep out of houses, posts and the fjord
  for (let k = 0; k < 2; k++) {
    for (const s of W.solids) { const px = clamp(a.x, s.x0, s.x1), pz = clamp(a.z, s.z0, s.z1); let dx = a.x - px, dz = a.z - pz, d = Math.hypot(dx, dz); if (d >= r) continue; if (d < 1e-5) { const o = [[a.x - s.x0, -1, 0], [s.x1 - a.x, 1, 0], [a.z - s.z0, 0, -1], [s.z1 - a.z, 0, 1]].sort((p, q) => p[0] - q[0])[0]; a.x += o[1] * (o[0] + r); a.z += o[2] * (o[0] + r); } else { a.x = px + dx / d * r; a.z = pz + dz / d * r; } }
    for (const s of W.rounds) { const dx = a.x - s.x, dz = a.z - s.z, d = Math.hypot(dx, dz) || 1e-4, R = s.r + r; if (d < R) { a.x = s.x + dx / d * R; a.z = s.z + dz / d * R; } }
  }
  a.x = clamp(a.x, -HALF.x, HALF.x); a.z = clamp(a.z, HALF.z0, HALF.z1);
}

/* ---------- things on the ground ---------- */

const tex = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
function pawPrints() {
  const t = tex(64, 64, g => { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(32, 42, 13, 11, 0, 0, 7); g.fill(); for (const [x, y] of [[14, 27], [25, 15], [39, 15], [50, 27]]) { g.beginPath(); g.ellipse(x, y, 5.5, 7.5, 0, 0, 7); g.fill(); } });
  const m = new THREE.InstancedMesh(new THREE.PlaneGeometry(.085, .085).rotateX(-Math.PI / 2).rotateY(Math.PI), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, opacity: .3, color: '#33404f', polygonOffset: true, polygonOffsetFactor: -2 }), 360);
  m.frustumCulled = false; m.count = 0; let i = 0; const M = new THREE.Matrix4(); scene.add(m);
  prints = { m, add(x, z, h) { M.makeRotationY(h).setPosition(x, .014, z); m.setMatrixAt(i % 360, M); i++; m.count = Math.min(360, i); m.instanceMatrix.needsUpdate = true; }, clear() { i = 0; m.count = 0; } };
}
let signs = [];
function marks() { // what Bobby leaves behind: a puddle, or on snow, his name
  const puddle = tex(128, 128, g => { g.fillStyle = '#fff'; g.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * 6.283, r = 40 + Math.sin(a * 3) * 9 + Math.sin(a * 5 + 1) * 6; g.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } g.fill(); g.beginPath(); g.ellipse(112, 40, 7, 5, 0, 0, 7); g.fill(); });
  const name = tex(512, 200, g => { g.font = '130px Knewave, cursive'; g.textAlign = 'center'; g.fillStyle = 'rgba(255,255,255,.35)'; g.filter = 'blur(7px)'; g.fillText('Bobby', 256, 140); g.filter = 'none'; g.fillStyle = '#fff'; g.fillText('Bobby', 256, 140); });
  marks.make = (s, side) => {
    const snow = U.snow.value > .5, m = new THREE.Mesh(new THREE.PlaneGeometry(snow ? 1.7 : 1, snow ? .66 : 1).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ map: snow ? name : puddle, color: snow ? '#f2bd00' : '#b98a1c', emissive: snow ? '#6b4a00' : '#000', transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 }));
    const dx = side.x, dz = side.z; m.position.set(s.x + dx * (s.r + (snow ? .55 : .28)), .02, s.z + dz * (s.r + (snow ? .55 : .28))); m.rotation.y = snow ? Math.atan2(dx, dz) : Math.random() * 6; m.scale.setScalar(.2); m.receiveShadow = true; scene.add(m); signs.push(m); return m;
  };
}
function makeSausages() {
  const c = new THREE.CatmullRomCurve3([V(-.19, .03, 0), V(-.1, 0, 0), V(.1, 0, 0), V(.19, .03, 0)]), S = new THREE.MeshStandardMaterial({ color: '#b8432a', roughness: .3 }), L = new THREE.MeshLambertMaterial({ color: '#ecd6a4', side: 2 });
  for (let i = 0; i < 3; i++) { const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.TubeGeometry(c, 16, .036, 10), S)); for (const k of [-.19, .19]) { const e = new THREE.Mesh(new THREE.SphereGeometry(.036, 10, 8), S); e.position.set(k, .03, 0); g.add(e); }
    const w = new THREE.Mesh(new THREE.CylinderGeometry(.062, .062, .24, 18, 1, true, 1.9, 5.2).rotateZ(Math.PI / 2), L); w.position.y = -.005; g.add(w); const mu = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([-3, -2, -1, 0, 1, 2, 3].map(q => V(q * .05, .038 + Math.abs(q) * .003, (q % 2 ? .012 : -.012)))), 30, .008, 6), new THREE.MeshStandardMaterial({ color: '#f2b81d', roughness: .4 })); g.add(mu); g.traverse(o => { o.castShadow = true; }); g.visible = false; scene.add(g); sausages.push({ g, x: 0, z: 0, on: 0 }); }
}
let dinner;
function makeDinner() { // the bowl outside Bobby's house
  const g = dinner = new THREE.Group(), mat = (c, r = .5) => new THREE.MeshStandardMaterial({ color: c, roughness: r }), add = (geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  const mat2 = add(new THREE.BoxGeometry(.95, .02, .62), mat('#7a3f1d', .9), 0, .012, 0); mat2.castShadow = false; add(new THREE.CylinderGeometry(.2, .26, .15, 28), mat('#ffd42a', .35), 0, .095, 0); const food = mat('#8a4b25', .8), bits = []; add(new THREE.CircleGeometry(.175, 28).rotateX(-Math.PI / 2), mat('#a8801a', .6), 0, .172, 0);
  for (let i = 0; i < 46; i++) { const a = i * 2.4, r = .025 * Math.sqrt(i); bits.push(add(new THREE.SphereGeometry(.03, 7, 5), food, Math.cos(a) * r, .2 - r * r * 1.6, Math.sin(a) * r)); }
  const s = add(new THREE.CapsuleGeometry(.034, .2, 5, 12), mat('#b8432a', .3), 0, .25, 0); s.rotation.set(0, .5, 1.45); g.position.set(W.home.x, 0, W.home.z); scene.add(g);
  g.level = v => { s.visible = v > .85; bits.forEach((b, i) => { b.visible = i >= (1 - v) * 46; }); }; // how much is left, eaten from the top
}
function goHome() { // everything is answered: now the only thing that matters
  G.homing = 1; G.doneAt = G.left; if (!G.feast) G.left = Math.max(G.left, 35); G.trail = null; toast('All answered!', 'Now run home. Dinner is in the bowl outside your house');
  if (tyson.mode === 'go' || tyson.mode === 'write') { tyson.mode = 'idle'; tyson.t = 5; }
  if (cat.mode !== 'away') { cat.mode = 'flee'; cat.t = 8; const q = freeSpot(26, bobby.x, bobby.z); cat.path = route(flood([q]), cat.x, cat.z).slice(1); }
}
function homing(dt) {
  if (Math.random() < dt * 22) { p1.set(W.home.x + rand(-.25, .25), rand(.2, .5), W.home.z + rand(-.25, .25)); glow.add(p1, V(0, rand(.5, 1.1), 0), 2.6, .28, 0, COL.food, 0); }
  if (G.over || G.smit || G.mark || G.spray) return; if (G.sniff < .5) sniffing(dt, 1);
  if (Math.hypot(W.home.x - bobby.x, W.home.z - bobby.z) < (G.raid.length ? 1.35 : .95)) { for (const a of G.raid) shoo(a); G.over = 1.9; G.fed = 1; snd.play('eat'); toast('Dinner!'); }
}

// Nobody lets a full bowl go to waste. When the evening is nearly over the other dogs gather round it,
// when the clock runs out they start eating, and when the bowl is empty the day is lost.
const names = l => l.map(a => a === tyson ? 'Tyson' : LADY[a.breed].name).reduce((s, n, i) => s + (i < l.length - 1 ? ', ' : ` ${tr('and')} `) + n);
function startRaid() {
  const near = [...G.girls].sort((p, q) => Math.hypot(p.x - W.home.x, p.z - W.home.z) - Math.hypot(q.x - W.home.x, q.z - W.home.z));
  G.raid = [...(G.D.rival ? [tyson] : []), ...near].slice(0, [1, 2, 2, 2, 3][G.day]);
  G.raid.forEach((a, i) => { const path = route(flood([W.home]), a.x, a.z).slice(1); Object.assign(a, { raid: 1, mode: 'walk', path, rp: 2, flee: 0, near: 0, at: 0, ate: 0, slot: [1.5, -1.5, 2.9][i], pace: clamp(path.length * .58 / 20, 2.4, 6) }); });
}
function shoo(a) { a.at = a.near = 0; a.flee = 3; a.path = route(flood([freeSpot(16, W.home.x, W.home.z)]), a.x, a.z).slice(1); }
function raid(dt) {
  let n = 0;
  for (const a of G.raid) {
    if (G.smit?.g === a) continue; const dx = W.home.x - a.x, dz = W.home.z - a.z, d = Math.hypot(dx, dz), R = .62 * a.dog.breed.scale * Math.max(1, a.dog.breed.len);
    if (a.flee > 0) { a.flee -= dt; a.st = {}; follow(a, 5.4, dt); if (a.flee <= 0) { a.path = []; a.rp = 0; a.pace = 3.2; } continue; }
    if (a.at) { go(a, 0, Math.atan2(dx, dz), dt); if (G.feast) { n++; a.ate = 1; a.st = { drink: 1, wag: 1 }; } else a.st = { sit: 1, wag: .8, happy: .6, lookY: -.3 }; continue; }
    const ex = W.home.x + Math.sin(a.slot) * R - a.x, ez = W.home.z + Math.cos(a.slot) * R - a.z, e = Math.hypot(ex, ez); a.st = { wag: .6, happy: .4 };
    if (d < 1.7) a.near += dt; if (e < .25 || a.near > 3) { a.at = 1; continue; }
    if (d < 2.2 && clear(a.x, a.z, W.home.x, W.home.z)) go(a, Math.min(a.pace, .5 + e * 1.6), Math.atan2(ex, ez), dt);
    else if (!follow(a, a.pace, dt) && (a.rp -= dt) < 0) { a.rp = .8; a.path = route(flood([W.home]), a.x, a.z).slice(1); }
  }
  if (!n || G.over) return;
  if (!G.told) { G.told = 1; toast('Your dinner!', 'Somebody is eating it. Run home, and bark (B)!'); }
  G.food = Math.max(0, G.food - dt * n / (G.raid.length * 10)); dinner.level(G.food);
  if ((G.munch = (G.munch || 0) - dt) < 0) { G.munch = .7; if (Math.hypot(W.home.x - bobby.x, W.home.z - bobby.z) < 18) snd.play('eat'); }
}
function weatherFall() {
  const mk = (n, snow) => { const g = new THREE.BufferGeometry(), p = [], e = []; for (let i = 0; i < n; i++) { const a = [Math.random(), Math.random(), Math.random()]; p.push(...a); e.push(0); if (!snow) { p.push(...a); e.push(1); } } g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('e', new THREE.Float32BufferAttribute(e, 1));
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT: U.time, uC: { value: V() }, uL: U.skyLow, uP: { value: 700 } }, vertexShader: `attribute float e;uniform float uT,uP;uniform vec3 uC;varying float vA;void main(){vec3 B=vec3(${snow ? '22.,9.,22.' : '18.,9.,18.'});vec3 s=position*B;s.y-=uT*${snow ? '(.7+position.x*.5)' : '11.'};s.x+=${snow ? 'sin(uT*.8+position.z*20.)*.5' : '0.'};vec3 p=uC+mod(s-uC,B)-B*vec3(.5,.25,.5);p.y-=e*.32;p.x+=e*.02;vec4 m=viewMatrix*vec4(p,1.);vA=smoothstep(11.,3.,length(m.xyz));gl_Position=projectionMatrix*m;gl_PointSize=${snow ? '(.018+position.y*.022)*uP/-m.z' : '1.'};}`, fragmentShader: `varying float vA;uniform vec3 uL;void main(){${snow ? 'float r=length(gl_PointCoord*2.-1.);float a=smoothstep(1.,.3,r)*.9;' : 'float a=.3;'}gl_FragColor=vec4(uL*${snow ? '1.1+.15' : '1.1+.12'},a*vA);}` });
    const o = snow ? new THREE.Points(g, m) : new THREE.LineSegments(g, m); o.frustumCulled = false; o.visible = false; scene.add(o); return o; };
  falling = { rain: mk(2600, 0), snow: mk(2400, 1) };
}

/* ---------- light of the evening ---------- */

const c1 = C('#000'), c2 = C('#000'), lerpC = (o, a, b, t) => o.copy(c1.set(a)).lerp(c2.set(b), t);
function evening(day, t) {
  const S = SKY[day.sky], { a, b } = S, k = smooth(t, .08, 1); lerpC(U.skyTop.value, a.top, b.top, k); lerpC(U.skyLow.value, a.low, b.low, k); lerpC(U.cloud.value, a.cl, b.cl, k); lerpC(U.sunCol.value, a.sun, b.sun, Math.min(1, k * 1.3));
  const el = mix(a.el, b.el, Math.pow(t, .8)), I = mix(a.I, b.I, k); U.sunDir.value.set(-.78, el, .55).normalize(); U.cover.value = S.cover; U.night.value = smooth(t, .3, 1);
  sun.color.copy(U.sunCol.value); sun.intensity = I * smooth(el, -.02, .1); hemi.color.copy(U.skyTop.value).lerp(U.skyLow.value, .35).multiplyScalar(1.25); hemi.groundColor.set(day.snow ? '#a9b4c9' : '#8a7050').multiplyScalar(mix(.8, .4, k)); hemi.intensity = mix(a.h, b.h, k) * 1.6;
  scene.fog.color.copy(U.skyLow.value); scene.fog.density = S.fog; U.haze.value = clamp((S.fog - .005) * 90); U.wind.value = day.wet ? 1.7 : day.sky === 'fog' ? .25 : 1; renderer.toneMappingExposure = mix(1.02, 1.3, k);
  for (const d of [bobby, tyson, cat, mons, ...Object.values(girls)]) if (d) { d.dog.shared.rim.value.copy(U.sunCol.value).multiplyScalar(.55 * mix(1, .4, k)); d.dog.shared.wet.value = day.wet || 0; }
}

/* ---------- screens ---------- */

const show = id => { for (const s of ['title', 'card']) $(s).classList.toggle('on', s === id); $('hud').classList.toggle('on', !id); if (id) for (const i of ['tip', 'ring']) $(i).style.display = 'none'; };
const PAW = '<svg viewBox="0 0 64 64" class="CLS"><ellipse cx="32" cy="43" rx="15" ry="13"/><ellipse cx="13" cy="27" rx="6" ry="8.5"/><ellipse cx="25" cy="14" rx="6" ry="9"/><ellipse cx="40" cy="14" rx="6" ry="9"/><ellipse cx="52" cy="27" rx="6" ry="8.5"/></svg>';
function title() {
  G = { mode: 'title', day: Math.min(G.day || 0, 5), t: 0 }; if (save.open > 0 && save.open < 6 && !G.touched) G.day = Math.min(save.open, 5);
  stage(DAYS[G.day]); const s = W.spots.filter(q => q.type === 'lamp' && q.z > 34).sort((p, q) => Math.abs(p.x - 2) - Math.abs(q.x - 2))[0]; G.home = s;
  pose(s); evening(DAYS[G.day], .3); s.lit = 1; pickDays(); show('title'); snd.mood.playing = false; snd.mood.love = 0;
}
const pose = s => { bobby.x = s.x - 1; bobby.z = s.z + .35; bobby.h = -.3; Object.assign(cat, { x: s.x - .15, z: s.z - 1.95, h: -.4, sp: 0, turn: 0, st: { sit: 1, wag: .1, lookY: .05 } }); cat.dog.group.visible = true; };
function pickDays() {
  $('days').innerHTML = DAYS.map((d, i) => `<button data-d="${i}" class="${i === G.day ? 'sel' : ''}" ${i <= save.open || i === 5 ? '' : 'disabled'}>${tr(d.name)}<small>${i <= save.open || i === 5 ? tr(d.sub) + (save.paws[i] ? ', ' + tr('{0} of 3 paws', save.paws[i]) : '') : tr('Not yet')}</small></button>`).join('');
}
$('days').onclick = e => { const b = e.target.closest('button'); if (b && !b.disabled) chooseDay(+b.dataset.d); };
function chooseDay(i) { if (i > save.open && i !== 5) return; G.day = i; G.touched = 1; const h = G.home; stage(DAYS[i]); evening(DAYS[i], .3); h.lit = 1; pose(h); pickDays(); snd.play('tap'); }
$('go').onclick = () => { snd.start(); intro(); };
function intro() {
  const d = DAYS[G.day]; G.mode = 'intro'; $('sheet').innerHTML = `<h2>${tr(d.name)}</h2>${d.text.map(t => `<p>${tr(t)}</p>`).join('')}<button class="go" id="ok">${tr('Off we go')}</button>`; show('card'); $('ok').onclick = begin; snd.play('bark'); G.barkT = .5; focusGame();
}
$('lang').onclick = e => { const l = e.target.closest('button')?.dataset.l; if (!l || l === language()) return; speak(l); pickDays(); snd.play('tap'); };
const focusGame = () => { window.focus(); renderer.domElement.focus({ preventScroll: true }); };

function stage(day) { // set the scene for one evening
  W.resetLit(); for (const m of signs) { scene.remove(m); m.material.dispose(); m.geometry.dispose(); } signs = []; prints.clear(); dinner.level(1); for (const a of [...Object.values(girls), tyson]) a.raid = 0;
  U.snow.value = day.snow || 0; U.wet.value = day.wet || 0; falling.rain.visible = !!day.wet; falling.snow.visible = !!day.snow; prints.m.material.opacity = day.snow ? .5 : day.wet ? .22 : .1; snd.rain(day.wet || 0);
  for (const s of W.spots) { s.need = 0; s.found = 0; s.mail = null; } for (const g of Object.values(girls)) g.dog.group.visible = false; tyson.dog.group.visible = false; mons.dog.group.visible = false; cat.dog.group.visible = false; cat.mode = 'away'; bobby.dog.plaster.visible = false; for (const s of sausages) { s.on = 0; s.g.visible = false; } bobby.dog.group.visible = true;
  reach ||= flood([{ x: -20, z: -20 }]);
}
function begin() {
  const day = DAYS[G.day]; stage(day); const p = ringPoint(3, -4.3);
  G = { mode: 'play', day: G.day, D: day, left: day.time, bladder: 100, love: 0, sniff: 0, camYaw: Math.PI / 2, marks: 0, perfect: 0, swoons: 0, hellos: 0, tug: 0, extra: 0, safe: 4, brain: 0, trail: null, mailT: 0, t: 0, hint: 0, bark: 0, tyT: 9, shakeT: 0, raid: [], food: 1 };
  Object.assign(bobby, { x: -23.4, z: -19.6, h: Math.PI / 2, sp: 0 }); push(bobby, .28);
  // tonight's letters: spread out, a mix of posts and trees
  const pool = [...W.spots].filter(s => Math.hypot(s.x - bobby.x, s.z - bobby.z) > 5).sort(() => Math.random() - .5), pickd = [], letters = [...MAIL].sort(() => Math.random() - .5);
  if (!day.free) { for (let gap = 17; pickd.length < day.n; gap *= .8) for (const s of pool) { if (pickd.length >= day.n) break; if (pickd.includes(s) || pickd.some(q => Math.hypot(q.x - s.x, q.z - s.z) < gap)) continue; if (pickd.filter(q => q.type === s.type).length > day.n * .6) continue; pickd.push(s); } }
  else pickd.push(...W.spots); pickd.forEach((s, i) => { s.need = 1; s.mail = letters[i % letters.length]; }); G.need = pickd;
  day.ladies.forEach(b => { const g = girls[b], q = freeSpot(24, bobby.x, bobby.z); Object.assign(g, { x: q.x, z: q.z, h: 0, sp: 0, mode: 'walk', path: [], cool: 0, seen: 0, D: LADY[b] }); g.dog.group.visible = true; }); G.girls = day.ladies.map(b => girls[b]);
  if (day.rival) { const q = freeSpot(30, bobby.x, bobby.z); Object.assign(tyson, { x: q.x, z: q.z, h: 0, sp: 0, mode: 'idle', path: [], t: 6 }); tyson.dog.group.visible = true; }
  { const q = freeSpot(24, bobby.x, bobby.z); Object.assign(mons, { x: q.x, z: q.z, h: 0, sp: 0, mode: 'walk', path: [], cool: G.day ? 5 : 15, charmed: 0, idle: 0, met: 0, post: null }); mons.dog.group.visible = true; }
  Object.assign(cat, { mode: 'away', t: G.day ? 22 : 30, nerve: 1, path: [], sp: 0, met: 0 }); G.scratched = 0; G.sore = 0; G.spray = null;
  sausages.forEach((s, i) => { if (i < (G.day ? 3 : 2)) { const q = freeSpot(12, bobby.x, bobby.z); s.x = q.x + rand(-.2, .2); s.z = q.z + rand(-.2, .2); s.on = 1; s.g.visible = true; } });
  $('posts').innerHTML = day.free ? '' : pickd.map(s => s.type === 'lamp' ? '<svg viewBox="0 0 26 34"><path d="M8 3h10l2 10H6zM11.500 13h3v15h-3zM8 28h10v4H8z"/></svg>' : '<svg viewBox="0 0 26 34"><path d="M13 1C5 4 1 11 4 17c2 4 5 5 7.500 5v10h3V22c3 0 6-1 7.500-5C25 11 21 4 13 1z"/></svg>').join(''); $('clock').style.display = day.free ? 'none' : ''; hudPosts();
  camPos.set(bobby.x - 4, 1.6, bobby.z); $('mail').classList.remove('on'); show(null); snd.mood.playing = true; snd.play('whistle'); toast(day.name, day.free ? 'Mark whatever you like' : ['{0} messages to answer before dinner', day.n]); focusGame();
}
function hudPosts() { if (G.D.free) $('posts').innerHTML = `<b style="padding:2px 4px">${tr('{0} of {1} signed', G.marks, G.need.length)}</b>`; else { const n = G.need.filter(s => s.lit); [...$('posts').children].forEach((e, i) => e.setAttribute('class', G.need[i].lit ? 'y' : '')); G.done = n.length; } }
const say = a => Array.isArray(a) ? tr(...a) : tr(a); // plain text, or [text, value, value]
function toast(a, b = '') { const t = $('toast'); t.textContent = say(a); if (b) { const s = document.createElement('small'); s.textContent = say(b); t.append(s); } t.classList.remove('on'); void t.offsetWidth; t.classList.add('on'); }
function mail(who, txt, time = 5) { $('mail').children[0].textContent = say(who); $('mail').children[1].textContent = say(txt); $('mail').classList.add('on'); G.mailT = time; }

function finish(won) {
  G.mode = won ? 'won' : 'lost'; G.t = 0; snd.mood.playing = false; snd.mood.love = 0; snd.play(won ? 'win' : 'lost'); $('mail').classList.remove('on'); $('love').style.opacity = 0; show('card'); for (const i of ['tip', 'ring']) $(i).style.display = 'none';
  const d = G.D, early = (G.doneAt ?? G.left) / d.time; let paws = won ? 1 + (early > .4) + (G.swoons === 0 && !G.scratched) : 0, next = G.day + 1;
  if (won) { save.paws[G.day] = Math.max(save.paws[G.day] || 0, paws); save.open = Math.max(save.open, Math.min(next, 5)); store(); }
  const last = G.day === 4;
  const times = n => n > 1 ? tr('{0} times', n) : tr(n ? 'Once' : 'Not once'), row = (a, b) => `<li>${tr(a)}<b>${b}</b></li>`, open2 = G.need.length - G.done;
  const buttons = go => `<div class="two"><button class="go" id="ok">${tr(go)}</button><button class="txt" id="home">${tr('Back to the start')}</button></div>`;
  $('sheet').innerHTML = won ? `<h2>${tr(last ? 'The whole street' : any(['Good boy', 'Message sent', 'What a nose']))}</h2><div class="paws">${[1, 2, 3].map(i => PAW.replace('CLS', i <= paws ? 'y' : '')).join('')}</div>
    <p>${tr(last ? 'Five evenings, and there is not a post left in the neighbourhood that does not say Bobby. Dinner is served, and there is something extra in the bowl.' : 'Home before the bowl was empty. Every post says Bobby, and everybody will read it in the morning.')}</p>
    <ul>${row('Everything answered', tr('{0} of {1}', G.need.length, G.need.length))}${row('Home with daylight to spare', tr(early > .4 ? 'Yes' : 'Only just'))}${row('Went soft at the knees', times(G.swoons))}${row('Stopped to say hi to Mons', times(G.hellos))}${row('Scratched by the Evil Cat', times(G.scratched))}${row('Perfect aim', G.perfect)}</ul>${buttons(next > 4 ? 'Weekend stroll' : 'On to ' + DAYS[next].name)}`
    : `<h2>${tr('Somebody ate your dinner')}</h2><p>${tr('{0} licked the bowl clean.', names(G.raid.filter(a => a.ate)))} ${!open2 ? tr('Every message was answered, but you did not make it home to the bowl in time.') : open2 === 1 ? tr('The sun set with one message still unanswered.') : tr('The sun set with {0} messages still unanswered.', open2)} ${G.swoons > 1 ? tr('It may have something to do with the {0} times you stopped to gaze at someone.', G.swoons) : tr(G.swoons ? 'It may have something to do with the time you stopped to gaze at someone.' : G.hellos ? 'Mons sends his love. He thought it was a lovely evening.' : 'Follow the scent sooner, and run between the posts.')}</p>${buttons(`Try ${d.name} again`)}`;
  if (!won) { Object.assign(bobby, { x: W.home.x + .62, z: W.home.z + 1.05, h: -.35, sp: 0, turn: 0 }); push(bobby, .27); camPos.set(W.home.x, 1.5, W.home.z + 3.3); camAt.set(W.home.x, .4, W.home.z); } // home at last, to an empty bowl
  const D = G.day; $('ok').onclick = () => { G.day = won ? Math.min(D + 1, 5) : D; won ? intro() : begin(); }; $('home').onclick = () => title();
}
function pause() { if (G.mode === 'play') { G.mode = 'pause'; snd.mood.playing = false; $('sheet').innerHTML = `<h2>${tr('Sit. Stay.')}</h2><p>${tr('{0} is waiting for you.', tr(G.D.name))}</p><div class="two"><button class="go" id="ok">${tr('Carry on')}</button><button class="txt" id="again">${tr('Start the evening again')}</button><button class="txt" id="home">${tr('Back to the start')}</button></div>`; show('card'); $('ok').onclick = pause; $('again').onclick = begin; $('home').onclick = title; } else if (G.mode === 'pause') { G.mode = 'play'; snd.mood.playing = true; show(null); focusGame(); } }

/* ---------- keys ---------- */

const K = {}, joy = { x: 0, y: 0 };
const ours = new Set(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyE', 'KeyB', 'ShiftLeft', 'ShiftRight', 'KeyP', 'KeyM', 'Enter', 'Escape']);
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || !ours.has(e.code)) return; const act = document.activeElement, btn = act?.tagName === 'BUTTON' && (e.code === 'Enter' || e.code === 'Space'); if (!btn) e.preventDefault(); if (e.repeat) return; K[e.code] = 1;
  if (e.code === 'KeyM') return $('snd').click(); if (e.code === 'KeyP' || e.code === 'Escape') return pause(); if (btn) return;
  if (G.mode === 'title') { if (e.code === 'Enter' || e.code === 'Space') $('go').click(); const s = e.code === 'ArrowRight' || e.code === 'KeyD' ? 1 : e.code === 'ArrowLeft' || e.code === 'KeyA' ? -1 : 0; if (s) { let i = G.day; do { i = (i + s + 6) % 6; } while (i > save.open && i !== 5); chooseDay(i); } }
  else if (['intro', 'pause', 'won', 'lost'].includes(G.mode)) { if (e.code === 'Enter' || (e.code === 'Space' && G.mode !== 'won' && G.mode !== 'lost')) $('ok')?.click(); }
  else if (G.mode === 'play') press(e.code);
});
addEventListener('keyup', e => { K[e.code] = 0; }); addEventListener('blur', () => { for (const k in K) K[k] = 0; if (G.mode === 'play' && G.t > 1) pause(); });
$('snd').onclick = () => { snd.start(); $('snd').dataset.en = snd.toggle() ? 'Sound on' : 'Sound off'; $('snd').textContent = tr($('snd').dataset.en); focusGame(); };
if (matchMedia('(pointer:coarse)').matches) { const T = $('touch'); let id = null, ox, oy; setInterval(() => T.classList.toggle('on', G.mode === 'play'), 300);
  T.addEventListener('pointerdown', e => { const k = e.target.dataset?.k; if (k) { K[k] = 1; press(k); e.target.setPointerCapture(e.pointerId); return; } id = e.pointerId; ox = e.clientX; oy = e.clientY; }); T.addEventListener('pointermove', e => { if (e.pointerId === id) { joy.x = clamp((e.clientX - ox) / 60, -1, 1); joy.y = clamp((oy - e.clientY) / 60, -1, 1); if (G.smit) { const s = Math.sign(joy.x); if (Math.abs(joy.x) > .5 && s !== G.js) { G.js = s; press(s > 0 ? 'ArrowRight' : 'ArrowLeft'); } } } }); for (const n of ['pointerup', 'pointercancel']) T.addEventListener(n, e => { const k = e.target.dataset?.k; if (k) K[k] = 0; if (e.pointerId === id) { id = null; joy.x = joy.y = 0; } }); }

function press(c) {
  if (G.smit) { const s = c === 'ArrowLeft' || c === 'KeyA' ? -1 : c === 'ArrowRight' || c === 'KeyD' ? 1 : 0; if (s && s !== G.smit.last) { G.smit.last = s; G.smit.n++; G.shakeT = .25; snd.play('tap'); } return; }
  if (c === 'KeyB' && G.bark <= 0 && !G.mark && !G.spray) { const foe = catNear(9.5); G.bark = foe ? .27 : .9; G.barkT = .32; if (foe) scare(); snd.play('bark'); for (const g of G.girls) if (!g.raid && Math.hypot(g.x - bobby.x, g.z - bobby.z) < 26 && g.cool <= 0 && g.mode === 'walk') { g.path = route(flood([bobby]), g.x, g.z); g.call = 1; }
    if (monsNear(9) && mons.charmed <= 0) { mons.charmed = 4; if (!foe) { snd.play('mew'); toast('Mons is charmed', 'He takes barking as a compliment. Now run!'); } }
    const thieves = G.raid.filter(a => a.flee <= 0 && Math.hypot(a.x - bobby.x, a.z - bobby.z) < 9); if (thieves.length) { thieves.forEach(shoo); snd.play('yap'); toast('Paws off my dinner!', 'They will be back, so hurry'); }
    if (G.D.rival && !tyson.raid && Math.hypot(tyson.x - bobby.x, tyson.z - bobby.z) < 11) { tyson.mode = 'flee'; tyson.t = 13; const q = freeSpot(32, bobby.x, bobby.z); tyson.path = route(flood([q]), tyson.x, tyson.z); snd.play('yap'); toast('Off you go, Tyson'); } }
  if (c === 'KeyE' && !G.mark && !G.spray) catNear(3.6) ? startSpray() : startMark();
}

/* ---------- marking ---------- */

function nearSpot() { let b = null, d = 1.35; for (const s of W.spots) { if (s.lit) continue; const e = Math.hypot(s.x - bobby.x, s.z - bobby.z) - s.r; if (e < d && open(bobby.x, bobby.z, s.x, s.z)) { d = e; b = s; } } return b; }
function startMark() {
  const s = nearSpot(); if (!s) return; if (G.bladder < 9) { toast('Tank empty', 'Find a water bowl, or the pond'); snd.play('dud'); return; }
  let nx = bobby.x - s.x, nz = bobby.z - s.z; const L = Math.hypot(nx, nz) || 1; nx /= L; nz /= L; // stand side-on, wherever there is room
  for (const o of [0, .4, -.4, .8, -.8, 1.2, -1.2, 1.7, -1.7]) { const a = Math.atan2(nx, nz) + o, x = Math.sin(a), z = Math.cos(a), px = s.x + x * (s.r + .38), pz = s.z + z * (s.r + .38); if (!W.solids.some(q => px > q.x0 - .2 && px < q.x1 + .2 && pz > q.z0 - .2 && pz < q.z1 + .2)) { nx = x; nz = z; break; } }
  const h1 = Math.atan2(nz, -nx), h2 = Math.atan2(-nz, nx), h = Math.abs(angDiff(h1, bobby.h)) < Math.abs(angDiff(h2, bobby.h)) ? h1 : h2, fx = Math.sin(h), fz = Math.cos(h), side = (fz * -nx - fx * -nz) > 0 ? 1 : -1;
  G.mark = { s, h, side, x: s.x + nx * (s.r + .34) + fx * .2, z: s.z + nz * (s.r + .34) + fz * .2, t: 0, in: 0, n: V(nx, 0, nz), decal: null };
}
const p0 = V(), p1 = V(), v0 = V();
function doMark(dt) {
  const m = G.mark, s = m.s; m.in += dt; const k = ease(12, dt); bobby.x = mix(bobby.x, m.x, k); bobby.z = mix(bobby.z, m.z, k); bobby.h += angDiff(m.h, bobby.h) * k; bobby.sp = 0; bobby.turn = 0; bobby.st.lift = m.side;
  if (m.in > .22) {
    m.t += dt * .62; G.bladder = Math.max(0, G.bladder - dt * 9); m.decal ||= marks.make(s, m.n); m.decal.material.opacity = Math.min(.85, m.t * 1.2); m.decal.scale.setScalar(.3 + .7 * Math.min(1, m.t));
    const fx = Math.sin(bobby.h), fz = Math.cos(bobby.h); p0.set(bobby.x - fx * .14 + fz * m.side * .07, .3, bobby.z - fz * .14 - fx * m.side * .07); p1.set(s.x + m.n.x * s.r, .34, s.z + m.n.z * s.r);
    for (let i = 0; i < 6; i++) { const T = .2, j = rand(0, dt); v0.set((p1.x - p0.x) / T + rand(-.12, .12), (p1.y - p0.y + .5 * 9.8 * T * T) / T + rand(-.1, .1), (p1.z - p0.z) / T + rand(-.12, .12)); bits.add(p0, v0, T - j * .2, rand(.03, .046), -9.8, COL.pee, 2); }
    if (Math.random() < .6) { v0.set(m.n.x * rand(.1, .8) + rand(-.4, .4), rand(.2, .9), m.n.z * rand(.1, .8) + rand(-.4, .4)); bits.add(p1, v0, .45, .026, -9.8, COL.pee, 2); }
    if ((m.snd = (m.snd || 0) - dt) < 0) { m.snd = .07; snd.play('pee'); }
  }
  if (!K.KeyE || m.t >= 1 || G.bladder <= 0) endMark(m.t);
}
function endMark(t, broken) {
  const m = G.mark, s = m.s; G.mark = null; bobby.st.lift = 0; if (t < .3 || broken) { if (m.decal) { scene.remove(m.decal); signs = signs.filter(q => q !== m.decal); } if (!broken) { toast('A dribble', 'Hold E a little longer'); snd.play('dud'); } return; }
  const perfect = t > .66 && t < .88; W.setLit(s, 1); s.sign = m.decal; G.marks++; if (perfect) { G.perfect++; if (!G.D.free && !G.feast) G.left = Math.min(G.D.time, G.left + 6); }
  snd.play(perfect ? 'perfect' : 'good'); if (s.need && !G.D.free) mail('Bobby, field spaniel', any(REPLY), 3); $('mail').classList.toggle('on', s.need && !G.D.free); G.happy = 1.2;
  for (let i = 0; i < 26; i++) { const a = Math.random() * 6.3, R = rand(.2, s.type === 'tree' ? 1.8 : .4); p0.set(s.x + Math.cos(a) * R, s.type === 'tree' ? rand(3, 5.5) : rand(3.2, 3.8), s.z + Math.sin(a) * R); v0.set(Math.cos(a) * .4, rand(-.7, -.2), Math.sin(a) * .4); if (s.type === 'tree') bits.add(p0, v0, rand(2.5, 5), .13, -.12, COL.gold, 3); else glow.add(p0, v0, rand(1, 2), .2, 0, COL.trail, 0); }
  hudPosts(); const left = G.need.filter(q => !q.lit).length; if (!s.need) G.extra++;
  if (!left && !G.homing) goHome(); else if (G.D.free) toast(perfect ? 'Perfect aim' : 'Signed'); else if (!s.need) toast(perfect ? 'Perfect aim' : 'Nice tree', 'But nobody had written here'); else toast(perfect ? 'Perfect aim' : any(['Signed', 'Answered', 'Delivered']), perfect && !G.feast ? 'Six more seconds of daylight' : left === 1 ? 'One left' : ['{0} to go', left]);
  G.trail = null;
}

/* ---------- scent ---------- */

function sniffing(dt, quiet) { // quiet: the smell of dinner needs no sniffing
  if (!G.trail || (G.trailT -= dt) < 0) { G.trailT = 1.2; const n = G.homing ? [W.home] : G.need.filter(s => !s.lit); if (n.length) { const f = flood(n); G.trail = route(f, bobby.x, bobby.z, 30); const e = G.trail.at(-1); let b = null, d = 3; for (const s of n) { const q = Math.hypot(s.x - e[0], s.z - e[1]); if (q < d) { d = q; b = s; } } G.trail[0] = null; if (b) G.trail.push([b.x, b.z]); } }
  if (!quiet && (G.snT = (G.snT || 0) - dt) < 0) { G.snT = .42; snd.play('sniff'); }
  const life = G.D.wet ? 1.7 : 3.4, nose = bobby.dog.noseWorld(p0), T = [[nose.x, nose.z], ...G.trail.filter(Boolean)];
  G.em = (G.em || 0) + dt * 70; while (G.em > 1 && T.length > 1) { G.em--; const L = T.length - 1, u = Math.pow(Math.random(), .8) * L, i = Math.min(L - 1, u | 0), k = u - i, [ax, az] = T[i], [bx, bz] = T[i + 1], dx = bx - ax, dz = bz - az, l = Math.hypot(dx, dz) || 1; p1.set(mix(ax, bx, k) + rand(-.13, .13), rand(.04, .24), mix(az, bz, k) + rand(-.13, .13)); v0.set(dx / l * .5, .03, dz / l * .5); glow.add(p1, v0, rand(.5, 1) * life, rand(.1, .24), 0, COL.trail, 0); }
  for (const s of G.need) if (!s.lit && Math.random() < dt * 14 && Math.hypot(s.x - bobby.x, s.z - bobby.z) < 11) { const a = U.time.value * 2 + rand(0, 1); p1.set(s.x + Math.cos(a) * (s.r + .25), rand(.1, .3), s.z + Math.sin(a) * (s.r + .25)); v0.set(0, .45, 0); glow.add(p1, v0, 2.4, .26, 0, COL.trail, 0); }
  for (const s of sausages) if (s.on && Math.random() < dt * 9 && Math.hypot(s.x - bobby.x, s.z - bobby.z) < 20) { p1.set(s.x + rand(-.1, .1), .2, s.z + rand(-.1, .1)); glow.add(p1, V(0, .5, 0), 2.6, .25, 0, COL.food, 0); }
}

/* ---------- the others ---------- */

function follow(a, sp, dt) { // walk along a path
  while (a.path.length && Math.hypot(a.path[0][0] - a.x, a.path[0][1] - a.z) < .55) a.path.shift(); while (a.path.length > 1 && clear(a.x, a.z, a.path[1][0], a.path[1][1])) a.path.shift();
  if (!a.path.length) { go(a, 0, a.h, dt); return false; } const [x, z] = a.path[0], h = Math.atan2(x - a.x, z - a.z); go(a, sp * (Math.abs(angDiff(h, a.h)) > 1.2 ? .35 : 1), h, dt); a.stuck = Math.hypot(a.x - (a.lx ?? 1e3), a.z - (a.lz ?? 0)) < sp * dt * .2 ? (a.stuck || 0) + dt : 0; a.lx = a.x; a.lz = a.z; if (a.stuck > 1.2) { a.path = []; a.stuck = 0; } return true;
}
function go(a, sp, h, dt) { a.sp = mix(a.sp, sp, ease(6, dt)); const d = angDiff(h, a.h), t = clamp(d * 6, -4.2, 4.2); a.h += clamp(t * dt, -Math.abs(d), Math.abs(d)); a.turn = mix(a.turn, clamp(t * .3, -1, 1), ease(8, dt)); a.x += Math.sin(a.h) * a.sp * dt; a.z += Math.cos(a.h) * a.sp * dt; push(a, a.r); }

function ladies(dt) {
  let worst = 0, who = null, pull = 0; const busy = G.brain > 0 || G.safe > 0;
  for (const g of G.girls) {
    if (g.raid && G.smit?.g !== g) continue; // has other plans
    const dx = bobby.x - g.x, dz = bobby.z - g.z, d = Math.hypot(dx, dz), D = g.D; g.cool -= dt; const sees = d < D.range && g.cool <= 0 && clear(g.x, g.z, bobby.x, bobby.z, 1); g.st.lookX = 0;
    if (G.smit?.g === g) { go(g, 0, Math.atan2(dx, dz), dt); g.st = { wag: 1, happy: .8, lookY: .1 }; continue; }
    if (sees && !busy && !G.smit?.hi) {
      g.mode = 'flirt'; if (!g.seen) { g.seen = 1; mail(['{0}', `${D.name}, ${tr({ poodle: 'poodle', dachs: 'dachshund', setter: 'setter', samoyed: 'samoyed' }[g.breed])}`], ['{0}', tr(D.line) + '.'], 3); }
      if (d > 1.35) { if (clear(g.x, g.z, bobby.x, bobby.z)) go(g, D.chase * (d < 3 ? .75 : 1), Math.atan2(dx, dz), dt); else { if ((g.rp = (g.rp || 0) - dt) < 0) { g.rp = .8; g.path = route(flood([bobby]), g.x, g.z).slice(1); } follow(g, D.chase, dt); } } else go(g, 0, Math.atan2(dx, dz), dt);
      g.st = { wag: 1, happy: .7 }; const near = clamp(1 - (d - 1) / 6.2); if (near > 0) { const r = D.pull * (.25 + near * 1.15); worst += r; if (r > pull) { pull = r; who = g; } }
      if (Math.random() < dt * 5) { p1.set(g.x + rand(-.2, .2), rand(.4, .8), g.z + rand(-.2, .2)); v0.set(dx / d * .8, .25, dz / d * .8); bits.add(p1, v0, 2, rand(.07, .13), 0, COL.heart, 1); }
    } else { if (g.mode === 'flirt') { g.mode = 'walk'; g.path = []; } if (!follow(g, D.walk * (g.call ? 1.7 : 1), dt)) { g.call = 0; if ((g.idle = (g.idle || 0) - dt) < 0) { g.idle = rand(1, 3.5); const q = Math.random() < .45 ? freeSpot(4, bobby.x + rand(-9, 9), bobby.z) : freeSpot(14, g.x, g.z); g.path = route(flood([q]), g.x, g.z).slice(1); } } g.st = { wag: .3, sniff: !g.path.length ? .6 : 0 }; }
    if (G.sniff > .5 && d < 24 && Math.random() < dt * 9) { p1.set(g.x + rand(-.3, .3), rand(.1, .6), g.z + rand(-.3, .3)); glow.add(p1, V(rand(-.2, .2), .25, rand(-.2, .2)), 2.4, .32, 0, COL.lady, 0); }
  }
  if (G.mark) worst *= .7; G.love = clamp(G.love + (worst > 0 ? worst : -.3) * dt); G.who = who; if (who) G.lastWho = who;
  if (G.love >= 1 && !G.smit) { if (G.mark) endMark(0, 1); G.smit = { g: who || G.lastWho, n: 0, t: 0, last: 0 }; G.swoons++; snd.play('swoon'); toast('Oh. Hello.', 'Tap left and right to shake it off'); }
}
function smitten(dt) {
  const s = G.smit, g = s.g; s.t += dt; go(bobby, 0, Math.atan2(g.x - bobby.x, g.z - bobby.z), dt); if (Math.random() < dt * 14) { p1.set(bobby.x + rand(-.25, .25), rand(.7, .95), bobby.z + rand(-.25, .25)); bits.add(p1, V(rand(-.2, .2), rand(.4, .8), rand(-.2, .2)), 1.8, rand(.08, .17), 0, COL.heart, 1); }
  G.shakeT -= dt; bobby.st = { sit: 1, happy: 1, wag: 1, lookY: .1, shake: G.shakeT > 0 ? .55 : 0 }; G.love = clamp(1 - s.n / 12);
  if (s.n >= 12 || s.t > 7) { G.smit = null; G.love = 0; G.safe = 5; G.shake = .7; snd.play('shake'); g.cool = s.hi ? 20 : 9; g.mode = 'walk'; const q = freeSpot(22, bobby.x, bobby.z); g.path = route(flood([q]), g.x, g.z).slice(1); if (s.hi) { g.idle = 2; g.post = null; } toast('Right. Work.'); }
}
function rival(dt) {
  const a = tyson; if (a.raid) return; a.t -= dt; a.st = { wag: .6 };
  if (a.mode === 'flee') { if (!follow(a, 5.4, dt) || a.t < 0) { a.mode = 'idle'; a.t = 5; } return; }
  if (a.mode === 'write') { const s = a.goal; go(a, 0, a.wh, dt); a.st = { lift: a.side }; if (Math.random() < .5) { const n = V(a.x - s.x, 0, a.z - s.z).normalize(); p1.set(s.x + n.x * (s.r + .2), .25, s.z + n.z * (s.r + .2)); bits.add(p1, V(-n.x * 1.2, .8, -n.z * 1.2), .2, .02, -9, COL.pee, 2); } if (a.t < 0) { if (s.lit) { W.setLit(s, 0); if (s.sign) { scene.remove(s.sign); s.sign = null; } G.marks--; G.trail = null; hudPosts(); snd.play('yap'); toast('Tyson!', 'He has written over one of yours. Bark at him (B).'); } a.mode = 'idle'; a.t = 14; } return; }
  if (a.mode === 'go') { if (!a.goal.lit) { a.mode = 'idle'; a.t = 3; return; } const d = Math.hypot(a.goal.x - a.x, a.goal.z - a.z); if (d < 1.1 + a.goal.r) { a.mode = 'write'; a.t = 3.4; const nx = (a.x - a.goal.x) / d, nz = (a.z - a.goal.z) / d; a.wh = Math.atan2(nz, -nx); a.side = (Math.cos(a.wh) * -nx - Math.sin(a.wh) * -nz) > 0 ? 1 : -1; } else if (!follow(a, 2.7, dt)) { a.mode = 'idle'; a.t = 3; } return; }
  if (a.t < 0 && !G.over) { const m = G.need.filter(s => s.lit); if (m.length > 1 && !G.homing) { a.goal = any(m); a.path = route(flood([a.goal]), a.x, a.z).slice(1); a.mode = 'go'; return; } a.t = 4; const q = freeSpot(8, a.x, a.z); a.path = route(flood([q]), a.x, a.z).slice(1); } follow(a, 2.2, dt); if (!a.path.length) a.st = { sniff: 1, wag: 1 };
}

/* ---------- Mons ---------- */

// The grey cat with the white chest. He takes himself for one of the ladies, and Bobby for his sweetheart.
// Bobby would love to say hi. That is the trouble: time flies when he does.
const HELLO = ['Hello, handsome. It is me, Miss Mons.', 'I have washed my whiskers for you. All of them.', 'Are we engaged? I have told everyone we are engaged.', 'I was in love with a lamp post for a while. I thought it was you.', 'Do you like my collar? The other girls are so jealous.', 'I came out to tell you something. It was not important. How are you?'];
const monsNear = d => mons.dog.group.visible && Math.hypot(mons.x - bobby.x, mons.z - bobby.z) < d;
function hearts(a, dt, n) { if (Math.random() < dt * n) { p1.set(a.x + rand(-.2, .2), rand(.4, .7), a.z + rand(-.2, .2)); bits.add(p1, V(rand(-.2, .2), rand(.25, .5), rand(-.2, .2)), 1.8, rand(.06, .12), 0, COL.heart, 1); } }
function admirer(dt) {
  const a = mons, dx = bobby.x - a.x, dz = bobby.z - a.z, d = Math.hypot(dx, dz), h = Math.atan2(dx, dz); a.cool -= dt; a.charmed -= dt; a.st = {}; G.tug = 0;
  if (G.sniff > .5 && d < 24 && Math.random() < dt * 9) { p1.set(a.x + rand(-.3, .3), rand(.1, .6), a.z + rand(-.3, .3)); glow.add(p1, V(rand(-.2, .2), .25, rand(-.2, .2)), 2.4, .32, 0, COL.lady, 0); }
  if (G.smit?.g === a) { go(a, 0, h, dt); a.st = { sit: 1, happy: 1, wag: .3, lookY: .25 }; hearts(a, dt, 6); if ((a.purr = (a.purr || 0) - dt) < 0) { a.purr = .5; snd.play('purr'); } return; }
  if (a.charmed > 0) { go(a, 0, h, dt); a.st = { sit: 1, happy: 1, lookY: .3 }; hearts(a, dt, 7); return; }
  if (d < 11 && a.cool <= 0 && G.safe <= 0 && G.brain <= 0 && !G.smit && (a.mode === 'love' || clear(a.x, a.z, bobby.x, bobby.z, 1))) {
    if (a.mode !== 'love') { a.mode = 'love'; a.path = []; a.rp = 0; snd.play('mew'); if (!a.met++) mail('Mons, cat', 'Thinks he is one of the ladies. Thinks you are the one.', 4); }
    hearts(a, dt, 4); a.st = { wag: .3, happy: .4 };
    if (G.mark || G.spray) { if (d < 2) { go(a, 0, h, dt); a.st.sit = 1; return; } } // he would never interrupt
    else if (d < 1.15) { hello(); return; }
    else if (d < 6) G.tug = clamp(1 - (d - 1) / 5);
    if (clear(a.x, a.z, bobby.x, bobby.z)) go(a, 2.7, h, dt); else { if ((a.rp -= dt) < 0) { a.rp = .8; a.path = route(flood([bobby]), a.x, a.z).slice(1); } follow(a, 2.7, dt); }
    return;
  }
  if (a.mode === 'love') { a.mode = 'walk'; a.path = []; a.post = null; }
  if (follow(a, a.cool <= 0 ? 2.4 : 1.4, dt)) { a.st = { wag: .2 }; return; }
  if ((a.idle -= dt) < 0) { // off to look for Bobby. Lamp posts are easily mistaken for him
    a.idle = rand(2, 4); const seek = a.cool <= 0 && Math.random() < .75, near = W.spots.filter(s => s.type === 'lamp' && Math.hypot(s.x - a.x, s.z - a.z) < 22 && s !== a.post); a.post = !seek && near.length && Math.random() < .6 ? any(near) : null;
    const q = a.post || (seek ? { x: bobby.x, z: bobby.z } : Math.random() < .5 ? freeSpot(6, bobby.x + rand(-9, 9), bobby.z) : freeSpot(12, a.x, a.z)); a.path = route(flood([q]), a.x, a.z).slice(1);
  }
  if (a.post && Math.hypot(a.post.x - a.x, a.post.z - a.z) < 2.5) { go(a, 0, Math.atan2(a.post.x - a.x, a.post.z - a.z), dt); a.st = { sit: 1, happy: .8, lookY: .5 }; hearts(a, dt, 3); } else a.st = { sit: 1, lookX: Math.sin(U.time.value * .7) * .7 };
}
function hello() {
  G.smit = { g: mons, n: 0, t: 0, last: 0, hi: 1 }; G.hellos++; G.tug = 0; snd.play('mew'); mail('Mons, cat', any(HELLO), 5);
  toast('Oh, hi Mons!', G.D.free ? 'Tap left and right to get away' : 'Time flies in his company. Tap left and right to get away');
}

/* ---------- the Evil Cat ---------- */

const catDist = () => Math.hypot(cat.x - bobby.x, cat.z - bobby.z), catNear = d => (cat.mode === 'prowl' || cat.mode === 'strike') && catDist() < d;
function evilCat(dt) {
  const a = cat, d = catDist(), h = Math.atan2(bobby.x - a.x, bobby.z - a.z); a.t -= dt; a.st = {};
  if (a.mode === 'away') { // choosing its moment
    if (a.t > 0 || G.smit || G.mark) return;
    for (let i = 0; i < 40; i++) { const q = freeSpot(13, bobby.x, bobby.z); if (Math.hypot(q.x - bobby.x, q.z - bobby.z) > 23) continue; Object.assign(a, { x: q.x, z: q.z, h: 0, sp: 0, mode: 'prowl', nerve: 1, path: [], rp: 0, hissT: 0, stun: 0 }); a.dog.group.visible = true; snd.play('yowl'); toast('The Evil Cat!', a.met ? 'It is after your snout again' : 'Bark and keep barking (B), or lift your leg at it (hold E)'); a.met++; return; }
    a.t = 1; return;
  }
  if (a.mode === 'flee') { follow(a, 7.6, dt); if (d > 22 || a.t < 0) { a.mode = 'away'; a.t = rand(26, 40) - G.day * 2; a.dog.group.visible = false; } return; }
  if (a.mode === 'smug') { a.st = { wag: .5, lookY: .3 }; follow(a, 1.5, dt); if (a.t < 0) { a.mode = 'flee'; a.t = 7; } return; }
  a.nerve = Math.min(1, a.nerve + dt * .07); a.stun -= dt;
  if (G.smit || (G.mark && d < 2.6)) { go(a, 0, h, dt); a.st = { sit: 1, wag: .5 }; return; } // even villains wait for a good moment
  if (a.stun > 0) { a.sp = mix(a.sp, -1.5, ease(9, dt)); a.x += Math.sin(a.h) * a.sp * dt; a.z += Math.cos(a.h) * a.sp * dt; push(a, a.r); a.sp = Math.abs(a.sp) * .5; a.st = { arch: 1, wag: 1 }; return; }
  if (a.mode === 'strike') {
    go(a, 0, h, dt); a.st = { arch: .6, swipe: a.t < .22 ? 1 : 0, wag: 1 };
    if (a.t < .05 && !a.done) { a.done = 1; if (d < 1.55) scratched(); }
    if (a.mode === 'strike' && a.t < -.2) a.mode = 'prowl';
    return;
  }
  const close = d < 5.5; if ((a.hissT -= dt) < 0 && close) { a.hissT = rand(1.8, 2.8); snd.play('hiss'); }
  if (d < 1.12) { a.mode = 'strike'; a.t = .5; a.done = 0; a.won = 0; return; }
  const v = close ? 1.95 + G.day * .12 : 6.9; // no use running: it has all evening
  if (clear(a.x, a.z, bobby.x, bobby.z)) go(a, v, h, dt); else { if ((a.rp -= dt) < 0) { a.rp = .5; a.path = route(flood([bobby]), a.x, a.z).slice(1); } follow(a, Math.max(v, 2.6), dt); }
  a.st = { arch: close ? .75 : 0, wag: close ? 1 : .3 };
}
function catOff(line, sub, sound) { const a = cat; a.mode = 'flee'; a.t = 8; a.won = 0; const q = freeSpot(26, bobby.x, bobby.z); a.path = route(flood([q]), a.x, a.z).slice(1); snd.play(sound); toast(line, sub); G.happy = 1.6; }
function scare() { // one bark is nothing. Six is an argument.
  const a = cat; a.nerve -= .19; a.stun = .3; if (a.mode === 'strike') a.mode = 'prowl';
  p1.set(a.x, .5, a.z); for (let i = 0; i < 5; i++) bits.add(p1, V(rand(-.8, .8), rand(.4, 1.3), rand(-.8, .8)), .5, .03, -4, COL.fluff, 2);
  if (a.nerve <= 0) { catOff(any(['And stay out!', 'Told it', 'Loudest dog wins']), 'The cat has lost its nerve', 'scream'); mail('The cat at no. 4', any(['You have not heard the last of me. I was never here.', 'I was leaving anyway.', 'So much noise. So little style.']), 4); }
}
function scratched() {
  const a = cat; a.won = 1; a.mode = 'smug'; G.scratched++; G.sore = 10; G.trail = null; if (G.mark) endMark(0, 1); G.spray = null; bobby.st.lift = 0; if (!G.D.free) G.left = Math.max(Math.min(1, G.left), G.left - 8); G.shake = .8; G.ouch = 1; bobby.dog.plaster.visible = true; snd.play('scratch'); snd.play('yelp');
  toast('Ow! My snout!', G.D.free ? 'Nose out of order for ten seconds' : 'Eight seconds gone, and the nose is out of order'); a.t = 2.6; const q = freeSpot(10, bobby.x, bobby.z); a.path = route(flood([q]), a.x, a.z).slice(1);
  const n = bobby.dog.noseWorld(p1); for (let i = 0; i < 9; i++) bits.add(n, V(rand(-1, 1), rand(.6, 1.6), rand(-1, 1)), .7, .045, -3, COL.gold, 2);
}
function startSpray() { if (G.bladder < 9) { toast('Tank empty', 'Bark! Bark! Bark!'); snd.play('dud'); return; } G.spray = { t: 0, hit: 0, side: 0 }; }
function doSpray(dt) { // the other argument
  const s = G.spray, a = cat, nx0 = bobby.x - a.x, nz0 = bobby.z - a.z, L = Math.hypot(nx0, nz0) || 1, nx = nx0 / L, nz = nz0 / L; s.t += dt;
  if (!s.side) s.side = Math.abs(angDiff(Math.atan2(nz, -nx), bobby.h)) < Math.abs(angDiff(Math.atan2(-nz, nx), bobby.h)) ? 1 : -1;
  const h = s.side > 0 ? Math.atan2(nz, -nx) : Math.atan2(-nz, nx), fx = Math.sin(h), fz = Math.cos(h), leg = (fz * -nx - fx * -nz) > 0 ? 1 : -1; bobby.h += angDiff(h, bobby.h) * ease(12, dt); bobby.sp = 0; bobby.turn = 0; bobby.st = { lift: leg, lookX: leg * .6 };
  if (s.t > .16) {
    G.bladder = Math.max(0, G.bladder - dt * 24); p0.set(bobby.x - fx * .14 - nx * .1, .32, bobby.z - fz * .14 - nz * .1); p1.set(a.x, .3, a.z); const T = .16 + L * .09;
    for (let i = 0; i < 7; i++) { const j = 1 + rand(-.1, .1); v0.set((p1.x - p0.x) / T * j + rand(-.18, .18), (p1.y - p0.y + 4.9 * T * T) / T + rand(-.15, .15), (p1.z - p0.z) / T * j + rand(-.18, .18)); bits.add(p0, v0, T * rand(.9, 1.15), rand(.03, .05), -9.8, COL.pee, 2); }
    if ((s.snd = (s.snd || 0) - dt) < 0) { s.snd = .07; snd.play('pee'); }
    if (L < 4 && s.t > .16 + T) { s.hit += dt; a.stun = .2; if (a.mode === 'strike') a.mode = 'prowl'; for (let i = 0; i < 2; i++) bits.add(p1, V(rand(-1, 1), rand(.5, 1.6), rand(-1, 1)), .5, .028, -9.8, COL.pee, 2); }
    if (s.hit > .5) { G.spray = null; catOff(any(['Bullseye!', 'Soaked!', 'Direct hit!']), 'That one will need a bath', 'scream'); mail('The cat at no. 4', any(['I have been licked clean since birth. Until today.', 'This coat was CLEAN.', 'We shall never speak of this.']), 4); return; }
  }
  if (!K.KeyE || G.bladder <= 0 || !catNear(5)) { if (G.bladder <= 0) toast('Tank empty', 'Bark! Bark! Bark!'); G.spray = null; }
}

/* ---------- Bobby himself ---------- */

function walkBobby(dt) {
  const u = clamp((K.ArrowUp || K.KeyW ? 1 : 0) - (K.ArrowDown || K.KeyS ? 1 : 0) + joy.y, -1, 1), r = clamp((K.ArrowRight || K.KeyD ? 1 : 0) - (K.ArrowLeft || K.KeyA ? 1 : 0) + joy.x, -1, 1), m = Math.hypot(u, r), run = K.ShiftLeft || K.ShiftRight || Math.hypot(joy.x, joy.y) > .95; if (K.Space && G.sore > 0 && !G.soreT) { G.soreT = 1; toast('Nose out of order', ['{0} more seconds', Math.ceil(G.sore)]); snd.play('dud'); } if (!K.Space) G.soreT = 0; const sn = K.Space && !run && G.sore <= 0; G.sniff = mix(G.sniff, sn ? 1 : 0, ease(7, dt));
  bobby.st = { sniff: sn ? 1 : 0, wag: .35 + (G.happy > 0 ? .7 : 0), happy: G.happy > 0 ? 1 : 0, shake: G.shake > 0 ? 1 : 0, bark: G.barkT > 0 ? Math.abs(Math.sin(G.barkT * 17)) : 0 };
  let sp = 0, h = bobby.h; if (m > .15) { const y = G.camYaw; const fx = Math.sin(y) * u - Math.cos(y) * r, fz = Math.cos(y) * u + Math.sin(y) * r; h = Math.atan2(fx, fz); sp = (sn ? 1.75 : run ? 6.5 : 3.3) * Math.min(1, m) * (G.brain > 0 ? 1.18 : 1); }
  bobby.sp = mix(bobby.sp, sp, ease(sp > bobby.sp ? 5 : 8, dt)); const d = angDiff(h, bobby.h), rate = run ? 5.2 : 6.5; bobby.h += clamp(d * 8, -rate, rate) * dt; bobby.turn = mix(bobby.turn, clamp(d * 1.4, -1, 1), ease(8, dt));
  let vx = Math.sin(bobby.h) * bobby.sp, vz = Math.cos(bobby.h) * bobby.sp; if (G.who && G.love > .15) { const g = G.who, L = Math.hypot(g.x - bobby.x, g.z - bobby.z); if (L > 1.2) { vx += (g.x - bobby.x) / L * G.love * 1.5; vz += (g.z - bobby.z) / L * G.love * 1.5; } bobby.st.lookX = clamp(angDiff(Math.atan2(g.x - bobby.x, g.z - bobby.z), bobby.h), -1, 1) * G.love; bobby.st.happy = Math.max(bobby.st.happy, G.love * .8); bobby.st.wag = 1; }
  if (G.tug > 0) { const L = Math.hypot(mons.x - bobby.x, mons.z - bobby.z) || 1; vx += (mons.x - bobby.x) / L * G.tug * 1.3; vz += (mons.z - bobby.z) / L * G.tug * 1.3; bobby.st.lookX = clamp(angDiff(Math.atan2(mons.x - bobby.x, mons.z - bobby.z), bobby.h), -1, 1) * G.tug; bobby.st.wag = 1; } // he does want to say hi
  bobby.x += vx * dt; bobby.z += vz * dt; push(bobby, .27);
  for (const g of [...G.girls, mons, ...(G.D.rival ? [tyson] : []), ...(cat.dog.group.visible ? [cat] : [])]) { const dx = bobby.x - g.x, dz = bobby.z - g.z, q = Math.hypot(dx, dz) || 1; if (q < .55) { bobby.x = g.x + dx / q * .55; bobby.z = g.z + dz / q * .55; } }
  const mw = W.mower, mx = bobby.x - mw.group.position.x, mz = bobby.z - mw.group.position.z, ml = Math.hypot(mx, mz); if (ml < .62) { bobby.x = mw.group.position.x + mx / ml * .62; bobby.z = mw.group.position.z + mz / ml * .62; if (mw.upset <= 0) { mw.upset = 1.6; snd.play('beep'); mail('Robot mower', 'OBSTACLE: DOG. PLEASE REMOVE DOG.', 3); } }
  if (sn) sniffing(dt);
  G.wet = null; for (const w of W.water) if (Math.hypot(w.x - bobby.x, w.z - bobby.z) < w.r + .35) G.wet = w; if (G.wet && bobby.sp < .5 && G.bladder < 100 && !sn) { bobby.st.drink = 1; bobby.h += angDiff(Math.atan2(G.wet.x - bobby.x, G.wet.z - bobby.z), bobby.h) * ease(4, dt); G.bladder = Math.min(100, G.bladder + dt * 34); if ((G.lap = (G.lap || 0) - dt) < 0) { G.lap = .22; snd.play('lap'); const n = bobby.dog.noseWorld(p0); for (let i = 0; i < 3; i++) bits.add(n, V(rand(-.4, .4), rand(.4, 1), rand(-.4, .4)), .4, .016, -9, COL.water, 2); } }
  for (const s of sausages) if (s.on && Math.hypot(s.x - bobby.x, s.z - bobby.z) < .6) { s.on = 0; s.g.visible = false; G.brain = 10; G.love = 0; G.happy = 1.5; snd.play('eat'); toast('Sausage', 'Cannot think about anything else for ten seconds'); }
}

function place(a, dt) {
  const g = a.dog.group; g.position.set(a.x, 0, a.z); g.rotation.y = a.h; a.dog.update(dt, { ...a.st, speed: a.sp, turn: a.turn });
  a.steps += a.sp * dt; if (a.steps > .3) { a.steps = 0; a.foot = -(a.foot || 1); const c = Math.cos(a.h), s = Math.sin(a.h); if (Math.abs(a.x - bobby.x) + Math.abs(a.z - bobby.z) < 20) prints.add(a.x + c * a.foot * .06, a.z - s * a.foot * .06, a.h); if (a === bobby) snd.play('step'); }
}

/* ---------- camera ---------- */

const camPos = V(0, 2, 0), camAt = V(), want = V(), at = V(); let cd = 3, ch = 1.2, fov = 52;
function camera(dt) {
  const b = bobby;
  if (G.mode === 'title' || G.mode === 'intro') { const t = U.time.value, w = innerWidth / innerHeight, a = b.h - .5 + (calm ? 0 : Math.sin(t * .13) * .22), d = w > 1.15 ? 2.25 : 3.1; want.set(b.x + Math.sin(a) * d, .5, b.z + Math.cos(a) * d); const rx = Math.cos(a), rz = -Math.sin(a), o = w > 1.15 ? .27 * d * Math.min(1.5, w) * .62 : .28; at.set(b.x - rx * o, .52 + (w > 1.15 ? 0 : .3), b.z - rz * o); camPos.copy(want); camAt.copy(at); cam.fov = 42; }
  else if (G.mode === 'lost') { // in through the gate: Bobby, the bowl, and whoever emptied it
    const o = innerWidth > 900 ? .75 : 0; want.set(W.home.x - .1, 1.35, W.home.z + 3); at.set(W.home.x + .1 - o, .42, W.home.z + .2); camPos.lerp(want, ease(2.5, dt)); camAt.lerp(at, ease(3, dt)); cam.fov = 46; }
  else if (G.mode === 'won') { const a = b.h + .5 + (calm ? 0 : G.t * .12), d = 2.7; want.set(b.x + Math.sin(a) * d, .85, b.z + Math.cos(a) * d); avoid(want, b); const rx = Math.cos(a), rz = -Math.sin(a), o = innerWidth > 900 ? .85 : 0; at.set(b.x + rx * o * -1, .7, b.z + rz * o * -1); camPos.lerp(want, ease(2.5, dt)); camAt.lerp(at, ease(3, dt)); cam.fov = mix(cam.fov, 46, ease(2, dt)); }
  else {
    const run = clamp((b.sp - 3.5) / 3), s = G.sniff; if (b.sp > .4 && !G.mark && !G.smit && !G.spray) { const d = angDiff(b.h, G.camYaw), back = Math.abs(d) > 2.5 ? .15 : 1; G.camYaw += d * ease(1.15 + run * .9, dt) * back; }
    let yaw = G.camYaw, D = mix(2.75, 3.35, run) - s * .85, H = mix(1.2, 1.3, run) - s * .42; const foe = G.smit?.g || (G.spray ? cat : null); if (G.mark || foe) { // step round to the side, where the action is
      let q; if (G.mark) { const m = G.mark, fx = Math.sin(m.h), fz = Math.cos(m.h); q = Math.atan2(fx - m.n.x * .45, fz - m.n.z * .45); D = 2.5; H = .95; } else { D = 2.7; H = .85; const to = Math.atan2(foe.x - b.x, foe.z - b.z); q = to + (angDiff(yaw, to) < 0 ? -1.15 : 1.15); }
      G.camYaw += angDiff(q, G.camYaw) * ease(2.6, dt); yaw = G.camYaw; }
    cd = mix(cd, D, ease(4, dt)); ch = mix(ch, H, ease(4, dt)); const fx = Math.sin(yaw), fz = Math.cos(yaw), k = G.mark ? .1 : foe ? .3 : 1.1 + run * .6 - s * .3; const lat = s * .55; want.set(b.x - fx * cd + fz * lat, ch, b.z - fz * cd - fx * lat); avoid(want, b); at.set(b.x + fx * k, .52 - s * .16, b.z + fz * k); if (foe) at.lerp(p1.set(foe.x, .5, foe.z), .5);
    camPos.lerp(want, ease(11, dt)); camAt.lerp(at, ease(13, dt)); fov = mix(fov, 54 + run * (calm ? 3 : 9) - s * 3, ease(4, dt)); cam.fov = fov;
  }
  cam.position.copy(camPos); if (!calm && G.mode === 'play' && b.sp > 4) cam.position.y += Math.sin(U.time.value * 15) * .008; cam.lookAt(camAt); cam.updateProjectionMatrix();
}
function avoid(w, b) { // never look at the inside of a house
  const n = 14; for (let i = 3; i <= n; i++) { const x = mix(b.x, w.x, i / n), z = mix(b.z, w.z, i / n); if (W.solids.some(s => s.tall && x > s.x0 - .3 && x < s.x1 + .3 && z > s.z0 - .3 && z < s.z1 + .3 && (s.tall > 2 || w.y < s.tall)) || W.rounds.some(s => s.r > 1 && s.r < 3 && Math.hypot(x - s.x, z - s.z) < s.r + .3)) { const k = Math.max(.24, (i - 1) / n); w.set(mix(b.x, w.x, k), w.y + (1 - k) * .75, mix(b.z, w.z, k)); return; } }
}

/* ---------- what you see on top ---------- */

const pj = V(), toScreen = (x, y, z) => { pj.set(x, y, z).project(cam); return pj.z < 1 ? [(pj.x + 1) / 2 * innerWidth, (1 - pj.y) / 2 * innerHeight] : null; };
const RINGL = 2 * Math.PI * 38; $('gold').style.strokeDasharray = `${RINGL * .22} ${RINGL}`; $('gold').setAttribute('transform', `rotate(${-90 + 360 * .66} 48 48)`);
function hud(dt) {
  const d = G.D; $('lvl').setAttribute('y', 78 - G.bladder * .74); $('ttext').textContent = G.brain > 0 ? tr('Thinking about sausage') : G.bladder < 20 ? tr('Needs a drink') : '';
  if (!d.free) { const k = 1 - G.left / d.time, a = Math.PI * (.06 + .94 * k); $('sun').setAttribute('cx', 60 - Math.cos(a) * 48); $('sun').setAttribute('cy', 46 - Math.sin(a) * 42); $('clock').classList.toggle('late', G.left < 25); $('ctext').textContent = G.feast ? tr('{0}% of dinner left', Math.ceil(G.food * 100)) : G.left < 25 ? tr('{0} seconds', Math.ceil(G.left)) : tr(G.homing ? 'Home to dinner' : k > .6 ? 'Nearly dinner' : 'Until dinner'); }
  const L = $('love'); L.style.opacity = G.love > .04 ? 1 : 0; L.firstElementChild.firstChild.style.width = G.love * 100 + '%'; $('lname').textContent = G.smit ? tr('Left, right, left, right!') : G.lastWho ? tr('Get away from {0}', G.lastWho.D.name) : '';
  const cd2 = catDist(), hunt = cat.mode === 'prowl' || cat.mode === 'strike'; $('cat').style.opacity = hunt ? 1 : 0; if (hunt) { $('cat').firstElementChild.firstChild.style.width = clamp(cat.nerve) * 100 + '%'; const w = angDiff(Math.atan2(cat.x - bobby.x, cat.z - bobby.z), G.camYaw), where = Math.abs(w) < .7 ? 'ahead' : Math.abs(w) > 2.3 ? 'behind you' : w > 0 ? 'on your left' : 'on your right'; $('cname').textContent = tr(`Evil Cat, ${where}`); }
  const tip = $('tip'), ring = $('ring'); let text = '', p = null;
  if (G.mark) { p = toScreen(G.mark.s.x, 1.15, G.mark.s.z); if (p) { ring.style.display = 'block'; ring.style.transform = `translate(${p[0] - 48}px,${p[1] - 48}px)`; $('fill').style.strokeDasharray = `${RINGL * clamp(G.mark.t)} ${RINGL}`; } } else { ring.style.display = 'none';
    const s = !G.smit && nearSpot(); if (G.spray) { } else if (!G.smit && hunt && cd2 < 6) { p = toScreen(cat.x, .95, cat.z) || toScreen(bobby.x, 1.1, bobby.z); text = '<kbd>B</kbd> <kbd>B</kbd> <kbd>B</kbd>' + (G.bladder >= 9 ? ` ${tr('or hold')} <kbd>E</kbd>` : ''); } else if (s) { if (s.need && !s.found && !d.free) { s.found = 1; mail(s.mail[0], s.mail[1], 6); } text = `${tr('Hold')} <kbd>E</kbd>`; p = toScreen(s.x, 1.2, s.z); if (!s.need) text += ` <span style="font-weight:500">${tr('just for fun')}</span>`; }
    else if (!G.smit && G.t < 14 && G.sniff < .5 && G.day === 0 && G.t > 3 && !G.done) { text = `${tr('Hold')} <kbd>${tr('Space')}</kbd> ${tr('to sniff')}`; p = toScreen(bobby.x, 1.05, bobby.z); } }
  if (!text && G.homing && !G.smit && !G.mark && !G.fed && (p = toScreen(W.home.x, .9, W.home.z))) text = tr('Dinner!');
  if (text && p) { if (tip.innerHTML !== text && tip.dataset.t !== text) { tip.innerHTML = text; tip.dataset.t = text; } tip.style.display = 'block'; tip.style.transform = `translate(${p[0]}px,${p[1]}px) translate(-50%,-100%)`; } else tip.style.display = 'none';
  if (G.mailT > 0 && (G.mailT -= dt) <= 0) $('mail').classList.remove('on');
}

/* ---------- the loop ---------- */

let last = 0, slow = 0, fine = 0;
function loop(now) { requestAnimationFrame(loop); const raw = (now - last) / 1000; last = now; if (document.hidden) return; frame(Math.min(.05, Math.max(.001, raw)));
  if (auto && raw < .5) { if (raw > 1 / 40) slow++; else slow = Math.max(0, slow - .6); if (slow > 45 && quality > .5) { quality = Math.max(.5, quality - .14); slow = 0; size(); if (quality < .75) { sun.shadow.mapSize.set(1024, 1024); sun.shadow.map?.dispose(); sun.shadow.map = null; for (const a of [bobby, tyson, cat, mons, ...Object.values(girls)]) a.dog.rig.children.forEach((m, i) => { if (m.isSkinnedMesh && !m.userData.keep && i % 2 === 0 && i > 1) m.visible = false; }); } } } }
function frame(dt) {
  const t = U.time.value + dt; U.time.value = t; G.t += dt;
  if (G.mode === 'title' || G.mode === 'intro') { const c = t % 15; G.barkT = (G.barkT || 0) - dt; bobby.sp = 0; bobby.turn = 0; bobby.st = { wag: .55 + .4 * Math.sin(t * .4), happy: c > 8 && c < 13 ? 1 : .15, lookX: -.3 + Math.sin(t * .5) * .25, lookY: .02, shake: c > 6.4 && c < 7.2 ? 1 : 0, bark: G.barkT > 0 ? Math.abs(Math.sin(G.barkT * 17)) : 0 }; }
  if (G.mode === 'play') {
    G.safe -= dt; G.brain -= dt; G.bark -= dt; G.barkT -= dt; G.happy = (G.happy || 0) - dt; G.shake = (G.shake || 0) - dt; if (!G.D.free && !G.over) G.left = Math.max(0, G.left - dt * (G.smit?.hi ? 2 : 1));
    if (G.smit) { G.sniff = mix(G.sniff, 0, ease(6, dt)); smitten(dt); } else if (G.mark) { G.sniff = mix(G.sniff, 0, ease(6, dt)); bobby.st = {}; doMark(dt); } else if (G.spray) { G.sniff = mix(G.sniff, 0, ease(6, dt)); doSpray(dt); } else if (G.fed) { G.sniff = 0; go(bobby, 0, Math.atan2(W.home.x - bobby.x, W.home.z - bobby.z), dt); bobby.st = { drink: 1, wag: 1 }; } else walkBobby(dt);
    if (G.homing) homing(dt); raid(dt);
    G.sore -= dt; if (!G.over) { evilCat(dt); ladies(dt); admirer(dt); if (G.D.rival) rival(dt); } for (const s of sausages) if (s.on) { s.g.position.set(s.x, .24 + Math.sin(t * 2.5 + s.x) * .05, s.z); s.g.rotation.set(.25, t * 1.2, 0); }
    snd.mood.love = G.smit ? (G.smit.hi ? .3 : 1) : G.love; snd.mood.hurry = G.left < 25 ? 1 : 0; if (G.left <= 25 && !G.called && !G.D.free) { G.called = 1; snd.play('whistle'); startRaid(); toast('Bobby! Dinner!', ['On the way to your bowl: {0}', names(G.raid)]); }
    if (G.left <= 0 && !G.over) G.feast = 1;
    evening(G.D, G.D.free ? .35 + .35 * Math.sin(t * .02) : 1 - G.left / G.D.time);
    if (G.over && (G.over -= dt) <= 0) { G.over = 1; finish(true); }
    if (G.mode === 'play' && G.food <= 0 && !G.over && !G.mark) finish(false);
  } else if (G.mode === 'won') { bobby.sp = mix(bobby.sp, 0, ease(6, dt)); bobby.st = { sit: 1, happy: 1, wag: 1, lookX: .25, lookY: .15 }; G.sniff = 0; G.love = 0; } else if (G.mode === 'lost') { bobby.sp = 0; bobby.st = { sit: 1, wag: 0, lookY: -.5 }; G.love = 0; G.sniff = 0; for (const a of G.raid) a.st = { happy: 1, wag: 1, sit: a.at }; }
  if (G.mode !== 'pause') { place(bobby, dt); for (const g of [...Object.values(girls), tyson, cat, mons]) if (g.dog.group.visible) { if (G.mode !== 'play' || (G.over && !g.raid)) { g.sp = mix(g.sp, 0, ease(5, dt)); g.turn = 0; } const far = Math.hypot(g.x - cam.position.x, g.z - cam.position.z); g.dog.rig.visible = far < 60; if (far < 60) place(g, dt); } }
  U.dog.value.set(bobby.x, clamp(bobby.sp / 5), bobby.z); W.update(dt, t, bobby); camera(dt);
  // shadows follow the dog in whole texels so they never shimmer
  const e = 40 / 2048 * 4, sx = Math.round(bobby.x / e) * e, sz = Math.round(bobby.z / e) * e; sun.target.position.set(sx, 0, sz); sun.position.set(sx, 0, sz).addScaledVector(U.sunDir.value.y < .12 ? v0.copy(U.sunDir.value).setY(.12).normalize() : U.sunDir.value, 65);
  falling.rain.material.uniforms.uC.value.copy(cam.position); falling.snow.material.uniforms.uC.value.copy(cam.position); falling.snow.material.uniforms.uP.value = RT.height / 1.1; glow.flush(); bits.flush();
  if (G.mode === 'play') hud(dt);
  lens.uniforms.uSniff.value = G.sniff || 0; lens.uniforms.uLove.value = G.smit ? (G.smit.hi ? .3 : 1) : (G.love || 0) * .9; if (draw) render();
}
let draw = true;
function render() { renderer.setRenderTarget(RT); renderer.render(scene, cam); renderer.setRenderTarget(null); renderer.render(fscene, fcam); }
// a handle for the test bench
if (location.hostname === '127.0.0.1') window.T = { L: tr, speak, missing, DAYS, LADY, MAIL, REPLY, toast, mail, get G() { return G; }, get W() { return W; }, K, press, frame, begin, chooseDay, title, finish, bobby: () => bobby, girls, tyson: () => tyson, cat: () => cat, mons: () => mons, sausages, flood, route, renderer, set draw(v) { draw = v; }, set auto(v) { auto = v; }, stop() { requestAnimationFrame = () => { }; }, save };
