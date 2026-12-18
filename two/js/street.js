/* The street: five painted shops. Each one is grey until the fox arrives, then gets its colours and the thing we make for it floats up above it. */
(function () {
  'use strict';
  const A = 'assets/ghibli/', names = ['bakery', 'barber', 'potter', 'florist', 'cafe'], box = document.querySelector('.shops');
  names.forEach((n, i) => { const d = document.createElement('div'); d.className = 'shop shop--' + n; const img = `<img src="${A}shop${i + 1}.webp" alt="" decoding="async" draggable="false">`;
    d.innerHTML = `<div class="shade">${img}</div><div class="color"><div>${img}</div></div><div class="pop"><img src="${A}pop${i + 1}.webp" alt="" decoding="async" draggable="false"></div>`; box.append(d); });
  const paints = [...document.querySelectorAll('.color')].map(c => [c, c.firstChild, -1]), skies = [...document.querySelectorAll('.sky i')];

  /* ---------- scroll ---------- */
  const $ = s => document.querySelector(s), still = matchMedia('(prefers-reduced-motion:reduce)').matches, street = $('#street'), stage = $('.stage'), foxBox = $('.fox'), pose = makeFox($('.fox .foxi')), shopEls = [...document.querySelectorAll('.shop')], texts = [...document.querySelectorAll('.stop')], back = $('.back'), front = $('.front'), pins = [...document.querySelectorAll('.pins button')];
  const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, t) => a + (b - a) * t, ez = t => t * t * (3 - 2 * t), LAST = names.length;
  let tile = 480, W0, H0, top0, len, phone, gap, pos = -1, ph = 0, run = 0, cur = -1, said = -2, moving = false, drawn = -99, jump = 0, last = 0;
  function size() { W0 = stage.clientWidth; H0 = stage.clientHeight; top0 = street.offsetTop; len = street.offsetHeight - H0; phone = W0 < H0 || W0 <= 860 && H0 > 500; gap = phone ? W0 * 1.2 : Math.max(W0 * .95, 700); tile = front.offsetHeight * 2400 / 513 || 480; pos = -1; }
  const where = () => { const x = cl((scrollY - top0) / len) * (LAST + .3), i = Math.floor(x), f = x - i; return Math.min(LAST, i + ez(cl((f - .34) / .44))); };
  function frame(t) {
    const dt = Math.min(50, t - last || 16); last = t; const seen = scrollY < top0 + len + H0;
    if (seen) {
      const to = where(); if (pos < 0 || still) pos = to; const was = pos; pos += (to - pos) * (1 - Math.pow(.0015, dt / 1000)); if (Math.abs(to - pos) < .0004) pos = to;
      const px = (pos - was) * gap, speed = Math.abs(px) / dt; run += (cl(speed * 2.6) - run) * .16; ph += px / (phone ? 190 : 330) * .62 + (speed > .02 ? Math.sign(px) * dt * .0007 : 0);
      if (pos !== was || cur < 0) {
        const at = phone ? .5 : .7; shopEls.forEach((e, i) => { const d = i + 1 - pos, x = W0 * at + d * gap, on = Math.abs(x - W0 / 2) < W0 / 2 + 420; e.style.display = on ? '' : 'none'; if (!on) return; e.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`; const q = cl((.66 - d) / .5); const c = paints[i]; if (c[2] !== q) { c[2] = q; const s = (100 - q * 100).toFixed(2); c[0].style.transform = `translate3d(-${s}%,0,0)`; c[1].style.transform = `translate3d(${s}%,0,0)`; } e.classList.toggle('on', q > .85 && d > -.42); });
        back.style.transform = `translate3d(${(-pos * gap * .22).toFixed(1)}px,0,0)`; front.style.transform = `translate3d(${(-(pos * gap) % tile).toFixed(1)}px,0,0)`;
        const n = Math.round(pos), say = Math.abs(pos - n) < (phone ? .46 : .2) ? n : -1; if (say !== said) { said = say; texts.forEach((e, i) => { e.classList.toggle('in', i === say); e.inert = i !== say; }); } if (n !== cur) { cur = n; stage.dataset.stop = n; skies.forEach((e, i) => e.classList.toggle('in', i === n)); pins.forEach((b, i) => b.setAttribute('aria-current', String(i + 1 === n))); }
      }
      const m = run > .04; if (m !== moving) { moving = m; stage.classList.toggle('moving', m); }
      const h = cl(1 - pos * 1.4), z = mix(1, phone ? 1.25 : 1.75, ez(h)), x = phone ? W0 * mix(.36, .52, h) : W0 * mix(.25, .69, ez(h)); jump = Math.max(0, jump - dt / 620); const j = Math.sin(jump * Math.PI) * -120;
      foxBox.style.transform = `translate3d(${x.toFixed(1)}px,${j.toFixed(1)}px,0) scale(${z.toFixed(3)})`; if (still || t - drawn > 31) { drawn = t; /* drawn 30 times a second, moved every frame */ pose(ph + jump * .5, Math.max(run, jump > 0 ? .8 : 0), t); }
    }
    if (!still) requestAnimationFrame(frame);
  }
  foxBox.addEventListener('click', () => { if (!jump) jump = 1; });
  const go = i => scrollTo({ top: top0 + len * (i + .02) / (LAST + .3), behavior: still ? 'auto' : 'smooth' }); pins.forEach((b, i) => b.addEventListener('click', () => go(i + 1)));
  const anchor = $('#services'), place = () => { anchor.style.top = len / (LAST + .3) * 1.02 + 'px'; };
  addEventListener('resize', () => { size(); place(); if (still) frame(performance.now()); }); size(); place();
  if (still) { addEventListener('scroll', () => frame(performance.now()), { passive: true }); frame(1000); } else requestAnimationFrame(frame);

  /* small drawings move only while they are on screen */
  const eye = new IntersectionObserver(l => l.forEach(x => x.target.classList.toggle('live', x.isIntersecting))); document.querySelectorAll('.steps li').forEach(e => eye.observe(e));


  /* logo made of cut paper, once per visit */
  const root = document.documentElement, intro = $('#intro'); let over = false;
  const open = () => { if (over) return; over = true; root.classList.add('opened'); try { sessionStorage.setItem('intro2', '1'); } catch (e) {} setTimeout(() => intro.remove(), 1100); };
  if (root.classList.contains('no-intro')) { over = true; root.classList.add('opened'); intro.remove(); } else { root.classList.add('play'); setTimeout(open, 2300); ['pointerdown', 'keydown', 'wheel', 'touchmove'].forEach(e => addEventListener(e, open, { once: true, passive: true })); }
  window.STREET = { go, state: () => ({ pos, run, cur }) };
})();
