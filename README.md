# Shopify Sections Pack: 12 free sections for Dawn and Online Store 2.0 themes

Shopify Sections Pack is a free, open-source set of 12 drop-in **Shopify sections** for **Dawn** and other **Online Store 2.0** themes, for store owners and theme developers who want common store sections without installing apps. It is built by [Muhammad Asim Saleem](https://www.asimsaleem.dev).

The sections: announcement marquee, countdown sale banner, logo list, testimonials slider, comparison table, before/after image slider, FAQ accordion with FAQPage schema, trust badges, COD and delivery info bar, video with poster, collection tabs and a newsletter sign-up that reveals a discount code. Each section is one `.liquid` file with its own schema, scoped CSS and a few lines of vanilla JavaScript. No apps, no libraries, no monthly fees.

[![CI](https://github.com/asimcreative/shopify-sections-pack/actions/workflows/ci.yml/badge.svg)](https://github.com/asimcreative/shopify-sections-pack/actions/workflows/ci.yml) [![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE) [![Shopify: Online Store 2.0](https://img.shields.io/badge/Shopify-Online%20Store%202.0-7ab55c.svg)](https://shopify.dev/docs/storefronts/themes/architecture/sections) [![Theme: Dawn](https://img.shields.io/badge/theme-Dawn%20compatible-informational.svg)](#theme-compatibility) [![Sections: 12](https://img.shields.io/badge/sections-12-brightgreen.svg)](sections) [![Dependencies: 0](https://img.shields.io/badge/dependencies-0-success.svg)](package.json)

**Live preview:** https://asimcreative.github.io/shopify-sections-pack/ (runs the real CSS and JavaScript from every section)

**Install:** copy the sections you need into your theme, for example:

```bash
git clone https://github.com/asimcreative/shopify-sections-pack.git
cp shopify-sections-pack/sections/ssp-*.liquid path/to/your-theme/sections/
```

[![Shopify Sections Pack live preview: the list of 12 sections and the announcement marquee section running in a store mockup](docs/screenshot.png)](https://asimcreative.github.io/shopify-sections-pack/)

## Contents

- [Features](#features)
- [The sections](#the-sections)
- [Installation](#installation)
- [Settings reference](#settings-reference)
- [Theme compatibility](#theme-compatibility)
- [Checks](#checks)
- [FAQ](#faq)
- [License](#license)

## Features

- **Drop-in.** Copy one file into `sections/`, then add it from **Customize > Add section**. Every section has a preset, sensible defaults and works with the theme editor (block selection scrolls, opens or pauses where it matters).
- **Scoped.** Every class starts with `ssp-` and every custom element with `ssp-`, so nothing clashes with your theme or with other apps. Static CSS and JS use `{% stylesheet %}` / `{% javascript %}`, so Shopify bundles them once; setting-driven values go through `{% style %}` and CSS variables.
- **Tiny vanilla JavaScript.** Small custom elements (the same pattern Dawn uses), guarded against double registration. No jQuery, no slider library.
- **Accessible.** Real buttons, tables, `<details>`, ARIA tabs, a native range input for the before/after divider, visible focus styles, screen reader text for icons and ratings, a pause button on the marquee.
- **Respects `prefers-reduced-motion`.** The marquee becomes a static list, smooth scrolling and hover zooms switch off.
- **Fits Dawn.** Color scheme settings, Dawn's section padding pattern (`padding_top` / `padding_bottom`), `page-width`, `button` and heading classes, Dawn's color variables.
- **Ready for cash-on-delivery stores.** Defaults are written for Pakistan (PKR, COD, delivery times for major cities, a Pakistan time zone for the countdown) and every text is a setting, so you can write it in Urdu or any other language.
- **Checked.** `npm test` validates every schema (JSON, setting ids and types, select and range defaults, presets) and checks that every `section.settings.x` / `block.settings.x` used in the Liquid exists.

## The sections

| File | Section | What it does |
| --- | --- | --- |
| [`ssp-announcement-marquee.liquid`](sections/ssp-announcement-marquee.liquid) | Announcement marquee | Scrolling announcement bar with links, separator, speed, direction, pause on hover and a pause button. Static list with reduced motion. |
| [`ssp-countdown-banner.liquid`](sections/ssp-countdown-banner.liquid) | Countdown sale banner | Countdown to a fixed date and time with its own UTC offset (PKT by default), translatable unit labels, button, and "hide" or "show a message" when it ends (also checked on the server). |
| [`ssp-logo-list.liquid`](sections/ssp-logo-list.liquid) | Logo list | Brand, courier or press logos with lazy responsive images, grayscale option, logos per row and height. A logo without an image shows its name. |
| [`ssp-testimonials-slider.liquid`](sections/ssp-testimonials-slider.liquid) | Testimonials slider | Reviews in a CSS scroll-snap row with previous / next buttons, counter, arrow keys, Home / End, star ratings and photos. No library. |
| [`ssp-comparison-table.liquid`](sections/ssp-comparison-table.liquid) | Comparison table | "Us vs them" table with row and column headers. `yes` / `no` become check and cross icons with screen reader text. 2 or 3 columns. |
| [`ssp-before-after.liquid`](sections/ssp-before-after.liquid) | Before / after slider | Two images with a draggable divider built on `<input type="range">`: mouse, touch, keyboard and screen readers ("Before 50%"). |
| [`ssp-faq-accordion.liquid`](sections/ssp-faq-accordion.liquid) | FAQ accordion | `<details>` accordion with optional one-open-at-a-time mode and FAQPage JSON-LD built from the same blocks. Works without JavaScript. |
| [`ssp-trust-badges.liquid`](sections/ssp-trust-badges.liquid) | Trust badges | Up to 8 badges with 8 built-in SVG icons (COD, delivery, returns, secure, original, support, warranty, gift) or your own image. |
| [`ssp-cod-info-bar.liquid`](sections/ssp-cod-info-bar.liquid) | COD and delivery info | COD availability and limit, delivery fee with free-delivery threshold (shows "Free delivery unlocked" when the cart qualifies), delivery time by city, exchanges, custom items. Bar or cards. |
| [`ssp-video-poster.liquid`](sections/ssp-video-poster.liquid) | Video with poster | Poster with a play button; the YouTube (nocookie), Vimeo or Shopify video player loads only after the click. 16:9, 4:3, square or 9:16. |
| [`ssp-collection-tabs.liquid`](sections/ssp-collection-tabs.liquid) | Collection tabs | Several collections behind ARIA tabs (arrow keys, Home, End) with self-contained product cards, sale and sold-out badges and "View all". |
| [`ssp-newsletter-discount.liquid`](sections/ssp-newsletter-discount.liquid) | Newsletter with discount | `{% form 'customer' %}` sign-up tagged `newsletter`; after a successful sign-up it shows your discount code with "Copy code" and "Apply and shop" (Shopify `/discount/CODE` link). |

## Installation

Work on a copy of your theme first: **Online Store > Themes > ... > Duplicate**.

### In the Shopify admin

1. Download this repository (green **Code** button > **Download ZIP**) and unzip it.
2. On your theme copy, choose **... > Edit code**.
3. In the `sections` folder, click **Add a new section**, choose **Liquid**, and name it exactly like the file without `.liquid` (for example `ssp-countdown-banner`).
4. Replace the contents with the file from this repository and click **Save**.
5. Open **Customize**, click **Add section** and pick the section (for example "Countdown sale banner").

### With Shopify CLI

```bash
git clone https://github.com/asimcreative/shopify-sections-pack.git
cp shopify-sections-pack/sections/ssp-*.liquid path/to/your-theme/sections/

cd path/to/your-theme
shopify theme dev            # preview locally
shopify theme push --unpublished   # or push to a new, unpublished theme
```

Copy only the sections you need; they do not depend on each other.

### Where to put them

- **Announcement marquee** and the compact **COD and delivery info** bar fit in the header group (Customize > Header > Add section).
- **Trust badges** and **COD and delivery info** work well on the product template under the main product section.
- **Collection tabs** is disabled in the header and footer groups; everything else can go anywhere.

## Settings reference

All sections except the marquee have **Color scheme**, **Top padding** and **Bottom padding** (Dawn's pattern). Amounts are whole numbers in your store currency.

| Section | Section settings | Blocks |
| --- | --- | --- |
| Announcement marquee | color scheme, text size, uppercase, time for one loop (10-80 s), direction, separator (dot, star, slash, none), pause on hover, pause button | **Message**: text (bold, italic, links), link (max 12) |
| Countdown sale banner | layout (side by side / stacked), heading, text, end date `YYYY-MM-DD`, end time `HH:MM`, time zone (PKT default, also IST, UAE, KSA, UTC...), unit labels (comma separated), show seconds, when it ends (hide / message), ended message, button label and link | none |
| Logo list | heading, logos per row on desktop (3-8) and mobile (2-3), logo height, grayscale | **Logo**: image, name (alt text or text fallback), link (max 24) |
| Testimonials slider | heading, reviews visible on desktop (1-3), show star rating, show cards | **Testimonial**: quote, star rating (0-5), name, detail, photo (max 12) |
| Comparison table | heading, text, your column title, second and optional third column title, highlight your column | **Row**: feature, value per column (`yes`, `no` or text) (max 16) |
| Before / after slider | heading, text, before image and label, after image and label, starting position, image shape, maximum width | none |
| FAQ accordion | heading, intro, open the first question, allow several open, add FAQPage structured data | **Question**: question, answer (max 30) |
| Trust badges | heading, badges per row on desktop (2-6), icon above / beside text, icon size, card border | **Badge**: icon, custom icon image, title, text, link (max 8) |
| COD and delivery info | layout (compact bar / cards), alignment | **Cash on delivery**: title, text, COD limit, limit text with `[amount]`. **Delivery charges**: title, fee, free over, fee text with `[fee]` and `[threshold]`, text when free, text when the cart qualifies. **Delivery time**: title, major cities, days in major cities, days elsewhere. **Returns**: title with `[days]`, days, text. **Custom**: icon, title, text, link |
| Video with poster | heading, text, source (Shopify / YouTube or Vimeo), Shopify video, video link, poster image, video description, shape, loop, full width | none |
| Collection tabs | heading, products per tab (2-16), products per row on desktop (2-5) and mobile (1-2), image shape, show vendor, show "View all" and its label | **Tab**: collection, tab label (max 8) |
| Newsletter with discount | layout (centered / image beside form), image, heading, text, ask for first name, button label, consent text, extra customer tags, discount code, success heading and text, show "Apply to cart" and its label | none |

## Theme compatibility

- Written for **Dawn** (following the conventions of Dawn 15 and 16) and Dawn-based themes such as Sense, Craft, Refresh, Studio, Ride and Taste. Any Online Store 2.0 theme can use them; in themes without Dawn's `color_scheme` settings or classes, set the colors you need through your theme's own section wrapper or a small CSS override.
- Uses only documented Liquid objects, filters and setting types. Each section is self-contained: no snippets to install, no `{% include %}`.
- RTL: the slider keys and buttons, the marquee direction, the before/after divider and the tabs keys are mirrored when the page is `dir="rtl"` (for example an Urdu storefront).
- **Countdown and page caching.** Shopify caches storefront pages. The countdown always runs in the browser against a fixed UTC time, so it is correct for everyone; the server-side "already ended" check only decides whether the section is rendered at all.
- **Free-delivery message and caching.** The "Free delivery unlocked" text reads `cart.total_price` when the page is rendered. It updates on page load, not instantly when a cart drawer changes the cart.

## Checks

```bash
npm test          # node --test: schema checker tests + every section + preview sync
npm run check     # human-readable report for sections/*.liquid
npm run build     # copy section CSS/JS into css/sections.css and js/sections.js for the preview
```

No `npm install` needed: the scripts use only Node's standard library (Node 20+).

`scripts/check.mjs` checks, for every section:

- exactly one `{% schema %}` with valid JSON, a `name` of 25 characters or fewer and a valid `tag`;
- setting ids are unique (per section and per block) and match `^[a-z0-9_]+$`; setting types are ones Shopify documents; labels exist;
- `select` / `radio` defaults are one of the options; `range` settings have at most 101 steps, a default inside the range and on a step; checkbox, number and text defaults have the right type; `video_url` has `accept`;
- block types are unique and named; presets only use existing block types and respect `max_blocks`;
- every `section.settings.x` and `block.settings.x` in the Liquid exists in the schema;
- Liquid block tags are balanced (including inside `{% liquid %}`), `else` / `elsif` / `when` are inside a matching block, `{% include %}` is not used;
- `{% stylesheet %}` and `{% javascript %}` contain no Liquid, CSS classes use the `ssp-` prefix, and custom elements are registered behind a `customElements.get()` guard.

`test/fixtures/` holds broken sections that prove each rule fires. You can point the checker at your own sections: `node scripts/check.mjs path/to/section.liquid` (the `ssp-` prefix rule then applies to them too).

## FAQ

### Is Shopify Sections Pack free?

Yes. All 12 sections are free and open source under the MIT licence. There is no app to install and no monthly fee: you copy the `.liquid` files into your theme.

### Do these sections work with themes other than Dawn?

Yes, with any Online Store 2.0 theme (JSON templates). They are styled to blend in with Dawn and Dawn-based themes. Other themes may need a few lines of CSS for colors and buttons.

### Will they slow down my store?

No external scripts or fonts are loaded. CSS and JS are bundled by Shopify through `{% stylesheet %}` / `{% javascript %}`, images are lazy loaded with responsive sizes, and the video section loads the YouTube or Vimeo player only after a click.

### Does the FAQ section give me FAQ rich results in Google?

It adds valid FAQPage structured data. Since 2023 Google shows FAQ rich results mainly for well-known government and health sites, so treat the markup as a correct description of the page rather than a guaranteed rich result. Use it on one section per page, and turn it off if an app already adds FAQ markup.

### Is the newsletter discount code safe?

The code is shown only after a successful sign-up, but it is a normal discount code, so anyone can share it. In **Discounts**, set "Limit to one use per customer" and, if you like, a minimum purchase or an end date. If your page has two customer sign-up forms (for example Dawn's footer newsletter), both show their success state after either one is used, because Shopify reports a successful `customer` form post per page.

### How do I install a section?

Copy a file from the `sections` folder into your theme's `sections` folder (in **Edit code** or with Shopify CLI), then add it from **Customize > Add section**. Each section is self-contained, so you can copy only the ones you need. See [Installation](#installation) for the step-by-step version.

### Can I write the texts in Urdu?

Yes. Every visible text is a setting, including the countdown unit labels and the COD texts with `[amount]`, `[fee]`, `[threshold]` and `[days]` placeholders. Screen reader helper texts ("Previous review", "Rated 4 out of 5") are in English in the Liquid and easy to translate in the file.

### How are amounts like Rs.3,000 formatted?

With Shopify's `money_without_trailing_zeros` (COD bar) and `money` (product cards) filters, so they follow **Settings > General > Store currency** formatting. On stores selling in several currencies, the fixed COD and delivery amounts are in your store's default currency.

### Why custom elements?

That is how Dawn ships its own interactive sections. Custom elements start automatically when a section is added, re-rendered or moved in the theme editor, without global init code.

## Contributing

Issues and pull requests are welcome. Run `npm test` before opening a pull request; if you change a section's CSS or JS, run `npm run build` so the preview stays in sync.

## License

MIT. Copyright (c) 2026 [Muhammad Asim Saleem](https://www.asimsaleem.dev). See [LICENSE](LICENSE).

Not affiliated with Shopify. Shopify and Dawn are trademarks of Shopify Inc.

Built by [Asim Saleem](https://www.asimsaleem.dev).
