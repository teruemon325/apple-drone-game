import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { buyDecor, changeDecor, decorAt, decorations, DECOR_LIMIT, freeSpot, onFarm, validDecor, type Decor } from '../src/decor';

test('a decoration costs its price once and stops at the limit', () => {
  for (const kind of decorations) {
    assert.equal(buyDecor([], kind.id, kind.cost - 1), null);
    let state = { items: [] as Decor[], balance: kind.cost * (DECOR_LIMIT + 1) };
    for (let n = 0; n < DECOR_LIMIT; n++) state = buyDecor(state.items, kind.id, state.balance)!;
    assert.deepEqual([state.items.length, state.balance], [DECOR_LIMIT, kind.cost]);
    assert.equal(buyDecor(state.items, kind.id, state.balance), null);
    assert.ok(validDecor(state.items));
  }
  assert.equal(new Set(decorations.map(d => d.id)).size, decorations.length);
});

test('new decorations get their own place inside the farm', () => {
  let items: Decor[] = [];
  for (const kind of decorations) {
    const spot = freeSpot(items);
    assert.deepEqual(onFarm(spot.x, spot.y), spot);
    assert.ok(!items.some(d => d.x === spot.x && d.y === spot.y), kind.id);
    items = buyDecor(items, kind.id, 999)!.items;
  }
});

test('moving stays on the ground and touches only one decoration', () => {
  const items = buyDecor(buyDecor([], 'DOG', 99)!.items, 'BENCH', 99)!.items;
  const moved = changeDecor(items, 0, { x: -50, y: 20 });
  assert.deepEqual([moved[0].x, moved[0].y], [18, 122]);
  assert.equal(moved[1], items[1]);
  assert.equal(decorAt(items, items[1].x, items[1].y - 20), 1);
  assert.equal(decorAt(items, 200, 20), -1);
  assert.equal(decorAt(changeDecor(items, 1, { out: false }), items[1].x, items[1].y - 20), -1);
});

test('damaged saves are refused and newer ones are kept', () => {
  const good = { id: 'DOG', x: 1, y: 2, flip: false, out: true };
  assert.ok(validDecor([]) && validDecor([good, { ...good, id: 'FROM_LATER' }]));
  for (const bad of [null, {}, [null], [{ ...good, x: null }], [{ ...good, out: 1 }], [{ x: 1 }]]) assert.ok(!validDecor(bad));
});
