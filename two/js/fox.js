window.makeFox = function (box) {
  'use strict';
  // anime cel-shaded fox rendered from 3D: one standing frame + a 48-frame gallop (one stride), picked every display frame.
  // Frames are swapped only once decoded; the standing frame loads first, the run frames right after.
  const RUN = 48, src = ['fox_stand'].concat(Array.from({ length: RUN }, (_, n) => 'fox' + String(n).padStart(2, '0')));
  const imgs = src.map((n, k) => { const i = new Image(); i.alt = ''; i.draggable = false; i.ok = false; i.decoding = 'async'; if (k) i.loading = 'eager'; i.src = 'assets/anime/' + n + '.webp'; (i.decode ? i.decode() : Promise.resolve()).then(() => { i.ok = true; }, () => { i.ok = true; }); box.append(i); return i; });
  let shown = -1;
  return function pose(ph, run) {
    let k = run < .18 ? 0 : 1 + Math.floor(((ph % 1) + 1) % 1 * RUN) % RUN;
    if (!imgs[k].ok) k = shown >= 0 && imgs[shown].ok ? shown : 0;
    if (k !== shown) { if (shown >= 0) imgs[shown].classList.remove('on'); imgs[k].classList.add('on'); shown = k; }
  };
};
