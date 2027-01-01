import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { createFlightClock, STEP_MS } from '../src/flightClock';

test('ten seconds at different display rates always produce 600 flight steps', () => {
  for (const hz of [24, 30, 50, 60, 90, 120, 144, 240]) {
    const advance = createFlightClock();
    let ticks = 0;
    for (let i = 0; i < hz * 10; i++) {
      advance(1000 / hz, dt => {
        assert.equal(dt, STEP_MS);
        ticks++;
      });
    }
    assert.equal(ticks, 600, String(hz) + ' Hz');
  }
});

test('partial frames accumulate and a stage transition discards any leftover time', () => {
  const advance = createFlightClock();
  let ticks = 0;
  const step = () => { ticks++; };
  advance(STEP_MS / 2, step);
  assert.equal(ticks, 0);
  advance(STEP_MS / 2, step);
  assert.equal(ticks, 1);
  advance(85, () => {
    ticks++;
    return false;
  });
  advance(STEP_MS / 2, step);
  assert.equal(ticks, 2);
});

test('a long interruption cannot run more than 100 ms of missed gameplay', () => {
  const advance = createFlightClock();
  let ticks = 0;
  advance(5000, () => { ticks++; });
  assert.equal(ticks, 6);
});
