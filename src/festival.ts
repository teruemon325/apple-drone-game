// Harvest festival: fly through the seasons again and again with one life.
import type { Pest } from './bossArt';
import { modes, type Difficulty } from './balance';
import type { PlayerSave } from './players';
import type { EnemyType, GameStage } from './types';

export const FESTIVAL_KEY = 'orchard_festival_v1';
// Long enough for the bee and the ladybug to visit in spring.
export const SEASON_MS = 25000;
export const FESTIVAL_LEVEL = 3;
const seasons = ['SPRING', 'SUMMER', 'AUTUMN', 'FINAL'] as const;
const names = ['春', '夏', '秋', '冬'];

/** `season` counts from 0 and never ends. */
export const seasonStage = (season: number): GameStage => seasons[season % 4];
export const seasonName = (season: number) => `${Math.floor(season / 4) + 1}年目の${names[season % 4]}`;
export const seasonLine = (season: number) =>
  season % 4 === 2 ? '大豊作の秋！どんどん集めよう！' : `${seasonName(season)}が来たよ！`;

/** Each season is a little harder, so that every flight ends some day. */
export function seasonPower(season: number) {
  return {
    hp: 1 + season * 0.2 + season * season * 0.012,
    damage: 1 + season * 0.06,
    pace: Math.min(1.5, 1 + season * 0.025),
    spawnMs: Math.max(230, 660 * 0.94 ** season),
  };
}
export const itemChance = (season: number) => (season % 4 === 2 ? 0.5 : 0.22);
export const seasonBonus = (season: number) => ({ score: 1000 * (season + 1), coins: 2, health: 12 });

/** Visitors from the other worlds join from the second year. */
export function guests(season: number): EnemyType[] {
  const extra: Pest[][] = [[], ['MITE', 'MOTH'], ['MITE', 'MOTH', 'SCORPION'], ['MOTH', 'SCORPION', 'MOLD', 'BIRD']];
  return extra[Math.min(3, Math.floor(season / 4))];
}

export type FestivalBest = { score: number; season: number };
export type FestivalRecord = Partial<Record<Difficulty, FestivalBest>>;
const count = (n: unknown): n is number => Number.isSafeInteger(n) && (n as number) >= 0;

export function validFestival(value: unknown): value is FestivalRecord {
  return !!value && typeof value === 'object' && !Array.isArray(value)
    && (Object.keys(modes) as Difficulty[]).every(mode => {
      const best = (value as FestivalRecord)[mode];
      return best === undefined || (!!best && count(best.score) && count(best.season));
    });
}
export function keepBest(record: FestivalRecord, mode: Difficulty, run: FestivalBest): FestivalRecord {
  return run.score > (record[mode]?.score ?? 0) ? { ...record, [mode]: run } : record;
}

export type RankRow = FestivalBest & { name: string; me: boolean; place: number };
/** Everyone registered on this device. `me` may be newer than the saved copy. */
export function festivalRanking(players: PlayerSave[], mode: Difficulty, me: { name: string | null; record: FestivalRecord }): RankRow[] {
  const rows = players.filter(p => p.name !== me.name).flatMap(p => {
    try {
      const record = JSON.parse(p.data[FESTIVAL_KEY] ?? 'null');
      const best = validFestival(record) && record[mode];
      return best ? [{ ...best, name: p.name, me: false }] : [];
    } catch {
      return [];
    }
  });
  const mine = me.record[mode];
  if (mine) rows.push({ ...mine, name: me.name ?? 'ゲスト', me: true });
  rows.sort((a, b) => b.score - a.score);
  return rows.map(row => ({ ...row, place: 1 + rows.filter(other => other.score > row.score).length }));
}

/** What a finished flight means for the player, and the closest thing to aim for next. */
export type FestivalNews = {
  fresh: boolean;
  /** Against the earlier best; undefined on the very first flight. */
  diff?: number;
  seasons?: number;
  goal: { kind: 'season'; season: number; seconds: number } | { kind: 'rival'; name: string; gap: number }
    | { kind: 'self'; gap: number } | { kind: 'further'; season: number };
};
export function festivalNews(run: FestivalBest & { progress: number }, before: FestivalBest | undefined, rivals: RankRow[]): FestivalNews {
  const fresh = run.score > (before?.score ?? 0);
  const seconds = Math.max(1, Math.ceil((1 - run.progress / 100) * SEASON_MS / 1000));
  const ahead = rivals.filter(row => !row.me && row.score >= run.score).sort((a, b) => a.score - b.score)[0];
  const self = !fresh && before ? before.score - run.score : undefined;
  const rival = ahead && ahead.score - run.score;
  return {
    fresh,
    diff: before && run.score - before.score,
    seasons: before && run.season - before.season,
    goal: seconds <= 8 ? { kind: 'season', season: run.season + 1, seconds }
      : self !== undefined && (rival === undefined || self <= rival) ? { kind: 'self', gap: self + 1 }
      : ahead ? { kind: 'rival', name: ahead.name, gap: ahead.score - run.score + 1 }
      : { kind: 'further', season: run.season + 1 },
  };
}
