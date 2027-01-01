import { strict as assert } from 'node:assert';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const root = new URL('../', import.meta.url);

test('the guide robot is always called ファムロボくん', () => {
  const files = ['src', 'public', 'docs'].flatMap(dir =>
    (readdirSync(new URL(dir, root), { recursive: true }) as string[]).map(name => `${dir}/${name}`));
  const texts = [...files, 'README.md', 'index.html', 'metadata.json'].filter(f => /\.(tsx?|css|html|json|md|webmanifest|svg)$/.test(f));
  assert.ok(texts.length > 30);
  for (const file of texts) {
    const text = readFileSync(new URL(file, root), 'utf8');
    assert.doesNotMatch(text, /テルボ/, file);
    assert.doesNotMatch(text, /ファムロボ(?!くん)|ファムロボくん(くん|さん|ちゃん)/, file);
  }
});
