import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import {
  bugs, clues, finishApple, firstRoute, grade, patrolRound, planLesson, plants, prize, schoolOrder, starsForMisses, unlocked, validSchool, weakest,
} from '../src/school';
import { PINCH, story, STRIP_LIMIT } from '../src/story';

const route = firstRoute.FUJI;

test('every apple can be finished, and mistakes lower only the related quality', () => {
  assert.deepEqual([0, 1, 2, 3, 20].map(starsForMisses), [3, 2, 2, 1, 1]);
  assert.deepEqual(grade([3, 3, 3, 3, 3, 3]), [3, 3, 3]);
  assert.deepEqual(grade([3, 3, 1, 3, 3, 3]), [1, 3, 3]);
  assert.deepEqual(grade([3, 3, 3, 3, 2, 3]), [3, 2, 3]);
  assert.equal(prize([3, 3, 3]), '金賞');
  assert.equal(prize([1, 1, 1]), '銅賞');
  assert.equal(weakest(route, [3, 3, 3, 3, 3, 3]), undefined);
  assert.equal(weakest(route, [3, 3, 3, 3, 2, 3])?.name, '光を当てる');
});

test('each variety brings its own jobs, and later lessons never repeat themselves', () => {
  const routes = schoolOrder.map(id => firstRoute[id]);
  assert.equal(new Set(routes.map(r => r.join())).size, schoolOrder.length);
  for (let i = 1; i < routes.length; i++) {
    const before = new Set(routes.slice(0, i).flat());
    assert.ok(routes[i].filter(job => !before.has(job)).length >= 2, schoolOrder[i]);
  }
  for (const id of schoolOrder) {
    assert.deepEqual(planLesson(id, false), firstRoute[id]);
    let last = firstRoute[id];
    for (let i = 0; i < 60; i++) {
      const next = planLesson(id, true, last);
      assert.equal(next.length, 6);
      assert.notEqual(next.join(), last.join());
      assert.equal(next.includes('bag'), next.includes('unbag'));
      if (!plants[id].red) assert.ok(!next.includes('bag'));
      if (id !== 'TSUGARU') assert.ok(!next.includes('drop'));
      if (id !== 'SHINANO') assert.ok(!next.includes('chart'));
      last = next;
    }
  }
  assert.ok(clues.every(c => bugs.some(b => b.art === c.art)));
});

test('varieties unlock in order and only a better result replaces the record', () => {
  assert.deepEqual(schoolOrder.map(id => unlocked({}, id)), [true, false, false, false, false]);
  const first = finishApple({}, 'FUJI', [2, 2, 2]);
  assert.equal(first.coins, 10);
  assert.ok(unlocked(first.record, 'TSUGARU'));
  assert.equal(finishApple(first.record, 'FUJI', [1, 1, 1]).record, first.record);
  const better = finishApple(first.record, 'FUJI', [3, 2, 2]);
  assert.deepEqual(better, { record: { FUJI: [3, 2, 2] }, coins: 5 });
  for (const id of schoolOrder) assert.notEqual(plants[id].partner, id);
});

test('damaged school records are rejected without breaking later additions', () => {
  assert.ok(validSchool({}));
  assert.ok(validSchool({ FUJI: [1, 2, 3], LATER: 'x' } as never));
  for (const bad of [[], 'x', { FUJI: [1, 2] }, { FUJI: [1, 2, 9] }, { FUJI: null }]) assert.equal(validSchool(bad as never), false);
});

test('a patrol always mixes both helpful insects with four pests', () => {
  for (let i = 0; i < 30; i++) {
    const round = patrolRound();
    assert.equal(new Set(round.map(b => b.name)).size, 6);
    assert.equal(round.filter(b => b.friend).length, 2);
  }
});

test('conversation lines fit their narrow strip', () => {
  for (const line of [PINCH, ...Object.values(story).flatMap(s => Object.values(s))]) {
    assert.ok([...line].length <= STRIP_LIMIT, line);
  }
});
