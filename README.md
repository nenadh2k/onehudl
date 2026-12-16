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
