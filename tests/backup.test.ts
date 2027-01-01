import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { backupFileName, makeBackup, readBackup, restoreBackup } from '../src/backup';
import { gameStorage, listPlayers, MAX_PLAYERS, saveName } from '../src/players';
import { memory } from './memory';

const names = (db: Storage) => listPlayers(db).map(p => p.name);

test('a restored file keeps every value and never replaces an existing player', () => {
  const db = memory();
  const data = {
    apple_catch_fruit_bank: '25', orchard_stars_v1: '{"easy":{"SPRING":3}}',
    orchard_checkpoint_v1: 'null', orchard_added_later_v2: '"ok"',
  };
  const original = saveName(db, 'はな', undefined, data);
  const copy = restoreBackup(db, makeBackup(original), names(db));
  assert.equal(copy.name, 'はな2');
  assert.deepEqual(copy.data, data);
  assert.equal(restoreBackup(db, makeBackup(original), names(db)).name, 'はな3');
  assert.deepEqual(listPlayers(db).find(p => p.id === original.id), original);
  const long = saveName(db, 'あ'.repeat(12));
  assert.equal(restoreBackup(db, makeBackup(long), names(db)).name, 'あ'.repeat(11) + '2');
  restoreBackup(db, makeBackup(original), names(db));
  assert.equal(listPlayers(db).length, MAX_PLAYERS);
  assert.throws(() => restoreBackup(db, makeBackup(original), names(db)), /6人/);
});

test('foreign, broken or unsafe files cannot damage the save', () => {
  const db = memory();
  const wrap = (rest: object) => JSON.stringify({ format: 'apple-drone-game/player', version: 1, name: 'A', data: {}, ...rest });
  for (const text of ['', 'null', '[]', '{}', wrap({ data: [] }), wrap({ data: null }), wrap({ name: 3 }), 'x'.repeat(1_000_001)]) {
    assert.throws(() => restoreBackup(db, text, []));
  }
  assert.throws(() => readBackup(wrap({ version: 2 })), /新しい形式/);
  assert.equal(db.length, 0);
  const { data } = readBackup(wrap({ data: {
    other_site: 'x', orchard_difficulty: 4, apple_catch_muted: 'true',
    orchard_stars_v1: '{"hard":{"SPRING":99,"SUMMER":-1,"AUTUMN":2},"easy":null}',
  } }));
  assert.deepEqual(data, { apple_catch_muted: 'true', orchard_stars_v1: '{"hard":{"AUTUMN":2}}' });
  assert.equal(restoreBackup(db, wrap({ name: 'ゲスト' }), []).name, 'ゲスト2');
  assert.equal(restoreBackup(db, wrap({ name: '\n' }), []).name, 'もどした記録');
  assert.equal(backupFileName('a/b:c', new Date(2027, 0, 2)), 'りんご畑の記録-a_b_c-2027-01-02.json');
});

test('a guest can register with all progress and keep playing on the new save', () => {
  const db = memory();
  const guest = gameStorage(db, null, assert.fail);
  guest.setItem('apple_catch_fruit_bank', '60');
  guest.snapshot().apple_catch_fruit_bank = '0';
  const saved = saveName(db, 'もも', undefined, guest.snapshot());
  const store = gameStorage(db, saved, assert.fail);
  assert.equal(store.getItem('apple_catch_fruit_bank'), '60');
  store.setItem('apple_catch_fruit_bank', '61');
  assert.equal(listPlayers(db)[0].data.apple_catch_fruit_bank, '61');
  assert.equal(guest.getItem('apple_catch_fruit_bank'), '60');
});
