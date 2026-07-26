import test from 'node:test';
import assert from 'node:assert/strict';
import { validateConfiguration, validateSiteFiles } from '../scripts/config-validation.mjs';
import { themes, sites } from '../src/generated/config-bundle.js';

const files = (values, prefix) => values.map((value, index) => ({ file: `${prefix}-${index}.json`, value }));

test('the generated catalogue satisfies the public configuration contract', () => {
  assert.doesNotThrow(() => validateConfiguration(files(themes, 'theme'), files(sites, 'site')));
});

test('duplicate site identifiers are rejected', () => {
  const duplicate = [sites[0], { ...sites[0] }];
  assert.throws(() => validateSiteFiles(files(duplicate, 'site')), /duplicate site id/);
});

test('site inheritance cycles are rejected', () => {
  const cycle = [
    { id: 'default', name: 'Default', extends: 'child', match: { fallback: true }, values: { base: '#000000' }, swatches: [] },
    { id: 'child', name: 'Child', extends: 'default', values: {}, swatches: [] }
  ];
  assert.throws(() => validateSiteFiles(files(cycle, 'site')), /inheritance cycle/);
});

test('a resolved swatch must have a configured value', () => {
  const invalid = [{
    id: 'default',
    name: 'Default',
    match: { fallback: true },
    values: {},
    swatches: [{ group: 'Text', meaning: 'text', key: 'missing', name: 'Missing', property: 'color', selector: '[data-missing]' }]
  }];
  assert.throws(() => validateSiteFiles(files(invalid, 'site')), /without a configured value/);
});
