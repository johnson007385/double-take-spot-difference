// game-state.js — the pure rules of Double Take. No DOM, no timers of its
// own: the caller feeds it guesses and elapsed seconds, it answers with
// what happened. That makes every rule unit-testable in plain Node.

export const START_LIVES = 3;
export const START_HINTS = 3;
export const WRONG_TIME_PENALTY = 5; // seconds burned per wrong guess
export const BASE_POINTS = 100;

/** Streak multiplier: ×1, ×1.5, ×2, ×2.5, then capped at ×3. */
export function streakMultiplier(streak) {
  return Math.min(3, 1 + 0.5 * Math.max(0, streak - 1));
}

/** Stars for a finished level: one for finishing, plus time and lives. */
export function starsFor(timeLeft, timeTotal, livesLeft) {
  let stars = 1;
  if (timeLeft >= timeTotal * 0.25) stars += 1;
  if (livesLeft >= START_LIVES) stars += 1;
  else if (livesLeft >= 2 && timeLeft >= timeTotal * 0.45) stars += 1;
  return Math.min(3, stars);
}

export function createRun(level, carriedScore = 0) {
  return {
    level,
    found: new Set(),       // difference ids found so far
    lives: START_LIVES,
    hints: START_HINTS,
    timeLeft: level.time,
    score: carriedScore,
    scoreAtStart: carriedScore,
    streak: 0,
    bestStreak: 0,
    wrongGuesses: 0,
    hintsUsed: 0,
    over: false,
    won: false,
  };
}

export const foundCount = (run) => run.found.size;
export const remainCount = (run) => run.level.differences.length - run.found.size;
export const unfoundDifferences = (run) =>
  run.level.differences.filter((d) => !run.found.has(d.id));

/**
 * Judge a guess at stage coordinates (x, y). Either panel may be clicked;
 * coordinates are in the shared 640x480 stage space.
 * Returns one of:
 *   { kind: 'found', difference, points, multiplier, complete }
 *   { kind: 'already', difference }   — clicked a ring that is already found
 *   { kind: 'wrong', livesLeft, timeLeft, over }
 *   { kind: 'ignored' }               — run already finished
 */
export function guessAt(run, x, y) {
  if (run.over) return { kind: 'ignored' };
  let nearest = null;
  let nearestDist = Infinity;
  for (const d of run.level.differences) {
    const dist = Math.hypot(x - d.x, y - d.y);
    if (dist <= d.r && dist < nearestDist) {
      nearest = d;
      nearestDist = dist;
    }
  }
  if (nearest && run.found.has(nearest.id)) {
    return { kind: 'already', difference: nearest };
  }
  if (nearest) {
    run.found.add(nearest.id);
    run.streak += 1;
    run.bestStreak = Math.max(run.bestStreak, run.streak);
    const multiplier = streakMultiplier(run.streak);
    const points = Math.round(BASE_POINTS * multiplier);
    run.score += points;
    const complete = remainCount(run) === 0;
    if (complete) {
      run.over = true;
      run.won = true;
      // Time bonus: 5 points per second left, folded into the score.
      run.timeBonus = Math.floor(run.timeLeft) * 5;
      run.score += run.timeBonus;
    }
    return { kind: 'found', difference: nearest, points, multiplier, complete };
  }
  // Wrong guess: lose a life, burn time, break the streak.
  run.wrongGuesses += 1;
  run.streak = 0;
  run.lives -= 1;
  run.timeLeft = Math.max(0, run.timeLeft - WRONG_TIME_PENALTY);
  if (run.lives <= 0 || run.timeLeft <= 0) {
    run.over = true;
    run.won = false;
  }
  return { kind: 'wrong', livesLeft: run.lives, timeLeft: run.timeLeft, over: run.over };
}

/** Spend a hint: returns an unfound difference to pulse, or null. */
export function useHint(run, pickIndex = 0) {
  if (run.over || run.hints <= 0) return null;
  const open = unfoundDifferences(run);
  if (open.length === 0) return null;
  run.hints -= 1;
  run.hintsUsed += 1;
  run.streak = 0; // a hint breaks the streak, but costs no life or time
  return open[Math.abs(pickIndex) % open.length];
}

/** Advance the clock. Returns true when time has just run out. */
export function tickClock(run, seconds) {
  if (run.over) return false;
  run.timeLeft = Math.max(0, run.timeLeft - seconds);
  if (run.timeLeft <= 0) {
    run.over = true;
    run.won = false;
    return true;
  }
  return false;
}

/** mm:ss for the timer readout. */
export function formatTime(seconds) {
  const total = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}
