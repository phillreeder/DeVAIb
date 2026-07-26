import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const DOCUMENTS = ['README.md', 'docs/user-manual.md'];

function extractJsonBlocks(markdown) {
  return [...markdown.matchAll(/```json\s*\n([\s\S]*?)```/g)].map((match) => match[1]);
}

test('public JSON examples are valid JSON', async () => {
  let exampleCount = 0;

  for (const path of DOCUMENTS) {
    const markdown = await readFile(new URL(`../${path}`, import.meta.url), 'utf8');
    const blocks = extractJsonBlocks(markdown);
    exampleCount += blocks.length;

    for (const [index, block] of blocks.entries()) {
      assert.doesNotThrow(
        () => JSON.parse(block),
        `${path} JSON example ${index + 1} must parse`,
      );
    }
  }

  assert.ok(exampleCount >= 3, 'expected the documented theme and site configuration examples');
});
