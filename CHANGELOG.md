# Changelog

All notable changes to this project are documented in this file. The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/).

## 1.0.1 - 2026-12-21

### Fixed

- Countdown sale banner: an end time with a one-digit hour such as `9:30` (or with seconds, such as `21:30:00`) built an invalid date, so the timer stayed at `--` and the server-side "sale over" check never fired. The end time is now normalised to `HH:MM` before the date is built.
- FAQ accordion: a question block that is not filled in yet (no question or no answer) was still written to the FAQPage structured data with an empty name or answer, which are required fields. Such blocks are now left out, and no structured data is written when none is complete.
- Announcement marquee: the pause button changed its name to "Play announcements" and was also marked as pressed, so screen readers announced "Play announcements, pressed" while nothing was playing. It keeps the changing name and no longer sets `aria-pressed`. The theme button of the preview page had the same problem.

## 1.0.0 - 2026-12-16

### Added

- 12 Online Store 2.0 sections for Dawn-based themes, each with schema, presets, scoped CSS and small vanilla JavaScript custom elements: announcement marquee, countdown sale banner, logo list, testimonials slider, comparison table, before / after slider, FAQ accordion with FAQPage JSON-LD, trust badges, COD and delivery info bar, video with poster, collection tabs and newsletter with discount.
- `scripts/check.mjs` schema checker: JSON, setting ids and types, select / range defaults, presets, undefined setting references, balanced Liquid tags, no `{% include %}`, no Liquid in `{% stylesheet %}` / `{% javascript %}`, `ssp-` class prefix and guarded custom elements.
- Tests (`npm test`) with broken fixtures for every checker rule.
- Live preview (`index.html`) that runs the real section CSS and JavaScript, copied by `scripts/build-preview.mjs`, in light and dark mode.
