// svg-painters.js — tiny SVG building blocks shared by every scene.
// Scenes are painted with these helpers onto a 640x480 stage; the same
// painter runs for both panels, with `changed(id)` true only on the twin,
// so the two pictures are identical except for the designed differences.

export const STAGE_W = 640;
export const STAGE_H = 480;
const NS = 'http://www.w3.org/2000/svg';

export function makeSvg(label) {
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', `0 0 ${STAGE_W} ${STAGE_H}`);
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', label);
  return svg;
}

export function el(parent, tag, attrs = {}) {
  const node = document.createElementNS(NS, tag);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
  if (parent) parent.appendChild(node);
  return node;
}

export const group = (parent, attrs = {}) => el(parent, 'g', attrs);
export const rect = (p, x, y, w, h, fill, r = 0, extra = {}) =>
  el(p, 'rect', { x, y, width: w, height: h, fill, rx: r, ...extra });
export const circ = (p, cx, cy, r, fill, extra = {}) =>
  el(p, 'circle', { cx, cy, r, fill, ...extra });
export const ell = (p, cx, cy, rx, ry, fill, extra = {}) =>
  el(p, 'ellipse', { cx, cy, rx, ry, fill, ...extra });
export const line = (p, x1, y1, x2, y2, stroke, w = 3, extra = {}) =>
  el(p, 'line', { x1, y1, x2, y2, stroke, 'stroke-width': w, 'stroke-linecap': 'round', ...extra });
export const poly = (p, points, fill, extra = {}) => el(p, 'polygon', { points, fill, ...extra });
export const path = (p, d, fill, extra = {}) => el(p, 'path', { d, fill, ...extra });

export function text(p, x, y, str, size, fill, weight = 800, anchor = 'middle', extra = {}) {
  const node = el(p, 'text', {
    x, y, 'font-size': size, fill, 'font-weight': weight,
    'text-anchor': anchor, 'font-family': 'Trebuchet MS, Verdana, sans-serif', ...extra,
  });
  node.textContent = str;
  return node;
}

/** Vertical gradient fill; uid keeps ids unique across the two panels. */
export function skyGradient(p, uid, name, top, bottom) {
  const defs = el(p, 'defs');
  const grad = el(defs, 'linearGradient', { id: `${uid}-${name}`, x1: 0, y1: 0, x2: 0, y2: 1 });
  el(grad, 'stop', { offset: '0%', 'stop-color': top });
  el(grad, 'stop', { offset: '100%', 'stop-color': bottom });
  return `url(#${uid}-${name})`;
}

/* ---------------- shared props ---------------- */

export function cloud(p, x, y, s = 1, fill = '#ffffff', opacity = 0.92) {
  const g = group(p, { opacity });
  ell(g, x, y, 42 * s, 20 * s, fill);
  ell(g, x - 30 * s, y + 6 * s, 30 * s, 15 * s, fill);
  ell(g, x + 32 * s, y + 6 * s, 32 * s, 16 * s, fill);
  ell(g, x + 2 * s, y - 13 * s, 28 * s, 17 * s, fill);
  return g;
}

export function bird(p, x, y, s = 1, color = '#2b3a67') {
  path(p, `M ${x - 16 * s} ${y} Q ${x - 6 * s} ${y - 11 * s} ${x} ${y - 1 * s} Q ${x + 6 * s} ${y - 11 * s} ${x + 16 * s} ${y}`,
    'none', { stroke: color, 'stroke-width': 3.4 * s, 'stroke-linecap': 'round', fill: 'none' });
}

export function star(p, x, y, r, fill = '#ffe9a3') {
  let pts = '';
  for (let i = 0; i < 10; i++) {
    const ang = (Math.PI / 5) * i - Math.PI / 2;
    const rad = i % 2 === 0 ? r : r * 0.45;
    pts += `${(x + rad * Math.cos(ang)).toFixed(1)},${(y + rad * Math.sin(ang)).toFixed(1)} `;
  }
  poly(p, pts.trim(), fill);
}

