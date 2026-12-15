/* The fox behind the page. Frames rendered in Blender (ArtSource/film.py, skins.py) are played by the scroll;
   on the first screen the light follows the cursor, in "Work" the fox changes its coat. */
(function () {
  'use strict';
  const $ = s => document.querySelector(s), cv = $('#stage'), g = cv.getContext('2d', { alpha: false }), still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, t) => a + (b - a) * t, ez = t => t * t * (3 - 2 * t);
  const SET = { desk: { w: 1600, h: 1000, a: 40, b: 44, c: 16, step: 1 }, phone: { w: 780, h: 1400, a: 40, b: 44, c: 16, step: 2 } };
  const BG = { fox: ['#a8441f', '#0b1f27'], gelato: ['#23807b', '#0c3338'], kiln: ['#b5532f', '#47190f'], verdant: ['#7a3263', '#26101f'], lumen: ['#1b1258', '#060511'], paper: ['#1f6f90', '#0a2b3d'], halo: ['#7c2133', '#1d080d'] };
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), pal = Object.fromEntries(Object.entries(BG).map(([k, v]) => [k, v.map(rgb)]));
  const header = $('.header'), sec = { work: $('#work'), serv: $('.services'), price: $('#prices'), cont: $('#contact') }, btns = [...document.querySelectorAll('[data-skin]')], imgs = {};
  let W, H, kind, S, L = {}, A = 0, B = 0, C = 0, mx = .2, tx = .2, dirty = true, skin = 'fox', prev = 'fox', wipe = 1, dir = 1, hover = null, last = 0, hy = 0;
  const bg = pal.fox.map(c => [...c]);

  /* ---------- frames: the first one at once, then every 8th, 4th, ... so that scrolling works before all is here ---------- */
  /* A frame is kept packed; only the ones near the current scroll are unpacked, in the background, never while drawing. */
  const live = new Set(); let jobs = 0;
  const get = n => {
    const key = kind + '/' + n; if (imgs[key]) return imgs[key];
    const i = imgs[key] = { on: [], addEventListener(e, f) { this.on.push(f); } }, src = `assets/fox/${key}.webp`, done = ok => { i.ok = ok; dirty = true; i.on.splice(0).forEach(f => f()); };
    const plain = () => { const m = new Image(); m.onload = () => { i.src = m; done(true); }; m.onerror = () => done(false); m.src = src; };      // opened from the disk
    if (location.protocol === 'file:') plain(); else fetch(src).then(r => { if (!r.ok) throw 0; return r.blob(); }).then(b => { i.src = b; done(true); }).catch(plain);
    return i;
  };
  function unpack(i) { if (!i || !i.ok || i.bmp || i.busy || jobs >= 4) return; i.busy = true; jobs++; createImageBitmap(i.src).then(b => { i.bmp = b; live.add(i); dirty = true; }).catch(() => {}).then(() => { i.busy = false; jobs--; }); }
  function keep() {                                                  // nearest frames first, then the rest of the window; far ones are dropped
    const list = [], x = { a: A * S.a, b: B * S.b, c: C * (kind === 'phone' ? S.c : 2) }, o = want(), to = { a: o.a * S.a, b: o.b * S.b, c: o.c * (kind === 'phone' ? S.c : 2) }, add = n => { const i = imgs[kind + '/' + n]; if (i) list.push(i); };
    const on = o.close ? 'c' : B > 0 || o.b > 0 ? 'b' : 'a', at = btns.findIndex(b => b.dataset.skin === skin);
    if (skin !== 'fox') add('s_' + skin); if (wipe < 1 && prev !== 'fox') add('s_' + prev); if (hover) add('s_' + hover);
    const near = (s, n) => { const c = Math.round(x[s] / S.step) * S.step, d = to[s] >= x[s] ? 1 : -1; for (let k = 0; k <= n; k++) { add(name(s, c + d * k * S.step)); if (k && k <= 3) add(name(s, c - d * k * S.step)); } };
    near(on, 9); if (A < .1) { add('l_L'); add('l_R'); }
    if (o.i >= 0) { [o.i, o.i + 1, o.i - 1].forEach(k => btns[k] && add('s_' + btns[k].dataset.skin)); }
    if (on === 'a' && A > .6) add('s_' + btns[0].dataset.skin); if (on === 'a' && A > .9) { near('b', 3); add(name('a', S.a)); }
    if (on === 'b' && B < .15) { add('s_' + btns[btns.length - 1].dataset.skin); add(name('a', S.a)); near('a', 2); } if (scrollY > L.s) near('c', 4);
    list.forEach(unpack); const w = new Set(list); for (const i of live) if (!w.has(i) && live.size > 26) { i.bmp.close(); i.bmp = null; live.delete(i); }
  }
  const name = (s, i) => s + '_' + String(i).padStart(2, '0');
  function queue() {
    const k = kind, q = new Set(['l_L', 'l_R']);
    for (const st of [8, 4, 2, 1]) { for (const s of 'abc') for (let i = 0; i <= S[s]; i += st) if (i % S.step === 0) q.add(name(s, i)); if (st === 8) btns.forEach(b => q.add('s_' + b.dataset.skin)); }
    const list = [...q]; let busy = 0;
    const next = () => { while (busy < 5 && list.length && k === kind) { const i = get(list.shift()); if (i.ok) continue; busy++; const f = () => { busy--; next(); }; i.addEventListener('load', f, { once: true }); i.addEventListener('error', f, { once: true }); } };
    next();
  }
  function nearest(s, x) { let best = null, d = 99; for (let i = 0; i <= S[s]; i += S.step) { const im = imgs[kind + '/' + name(s, i)]; if (im && im.bmp && Math.abs(i - x) < d) { d = Math.abs(i - x); best = im; } } return best; }

  const measure = () => { const y = e => e.getBoundingClientRect().top + scrollY; L = { w: y(sec.work), wh: sec.work.offsetHeight, s: y(sec.serv), p: y(sec.price), c: y(sec.cont) }; dirty = true; };
  let dpr = 1;
  function size() {
    W = cv.clientWidth; H = cv.clientHeight; dpr = Math.min(devicePixelRatio || 1, kind === 'phone' || innerWidth <= 860 ? 1.75 : Math.max(1, Math.min(1.25, 1600 / W)));   // no more pixels than the frames have
    cv.width = W * dpr; cv.height = H * dpr;
    const k = W / H < 1 || W <= 860 ? 'phone' : 'desk';
    if (k !== kind) { kind = k; S = SET[k]; const f = get('a_00'); if (f.ok) queue(); else f.addEventListener('load', queue, { once: true }); }
    measure();
  }

  /* ---------- where the scroll is ---------- */
  function want() {
    const y = scrollY, vh = innerHeight, end = L.w + L.wh - vh, n = btns.length, from = L.w - vh * .12, q = (y - from) / ((end - L.w) * .93) * n;
    return { a: cl(y / (L.w - vh * .15)), b: cl((y - end - vh * .02) / (L.s + vh * .25 - end)), c: cl((y - L.c + vh) / vh), close: y > L.p, i: y > from && q < n ? Math.floor(cl(q, 0, n - 1)) : -1 };
  }
  function setSkin(k) {
    if (k === skin || (k !== 'fox' && !get('s_' + k).bmp)) return;
    const at = s => btns.findIndex(b => b.dataset.skin === s); dir = at(k) >= at(skin) ? 1 : -1; prev = skin; skin = k; wipe = still ? 1 : 0;
  }

  /* ---------- drawing ---------- */
  const dots = Array.from({ length: innerWidth < 861 ? 26 : 54 }, () => ({ x: Math.random(), y: Math.random(), z: .25 + Math.random(), s: Math.random() * 6.3 })), frac = v => (v % 1 + 1) % 1;
  function sparks(t, lift) {
    g.fillStyle = '#ffb27a';
    for (const d of dots) {
      const x = frac(d.x + Math.sin(t * .0002 + d.s) * .03 + (mx - .5) * .03 * d.z) * W, y = frac(d.y - t * .000014 * d.z - lift * d.z) * H;
      g.globalAlpha = (.18 + .5 * Math.abs(Math.sin(t * .0007 + d.s))) * Math.min(1, d.z); g.beginPath(); g.arc(x, y, .6 + d.z * 1.5, 0, 7); g.fill();
    }
    g.globalAlpha = 1;
  }
  /* the picture fills the screen; ax 1 = kept at the right edge, 0 = at the left */
  function place(im, ax, par, dx = 0) {
    if (!im || !im.bmp) return; const p = kind === 'phone', s = Math.max(W / S.w, H / S.h) * 1.015, w = S.w * s, h = S.h * s;
    const near = p ? 0 : Math.max(0, 1.56 - W / H) * .5 * W;                 // narrow windows: the fox steps aside from the text
    g.drawImage(im.bmp, near * mix(-.3, 1, ax) + (p ? (W - w) / 2 : mix(-W * .035, W - w, ax)) + (.5 - mx) * par + (p ? 0 : dx), p ? 0 : (H - h) * .35, w, h);
  }
  function wave(t, w) {                                              // wavy line that repaints the fox from below, or from above
    const y = dir > 0 ? mix(H * 1.08, -H * .08, w) : mix(-H * .08, H * 1.08, w), base = dir > 0 ? H : 0; g.beginPath(); g.moveTo(0, base);
    for (let x = 0; x <= W + 24; x += 24) g.lineTo(x, y + Math.sin(x * .011 + t * .004) * H * .028 + Math.sin(x * .023 - t * .003) * H * .014);
    g.lineTo(W, base); g.closePath(); g.clip();
  }
  const glow = document.createElement('canvas'), gl = glow.getContext('2d'); glow.width = 320; glow.height = 200; let glowKey = '';
  function draw(t, o) {
    const p = kind === 'phone', side = o.close ? 1 : 1 - ez(B), gx = p ? W * .6 : W * mix(.30, .76, side), gy = p ? H * .3 : H * .5, par = p ? 0 : 14;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const key = [gx, gy, W, H, ...bg.flat()].map(v => Math.round(v)).join();          // the glow is painted small, and only when it changes
    if (key !== glowKey) {
      glowKey = key; const k = glow.width / W, G = gl.createRadialGradient(gx * k, gy * k, 0, gx * k, gy * k, Math.max(W, H) * .62 * k); gl.setTransform(1, 0, 0, glow.height / (H * k), 0, 0);
      for (let i = 0; i <= 8; i++) { const u = i / 8, m = ez(u); G.addColorStop(u, `rgb(${bg[0].map((v, j) => Math.round(mix(v, bg[1][j], m)))})`); }
      gl.fillStyle = G; gl.fillRect(0, 0, glow.width, H * k);
    }
    const back = () => g.drawImage(glow, 0, 0, W, H); back();
    if (o.close) place(nearest('c', C * (kind === 'phone' ? S.c : 2)), 1, par * 1.6, W * (.09 + .04 * C));
    else if (B > 0) place(nearest('b', B * S.b), side, par);
    else if (A >= .985 && (skin !== 'fox' || wipe < 1)) {
      const pic = s => s === 'fox' ? nearest('a', S.a) : get('s_' + s);
      if (wipe < 1) { place(pic(prev), 1, par); g.save(); wave(t, ez(wipe)); back(); place(pic(skin), 1, par); g.restore(); } else place(pic(skin), 1, par);
    } else {
      place(nearest('a', A * S.a), 1, par);
      const q = cl(1 - A * 14), d = p ? Math.sin(t * .0006) * .7 : (mx - .62) * 2.2;
      if (q > 0 && !still) { g.globalAlpha = q * cl(Math.abs(d)); place(imgs[kind + (d < 0 ? '/l_L' : '/l_R')], 1, par); g.globalAlpha = 1; }
    }
    if (p) { const f = g.createLinearGradient(0, H * .30, 0, H * .62), e = bg[1].map(Math.round); f.addColorStop(0, `rgba(${e},0)`); f.addColorStop(1, `rgba(${e},.93)`); g.fillStyle = f; g.fillRect(0, H * .30, W, H); }
    if (!p && o.close) { const f = g.createLinearGradient(0, 0, 0, 130); f.addColorStop(0, 'rgba(11,31,39,.96)'); f.addColorStop(.55, 'rgba(11,31,39,.75)'); f.addColorStop(1, 'rgba(11,31,39,0)'); g.fillStyle = f; g.fillRect(0, 0, W, 130); }
    if (!still) sparks(t, scrollY / H * .12);
  }
  function frame(t) {
    const dt = Math.min(50, t - last || 16), o = want(), k = still ? 1 : 1 - Math.pow(.002, dt / 1000); last = t;
    const go = (v, to) => Math.abs(to - v) < .0005 ? to : v + (to - v) * k; A = go(A, o.a); B = go(B, o.b); C = go(C, o.c); mx += (tx - mx) * (still ? 0 : .06);
    const inWork = A > .985 && B < .02 && !o.close, hv = inWork && o.i >= 0 ? hover : null;
    setSkin(hv || (inWork && o.i >= 0 ? btns[o.i].dataset.skin : 'fox')); if (!inWork) wipe = 1; else wipe = Math.min(1, wipe + dt / 750);
    const on = o.i >= 0 ? o.i : scrollY > L.w ? btns.length - 1 : 0; btns.forEach((b, i) => b.classList.toggle('on', hv ? b.dataset.skin === hv : i === on));
    const aim = pal[inWork ? skin : 'fox'], cs = still ? 1 : 1 - Math.pow(.01, dt / 1000); bg.forEach((c, i) => c.forEach((v, j) => c[j] = mix(v, aim[i][j], cs)));
    keep();
    const covered = scrollY > L.p && scrollY + innerHeight < L.c; if (!covered && (!still || dirty)) { draw(t, o); dirty = false; }
    if (!still) requestAnimationFrame(frame);
  }

  addEventListener('pointermove', e => { if (e.pointerType !== 'touch') tx = e.clientX / W; }, { passive: true });
  btns.forEach((b, i) => {
    b.addEventListener('pointermove', e => { if (e.pointerType !== 'touch') hover = b.dataset.skin; }); b.addEventListener('pointerleave', () => hover = null);
    b.addEventListener('click', () => { hover = null; const vh = innerHeight; scrollTo({ top: L.w - vh * .12 + (i + .5) / btns.length * (L.wh - vh) * .93, behavior: still ? 'auto' : 'smooth' }); });
  });
  addEventListener('scroll', () => {
    const y = scrollY; hover = null; dirty = true; header.classList.toggle('dark', y + 44 > L.p && y + 44 < L.c);
    if (Math.abs(y - hy) > 4) { header.classList.toggle('away', y > hy && y > 160 && (W <= 860 || y + 90 < L.c)); hy = y; }
  }, { passive: true });
  addEventListener('resize', size); new ResizeObserver(measure).observe($('main'));
  size(); const w0 = want(); A = w0.a; B = w0.b; C = w0.c; hy = scrollY;
  if (still) setInterval(() => { keep(); if (dirty) frame(performance.now()); }, 120); else requestAnimationFrame(frame);
  window.FOX = { state: () => ({ A, B, C, skin, kind, ready: Object.values(imgs).filter(i => i.ok).length, all: Object.keys(imgs).length }) };
})();
