# OneHudl Dental — marketing website

Static site exported from the "OneHudl - Web FINAL 1.1" design canvas. No build step.

- `index.html` → redirects to `Home.dc.html`
- Website: `Home`, `Platform`, `Getting-Started` (Onboarding), `Contact`, `OneHudl-Webinar-Hybrid`, `Login`
- Funnel: `Funnel-01…05-*.dc.html` · Legal: `Legal-*.dc.html`
- Shared components: `SiteHeader`, `SiteFooter`, `SiteEnd`, `AnnounceBar`, `NextPage`, `WeekSteps`, `FounderSplit`, `ModuleGrid`, `FaqList`
- `support.js` — component runtime (must sit next to the `.dc.html` files; loads React from unpkg)
- `assets/img/` — photos, fonts and the trimmed Material Symbols icon font (same files as the canvas uploads)
- `.nojekyll` — required for GitHub Pages

Run locally with any static server (`python3 -m http.server`); opening files via `file://` will not work.

## Phone and tablet layout

- Desktop markup is the only markup. The phone layout (≤760px) is applied on top of it by
  `onehudl-fx.js` (section "Phone & tablet layout") and the `@media (max-width: 760px)` rules in
  `onehudl.css`: compact header with hamburger menu, swipe carousels, product mocks and decorative
  icon tiles left out, short footer.
- To avoid a first-paint flash, phones keep `main`/`footer` at opacity 0 until the script adds
  `html.m-ready` (max 2.5s; a CSS fallback shows the page after 3s if the script never runs).
- Tablet (761–1100px) keeps a one-row header.

## Link previews, icons

- Every page and `index.html` carry Open Graph + Twitter card tags. `og:url` and `og:image` use
  `https://nenadh2k.github.io/onehudl/` — replace that base URL when the site moves to its own domain.
- `og-image.jpg` — 1200×630 link-preview image.
- `favicon.svg` (logo in its dark-theme colours, no background), `favicon-64.png` (same, for
  browsers without SVG icons), `apple-touch-icon.png` (180×180, on a dark tile).
