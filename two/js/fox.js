/* The fox: painted frames from Gemini (assets/ghibli/fox0..4.webp). makeFox(box) -> pose(phase, run, t).
   Standing still: fox0. Running: a four-frame gallop chosen from the phase, so it moves exactly as fast as the page scrolls. */
window.makeFox = function (box) {
  'use strict';
  const order = [3, 4, 2, 1], imgs = [0, 3, 4, 2, 1].map(n => { const i = new Image(); i.src = 'assets/ghibli/fox' + n + '.webp'; i.alt = ''; i.decoding = 'async'; i.draggable = false; box.append(i); return i; });
  let shown = -1;
  return function pose(ph, run) {
    const k = run < .18 ? 0 : 1 + Math.floor((((ph % 1) + 1) % 1) * 4);
    if (k !== shown) { if (shown >= 0) imgs[shown].classList.remove('on'); imgs[k].classList.add('on'); shown = k; }
  };
};
