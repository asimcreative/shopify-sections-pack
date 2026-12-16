import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { checkSection, liquidTags } from '../scripts/lib/section-check.mjs';

const fixture = (name) => readFile(new URL(`./fixtures/${name}.liquid`, import.meta.url), 'utf8');

async function problemsFor(name) {
  return checkSection(await fixture(name), { prefix: 'ssp-' });
}

function assertRule(problems, rule, pattern) {
  const hit = problems.find((p) => p.rule === rule && (!pattern || pattern.test(p.message)));
  assert.ok(hit, `expected a "${rule}" problem${pattern ? ` matching ${pattern}` : ''}, got:\n${JSON.stringify(problems, null, 2)}`);
}

test('a valid section passes every rule', async () => {
  assert.deepEqual(await problemsFor('ssp-valid'), []);
});

test('liquidTags expands {% liquid %} and skips comment bodies', async () => {
  const names = [...liquidTags(await fixture('ssp-valid'))].map((t) => t.name);
  assert.ok(names.includes('assign'));
  assert.ok(names.includes('echo'));
  assert.equal(names.filter((n) => n === 'comment').length, 1);
  assert.equal(names.filter((n) => n === 'endcomment').length, 1);
});

const cases = [
  ['bad-json', 'schema', /not valid JSON/],
  ['no-schema', 'schema', /exactly one/],
  ['missing-name', 'schema', /needs a "name"/],
  ['long-name', 'schema', /longer than 25/],
  ['duplicate-id', 'setting-id', /duplicate id/],
  ['bad-id', 'setting-id', /must match/],
  ['unknown-type', 'setting-type', /"dropdown"/],
  ['select-default', 'default', /"xl" is not one of the options/],
  ['range-steps', 'range', /500 steps/],
  ['range-default', 'default', /not on a step of 4/],
  ['range-outside', 'default', /outside 0-40/],
  ['checkbox-default', 'default', /true or false/],
  ['video-accept', 'settings', /accept/],
  ['block-duplicate-id', 'setting-id', /block "row" setting "a": duplicate id/],
  ['preset-block', 'presets', /unknown block type "column"/],
  ['unbalanced', 'balanced-tags', /endif.*closes \{% for %\}/],
  ['stray-else', 'balanced-tags', /outside a matching block/],
  ['include-tag', 'no-include', /deprecated/],
  ['liquid-in-stylesheet', 'assets', /not rendered by Liquid/],
  ['css-prefix', 'css-prefix', /"\.banner"/],
  ['unguarded-element', 'assets', /customElements\.get\(\) guard/],
];

for (const [name, rule, pattern] of cases) {
  test(`catches ${name}`, async () => {
    assertRule(await problemsFor(name), rule, pattern);
  });
}

test('reports every undefined setting reference', async () => {
  const problems = await problemsFor('missing-reference');
  const refs = problems.filter((p) => p.rule === 'references').map((p) => p.message);
  assert.equal(refs.length, 2);
  assert.ok(refs.some((m) => m.startsWith('section.settings.subheading')));
  assert.ok(refs.some((m) => m.startsWith('block.settings.caption')));
});

test('the prefix rule is off when no prefix is given', async () => {
  const problems = checkSection(await fixture('css-prefix'));
  assert.equal(problems.filter((p) => p.rule === 'css-prefix').length, 0);
});

test('unclosed tags are reported with their line', () => {
  const problems = checkSection('{% if a %}\n{% unless b %}\n{% endunless %}\n{% schema %}{"name":"X"}{% endschema %}');
  assertRule(problems, 'balanced-tags', /line 1: \{% if %\} is never closed/);
});
