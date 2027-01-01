import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import {
  crossStrike,
  hitDamage,
  initialContinues,
  inHazard,
  recovery,
  shotInterval,
  bombDamage,
  boostPower,
  bossHit,
  modes,
  prepareHazard,
  starsFor,
} from '../src/balance';
import { questions, shuffledQuiz } from '../src/questions';

test('two bombs cannot skip a boss, even after difficulty scaling', () => {
  for (const hp of [152, 195, 250, 295, 460, 700, 1080, 1280, 1500, 1620, 2200, 2596]) {
    assert(bombDamage(hp) > 0);
    assert(2 * bombDamage(hp) <= hp / 5);
    assert(bombDamage(hp) <= 180);
  }
});

test('high-level volleys keep some extra power without unlimited scaling', () => {
  assert.equal(boostPower(0), 1);
  assert.equal(boostPower(6), 1.18);
  assert.equal(boostPower(80), boostPower(6));
  assert.deepEqual(bossHit(5, 8), { damage: 5, remaining: 3 });
  const hit = bossHit(13, 3);
  assert.equal(hit.remaining, 0);
  assert(hit.damage > 3 && hit.damage < 13);
  assert.equal(hit.damage, 3 + bossHit(10, 0).damage);
});

test('every warning marks the initial position and leaves room to dodge', () => {
  for (const mode of Object.keys(modes) as (keyof typeof modes)[]) {
    for (const stage of [1, 5, 8]) {
      for (const round of [0, 1]) {
        for (let x = 25; x <= 575; x += 5) {
          const zone = prepareHazard(1000, x, stage, mode, round);
          assert(zone.fireAt >= 1900 && zone.end > zone.fireAt);
          assert(Math.abs(zone.centers[0] - x) <= zone.halfWidth);
          let safe = false;
          for (let y = 25; y <= 575; y += 5) {
            if (Math.abs(y - x) > 180) continue;
            if (zone.centers.every((c) => Math.abs(c - y) > zone.halfWidth + 20)) safe = true;
          }
          assert(safe);
        }
      }
    }
  }
});

test('stars respect damage and revival boundaries', () => {
  assert.deepEqual(
    [0, 1, 3, 4].map((n) => starsFor(n, false)),
    [3, 2, 2, 1],
  );
  assert.equal(starsFor(0, true), 1);
});

test('all quizzes appear once per cycle and stay correct when choices swap', () => {
  assert.equal(questions.length, 44);
  for (const r of [0.2, 0.8]) {
    let ids: number[] = [];
    const seen = new Set<string>();
    for (let i = 0; i < questions.length; i++) {
      const { question, pool } = shuffledQuiz(ids, () => r);
      const original = questions.find((q) => q.prompt === question.prompt)!;
      assert.equal(question.choices[question.correct], original.choices[original.correct]);
      assert.notEqual(question.choices[0], question.choices[1]);
      seen.add(question.prompt);
      ids = pool;
    }
    assert.equal(seen.size, questions.length);
    assert.equal(shuffledQuiz(ids).pool.length, questions.length - 1);
  }
});

test('hard mode keeps ordinary shielding but halves the damage of a red beam', () => {
  assert.equal(hitDamage(20, 'hard', true, false), 0);
  assert.equal(hitDamage(20, 'hard', true, true), 12);
  assert.equal(hitDamage(20, 'hard', false, true), 24);
  assert.equal(initialContinues('hard'), 1);
  assert.equal(recovery(16, 'hard'), 8);
  assert.equal(bombDamage(2596, 'hard'), 103);
  for (const d of ['easy', 'normal'] as const) {
    assert.equal(hitDamage(20, d, true, true), 0);
    assert.equal(initialContinues(d), 2);
    assert.equal(recovery(16, d), 16);
    assert.equal(bombDamage(250, d), 25);
  }
});

test('cross strike locks altitude for 900ms, including at the screen edges', () => {
  for (let y = 25; y <= 775; y += 5) {
    const zone = crossStrike(2500, y);
    assert.equal(zone.fireAt, 3400);
    assert.equal(inHazard(zone, { x: 25, y }), true);
    assert.equal(inHazard(zone, { x: 575, y }), true);
    const move = y < 400 ? 140 : -140;
    assert.equal(inHazard(zone, { x: 300, y: y + move }), false);
  }
  const lane = prepareHazard(2500, 300, 8, 'hard', 1);
  assert(inHazard(lane, { x: 300, y: 775 }));
  assert(!inHazard(lane, { x: 400, y: 775 }));
  assert(shotInterval(1000, 'hard', 0.4) < shotInterval(1000, 'hard', 0.5));
});
