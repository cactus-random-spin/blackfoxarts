/* The running fox: a small flat puppet drawn by code. fox(svg) -> pose(phase, run, t) ; feet stand on y = 0, it looks to the right. */
window.makeFox = function (svg) {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg', INK = '#16161b', FAR = '#34343f', el = (n, a, p) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); (p || svg).append(e); return e; };
  const mix = (a, b, t) => a + (b - a) * t, f = v => v.toFixed(1), P = (x, y) => ({ x, y });
  svg.setAttribute('viewBox', '-250 -290 470 300');
  const tail = el('path', { fill: INK }), tip = el('path', { fill: '#fff6e3' }), legsFar = el('path', { fill: FAR }), body = el('path', { fill: INK }), legs = el('path', { fill: INK }), head = el('g', {});
  el('path', { fill: FAR, d: 'M2-24 22-80 34-18Z' }, head);
  el('path', { fill: INK, d: 'M-42 30C-44-10-28-38 2-38C26-38 40-24 50-12L88 5C94 8 93 16 86 17L48 25C34 40 6 52-20 60Z' }, head);
  el('path', { fill: '#fff6e3', d: 'M88 17 48 25C40 34 26 41 12 47C22 30 36 14 54 10Z' }, head);
  el('path', { fill: INK, d: 'M-32-14-22-92 16-32Z' }, head); el('path', { fill: '#ff6b35', d: 'M-19-32-16-72 4-35Z' }, head);
  el('circle', { fill: INK, cx: 88, cy: 7, r: 7.5 }, head);
  const eye = el('path', { fill: '#ffc72c', d: 'M15-9C20-21 38-20 43-5C34 2 21 1 15-9Z' }, head); el('circle', { fill: INK, cx: 32, cy: -9, r: 5 }, head);

  /* a limb: joints with widths, joined by straight-sided pieces and round joints */
  function limb(pts, w) {
    let d = ''; for (let i = 0; i < pts.length; i++) { const p = pts[i], r = w[i] / 2; d += `M${f(p.x - r)} ${f(p.y)}a${f(r)} ${f(r)} 0 1 0 ${f(2 * r)} 0a${f(r)} ${f(r)} 0 1 0 ${f(-2 * r)} 0Z`;
      if (i) { const q = pts[i - 1], s = w[i - 1] / 2, a = Math.atan2(p.y - q.y, p.x - q.x), nx = -Math.sin(a), ny = Math.cos(a); d += `M${f(q.x - nx * s)} ${f(q.y - ny * s)}L${f(q.x + nx * s)} ${f(q.y + ny * s)}L${f(p.x + nx * r)} ${f(p.y + ny * r)}L${f(p.x - nx * r)} ${f(p.y - ny * r)}Z`; } }
    return d;
  }
  function knee(a, b, l1, l2, dir) { const dx = b.x - a.x, dy = b.y - a.y, d = Math.min(Math.hypot(dx, dy), l1 + l2 - .5), g = Math.atan2(dy, dx), c = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)))); return P(a.x + Math.cos(g + dir * c) * l1, a.y + Math.sin(g + dir * c) * l1); }
  function foot(p, reach, lift) { p = (p % 1 + 1) % 1; const st = .38; if (p < st) return P(mix(reach, -reach, p / st), 0); const q = (p - st) / (1 - st), e = q * q * (3 - 2 * q); return P(mix(-reach, reach, e), -Math.sin(q * Math.PI) * lift); }

  return function pose(ph, run, t) {
    const w = ph * 2 * Math.PI, bob = Math.sin(w + .6) * 11 * run, pitch = Math.sin(w - .5) * .09 * run, st = Math.sin(w + 2.4) * 11 * run, br = Math.sin(t * .0022) * 1.6 * (1 - run);
    const rot = (x, y) => P(x * Math.cos(pitch) - y * Math.sin(pitch), -120 + bob + br + x * Math.sin(pitch) + y * Math.cos(pitch)), H = rot(-60 - st, 0), S = rot(54 + st, 2);
    const hind = (o, far) => { const g = foot(ph + o, 74, 46), x = H.x - 4 + mix(far ? 20 : -10, g.x, run), F = P(x, mix(0, g.y, run) - 5), h = P(F.x - 13 - 8 * run, F.y - 38), k = knee(P(H.x, H.y + 6), h, 48, 46, -1); return limb([P(H.x - 4, H.y - 2), P((H.x + k.x) / 2 - 2, (H.y + k.y) / 2 + 2), k, h, F, P(F.x + 14, F.y + 1)], [58, 46, 25, 12, 10, 8]); };
    const fore = (o, far) => { const g = foot(ph + o, 78, 52), x = S.x + 4 + mix(far ? 18 : -4, g.x, run), F = P(x, mix(0, g.y, run) - 5), k = knee(P(S.x, S.y + 6), P(F.x - 4, F.y - 8), 56, 54, 1); return limb([P(S.x, S.y + 4), k, P(F.x - 3, F.y - 8), P(F.x + 11, F.y + 1)], [46, 18, 10, 8]); };
    legsFar.setAttribute('d', hind(.13, 1) + fore(.64, 1)); legs.setAttribute('d', hind(0, 0) + fore(.5, 0));
    const N = P(S.x + 36, S.y - 34), mx = (H.x + S.x) / 2;
    body.setAttribute('d', `M${f(N.x - 4)} ${f(N.y - 20)}C${f(S.x - 10)} ${f(S.y - 40)} ${f(mx)} ${f(H.y - 30)} ${f(H.x - 4)} ${f(H.y - 30)}C${f(H.x - 34)} ${f(H.y - 28)} ${f(H.x - 36)} ${f(H.y + 14)} ${f(H.x - 6)} ${f(H.y + 24)}C${f(mx - 6)} ${f(H.y + 14)} ${f(mx + 14)} ${f(S.y + 30)} ${f(S.x + 4)} ${f(S.y + 34)}C${f(S.x + 34)} ${f(S.y + 32)} ${f(S.x + 48)} ${f(S.y)} ${f(N.x + 22)} ${f(N.y + 16)}Z`);
    /* tail: a thick curve, white at the end */
    const R = P(H.x - 14, H.y - 12), n = 16, L = [], M = []; let x = R.x, y = R.y, a = mix(2.45, Math.PI + .08, run);
    for (let i = 0; i <= n; i++) { const u = i / n, r = 34 * Math.pow(Math.sin(Math.PI * Math.pow(u * .88 + .09, .86)), .8); L.push(P(x + Math.sin(a) * r, y - Math.cos(a) * r)); M.push(P(x - Math.sin(a) * r, y + Math.cos(a) * r)); const bend = mix(.075 + Math.sin(t * .0021 - u * 2) * .045, Math.sin(w - u * 4.2) * .085, run); a += bend; x += Math.cos(a) * 9.6; y += Math.sin(a) * 9.6; }
    const poly = (a, b) => { const A = L.slice(a, b + 1), B = M.slice(a, b + 1).reverse(), q = [...A, ...B]; let d = ''; q.forEach((p, i) => { const z = q[(i + 1) % q.length]; d += (i ? 'Q' + f(p.x) + ' ' + f(p.y) + ' ' : 'M') + f((p.x + z.x) / 2) + ' ' + f((p.y + z.y) / 2); }); return d + 'Z'; };
    tail.setAttribute('d', poly(0, n)); tip.setAttribute('d', poly(11, n));
    head.setAttribute('transform', `translate(${f(N.x + 12)} ${f(N.y - 24 - bob * .35)}) rotate(${f(pitch * -30 + mix(Math.sin(t * .0011) * 3, 4, run))})`);
    eye.style.visibility = t % 4300 < 130 ? 'hidden' : '';
  };
};
