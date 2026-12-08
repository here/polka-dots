# AGENTS.md

The project requirements and the table of contents are in [project.md](project.md). Read it first.

## Session notes

- Record each day's activities in [meta/](meta/) as `meta/meta-YYYY-MM-DD.md`. Add to the day's file if it already exists.

## Git

- Commit freely, but push only when the user asks. Pushing to `main` publishes the site.

## Hosting constraints

- GitHub Pages publishes the `docs/` folder on `main` to https://here.github.io/dots/. Only files in `docs/` are served.
- https://also.here/dots is served by the Cloudflare worker `dots-pages`, which forwards requests to here.github.io.
- `docs/index.html` must stay exactly `hi there` with no other HTML.
- `docs/.nojekyll` turns off Jekyll, so any Markdown file in `docs/` is served as-is and never turned into an HTML page.
