// hud.js — everything the player reads at a glance: the big found/remain
// counter, progress dots, lives, streak flame, hint count, score, and the
// timer bar that turns red and pulses when time gets tight.

import { foundCount, remainCount, formatTime, START_LIVES } from './game-state.js';

const $ = (id) => document.getElementById(id);

export function renderHud(run) {
  const found = foundCount(run);
  const total = run.level.differences.length;
  const remain = remainCount(run);
  $('counter-pill').innerHTML =
    `<b>${found}</b> of ${total} found • <b>${remain}</b> remain`;
  $('score-value').textContent = run.score.toLocaleString('en-US');
  $('lives').innerHTML = Array.from({ length: START_LIVES }, (_, i) =>
    `<span class="${i < run.lives ? '' : 'lost'}">❤️</span>`).join('');
  $('lives').setAttribute('aria-label', `${run.lives} of ${START_LIVES} lives remaining`);
  $('progress-dots').innerHTML = run.level.differences
    .map((d) => `<span class="dot${run.found.has(d.id) ? ' filled' : ''}"></span>`).join('');
  $('streak').textContent = run.streak >= 2 ? `🔥 streak ×${run.streak}` : '';
  $('hint-count').textContent = `×${run.hints}`;
  $('btn-hint').disabled = run.hints <= 0 || run.over;
  renderTimer(run);
}

export function renderTimer(run) {
  const fraction = Math.max(0, Math.min(1, run.timeLeft / run.level.time));
  const bar = $('timer-bar');
  bar.style.width = `${(fraction * 100).toFixed(1)}%`;
  bar.classList.toggle('low', run.timeLeft <= 15 && !run.over);
  $('timer-text').textContent = `⏱ ${formatTime(run.timeLeft)}`;
}

export function setStatus(message) {
  $('status-line').textContent = message;
}

/** Floating "+150" over the panel where the find happened. */
export function scorePopup(stageEl, stageX, stageY, points, multiplier) {
  const popup = document.createElement('div');
  popup.className = 'score-popup';
  popup.textContent = multiplier > 1 ? `+${points} ×${multiplier}` : `+${points}`;
  popup.style.left = `${(stageX / 640) * 100}%`;
  popup.style.top = `${(stageY / 480) * 100}%`;
  stageEl.appendChild(popup);
  setTimeout(() => popup.remove(), 1100);
}
