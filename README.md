# El-Wahab Group — landing page

A responsive, cinematic automotive site built with plain HTML, CSS and JavaScript.

## Branches

- `main` — the live site (https://elwahab-groub.vercel.app).
- `redesign/v2` — the redesign branch. `main` is untouched by it, so the previous
  look is always one branch away. A Vercel preview deployment is created for every
  push to this branch.

## Run locally

1. Open `index.html` in a browser, or serve the folder (`python3 -m http.server`).
2. Keep `assets/` beside the HTML/CSS/JS files.

## Structure

- `index.html` — homepage (hero, companies, profile, capabilities, heritage, gallery, partners, blog, contact)
- `factories/` — Helwan Body Builders, Interbus, CMC
- `articles/` — the three company stories; `blog.html` is the index
- `vehicle.html?id=NN` — vehicle detail page driven by `vehicle.js`
- `style.css` — base design system (all pages)
- `v2.css` — redesign layer loaded after `style.css`: self-hosted fonts, sticky
  header, motion, gallery filters, factory page fixes, mobile navigation
- `script.js` — header, navigation, reveal-on-scroll, gallery
- `assets/opt/` — optimised WebP images used by the pages (the originals are in git
  history on `main`)
- `assets/fonts/` — self-hosted Barlow Condensed and Open Sans (latin subsets)

## Notes

- No build step and no dependencies. Fonts are served from `assets/fonts`, so the
  site makes no third-party request.
- Motion respects `prefers-reduced-motion`.
- The company descriptions and contact details come from El-Wahab Group's published
  material. Gallery captions describe the vehicle type shown; confirm any specific
  model or specification with the company before publishing.
- `.impeccable/` (a Chrome profile left behind by the design tooling) is removed and
  ignored; do not commit it again.
