import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import {
  finishApple, grade, jobs, patrolRound, plants, prize, schoolOrder, starsForMisses, unlocked, validSchool, weakest,
} from '../src/school';
import { PINCH, story, STRIP_LIMIT } from '../src/story';

const perfect = { prune: 3, pollen: 3, thin: 3, patrol: 3, color: 3, harvest: 3 };

test('every apple can be finished, and mistakes lower only the related quality', () => {
  assert.deepEqual([0, 1, 2, 3, 20].map(starsForMisses), [3, 2, 2, 1, 1]);
  assert.deepEqual(grade(perfect), [3, 3, 3]);
  assert.deepEqual(grade({ ...perfect, thin: 1 }), [1, 3, 3]);
  assert.equal(prize([3, 3, 3]), '金賞');
  assert.equal(prize([1, 1, 1]), '銅賞');
  assert.equal(weakest(perfect), undefined);
  assert.equal(weakest({ ...perfect, color: 2 })?.id, 'color');
  assert.equal(jobs.length, 6);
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
