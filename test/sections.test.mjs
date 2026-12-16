import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { basename } from 'node:path';
import { checkFiles, sectionFiles } from '../scripts/check.mjs';
import { tagBodies } from '../scripts/lib/section-check.mjs';

const files = await sectionFiles();

for (const { file, problems } of await checkFiles(files)) {
  test(`${basename(file)} passes the checker`, () => {
    assert.deepEqual(problems.map((p) => `[${p.rule}] ${p.message}`), []);
  });
}

for (const file of files) {
  test(`${basename(file)} has a preset and a usage header`, async () => {
    const source = await readFile(file, 'utf8');
    const schema = JSON.parse(tagBodies(source, 'schema')[0]);
    assert.ok(Array.isArray(schema.presets) && schema.presets.length > 0, 'needs a preset to show in "Add section"');
    assert.match(source, /^\{%- comment -%\}[\s\S]*?Settings:[\s\S]*?\{%- endcomment -%\}/, 'starts with a header comment');
  });
}
