import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';

const packageJson = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
const versionSource = await readFile(new URL('../src/version.js', import.meta.url), 'utf8');

test('the distributable is one standalone JavaScript file', async () => {
  const bundle = await readFile(new URL('../dist/devaib.js', import.meta.url), 'utf8');
  assert.ok((await stat(new URL('../dist/devaib.js', import.meta.url))).isFile());
  assert.match(bundle, new RegExp(`DevAIb v${packageJson.version.replaceAll('.', '\\.')}`));
  assert.match(bundle, /design-review-product-title/);
  assert.match(bundle, /Workspace rail/);
  assert.doesNotMatch(bundle, /from ['"]/);
});


test('the visible product version matches package metadata', () => {
  assert.match(versionSource, new RegExp(`version = ['"]${packageJson.version.replaceAll('.', '\\.')}['"]`));
});
