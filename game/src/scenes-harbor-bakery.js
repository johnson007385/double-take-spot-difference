// scenes-harbor-bakery.js — Levels 1 and 2.
// Each level: a painter that draws the whole scene, plus the list of designed
// differences. `changed(id)` is true only when painting Picture B, so every
// difference below is a deliberate mutation of the same drawing.

import {
  rect, circ, ell, line, poly, path, text, group, skyGradient,
  cloud, bird, lampPost, crate, barrel, cat, flowerPot, windowPane,
} from './svg-painters.js';

/* ================= Level 1 · Harbor at Dawn (5 differences) ================= */

function paintHarbor(g, changed, uid) {
  rect(g, 0, 0, 640, 480, skyGradient(g, uid, 'sky', '#8ec9e8', '#fde8c9'));
  circ(g, 512, 96, 62, '#ffd166', { opacity: 0.35 });
  circ(g, 512, 96, 44, '#ffd166');
  circ(g, 512, 96, 36, '#ffe29a');
  cloud(g, 150, 66, 1.05);
  cloud(g, 372, 46, 0.8);
  cloud(g, 588, 168, 0.7, '#ffffff', 0.8);
  bird(g, 250, 92, 1);
  bird(g, 300, 70, 0.8);
  bird(g, 420, 128, 0.9);
  bird(g, 96, 128, 0.75);
  if (changed('extra-bird')) bird(g, 196, 132, 0.95, '#7a3b2e');

  // distant headland + harbor houses
  path(g, 'M0 292 Q120 238 250 282 L250 320 L0 320 Z', '#7fae9c');
  path(g, 'M420 300 Q540 252 640 292 L640 320 L420 320 Z', '#8fbaa6');
  const house = (x, y, w, h, wall, roof) => {
    rect(g, x, y, w, h, wall, 3);
    poly(g, `${x - 6},${y} ${x + w / 2},${y - 26} ${x + w + 6},${y}`, roof);
    windowPane(g, x + 10, y + 14, 16, 20, true, '#5a4632');
    windowPane(g, x + w - 26, y + 14, 16, 20, false, '#5a4632');
    rect(g, x + w / 2 - 8, y + h - 30, 16, 30, '#6b4632', 3);
  };
  house(318, 238, 74, 66, '#f6e3c5', '#bc4b51');
  house(402, 250, 64, 56, '#f9dcc4', '#38618c');
  house(474, 240, 70, 64, '#eaf0d8', '#bc6c25');

  // lighthouse on the rocks (left)
  poly(g, '18,330 150,330 128,292 44,292', '#6c7a94');
  poly(g, '44,292 128,292 112,268 60,268', '#7d8cab');
  poly(g, '66,272 106,272 100,150 72,150', '#ffffff');
  poly(g, '70,226 102,226 100,196 72,196', '#d90429');
  poly(g, '68,268 104,268 103,248 69,248', '#d90429');
  rect(g, 64, 132, 44, 20, '#26324f', 4);
  circ(g, 86, 142, 9, '#ffe29a');
  poly(g, '58,132 114,132 86,106', '#bc4b51');
  windowPane(g, 78, 166, 16, 22, !changed('lighthouse-window'), '#26324f');
  rect(g, 76, 238, 20, 34, '#26324f', 8);

  // sea
  rect(g, 0, 318, 640, 162, skyGradient(g, uid, 'sea', '#2a9d8f', '#17616e'));
  for (const [x, y, w] of [[40, 352, 54], [170, 336, 40], [300, 356, 62], [470, 340, 48], [560, 368, 56], [90, 402, 44], [380, 404, 58], [520, 430, 64], [220, 438, 50], [30, 448, 58]]) {
    path(g, `M ${x} ${y} q ${w / 4} -9 ${w / 2} 0 q ${w / 4} 9 ${w / 2} 0`, 'none',
      { stroke: '#bfe8dd', 'stroke-width': 4, 'stroke-linecap': 'round', fill: 'none', opacity: 0.75 });
  }
  ell(g, 512, 330, 46, 7, '#ffd166', { opacity: 0.5 });
  ell(g, 512, 352, 34, 6, '#ffd166', { opacity: 0.4 });

  // big sailboat, centre
  const sail = changed('sail-color') ? '#118ab2' : '#e63946';
  line(g, 268, 196, 268, 348, '#6b4632', 6);
  poly(g, `276,206 276,330 356,330`, sail);
  poly(g, `260,216 260,330 196,330`, '#fff7e8');
  poly(g, '276,206 300,222 276,238', '#ffd166');
  line(g, 268, 196, 356, 330, '#5a4632', 2.5);
  line(g, 268, 196, 196, 330, '#5a4632', 2.5);
  path(g, 'M182 344 L372 344 L344 384 L214 384 Z', '#38618c');
  rect(g, 182, 344, 190, 10, '#ffd166');
  circ(g, 248, 364, 9, '#fff7e8'); circ(g, 248, 364, 5, '#26324f');
  circ(g, 292, 364, 9, '#fff7e8'); circ(g, 292, 364, 5, '#26324f');
  ell(g, 278, 394, 96, 9, '#0f4c5c', { opacity: 0.45 });

  // small fishing boat, right
  line(g, 522, 268, 522, 352, '#6b4632', 5);
  poly(g, '530,278 530,346 584,346', '#f4a259');
  poly(g, '514,288 514,346 470,346', '#fff7e8');
  path(g, 'M458 352 L596 352 L574 384 L482 384 Z', '#bc4b51');
  rect(g, 458, 352, 138, 9, '#fff7e8');
  ell(g, 527, 392, 68, 8, '#0f4c5c', { opacity: 0.45 });
  circ(g, 522, 262, 7, '#ffd166');

  // dock along the bottom-left with cargo and the harbor cat
  rect(g, 0, 404, 330, 16, '#8a5a3b');
  for (let x = 8; x < 330; x += 34) line(g, x, 404, x, 420, '#6f4527', 3);
  rect(g, 24, 420, 14, 44, '#6f4527'); rect(g, 160, 420, 14, 44, '#6f4527'); rect(g, 296, 420, 14, 44, '#6f4527');
  crate(g, 36, 360, 1);
  crate(g, 92, 360, 1, '#d9a05b');
  if (!changed('missing-crate')) crate(g, 64, 318, 0.95, '#e0aa63');
  barrel(g, 152, 352, 1);
  barrel(g, 196, 356, 0.9, '#b07d52');
  lampPost(g, 262, 404, 0.92, true);
  cat(g, 300, 406, 0.9, '#5c677d', '#ffd166');

  // buoy bobbing right of the dock
  if (!changed('missing-buoy')) {
    poly(g, '408,428 436,428 428,398 416,398', '#e63946');
    rect(g, 411, 412, 22, 9, '#ffffff');
    circ(g, 422, 392, 6, '#ffd166');
    ell(g, 422, 434, 26, 6, '#0f4c5c', { opacity: 0.5 });
  }
}

