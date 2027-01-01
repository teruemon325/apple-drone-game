// When things happen during one flight. Ordinary stages and the much shorter
// seasons of the harvest festival each have a timetable of their own.
import { SEASON_MS } from './festival';
import { friendAt, gust } from './seasons';
import type { GameStage } from './types';

export const STAGE_DURATION_MS: Record<GameStage, number> = {
  SPRING: 32000,
  SUMMER: 34000,
  AUTUMN: 36000,
  FINAL: 38000,
  KING: 1,
  URA_SPRING: 36000,
  URA_SUMMER: 38000,
  URA_AUTUMN: 36000,
  URA_FINAL: 40000,
};

/** Fruit crosses the field at 180 px a second, so this brings it past any pilot. */
export const FALL_MS = 4700;
/** A visiting friend needs this long from one edge of the field to the other. */
export const FRIEND_MS = 6500;

export type Timetable = {
  duration: number;
  /** One river treasure always comes; more may follow from the second time on. */
  peach: number;
  morePeaches: number;
  /** "Tsugaru" ripens at 70% of summer, and one always falls a little later. */
  ripe: number;
  tsugaru: number;
  bee: number;
  ladybug: number;
};
const festival: Timetable = {
  duration: SEASON_MS, peach: 11000, morePeaches: 15500,
  ripe: SEASON_MS * 0.7, tsugaru: 18500, bee: 5500, ladybug: 16500,
};
export const timetable = (stage: GameStage, inFestival: boolean): Timetable => (inFestival ? festival : {
  duration: STAGE_DURATION_MS[stage], peach: 11000, morePeaches: 22000,
  ripe: STAGE_DURATION_MS[stage] * 0.7, tsugaru: 25500, bee: 5500, ladybug: 18500,
});

/** The fixed events between two moments of a flight. */
export function dueItems(stage: GameStage, plan: Timetable, before: number, now: number) {
  const due = (at: number) => before < at && now >= at;
  const items: ('peach' | 'tsugaru')[] = [];
  if (due(plan.peach)) items.push('peach');
  if (stage === 'SUMMER' && due(plan.tsugaru)) items.push('tsugaru');
  return items;
}

/** Bees in spring; ladybugs in spring and summer. */
export const visitor = (stage: GameStage, plan: Timetable, ms: number) => friendAt(stage, ms, plan.bee, plan.ladybug);

/** In the festival the wind follows the season: it starts calm and never stops halfway. */
export function windAt(stage: GameStage, inFestival: boolean, seasonMs: number, flightMs: number) {
  if (!inFestival) return gust(stage, flightMs);
  const gustEnd = Math.floor(seasonMs / 9000) * 9000 + 8000;
  return gustEnd > SEASON_MS ? 0 : gust(stage, seasonMs);
}

/** A field strike has to warn, land and fade before the season or stage is over. */
export const strikeFits = (plan: Timetable, ms: number, warning: number) => ms + Math.max(1400, warning + 260) < plan.duration;
