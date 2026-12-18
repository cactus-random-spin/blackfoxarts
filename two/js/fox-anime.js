/* The running fox, hand-drawn anime look: ink outline around each part, hard two-tone shading, big amber eye.
   makeFox(svg) -> pose(phase, run, t) ; feet stand on y = 0, it looks to the right. Same motion as fox.js. */
window.makeFox = function (svg) {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg', el = (n, a, p) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); (p || svg).append(e); return e; };
  const C = { ink: '#1b1412', base: '#2a2c39', light: '#4a5069', dark: '#17181f', cream: '#f4e8cf', creamS: '#d9c19b', ear: '#b9684f', eye: '#f0b032' };
  const mix = (a, b, t) => a + (b - a) * t, f = v => v.toFixed(1), P = (x, y) => ({ x, y }), id = 'fx' + Math.random().toString(36).slice(2, 7);
  svg.setAttribute('viewBox', '-260 -300 490 318');
  const defs = el('defs', {});
  defs.innerHTML = `<filter id="${id}o" x="-20%" y="-20%" width="140%" height="140%"><feMorphology in="SourceAlpha" operator="dilate" radius="2.4" result="d"/><feFlood flood-color="${C.ink}"/><feComposite in2="d" operator="in" result="o"/><feMerge><feMergeNode in="o"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    <clipPath id="${id}b"><path/></clipPath><clipPath id="${id}t"><path/></clipPath>`;
  const bodyClip = defs.querySelector(`#${id}b path`), tailClip = defs.querySelector(`#${id}t path`), O = `url(#${id}o)`;
  el('ellipse', { cx: 0, cy: 2, rx: 150, ry: 12, fill: '#000', opacity: .16 });
  const gTail = el('g', { filter: O }), tail = el('path', { fill: C.base }, gTail), tailLit = el('path', { fill: C.light, 'clip-path': `url(#${id}t)` }, gTail), tip = el('path', { fill: C.cream }, gTail), tipS = el('path', { fill: C.creamS, 'clip-path': `url(#${id}t)` }, gTail);
  const gFar = el('g', { filter: O }), legsFar = el('path', { fill: C.dark }, gFar);
  const gBody = el('g', { filter: O }), body = el('path', { fill: C.base }, gBody), bodyLit = el('ellipse', { fill: C.light, 'clip-path': `url(#${id}b)` }, gBody), belly = el('ellipse', { fill: C.dark, 'clip-path': `url(#${id}b)` }, gBody);
  const gLegs = el('g', { filter: O }), legs = el('path', { fill: C.base }, gLegs), paws = el('path', { fill: C.dark }, gLegs);
  const head = el('g', {}), ruff = el('path', { fill: C.cream, d: 'M0 0C14 10 18 30 10 48L2 40 0 56-8 44-12 58-18 42-26 50C-28 30-20 10 0 0Z' }, gBody), hs = el('g', { filter: O }, head);
  el('path', { fill: C.dark, d: 'M0-28 18-88 38-22Z' }, hs);
  el('path', { fill: C.base, d: 'M-40 26C-46-8-30-38 0-40C26-42 42-28 54-14C66-6 80 0 90 4C97 7 96 15 88 18C74 23 58 26 46 28C34 42 10 52-18 58Z' }, hs);
  el('path', { fill: C.light, d: 'M-34-6C-28-30-6-38 18-36C34-34 46-24 56-12C40-22 20-26 0-22C-14-19-26-12-34-6Z' }, hs);
  el('path', { fill: C.cream, d: 'M88 18C74 23 58 26 46 28C38 37 28 43 16 47L24 39 10 42 20 33 6 33C22 24 40 16 60 12C70 10 80 12 88 18Z' }, hs);
  el('path', { fill: C.creamS, d: 'M46 28C38 37 28 43 16 47L24 39 10 42 20 33C30 31 40 30 46 28Z' }, hs);
  el('path', { fill: C.base, d: 'M-32-12-22-100 20-30Z' }, hs); el('path', { fill: C.ear, d: 'M-20-30-16-80 6-34Z' }, hs);
  el('path', { fill: C.cream, d: 'M-20-30-12-46-14-36-6-44-8-33Z', opacity: .9 }, hs);
  const eyeG = el('g', {}, head);
  el('path', { fill: C.eye, stroke: C.ink, 'stroke-width': 2.5, d: 'M13-10C19-24 39-24 45-6C35 3 20 3 13-10Z' }, eyeG);
  el('ellipse', { fill: C.ink, cx: 32, cy: -9, rx: 4.5, ry: 7.5 }, eyeG); el('circle', { fill: '#fff', cx: 35, cy: -14, r: 2.4 }, eyeG);
  const lid = el('path', { fill: C.base, stroke: C.ink, 'stroke-width': 2.5, d: 'M13-10C19-24 39-24 45-6C35-2 20-2 13-10Z', visibility: 'hidden' }, head);
  el('path', { fill: 'none', stroke: C.ink, 'stroke-width': 3, 'stroke-linecap': 'round', d: 'M10-17C22-29 40-27 48-15' }, head);
  el('circle', { fill: C.ink, cx: 88, cy: 7, r: 7.5 }, head); el('circle', { fill: '#fff', cx: 90, cy: 4, r: 2, opacity: .8 }, head);
  el('path', { fill: 'none', stroke: C.ink, 'stroke-width': 2, 'stroke-linecap': 'round', d: 'M84 18C74 22 64 23 56 22' }, head);
  head.setAttribute('filter', '');

  function limb(pts, w) {
    const L = [], R = [], n = pts.length;
    for (let i = 0; i < n; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], g = Math.atan2(b.y - a.y, b.x - a.x), nx = -Math.sin(g), ny = Math.cos(g), r = w[i] / 2; L.push(P(pts[i].x + nx * r, pts[i].y + ny * r)); R.push(P(pts[i].x - nx * r, pts[i].y - ny * r)); }
    const e0 = pts[0], e1 = pts[n - 1], g0 = Math.atan2(pts[1].y - e0.y, pts[1].x - e0.x), g1 = Math.atan2(e1.y - pts[n - 2].y, e1.x - pts[n - 2].x);
    const q = [...L, P(e1.x + Math.cos(g1) * w[n - 1] * .5, e1.y + Math.sin(g1) * w[n - 1] * .5), ...R.reverse(), P(e0.x - Math.cos(g0) * w[0] * .5, e0.y - Math.sin(g0) * w[0] * .5)];
    let d = ''; q.forEach((p, i) => { const z = q[(i + 1) % q.length]; d += (i ? 'Q' + f(p.x) + ' ' + f(p.y) + ' ' : 'M') + f((p.x + z.x) / 2) + ' ' + f((p.y + z.y) / 2); }); return d + 'Z';
  }
  function knee(a, b, l1, l2, dir) { const dx = b.x - a.x, dy = b.y - a.y, d = Math.min(Math.hypot(dx, dy), l1 + l2 - .5), g = Math.atan2(dy, dx), c = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)))); return P(a.x + Math.cos(g + dir * c) * l1, a.y + Math.sin(g + dir * c) * l1); }
  function foot(p, reach, lift) { p = (p % 1 + 1) % 1; const st = .38; if (p < st) return P(mix(reach, -reach, p / st), 0); const q = (p - st) / (1 - st), e = q * q * (3 - 2 * q); return P(mix(-reach, reach, e), -Math.sin(q * Math.PI) * lift); }
  const pawD = (F) => `M${f(F.x - 10)} ${f(F.y + 3)}C${f(F.x - 10)} ${f(F.y - 8)} ${f(F.x + 18)} ${f(F.y - 8)} ${f(F.x + 20)} ${f(F.y + 3)}Z`;

  return function pose(ph, run, t) {
    const w = ph * 2 * Math.PI, bob = Math.sin(w + .6) * 11 * run, pitch = Math.sin(w - .5) * .09 * run, st = Math.sin(w + 2.4) * 11 * run, br = Math.sin(t * .0022) * 1.6 * (1 - run);
    const rot = (x, y) => P(x * Math.cos(pitch) - y * Math.sin(pitch), -120 + bob + br + x * Math.sin(pitch) + y * Math.cos(pitch)), H = rot(-60 - st, 0), S = rot(54 + st, 2);
    let pd = '';
    const hind = (o, far) => { const g = foot(ph + o, 74, 46), x = H.x - 4 + mix(far ? 20 : -10, g.x, run), F = P(x, mix(0, g.y, run) - 5), h = P(F.x - 13 - 8 * run, F.y - 38), k = knee(P(H.x, H.y + 6), h, 48, 46, -1); if (!far) pd += pawD(F); return limb([P(H.x - 4, H.y - 2), P((H.x + k.x) / 2 - 2, (H.y + k.y) / 2 + 2), k, h, F, P(F.x + 14, F.y + 1)], [58, 40, 20, 11, 10, 8]); };
    const fore = (o, far) => { const g = foot(ph + o, 78, 52), x = S.x + 4 + mix(far ? 18 : -4, g.x, run), F = P(x, mix(0, g.y, run) - 5), k = knee(P(S.x, S.y + 6), P(F.x - 4, F.y - 8), 56, 54, 1); if (!far) pd += pawD(F); return limb([P(S.x, S.y + 4), k, P(F.x - 3, F.y - 8), P(F.x + 11, F.y + 1)], [40, 16, 10, 8]); };
    legsFar.setAttribute('d', hind(.13, 1) + fore(.64, 1)); legs.setAttribute('d', hind(0, 0) + fore(.5, 0)); paws.setAttribute('d', pd);
    const N = P(S.x + 36, S.y - 34), mx = (H.x + S.x) / 2;
    const bd = `M${f(N.x - 4)} ${f(N.y - 20)}C${f(S.x - 10)} ${f(S.y - 40)} ${f(mx)} ${f(H.y - 32)} ${f(H.x - 4)} ${f(H.y - 32)}C${f(H.x - 36)} ${f(H.y - 30)} ${f(H.x - 38)} ${f(H.y + 14)} ${f(H.x - 6)} ${f(H.y + 26)}C${f(mx - 6)} ${f(H.y + 16)} ${f(mx + 14)} ${f(S.y + 32)} ${f(S.x + 4)} ${f(S.y + 36)}C${f(S.x + 34)} ${f(S.y + 34)} ${f(S.x + 48)} ${f(S.y)} ${f(N.x + 22)} ${f(N.y + 16)}Z`;
    body.setAttribute('d', bd); bodyClip.setAttribute('d', bd);
    bodyLit.setAttribute('cx', f(mx + 10)); bodyLit.setAttribute('cy', f((H.y + S.y) / 2 - 60)); bodyLit.setAttribute('rx', 140); bodyLit.setAttribute('ry', 46);
    belly.setAttribute('cx', f(mx)); belly.setAttribute('cy', f((H.y + S.y) / 2 + 52)); belly.setAttribute('rx', 110); belly.setAttribute('ry', 30);
    const R = P(H.x - 14, H.y - 12), n = 18, L = [], M = [], Cn = []; let x = R.x, y = R.y, a = mix(2.45, Math.PI + .08, run);
    for (let i = 0; i <= n; i++) { const u = i / n, r = 38 * Math.pow(Math.sin(Math.PI * Math.pow(u * .88 + .09, .86)), .8) * (1 + (i > 2 && i < n ? (i % 2 ? .06 : -.04) : 0)); L.push(P(x + Math.sin(a) * r, y - Math.cos(a) * r)); M.push(P(x - Math.sin(a) * r, y + Math.cos(a) * r)); Cn.push(P(x - Math.sin(a) * r * .15, y + Math.cos(a) * r * .15)); const bend = mix(.075 + Math.sin(t * .0021 - u * 2) * .045, Math.sin(w - u * 4.2) * .085, run); a += bend; x += Math.cos(a) * 9.2; y += Math.sin(a) * 9.2; }
    const poly = (A0, B0, a, b) => { const A = A0.slice(a, b + 1), B = B0.slice(a, b + 1).reverse(), q = [...A, ...B]; let d = ''; q.forEach((p, i) => { const z = q[(i + 1) % q.length]; d += (i ? 'Q' + f(p.x) + ' ' + f(p.y) + ' ' : 'M') + f((p.x + z.x) / 2) + ' ' + f((p.y + z.y) / 2); }); return d + 'Z'; };
    const td = poly(L, M, 0, n); tail.setAttribute('d', td); tailClip.setAttribute('d', td);
    tailLit.setAttribute('d', poly(M, Cn, 0, n)); tip.setAttribute('d', poly(L, M, 12, n)); tipS.setAttribute('d', poly(L, Cn, 12, n));
    ruff.setAttribute('transform', `translate(${f(N.x + 6)} ${f(N.y - 4)})`);
    head.setAttribute('transform', `translate(${f(N.x + 12)} ${f(N.y - 30 - bob * .35)}) scale(1.18) rotate(${f(pitch * -30 + mix(Math.sin(t * .0011) * 3, 4, run))})`);
    lid.setAttribute('visibility', t % 4300 < 130 ? 'visible' : 'hidden');
  };
};