export const harborLevel = {
  id: 'harbor',
  name: 'Harbor at Dawn',
  time: 120,
  cardColor: '#8ec9e8',
  paint: paintHarbor,
  differences: [
    { id: 'sail-color', x: 306, y: 282, r: 52, label: 'the big sail changed colour' },
    { id: 'extra-bird', x: 196, y: 132, r: 34, label: 'an extra bird appeared' },
    { id: 'lighthouse-window', x: 86, y: 177, r: 34, label: 'the lighthouse window went dark' },
    { id: 'missing-crate', x: 89, y: 338, r: 40, label: 'a crate vanished from the stack' },
    { id: 'missing-buoy', x: 422, y: 414, r: 38, label: 'the buoy is gone' },
  ],
};

/* ================= Level 2 · The Bakery Stall (6 differences) ================= */

function loaf(p, x, y, s = 1, fill = '#d9a05b') {
  ell(p, x, y, 26 * s, 15 * s, fill);
  for (const dx of [-13, 0, 13]) {
    line(p, x + dx * s - 5 * s, y - 9 * s, x + dx * s + 4 * s, y - 3 * s, '#b57e3e', 3 * s);
  }
}

function cupcake(p, x, y, s = 1, icing = '#ef476f') {
  poly(p, `${x - 15 * s},${y} ${x + 15 * s},${y} ${x + 10 * s},${y + 24 * s} ${x - 10 * s},${y + 24 * s}`, '#f6e3c5');
  ell(p, x, y - 4 * s, 17 * s, 11 * s, icing);
  ell(p, x, y - 13 * s, 11 * s, 8 * s, icing);
  circ(p, x, y - 22 * s, 5.5 * s, '#d90429');
}

