// scenes-forest-rooftop.js — Levels 3 and 4.
// Same contract as the other scene files: one painter per scene, `changed(id)`
// true only on Picture B, and a differences list with click targets.

import {
  rect, circ, ell, line, poly, path, text, skyGradient,
  bird, star, pineTree, roundTree, bush, lampPost, cat, pigeon, flowerPot, windowPane,
} from './svg-painters.js';

/* ================= Level 3 · Forest Campsite (7 differences) ================= */

function mushroom(p, x, y, s = 1) {
  rect(p, x - 6 * s, y - 16 * s, 12 * s, 16 * s, '#f6e3c5', 4 * s);
  path(p, `M ${x - 20 * s} ${y - 14 * s} Q ${x} ${y - 44 * s} ${x + 20 * s} ${y - 14 * s} Z`, '#d90429');
  circ(p, x - 9 * s, y - 24 * s, 3.6 * s, '#fff');
  circ(p, x + 7 * s, y - 29 * s, 3 * s, '#fff');
  circ(p, x + 1 * s, y - 19 * s, 2.6 * s, '#fff');
}

function paintForest(g, changed, uid) {
  rect(g, 0, 0, 640, 480, skyGradient(g, uid, 'dusk', '#2b2d5c', '#7a4a7e'));
  // stars
  const stars = [[60, 50], [140, 96], [230, 42], [330, 74], [430, 40], [520, 120], [600, 56], [96, 160], [380, 140], [560, 190]];
  for (const [x, y] of stars) star(g, x, y, 7, '#ffe9a3');
  if (changed('extra-star')) star(g, 282, 116, 13, '#fff3b0');
  // moon — a bite appears on the twin
  circ(g, 556, 76, 38, '#ffe9a3');
  circ(g, 544, 66, 8, '#f2d98c'); circ(g, 568, 88, 6, '#f2d98c');
  if (changed('moon-bite')) circ(g, 578, 58, 30, '#2e2f5e');

  // far pine ridge
  path(g, 'M0 300 L70 236 L120 288 L190 226 L260 292 L330 232 L410 294 L480 238 L550 292 L640 244 L640 480 L0 480 Z', '#274156');
  pineTree(g, 52, 330, 1.25, '#1d4a3a', '#256b4a');
  pineTree(g, 596, 336, 1.35, '#1d4a3a', '#256b4a');
  pineTree(g, 140, 318, 0.95, '#1d4a3a', '#256b4a');
  pineTree(g, 500, 316, 0.9, '#1d4a3a', '#256b4a');

  // clearing
  ell(g, 320, 512, 430, 150, '#2e6b4f');
  ell(g, 320, 500, 360, 118, '#35825e');
  for (const [x, y] of [[80, 428], [180, 452], [470, 446], [580, 424], [330, 462]]) {
    path(g, `M ${x} ${y} q 4 -14 8 0 q 5 -16 9 0 q 5 -12 8 0`, 'none',
      { stroke: '#43a06f', 'stroke-width': 3.4, fill: 'none', 'stroke-linecap': 'round' });
  }
  bush(g, 66, 402, 1.05, '#256b4a', '#ef476f');
  bush(g, 578, 398, 1.1, '#256b4a', '#ffb703');

  // tent, centre-left
  poly(g, '150,408 268,258 386,408', '#f4842c');
  poly(g, '150,408 268,258 268,408', '#fb9a4a');
  poly(g, '268,258 386,408 268,408', '#e8731f');
  poly(g, '228,408 268,316 308,408', changed('tent-door') ? '#38618c' : '#7a3b2e');
  poly(g, '268,316 308,408 268,408', changed('tent-door') ? '#2c4f73' : '#5f2c21');
  circ(g, 268, 292, 15, '#ffe29a');
  circ(g, 268, 292, 15, 'none', { stroke: '#7a3b2e', 'stroke-width': 4, fill: 'none' });
  line(g, 150, 408, 118, 434, '#dbe4ff', 3);
  line(g, 386, 408, 418, 434, '#dbe4ff', 3);
  circ(g, 118, 436, 5, '#dbe4ff'); circ(g, 418, 436, 5, '#dbe4ff');
  poly(g, '268,258 300,246 268,234', '#ef476f');
  line(g, 268, 258, 268, 232, '#5a4632', 4);

  // owl on a branch, upper left — gone on the twin
  path(g, 'M28 196 Q110 178 178 196', 'none', { stroke: '#5a4632', 'stroke-width': 11, 'stroke-linecap': 'round', fill: 'none' });
  ell(g, 52, 178, 26, 12, '#256b4a'); ell(g, 150, 180, 30, 13, '#256b4a');
  if (!changed('owl-gone')) {
    ell(g, 104, 152, 24, 30, '#9c6644');
    ell(g, 104, 160, 15, 20, '#e6ccb2');
    circ(g, 94, 136, 10, '#fff'); circ(g, 114, 136, 10, '#fff');
    circ(g, 94, 137, 4.6, '#26324f'); circ(g, 114, 137, 4.6, '#26324f');
    poly(g, '99,146 109,146 104,153', '#fb8500');
    poly(g, '84,120 92,106 98,122', '#9c6644');
    poly(g, '110,122 117,106 124,121', '#9c6644');
    line(g, 94, 182, 94, 190, '#fb8500', 4); line(g, 114, 182, 114, 190, '#fb8500', 4);
  }

  // campfire, right of the tent
  ell(g, 478, 430, 74, 20, '#274156');
  for (const [x, y] of [[424, 424], [448, 438], [486, 442], [522, 430], [532, 414], [420, 408]]) {
    ell(g, x, y, 15, 10, '#8d99ae');
  }
  line(g, 438, 424, 518, 404, '#6b4632', 13);
  line(g, 442, 404, 516, 426, '#7a4a2b', 13);
  circ(g, 478, 392, 52, '#fb8500', { opacity: 0.28 });
  path(g, 'M478 332 Q512 386 492 418 Q478 434 464 418 Q444 384 478 332 Z', '#fb8500');
  path(g, 'M478 360 Q498 394 486 416 Q478 426 470 416 Q458 392 478 360 Z', '#ffd166');
  path(g, 'M478 386 Q490 404 482 418 Q478 423 474 418 Q466 402 478 386 Z', '#fff3b0');
  for (const [x, y] of [[452, 344], [502, 330], [486, 306]]) circ(g, x, y, 3.4, '#ffd166');
  // marshmallow stick — missing on the twin
  if (!changed('marshmallow')) {
    line(g, 540, 452, 492, 384, '#a9713f', 4);
    rect(g, 478, 362, 22, 26, '#ffffff', 8, { transform: 'rotate(24 489 375)' });
    rect(g, 478, 362, 22, 9, '#e8b07d', 6, { transform: 'rotate(24 489 375)' });
  }
  // log seat + mug
  rect(g, 392, 436, 104, 24, '#7a4a2b', 12);
  ell(g, 392, 448, 10, 12, '#c98a4b'); ell(g, 496, 448, 10, 12, '#c98a4b');
  rect(g, 428, 414, 20, 22, '#118ab2', 4);
  path(g, 'M448 419 q14 5 0 13', 'none', { stroke: '#118ab2', 'stroke-width': 4, fill: 'none' });

  // backpack by the tent; its front pocket changes colour
  rect(g, 168, 392, 52, 62, '#2a9d8f', 16);
  rect(g, 180, 378, 28, 22, '#21867a', 9);
  rect(g, 180, 416, 28, 30, changed('backpack-pocket') ? '#ffb703' : '#ef476f', 8);
  line(g, 180, 404, 208, 404, '#21867a', 5);

  // hanging lantern on a pole — dark on the twin
  line(g, 584, 452, 584, 300, '#5a4632', 7);
  line(g, 584, 300, 540, 300, '#5a4632', 6);
  line(g, 548, 300, 548, 322, '#5a4632', 3);
  if (!changed('lantern-dark')) circ(g, 548, 346, 34, '#ffd166', { opacity: 0.32 });
  rect(g, 532, 322, 32, 8, '#26324f', 3);
  rect(g, 534, 330, 28, 34, changed('lantern-dark') ? '#5c677d' : '#ffe29a', 6);
  rect(g, 532, 364, 32, 8, '#26324f', 3);

  // mushrooms + rabbit
  mushroom(g, 96, 462, 1);
  mushroom(g, 132, 470, 0.75);
  mushroom(g, 330, 466, 0.9);
  const rabbit = (x, y) => {
    ell(g, x, y, 24, 17, '#dbe4ff');
    circ(g, x + 20, y - 12, 13, '#dbe4ff');
    ell(g, x + 14, y - 36, 6, 17, '#dbe4ff');
    ell(g, x + 26, y - 36, 6, 17, '#dbe4ff');
    ell(g, x + 14, y - 36, 2.6, 11, '#f4a6c0');
    ell(g, x + 26, y - 36, 2.6, 11, '#f4a6c0');
    circ(g, x + 24, y - 14, 2.6, '#26324f');
    circ(g, x - 24, y - 4, 8, '#ffffff');
  };
  rabbit(560, 462);

  // signpost
  rect(g, 30, 330, 9, 96, '#6b4632');
  rect(g, 8, 330, 86, 26, '#8a5a3b', 5);
  text(g, 51, 349, 'CAMP', 17, '#fff7e8');
}

