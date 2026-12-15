// shot-staging.js — deterministic scenes for screenshots.
// ?shot=cover|title|hard|win&seed=1 stages an exact game moment (found
// rings, timer, lives, score) with the clock frozen, so screenshots are
// reproducible. Normal play never reads these parameters.

const PLANS = {
  // Mid-game on the rich bakery scene: 3 of 6 found, streak burning.
  cover: {
    screen: 'play',
    levelIndex: 1,
    foundIds: ['sign-text', 'cake-cherry', 'extra-cupcake'],
    score: 1450,
    streak: 3,
    lives: 3,
    hints: 2,
    timeLeft: 76,
    status: 'Found: an extra cupcake appeared! Three differences remain…',
  },
  // Title screen with progress: three levels starred, two still to earn.
  title: {
    screen: 'title',
    unlocked: 4,
    stars: [3, 3, 2, 0, 0],
    best: 4850,
  },
  // Finale under pressure: 3 of 10 found, 12 seconds left, one life gone.
  hard: {
    screen: 'play',
    levelIndex: 4,
    foundIds: ['clock-hands', 'suitcase', 'signal'],
    score: 3925,
    streak: 0,
    lives: 2,
    hints: 1,
    timeLeft: 12,
    status: 'Careful — 12 seconds left and 7 differences still hiding!',
  },
  // Campaign complete over the finished station scene, every ring showing.
  win: {
    screen: 'campaign-win',
    levelIndex: 4,
    score: 6425,
    totalStars: 13,
    bestStreak: 6,
    timeLeft: 48,
    lives: 3,
  },
};

/** The staging plan for this URL, or null for normal play. */
export function shotPlanFromUrl(search) {
  const params = new URLSearchParams(search);
  const name = params.get('shot');
  if (!name || !Object.hasOwn(PLANS, name)) return null;
  return { name, seed: params.get('seed') ?? '1', ...PLANS[name] };
}
