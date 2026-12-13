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
- [src/app.js](src/app.js): app source; run `npm install && npm run build` to rebuild `docs/app.js`
- [scripts/cache-bust.js](scripts/cache-bust.js): stamps `docs/index.html` with `app.js?v=<hash>`, run by `npm run build`
- [worker/polka-pages.js](worker/polka-pages.js): Cloudflare worker code for `also.here/polka*`. **Not in use**; kept for reference and possible future use
- [meta/](meta/): daily session notes (`meta-YYYY-MM-DD.md`)
- [docs/](docs/): the GitHub Pages site
  - [docs/index.html](docs/index.html): the app page (plain text, Bluesky sign-in, write test record)
  - [docs/app.js](docs/app.js): bundled app script, built from `src/` (do not edit)
  - [docs/oauth-client-metadata.json](docs/oauth-client-metadata.json): atproto OAuth client metadata (the `client_id`)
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

### Sign-in
- Users sign in with their Bluesky / atproto account (OAuth, browser only, no server).
- Signed-in users can write a test record to `here.also.polka.example` that contains only a timestamp (`createdAt`).
- Anyone can press `[update location]` to ask the browser for their current location. An OpenStreetMap view shows it, and defaults to Union Station, Los Angeles.
- Signed-in users can write the location shown on the map (their current location, or the Union Station default if they haven't pressed `[update location]`) to `here.also.polka.example`: `createdAt` plus `location` (`community.lexicon.location.geo`, with latitude and longitude as strings).
- Signed-in users can press `[write geojson]` (under `[write location]`) to write the location on the map to `here.also.polka.example` as `createdAt` plus `location` of type `community.lexicon.location.geojson`, which holds `geojson`: a GeoJSON Point with `[longitude, latitude]` as strings.
- Under `[write geojson]`, `[show geojson]` toggles a fixed-width block showing the `location` value that `[write geojson]` writes for the location on the map. It follows the map when `[update location]` is pressed.
- Signed-in users can remove all their `here.also.polka.example` records in one click, with no confirmation step.
- The page is styled as plain text.

### Hosting
- The app is served at https://also.here/polka by a worker managed by the also.here root project, which forwards to the GitHub Pages site https://here.github.io/polka-dots/. See [AGENTS.md](AGENTS.md).
- The Cloudflare worker in [worker/](worker/) is no longer in use; it is kept for reference and possible future use.