function paintBakery(g, changed, uid) {
  rect(g, 0, 0, 640, 480, skyGradient(g, uid, 'wall', '#fdeeda', '#f7d9b0'));
  rect(g, 0, 408, 640, 72, '#c98a5e');
  for (let x = 0; x < 640; x += 64) line(g, x, 408, x - 22, 480, '#b57a4e', 3);
  // wall bricks, faint
  for (let y = 30; y < 400; y += 46) line(g, 0, y, 640, y, '#eecfa8', 2);

  // hanging sign
  line(g, 238, 0, 252, 34, '#6b4632', 4);
  line(g, 402, 0, 388, 34, '#6b4632', 4);
  rect(g, 196, 32, 248, 56, '#7a4a2b', 12);
  rect(g, 204, 39, 232, 42, '#fff7e8', 9);
  text(g, 320, 69, changed('sign-text') ? "MABEL'S BAKREY" : "MABEL'S BAKERY", 27, '#7a4a2b');

  // striped awning — one stripe changes colour on the twin
  for (let i = 0; i < 10; i++) {
    const x = 40 + i * 56;
    let fill = i % 2 === 0 ? '#e63946' : '#fff7e8';
    if (changed('awning-stripe') && i === 7) fill = '#118ab2';
    path(g, `M ${x} 104 L ${x + 56} 104 L ${x + 50} 152 Q ${x + 28} 166 ${x + 6} 152 Z`, fill);
  }
  rect(g, 34, 96, 572, 12, '#7a4a2b', 6);
  rect(g, 52, 108, 12, 300, '#7a4a2b');
  rect(g, 576, 108, 12, 300, '#7a4a2b');

  // bunting under the awning
  const bunt = ['#ffb703', '#2ec4b6', '#ef476f', '#118ab2', '#f4a259'];
  path(g, 'M64 168 Q320 214 576 168', 'none', { stroke: '#7a4a2b', 'stroke-width': 3, fill: 'none' });
  for (let i = 0; i < 9; i++) {
    const x = 92 + i * 57;
    const y = 178 + Math.sin((i / 8) * Math.PI) * 20;
    poly(g, `${x - 15},${y - 6} ${x + 15},${y - 6} ${x},${y + 24}`, bunt[i % bunt.length]);
  }

  // baker behind the counter
  circ(g, 320, 238, 34, '#f2c29b');
  ell(g, 320, 204, 30, 20, '#ffffff');
  rect(g, 292, 206, 56, 16, '#ffffff', 7);
  circ(g, 308, 236, 3.6, '#26324f'); circ(g, 332, 236, 3.6, '#26324f');
  path(g, 'M306 252 Q320 262 334 252', 'none', { stroke: '#a8573a', 'stroke-width': 3.5, 'stroke-linecap': 'round', fill: 'none' });
  circ(g, 296, 248, 7, '#f4a58a', { opacity: 0.8 }); circ(g, 344, 248, 7, '#f4a58a', { opacity: 0.8 });
  path(g, 'M272 330 L282 272 Q320 258 358 272 L368 330 Z', '#118ab2');
  path(g, 'M296 330 L300 282 L340 282 L344 330 Z', '#fff7e8');
  ell(g, 272, 302, 14, 26, '#118ab2'); ell(g, 368, 302, 14, 26, '#118ab2');
  circ(g, 268, 330, 11, '#f2c29b'); circ(g, 372, 330, 11, '#f2c29b');

  // shelves of loaves, left and right of the baker
  const shelf = (x, y) => { rect(g, x - 6, y, 168, 10, '#7a4a2b', 4); };
  shelf(84, 252); loaf(g, 116, 234); loaf(g, 172, 234, 1, '#c98a4b'); loaf(g, 226, 234, 0.92);
  shelf(84, 312); loaf(g, 116, 294, 0.95, '#e0aa63'); loaf(g, 172, 294); loaf(g, 226, 294, 1, '#c98a4b');
  shelf(392, 252); loaf(g, 424, 234, 0.95); loaf(g, 480, 234, 1, '#c98a4b'); loaf(g, 534, 234);
  shelf(392, 312);
  // jam jars on the lower-right shelf; one jar's jam changes colour
  const jar = (x, fill) => {
    rect(g, x - 15, 272, 30, 38, '#eaf6f6', 6);
    rect(g, x - 12, 280, 24, 27, fill, 5);
    rect(g, x - 16, 264, 32, 10, '#bc4b51', 4);
  };
  jar(424, '#d90429');
  jar(480, changed('jam-jar') ? '#7b2cbf' : '#fb8500');
  jar(534, '#2a9d8f');

  // counter
  rect(g, 44, 332, 552, 22, '#8a5a3b', 6);
  rect(g, 58, 354, 524, 58, '#a9713f', 6);
  for (let x = 92; x < 570; x += 52) line(g, x, 358, x, 408, '#8a5a3b', 4);

  // big celebration cake, left of counter — its cherry goes missing
  ell(g, 128, 334, 62, 10, '#e8e2d2');
  rect(g, 82, 296, 92, 38, '#fff1f6', 8);
  rect(g, 82, 296, 92, 13, '#ef476f', 6);
  rect(g, 96, 266, 64, 32, '#fff1f6', 8);
  rect(g, 96, 266, 64, 11, '#ffb703', 5);
  if (!changed('cake-cherry')) {
    circ(g, 128, 256, 9, '#d90429');
    path(g, 'M128 248 Q136 238 144 240', 'none', { stroke: '#2e8b62', 'stroke-width': 3, fill: 'none' });
  }
  circ(g, 104, 320, 5, '#ef476f'); circ(g, 128, 324, 5, '#2ec4b6'); circ(g, 152, 320, 5, '#ffb703');

  // cupcake row on the counter; an extra one appears on the twin
  cupcake(g, 452, 306, 0.95, '#ef476f');
  cupcake(g, 502, 306, 0.95, '#118ab2');
  cupcake(g, 552, 306, 0.95, '#ffb703');
  if (changed('extra-cupcake')) cupcake(g, 402, 306, 0.95, '#2ec4b6');

  // chalkboard menu, right
  rect(g, 500, 356, 92, 96, '#7a4a2b', 6);
  rect(g, 508, 364, 76, 80, '#2f3e46', 4);
  text(g, 546, 388, 'MENU', 16, '#ffe29a');
  line(g, 520, 402, 572, 402, '#dbe4ff', 3);
  line(g, 520, 416, 560, 416, '#dbe4ff', 3);
  line(g, 520, 430, 566, 430, '#dbe4ff', 3);

  // cat + flower pots on the pavement
  cat(g, 108, 458, 1.0, '#f4a259', changed('cat-collar') ? '#118ab2' : '#bc4b51');
  flowerPot(g, 212, 466, 1.0, '#bc6c25', '#ef476f');
  flowerPot(g, 436, 466, 1.0, '#38618c', '#ffb703');
  // price tags
  const tag = (x, y, label) => {
    rect(g, x - 24, y - 13, 48, 26, '#fff7e8', 6);
    text(g, x, y + 5, label, 15, '#7a4a2b');
  };
  tag(268, 356, '$3'); tag(372, 356, '$5');
}

export const bakeryLevel = {
  id: 'bakery',
  name: 'The Bakery Stall',
  time: 130,
  cardColor: '#f7d9b0',
  paint: paintBakery,
  differences: [
    { id: 'sign-text', x: 320, y: 60, r: 46, label: 'the sign is misspelled' },
    { id: 'awning-stripe', x: 460, y: 128, r: 36, label: 'one awning stripe changed colour' },
    { id: 'cake-cherry', x: 128, y: 258, r: 36, label: 'the cake lost its cherry' },
    { id: 'jam-jar', x: 480, y: 292, r: 34, label: 'a jam jar changed flavour' },
    { id: 'extra-cupcake', x: 402, y: 300, r: 36, label: 'an extra cupcake appeared' },
    { id: 'cat-collar', x: 104, y: 420, r: 38, label: "the cat's collar changed colour" },
  ],
};