export const forestLevel = {
  id: 'forest',
  name: 'Forest Campsite',
  time: 140,
  cardColor: '#2b2d5c',
  paint: paintForest,
  differences: [
    { id: 'extra-star', x: 282, y: 116, r: 34, label: 'a bright new star appeared' },
    { id: 'moon-bite', x: 562, y: 70, r: 44, label: 'the moon lost a bite' },
    { id: 'owl-gone', x: 104, y: 150, r: 42, label: 'the owl flew away' },
    { id: 'tent-door', x: 268, y: 366, r: 46, label: 'the tent door changed colour' },
    { id: 'lantern-dark', x: 548, y: 346, r: 38, label: 'the lantern went out' },
    { id: 'backpack-pocket', x: 194, y: 430, r: 36, label: "the backpack pocket changed colour" },
    { id: 'marshmallow', x: 492, y: 388, r: 40, label: 'the marshmallow is gone' },
  ],
};

/* ================= Level 4 · Rooftop Garden (8 differences) ================= */

function paintRooftop(g, changed, uid) {
  rect(g, 0, 0, 640, 480, skyGradient(g, uid, 'sky', '#7fc8e8', '#dff3fb'));
  circ(g, 84, 74, 40, '#ffd166', { opacity: 0.4 });
  circ(g, 84, 74, 30, '#ffd166');
  bird(g, 300, 66, 0.9, '#38618c');
  bird(g, 356, 92, 0.75, '#38618c');
  bird(g, 520, 58, 0.85, '#38618c');

  // city skyline behind the roof
  const building = (x, y, w, h, fill, litSeed) => {
    rect(g, x, y, w, h, fill);
    for (let r = 0; r < Math.floor(h / 34); r++) {
      for (let c = 0; c < Math.floor(w / 30); c++) {
        const lit = (r * 3 + c * 5 + litSeed) % 4 === 0;
        rect(g, x + 9 + c * 30, y + 12 + r * 34, 16, 20, lit ? '#ffe29a' : '#5c7a9e', 2);
      }
    }
  };
  building(0, 150, 96, 210, '#8aa8c8', 1);
  building(104, 108, 84, 252, '#7494ba', 2);
  building(452, 122, 88, 238, '#7494ba', 3);
  building(548, 166, 92, 194, '#8aa8c8', 0);
  building(196, 176, 70, 184, '#9db8d4', 1);
  building(374, 182, 70, 178, '#9db8d4', 2);
  // one skyline window flips lit/dark on the twin
  rect(g, 478, 146, 16, 20, changed('tower-window') ? '#33415e' : '#ffe29a', 2);

  // water tower on the neighbouring roof
  poly(g, '238,196 322,196 306,128 254,128', '#a9713f');
  poly(g, '246,128 314,128 280,92', '#7a4a2b');
  line(g, 252, 196, 240, 262, '#6b4632', 7);
  line(g, 308, 196, 320, 262, '#6b4632', 7);
  line(g, 244, 232, 316, 232, '#6b4632', 5);
  rect(g, 250, 152, 60, 9, '#8a5a3b');

  // roof deck + parapet
  rect(g, 0, 360, 640, 120, '#c97b5a');
  for (let x = 0; x < 640; x += 80) line(g, x, 360, x - 30, 480, '#b56a4c', 3);
  line(g, 0, 404, 640, 404, '#b56a4c', 3);
  rect(g, 0, 338, 640, 26, '#a85f42');
  rect(g, 0, 330, 640, 12, '#bf7350', 5);

  // string lights across the garden — one bulb goes dark
  path(g, 'M36 210 Q320 292 604 210', 'none', { stroke: '#26324f', 'stroke-width': 3.4, fill: 'none' });
  const bulbColors = ['#ffb703', '#ef476f', '#2ec4b6', '#fb8500', '#118ab2'];
  for (let i = 0; i < 11; i++) {
    const t = i / 10;
    const x = 52 + t * 536;
    const y = 214 + Math.sin(t * Math.PI) * 62;
    line(g, x, y - 4, x, y + 6, '#26324f', 3);
    const dark = changed('dark-bulb') && i === 6;
    if (!dark) circ(g, x, y + 16, 17, bulbColors[i % 5], { opacity: 0.3 });
    circ(g, x, y + 16, 9.5, dark ? '#5c677d' : bulbColors[i % 5]);
  }

  // laundry line, upper right — a shirt vanishes
  line(g, 420, 198, 614, 182, '#5a4632', 3.4);
  const shirt = (x, y, fill) => {
    path(g, `M ${x - 8} ${y} L ${x - 24} ${y + 12} L ${x - 15} ${y + 26} L ${x - 12} ${y + 22} L ${x - 12} ${y + 52} L ${x + 14} ${y + 52} L ${x + 14} ${y + 22} L ${x + 17} ${y + 26} L ${x + 26} ${y + 12} L ${x + 9} ${y} Q ${x} ${y + 8} ${x - 8} ${y} Z`, fill);
    rect(g, x - 11, y - 7, 5, 10, '#ffb703'); rect(g, x + 7, y - 7, 5, 10, '#ffb703');
  };
  shirt(466, 194, '#ef476f');
  if (!changed('missing-shirt')) shirt(522, 190, '#2ec4b6');
  shirt(578, 186, '#ffd166');

  // tomato planters, left and centre
  const planter = (x, tomatoes) => {
    rect(g, x, 392, 150, 52, '#8a5a3b', 6);
    rect(g, x, 392, 150, 12, '#6f4527', 6);
    for (const dx of [28, 75, 122]) {
      line(g, x + dx, 396, x + dx, 322, '#2e8b62', 5);
      ell(g, x + dx - 16, 348, 17, 9, '#3d9970');
      ell(g, x + dx + 16, 334, 17, 9, '#35825e');
      ell(g, x + dx - 12, 368, 15, 8, '#35825e');
      ell(g, x + dx + 13, 376, 15, 8, '#3d9970');
    }
    for (const [dx, dy, fill] of tomatoes) {
      circ(g, x + dx, dy, 11, fill);
      poly(g, `${x + dx - 6},${dy - 10} ${x + dx + 6},${dy - 10} ${x + dx},${dy - 4}`, '#2e8b62');
    }
  };
  planter(36, [[28, 352, '#e63946'], [58, 374, '#e63946'], [104, 344, '#e63946'], [132, 370, '#fb8500']]);
  // centre planter: one tomato is still green on the twin
  planter(238, [[30, 356, '#e63946'], [72, 338, changed('green-tomato') ? '#7fb069' : '#e63946'], [116, 366, '#e63946'], [140, 342, '#fb8500']]);

  // sunflowers, right
  const sunflower = (x, y, s = 1) => {
    line(g, x, 444, x, y + 16 * s, '#2e8b62', 6 * s);
    ell(g, x - 18 * s, y + 52 * s, 19 * s, 9 * s, '#3d9970');
    ell(g, x + 18 * s, y + 72 * s, 19 * s, 9 * s, '#35825e');
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      ell(g, x + Math.cos(a) * 21 * s, y + Math.sin(a) * 21 * s, 13 * s, 7 * s, '#ffb703',
        { transform: `rotate(${(a * 180) / Math.PI} ${x + Math.cos(a) * 21 * s} ${y + Math.sin(a) * 21 * s})` });
    }
    circ(g, x, y, 16 * s, '#7a4a2b');
    circ(g, x - 5 * s, y - 4 * s, 2.4 * s, '#5a4632');
    circ(g, x + 6 * s, y + 3 * s, 2.4 * s, '#5a4632');
    circ(g, x + 1 * s, y + 8 * s, 2.4 * s, '#5a4632');
  };
  sunflower(452, 322, 1);
  sunflower(516, 300, 1.15);
  if (!changed('missing-sunflower')) sunflower(580, 330, 0.9);
  rect(g, 424, 440, 196, 16, '#8a5a3b', 6);

  // beehive — a stripe changes colour
  const hive = (x, y) => {
    rect(g, x - 30, y, 60, 20, '#f4c95d', 8);
    rect(g, x - 34, y + 20, 68, 20, changed('hive-stripe') ? '#118ab2' : '#eab543', 8);
    rect(g, x - 30, y + 40, 60, 20, '#f4c95d', 8);
    poly(g, `${x - 38},${y} ${x + 38},${y} ${x},${y - 26}`, '#bc6c25');
    ell(g, x, y + 50, 12, 6, '#7a4a2b');
  };
  hive(96, 292);
  bird(g, 150, 262, 0.6, '#7a4a2b');

  // watering can — changes colour; garden gnome beside it
  const can = changed('watering-can') ? '#ef476f' : '#118ab2';
  rect(g, 196, 428, 52, 38, can, 9);
  path(g, 'M196 438 L158 414 L150 428 L194 456 Z', can);
  circ(g, 152, 420, 10, can);
  path(g, 'M248 434 Q276 420 268 448', 'none', { stroke: can, 'stroke-width': 7, fill: 'none' });
  const gnome = (x, y) => {
    poly(g, `${x - 16},${y - 34} ${x + 16},${y - 34} ${x},${y - 78}`, '#d90429');
    circ(g, x, y - 30, 14, '#f2c29b');
    path(g, `M ${x - 15} ${y - 26} Q ${x} ${y + 16} ${x + 15} ${y - 26} Q ${x} ${y - 14} ${x - 15} ${y - 26} Z`, '#ffffff');
    circ(g, x, y - 28, 5, '#f2a65a');
    rect(g, x - 15, y - 4, 30, 26, '#38618c', 8);
  };
  gnome(404, 452);

  // cat on the parapet + pigeons on the deck
  cat(g, 150, 332, 0.85, '#8d99ae', '#ef476f');
  pigeon(g, 316, 462, 0.95);
  pigeon(g, 560, 466, 0.85, '#a8b2c1');
  if (changed('extra-pigeon')) pigeon(g, 470, 458, 0.9, '#74839e');
  flowerPot(g, 34, 472, 0.9, '#bc6c25', '#ef476f');
  roundTree(g, 612, 368, 0.62, '#3d9970', '#fb8500');
}

export const rooftopLevel = {
  id: 'rooftop',
  name: 'Rooftop Garden',
  time: 150,
  cardColor: '#7fc8e8',
  paint: paintRooftop,
  differences: [
    { id: 'tower-window', x: 486, y: 156, r: 32, label: 'a tower window went dark' },
    { id: 'dark-bulb', x: 374, y: 292, r: 36, label: 'one string-light bulb went out' },
    { id: 'missing-shirt', x: 522, y: 218, r: 40, label: 'a shirt vanished from the line' },
    { id: 'green-tomato', x: 310, y: 338, r: 34, label: 'one tomato is still green' },
    { id: 'missing-sunflower', x: 580, y: 330, r: 42, label: 'a sunflower is missing' },
    { id: 'hive-stripe', x: 96, y: 322, r: 40, label: 'the beehive stripe changed colour' },
    { id: 'watering-can', x: 208, y: 440, r: 42, label: 'the watering can changed colour' },
    { id: 'extra-pigeon', x: 470, y: 452, r: 38, label: 'an extra pigeon landed' },
  ],
};
