# AGENTS.md

The project requirements and the table of contents are in [project.md](project.md). Read it first.

## Session notes

- Record each day's activities in [meta/](meta/) as `meta/meta-YYYY-MM-DD.md`. Add to the day's file if it already exists.

## Git

- Commit freely, but push only when the user asks. Pushing to `main` publishes the site.

## Build

- `docs/app.js` is generated. Edit `src/app.js`, then run `npm install && npm run build`, and commit both.
- Keep the page styled as plain text.
- Vertical spacing (in `docs/index.html`), so new elements need no correction:
  - Every line is a `.l` block. Space comes only from classes, never from `<br>`, blank text lines, or element margins: `.gap` adds one blank line above, `.gap2` adds two.
  - Every action or link (a `[...]` button or link) gets its own line with `.gap` above it, the same as its neighbours. Never single-space a new action under another one, even when it is related to it ("under X" means the next line down, with `.gap`).
  - Output that an action shows or toggles (for example the `[show geojson]` block) goes directly under that action with no gap.
  - Sections (sign-in, actions, `[update location]`, footer) are separated by `.gap2`.
  - Before adding an element, look at the classes on the elements next to it and match them. After the change, list the page lines top to bottom with their spacing in your reply, so the user can check it without opening the page.
- Do not load a preview in a (headless) mobile browser to confirm changes. The user checks the page on their own devices.
- Do not minify anything: no minified bundles, HTML, CSS, or worker code.
- `npm run build` also stamps `docs/index.html` with `app.js?v=<hash>` so browsers pick up new builds.

## Hosting constraints

- Domain: `also.here`. The app is hosted at https://also.here/polka.
- GitHub Pages publishes the `docs/` folder on `main` of the `here/polka-dots` repo to https://here.github.io/polka-dots/. Only files in `docs/` are served.
- https://also.here/polka is served from here.github.io/polka-dots/ by a Cloudflare worker that the also.here root project manages, not this repo. Changes to routing, redirects or headers are made there. `/polka` must redirect to `/polka/`, because relative URLs need the trailing slash. Responses should carry `Cache-Control: public, max-age=60, no-transform`; `no-transform` stops Cloudflare from injecting the cloudflareinsights analytics script.
- The Cloudflare worker `polka-pages` is **no longer in use**. Its source stays in `worker/polka-pages.js` for reference and possible future use. Don't deploy it unless the user asks.
- `docs/.nojekyll` turns off Jekyll, so any Markdown file in `docs/` is served as-is and never turned into an HTML page.