export function pineTree(p, x, y, s = 1, dark = '#1e6b4f', light = '#2e8b62') {
  rect(p, x - 5 * s, y - 26 * s, 10 * s, 28 * s, '#6b4632', 3 * s);
  poly(p, `${x},${y - 118 * s} ${x - 34 * s},${y - 58 * s} ${x + 34 * s},${y - 58 * s}`, dark);
  poly(p, `${x},${y - 92 * s} ${x - 42 * s},${y - 24 * s} ${x + 42 * s},${y - 24 * s}`, light);
  poly(p, `${x},${y - 118 * s} ${x - 14 * s},${y - 84 * s} ${x + 14 * s},${y - 84 * s}`, light, { opacity: 0.55 });
}

export function roundTree(p, x, y, s = 1, leaf = '#3d9970', fruit = null) {
  rect(p, x - 6 * s, y - 52 * s, 12 * s, 54 * s, '#7a4a2b', 4 * s);
  circ(p, x, y - 92 * s, 46 * s, leaf);
  circ(p, x - 36 * s, y - 66 * s, 32 * s, leaf);
  circ(p, x + 36 * s, y - 66 * s, 32 * s, leaf);
  circ(p, x - 14 * s, y - 108 * s, 26 * s, leaf, { opacity: 0.75 });
  if (fruit) {
    for (const [dx, dy] of [[-30, -80], [18, -102], [38, -58], [-8, -62], [-44, -52]]) {
      circ(p, x + dx * s, y + dy * s, 6 * s, fruit);
    }
  }
}

export function bush(p, x, y, s = 1, fill = '#2e8b62', flowers = null) {
  ell(p, x, y, 40 * s, 22 * s, fill);
  ell(p, x - 26 * s, y + 6 * s, 26 * s, 16 * s, fill);
  ell(p, x + 27 * s, y + 6 * s, 27 * s, 17 * s, fill);
  if (flowers) {
    for (const [dx, dy] of [[-28, -6], [0, -14], [26, -4], [-12, 4], [14, 6]]) {
      circ(p, x + dx * s, y + dy * s, 5 * s, flowers);
      circ(p, x + dx * s, y + dy * s, 2 * s, '#fff3b0');
    }
  }
}

export function lampPost(p, x, y, s = 1, lit = true) {
  rect(p, x - 3 * s, y - 92 * s, 6 * s, 92 * s, '#26324f', 3 * s);
  rect(p, x - 11 * s, y - 6 * s, 22 * s, 8 * s, '#26324f', 3 * s);
  if (lit) circ(p, x, y - 104 * s, 26 * s, '#ffd166', { opacity: 0.35 });
  poly(p, `${x - 15 * s},${y - 92 * s} ${x + 15 * s},${y - 92 * s} ${x + 9 * s},${y - 120 * s} ${x - 9 * s},${y - 120 * s}`, '#26324f');
  circ(p, x, y - 104 * s, 10 * s, lit ? '#ffe29a' : '#8d99b8');
  circ(p, x, y - 124 * s, 4 * s, '#26324f');
}

export function crate(p, x, y, s = 1, fill = '#c98a4b') {
  rect(p, x, y, 52 * s, 44 * s, fill, 4 * s);
  rect(p, x, y, 52 * s, 9 * s, '#a96f36', 4 * s);
  line(p, x + 4 * s, y + 40 * s, x + 48 * s, y + 12 * s, '#a96f36', 4 * s);
  line(p, x + 4 * s, y + 12 * s, x + 48 * s, y + 40 * s, '#a96f36', 4 * s);
}

export function barrel(p, x, y, s = 1, fill = '#9c6644') {
  path(p, `M ${x} ${y} Q ${x - 7 * s} ${y + 26 * s} ${x} ${y + 52 * s} L ${x + 38 * s} ${y + 52 * s} Q ${x + 45 * s} ${y + 26 * s} ${x + 38 * s} ${y} Z`, fill);
  ell(p, x + 19 * s, y + 2 * s, 19 * s, 6 * s, '#b07d52');
  line(p, x - 3 * s, y + 16 * s, x + 41 * s, y + 16 * s, '#6f4a2f', 4 * s);
  line(p, x - 3 * s, y + 38 * s, x + 41 * s, y + 38 * s, '#6f4a2f', 4 * s);
}

