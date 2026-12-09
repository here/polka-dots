# atproto auth spec

Part of the specs; see [spec.md](spec.md) for the full list.

**Main reference:** https://atproto.com/guides/auth

Other references:
- OAuth spec: https://atproto.com/specs/oauth
- OAuth patterns: https://atproto.com/guides/oauth-patterns
- Permissions spec: https://atproto.com/specs/permission

## Question: can this run on GitHub Pages with no server?

**Yes.** polka can log users in through atproto OAuth and write to their PDS straight from the browser. It needs no runtime of its own. The atproto OAuth spec explicitly supports this setup:

- An app with no server-side component is a **public client**. It has no `client_secret`, and `token_endpoint_auth_method` is `none`.
- The `client_id` is an HTTPS URL that points to a static client-metadata JSON file. GitHub Pages can host that file.
- Authorization Servers *must* support CORS on their metadata, PAR, and token endpoints, so the browser can call them directly.
- Once logged in, the browser sends DPoP-signed requests (for example `com.atproto.repo.createRecord` and `putRecord`) to the user's PDS. This is how browser-based atproto apps already work.

### Tradeoffs of having no server

| Topic | Public client (browser only, which polka uses) | Confidential client (needs a server) |
|---|---|---|
| Session length | At most **2 weeks**. Refresh tokens expire within 2 weeks, so users log in again periodically. | Up to 2 years. |
| Access token | Short-lived: under 30 minutes, often 5–15. The SDK refreshes it automatically. | Same. |
| Secrets | None. DPoP keys and tokens are stored in the browser (IndexedDB). | Signing key and tokens are kept on the server. |
| Multi-device | Each browser logs in separately. | Can be shared through the server. |

A server is only needed if polka later wants longer sessions (a confidential client or backend-for-frontend), server-side jobs such as proximity notifications while the user is offline, or a Spaces sync service (see [spec-db-atproto-spaces.md](spec-db-atproto-spaces.md)).

## Design

- **Client SDK:** `@atproto/oauth-client-browser`. It handles PAR, PKCE (S256), DPoP (ES256) with nonce tracking, refreshing tokens with locking, and checking the user's identity. It's pinned to `0.5.17` and bundled with esbuild into `docs/app.js` (see [src/app.js](../src/app.js)).
- **client_id:** `https://also.here/polka/oauth-client-metadata.json`, a file published from `docs/`. It must return HTTP **200** with `application/json` and **no redirect**, and the `client_id` must exactly match the URL it is fetched from. Both GitHub Pages and the `polka-pages` worker meet this; verify it after deploying.
- **Client metadata** (live in [docs/oauth-client-metadata.json](../docs/oauth-client-metadata.json); the scope there is currently the narrower `repo:here.also.polka.example?action=create&action=delete`. Every new collection under `here.also.polka.*` has to be added to the scope, or deleting it fails):
  ```json
  {
    "client_id": "https://also.here/polka/oauth-client-metadata.json",
    "client_name": "polka",
    "client_uri": "https://also.here/polka/",
    "application_type": "web",
    "grant_types": ["authorization_code", "refresh_token"],
    "response_types": ["code"],
    "redirect_uris": ["https://also.here/polka/"],
    "scope": "atproto repo:here.also.polka.<record>",
    "token_endpoint_auth_method": "none",
    "dpop_bound_access_tokens": true
  }
  ```
- **Scopes:** request `atproto` plus fine-grained `repo:` permissions for only the polka record collections (see [spec-geo-data-structure.md](spec-geo-data-structure.md)). Avoid `transition:generic`. Private data needs `space:` scopes (see [spec-db-atproto-spaces.md](spec-db-atproto-spaces.md)).
- **Handle resolution:** browsers can't run DNS TXT lookups, so the SDK resolves handles over HTTPS through a handle resolver service. That service is someone else's infrastructure, not ours. Choose it carefully, because it learns which handles log in.
- **Local development:** use the atproto localhost client_id (`http://localhost` with redirect to `http://127.0.0.1:<port>/`). The Authorization Server may or may not support this.

## Open questions

- The record names under the `here.also.polka.*` namespace (see [spec-geo-data-structure.md](spec-geo-data-structure.md)).
- Which handle resolver to use.
- Whether a 2-week maximum session is acceptable, or whether polka needs a server-backed confidential client.
