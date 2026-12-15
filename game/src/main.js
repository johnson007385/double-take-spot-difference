// main.js — wiring for Double Take: screens, panels, input (mouse, touch,
// keyboard, magnifier lens), overlays, and saved progress. The rules live
// in game-state.js, the pictures in the scene files, the HUD in hud.js.

import { LEVELS, TOTAL_DIFFERENCES, changedPredicate } from './scene-registry.js';
import {
  createRun, guessAt, useHint, tickClock, starsFor, formatTime, remainCount,
} from './game-state.js';
import { makeSvg, el, STAGE_W, STAGE_H } from './svg-painters.js';
import { renderHud, renderTimer, setStatus, scorePopup } from './hud.js';
import {
  playFound, playWrong, playHint, playWin, playLose, playClick, setMuted, isMuted,
} from './audio-tones.js';
import { shotPlanFromUrl } from './shot-staging.js';

const $ = (id) => document.getElementById(id);
const SAVE_KEY = 'double-take-progress-v1';

let progress = loadProgress();
let run = null;            // current game-state run
let levelIndex = 0;
let paused = false;
let frozen = false;        // screenshot staging: clock does not move
let timerId = null;
let hintTarget = null;     // difference currently pulsing, or null
let hintTimeout = null;
let wrongMark = null;      // {x, y, side} transient red X
let revealMissed = false;  // after game over, ring what was missed
let kbCursor = { x: STAGE_W / 2, y: STAGE_H / 2, visible: false };
let guessCounter = 0;

function loadProgress() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        unlocked: Math.min(parsed.unlocked ?? 0, LEVELS.length - 1),
        stars: LEVELS.map((_, i) => parsed.stars?.[i] ?? 0),
        best: parsed.best ?? 0,
      };
    }
  } catch { /* private mode etc. — play without saving */ }
  return { unlocked: 0, stars: LEVELS.map(() => 0), best: 0 };
}

function saveProgress() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(progress)); } catch { /* ignore */ }
}

/* ---------------- title screen ---------------- */

function showTitle() {
  stopClock();
  run = null;
  $('screen-play').classList.add('hidden');
  $('screen-title').classList.remove('hidden');
  hideOverlay();
  $('best-score').textContent = progress.best > 0
    ? `★ Best campaign score: ${progress.best.toLocaleString('en-US')}` : '';
  const cards = $('level-cards');
  cards.innerHTML = '';
  LEVELS.forEach((level, i) => {
    const locked = i > progress.unlocked;
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'level-card';
    card.disabled = locked;
    card.setAttribute('role', 'listitem');
    card.setAttribute('aria-label',
      locked ? `Level ${i + 1}, ${level.name}, locked` : `Play level ${i + 1}, ${level.name}`);
    const art = document.createElement('div');
    art.className = 'card-art';
    const svg = makeSvg(level.name);
    svg.setAttribute('preserveAspectRatio', 'xMidYMid slice');
    level.paint(svg, changedPredicate(level, 'right'), `card-${level.id}`);
    art.appendChild(svg);
    const stars = '★'.repeat(progress.stars[i]) + '☆'.repeat(3 - progress.stars[i]);
    card.appendChild(art);
    card.insertAdjacentHTML('beforeend',
      `<div class="card-num">LEVEL ${i + 1}</div>` +
      `<div class="card-name">${locked ? '🔒 ' : ''}${level.name}</div>` +
      `<div class="card-meta">${level.differences.length} differences · ${formatTime(level.time)}</div>` +
      `<div class="card-stars">${locked ? '' : stars}</div>`);
    card.addEventListener('click', () => { playClick(); startLevel(i, 0); });
    cards.appendChild(card);
  });
}

/* ---------------- play screen ---------------- */