export function cat(p, x, y, s = 1, fur = '#f4a259', collar = '#bc4b51') {
  const g = group(p);
  path(g, `M ${x + 22 * s} ${y - 6 * s} Q ${x + 48 * s} ${y - 16 * s} ${x + 42 * s} ${y - 44 * s}`,
    'none', { stroke: fur, 'stroke-width': 9 * s, 'stroke-linecap': 'round', fill: 'none' });
  ell(g, x, y - 20 * s, 25 * s, 22 * s, fur);
  circ(g, x - 4 * s, y - 52 * s, 19 * s, fur);
  poly(g, `${x - 20 * s},${y - 62 * s} ${x - 16 * s},${y - 80 * s} ${x - 4 * s},${y - 68 * s}`, fur);
  poly(g, `${x + 2 * s},${y - 68 * s} ${x + 12 * s},${y - 80 * s} ${x + 15 * s},${y - 60 * s}`, fur);
  circ(g, x - 11 * s, y - 54 * s, 2.6 * s, '#26324f');
  circ(g, x + 3 * s, y - 54 * s, 2.6 * s, '#26324f');
  poly(g, `${x - 6 * s},${y - 47 * s} ${x - 1 * s},${y - 47 * s} ${x - 3.5 * s},${y - 43 * s}`, '#bc4b51');
  path(g, `M ${x - 20 * s} ${y - 38 * s} Q ${x - 4 * s} ${y - 30 * s} ${x + 12 * s} ${y - 38 * s}`,
    'none', { stroke: collar, 'stroke-width': 5 * s, fill: 'none' });
  ell(g, x - 14 * s, y - 2 * s, 11 * s, 5 * s, fur);
  ell(g, x + 12 * s, y - 2 * s, 11 * s, 5 * s, fur);
  return g;
}

export function pigeon(p, x, y, s = 1, body = '#8d99ae') {
  ell(p, x, y, 20 * s, 13 * s, body);
  circ(p, x + 17 * s, y - 11 * s, 9 * s, '#5c677d');
  poly(p, `${x + 24 * s},${y - 12 * s} ${x + 34 * s},${y - 9 * s} ${x + 24 * s},${y - 6 * s}`, '#ffb703');
  circ(p, x + 19 * s, y - 13 * s, 2 * s, '#fff');
  poly(p, `${x - 18 * s},${y - 4 * s} ${x - 38 * s},${y - 12 * s} ${x - 34 * s},${y + 4 * s}`, '#6c7a94');
  path(p, `M ${x - 8 * s} ${y - 6 * s} Q ${x + 4 * s} ${y - 16 * s} ${x + 12 * s} ${y - 2 * s} Q ${x} ${y + 6 * s} ${x - 8 * s} ${y - 6 * s}`, '#74839e');
  line(p, x - 4 * s, y + 12 * s, x - 4 * s, y + 20 * s, '#e07a5f', 3 * s);
  line(p, x + 6 * s, y + 12 * s, x + 6 * s, y + 20 * s, '#e07a5f', 3 * s);
}

export function flowerPot(p, x, y, s = 1, pot = '#bc6c25', bloom = '#ef476f') {
  poly(p, `${x - 18 * s},${y - 30 * s} ${x + 18 * s},${y - 30 * s} ${x + 13 * s},${y} ${x - 13 * s},${y}`, pot);
  rect(p, x - 20 * s, y - 38 * s, 40 * s, 10 * s, pot, 3 * s);
  for (const dx of [-12, 0, 12]) {
    line(p, x, y - 36 * s, x + dx * s, y - 58 * s, '#2e8b62', 3.4 * s);
    circ(p, x + dx * s, y - 62 * s, 8 * s, bloom);
    circ(p, x + dx * s, y - 62 * s, 3 * s, '#ffe29a');
  }
  ell(p, x - 10 * s, y - 46 * s, 9 * s, 5 * s, '#3d9970');
  ell(p, x + 11 * s, y - 44 * s, 9 * s, 5 * s, '#3d9970');
}

export function windowPane(p, x, y, w, h, lit = true, frame = '#26324f') {
  rect(p, x - 3, y - 3, w + 6, h + 6, frame, 4);
  rect(p, x, y, w, h, lit ? '#ffd97a' : '#33415e', 2);
  line(p, x + w / 2, y, x + w / 2, y + h, frame, 3);
  line(p, x, y + h / 2, x + w, y + h / 2, frame, 3);
  if (lit) rect(p, x + 3, y + 3, w / 2 - 5, h / 2 - 5, '#fff3c4', 2, { opacity: 0.8 });
}
