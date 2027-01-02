gsap.registerPlugin(ScrollTrigger);
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, touch = matchMedia('(pointer:coarse)').matches, root = document.documentElement, lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
if (!touch) root.classList.add('hov');
let lenis; if (!touch && !calm && window.Lenis) { lenis = new Lenis({lerp: .14}); lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }

/* Menus and links */
const dds = $$('.dd'); addEventListener('click', e => dds.forEach(d => { if (!d.contains(e.target) || e.target.closest('a')) d.open = false; }));
/* Service cards are sticky, so jump to where each one starts in the page rather than to where it is stuck */
const cards = $$('.sv'), flow = el => { let y = $('.stack').getBoundingClientRect().top + scrollY; for (const c of cards) { if (c === el) return y; y += c.offsetHeight + 22; } };
$$('a[href^="#"]').forEach(a => a.addEventListener('click', e => { const t = $(a.getAttribute('href')); if (!t) return; e.preventDefault(); const y = Math.max(0, (t.matches('.sv') ? flow(t) : t.getBoundingClientRect().top + scrollY) - (t.id === 'journey' ? 0 : 86)); lenis ? lenis.scrollTo(y, {duration: 1.2}) : scrollTo({top: y, behavior: calm ? 'auto' : 'smooth'}); }));
if (touch) $$('.mail').forEach(a => { a.href = 'mailto:abiodunabiola714@gmail.com?subject=Project%20enquiry'; a.removeAttribute('target'); });
const chat = $('.chat'), fab = $('.fab'), setChat = o => { chat.classList.toggle('open', o); fab.setAttribute('aria-expanded', o); fab.setAttribute('aria-label', o ? 'Close chat' : 'Open chat'); };
fab.onclick = () => setChat(!chat.classList.contains('open')); addEventListener('click', e => { if (!chat.contains(e.target)) setChat(false); }); addEventListener('keydown', e => { if (e.key === 'Escape') { setChat(false); dds.forEach(d => { d.open = false; }); } });
$$('.flip').forEach(b => b.onclick = () => b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'));

/* The word in the headline changes */
const sw = $('.sw'), words = ['found', 'trusted', 'chosen', 'paid']; let w = 0;
const wide = t => { const s = document.createElement('span'); s.className = 'wd'; s.style.cssText = 'position:absolute;visibility:hidden'; s.textContent = t; sw.append(s); const n = s.getBoundingClientRect().width; s.remove(); return n; };
function swap() { const old = $('.wd', sw), nw = document.createElement('span'); w = (w + 1) % words.length; nw.className = 'wd'; nw.setAttribute('aria-hidden', true); nw.textContent = words[w]; const cs = getComputedStyle(sw); sw.style.width = wide(words[w]) + parseFloat(cs.paddingLeft) * 2 + 1 + 'px'; sw.append(nw); gsap.fromTo(nw, {yPercent: 110}, {yPercent: 0, duration: .6, ease: 'power3.out'}); gsap.to(old, {yPercent: -110, duration: .5, ease: 'power3.in', onComplete: () => old.remove()}); }
document.fonts.ready.then(() => { const cs = getComputedStyle(sw); sw.style.width = wide(words[0]) + parseFloat(cs.paddingLeft) * 2 + 1 + 'px'; if (!calm) setInterval(() => { if (!document.hidden && scrollY < innerHeight) swap(); }, 2600); });
addEventListener('resize', () => { sw.style.width = wide(words[w]) + parseFloat(getComputedStyle(sw).paddingLeft) * 2 + 1 + 'px'; });
if (!calm) { gsap.from('.ht>*', {y: 30, autoAlpha: 0, duration: .9, stagger: .09, ease: 'power3.out'}); gsap.from('.arch', {clipPath: 'inset(100% 0 0 0 round 999px 999px 30px 30px)', duration: 1.1, ease: 'power3.inOut'}); gsap.from('.arch img', {yPercent: 26, duration: 1.3, ease: 'power3.out', delay: .35}); gsap.from('.ev', {scale: .6, autoAlpha: 0, duration: .55, stagger: .22, delay: 1.1, ease: 'back.out(1.7)'}); }

/* The product film inside the journey */
const N = 80, cv = $('.film canvas'), cx = cv.getContext('2d', {alpha: false}), film = Array(N), ok = new Set(), order = []; let want = 0, shown = -1, started = false;
[16, 8, 4, 2, 1].forEach(s => { for (let i = 0; i < N; i += s) if (!order.includes(i)) order.push(i); });
function draw() { let b = -1; ok.forEach(i => { if (b < 0 || Math.abs(i - want) < Math.abs(b - want)) b = i; }); if (b >= 0 && b !== shown) { cx.drawImage(film[b], 0, 0, cv.width, cv.height); shown = b; } }
function load() { const i = order.shift(); if (i === undefined) return; const im = new Image(); im.onload = () => { film[i] = im; ok.add(i); draw(); load(); }; im.onerror = load; im.src = `f${String(i).padStart(2, '0')}.webp`; }
const begin = () => { if (!started) { started = true; for (let i = 0; i < 4; i++) load(); } }; addEventListener('load', () => setTimeout(begin, 600)); setTimeout(begin, 4000);
const js = $$('.jl li'), marks = [0, 38, 53, 65, 81, 96].map(f => f / 96);
const jour = s => { const k = lim(s.progress / .95); want = Math.round(k * (N - 1)); draw(); js.forEach((l, i) => { const q = lim((k - marks[i]) / (marks[i + 1] - marks[i])); l.style.setProperty('--p', q); l.classList.toggle('on', k >= marks[i] && (k < marks[i + 1] || i === js.length - 1)); }); };
ScrollTrigger.create({trigger: '.jour', start: 'top top', end: 'bottom bottom', onUpdate: jour, onRefresh: jour});

/* Service cards settle back as the next one arrives */
if (!calm) gsap.matchMedia().add('(min-width:821px)', () => { cards.slice(0, -1).forEach((c, i) => gsap.to(c, {scale: .94, ease: 'none', transformOrigin: '50% 0%', scrollTrigger: {trigger: cards[i + 1], start: 'top bottom', end: 'top 96px', scrub: true}})); });

/* Before and after */
const cmp = $('.cmp'), rg = $('.cmp input'); rg.oninput = () => cmp.style.setProperty('--c', rg.value + '%');
if (!calm) { const o = {v: 50}; ScrollTrigger.create({trigger: cmp, start: 'top 60%', once: true, onEnter: () => gsap.timeline().to(o, {v: 78, duration: .8, ease: 'power2.inOut', onUpdate: set}).to(o, {v: 24, duration: 1.2, ease: 'power2.inOut', onUpdate: set}).to(o, {v: 50, duration: .8, ease: 'power2.inOut', onUpdate: set})}); let held = false; rg.addEventListener('pointerdown', () => { held = true; }); function set() { if (!held) { rg.value = o.v; cmp.style.setProperty('--c', o.v + '%'); } } }

/* Steps and store check */
const st = $('.st'), sl = $$('.st li'); ScrollTrigger.create({trigger: st, start: 'top 78%', end: 'bottom 62%', onUpdate: s => step(s.progress), onRefresh: s => step(s.progress)}); function step(p) { if (calm) p = 1; st.style.setProperty('--p', p); sl.forEach((l, i) => l.classList.toggle('on', p > 0 && p >= i / 3 - .04)); }
if (!calm) { gsap.from('.pan li', {x: -24, autoAlpha: 0, duration: .5, stagger: .28, ease: 'power2.out', scrollTrigger: {trigger: '.pan', start: 'top 72%'}}); gsap.from('.about img', {clipPath: 'inset(0 0 100% 0 round 32px)', duration: 1.1, ease: 'power3.inOut', scrollTrigger: {trigger: '.about', start: 'top 70%'}}); }
const pr = $('.prog'); ScrollTrigger.create({start: 0, end: 'max', onUpdate: s => { pr.style.transform = `scaleX(${s.progress})`; }});
document.fonts.ready.then(() => ScrollTrigger.refresh()); addEventListener('load', () => ScrollTrigger.refresh());
