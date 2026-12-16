# Changelog

All notable changes to this project are documented in this file.
The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/).

## 1.0.0 - 2026-12-16

### Added

- 12 Online Store 2.0 sections for Dawn-based themes, each with schema,
  presets, scoped CSS and small vanilla JavaScript custom elements:
  announcement marquee, countdown sale banner, logo list, testimonials
  slider, comparison table, before / after slider, FAQ accordion with
  FAQPage JSON-LD, trust badges, COD and delivery info bar, video with
  poster, collection tabs and newsletter with discount.
- `scripts/check.mjs` schema checker: JSON, setting ids and types,
  select / range defaults, presets, undefined setting references, balanced
  Liquid tags, no `{% include %}`, no Liquid in `{% stylesheet %}` /
  `{% javascript %}`, `ssp-` class prefix and guarded custom elements.
- Tests (`npm test`) with broken fixtures for every checker rule.
- Live preview (`index.html`) that runs the real section CSS and
  JavaScript, copied by `scripts/build-preview.mjs`, in light and dark mode.
