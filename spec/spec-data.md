# data

Part of the specs; see [spec.md](spec.md) for the full list.

Sub-specs:

- [spec-data-geojson.md](spec-data-geojson.md): GeoJSON

## Namespace (NSID)

polka records use the NSID prefix **`here.also.polka`**, for example `here.also.polka.<recordName>`.

- An NSID is a reversed domain name followed by a name. The domain is `also.here`, so the reversed authority is `here.also`. The URL path `/polka` doesn't count, so `polka` becomes a domain segment, which maps to `polka.also.here`.
- Lexicon schemas are published by adding a DNS TXT record at **`_lexicon.polka.also.here`** containing `did=<DID>`. That DID's repo holds `com.atproto.lexicon.schema` records. The `also.here` zone is ours (it's on Cloudflare), so we can add this record.
- Rules: the domain segments are lowercase, and the final name segment is camelCase letters only (for example `here.also.polka.place`).

## Example record (current)

The `here.also.polka.example` collection holds three shapes: a timestamp, a `community.lexicon.location.geo` location from `[write location]`, and a `community.lexicon.location.geojson` location from `[write geojson]`.

```json
{ "$type": "here.also.polka.example", "createdAt": "2026-12-09T20:00:00.000Z" }
```

```json
{
  "$type": "here.also.polka.example",
  "createdAt": "2026-12-09T20:00:00.000Z",
  "location": {
    "$type": "community.lexicon.location.geo",
    "latitude": "34.056200",
    "longitude": "-118.236500"
  }
}
```

```json
{
  "$type": "here.also.polka.example",
  "createdAt": "2026-12-09T20:00:00.000Z",
  "location": {
    "$type": "community.lexicon.location.geojson",
    "geojson": {
      "type": "Point",
      "coordinates": ["-118.236500", "34.056200"]
    }
  }
}
```

- The atproto data model has no floats, so coordinates are decimal strings. This follows `community.lexicon.location.geo`.
- In both location shapes, `location` is a typed object, and its `$type` says which kind it is.
- In the `community.lexicon.location.geojson` shape, `location.geojson` holds the point as a GeoJSON Point (see [spec-data-geojson.md](spec-data-geojson.md)). GeoJSON puts longitude first. The coordinates are strings for the same no-floats reason, so this is GeoJSON-shaped rather than strictly valid GeoJSON, which requires numbers. The `$type` `community.lexicon.location.geojson` has not been checked against a published lexicon.
- Coordinates are exact (6 decimal places, about 0.1 m). Coarser sharing, for example H3 cells (see [inspiration.md](../inspiration.md)), is still to be designed.
- Public repo records are readable by anyone. An exact location written here is public; see [spec-db-atproto-spaces.md](spec-db-atproto-spaces.md) for private data.

_The rest of the data structure is not written yet._
