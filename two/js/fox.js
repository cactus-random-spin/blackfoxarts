window.makeFox = function (box) {
  'use strict';
  // painted anime fox: one standing drawing + an 8-drawing run cycle (two strides), swapped only once decoded
  const src = ['fox0'].concat([0, 1, 2, 3, 4, 5, 6, 7].map(n => 'run' + n));
  const imgs = src.map(n => { const i = new Image(); i.src = 'assets/ghibli/' + n + '.webp'; i.alt = ''; i.draggable = false; i.ok = false; (i.decode ? i.decode() : Promise.resolve()).then(() => { i.ok = true; }, () => { i.ok = true; }); box.append(i); return i; });
  let shown = -1;
  return function pose(ph, run) {
    let k = run < .18 ? 0 : 1 + Math.floor((((ph / 2) % 1) + 1) % 1 * 8);
    if (!imgs[k].ok) k = shown >= 0 ? shown : 0;
    if (k !== shown) { if (shown >= 0) imgs[shown].classList.remove('on'); imgs[k].classList.add('on'); shown = k; }
  };
};
