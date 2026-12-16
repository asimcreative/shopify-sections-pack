#!/usr/bin/env node
// Checks every section in sections/ (or the files given as arguments).
// Usage: node scripts/check.mjs [file.liquid ...]

import { readdir, readFile } from 'node:fs/promises';
import { basename, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkSection } from './lib/section-check.mjs';

export const PREFIX = 'ssp-';
const root = fileURLToPath(new URL('..', import.meta.url));

export async function sectionFiles(dir = join(root, 'sections')) {
  const names = (await readdir(dir)).filter((name) => name.endsWith('.liquid')).sort();
  return names.map((name) => join(dir, name));
}

export async function checkFiles(files) {
  const results = [];
  for (const file of files) {
    const source = await readFile(file, 'utf8');
    const problems = checkSection(source, { prefix: PREFIX });
    if (!basename(file).startsWith(PREFIX)) {
      problems.push({ rule: 'file-name', message: `file name should start with "${PREFIX}"` });
    }
    results.push({ file, problems });
  }
  return results;
}

async function main() {
  const args = process.argv.slice(2);
  const files = args.length ? args.map((f) => resolve(f)) : await sectionFiles();
  const results = await checkFiles(files);
  let failed = 0;
  for (const { file, problems } of results) {
    const name = basename(file);
    if (problems.length === 0) {
      console.log(`ok    ${name}`);
      continue;
    }
    failed++;
    console.log(`FAIL  ${name}`);
    for (const p of problems) console.log(`      [${p.rule}] ${p.message}`);
  }
  console.log(`\n${results.length - failed}/${results.length} sections passed`);
  process.exitCode = failed ? 1 : 0;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await main();
}
