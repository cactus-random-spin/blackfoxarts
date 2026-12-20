/* The street: eight painted anime shop fronts. Each one is soft grey until the fox arrives, then its colour wipes in with the thing we make for it. */
(function () {
  'use strict';
  const K = '#3a302b', W = '#fbf6ea', Y = '#e6c27a', B = '#5b7fa6', P = '#e8bcbc', G = '#6f9a7a', R = '#d47e66', S = '#c3d8e2', M = '#c4dfc8', BR = '#b98552';
  const r = (x, y, w, h, f, c = '', q = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" class="${c}"${q ? ` rx="${q}"` : ''}/>`, c = (x, y, q, f, k = '') => `<circle cx="${x}" cy="${y}" r="${q}" fill="${f}" class="${k}"/>`, p = (d, f, k = '') => `<path d="${d}" fill="${f}" class="${k}"/>`, l = (d, s, w, k = '') => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" class="${k}"/>`;
  const awning = (x, y, n, w, h, a, b) => Array.from({ length: n }, (_, i) => p(`M${x + i * w} ${y}h${w}v${h}a${w / 2} ${w / 2} 0 0 1 ${-w} 0Z`, i % 2 ? b : a, i % 2 ? 'd' : '')).join('');
  const flower = (x, y, q, a, b, n = 6) => Array.from({ length: n }, (_, i) => c(+(x + Math.cos(i * 6.283 / n) * q).toFixed(1), +(y + Math.sin(i * 6.283 / n) * q).toFixed(1), q * .62, a)).join('') + c(x, y, q * .55, b, 'd');
  const loaf = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})">` + p('M-50 0C-64-40-34-52 0-52S64-40 50 0Z', BR) + l('M-24-38-14-16M2-42 12-18M28-38 36-18', W, 6, 'd') + '</g>';

  const shops = {
    photo: '', video: '', audio: '',
    bakery: r(0, -300, 440, 300, P) + p('M0-300A220 130 0 0 1 440-300Z', R) + c(220, -352, 34, W, 'd') + p('M220-386a34 34 0 0 1 0 68Z', Y) +
      r(36, -190, 232, 138, K, 'd') + r(36, -112, 232, 8, W) + loaf(86, -112, .62) + loaf(152, -112, .62) + loaf(218, -112, .62) + l('M70-58 100-100M104-58 130-100M140-58 160-100', BR, 15) + c(206, -66, 14, Y) + c(236, -66, 14, Y) + r(36, -52, 232, 12, R) +
      r(300, -190, 104, 190, B, 'd') + r(318, -172, 68, 92, S) + c(384, -62, 6, Y) + awning(20, -236, 8, 50, 30, R, W),
    barber: r(0, -330, 420, 330, B) + r(-14, -350, 448, 26, W, 'd') + r(30, -304, 360, 46, K, 'd') + l('M60-281h70M150-281h40M210-281h90M320-281h40', Y, 10) +
      r(150, -220, 236, 156, S, 'd') + c(268, -142, 62, W) + l('M240-168 292-112M296-168 244-112', K, 9) + c(236, -105, 12, K) + c(300, -105, 12, K) + r(150, -64, 236, 12, W) +
      r(24, -220, 96, 220, Y, 'd') + r(40, -202, 64, 104, K) + c(108, -84, 6, K) + awning(140, -240, 4, 64, 14, P, R),
    potter: r(0, -270, 440, 270, G) + p('M0-270V-380L147-270V-380L293-270V-380L440-270Z', Y) + r(0, -274, 440, 12, K, 'd') +
      p('M300 0V-130a54 54 0 0 1 108 0V0Z', P, 'd') + c(392, -70, 6, K) + c(354, -130, 24, G) + r(36, -220, 224, 160, W, 'd') + r(36, -142, 224, 8, K) + r(36, -60, 224, 12, Y) +
      p('M60-142c-18-20-8-40 6-46v-14h24v14c14 6 24 26 6 46Z', R) + p('M130-142l-12-52h64l-12 52Z', B) + c(222, -164, 22, P) + r(212, -198, 20, 16, P) + p('M54-60c0-40 60-40 60 0Z', B) + p('M136-60v-50h44v50Z', Y) + p('M200-60l10-58h24l10 58Z', R),
    florist: r(0, -290, 430, 290, W) + [0, 1, 2, 3].map(i => p(`M${i * 107.5}-290a53.75 60 0 0 1 107.5 0Z`, i % 2 ? R : P, i % 2 ? 'd' : '')).join('') + r(0, -296, 430, 14, G, 'd') +
      r(34, -224, 226, 148, G, 'd') + [[70, -126, R, Y], [118, -158, P, R], [168, -122, Y, R], [218, -156, W, Y]].map(a => l(`M${a[0]}-78V${a[1]}`, M, 7) + flower(a[0], a[1], 18, a[2], a[3])).join('') +
      r(300, -224, 96, 224, B, 'd') + r(316, -206, 64, 110, S) + c(380, -80, 6, Y) + [[40, R, Y, -92], [112, B, W, -116], [184, P, R, -88]].map(a => l(`M${a[0] + 26}-40V${a[3]}`, G, 7) + flower(a[0] + 26, a[3], 17, a[1], a[2], 7) + p(`M${a[0]}-50h52l-8 50h-36Z`, K, 'd')).join(''),
    cafe: r(0, -310, 440, 310, R) + r(-12, -330, 464, 28, K, 'd') + r(30, -212, 250, 160, Y, 'd') + [80, 155, 230].map(x => l(`M${x}-212v34`, K, 5) + p(`M${x - 24}-160a24 24 0 0 1 48 0Z`, K)).join('') + r(60, -92, 190, 10, K) + [90, 155, 220].map(x => p(`M${x - 13}-112h26v10a13 10 0 0 1-26 0Z`, W)).join('') + r(30, -52, 250, 12, W) +
      r(312, -212, 100, 212, W, 'd') + r(328, -194, 68, 106, G) + c(400, -74, 6, K) + awning(18, -258, 6, 67.4, 24, W, G)
  };
  const mark = '<path d="M5 3 17 13.5h14L43 3l3 25-14 8-8 9-8-9-14-8z"/>';
  const pops = {
    photo: `<g class="print">${r(150, -600, 140, 130, W, '', 4) + r(162, -588, 116, 86, S) + p('M162-502l40-32 28 20 24-16 26 28Z', G) + c(258, -566, 10, Y)}</g>` + l('M220-440v34M150-402h140', K, 12) + r(120, -626, 70, 34, K, '', 9) + r(90, -604, 260, 166, K, '', 22) + r(90, -566, 260, 12, BR) + c(220, -522, 62, W) + c(220, -522, 46, B) + c(220, -522, 24, K) + c(207, -535, 9, W) + r(290, -590, 44, 22, Y, '', 5) + `<g class="flash"><g transform="translate(34 -14)">${p('M312-579l12-40 9 35 35-19-23 31 38 9-40 7 21 35-33-23-11 38-7-40-35 21 23-33-38-9 40-9Z', W)}</g></g></g>`,
    video: l('M220-440v44M150-392h140', K, 12) + r(50, -680, 340, 240, K, '', 18) + r(68, -662, 304, 190, S) + p('M68-520c60-50 110-30 160-6s100-40 144-14v68H68Z', G) + c(110, -620, 18, Y) + `<g class="bounce">${c(220, -580, 42, W) + p('M206-602l38 22-38 22Z', R)}</g>` + r(68, -462, 304, 10, '#55555f') + r(68, -462, 304, 10, R, 'scrub'),
    audio: '<g transform="translate(0 190)">' + [[70, R, 0], [104, Y, 1], [138, G, 2], [302, G, 3], [336, Y, 4], [370, R, 5]].map(([x, f, i]) => `<rect class="bar" style="--i:${i}" x="${x - 9}" y="-650" width="18" height="140" rx="9" fill="${f}"/>`).join('') + l('M220-500v84M150-404h140', K, 12) + l('M160-560c0 70 120 70 120 0', K, 12) + r(172, -680, 96, 150, K, '', 48) + l('M188-650h64M184-622h72M184-594h72M188-566h64', W, 6) + '</g>',
    bakery: l('M120-400v-60M320-400v-60', K, 12) + r(50, -660, 340, 222, W, '', 14) + p('M50-646a14 14 0 0 1 14-14h312a14 14 0 0 1 14 14v22H50Z', K) + c(72, -642, 6, R) + c(92, -642, 6, Y) + c(112, -642, 6, M) + r(70, -604, 150, 146, Y, '', 4) + `<g class="bounce">${loaf(145, -504, 1.05)}</g>` + r(240, -600, 130, 18, K, '', 4) + r(240, -572, 100, 18, K, '', 4) + r(240, -540, 120, 8, '#b9b2a2') + r(240, -524, 130, 8, '#b9b2a2') + r(240, -496, 96, 36, R, 'press', 4) + `<path class="cursor" d="M0 0 0 34 9 26 16 40 23 37 16 23 28 22Z" fill="${K}" stroke="${W}" stroke-width="3" transform="translate(300 -478)"/>`,
    barber: `<g transform="rotate(7 210 -480)">` + r(118, -668, 184, 336, K, '', 26) + r(130, -652, 160, 304, W, '', 16) + p('M130-636a16 16 0 0 1 16-16h128a16 16 0 0 1 16 16v40H130Z', R) + r(148, -634, 74, 14, W, '', 3) + [0, 1, 2, 3, 4].map(i => `<g class="slot" style="--i:${i}">` + r(146, -580 + i * 44, 128, 34, '#e6dccb', '', 6) + r(146, -580 + i * 44, 128, 34, [B, G, Y, P, R][i], 'fill', 6) + l(`M${236} ${-564 + i * 44}l9 9 16-18`, i == 2 || i == 3 ? K : W, 6, 'tick') + '</g>').join('') + '</g>',
    potter: l('M110-380h220', K, 14) + `<ellipse cx="220" cy="-404" rx="120" ry="24" fill="${K}"/><ellipse cx="220" cy="-412" rx="120" ry="24" fill="${R}"/><g class="vase" transform="translate(220 -412)"></g>`,
    florist: l('M110-340v-50M320-340v-50', K, 12) + r(34, -640, 362, 260, K, '', 10) + [0, 1, 2, 3, 4, 5, 6, 7].map(i => r(52 + i * 42, -630, 22, 14, W, '', 3) + r(52 + i * 42, -404, 22, 14, W, '', 3)).join('') + r(52, -606, 326, 168, S) + `<circle class="sunny" cx="120" cy="-560" r="26" fill="${Y}"/>` + r(52, -462, 326, 24, G) + `<g class="grow"><path class="stem" pathLength="1" d="M236-462C236-500 222-510 226-546" fill="none" stroke="${G}" stroke-width="9" stroke-linecap="round"/><g class="leaf">${p('M232-486c26-24 44-18 50-12-10 18-34 20-50 12Z', G)}</g><g class="bloom">${flower(226, -552, 27, R, Y, 7)}</g></g>` + r(52, -426, 326, 8, '#55555f') + r(52, -426, 326, 8, Y, 'scrub'),
    cafe: `<ellipse cx="205" cy="-350" rx="170" ry="26" fill="${K}"/><ellipse cx="205" cy="-358" rx="170" ry="26" fill="${W}"/>` + l('M318-520c66-12 76 92-8 92', W, 24) + p('M72-560h266c0 120-30 196-133 196S72-440 72-560Z', W) + `<ellipse cx="205" cy="-560" rx="133" ry="24" fill="${BR}"/><g transform="translate(149 -522) scale(2.35)" fill="${R}">${mark}</g><g transform="translate(149 -522) scale(2.35)" fill="${W}"><path d="m12 24 9 4.5-6 1.2zM36 24l-9 4.5 6 1.2z"/></g>` + [0, 1, 2].map(i => `<path class="steam" style="--i:${i}" d="M${150 + i * 55}-600c-16-18 16-30 0-50s12-26 2-42" fill="none" stroke="${K}" stroke-width="9"/>`).join('')
  };
  const FILE = { photo: 6, video: 7, audio: 8, bakery: 1, barber: 2, potter: 3, florist: 4, cafe: 5 }, names = Object.keys(shops), box = document.querySelector('.shops');
  /* painted anime shop fronts: a soft grey copy until the fox arrives, then the colour wipes in */
  names.forEach((n, i) => { const d = document.createElement('div'); d.className = 'shop shop--' + n; const src = `assets/anime/shop${FILE[n]}.webp`; d.innerHTML = `<img class="shade" src="${src}" alt="" draggable="false"><div class="color"><img src="${src}" alt="" draggable="false"></div><div class="popw"><svg class="pop" viewBox="-40 -720 520 720">${pops[n]}</svg></div>`; box.append(d); });
  const paints = [...document.querySelectorAll('.color')].map(c => [c, c.firstChild, -1]), skies = [...document.querySelectorAll('.sky i')];

  /* a vase on the wheel, turned in real 3D with flat colours */
  const vase = box.querySelector('.vase'), prof = [[34, 0], [58, 26], [78, 62], [80, 96], [62, 132], [34, 158], [26, 180], [40, 204]], N = 14, quads = [];
  const NS = 'http://www.w3.org/2000/svg'; for (let i = 0; i < (prof.length - 1) * N; i++) { const e = document.createElementNS(NS, 'path'); vase.append(e); quads.push(e); }
  const tone = [['#3f5f8a', '#5b7fa6', '#7f9cc0', '#a9bfd8'], ['#d9ceb6', '#efe4cd', '#fbf6ea', '#ffffff'], ['#b98f4a', '#d2a960', '#e6c27a', '#f2dcaf']];
  function turn(t) {
    let q = 0; for (let j = 0; j < prof.length - 1; j++) for (let i = 0; i < N; i++, q++) {
      const e = quads[q], a = i / N * 6.2832 + t * .0007, b = a + 6.2832 / N, m = (a + b) / 2, z = Math.sin(m); if (z < -.12) { e.setAttribute('d', ''); continue; }
      const [r0, y0] = prof[j], [r1, y1] = prof[j + 1], v = (R, y, g) => `${(Math.cos(g) * R).toFixed(1)} ${(-y + Math.sin(g) * R * .16).toFixed(1)}`;
      e.setAttribute('d', `M${v(r0, y0, a)}L${v(r0, y0, b)}L${v(r1, y1, b)}L${v(r1, y1, a)}Z`);
      const k = j === 2 || j === 3 ? (i % 2 ^ j % 2 ? 1 : 2) : 0, light = Math.max(0, Math.min(3, Math.floor((Math.cos(m - 2.3) * .5 + .5) * 3.2 + (y1 > 110 ? .5 : 0)))); e.setAttribute('fill', tone[k][light]); e.setAttribute('stroke', tone[k][light]); e.setAttribute('stroke-width', .8);
    }
  }

  /* ---------- scroll ---------- */
  const $ = s => document.querySelector(s), still = matchMedia('(prefers-reduced-motion:reduce)').matches, street = $('#street'), stage = $('.stage'), foxBox = $('.fox'), pose = makeFox($('.fox .foxi')), shopEls = [...document.querySelectorAll('.shop')], texts = [...document.querySelectorAll('.stop')], back = $('.back'), front = $('.front'), pins = [...document.querySelectorAll('.pins button')];
  const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, t) => a + (b - a) * t, ez = t => t * t * (3 - 2 * t), LAST = names.length;
  let backW = 1, W0, H0, top0, len, phone, gap, pos = -1, vel = 0, brake = 0, land = -1, ph = 0, run = 0, gait = 0, facing = 1, cur = -1, said = -2, moving = false, drawn = -99, jump = 0, last = 0;
  function size() { W0 = stage.clientWidth; H0 = stage.clientHeight; top0 = street.offsetTop; len = street.offsetHeight - H0; phone = W0 < H0 || W0 <= 860 && H0 > 500; gap = phone ? W0 * 1.2 : Math.max(W0 * .95, 700); backW = back.offsetHeight * 1084 / 756; pos = -1; }
  const where = () => { const x = cl((scrollY - top0) / len) * (LAST + .3), i = Math.floor(x), f = x - i; return Math.min(LAST, i + ez(cl((f - .34) / .44))); };
  function frame(t) {
    const dt = Math.min(50, t - last || 16); last = t; const seen = scrollY < top0 + len + H0;
    if (seen) {
      /* soft anime motion: the fox eases into a capped speed and brakes evenly onto each stop,
         the legs keep one steady gallop rhythm (not the scroll speed), and a stopping fox finishes its stride first */
      const to = where(); if (pos < 0 || still) { pos = to; vel = 0; } const was = pos, s = dt / 1000, VMAX = phone ? .85 : .7;
      { const A = VMAX * 2, d = to - pos, vs = Math.sign(d) * Math.min(VMAX, Math.sqrt(2 * A * Math.abs(d)) * .92);   /* ease in, cruise, even brake that ends on the stop */
        brake = Math.abs(vs) < Math.abs(vel) - 1e-4 ? Math.abs(vel) / A : 0;
        vel += cl(vs - vel, -A * s, A * s); pos += vel * s; if (Math.sign(to - pos) !== Math.sign(d) || Math.abs(to - pos) < .0004 && Math.abs(vel) < .06) { pos = to; vel = 0; } }
      const sp = Math.abs(vel) / VMAX; run += (cl(sp / .35) - run) * (1 - Math.pow(.02, s));
      if (Math.abs(vel) > .04) facing = vel > 0 ? 1 : -1; foxBox.classList.toggle('flip', facing < 0);
      const fr = ((ph % 1) + 1) % 1; if (sp > .12) gait = 1; else if (gait && (fr < .06 || fr > .97)) { gait = 0; ph = Math.round(ph); }
      if (gait) { let r = 1.9 * cl(sp / .6, .6, 1);   /* legs slow down with the fox */
        if (brake > .02) { if (land < 0) land = Math.ceil(ph + .6 * brake); r = cl((land - ph) / brake, .3, 3.2); } else land = -1;   /* time the last stride to end as the fox stops */
        ph += s * r; }
      if (pos !== was || cur < 0) {
        const at = phone ? .62 : .7; shopEls.forEach((e, i) => { const d = i + 1 - pos, x = W0 * at + d * gap, on = Math.abs(x - W0 / 2) < W0 / 2 + 420; e.style.display = on ? '' : 'none'; if (!on) return; e.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`; const q = cl((.66 - d) / .5); const c = paints[i]; if (c[2] !== q) { c[2] = q; const s = (100 - q * 100).toFixed(2); c[0].style.transform = `translate3d(-${s}%,0,0)`; c[1].style.transform = `translate3d(${s}%,0,0)`; } e.classList.toggle('on', q > .85 && d > -.42); });
        back.style.transform = `translate3d(${(-((pos * gap * .12) % backW)).toFixed(1)}px,0,0)`; front.style.transform = `translate3d(${(-(pos * gap) % 480).toFixed(1)}px,0,0)`;
        const n = Math.round(pos), say = Math.abs(pos - n) < (phone ? .46 : .2) ? n : -1; if (say !== said) { said = say; texts.forEach((e, i) => { e.classList.toggle('in', i === say); e.inert = i !== say; }); } if (n !== cur) { cur = n; stage.dataset.stop = n; skies.forEach((e, i) => e.classList.toggle('in', i === n)); pins.forEach((b, i) => b.setAttribute('aria-current', String(i + 1 === n))); }
      }
      const m = run > .04; if (m !== moving) { moving = m; stage.classList.toggle('moving', m); }
      const h = cl(1 - pos * 1.4), z = mix(1, phone ? 1.15 : 1.4, ez(h)), x = phone ? W0 * mix(.27, .5, h) : W0 * mix(.25, .66, ez(h)); jump = Math.max(0, jump - dt / 620); const j = Math.sin(jump * Math.PI) * -120;
      foxBox.style.transform = `translate3d(${x.toFixed(1)}px,${j.toFixed(1)}px,0) scale(${z.toFixed(3)})`; { /* drawn and moved every frame */ pose(ph + jump * .5, gait || jump > 0 ? 1 : 0, t); const pot = shopEls[names.indexOf('potter')]; if (pot.classList.contains('on') && pot.style.display !== 'none') turn(t); }
    }
    if (!still) requestAnimationFrame(frame);
  }
  foxBox.addEventListener('click', () => { if (!jump) jump = 1; });
  const go = i => scrollTo({ top: top0 + len * (i + .02) / (LAST + .3), behavior: still ? 'auto' : 'smooth' }); pins.forEach((b, i) => b.addEventListener('click', () => go(i + 1)));
  const anchor = $('#services'), place = () => { anchor.style.top = len / (LAST + .3) * 1.02 + 'px'; };
  addEventListener('resize', () => { size(); place(); if (still) frame(performance.now()); }); size(); place(); turn(0);
  if (still) { addEventListener('scroll', () => frame(performance.now()), { passive: true }); frame(1000); } else requestAnimationFrame(frame);

  /* small drawings move only while they are on screen */
  const eye = new IntersectionObserver(l => l.forEach(x => x.target.classList.toggle('live', x.isIntersecting))); document.querySelectorAll('.steps li').forEach(e => eye.observe(e));


  /* logo made of cut paper, once per visit */
  const root = document.documentElement, intro = $('#intro'); let over = false;
  const open = () => { if (over) return; over = true; root.classList.add('opened'); try { sessionStorage.setItem('intro2', '1'); } catch (e) {} setTimeout(() => intro.remove(), 1100); };
  if (root.classList.contains('no-intro')) { over = true; root.classList.add('opened'); intro.remove(); } else { root.classList.add('play'); setTimeout(open, 2300); ['pointerdown', 'keydown', 'wheel', 'touchmove'].forEach(e => addEventListener(e, open, { once: true, passive: true })); }
  window.STREET = { go, state: () => ({ pos, run, cur, vel, ph, gait }) };
})();
