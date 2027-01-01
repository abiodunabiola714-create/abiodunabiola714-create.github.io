import * as T from 'three';
import {RoundedBoxGeometry} from './RoundedBoxGeometry.js';
import {RoomEnvironment} from './RoomEnvironment.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const root = document.documentElement;
const mouse = {x: innerWidth / 2, y: innerHeight / 2, seen: false};

/* ---------- Kinetic type: the name always fills the width, letters swell near the cursor ---------- */
const lines = $$('.hero .line').map(el => {
  const letters = [...el.textContent].map(c => { const b = document.createElement('b'); b.textContent = c; return b; });
  el.replaceChildren(...letters);
  return {el, letters, base: 100, now: letters.map(() => 100)};
});
const setW = (el, w) => { el.style.fontStretch = w.toFixed(1) + '%'; };
function fitName() {
  for (const l of lines) {
    let a = 50, b = 150;
    for (let i = 0; i < 8; i++) {
      const m = (a + b) / 2;
      l.letters.forEach(x => setW(x, m));
      const sum = l.letters.reduce((n, x) => n + x.getBoundingClientRect().width, 0);
      sum > l.el.clientWidth ? b = m : a = m;
    }
    l.base = a; l.now = l.letters.map(() => a); l.letters.forEach(x => setW(x, a));
  }
}
function swell() {
  for (const l of lines) {
    const r = l.el.getBoundingClientRect();
    if (r.bottom < 0) continue;
    const near = mouse.seen && mouse.y < r.bottom + 120;
    const raw = l.letters.map((_, i) => near ? Math.exp(-(((i + .5) / l.letters.length - mouse.x / innerWidth) ** 2) / .03) * 42 : 0);
    const mean = raw.reduce((a, b) => a + b) / raw.length;
    l.letters.forEach((x, i) => {
      const want = clamp(l.base + raw[i] - mean, 50, 150);
      if (Math.abs(want - l.now[i]) < .2) return;
      l.now[i] += (want - l.now[i]) * .12; setW(x, l.now[i]);
    });
  }
}

