# dots

dots (https://also.here/dots) is a geosocial app. It lets people mark past, current, and future locations for:

1. **Personal lifelogging:** a record of where you have been, where you are, and where you plan to go.
2. **Point-of-interest discovery:** finding places worth knowing about.
3. **People proximity discovery:** finding out when you are near other people.

## Table of contents

- [project.md](project.md): this file, with the project overview, requirements, and table of contents
- [AGENTS.md](AGENTS.md): instructions for coding agents and the hosting constraints
- [inspiration.md](inspiration.md): related projects, standards, and apps
- [CLAUDE.md](CLAUDE.md): points to AGENTS.md
- [index.html](index.html): the GitHub Pages landing page
- [.nojekyll](.nojekyll): turns off Jekyll processing on GitHub Pages

## Inspiration

See [inspiration.md](inspiration.md) for related work: the W3C SWICG geosocial work, Foursquare and related check-in apps, Devon Zuegel's Small World, atproto Spaces, and the H3 hex grid.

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
- The app is served at https://also.here/dots, which forwards to the GitHub Pages site https://here.github.io/dots/. See [AGENTS.md](AGENTS.md).
