import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';

const output = execFileSync(
  process.platform === 'win32' ? 'npm.cmd' : 'npm',
  ['pack', '--dry-run', '--json', '--ignore-scripts'],
  { encoding: 'utf8' },
);

const reports = JSON.parse(output);
assert.equal(reports.length, 1, 'expected one npm package report');

const packagedFiles = new Set(reports[0].files.map((entry) => entry.path));
const requiredFiles = [
  'dist/devaib.js',
  'docs/user-manual.md',
  'README.md',
  'AGENTS.md',
  'CHANGELOG.md',
  'LICENSE.md',
  'config/site.schema.json',
  'config/theme.schema.json',
  'config/sites/default.json',
  'config/sites/example-dashboard.json',
  'config/themes/01-current.json',
  'config/themes/42-stark-cobalt.json',
];

for (const path of requiredFiles) {
  assert.ok(packagedFiles.has(path), `release package must include ${path}`);
}

const developmentAuthorityFiles = [
  'docs/agent-integration.md',
  'docs/architecture.md',
  'docs/configuration.md',
  'docs/instrumentation.md',
  'docs/release-readiness.md',
];

for (const path of developmentAuthorityFiles) {
  assert.ok(!packagedFiles.has(path), `release package must not include ${path}`);
}

assert.ok(
  reports[0].files.some((entry) => entry.path.startsWith('config/themes/')),
  'release package must include theme configuration',
);

console.log(`Release package verified: ${reports[0].files.length} files`);
