/* The fox: painted frames (assets/ghibli/fox0..4.webp). makeFox(box) -> pose(phase, run, t).
   Standing still: fox0. Running: a four-frame gallop chosen from the phase, so it moves exactly as fast as the page scrolls.
   Every frame is decoded before the fox may use it (a frame not ready yet is skipped), so the fox never blinks out and never shows two poses. */
window.makeFox = function (box) {
  'use strict';
  const imgs = [0, 3, 4, 2, 1].map(n => { const i = new Image(); i.src = 'assets/ghibli/fox' + n + '.webp'; i.alt = ''; i.draggable = false; i.ok = false; (i.decode ? i.decode() : Promise.resolve()).then(() => { i.ok = true; }, () => { i.ok = true; }); box.append(i); return i; });
  let shown = -1;
  return function pose(ph, run) {
    let k = run < .18 ? 0 : 1 + Math.floor((((ph % 1) + 1) % 1) * 4);
    if (!imgs[k].ok) k = shown >= 0 ? shown : 0;
    if (k !== shown) { if (shown >= 0) imgs[shown].classList.remove('on'); imgs[k].classList.add('on'); shown = k; }
  };
};
