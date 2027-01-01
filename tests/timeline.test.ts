import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { modes, prepareHazard } from '../src/balance';
import { STAGES } from '../src/checkpoint';
import { SEASON_MS } from '../src/festival';
import { moveFruit } from '../src/magnet';
import { gust, seasonalItem } from '../src/seasons';
import { dueItems, FALL_MS, FRIEND_MS, STAGE_DURATION_MS, strikeFits, timetable, visitor, windAt } from '../src/timeline';

const STEP = 1000 / 60;
const festivalStages = ['SPRING', 'SUMMER', 'AUTUMN', 'FINAL'] as const;
/** Every fixed item of one flight, in the steps the game itself uses. */
function fly(stage: (typeof STAGES)[number], festival: boolean) {
  const plan = timetable(stage, festival);
  const items: { item: string; at: number }[] = [];
  for (let t = 0; t < plan.duration; t += STEP) {
    for (const item of dueItems(stage, plan, t, t + STEP)) items.push({ item, at: t + STEP });
  }
  return { plan, items };
}

test('a ripe Tsugaru always falls in a festival summer, with time to catch it', () => {
  const { plan, items } = fly('SUMMER', true);
  const sure = items.filter(i => i.item === 'tsugaru');
  assert.equal(sure.length, 1);
  assert.ok(sure[0].at >= 18000 && sure[0].at <= 20000, String(sure[0].at));
  // Ripe means a real harvest, not the sunlight that stands for it earlier on.
  assert.equal(seasonalItem('SUMMER', 'TSUGARU', sure[0].at / plan.duration), undefined);
  const fruit = { x: 300, y: -30 };
  let ms = 0;
  while (fruit.y < 800) { moveFruit(fruit, { x: 300, y: 2000 }, 0); ms += STEP; }
  assert.ok(ms <= FALL_MS);
  assert.ok(sure[0].at + ms < plan.duration, 'it crosses the whole field before autumn');
});

test('random Tsugaru can ripen from 70% of either kind of summer', () => {
  for (const festival of [true, false]) {
    const plan = timetable('SUMMER', festival);
    assert.equal(plan.duration, festival ? SEASON_MS : STAGE_DURATION_MS.SUMMER);
    assert.equal(seasonalItem('SUMMER', 'TSUGARU', (plan.duration * 0.69) / plan.duration), 'sun');
    assert.equal(seasonalItem('SUMMER', 'TSUGARU', plan.ripe / plan.duration), undefined);
    assert.ok(plan.duration - plan.ripe >= 7000);
  }
});

test('ordinary stages keep their timetable', () => {
  for (const stage of STAGES) {
    const { plan, items } = fly(stage, false);
    assert.deepEqual([plan.peach, plan.morePeaches, plan.tsugaru, plan.bee, plan.ladybug], [11000, 22000, 25500, 5500, 18500]);
    assert.equal(plan.duration, STAGE_DURATION_MS[stage]);
    assert.deepEqual(items.map(i => i.item), stage === 'SUMMER' ? ['peach', 'tsugaru'] : ['peach']);
    for (const ms of [0, 6200, 15200]) assert.equal(windAt(stage, false, 0, ms), gust(stage, ms));
  }
});

test('everything planned for a flight also fits into it', () => {
  for (const festival of [true, false]) {
    for (const stage of festival ? festivalStages : STAGES) {
      const { plan, items } = fly(stage, festival);
      for (const { item, at } of items) assert.ok(at + FALL_MS <= plan.duration, `${stage} ${item}`);
      assert.ok(plan.morePeaches + FALL_MS < plan.duration, stage);
      const stay = new Map<string, number>();
      for (let t = 0; t < plan.duration; t += STEP) {
        const friend = visitor(stage, plan, t);
        if (friend) stay.set(friend.kind, (stay.get(friend.kind) ?? 0) + STEP);
      }
      assert.deepEqual([...stay.keys()], stage === 'SPRING' ? ['bee', 'ladybug'] : stage === 'SUMMER' ? ['ladybug'] : []);
      for (const [kind, ms] of stay) assert.ok(ms >= FRIEND_MS - 2 * STEP, `${stage} ${kind} leaves early`);
    }
  }
});

test('festival wind blows only in autumn and winter, in whole gusts', () => {
  for (const stage of festivalStages) {
    let gusts = 0, last = 0;
    for (let t = 0; t <= SEASON_MS; t += STEP) {
      // The clock of the whole flight must not matter.
      const wind = windAt(stage, true, t, 123456 + t);
      if (wind && !last) gusts++;
      last = wind;
    }
    assert.equal(gusts, stage === 'AUTUMN' || stage === 'FINAL' ? 2 : 0, stage);
    assert.equal(last, 0);
    assert.equal(windAt(stage, true, 0, 6200), 0);
  }
});

test('a lightning strike is over before the season changes', () => {
  for (const mode of ['easy', 'normal', 'hard'] as const) {
    const plan = timetable('SUMMER', true);
    let strikes = 0;
    for (let t = 0; t < plan.duration; t += STEP) {
      if (!strikeFits(plan, t, modes[mode].warning)) continue;
      strikes++;
      assert.ok(prepareHazard(t, 300, 2, mode, 0).end < plan.duration);
    }
    assert.ok(strikes > 0);
  }
});
