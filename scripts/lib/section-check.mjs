// Static checks for Shopify Online Store 2.0 section files.
// No dependencies. `checkSection(source)` returns a list of problems,
// each `{ rule, message }`. An empty list means the section passed.

/** Setting types documented by Shopify for section and block settings. */
export const INPUT_TYPES = new Set([
  // Basic
  'checkbox', 'number', 'radio', 'range', 'select', 'text', 'textarea',
  // Specialized
  'article', 'article_list', 'blog', 'collection', 'collection_list', 'color',
  'color_background', 'color_scheme', 'color_scheme_group', 'font_picker',
  'html', 'image_picker', 'inline_richtext', 'link_list', 'liquid',
  'metaobject', 'metaobject_list', 'page', 'product', 'product_list',
  'richtext', 'text_alignment', 'url', 'video', 'video_url',
]);

/** Sidebar settings: informational only, no id and no value. */
export const SIDEBAR_TYPES = new Set(['header', 'paragraph']);

export const SECTION_TAGS = new Set(['article', 'aside', 'div', 'footer', 'header', 'section']);

const ID_PATTERN = /^[a-z0-9_]+$/;
const MAX_RANGE_STEPS = 101;
const MAX_NAME_LENGTH = 25;

// Liquid tags that need a matching end tag.
const BLOCK_TAGS = new Set([
  'if', 'unless', 'case', 'for', 'tablerow', 'capture', 'form', 'paginate',
  'comment', 'raw', 'schema', 'style', 'stylesheet', 'javascript', 'doc',
]);
// Tags whose body is not parsed as Liquid.
const OPAQUE_TAGS = new Set(['comment', 'raw', 'schema', 'stylesheet', 'javascript', 'doc']);
// Branch tags and the block tags they are allowed in.
const BRANCH_TAGS = {
  else: ['if', 'unless', 'case', 'for'],
  elsif: ['if', 'unless'],
  when: ['case'],
};

/**
 * Yields every Liquid tag as `{ name, markup, line }`. Tags inside
 * `{% liquid %}` are yielded one per line, and the bodies of opaque tags
 * (comment, raw, schema, stylesheet, javascript, doc) are skipped.
 */
export function* liquidTags(source) {
  const re = /\{%-?([\s\S]*?)-?%\}/g;
  let opaque = null;
  let match;
  while ((match = re.exec(source))) {
    const markup = match[1].trim();
    const name = markup.split(/\s+/)[0];
    const line = lineOf(source, match.index);
    if (opaque) {
      if (name === `end${opaque}`) {
        opaque = null;
        yield { name, markup, line };
      }
      continue;
    }
    if (name === 'liquid') {
      for (const raw of markup.slice('liquid'.length).split('\n')) {
        const statement = raw.trim();
        if (!statement || statement.startsWith('#')) continue;
        yield { name: statement.split(/\s+/)[0], markup: statement, line };
      }
      continue;
    }
    yield { name, markup, line };
    if (OPAQUE_TAGS.has(name)) opaque = name;
  }
}

function lineOf(source, index) {
  let line = 1;
  for (let i = 0; i < index; i++) if (source.charCodeAt(i) === 10) line++;
  return line;
}

/** Returns the raw text between `{% name %}` and `{% endname %}` for every occurrence. */
export function tagBodies(source, name) {
  const re = new RegExp(`\\{%-?\\s*${name}\\s*-?%\\}([\\s\\S]*?)\\{%-?\\s*end${name}\\s*-?%\\}`, 'g');
  return [...source.matchAll(re)].map((m) => m[1]);
}

