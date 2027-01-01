import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { changeRecord, gameStorage, listPlayers, MAX_PLAYERS, migratePlayers, saveName } from '../src/players';

function memory(): Storage {
  const keys = new Map<string, string>();
  return {
    get length() { return keys.size; },
    key: i => [...keys.keys()][i] ?? null,
    clear: () => keys.clear(),
    getItem: k => keys.get(k) ?? null,
    setItem: (k, value) => { keys.set(k, value); },
    removeItem: k => { keys.delete(k); },
  };
}

const fruit = 'apple_catch_fruit_bank';
test('migration preserves existing data exactly once and leaves unrelated keys alone', () => {
  const db = memory();
  const data = { [fruit]: '25', orchard_stars_v1: '{"easy":{"SPRING":3}}', apple_catch_muted: 'true' };
  for (const [key, value] of Object.entries(data)) db.setItem(key, value);
  db.setItem('orchard_other', 'keep');
  const write = db.setItem;
  db.setItem = () => { throw new Error('full'); };
  assert.throws(() => migratePlayers(db));
  assert.equal(db.getItem(fruit), '25');
  db.setItem = write;
  migratePlayers(db);
  migratePlayers(db);
  const [first] = listPlayers(db);
  assert.deepEqual(first.data, data);
  assert.equal(db.getItem(fruit), null);
  changeRecord(db, first, 'delete');
  migratePlayers(db);
  assert.equal(listPlayers(db).length, 0);
  assert.equal(db.getItem('orchard_other'), 'keep');
});

test('players can rename without mixing progress and guest play is ephemeral', () => {
  const db = memory();
  const a = saveName(db, '  はな  ');
  const b = saveName(db, 'もも');
  const store = gameStorage(db, a, assert.fail);
  store.setItem(fruit, '12');
  saveName(db, 'りんご', a);
  store.setItem(fruit, '16');
  gameStorage(db, b, assert.fail).setItem(fruit, '7');
  const guest = gameStorage(db, null, assert.fail);
  assert.equal(guest.getItem(fruit), null);
  guest.setItem(fruit, '60');
  assert.equal(gameStorage(null, null, assert.fail).getItem(fruit), null);
  const saves = listPlayers(db);
  assert.equal(saves.length, 2);
  assert.equal(saves.find(p => p.name === 'りんご')?.data[fruit], '16');
  assert.equal(saves.find(p => p.name === 'もも')?.data[fruit], '7');
});

test('reset keeps the name, deletion removes the entry, stale sessions cannot restore either', () => {
  const db = memory();
  const a = saveName(db, 'A');
  const b = saveName(db, 'B');
  let errors = 0;
  const old = gameStorage(db, a, () => errors++);
  old.setItem(fruit, '40');
  changeRecord(db, a, 'reset');
  old.setItem(fruit, '45');
  const reset = listPlayers(db).find(p => p.name === 'A')!;
  assert.deepEqual(reset.data, {});
  const session = gameStorage(db, reset, () => errors++);
  changeRecord(db, reset, 'delete');
  session.setItem(fruit, '10');
  assert.deepEqual(listPlayers(db), [b]);
  assert.equal(errors, 2);
});

test('names are required, distinct, and editable at capacity', () => {
  const db = memory();
  const first = saveName(db, 'Teru');
  for (const name of ['', '  ', 'ゲスト', 'ＴＥＲＵ', 'て'.repeat(13)]) assert.throws(() => saveName(db, name));
  for (let i = 1; i < MAX_PLAYERS; i++) saveName(db, 'テスト' + i);
  assert.throws(() => saveName(db, 'extra'));
  assert.equal(saveName(db, '新しい名前', first).name, '新しい名前');
});
