import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { magnetRange, moveFruit } from '../src/magnet';
import { OPEN_WATER, peachSpawnX } from '../src/river';
import type { Difficulty } from '../src/balance';

const player = { x: 300, y: 600 };

test('the shop magnet and built-in magnet use one field and never stack', () => {
  for (const difficulty of ['easy', 'normal', 'hard'] as const) {
    const radius = magnetRange(true, 'STANDARD', difficulty);
    assert.equal(magnetRange(false, 'BLAZE', difficulty), 0);
    assert.equal(magnetRange(false, 'MAGNET', difficulty), radius);
    assert.equal(magnetRange(true, 'MAGNET', difficulty), radius);
  }
});

test('only fruit above the drone and inside the indicated arc moves sideways', () => {
  const atEdge = { x: 210, y: 477 };
  const outside = { x: 209, y: 477 };
  const below = { x: 210, y: 621 };
  const near = { x: 301, y: 510 };
  for (const fruit of [atEdge, outside, below, near]) moveFruit(fruit, player, 150);
  assert.deepEqual(atEdge, { x: 213, y: 480 });
  assert.deepEqual(outside, { x: 209, y: 480 });
  assert.deepEqual(below, { x: 210, y: 624 });
  assert.deepEqual(near, { x: 300, y: 513 });
  moveFruit(near, player, 150);
  assert.equal(near.x, player.x);
});

test('a pilot can intercept fruit at the edge by moving, but cannot idle across most of the field', () => {
  function caught(offset: number, difficulty: Difficulty, approach = false, item = true) {
    const fruit = { x: player.x + offset, y: 300 };
    const pilot = { ...player };
    for (let i = 0; i < 140; i++) {
      if (approach && i >= 70 && i < 80) pilot.x += 5;
      moveFruit(fruit, pilot, magnetRange(item, 'STANDARD', difficulty));
      if (Math.hypot(fruit.x - pilot.x, fruit.y - pilot.y) < 40) return true;
    }
    return false;
  }
  assert(!caught(90, 'normal', false, false));
  assert(caught(90, 'hard'));
  assert(caught(-115, 'normal'));
  assert(!caught(-115, 'hard'));
  assert(caught(140, 'easy'));
  assert(!caught(140, 'normal'));
  assert(caught(140, 'normal', true));
  assert(!caught(175, 'easy'));
});

test('peaches and their ripples stay on the river from spawn to exit, even with a magnet', () => {
  for (const roll of [0, 0.5, 1]) {
    for (const radius of [0, 120, 150, 180]) {
      for (const x of [25, 100, 180, 300]) {
        const peach = { type: 'PEACH' as const, x: peachSpawnX(roll), y: -30 };
        const start = peach.x;
        let moved = false;
        for (let i = 0; i <= 294; i++) {
          assert.equal(peach.y, -30 + i * 3);
          assert(peach.x - 27 >= 0 && peach.x + 27 <= OPEN_WATER);
          if (Math.abs(peach.x - start) > 1) moved = true;
          moveFruit(peach, { x, y: 700 }, radius);
        }
        assert(moved);
      }
    }
  }
});