/** Removes comment, raw and doc bodies so their text is not treated as code. */
function stripComments(source) {
  return source
    .replace(/\{%-?\s*(comment|raw|doc)\s*-?%\}[\s\S]*?\{%-?\s*end\1\s*-?%\}/g, '')
    .replace(/\{%-?\s*#[\s\S]*?-?%\}/g, '');
}

function checkBalance(source, problems) {
  const stack = [];
  for (const tag of liquidTags(source)) {
    const { name, line } = tag;
    if (name === 'include') {
      problems.push({ rule: 'no-include', message: `line ${line}: {% include %} is deprecated, use {% render %}` });
    }
    if (BLOCK_TAGS.has(name)) {
      stack.push(tag);
    } else if (name.startsWith('end') && BLOCK_TAGS.has(name.slice(3))) {
      const open = stack.pop();
      if (!open) {
        problems.push({ rule: 'balanced-tags', message: `line ${line}: {% ${name} %} has no opening tag` });
      } else if (`end${open.name}` !== name) {
        problems.push({
          rule: 'balanced-tags',
          message: `line ${line}: {% ${name} %} closes {% ${open.name} %} opened on line ${open.line}`,
        });
      }
    } else if (BRANCH_TAGS[name]) {
      const open = stack[stack.length - 1];
      if (!open || !BRANCH_TAGS[name].includes(open.name)) {
        problems.push({ rule: 'balanced-tags', message: `line ${line}: {% ${name} %} is outside a matching block` });
      }
    }
  }
  for (const open of stack) {
    problems.push({ rule: 'balanced-tags', message: `line ${open.line}: {% ${open.name} %} is never closed` });
  }
}

function isNumber(value) {
  return typeof value === 'number' && Number.isFinite(value);
}

function nearlyInteger(value) {
  return Math.abs(value - Math.round(value)) < 1e-9;
}

/** Validates one settings array. `where` is used in messages ("section", "block 'row'"). */
export function checkSettings(settings, where, problems) {
  if (settings === undefined) return [];
  if (!Array.isArray(settings)) {
    problems.push({ rule: 'settings', message: `${where}: "settings" must be an array` });
    return [];
  }
  const ids = [];
  const seen = new Set();
  settings.forEach((setting, index) => {
    const at = `${where} setting #${index + 1}`;
    if (!setting || typeof setting !== 'object') {
      problems.push({ rule: 'settings', message: `${at}: must be an object` });
      return;
    }
    const { type, id } = setting;
    if (SIDEBAR_TYPES.has(type)) {
      if (typeof setting.content !== 'string' || !setting.content) {
        problems.push({ rule: 'settings', message: `${at}: "${type}" needs a "content" string` });
      }
      return;
    }
    if (!INPUT_TYPES.has(type)) {
      problems.push({ rule: 'setting-type', message: `${at}: unknown setting type "${type}"` });
      return;
    }
    const label = id ? `${where} setting "${id}"` : at;
    if (typeof id !== 'string' || !ID_PATTERN.test(id)) {
      problems.push({ rule: 'setting-id', message: `${label}: id must match ${ID_PATTERN}` });
    } else if (seen.has(id)) {
      problems.push({ rule: 'setting-id', message: `${label}: duplicate id` });
    } else {
      seen.add(id);
      ids.push(id);
    }
    if (typeof setting.label !== 'string' || !setting.label) {
      problems.push({ rule: 'settings', message: `${label}: missing "label"` });
    }
    checkSettingValue(setting, label, problems);
  });
  return ids;
}

function checkSettingValue(setting, label, problems) {
  const { type } = setting;
  const has = Object.prototype.hasOwnProperty.call(setting, 'default');
  const value = setting.default;

  if (type === 'select' || type === 'radio') {
    const options = setting.options;
    if (!Array.isArray(options) || options.length === 0) {
      problems.push({ rule: 'options', message: `${label}: ${type} needs a non-empty "options" array` });
      return;
    }
    const values = [];
    for (const option of options) {
      if (!option || typeof option.value !== 'string' || typeof option.label !== 'string') {
        problems.push({ rule: 'options', message: `${label}: every option needs string "value" and "label"` });
        return;
      }
      if (values.includes(option.value)) {
        problems.push({ rule: 'options', message: `${label}: duplicate option value "${option.value}"` });
      }
      values.push(option.value);
    }
    if (has && !values.includes(value)) {
      problems.push({ rule: 'default', message: `${label}: default "${value}" is not one of the options` });
    }
    return;
  }

  if (type === 'range') {
    const { min, max } = setting;
    const step = setting.step === undefined ? 1 : setting.step;
    if (!isNumber(min) || !isNumber(max) || !isNumber(step) || step <= 0 || min >= max) {
      problems.push({ rule: 'range', message: `${label}: range needs numeric min < max and a positive step` });
      return;
    }
    const steps = (max - min) / step;
    if (!nearlyInteger(steps)) {
      problems.push({ rule: 'range', message: `${label}: max - min must be a multiple of step` });
    }
    if (steps > MAX_RANGE_STEPS) {
      problems.push({ rule: 'range', message: `${label}: ${Math.round(steps)} steps, Shopify allows at most ${MAX_RANGE_STEPS}` });
    }
    if (!has || !isNumber(value)) {
      problems.push({ rule: 'default', message: `${label}: range needs a numeric default` });
    } else if (value < min || value > max) {
      problems.push({ rule: 'default', message: `${label}: default ${value} is outside ${min}-${max}` });
    } else if (!nearlyInteger((value - min) / step)) {
      problems.push({ rule: 'default', message: `${label}: default ${value} is not on a step of ${step} from ${min}` });
    }
    return;
  }

  if (type === 'video_url') {
    const accept = setting.accept;
    if (!Array.isArray(accept) || accept.length === 0 || accept.some((a) => a !== 'youtube' && a !== 'vimeo')) {
      problems.push({ rule: 'settings', message: `${label}: video_url needs "accept" with "youtube" and/or "vimeo"` });
    }
  }

  if (!has) return;
  if (type === 'checkbox' && typeof value !== 'boolean') {
    problems.push({ rule: 'default', message: `${label}: checkbox default must be true or false` });
  } else if (type === 'number' && !isNumber(value)) {
    problems.push({ rule: 'default', message: `${label}: number default must be a number` });
  } else if (['text', 'textarea', 'richtext', 'inline_richtext', 'html', 'url', 'liquid'].includes(type) && typeof value !== 'string') {
    problems.push({ rule: 'default', message: `${label}: ${type} default must be a string` });
  } else if (type === 'richtext' && typeof value === 'string' && value && !/^\s*<(p|ul|ol|h[1-6])[\s>]/.test(value)) {
    problems.push({ rule: 'default', message: `${label}: richtext default must start with <p>, <ul>, <ol> or a heading` });
  } else if (type === 'color' && typeof value === 'string' && !/^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(value)) {
    problems.push({ rule: 'default', message: `${label}: color default must be a hex value` });
  }

}

function checkBlocks(schema, problems) {
  const blockSettingIds = new Set();
  const types = new Set();
  if (schema.blocks === undefined) return { types, blockSettingIds };
  if (!Array.isArray(schema.blocks)) {
    problems.push({ rule: 'blocks', message: '"blocks" must be an array' });
    return { types, blockSettingIds };
  }
  for (const block of schema.blocks) {
    if (!block || typeof block.type !== 'string') {
      problems.push({ rule: 'blocks', message: 'every block needs a "type"' });
      continue;
    }
    if (types.has(block.type)) {
      problems.push({ rule: 'blocks', message: `duplicate block type "${block.type}"` });
    }
    types.add(block.type);
    if (block.type === '@app' || block.type === '@theme') continue;
    if (!ID_PATTERN.test(block.type)) {
      problems.push({ rule: 'blocks', message: `block type "${block.type}" must match ${ID_PATTERN}` });
    }
    if (typeof block.name !== 'string' || !block.name) {
      problems.push({ rule: 'blocks', message: `block "${block.type}" needs a "name"` });
    } else if (block.name.length > MAX_NAME_LENGTH) {
      problems.push({ rule: 'blocks', message: `block "${block.type}" name is longer than ${MAX_NAME_LENGTH} characters` });
    }
    for (const id of checkSettings(block.settings, `block "${block.type}"`, problems)) {
      blockSettingIds.add(id);
    }
  }
  if (schema.max_blocks !== undefined && (!Number.isInteger(schema.max_blocks) || schema.max_blocks < 1 || schema.max_blocks > 50)) {
    problems.push({ rule: 'blocks', message: '"max_blocks" must be a whole number from 1 to 50' });
  }
  return { types, blockSettingIds };
}

function checkPresets(schema, blockTypes, problems) {
  if (schema.presets === undefined) return;
  if (!Array.isArray(schema.presets)) {
    problems.push({ rule: 'presets', message: '"presets" must be an array' });
    return;
  }
  for (const preset of schema.presets) {
    if (!preset || typeof preset.name !== 'string' || !preset.name) {
      problems.push({ rule: 'presets', message: 'every preset needs a "name"' });
      continue;
    }
    const blocks = preset.blocks || [];
    if (!Array.isArray(blocks)) {
      problems.push({ rule: 'presets', message: `preset "${preset.name}": "blocks" must be an array` });
      continue;
    }
    if (Number.isInteger(schema.max_blocks) && blocks.length > schema.max_blocks) {
      problems.push({ rule: 'presets', message: `preset "${preset.name}" has more blocks than max_blocks` });
    }
    for (const block of blocks) {
      if (!block || !blockTypes.has(block.type)) {
        problems.push({ rule: 'presets', message: `preset "${preset.name}" uses unknown block type "${block && block.type}"` });
      }
    }
  }
}

/** Every `section.settings.x` and `block.settings.x` used in Liquid must exist in the schema. */
function checkReferences(source, sectionIds, blockIds, problems) {
  const code = stripComments(source).replace(/\{%-?\s*schema\s*-?%\}[\s\S]*?\{%-?\s*endschema\s*-?%\}/, '');
  const missing = new Set();
  for (const m of code.matchAll(/\bsection\.settings\.([A-Za-z0-9_]+)/g)) {
    if (!sectionIds.has(m[1])) missing.add(`section.settings.${m[1]}`);
  }
  for (const m of code.matchAll(/\bblock\.settings\.([A-Za-z0-9_]+)/g)) {
    if (!blockIds.has(m[1])) missing.add(`block.settings.${m[1]}`);
  }
  for (const ref of missing) {
    problems.push({ rule: 'references', message: `${ref} is used but not defined in the schema` });
  }
}

/** Static CSS and JS bundles must not contain Liquid, and CSS classes must use the prefix. */
function checkAssets(source, prefix, problems) {
  for (const name of ['stylesheet', 'javascript']) {
    const bodies = tagBodies(source, name);
    if (bodies.length > 1) {
      problems.push({ rule: 'assets', message: `use one {% ${name} %} tag per section` });
    }
    for (const body of bodies) {
      if (/\{\{|\{%/.test(body)) {
        problems.push({ rule: 'assets', message: `{% ${name} %} is not rendered by Liquid, move setting-driven code to {% style %} or markup` });
      }
    }
  }
  if (prefix) {
    for (const body of tagBodies(source, 'stylesheet')) {
      const css = body.replace(/\/\*[\s\S]*?\*\//g, '').replace(/url\([^)]*\)/g, '');
      const classes = new Set();
      for (const m of css.matchAll(/(?<![\w-])\.(-?[A-Za-z_][\w-]*)/g)) classes.add(m[1]);
      for (const cls of classes) {
        if (!cls.startsWith(prefix)) {
          problems.push({ rule: 'css-prefix', message: `class ".${cls}" in {% stylesheet %} does not start with "${prefix}"` });
        }
      }
    }
  }
  for (const body of tagBodies(source, 'javascript')) {
    for (const m of body.matchAll(/customElements\.define\(\s*['"]([^'"]+)['"]/g)) {
      const guard = new RegExp(`customElements\\.get\\(\\s*['"]${m[1]}['"]\\s*\\)`);
      if (!guard.test(body)) {
        problems.push({ rule: 'assets', message: `custom element "${m[1]}" is defined without a customElements.get() guard` });
      }
    }
  }
}

/**
 * Checks one section file.
 * @param {string} source Liquid source of the section.
 * @param {{ prefix?: string }} [options] `prefix`: required CSS class prefix in {% stylesheet %}.
 * @returns {{ rule: string, message: string }[]}
 */
export function checkSection(source, options = {}) {
  const problems = [];
  checkBalance(source, problems);

  const schemas = tagBodies(stripComments(source), 'schema');
  if (schemas.length !== 1) {
    problems.push({ rule: 'schema', message: `expected exactly one {% schema %} tag, found ${schemas.length}` });
    return problems;
  }
  let schema;
  try {
    schema = JSON.parse(schemas[0]);
  } catch (error) {
    problems.push({ rule: 'schema', message: `schema is not valid JSON: ${error.message}` });
    return problems;
  }
  if (!schema || typeof schema !== 'object' || Array.isArray(schema)) {
    problems.push({ rule: 'schema', message: 'schema must be a JSON object' });
    return problems;
  }

  if (typeof schema.name !== 'string' || !schema.name) {
    problems.push({ rule: 'schema', message: 'schema needs a "name"' });
  } else if (schema.name.length > MAX_NAME_LENGTH) {
    problems.push({ rule: 'schema', message: `schema name is longer than ${MAX_NAME_LENGTH} characters` });
  }
  if (schema.tag !== undefined && !SECTION_TAGS.has(schema.tag)) {
    problems.push({ rule: 'schema', message: `"tag" must be one of ${[...SECTION_TAGS].join(', ')}` });
  }
  if (schema.enabled_on && schema.disabled_on) {
    problems.push({ rule: 'schema', message: 'use "enabled_on" or "disabled_on", not both' });
  }

  const sectionIds = new Set(checkSettings(schema.settings, 'section', problems));
  const { types, blockSettingIds } = checkBlocks(schema, problems);
  checkPresets(schema, types, problems);
  checkReferences(source, sectionIds, blockSettingIds, problems);
  checkAssets(source, options.prefix, problems);
  return problems;
}