function buildPanels(level) {
  for (const side of ['left', 'right']) {
    const stage = document.querySelector(`.panel-stage[data-side="${side}"]`);
    stage.innerHTML = '';
    const scene = makeSvg(side === 'left' ? 'Picture A' : 'Picture B');
    scene.classList.add('scene');
    level.paint(scene, changedPredicate(level, side), `${level.id}-${side}`);
    stage.appendChild(scene);
    const marks = makeSvg('');
    marks.classList.add('marks');
    marks.setAttribute('aria-hidden', 'true');
    stage.appendChild(marks);
  }
}

/** Rings for found differences (both panels), hint pulse, X, keyboard cursor. */
function drawMarks() {
  if (!run) return;
  for (const side of ['left', 'right']) {
    const marks = document.querySelector(`.panel-stage[data-side="${side}"] .marks`);
    marks.innerHTML = '';
    for (const d of run.level.differences) {
      if (run.found.has(d.id)) {
        const g = el(marks, 'g', { class: 'ring-pop' });
        el(g, 'circle', { cx: d.x, cy: d.y, r: Math.min(d.r, 44), class: 'found-ring' });
        el(g, 'circle', { cx: d.x, cy: d.y, r: Math.min(d.r, 44) - 6, class: 'found-ring-inner' });
      } else if (revealMissed) {
        el(marks, 'circle', {
          cx: d.x, cy: d.y, r: Math.min(d.r, 44), fill: 'none',
          stroke: '#ef476f', 'stroke-width': 5, 'stroke-dasharray': '9 7',
        });
      }
    }
    if (hintTarget && !run.found.has(hintTarget.id)) {
      el(marks, 'circle', { cx: hintTarget.x, cy: hintTarget.y, r: 58, class: 'hint-pulse' });
    }
    if (wrongMark && wrongMark.side === side) {
      const { x, y } = wrongMark;
      el(marks, 'line', { x1: x - 18, y1: y - 18, x2: x + 18, y2: y + 18, class: 'wrong-x' });
      el(marks, 'line', { x1: x + 18, y1: y - 18, x2: x - 18, y2: y + 18, class: 'wrong-x' });
    }
    if (kbCursor.visible && !run.over) {
      el(marks, 'circle', { cx: kbCursor.x, cy: kbCursor.y, r: 30, class: 'kb-cursor' });
      el(marks, 'circle', { cx: kbCursor.x, cy: kbCursor.y, r: 3.5, fill: '#ffffff' });
    }
  }
}

function startLevel(index, carriedScore, staged = null) {
  levelIndex = index;
  const level = LEVELS[index];
  run = createRun(level, carriedScore);
  paused = false;
  frozen = Boolean(staged?.frozen);
  hintTarget = null;
  wrongMark = null;
  revealMissed = false;
  kbCursor.visible = false;
  if (staged) {
    for (const id of staged.foundIds ?? []) run.found.add(id);
    run.score = staged.score ?? run.score;
    run.scoreAtStart = run.score;
    run.streak = staged.streak ?? 0;
    run.bestStreak = run.streak;
    run.lives = staged.lives ?? run.lives;
    run.hints = staged.hints ?? run.hints;
    run.timeLeft = staged.timeLeft ?? run.timeLeft;
  }
  $('screen-title').classList.add('hidden');
  $('screen-play').classList.remove('hidden');
  hideOverlay();
  $('level-name').textContent = `Level ${index + 1} · ${level.name}`;
  buildPanels(level);
  drawMarks();
  renderHud(run);
  setStatus(staged?.status ??
    `Find ${level.differences.length} differences. Click either picture where they disagree.`);
  startClock();
}

function startClock() {
  stopClock();
  if (frozen) return;
  timerId = setInterval(() => {
    if (!run || paused || run.over) return;
    const timedOut = tickClock(run, 0.25);
    renderTimer(run);
    if (timedOut) onGameOver('Time ran out!');
  }, 250);
}

function stopClock() {
  if (timerId) clearInterval(timerId);
  timerId = null;
}

/* ---------------- guessing ---------------- */

function stageCoords(event, stage) {
  const rect = stage.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * STAGE_W,
    y: ((event.clientY - rect.top) / rect.height) * STAGE_H,
  };
}

