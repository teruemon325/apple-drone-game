import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { bugIds } from '../src/bugBook';
import { decorations } from '../src/decor';
import { farmTitles } from '../src/farm';
import { extraMissions, farmMissions, reachedGoals, type Badge } from '../src/missions';
import { schoolOrder } from '../src/school';

const none = { ratings: {}, rushWon: false, festivals: {}, school: {}, bugBook: {}, decor: [] };

test('24 further badges join the first 16 without changing them', () => {
  assert.equal(farmMissions.length, 8);
  assert.equal(extraMissions.length, 24);
  const all = [...farmMissions, ...extraMissions];
  assert.equal(new Set(all.map(m => m.title)).size, all.length);
  assert.ok(extraMissions.every(m => m.area && !m.boss) && farmMissions.every(m => !m.area));
});

test('goals over whole collections match their real size', () => {
  const goal = (key: string) => Math.max(...extraMissions.filter(m => m.key === key).map(m => m.goal));
  assert.equal(goal('insects'), bugIds.length);
  assert.equal(goal('decorKinds'), decorations.length);
  assert.equal(goal('gold'), schoolOrder.length);
});

test('earlier saves count towards the new badges', () => {
  assert.ok(Object.values(reachedGoals(none)).every(n => n === 0));
  const item = { id: 'DOG' as const, x: 50, y: 150, flip: false, out: false };
  assert.deepEqual(reachedGoals({
    ratings: { easy: { SPRING: 3, SUMMER: 2 }, hard: { SPRING: 3, AUTUMN: 3, KING: 1 } }, rushWon: true,
    festivals: { easy: { score: 9, season: 5 }, hard: { score: 99, season: 1 } },
    school: { FUJI: [3, 3, 3], ORIN: [3, 2, 3] }, bugBook: { APHID: 4, bee: 1 }, decor: [item, item],
  }), { perfect: 2, rush: 1, king: 1, festival: 5, school: 2, gold: 1, insects: 2, decor: 2, decorKinds: 1 });
});

test('the title for the first 16 badges neither disappears nor comes early', () => {
  const badge = (earned: boolean) => (m: (typeof extraMissions)[number]): Badge => ({ ...m, progress: 0, earned });
  const hero = (badges: Badge[]) => farmTitles(badges, {}, 0, 0, false).find(t => t.id === 'hero')!;
  const first = [...farmMissions, ...farmMissions];
  assert.ok(hero([...first.map(badge(true)), ...extraMissions.map(badge(false))]).earned);
  assert.equal(hero(extraMissions.map(badge(true))).progress, 0);
});
