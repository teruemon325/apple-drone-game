import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { STAGES } from '../src/checkpoint';
import { friendAt, gust, seasonalItem } from '../src/seasons';

const varieties = ['FUJI', 'TSUGARU', 'JONAGOLD', 'SHINANO', 'ORIN'] as const;

test('only ripe varieties count as harvests and rare drops match their season', () => {
  for (const stage of [...STAGES, 'KING'] as const) {
    for (const progress of [0, .69, .7, 1]) {
      const harvest = varieties.filter(type => !seasonalItem(stage, type, progress));
      const ripe = stage === 'AUTUMN' || stage.startsWith('URA_');
      assert.deepEqual(harvest, ripe ? varieties : stage === 'SUMMER' && progress >= .7 ? ['TSUGARU'] : []);
      assert.equal(seasonalItem(stage, 'GOLD', progress), ripe ? undefined : 'coin');
    }
  }
});

test('river rewards follow the same course in all eight stages', () => {
  assert.deepEqual(STAGES.map(stage => seasonalItem(stage, 'PEACH', .5)),
    ['springChest', undefined, 'chestnut', 'iceChest', 'goldPeach', 'goldPeach', 'goldPeach', 'goldPeach']);
});

test('allies only visit in spring and summer, and pass through the flight area once', () => {
  for (const stage of STAGES) {
    const visitors = new Set<string>();
    for (let t = 0; t < 40000; t += 100) {
      const ally = friendAt(stage, t);
      if (ally && ally.y > 0 && ally.y < 800) visitors.add(ally.kind);
    }
    assert.deepEqual([...visitors], stage === 'SPRING' ? ['bee', 'ladybug'] : stage === 'SUMMER' ? ['ladybug'] : []);
  }
});

test('gusts alternate with calm breaks and leave fantasy stages unchanged', () => {
  for (const stage of STAGES) {
    assert.equal(gust(stage, 0), 0);
    assert.equal(gust(stage, 8400), 0);
    if (stage === 'AUTUMN' || stage === 'FINAL') {
      assert(gust(stage, 6200) > 0);
      assert(gust(stage, 15200) < 0);
    } else assert.equal(gust(stage, 6200), 0);
  }
});
