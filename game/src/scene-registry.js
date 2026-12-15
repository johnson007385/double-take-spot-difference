// scene-registry.js — the campaign: five levels in play order.
// Difficulty rises by difference count (5, 6, 7, 8, 10) and by subtlety:
// early changes are bold colour swaps, late ones are a dark window or a
// clock showing another hour.

import { harborLevel, bakeryLevel } from './scenes-harbor-bakery.js';
import { forestLevel, rooftopLevel } from './scenes-forest-rooftop.js';
import { stationLevel } from './scenes-night-station.js';

export const LEVELS = [harborLevel, bakeryLevel, forestLevel, rooftopLevel, stationLevel];

/** Total differences across the whole campaign. */
export const TOTAL_DIFFERENCES = LEVELS.reduce((sum, level) => sum + level.differences.length, 0);

/**
 * The `changed(id)` predicate a painter receives. On Picture A nothing is
 * changed; on Picture B exactly the level's designed differences are.
 * Ids that are not designed differences never change, so a painter can
 * never accidentally create an unlisted (unfair) difference.
 */
export function changedPredicate(level, side) {
  if (side !== 'right') return () => false;
  const ids = new Set(level.differences.map((d) => d.id));
  return (id) => ids.has(id);
}
