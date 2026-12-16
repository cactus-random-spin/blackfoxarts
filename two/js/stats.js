/* Audience measurement without cookies: three anonymous monthly counters
   (people, visits, time on site). Nothing about the visitor is sent or stored remotely. */
(function () {
  'use strict';
  const meta = document.querySelector('meta[name="stats-id"]'), NS = meta && meta.content; if (!NS) return;
  const API = 'https://abacus.jasoncameron.dev';
  const params = new URLSearchParams(location.search);
  const test = params.has('stats-test');                       // separate counters, for testing
  const local = /^(localhost|127\.|\[::1\]|$)/.test(location.hostname);
  const get = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const set = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) {} };

  // opt-out box in the privacy window (its text is replaced when the language changes)
  const sync = () => { const b = document.getElementById('statsOptOut'); if (b) b.checked = get('site-nostats') === '1'; };
  document.addEventListener('site-lang', sync); sync();
  document.addEventListener('change', e => { if (e.target.id === 'statsOptOut') set('site-nostats', e.target.checked ? '1' : null); });

  const allowed = () => get('site-nostats') !== '1' && navigator.doNotTrack !== '1' && !navigator.globalPrivacyControl;
  if (!test && (local || navigator.webdriver || params.has('notrack'))) return;

  const ns = test ? NS + '-test' : NS;
  const month = () => new Date().toISOString().slice(0, 7);
  const hit = k => { if (allowed()) fetch(`${API}/hit/${ns}/${month()}-${k}`, { keepalive: true, credentials: 'omit', referrerPolicy: 'no-referrer' }).catch(() => {}); };

  // a visit = one browser tab session; a person = one browser per month
  let counted = null; try { counted = sessionStorage.getItem('site-visit'); } catch (e) {}
  if (allowed() && !counted) {
    try { sessionStorage.setItem('site-visit', '1'); } catch (e) {}
    hit('visits');
    if (get('site-month') !== month()) { set('site-month', month()); hit('people'); }
  }

  // time: one tick per 15 s, only while the page is on screen and used during the last 2 minutes
  let last = Date.now();
  ['scroll', 'pointermove', 'pointerdown', 'keydown', 'touchstart'].forEach(t => addEventListener(t, () => { last = Date.now(); }, { passive: true }));
  let shown = 0;
  setInterval(() => {
    if (document.visibilityState !== 'visible' || Date.now() - last > 120000) return;
    if (++shown % 15 === 0) hit('ticks15s');
  }, 1000);
})();
