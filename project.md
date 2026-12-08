# polka

polka (https://also.here/polka) is a geosocial app. It lets people mark past, current, and future locations for:

1. **Personal lifelogging:** a record of where you have been, where you are, and where you plan to go.
2. **Point-of-interest discovery:** finding places worth knowing about.
3. **People proximity discovery:** finding out when you are near other people.

## Table of contents

- [project.md](project.md): this file, with the project overview, requirements, and table of contents
- [AGENTS.md](AGENTS.md): instructions for coding agents and the hosting constraints
- [inspiration.md](inspiration.md): related projects, standards, and apps
- [CLAUDE.md](CLAUDE.md): points to AGENTS.md
- [spec/spec.md](spec/spec.md): specifications and docs (the main spec index)
- [meta/](meta/): daily session notes (`meta-YYYY-MM-DD.md`)
- [docs/](docs/): the GitHub Pages site
  - [docs/index.html](docs/index.html): the landing page
  - [docs/.nojekyll](docs/.nojekyll): turns off Jekyll processing on GitHub Pages

## Requirements

### Locations ("dots")
- A user can mark a location as **past**, **current**, or **future**.

### Lifelogging
- Users can keep a personal log of their dots over time.

### Point-of-interest discovery
- Users can discover points of interest.

### People proximity discovery
- Users can discover when they are near other people.

### Hosting
- The app is served at https://also.here/polka, which forwards to the GitHub Pages site https://here.github.io/polka-dots/. See [AGENTS.md](AGENTS.md).
