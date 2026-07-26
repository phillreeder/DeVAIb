import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const DEMO_FILES = ['demo/index.html', 'demo/prototype.js', 'demo/custom-site/index.html'];
const FORBIDDEN_PRODUCT_REFERENCES = [
  /Architect UI/i,
  /architect-ui/i,
  /Graph Pipeline/i,
  /Syntra/i,
  /partitioned storage/i,
  /semantic authority/i,
  /architecture refinement/i,
];

test('public demos are generic and contain no source-product material', async () => {
  for (const path of DEMO_FILES) {
    const content = await readFile(new URL(`../${path}`, import.meta.url), 'utf8');
    for (const pattern of FORBIDDEN_PRODUCT_REFERENCES) {
      assert.doesNotMatch(content, pattern, `${path} must not contain ${pattern}`);
    }
  }
});
