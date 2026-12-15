/* Languages, menu, reveal, dialogs, form. No design decisions here. */
(function () {
  'use strict';
  const S = window.SITE, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* Both languages share one grid cell, one is visible: the box has the size of the longer text. */
  const els = $$('[data-i18n]'), first = new Map();
  els.forEach(el => {
    const k = el.dataset.i18n; first.set(el, el.innerHTML);
    if (S.texts[k] == null) { console.warn('No second language for', k); return; }
    if (el.matches('option, .modal__body')) return;
    const box = document.createElement('span'); box.className = 'i18n';
    [[S.main, el.innerHTML], [S.second, S.texts[k]]].forEach(([l, h]) => { const s = document.createElement('span'); s.lang = l; s.innerHTML = h; box.append(s); });
    el.replaceChildren(box);
  });
  const store = (k, v) => { try { return v === undefined ? localStorage.getItem(k) : localStorage.setItem(k, v); } catch (e) { return null; } };
  let lang = S.main;
  function setLang(l) {
    lang = l === S.second ? S.second : S.main;
    const two = lang === S.second; document.documentElement.lang = lang; document.documentElement.dataset.l = two ? '2' : '1';
    els.forEach(el => { if (!el.querySelector(':scope > .i18n') && S.texts[el.dataset.i18n] != null) el.innerHTML = two ? S.texts[el.dataset.i18n] : first.get(el); });
    $$('[data-lang]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
    document.dispatchEvent(new Event('site-lang'));
  }
  const q = new URLSearchParams(location.search).get('lang');
  setLang([S.main, S.second].includes(q) ? q : store('site-lang') || S.main);
  $$('[data-lang]').forEach(b => b.addEventListener('click', () => { setLang(b.dataset.lang); store('site-lang', lang); }));

  const header = $('.header'), onScroll = () => header.classList.toggle('scrolled', scrollY > 20);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  const burger = $('#burger'), nav = $('#nav');
  const menu = open => { nav.classList.toggle('open', open); header.classList.toggle('open', open); burger.setAttribute('aria-expanded', String(open)); document.body.style.overflow = open ? 'hidden' : ''; };
  burger.addEventListener('click', () => menu(!nav.classList.contains('open')));
  $$('a', nav).forEach(a => a.addEventListener('click', () => menu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape') menu(false); });

  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 });
  $$('.reveal').forEach(e => io.observe(e));

  $$('[data-open]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); $('#' + a.dataset.open).showModal(); }));
  $$('.modal').forEach(m => { $('.modal__close', m).addEventListener('click', () => m.close()); m.addEventListener('click', e => { if (e.target === m) m.close(); }); });

  const form = $('#contactForm'), status = $('#formStatus');
  if (form) form.addEventListener('submit', e => {
    e.preventDefault(); const ui = S.ui[lang]; let ok = true;
    $$('[required]', form).forEach(f => { const bad = !f.checkValidity() || !f.value.trim(); f.classList.toggle('invalid', bad); if (bad) ok = false; });
    if (!ok) { status.textContent = ui.invalid; return; }
    const d = Object.fromEntries(new FormData(form));
    location.href = `mailto:${S.mail}?subject=${encodeURIComponent(ui.subject + ' — ' + d.name)}&body=${encodeURIComponent(d.message + '\n\n—\n' + d.name + '\n' + d.email)}`;
    status.textContent = ui.sent;
  });
})();
