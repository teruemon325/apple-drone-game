import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { farmSteps, farmTitles, growFarm, validFarmName, farmNameLength } from '../src/farm';
import { farmMissions, type Badge } from '../src/missions';
import { PILOT_RANKS, getPilotRank, getNextPilotRank } from '../src/ranks';

test('all eight ranks have kanji names and readings at their original thresholds', () => {
  assert.deepEqual(
    PILOT_RANKS.map((r) => r.minScore),
    [0, 15000, 60000, 180000, 500000, 1200000, 2500000, 5000000],
  );
  for (const rank of PILOT_RANKS) {
    assert.match(rank.title, /\p{Script=Han}/u);
    assert.match(rank.reading, /^[ぁ-ん]+$/);
    assert.equal(getPilotRank(rank.minScore).id, rank.id);
    if (rank.minScore) assert.equal(getNextPilotRank(rank.minScore - 1)?.id, rank.id);
  }
  assert.equal(getNextPilotRank(5000000), null);
});

test('farm upgrades spend the exact cost once, cannot skip steps or overdraw', () => {
  let state = { level: 0, balance: 835 };
  for (const step of farmSteps.slice(1)) {
    assert.equal(growFarm(state.level, step.cost - 1), null);
    const result = growFarm(state.level, state.balance);
    assert.deepEqual(result, { level: state.level + 1, balance: state.balance - step.cost });
    state = result!;
  }
  assert.deepEqual(state, { level: 7, balance: 0 });
  assert.equal(growFarm(7, 1000), null);
  assert.equal(growFarm(-1, 1000), null);
});

test('titles reflect earlier clears and keep hard, rush and farm rewards separate', () => {
  const stages = [
    'SPRING',
    'SUMMER',
    'AUTUMN',
    'FINAL',
    'URA_SPRING',
    'URA_SUMMER',
    'URA_AUTUMN',
    'URA_FINAL',
  ] as const;
  const all: Badge[] = [
    ...farmMissions.map((m) => ({ ...m, progress: m.goal, earned: true })),
    ...stages.map((key) => ({
      key,
      title: key,
      task: key,
      icon: '',
      goal: 1,
      progress: 1,
      earned: true,
      boss: true,
    })),
  ];
  const full = Object.fromEntries(stages.map((s) => [s, 3]));
  const first = farmTitles([], {}, 0, 0, false);
  assert.deepEqual(
    first.filter((t) => t.earned).map((t) => t.id),
    ['farmer'],
  );
  const previous = farmTitles(all, { normal: full, hard: { FINAL: 2 } }, 5, 3, false);
  assert.deepEqual(
    previous.filter((t) => !t.earned).map((t) => t.id),
    ['rush', 'legend', 'land', 'factory', 'tourism', 'kingdom'],
  );
  const complete = farmTitles(all, { hard: full }, 5, 7, true);
  assert.equal(new Set(complete.map((t) => t.id)).size, 15);
  assert(complete.every((t) => t.earned));
});

test('a saved large farm can expand while keeping its earlier title', () => {
  const legacy = farmTitles([], {}, 0, 4, false);
  assert(legacy.find((t) => t.id === 'land')?.earned);
  assert(!legacy.find((t) => t.id === 'factory')?.earned);
  assert.deepEqual(growFarm(4, 650), { level: 5, balance: 500 });
  assert.deepEqual(growFarm(5, 500), { level: 6, balance: 300 });
  assert.deepEqual(growFarm(6, 300), { level: 7, balance: 0 });
  const kingdom = farmTitles([], {}, 0, 7, false);
  for (const id of ['land', 'factory', 'tourism', 'kingdom'])
    assert(kingdom.find((t) => t.id === id)?.earned);
});

test('farm names count composed characters, reject invisible or multiline names and allow Japanese', () => {
  assert.equal(farmNameLength('か\u3099🍎'), 2);
  assert(validFarmName('青空りんご農園'));
  assert(validFarmName('林'.repeat(12)));
  for (const invalid of [null, 1, {}, '', '　 ', '\u200b', '林'.repeat(13), '木\n林'])
    assert(!validFarmName(invalid));
});
