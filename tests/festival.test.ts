import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import {
  FESTIVAL_KEY, festivalRanking, guests, keepBest, seasonLine, seasonName, seasonPower, seasonStage, validFestival,
} from '../src/festival';
import { listPlayers, saveName } from '../src/players';
import { STRIP_LIMIT } from '../src/story';
import { memory } from './memory';

test('the seasons go round and grow harder without end', () => {
  assert.deepEqual([0, 1, 2, 3, 4].map(seasonStage), ['SPRING', 'SUMMER', 'AUTUMN', 'FINAL', 'SPRING']);
  assert.equal(seasonName(0), '1年目の春');
  assert.equal(seasonName(11), '3年目の冬');
  for (let n = 0; n < 200; n++) {
    const now = seasonPower(n), next = seasonPower(n + 1);
    assert.ok(next.hp > now.hp && next.damage > now.damage && next.pace >= now.pace && next.spawnMs <= now.spawnMs);
    assert.ok(now.spawnMs >= 230 && now.pace <= 1.5);
    assert.ok(seasonLine(n).length <= STRIP_LIMIT);
  }
  assert.deepEqual(guests(3), []);
  assert.ok(guests(400).length > 0);
});

test('only a better score replaces the record of that difficulty', () => {
  const first = keepBest({}, 'easy', { score: 500, season: 2 });
  assert.equal(keepBest(first, 'easy', { score: 500, season: 9 }), first);
  assert.equal(keepBest(first, 'normal', { score: 0, season: 0 }), first);
  assert.deepEqual(keepBest(first, 'normal', { score: 9, season: 0 }),
    { easy: { score: 500, season: 2 }, normal: { score: 9, season: 0 } });
  assert.ok(validFestival(first) && validFestival({}));
  for (const bad of [null, [], { easy: 3 }, { easy: null }, { easy: { score: -1, season: 0 } }, { hard: { score: 1 } }]) assert.ok(!validFestival(bad));
});

test('the ranking covers the people on this device and survives damaged saves', () => {
  const db = memory();
  const add = (name: string, value?: string) => saveName(db, name, undefined, value ? { [FESTIVAL_KEY]: value } : {});
  add('はな', '{"normal":{"score":900,"season":4}}');
  add('そら', '{"normal":{"score":700,"season":3}}');
  add('ゆき', '{"easy":{"score":9999,"season":9}}');
  add('こわれ', '{oops');
  add('まだ');
  const rows = festivalRanking(listPlayers(db), 'normal', { name: 'そら', record: { normal: { score: 900, season: 5 } } });
  assert.deepEqual(rows.map(r => [r.name, r.score, r.place, r.me]), [['はな', 900, 1, false], ['そら', 900, 1, true]]);
  const guest = festivalRanking(listPlayers(db), 'normal', { name: null, record: { normal: { score: 800, season: 3 } } });
  assert.deepEqual(guest.map(r => [r.name, r.place]), [['はな', 1], ['ゲスト', 2], ['そら', 3]]);
  assert.deepEqual(festivalRanking([], 'hard', { name: null, record: {} }), []);
});
