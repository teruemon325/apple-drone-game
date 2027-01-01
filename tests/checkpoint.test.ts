import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { checkpointFor, powerUp, resumePlayer, stageAfter, validCheckpoint } from '../src/checkpoint';
import type { PermanentUpgrades, Player } from '../src/types';

const upgrades: PermanentUpgrades = {
  selectedDrone: 'STANDARD', unlockedDrones: ['STANDARD', 'GUARD'], startPowerBonus: 1,
};
const base: Player = {
  id: 'player', width: 50, height: 50, x: 300, y: 700, health: 100, maxHealth: 100, speed: 6,
  weaponLevel: 2, weaponExp: 0, overboostLevel: 0, bugsDefeated: 0, stageBugsDefeated: 0,
  harvestCount: 0, score: 0, scoreBreakdown: { fruits: 0, bugs: 0, bonus: 0 },
};
const entry = checkpointFor('SUMMER', 'hard', false, 0, upgrades, {
  ...base, x: 30, y: 150, health: 47.5, weaponLevel: 6, weaponExp: 2, speed: 9,
  score: 2700, scoreBreakdown: { fruits: 1200, bugs: 500, bonus: 1000 },
  harvestCount: 2, bugsDefeated: 10, stageBugsDefeated: 10,
});

test('reloading the departure snapshot retains run totals without resuming mid-flight', () => {
  const saved = JSON.parse(JSON.stringify(entry));
  assert(validCheckpoint(saved));
  assert.equal(saved.continuesLeft, 0);
  const restored = resumePlayer(base, saved, upgrades);
  assert.deepEqual(restored, { ...base, ...entry.stats });
  assert.deepEqual(checkpointFor('SUMMER', 'hard', false, 0, upgrades, restored), entry);
});

test('equipment changes preserve HP ratio and only apply newly purchased power once', () => {
  const guard: PermanentUpgrades = { ...upgrades, selectedDrone: 'GUARD', startPowerBonus: 2 };
  const restored = resumePlayer({ ...base, maxHealth: 115 }, entry, guard);
  assert.equal(restored.health, 55);
  assert.equal(restored.weaponLevel, 7);
  const again = checkpointFor('SUMMER', 'hard', false, 0, guard, restored);
  assert.equal(resumePlayer(restored, again, guard).weaponLevel, 7);
});

test('invalid or incomplete saves cannot start a broken run', () => {
  assert(!validCheckpoint(null));
  assert(!validCheckpoint({ ...entry, continuesLeft: -1 }));
  assert(!validCheckpoint({ ...entry, stats: { ...entry.stats, health: 0 } }));
  assert(!validCheckpoint(JSON.parse('{"stage":"SPRING"}')));
  assert(!validCheckpoint(JSON.parse(JSON.stringify(entry).replace('SUMMER', 'INVALID'))));
});

test('secret boss checkpoints are separate from the eight-stage rush', () => {
  assert(validCheckpoint({ ...entry, stage: 'KING' }));
  assert(!validCheckpoint({ ...entry, stage: 'KING', rush: true }));
  assert(validCheckpoint({ ...entry, stage: 'FINAL', rush: true }));
});

test('a cleared stage leads to the next one with a single power-up', () => {
  assert.equal(stageAfter('SPRING'), 'SUMMER');
  assert.equal(stageAfter('FINAL'), 'URA_SPRING');
  assert.equal(stageAfter('URA_FINAL'), undefined);
  assert.equal(stageAfter('KING'), undefined);
  const up = powerUp({ ...base, weaponLevel: 9, weaponExp: 3 });
  assert.deepEqual([up.weaponLevel, up.weaponExp, up.overboostLevel], [10, 0, 0]);
  assert.deepEqual([powerUp(up).weaponLevel, powerUp(up).overboostLevel], [10, 1]);
  assert(validCheckpoint(checkpointFor('SUMMER', 'easy', false, 2, upgrades, up)));
});
