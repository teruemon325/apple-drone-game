import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { bossVolley } from '../src/bossAttacks';
import { createPaceCheck, scaleFor } from '../src/renderScale';
import type { GameStage } from '../src/types';
import { playerVolley } from '../src/volley';

const close = (a: number, b: number) => assert.ok(Math.abs(a - b) < 1e-9, `${a} != ${b}`);

test('every weapon level keeps its number of shots and total damage', () => {
  const expected = [[1, 1], [1, 1.6], [2, 2.4], [3, 3.6], [3, 4.6], [4, 6.2], [5, 8.4], [5, 10.6], [6, 13], [7, 15.6]];
  expected.forEach(([shots, damage], i) => {
    const volley = playerVolley({ x: 300, y: 700, weaponLevel: i + 1, overboostLevel: 0 },
      { drone: 'STANDARD', miniDrones: 0, elapsedMs: 0, isFever: false });
    assert.equal(volley.length, shots);
    close(volley.reduce((sum, b) => sum + b.damage, 0), damage);
  });
  const full = playerVolley({ x: 300, y: 700, weaponLevel: 10, overboostLevel: 0 },
    { drone: 'BLAZE', miniDrones: 2, elapsedMs: 0, isFever: true });
  assert.equal(full.length, 11);
  close(full[0].damage, 1.9 * 1.2 * 1.05);
});

test('each boss repeats its own attack pattern with the configured damage', () => {
  const pattern: Record<GameStage, number[]> = {
    SPRING: [3, 3, 3], SUMMER: [4, 4, 4], AUTUMN: [5, 2, 5], FINAL: [6, 4, 6], KING: [8, 4, 8],
    URA_SPRING: [6, 3, 6], URA_SUMMER: [4, 3, 4], URA_AUTUMN: [5, 3, 5], URA_FINAL: [8, 5, 4],
  };
  for (const [stage, counts] of Object.entries(pattern)) {
    counts.forEach((count, shot) => {
      const volley = bossVolley(stage as GameStage, { x: 300, y: 145 }, { x: 200, y: 700 }, shot, 17);
      assert.equal(volley.length, count, stage);
      assert.ok(volley.every(b => b.damage === 17 && !b.isPlayer));
    });
  }
});

test('sharp drawing is bounded and steps down only on a slow display', () => {
  assert.equal(scaleFor(300, 1), 1);
  assert.equal(scaleFor(349, 3), 1.75);
  assert.equal(scaleFor(600, 3), 2);
  assert.equal(scaleFor(0, NaN), 1);
  const run = (ms: number) => {
    const check = createPaceCheck();
    return Array.from({ length: 200 }, () => check(ms)).some(Boolean);
  };
  assert.equal(run(1000 / 60), false);
  assert.equal(run(50), true);
});
