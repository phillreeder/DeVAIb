import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import './generate-config.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const packageJson = JSON.parse(await readFile(path.join(root, 'package.json'), 'utf8'));

const modules = [
  'src/version.js',
  'src/generated/config-bundle.js',
  'src/config/registry.js',
  'src/runtime/shared.js',
  'src/ui/styles.js',
  'src/ui/template.js',
  'src/features/regions.js',
  'src/features/tabs.js',
  'src/features/typography.js',
  'src/features/color.js',
  'src/features/style-suite.js',
  'src/features/profiles.js',
  'src/runtime/devaib-runtime.js',
  'src/index.js'
];

const stripModuleSyntax = (source) => source
  .replace(/^import\s+[\s\S]*?\s+from\s+['"][^'"]+['"];?\s*$/gm, '')
  .replace(/^export\s+(?=(?:const|let|var|function|class)\b)/gm, '')
  .replace(/^export\s+\{[^}]+\};?\s*$/gm, '');

const parts = [];
for (const relativePath of modules) {
  const source = await readFile(path.join(root, relativePath), 'utf8');
  parts.push(`\n/* ${relativePath} */\n${stripModuleSyntax(source).trim()}\n`);
}

const bundle = `/*! DevAIb v${packageJson.version} | MIT License */\n(() => {\n'use strict';\n${parts.join('\n')}\nwindow.DevAIb = Object.freeze({ version, configure, mount, isMounted, configuration });\n})();\n`;
await mkdir(path.join(root, 'dist'), { recursive: true });
await writeFile(path.join(root, 'dist/devaib.js'), bundle);
console.log(`Built dist/devaib.js from ${modules.length} modules.`);
