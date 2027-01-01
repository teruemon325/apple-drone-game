import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { bugEntries, bugIds, meetBug, pageGoals, pagesOpen, validBugBook, type BugBook } from '../src/bugBook';
import { bugs } from '../src/school';

test('pages open one by one, and each opening is announced once', () => {
  for (const id of bugIds) {
    let book: BugBook = {};
    const news: number[] = [];
    for (let n = 1; n <= 50; n++) {
      const result = meetBug(book, id);
      assert.equal(result.book[id], n);
      if (result.news) {
        assert.ok(result.news.includes(bugEntries[id].name));
        news.push(n);
      }
      book = result.book;
    }
    assert.deepEqual(news, pageGoals(id));
    assert.equal(pagesOpen(book, id), 3);
  }
  const before: BugBook = { MITE: 14 };
  assert.equal(pagesOpen(meetBug(before, 'MITE').book, 'MITE'), 2);
  assert.deepEqual(before, { MITE: 14 });
});

test('a damaged record is refused, and a newer one with unknown entries is kept', () => {
  assert.ok(validBugBook({}));
  assert.ok(validBugBook({ APHID: 3, later: 'x' }));
  for (const bad of [null, [], 3, { APHID: -1 }, { APHID: '3' }, { bee: 1.5 }]) assert.ok(!validBugBook(bad));
});

test('the school and the field guide agree about every insect', () => {
  for (const bug of bugs) {
    const entry = bugEntries[bug.art];
    assert.equal(entry.name, bug.name);
    assert.equal(entry.group === 'friend', bug.friend);
    assert.ok(entry.hint && !/味方|害虫/.test(entry.hint));
  }
});
