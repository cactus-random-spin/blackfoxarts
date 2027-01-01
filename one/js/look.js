/* The logo at the start, the light that follows the cursor on the fox, the fox that changes its material. Plain images, no canvas. */
(function () {
  'use strict';
  const $ = s => document.querySelector(s), root = document.documentElement, still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const load = i => i.decode ? i.decode().catch(() => {}) : Promise.resolve();

  /* ---------- logo: once per visit, any key, click or scroll skips it ---------- */
  const intro = $('#intro'); let over = false;
  function open() {
    if (over) return; over = true; root.classList.add('opened'); try { sessionStorage.setItem('intro', '1'); } catch (e) {}
    setTimeout(() => intro.remove(), 1300);
  }
  if (root.classList.contains('no-intro')) { over = true; root.classList.add('opened'); intro.remove(); }
  else {
    const hero = $('.hero__fox img');
    load(hero).then(() => { root.classList.add('play'); setTimeout(open, 2700); }); setTimeout(() => { root.classList.add('play'); setTimeout(open, 2700); }, 2500);
    ['pointerdown', 'keydown', 'wheel', 'touchmove'].forEach(e => addEventListener(e, open, { once: true, passive: true }));
  }

  /* ---------- hero: two more pictures with the light from the left and from the right ---------- */
  if (!still && matchMedia('(hover:hover) and (min-width:861px)').matches) {
    const L = $('[data-light=L]'), R = $('[data-light=R]'), hero = $('.hero');
    [L, R].forEach(i => i.src = i.dataset.src);
    Promise.all([load(L), load(R)]).then(() => {
      let to = 0, x = 0, run = false;
      const step = () => { x += (to - x) * .09; if (Math.abs(to - x) < .004) { x = to; run = false; } L.style.opacity = Math.max(0, -x); R.style.opacity = Math.max(0, x); if (run) requestAnimationFrame(step); };
      hero.addEventListener('pointermove', e => { to = Math.max(-1, Math.min(1, (e.clientX / innerWidth - .55) * 2.4)); if (!run) { run = true; requestAnimationFrame(step); } }, { passive: true });
    });
  }

  /* ---------- materials ---------- */
  const box = $('#coats'), A = $('.coats__a'), B = $('.coats__b'), btns = [...box.querySelectorAll('[data-skin]')], src = k => k === 'fox' ? 'assets/fox/desk/a_40.webp' : `assets/fox/desk/s_${k}.webp`;
  let now = box.dataset.coat, busy = false, want = null, touched = false, seen = false, timer = 0;
  const wave = (w, t) => { // everything below a wavy line
    const y = 108 - w * 116, p = []; for (let x = 0; x <= 100; x += 4) p.push(`${x}% ${(y + Math.sin(x * .16 + t * 5) * 2.6 + Math.sin(x * .33 - t * 4) * 1.3).toFixed(2)}%`);
    return `polygon(0 110%,${p.join()},100% 110%)`;
  };
  async function coat(k) {
    if (k === now) return; if (busy) { want = k; return; } busy = true; const dir = k;
    btns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.skin === k)));
    B.src = src(k); await load(B); box.dataset.coat = k;
    if (!still) await new Promise(done => {
      const s = performance.now(); const f = t => { const q = Math.min(1, Math.max(0, (t - s) / 900)), e = q * q * (3 - 2 * q); B.style.visibility = 'visible'; B.style.clipPath = wave(e, q); A.style.clipPath = `${wave(e, q).replace(/110%/g, '-10%')}`; q < 1 ? requestAnimationFrame(f) : done(); }; requestAnimationFrame(f);
    });
    A.src = src(k); await load(A); A.style.clipPath = ''; B.style.visibility = 'hidden'; now = dir; busy = false;
    if (want && want !== now) { const w = want; want = null; coat(w); } else want = null;
  }
  btns.forEach(b => b.addEventListener('click', () => { touched = true; clearInterval(timer); coat(b.dataset.skin); }));
  new IntersectionObserver(es => es.forEach(e => {
    clearInterval(timer); if (!e.isIntersecting) return;
    if (!seen) { seen = true; A.src = A.dataset.src; btns.forEach(b => { new Image().src = src(b.dataset.skin); }); }
    if (!touched && !still) timer = setInterval(() => coat(btns[(btns.findIndex(b => b.dataset.skin === now) + 1) % btns.length].dataset.skin), 3200);
  }), { threshold: .35 }).observe(box);
  window.LOOK = { coat, state: () => ({ now, busy, over }) };
})();
