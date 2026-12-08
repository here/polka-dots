# AGENTS.md

The project requirements and the table of contents are in [project.md](project.md). Read it first.

## Git

- Commit freely, but push only when the user asks. Pushing to `main` publishes the site.

## Hosting constraints

- GitHub Pages publishes from `main` at `/` to https://here.github.io/dots/.
- https://also.here/dots is served by the Cloudflare worker `dots-pages`, which forwards requests to here.github.io.
- `index.html` must stay exactly `hi there` with no other HTML.
- `.nojekyll` turns off Jekyll, so Markdown files are served as-is and never turned into HTML pages.