function handleGuess(x, y, side) {
  if (!run || paused || run.over) return;
  guessCounter += 1;
  const result = guessAt(run, x, y);
  const stage = document.querySelector(`.panel-stage[data-side="${side}"]`);
  if (result.kind === 'found') {
    wrongMark = null;
    if (hintTarget?.id === result.difference.id) hintTarget = null;
    playFound(run.streak);
    drawMarks();
    renderHud(run);
    scorePopup(stage, result.difference.x, result.difference.y, result.points, result.multiplier);
    const remain = remainCount(run);
    setStatus(result.complete
      ? `Found: ${result.difference.label}. That was the last one!`
      : `Found: ${result.difference.label}! ${remain} to go.`);
    if (result.complete) setTimeout(onLevelComplete, 750);
  } else if (result.kind === 'already') {
    setStatus('You already found that one — keep hunting.');
  } else if (result.kind === 'wrong') {
    playWrong();
    wrongMark = { x, y, side };
    drawMarks();
    renderHud(run);
    const panel = $(side === 'left' ? 'panel-left' : 'panel-right');
    panel.classList.remove('shake');
    void panel.offsetWidth; // restart the shake animation
    panel.classList.add('shake');
    setTimeout(() => { wrongMark = null; drawMarks(); }, 650);
    if (result.over) {
      setTimeout(() => onGameOver(run.lives <= 0 ? 'Out of lives!' : 'Time ran out!'), 500);
    } else {
      setStatus(`Not a difference — that cost a life and 5 seconds. ${run.lives} ${run.lives === 1 ? 'life' : 'lives'} left.`);
    }
  }
}

function handleHint() {
  if (!run || paused || run.over) return;
  const target = useHint(run, guessCounter + run.found.size * 3);
  if (!target) {
    setStatus(run.hints <= 0 ? 'No hints left — trust your eyes.' : 'Nothing left to hint at.');
    return;
  }
  playHint();
  hintTarget = target;
  drawMarks();
  renderHud(run);
  setStatus('Hint: look inside the pulsing circle…');
  clearTimeout(hintTimeout);
  hintTimeout = setTimeout(() => { hintTarget = null; drawMarks(); }, 2800);
}

/* ---------------- overlays: pause / complete / game over / campaign ---------------- */

function showOverlay({ stars = null, title, body, stats = [], buttons }) {
  const starsEl = $('overlay-stars');
  if (stars === null) {
    starsEl.innerHTML = '';
    starsEl.style.minHeight = '0';
  } else {
    starsEl.style.minHeight = '';
    starsEl.innerHTML = '★'.repeat(stars) + `<span class="dim">${'★'.repeat(3 - stars)}</span>`;
  }
  $('overlay-title').textContent = title;
  $('overlay-body').textContent = body;
  $('overlay-stats').innerHTML = stats
    .map(([label, value]) => `<div><b>${value}</b>${label}</div>`).join('');
  const row = $('overlay-buttons');
  row.innerHTML = '';
  for (const button of buttons) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `big-btn${button.secondary ? ' secondary' : ''}`;
    btn.textContent = button.label;
    btn.addEventListener('click', () => { playClick(); button.action(); });
    row.appendChild(btn);
  }
  $('overlay').classList.remove('hidden');
  row.querySelector('.big-btn')?.focus();
}

function hideOverlay() { $('overlay').classList.add('hidden'); }

function recordScore() {
  if (run && run.score > progress.best) {
    progress.best = run.score;
    saveProgress();
  }
}

