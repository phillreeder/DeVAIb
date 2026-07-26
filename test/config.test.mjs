import test from 'node:test';
import assert from 'node:assert/strict';
import { themes, sites } from '../src/generated/config-bundle.js';
import { buildMeaningOptions, getThemeCatalogueMetadata } from '../src/config/registry.js';

test('the extracted theme catalogue preserves the 42 canonical themes', () => {
  assert.equal(themes.length, 42);
  assert.equal(new Set(themes.map((theme) => theme.id)).size, 42);
  assert.equal(themes[0].name, 'Current');
  assert.equal(themes.at(-1).name, 'Stark cobalt');
});

test('site configuration supports additional named swatch targets', () => {
  const example = sites.find((site) => site.id === 'example-dashboard');
  assert.ok(example);
  assert.equal(example.extends, 'default');
  assert.equal(example.swatches[0].name, 'Workspace rail');
});

test('catalogue metadata reproduces the current five top category rows per mode', () => {
  const palettes = themes.map((theme) => ({ ...theme }));
  const metadata = getThemeCatalogueMetadata(palettes);
  assert.equal(metadata.catalogueOptions.length, 11);
  assert.equal(metadata.catalogueOptions[0].hint, '42 themes');
});

test('meaning options are calculated from configured swatches', () => {
  const options = buildMeaningOptions([
    { meaning: 'text' }, { meaning: 'backgrounds' }, { meaning: 'backgrounds' }
  ]);
  assert.deepEqual(options.map((entry) => entry.hint), ['3 controls', '1 controls', '2 controls']);
});
