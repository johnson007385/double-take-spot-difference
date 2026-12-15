// scenes-night-station.js — Level 5, the finale.
// Ten subtler differences: a clock showing another hour, a flipped platform
// number, a signal changing colour, one dark carriage window…

import {
  rect, circ, ell, line, poly, path, text, skyGradient,
  star, lampPost, cat, pigeon, windowPane,
} from './svg-painters.js';

function paintStation(g, changed, uid) {
  rect(g, 0, 0, 640, 480, skyGradient(g, uid, 'night', '#141b3d', '#2c3a63'));
  for (const [x, y, r] of [[48, 42, 6], [150, 78, 5], [262, 36, 6], [420, 52, 5], [540, 34, 6], [604, 96, 5], [96, 128, 4], [356, 96, 4]]) {
    star(g, x, y, r, '#ffe9a3');
  }
  circ(g, 590, 56, 26, '#f4f1de');
  circ(g, 580, 48, 6, '#ddd8c4'); circ(g, 600, 64, 5, '#ddd8c4');

  // station building
  rect(g, 24, 120, 352, 238, '#4a3b52');
  rect(g, 24, 120, 352, 238, 'none', 0, { stroke: '#332741', 'stroke-width': 4, fill: 'none' });
  poly(g, '8,124 200,64 392,124', '#332741');
  rect(g, 182, 44, 36, 30, '#332741', 4);
  // arched windows
  const arch = (x, lit) => {
    path(g, `M ${x} 300 L ${x} 212 Q ${x + 26} 182 ${x + 52} 212 L ${x + 52} 300 Z`, lit ? '#ffd97a' : '#2c3550');
    path(g, `M ${x} 300 L ${x} 212 Q ${x + 26} 182 ${x + 52} 212 L ${x + 52} 300`, 'none',
      { stroke: '#241b30', 'stroke-width': 5, fill: 'none' });
    line(g, x + 26, 196, x + 26, 300, '#241b30', 4);
    line(g, x, 248, x + 52, 248, '#241b30', 4);
  };
  arch(48, true);
  arch(132, true);
  arch(216, false);
  arch(300, true);

  // station sign + platform number (flips on the twin)
  rect(g, 66, 128, 268, 44, '#16213e', 10);
  rect(g, 66, 128, 268, 44, 'none', 10, { stroke: '#ffd166', 'stroke-width': 3, fill: 'none' });
  text(g, 186, 158, 'NORTHGATE', 29, '#ffd166');
  circ(g, 306, 150, 17, '#e63946');
  text(g, 306, 159, changed('platform-number') ? '8' : '3', 24, '#ffffff');

  // big station clock — the hands move on the twin
  circ(g, 200, 96, 40, '#16213e');
  circ(g, 200, 96, 34, '#fff7e8');
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    circ(g, 200 + Math.sin(a) * 27, 96 - Math.cos(a) * 27, i % 3 === 0 ? 3.4 : 2, '#26324f');
  }
  if (changed('clock-hands')) {
    line(g, 200, 96, 200, 72, '#26324f', 5);   // minute hand up
    line(g, 200, 96, 216, 104, '#26324f', 6);  // hour hand near 4
  } else {
    line(g, 200, 96, 222, 84, '#26324f', 5);   // minute hand at 2
    line(g, 200, 96, 188, 78, '#26324f', 6);   // hour hand near 11
  }
  circ(g, 200, 96, 4.5, '#e63946');

  // departure board — the time changes on the twin
  rect(g, 402, 128, 150, 92, '#10182e', 8);
  rect(g, 402, 128, 150, 92, 'none', 8, { stroke: '#ffd166', 'stroke-width': 3, fill: 'none' });
  text(g, 477, 152, 'DEPARTURES', 15, '#ffd166');
  text(g, 420, 180, changed('board-time') ? '21:54' : '21:45', 19, '#7be0a3', 800, 'start');
  text(g, 488, 180, 'ELM CITY', 12, '#dbe4ff', 700, 'start');
  text(g, 420, 206, '22:10', 19, '#7be0a3', 800, 'start');
  text(g, 488, 206, 'PORTSIDE', 12, '#dbe4ff', 700, 'start');

  // travel poster — its sun becomes a moon
  rect(g, 570, 128, 56, 92, '#f6e3c5', 4);
  rect(g, 576, 134, 44, 56, changed('poster') ? '#2c3a63' : '#8ec9e8', 3);
  if (changed('poster')) {
    circ(g, 598, 154, 11, '#f4f1de');
    circ(g, 604, 150, 9, '#2c3a63');
    star(g, 586, 172, 5, '#ffe9a3');
  } else {
    circ(g, 598, 154, 12, '#ffd166');
    poly(g, '576,190 592,168 606,190', '#2e8b62');
    poly(g, '594,190 610,172 620,190', '#256b4a');
  }
  text(g, 598, 208, 'VISIT', 13, '#7a4a2b');

  // train on the right track
  rect(g, 392, 252, 248, 96, '#38618c', 14);
  rect(g, 392, 252, 248, 22, '#2c4f73', 10);
  rect(g, 392, 322, 248, 12, '#ffd166');
  const trainWindow = (x, lit) => {
    rect(g, x, 286, 38, 30, lit ? '#ffd97a' : '#22304d', 6);
    if (lit) circ(g, x + 19, 304, 8, '#8a5a3b', { opacity: 0.55 });
  };
  trainWindow(410, true);
  trainWindow(462, !changed('train-window'));
  trainWindow(514, true);
  rect(g, 570, 282, 44, 66, '#2c4f73', 6);
  windowPane(g, 580, 290, 24, 26, true, '#16213e');
  circ(g, 430, 362, 17, '#26324f'); circ(g, 430, 362, 7, '#8d99ae');
  circ(g, 520, 362, 17, '#26324f'); circ(g, 520, 362, 7, '#8d99ae');
  circ(g, 600, 362, 17, '#26324f'); circ(g, 600, 362, 7, '#8d99ae');
  // steam puffs — one extra on the twin
  ell(g, 612, 236, 20, 13, '#dbe4ff', { opacity: 0.85 });
  ell(g, 588, 218, 15, 10, '#dbe4ff', { opacity: 0.7 });
  if (changed('extra-steam')) ell(g, 548, 234, 15, 9, '#dbe4ff', { opacity: 0.75 });

  // platform
  rect(g, 0, 358, 640, 122, '#3c4568');
  rect(g, 0, 358, 640, 12, '#ffd166');
  for (let x = 20; x < 640; x += 46) rect(g, x, 360, 24, 8, '#26324f');
  line(g, 0, 428, 640, 428, '#2c3550', 4);
  for (let x = 0; x < 640; x += 80) line(g, x, 428, x - 26, 480, '#2c3550', 3);

  // platform lamps — the middle one is dark on the twin
  lampPost(g, 70, 452, 1.05, true);
  lampPost(g, 356, 452, 1.05, !changed('platform-lamp'));

  // bench with suitcases; one case changes colour
  rect(g, 120, 404, 150, 12, '#8a5a3b', 5);
  rect(g, 120, 380, 150, 10, '#8a5a3b', 5);
  rect(g, 132, 416, 12, 34, '#26324f'); rect(g, 246, 416, 12, 34, '#26324f');
  const suitcase = (x, y, fill) => {
    rect(g, x, y, 54, 40, fill, 8);
    line(g, x + 14, y, x + 14, y + 40, '#00000033', 6);
    line(g, x + 40, y, x + 40, y + 40, '#00000033', 6);
    path(g, `M ${x + 16} ${y} Q ${x + 27} ${y - 14} ${x + 38} ${y}`, 'none',
      { stroke: '#5a4632', 'stroke-width': 4.5, fill: 'none' });
  };
  suitcase(138, 362, changed('suitcase') ? '#2a9d8f' : '#bc4b51');
  suitcase(204, 368, '#38618c');

  // conductor with a lantern; hat band changes colour
  const cx = 452;
  rect(g, cx - 17, 392, 34, 58, '#26324f', 10);
  rect(g, cx - 17, 392, 34, 14, '#ffd166');
  circ(g, cx, 372, 19, '#f2c29b');
  path(g, `M ${cx - 20} 362 L ${cx + 20} 362 L ${cx + 15} 340 L ${cx - 15} 340 Z`, '#26324f');
  rect(g, cx - 17, 354, 34, 8, changed('conductor-hat') ? '#e63946' : '#ffd166');
  circ(g, cx - 7, 370, 2.6, '#26324f'); circ(g, cx + 7, 370, 2.6, '#26324f');
  path(g, `M ${cx - 7} 381 Q ${cx} 387 ${cx + 7} 381`, 'none', { stroke: '#a8573a', 'stroke-width': 3, fill: 'none' });
  ell(g, cx - 24, 416, 9, 24, '#26324f');
  ell(g, cx + 26, 410, 9, 22, '#26324f');
  circ(g, cx + 34, 438, 20, '#ffd166', { opacity: 0.3 });
  rect(g, cx + 25, 424, 18, 24, '#ffe29a', 5);
  rect(g, cx + 23, 420, 22, 6, '#26324f', 3);
  rect(g, cx - 15, 448, 13, 24, '#1a2238'); rect(g, cx + 3, 448, 13, 24, '#1a2238');

  // signal post — red becomes green
  rect(g, 594, 386, 8, 76, '#26324f');
  rect(g, 580, 330, 36, 62, '#16213e', 9);
  circ(g, 598, 348, 10, changed('signal') ? '#3a2a3a' : '#e63946');
  circ(g, 598, 374, 10, changed('signal') ? '#2ec4b6' : '#22352e');
  if (!changed('signal')) circ(g, 598, 348, 19, '#e63946', { opacity: 0.3 });
  else circ(g, 598, 374, 19, '#2ec4b6', { opacity: 0.3 });

  // station cat + pigeons
  cat(g, 316, 466, 0.9, '#a8b2c1', '#ffd166');
  pigeon(g, 120, 462, 0.9, '#8d99ae');
  pigeon(g, 536, 464, 0.9, '#74839e');
}

export const stationLevel = {
  id: 'station',
  name: 'Night Train Station',
  time: 170,
  cardColor: '#2c3a63',
  paint: paintStation,
  differences: [
    { id: 'clock-hands', x: 200, y: 96, r: 44, label: 'the station clock shows another hour' },
    { id: 'platform-number', x: 306, y: 150, r: 34, label: 'the platform number changed' },
    { id: 'board-time', x: 446, y: 172, r: 40, label: 'the departure time changed' },
    { id: 'poster', x: 598, y: 162, r: 40, label: 'the poster sun became a moon' },
    { id: 'train-window', x: 481, y: 301, r: 36, label: 'a carriage window went dark' },
    { id: 'extra-steam', x: 548, y: 234, r: 34, label: 'an extra puff of steam appeared' },
    { id: 'platform-lamp', x: 356, y: 342, r: 40, label: 'the platform lamp went out' },
    { id: 'suitcase', x: 165, y: 382, r: 40, label: 'a suitcase changed colour' },
    { id: 'conductor-hat', x: 452, y: 352, r: 36, label: "the conductor's hat band changed colour" },
    { id: 'signal', x: 598, y: 361, r: 38, label: 'the signal turned green' },
  ],
};