/* ---------- 3D objects ---------- */
const INK = '#18120a', order = ['store', 'site', 'social', 'tiktok', 'email', 'ai', 'seo'];
const mat = (color, o = {}) => new T.MeshStandardMaterial({color, roughness: .3, metalness: 0, ...o});
const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, typeof m === 'string' ? mat(m) : m); o.position.set(x, y, z); return o; };
const box = (w, h, d, r, m, x, y, z) => mesh(new RoundedBoxGeometry(w, h, d, 4, r), m, x, y, z);
const tube = (r, h, m, x, y, z) => mesh(new T.CapsuleGeometry(r, h, 6, 16), m, x, y, z);
const ball = (r, m, x, y, z) => mesh(new T.SphereGeometry(r, 28, 20), m, x, y, z);
const disc = (r, h, m, x, y, z) => { const o = mesh(new T.CylinderGeometry(r, r, h, 40), m, x, y, z); o.rotation.x = Math.PI / 2; return o; };
const group = (...c) => { const g = new T.Group(); g.add(...c); return g; };
const flat = (shape, depth, m, x, y, z) => mesh(new T.ExtrudeGeometry(shape, {depth, bevelEnabled: true, bevelSize: .05, bevelThickness: .05, bevelSegments: 4, curveSegments: 20}), m, x, y, z);
function screen(w, h, px, draw) {
  const c = document.createElement('canvas'); c.width = px; c.height = px * h / w;
  draw(c.getContext('2d'), c.width, c.height);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
  return new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({map: t, toneMapped: false}));
}
const rr = (c, x, y, w, h, r, f) => { c.fillStyle = f; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
const heart = () => { const s = new T.Shape(); s.moveTo(0, -.5); s.bezierCurveTo(-.95, .05, -.6, .72, 0, .32); s.bezierCurveTo(.6, .72, .95, .05, 0, -.5); return s; };

const make = {
  store() {
    const g = group(box(2.1, 1.5, 1.2, .1, '#fff', 0, -.35, 0), box(2.5, .16, 1.55, .07, '#2a3cff', 0, -1.12, 0),
      box(.62, .98, .1, .05, '#2a3cff', .55, -.58, .6), ball(.05, '#ffc928', .36, -.58, .69),
      box(.92, .68, .1, .05, '#8fd0ff', -.42, -.42, .6), box(1.05, .09, .2, .04, '#ffc928', -.42, -.8, .64),
      box(2.1, .5, .9, .09, '#ffc928', 0, .82, -.08));
    for (let i = 0; i < 6; i++) {
      const c = i % 2 ? '#fff' : '#ff3a20', a = box(.4, .12, .95, .05, c, -1 + i * .4, .36, .72);
      a.rotation.x = .5; g.add(a, mesh(new T.CylinderGeometry(.2, .2, .1, 20, 1, false, Math.PI / 2, Math.PI), c, -1 + i * .4, .14, 1.13));
      g.children.at(-1).rotation.x = Math.PI / 2;
    }
    return g;
  },
  site() {
    const s = screen(2.5, 1.5, 640, (c, w, h) => {
      c.fillStyle = '#ff9bc6'; c.fillRect(0, 0, w, h);
      rr(c, 34, 36, 250, 46, 10, INK); rr(c, 34, 94, 200, 46, 10, INK); rr(c, 34, 164, 220, 14, 7, '#fff'); rr(c, 34, 188, 180, 14, 7, '#fff');
      rr(c, 34, 226, 130, 42, 21, '#2a3cff'); c.fillStyle = '#ffc928'; c.beginPath(); c.arc(460, 150, 110, 0, 7); c.fill();
      c.fillStyle = '#ff3a20'; c.beginPath(); c.arc(500, 185, 62, 0, 7); c.fill(); rr(c, 34, 310, 180, 90, 14, '#fff'); rr(c, 230, 310, 180, 90, 14, '#8fd0ff'); rr(c, 426, 310, 180, 90, 14, '#ffc928');
    });
    s.position.set(0, -.14, .135);
    return group(box(2.8, 2.05, .25, .12, '#fff'), s, ball(.075, '#ff3a20', -1.16, .82, .12), ball(.075, '#ffc928', -.94, .82, .12), ball(.075, '#1fb36b', -.72, .82, .12), box(1.3, .15, .06, .03, '#d9dcff', .35, .82, .12));
  },
  social() {
    const tail = new T.Shape(); tail.moveTo(-.1, 0); tail.lineTo(.55, 0); tail.lineTo(-.15, -.6);
    const h = flat(heart(), .22, '#ff2f6d', 0, .03, .2); h.scale.setScalar(1.05);
    return group(box(2.3, 1.75, .45, .22, '#fff', 0, .12, 0), flat(tail, .25, '#fff', -.55, -.72, -.12), h, disc(.36, .2, '#2a3cff', 1.1, .95, .2), box(.34, .09, .1, .04, '#fff', 1.1, .95, .32), box(.09, .34, .1, .04, '#fff', 1.1, .95, .32));
  },
  tiktok() {
    const s = screen(1.16, 2.2, 320, (c, w, h) => {
      c.fillStyle = '#ff2f6d'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffc928'; c.beginPath(); c.arc(w / 2, 250, 120, 0, 7); c.fill();
      c.fillStyle = '#fff'; c.beginPath(); c.moveTo(130, 190); c.lineTo(130, 310); c.lineTo(226, 250); c.fill();
      for (let i = 0; i < 3; i++) { c.fillStyle = '#fff'; c.beginPath(); c.arc(280, 380 + i * 52, 17, 0, 7); c.fill(); }
      rr(c, 20, 500, 200, 82, 16, '#fff'); rr(c, 32, 512, 58, 58, 10, '#2a3cff'); rr(c, 104, 520, 96, 12, 6, INK); rr(c, 104, 546, 62, 18, 9, '#ff2f6d');
    });
    s.position.set(0, 0, .125);
    const handle = mesh(new T.TorusGeometry(.24, .045, 12, 24, Math.PI), INK, .82, -.28, .42);
    return group(box(1.34, 2.5, .24, .11, INK), s, box(.95, .95, .36, .08, '#ffc928', .82, -.76, .42), handle, ball(.05, INK, .6, -.5, .6), ball(.05, INK, 1.04, -.5, .6));
  },
  email() {
    const f = new T.Shape(); f.moveTo(-1.2, .78); f.lineTo(1.2, .78); f.lineTo(0, -.28);
    const letter = box(1.9, 1.3, .08, .04, '#fff', 0, .62, -.06);
    return group(letter, box(1.2, .1, .1, .04, '#ff9bc6', 0, 1.03, -.05), box(2.6, 1.75, .3, .1, '#2a3cff', 0, -.05, 0), flat(f, .06, '#5a69ff', 0, -.02, .15), disc(.24, .12, '#ff3a20', 0, -.3, .28));
  },
  ai() {
    return group(box(2, 1.55, 1.3, .32, '#fff'), box(1.6, 1, .2, .2, INK, 0, .02, .6), tube(.11, .16, mat('#ffc928', {emissive: '#ffc928', emissiveIntensity: .5}), -.36, .1, .7), tube(.11, .16, mat('#ffc928', {emissive: '#ffc928', emissiveIntensity: .5}), .36, .1, .7),
      box(.4, .07, .06, .03, '#fff', 0, -.25, .7), tube(.05, .35, INK, 0, .95, 0), ball(.18, '#ff3a20', 0, 1.25, 0), box(.24, .6, .6, .1, '#ff7a2f', -1.06, 0, 0), box(.24, .6, .6, .1, '#ff7a2f', 1.06, 0, 0), box(1.1, .34, .9, .14, '#2a3cff', 0, -.95, 0));
  },
  seo() {
    const ring = mesh(new T.TorusGeometry(.85, .17, 20, 48), '#ff3a20'), glass = disc(.8, .06, mat('#8fd0ff', {transparent: true, opacity: .55, roughness: .05}), 0, 0, 0);
    const neck = tube(.1, .25, '#fff', .76, -.76, 0), hand = tube(.2, .85, '#2a3cff', 1.24, -1.24, 0); neck.rotation.z = hand.rotation.z = Math.PI / 4;
    const bars = [.3, .5, .75].map((h, i) => box(.2, h, .14, .05, ['#ffc928', '#ff9bc6', '#2a3cff'][i], -.3 + i * .3, -.38 + h / 2, .1));
    const g = group(ring, glass, neck, hand, ...bars); g.children.forEach(c => { c.position.x -= .35; c.position.y += .35; }); return g;
  }
};

const stages = Object.fromEntries($$('.stage').map(s => [s.dataset.object, s]));
const hero = $('.hero'), together = $('.together'), contact = $('.contact'), caps = $$('.cap');
// [x, y, z, size] as fractions of half the view, for wide and tall screens
const heroWide = {store: [-.46, -.2, .3, .78], site: [.7, .44, -.6, .56], social: [-.16, -.2, .4, .66], tiktok: [.79, -.17, .8, .72], email: [-.77, -.16, .9, .6], ai: [.5, -.2, 1.1, .74], seo: [.17, -.02, .6, .64]};
const heroTall = {store: [-.6, .12, .3, .84], site: [.62, .2, -.4, .74], social: [.02, .13, .5, .62], tiktok: [.64, -.13, .8, .74], email: [-.64, -.16, .8, .66], ai: [.06, -.15, 1, .76], seo: [-.02, .44, .6, .56]};
const locked = {site: [0, .1, 0, 1.25, 0], store: [-1.95, .95, .5, .85, .35], tiktok: [2.05, -.35, .7, .95, -.3], email: [-1.75, -1.05, .9, .8, .25], ai: [1.35, 1.45, .2, .72, -.2], seo: [.25, -1.15, 1.1, .8, 0], social: [-.15, 1.6, .3, .62, 0]};
const contactAt = {store: [.36, -.1], site: [.68, .2], social: [.78, -.14], tiktok: [.6, -.3], email: [.8, -.56], ai: [.38, -.62], seo: [.62, -.76]};

let bodies = [], renderer, scene, cam, H = 7.5, W = 12, drag = null, hot = null, sharp = 1;
try { start3D(); } catch (e) { $('#scene').remove(); console.warn('3D is off:', e.message); }

function start3D() {
  renderer = new T.WebGLRenderer({canvas: $('#scene'), alpha: true, antialias: true, powerPreference: 'high-performance'});
  renderer.toneMapping = T.NeutralToneMapping; renderer.toneMappingExposure = 1;
  scene = new T.Scene(); cam = new T.PerspectiveCamera(30, 1, .1, 60); cam.position.z = 14;
  const pm = new T.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .75;
  const key = new T.DirectionalLight('#fff', 2.2); key.position.set(-4, 7, 8); scene.add(key);
  bodies = order.map((id, i) => {
    const o = make[id](); scene.add(o); o.position.set((i - 3) * 1.6, 5 + i * .6, 0);
    return {id, o, i, v: new T.Vector3(), s: .8, spin: 0, spinV: 0, px: 0, py: 0, pr: 0};
  });
}
function size() {
  fitName();
  if (!renderer) return;
  renderer.setPixelRatio(Math.min(devicePixelRatio, innerWidth < 800 ? 1.75 : 1.5) * sharp);
  renderer.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix();
  H = 2 * 14 * Math.tan(Math.PI / 12); W = H * cam.aspect;
}
const unit = () => innerHeight / H;                       // pixels for one scene unit
const toX = px => (px - innerWidth / 2) / unit(), toY = py => (innerHeight / 2 - py) / unit();

function aim(b, t) {
  const vh = innerHeight, tall = innerWidth < 860, hr = hero.getBoundingClientRect(), tr = together.getBoundingClientRect(), cr = contact.getBoundingClientRect();
  const wob = calm ? 0 : Math.sin(t * .9 + b.i * 1.7), big = Math.min(W / 9.5, H / 7.5);
  if (hr.bottom > vh * .45) {
    const [x, y, z, s] = (tall ? heroTall : heroWide)[b.id];
    const k = tall ? W / 7 : big * .92, px = (mouse.x / innerWidth - .5) * -.5 * (1 + z), py = (mouse.y / vh - .5) * .35 * (1 + z);
    return {x: x * W / 2 + px, y: y * H / 2 + py + wob * .13, z, s: s * k, rx: .12 + wob * .08, ry: Math.sin(b.i * 2.1) * .5 + wob * .12, rz: Math.cos(b.i * 1.9) * .2};
  }
  if (tr.bottom > vh * .55) {
    const p = clamp(-tr.top / (tr.height - vh)), L = locked[b.id], k = tall ? W / 7 : Math.min(W / 9, H / 7.3), up = tall ? H * .09 : H * .1;
    if (p < .66) {
      const a = b.i / 7 * 6.283 + p * 5 + (calm ? 0 : t * .12), r = p < .33 ? 1 : .82;
      return {x: Math.cos(a) * W * .36 * r, y: Math.sin(a) * H * .25 * r + up, z: Math.sin(a * 2), s: .62 * k, rx: a, ry: a * .7, rz: p > .33 ? wob * .5 : 0, turn: 1};
    }
    return {x: L[0] * k, y: L[1] * k + up + wob * .02, z: L[2], s: L[3] * k, rx: .08, ry: L[4] + (mouse.x / innerWidth - .5) * .5, rz: 0};
  }
  if (cr.top < vh * .6) {
    const [x, y] = contactAt[b.id], k = tall ? W / 8.2 : big * .74;
    return {x: (tall ? (x - .6) * 2 : x) * W / 2, y: (tall ? y * .5 - .36 : y) * H / 2 + wob * .1 - Math.max(0, cr.top) / unit() * .6, z: b.i % 3 * .4, s: k * .85, rx: .1, ry: Math.sin(b.i) * .5, rz: Math.cos(b.i * 2) * .25};
  }
  const r = stages[b.id].getBoundingClientRect(), cy = clamp(r.top + r.height / 2, -vh * .7, vh * 1.7), q = (cy / vh - .5);
  return {x: toX(r.left + r.width / 2), y: toY(cy) + wob * .1, z: 0, s: Math.min(r.width, r.height) / unit() / 3.1, rx: .12 + q * .7, ry: (stages[b.id].parentNode.classList.contains('flip') ? -.42 : .42) + q * 1.3 + (mouse.x / innerWidth - .5) * .5, rz: wob * .04};
}
const P = new T.Vector3();
function step(dt, t) {
  let seen = false; hot = null;
  const n = Math.ceil(dt / .017), h = dt / n;
  for (const b of bodies) {
    const a = aim(b, t), p = b.o.position;
    if (drag?.b === b && drag.moved) {
      const k = 1 - p.z / 14, x = toX(mouse.x) * k, y = toY(mouse.y) * k;
      b.v.set((x - p.x) * 14, (y - p.y) * 14, 0); p.x += (x - p.x) * .35; p.y += (y - p.y) * .35;
    } else if (calm) p.set(a.x, a.y, a.z);
    else {
      const k = 26 - b.i * 1.3, c = 6.2;
      for (let i = 0; i < n; i++) {   // small steps keep the motion real-time on slow computers
        b.v.x += ((a.x - p.x) * k - b.v.x * c) * h; b.v.y += ((a.y - p.y) * k - b.v.y * c) * h; b.v.z += ((a.z - p.z) * k - b.v.z * c) * h;
        p.addScaledVector(b.v, h);
      }
    }
    const e = calm ? 1 : 1 - Math.exp(-5 * dt), R = b.o.rotation;
    for (let i = 0; i < n; i++) { b.spinV += (-b.spin * 12 - b.spinV * 3.4) * h; b.spin += b.spinV * h; }
    b.ry = (b.ry ?? a.ry) + (a.ry - (b.ry ?? a.ry)) * e;
    R.x += (a.rx - clamp(b.v.y * .05, -.5, .5) - R.x) * e; R.z += (a.rz - clamp(b.v.x * .05, -.6, .6) - R.z) * e; R.y = b.ry + b.spin;
    b.s += (a.s - b.s) * e; b.o.scale.setScalar(b.s);
    P.copy(p).project(cam); b.px = (P.x + 1) / 2 * innerWidth; b.py = (1 - P.y) / 2 * innerHeight; b.pr = b.s * 1.15 * unit();
    b.o.visible = b.py > -b.pr * 2 && b.py < innerHeight + b.pr * 2;
    seen ||= b.o.visible;
    if (b.o.visible && Math.hypot(mouse.x - b.px, mouse.y - b.py) < b.pr && (!hot || p.z > hot.o.position.z)) hot = b;
  }
  if (seen || step.was) renderer.render(scene, cam);
  step.was = seen;
}

/* ---------- Grab, throw, click ---------- */
const blocked = e => e.target.closest?.('a,button,summary,details,.rail,header');
addEventListener('pointermove', e => { mouse.x = e.clientX; mouse.y = e.clientY; mouse.seen = e.pointerType === 'mouse'; if (drag && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 7 && e.pointerType === 'mouse') { drag.moved = true; document.body.classList.add('grabbing'); } }, {passive: true});
const pick = e => bodies.filter(b => b.o.visible && Math.hypot(e.clientX - b.px, e.clientY - b.py) < b.pr).sort((a, b) => b.o.position.z - a.o.position.z)[0];
addEventListener('pointerdown', e => { if (e.button || blocked(e)) return; const b = pick(e); if (b) { drag = {b, x: e.clientX, y: e.clientY, moved: false}; if (e.pointerType === 'mouse') e.preventDefault(); } });
addEventListener('mousedown', e => { if (drag) e.preventDefault(); });
addEventListener('pointerup', e => {
  if (!drag) return;
  const {b, moved, x, y} = drag; drag = null; document.body.classList.remove('grabbing');
  if (moved || Math.hypot(e.clientX - x, e.clientY - y) > 9) { b.spinV = clamp(b.v.x, -14, 14); return; }
  const r = stages[b.id].getBoundingClientRect();
  if (r.top < innerHeight * .8 && r.bottom > 0) b.spinV = 22;
  else { b.spinV = 18; document.getElementById(b.id).scrollIntoView(); }
});
addEventListener('pointercancel', () => { drag = null; document.body.classList.remove('grabbing'); });

/* ---------- Sample cards follow the cursor ---------- */
$$('.card').forEach(c => {
  c.addEventListener('pointermove', e => { if (calm) return; const r = c.getBoundingClientRect(); c.style.setProperty('--x', ((e.clientX - r.left) / r.width - .5) * 2); c.style.setProperty('--y', ((e.clientY - r.top) / r.height - .5) * 2); });
  c.addEventListener('pointerleave', () => { c.style.setProperty('--x', 0); c.style.setProperty('--y', 0); });
});
$('.rail').addEventListener('keydown', e => { const d = {ArrowRight: 1, ArrowLeft: -1}[e.key]; if (d) { e.preventDefault(); e.currentTarget.scrollBy({left: d * 320, behavior: calm ? 'auto' : 'smooth'}); } });
const menu = $('.menu');
addEventListener('click', e => { if (!e.target.closest('.menu summary')) menu.open = false; });
addEventListener('keydown', e => { if (e.key === 'Escape' && menu.open) { menu.open = false; $('summary', menu).focus(); } });

/* ---------- Scroll: page colour, stretching headings, running names ---------- */
const sections = $$('[data-bg]'), stretch = $$('.stretch'), steps = $$('.how li'), run = $('.run');
let lastY = -1;
function onScroll() {
  if (scrollY === lastY) return; lastY = scrollY;
  const vh = innerHeight, now = sections.find(s => { const r = s.getBoundingClientRect(); return r.top <= vh * .52 && r.bottom > vh * .52; }) || sections[0];
  if (root.dataset.at !== (now.id || now.className)) { root.dataset.at = now.id || now.className; root.style.setProperty('--page', now.dataset.bg); root.style.setProperty('--text', now.dataset.fg); }
  root.classList.toggle('past', scrollY > vh * .6);
  const tr = together.getBoundingClientRect(), p = -tr.top / (tr.height - vh), on = p < -.25 ? -1 : p < .33 ? 0 : p < .66 ? 1 : 2;
  caps.forEach((c, i) => c.classList.toggle('on', i === on));
  for (const h of stretch) {
    const r = h.getBoundingClientRect(); if (r.bottom < -50 || r.top > vh + 50) continue;
    const k = calm ? .7 : 1 - clamp((r.top - vh * .2) / (vh * .75));
    [...h.children].forEach((s, i) => setW(s, 50 + clamp(k * 1.25 - i * .15) * 62));
  }
  for (const s of steps) { const r = s.getBoundingClientRect(); s.style.setProperty('--w', 50 + (calm ? .8 : 1 - clamp((r.top - vh * .3) / (vh * .6))) * 100 + '%'); }
  const rr2 = run.getBoundingClientRect(); if (rr2.bottom > -200 && rr2.top < vh + 200) run.style.transform = `translateX(${calm ? 0 : -(1 - rr2.top / vh) * innerWidth * .45 }px)`;
}

let prev = performance.now(), slow = 0;
function frame(ms) {
  const gap = ms - prev, dt = clamp(gap / 1000, .001, .25); prev = ms;
  if (renderer && gap < 400) {          // ease off the sharpness if this computer is struggling
    slow += ((gap > 26 ? 1 : 0) - slow) * .03;
    if (slow > .7 && sharp > .6) { sharp *= .82; slow = 0; renderer.setPixelRatio(renderer.getPixelRatio() * .82); renderer.setSize(innerWidth, innerHeight, false); }
  }
  onScroll(); if (!calm && scrollY < innerHeight) swell();
  if (renderer) { step(dt, ms / 1000); document.body.classList.toggle('grab', !!hot && mouse.seen); }
  requestAnimationFrame(frame);
}
let wait; addEventListener('resize', () => { clearTimeout(wait); wait = setTimeout(() => { lastY = -1; size(); }, 80); });
size(); document.fonts.ready.then(() => { lastY = -1; fitName(); });
requestAnimationFrame(frame);