function onLevelComplete() {
  if (!run) return;
  playWin();
  const level = run.level;
  const stars = starsFor(run.timeLeft, level.time, run.lives);
  progress.stars[levelIndex] = Math.max(progress.stars[levelIndex], stars);
  progress.unlocked = Math.max(progress.unlocked, Math.min(levelIndex + 1, LEVELS.length - 1));
  recordScore();
  saveProgress();
  const isFinale = levelIndex === LEVELS.length - 1;
  showOverlay({
    stars,
    title: isFinale ? 'Finale complete!' : 'Level complete!',
    body: `Every difference in ${level.name} found, with ${formatTime(run.timeLeft)} to spare.`,
    stats: [
      ['time left', formatTime(run.timeLeft)],
      ['time bonus', `+${run.timeBonus ?? 0}`],
      ['best streak', `×${run.bestStreak}`],
      ['score', run.score.toLocaleString('en-US')],
    ],
    buttons: [
      isFinale
        ? { label: '🏆 Finish campaign', action: () => showCampaignWin() }
        : { label: `Next: ${LEVELS[levelIndex + 1].name} →`, action: () => startLevel(levelIndex + 1, run.score) },
      { label: 'Replay level', secondary: true, action: () => startLevel(levelIndex, run.scoreAtStart) },
      { label: 'Level select', secondary: true, action: showTitle },
    ],
  });
}

function showCampaignWin(staged = null) {
  const totalStars = staged?.totalStars ?? progress.stars.reduce((a, b) => a + b, 0);
  const score = staged?.score ?? run?.score ?? 0;
  showOverlay({
    stars: 3,
    title: '🏆 Campaign complete!',
    body: `You found all ${TOTAL_DIFFERENCES} differences across five scenes. ` +
      'Nothing gets past your eyes — every lying picture, caught.',
    stats: [
      ['final score', score.toLocaleString('en-US')],
      ['stars earned', `${totalStars} / ${LEVELS.length * 3}`],
      ['best streak', `×${staged?.bestStreak ?? run?.bestStreak ?? 0}`],
      ['differences', `${TOTAL_DIFFERENCES} / ${TOTAL_DIFFERENCES}`],
    ],
    buttons: [
      { label: 'Play again', action: () => startLevel(0, 0) },
      { label: 'Level select', secondary: true, action: showTitle },
    ],
  });
}

function onGameOver(reason) {
  if (!run) return;
  playLose();
  revealMissed = true;
  drawMarks();
  renderHud(run);
  recordScore();
  const missed = remainCount(run);
  showOverlay({
    stars: 0,
    title: reason,
    body: `${missed} ${missed === 1 ? 'difference was' : 'differences were'} still hiding — ` +
      'they are ringed in pink behind this card. Study them, then try again.',
    stats: [
      ['found', `${run.found.size} / ${run.level.differences.length}`],
      ['score', run.score.toLocaleString('en-US')],
    ],
    buttons: [
      { label: 'Try again', action: () => startLevel(levelIndex, run.scoreAtStart) },
      { label: 'Level select', secondary: true, action: showTitle },
    ],
  });
}

function togglePause(force) {
  if (!run || run.over) return;
  paused = force ?? !paused;
  if (paused) {
    showOverlay({
      title: 'Paused',
      body: `${run.level.name} — ${remainCount(run)} differences remain, ${formatTime(run.timeLeft)} on the clock.`,
      buttons: [
        { label: 'Resume', action: () => togglePause(false) },
        { label: 'Restart level', secondary: true, action: () => startLevel(levelIndex, run.scoreAtStart) },
        { label: 'Level select', secondary: true, action: showTitle },
      ],
    });
  } else {
    hideOverlay();
  }
}

/* ---------------- magnifier lens ---------------- */

const lens = $('lens');
const lensInner = $('lens-inner');
let lensSide = null;

function moveLens(event, stage, side) {
  if (!run || paused || run.over) { lens.classList.add('hidden'); return; }
  const rect = stage.getBoundingClientRect();
  const panelsRect = $('panels').getBoundingClientRect();
  const zoom = 2;
  if (lensSide !== side) {
    lensSide = side;
    lensInner.innerHTML = '';
    const clone = stage.querySelector('svg.scene').cloneNode(true);
    clone.setAttribute('width', rect.width * zoom);
    clone.setAttribute('height', rect.height * zoom);
    lensInner.appendChild(clone);
  }
  const x = event.clientX - rect.left;
  const y = event.clientY - rect.top;
  lens.classList.remove('hidden');
  lens.style.left = `${event.clientX - panelsRect.left - 95}px`;
  lens.style.top = `${event.clientY - panelsRect.top - 95}px`;
  lensInner.style.transform = `translate(${95 - x * zoom}px, ${95 - y * zoom}px)`;
}

