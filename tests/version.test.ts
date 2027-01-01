import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { releaseDate, releases, versionLabel } from '../src/version';

test('releases are listed newest first, and package.json has the same version', () => {
  const number = (v: string) => { const [major, minor] = v.split('.').map(Number); return major * 1000 + minor; };
  releases.forEach((r, i) => {
    assert.match(r.version, /^\d+\.\d+$/);
    assert.equal(new Date(r.date + 'T00:00:00Z').toISOString().slice(0, 10), r.date);
    assert.ok(r.notes.length > 0);
    const older = releases[i + 1];
    if (older) assert.ok(number(r.version) > number(older.version) && r.date >= older.date, r.version);
  });
  assert.deepEqual(releases.at(-1), { version: '1.0', date: '2027-01-01', notes: ['正式公開'] });
  const { version } = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
  assert.equal(version, releases[0].version + '.0');
  assert.equal(versionLabel, `バージョン ${releases[0].version}（${releaseDate(releases[0].date)}）`);
});
