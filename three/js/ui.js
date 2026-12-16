/* Motion of the interface: headlines that rise word by word, buttons that fill from the cursor, steps that light up, the form. */
(function () {
  'use strict';
  const $$ = (s, r = document) => [...r.querySelectorAll(s)], root = document.documentElement; if (!root.classList.contains('gl')) return;
  /* headlines: every word in its own window */
  $$('h1 .i18n > span, h2 .i18n > span').forEach(s => { if (s.closest('dialog')) return; s.innerHTML = s.textContent.split(/ +/).map((w, i) => `<span class="w"><i style="--i:${i}">${w}</i></span>`).join(' '); });
  const heads = $$('main h1, main h2'), io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && e.target.classList.add('in')), { threshold: .3 }); heads.forEach(h => io.observe(h));
  let ready = false; document.addEventListener('site-lang', () => { if (!ready) return; heads.forEach(h => { if (!h.classList.contains('in')) return; h.classList.add('cut'); h.classList.remove('in'); h.offsetWidth; h.classList.remove('cut'); h.classList.add('in'); }); });
  requestAnimationFrame(() => { ready = true; root.classList.add('ready'); });
  /* the fill of a button starts where the cursor enters and leaves where it goes out */
  $$('.btn').forEach(b => ['pointerenter', 'pointerleave'].forEach(t => b.addEventListener(t, e => { const r = b.getBoundingClientRect(); b.style.setProperty('--x0', e.clientX - r.left + 'px'); b.style.setProperty('--y0', e.clientY - r.top + 'px'); })));
  /* steps light up one after another */
  const st = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('on', e.isIntersecting || e.boundingClientRect.top < 0)), { rootMargin: '0px 0px -28% 0px' }); $$('.steps li').forEach(l => st.observe(l));
  /* the plane leaves with a valid request */
  const f = document.getElementById('contactForm'); f.addEventListener('submit', () => { if (!f.querySelector('.invalid') && window.STAGE) STAGE.fly(); });
})();
