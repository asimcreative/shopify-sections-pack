import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { basename } from 'node:path';
import { fileURLToPath } from 'node:url';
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

test('the pack ships 12 sections with unique custom element names', async () => {
  assert.equal(files.length, 12);
  const names = [];
  for (const file of files) {
    const source = await readFile(file, 'utf8');
    for (const m of source.matchAll(/customElements\.define\(\s*'([^']+)'/g)) names.push(m[1]);
  }
  assert.equal(new Set(names).size, names.length, `duplicate custom elements: ${names.join(', ')}`);
});

test('buttons that change their name do not set aria-pressed as well', async () => {
  // "Play announcements, pressed" says the opposite of what the button does.
  const extra = ['../js/main.js', '../index.html'].map((path) => fileURLToPath(new URL(path, import.meta.url)));
  for (const file of [...files, ...extra]) {
    const source = await readFile(file, 'utf8');
    if (/setAttribute\('aria-label'/.test(source)) assert.doesNotMatch(source, /aria-pressed/, basename(file));
    for (const [button] of source.matchAll(/<button\b[^>]*aria-label="(?:Pause|Play|Switch)[^>]*>/g)) {
      assert.doesNotMatch(button, /aria-pressed/, basename(file));
    }
  }
});

test('FAQ structured data leaves out questions without text', async () => {
  const source = await readFile(files.find((file) => file.endsWith('ssp-faq-accordion.liquid')), 'utf8');
  const items = /\{%- capture faq_items -%\}([\s\S]*?)\{%- endcapture -%\}/.exec(source)?.[1] ?? '';
  assert.match(items, /if question == blank or answer_text == blank\s+continue/);
  assert.match(source, /section\.settings\.enable_schema and faq_items != blank/, 'no FAQPage without questions');
});

test('preview css/sections.css and js/sections.js match the sections', async () => {
  const { buildPreviewAssets, OUTPUTS } = await import('../scripts/build-preview.mjs');
  const built = await buildPreviewAssets();
  for (const [tag, path] of Object.entries(OUTPUTS)) {
    assert.equal(await readFile(path, 'utf8'), built[tag], `${basename(path)} is stale, run npm run build`);
  }
});
