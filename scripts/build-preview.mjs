#!/usr/bin/env node
// Copies the {% stylesheet %} and {% javascript %} code of every section into
// css/sections.css and js/sections.js, so the preview page (index.html) runs
// exactly the same CSS and custom elements as the theme.
// Usage: node scripts/build-preview.mjs        (writes the files)
//        node scripts/build-preview.mjs --check (exits 1 if they are stale)

import { readFile, writeFile } from 'node:fs/promises';
import { basename, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tagBodies } from './lib/section-check.mjs';
import { sectionFiles } from './check.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
export const OUTPUTS = {
  stylesheet: join(root, 'css', 'sections.css'),
  javascript: join(root, 'js', 'sections.js'),
};

function dedent(text) {
  const lines = text.replace(/^\s*\n/, '').replace(/\s+$/, '').split('\n');
  const indents = lines.filter((l) => l.trim()).map((l) => l.match(/^ */)[0].length);
  const cut = indents.length ? Math.min(...indents) : 0;
  return lines.map((l) => l.slice(cut)).join('\n');
}

export async function buildPreviewAssets() {
  const files = await sectionFiles();
  const out = {};
  for (const tag of Object.keys(OUTPUTS)) {
    const header = `/* Copied from the {% ${tag} %} tags in sections/ by scripts/build-preview.mjs. Do not edit. */\n`;
    const parts = [];
    for (const file of files) {
      const source = await readFile(file, 'utf8');
      for (const body of tagBodies(source, tag)) {
        parts.push(`/* ${basename(file)} */\n${dedent(body)}\n`);
      }
    }
    out[tag] = header + '\n' + parts.join('\n');
  }
  return out;
}

async function main() {
  const check = process.argv.includes('--check');
  const built = await buildPreviewAssets();
  let stale = 0;
  for (const [tag, path] of Object.entries(OUTPUTS)) {
    if (check) {
      const current = await readFile(path, 'utf8').catch(() => '');
      if (current !== built[tag]) {
        stale++;
        console.log(`stale: ${basename(path)} (run npm run build)`);
      }
    } else {
      await writeFile(path, built[tag]);
      console.log(`wrote ${basename(path)}`);
    }
  }
  process.exitCode = stale ? 1 : 0;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await main();
}
