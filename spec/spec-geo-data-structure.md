# geo data structure

Part of the specs; see [spec.md](spec.md) for the full list.

## Namespace (NSID)

polka records use the NSID prefix **`here.also.polka`**, for example `here.also.polka.<recordName>`.

- An NSID is a reversed domain name followed by a name. The domain is `also.here`, so the reversed authority is `here.also`. The URL path `/polka` doesn't count, so `polka` becomes a domain segment, which maps to `polka.also.here`.
- Lexicon schemas are published by adding a DNS TXT record at **`_lexicon.polka.also.here`** containing `did=<DID>`. That DID's repo holds `com.atproto.lexicon.schema` records. The `also.here` zone is ours (it's on Cloudflare), so we can add this record.
- Rules: the domain segments are lowercase, and the final name segment is camelCase letters only (for example `here.also.polka.place`).

_The rest of the data structure is not written yet._