/* ---------------- input wiring ---------------- */

for (const side of ['left', 'right']) {
  const stage = document.querySelector(`.panel-stage[data-side="${side}"]`);
  stage.addEventListener('click', (event) => {
    const { x, y } = stageCoords(event, stage);
    handleGuess(x, y, side);
  });
  stage.addEventListener('mousemove', (event) => moveLens(event, stage, side));
  stage.addEventListener('mouseleave', () => {
    lens.classList.add('hidden');
    lensSide = null;
  });
}

$('btn-hint').addEventListener('click', handleHint);
$('btn-pause').addEventListener('click', () => togglePause());
$('btn-quit').addEventListener('click', showTitle);
$('btn-mute').addEventListener('click', () => {
  setMuted(!isMuted());
  $('btn-mute').textContent = isMuted() ? '🔇' : '🔊';
  if (!isMuted()) playClick();
});

document.addEventListener('keydown', (event) => {
  if (!run || $('screen-play').classList.contains('hidden')) return;
  const key = event.key;
  if (key === 'p' || key === 'P' || key === 'Escape') {
    if (!$('overlay').classList.contains('hidden') && !paused) return;
    togglePause();
    return;
  }
  if (paused || run.over) return;
  const step = event.shiftKey ? 42 : 16;
  const moves = {
    ArrowLeft: [-step, 0], ArrowRight: [step, 0],
    ArrowUp: [0, -step], ArrowDown: [0, step],
  };
  if (moves[key]) {
    event.preventDefault();
    kbCursor.visible = true;
    kbCursor.x = Math.max(8, Math.min(STAGE_W - 8, kbCursor.x + moves[key][0]));
    kbCursor.y = Math.max(8, Math.min(STAGE_H - 8, kbCursor.y + moves[key][1]));
    drawMarks();
  } else if (key === 'Enter' || key === ' ') {
    if (document.activeElement?.tagName === 'BUTTON' && !kbCursor.visible) return;
    event.preventDefault();
    kbCursor.visible = true;
    handleGuess(kbCursor.x, kbCursor.y, 'right');
  } else if (key === 'h' || key === 'H') {
    handleHint();
  }
});

/* ---------------- boot (normal play or staged screenshot) ---------------- */

const plan = shotPlanFromUrl(window.location.search);
const levelParam = Number(new URLSearchParams(window.location.search).get('level'));
if (!plan && levelParam >= 1 && levelParam <= LEVELS.length) {
  // Deep link, e.g. ?level=3 jumps straight into that scene.
  progress.unlocked = Math.max(progress.unlocked, levelParam - 1);
  startLevel(levelParam - 1, 0);
} else if (!plan) {
  showTitle();
} else if (plan.screen === 'title') {
  progress = { unlocked: plan.unlocked, stars: [...plan.stars], best: plan.best };
  showTitle();
} else if (plan.screen === 'campaign-win') {
  progress = { unlocked: LEVELS.length - 1, stars: [3, 3, 2, 2, 3], best: plan.score };
  const level = LEVELS[plan.levelIndex];
  startLevel(plan.levelIndex, 0, {
    frozen: true,
    foundIds: level.differences.map((d) => d.id),
    score: plan.score,
    streak: plan.bestStreak,
    lives: plan.lives,
    hints: 1,
    timeLeft: plan.timeLeft,
    status: 'Every difference found!',
  });
  run.over = true;
  run.won = true;
  run.bestStreak = plan.bestStreak;
  renderHud(run);
  showCampaignWin(plan);
} else {
  progress = { unlocked: LEVELS.length - 1, stars: [3, 3, 2, 2, 0], best: 4850 };
  startLevel(plan.levelIndex, 0, { ...plan, frozen: true });
}
