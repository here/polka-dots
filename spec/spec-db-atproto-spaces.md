# atproto pds private data

Part of the specs; see [spec.md](spec.md) for the full list.

**Main reference:** https://atproto.com/guides/spaces-data

Other references:
- Spaces overview: https://atproto.com/guides/spaces
- Space sync: https://atproto.com/guides/space-sync
- Permission requests (space scopes): https://atproto.com/guides/permission-requests

## Summary (from the guide, checked 2026-12-08; Spaces is in public beta)

- Space records are ordinary Lexicon-defined records stored in a **space** instead of the public repo. A space is identified by its authority, its space type (a Lexicon with `type: "space"`), and a key. The key `literal:self` gives one space per account.
- There are three access policies: `personalspace` (the authority only), `memberspace` (the authority plus invited users), and `managedspace` (an app manages permissions).
- "Writes always go to the user's own repository, in the space." Reads can target other members' repos.
- Record URIs look like `at:space/{authority}/{spaceType}/{skey}/{author}/{collection}/{rkey}`.
- Apps get access through OAuth `space:` scopes, for example `space:<spaceType>?authority=*&action=read`. Creating a space needs `manage=create`. `read_self` limits reads to the user's own records.
- TypeScript packages: `@atproto/lex` and `@atproto/lex-space`.

## Possible use in polka

- Use `personalspace` for a private lifelog of past, current, and future dots.
- Use `memberspace` to share locations with a chosen group, which supports finding people nearby.

## Open questions

- Can a browser-only client (see [spec-auth-atproto.md](spec-auth-atproto.md)) manage space credentials and read other members' records with no server? Or does reading across members need a space sync service? The guide doesn't say.
- The space type NSID for polka.
