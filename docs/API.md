# Dogex HTTP API for ÐMaps titles

The read API a dApp uses to show ÐMaps titles. It describes what Dogex serves today. **The chain is the authority, not this API**: every title is a Dogecoin inscription, and any indexer that follows [INDEXING.md](INDEXING.md) reaches the same titles from the same blocks.

The ÐLand routes (`/api/land/*`), the state root routes (`/api/dmaps/state/*`), the paged holder route, and the full OpenAPI file are in the [dland repository](https://github.com/jonheaven/dland/blob/main/docs/API.md).

| Host | Use |
| --- | --- |
| `https://dogex.command.dog` | Public Dogex index (mainnet) |
| `https://dogex.command.dog/docs/dmaps` | One-page brief with live links |
| `http://127.0.0.1:8080` | A self-hosted `dogexd` (default listen) |

No API key. CORS is open. Every route is `GET`, read-only, and returns `application/json`. Conventions: heights are decimal integers; inscription ids are `<64 lowercase hex>i<n>`; H3 indexes are lowercase hex with no `0x`; addresses are Dogecoin base58. A given host may have the protocol switched off (Dogex defaults to off on mainnet); read `maps_live` from `GET /api/land/status` before treating an empty answer as final.

## ÐMaps titles

| Method | Path | Returns |
| --- | --- | --- |
| GET | `/api/doginals/dogemaps/claims?offset=&limit=` | `{ claims, total, offset, page_size, limit }`, titles in block-height order |
| GET | `/api/doginals/dogemaps/claims/{block}` | `{ block_number, entries }` for one height |
| GET | `/api/doginals/r/dogemap/block/{block}` | Same as the row above |
| GET | `/api/doginals/r/dogemap/list` | Same as `/claims` |
| GET | `/api/doginals/r/dogemap/count` | `{ "count": N }` |
| GET | `/api/doginals/address/{address}/dogemaps` | Titles the address holds now |

Only canonical titles appear: the first `<n>.dogemap` text or JSON claim per height ([INDEXING.md §4](INDEXING.md)). Both forms share one slot.

`GET /api/doginals/dogemaps/claims/0`:

```json
{
  "block_number": 0,
  "entries": [
    {
      "block_number": 0,
      "inscription_id": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaai0",
      "sequence_number": 12,
      "inscription_number": 12,
      "claim_height": 100,
      "claim_timestamp": 1760000000,
      "lat": -68.90142302960157,
      "lon": -91.75832798704505,
      "body": "earth",
      "h3_res": 9,
      "h3_cell": "89e98d184b7ffff"
    }
  ]
}
```

`entries` is `[]` when the height has no title; this route returns 200 either way. `lat` / `lon` are the [ÐMaps §4](../protocols/dogemaps/spec.md) seed for that height at resolution 9, and `h3_cell` is `latLngToCell(lat, lon, 9)`, byte-identical to h3-js 4.2.1. Height 0 gives `89e98d184b7ffff`; see [h3.md](h3.md) and `reference/dmaps-geo.mjs`.

`GET /api/doginals/address/{address}/dogemaps`:

```json
{
  "address": "D…",
  "dogemaps": [
    { "block_number": 0, "inscription_id": "aaaa…i0", "inscriptionid": "aaaa…i0", "label": "0", "gallery": "maps", "owner": "D…", "claim_height": 100, "claim_timestamp": 1760000000 }
  ],
  "total": 1
}
```

## Block tx values (optional, non-consensus)

`GET /api/dmaps/block/{height}/tx-values` → `{ height, hash, tx_count, values, picture }`: each transaction's total output value in koinu, in block order, as decimal strings (koinu can exceed 2^53). Input for the [block picture](extensions/block-mondrian.md). The route reads the node, not the ÐMaps index, so it answers even with the protocols switched off.
