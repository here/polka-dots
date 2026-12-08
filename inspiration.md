# Inspiration

Related projects, standards, and apps that inform polka. See [project.md](project.md) for the requirements.

## Contents

- [W3C geosocial](#w3c-geosocial-swicg): https://github.com/swicg/geosocial
- [Foursquare](#foursquare-and-related-apps): https://en.wikipedia.org/wiki/Foursquare_(company)
- [Small World](#small-world-by-devon-zuegel): https://smallworld.kiwi/
- [atproto Spaces](#atproto-spaces): https://atproto.com/guides/spaces
- [H3](#h3-global-hex-grid): https://h3geo.org/

## W3C geosocial (SWICG)

- https://github.com/swicg/geosocial
- The geosocial work of the W3C Social Web Incubator Community Group (SWICG). It covers places, check-ins, and location sharing on the open social web (ActivityPub / ActivityStreams).

## Foursquare and related apps

- https://en.wikipedia.org/wiki/Foursquare_(company)
- Foursquare popularized check-ins: telling people where you are right now. It later split into Foursquare City Guide, for discovering points of interest, and Swarm, for check-ins and lifelogging.
- Related apps:
  - **Dodgeball:** an SMS check-in service and Foursquare's predecessor.
  - **Gowalla:** a check-in rival.
  - **Brightkite:** another check-in rival.
  - **Facebook Places:** check-ins inside Facebook.

## Small World by Devon Zuegel

- https://devonzuegel.com/page/projects
- https://smallworld.kiwi/

Full project description, quoted from https://devonzuegel.com/page/projects:

> Small World – [smallworld.kiwi](https://smallworld.kiwi/)
> June 2022
>
> Small World is a little tool that helps you make new friends and stay in touch with old ones. It displays your friends' Twitter locations on a map and automatically notifies you when you're in the same city. Small World also notifies you when friends visit your city, reducing the # of missed connections.
>
> I use Small World when I travel, to find interesting people nearby. There are a lot people I'd like to share what city I'm in, but I'm not comfortable sharing my exact GPS location – sharing less granular Twitter locations is a great middle ground.

## atproto Spaces

- https://atproto.com/guides/spaces
- "Spaces are a way to store and sync non-public data on AT Protocol." Each Space is a small, invite-only atproto network with its own records.
- **Membership:** one authority (a DID, either a person or a shared identity) controls who can read and write. Membership is all-or-nothing, and apps add finer-grained roles on top.
- **Privacy:** Spaces are access control, not encryption. Records stay on members' PDSes, and only members can read them. They sync through dedicated sync services, not the public Relay.
- **Status:** in public beta, per the guide (checked 2026-12-08).
- **Why it fits polka:** it's a way to share locations with a chosen group instead of publicly.

## H3 global hex grid

- https://h3geo.org/
- H3 is Uber's open-source (Apache 2.0) system for indexing locations on a grid of hexagons covering the whole globe. It has 16 resolutions, from 0 (cell edges about 1,100 km long) down to 15 (cell edges about 0.5 m long), and each cell has a 64-bit ID.
- Hexagons are spaced evenly from their neighbours, so it is easy to find nearby cells and to group points by area.
- **Why it fits polka:** it lets people choose how precise a shared location is. You could share a coarse cell (roughly city or neighbourhood size) instead of exact GPS, in the same spirit as Small World. Cell IDs can also serve as keys for points of interest and for checking who is nearby.
