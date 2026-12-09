# Notes for agents reading ÐMaps

Canonical public specification: https://github.com/jonheaven/dogemaps (formerly `jonheaven/dmaps`)
ÐLand (parcel builds, anchors, the dmaps-state/3 root): https://github.com/jonheaven/dland
DRC-420 (editions with royalties): https://github.com/jonheaven/drc-420

This file is a map of the tree and a statement of current status. For the same facts written for people, see `README.md`.

## Status

| Item | State |
| --- | --- |
| ÐMaps v0.3 title rules (first `<n>.dogemap` or JSON claim per height wins; no stake), schemas, official H3 4.2.1 cells | Specified in `protocols/dogemaps/`. Official cells are in §4.5 and `protocols/dogemaps/vectors/conformance.json` |
| Deterministic indexing, JSON profile, reorgs | Normative in `docs/INDEXING.md` (0.3.0) |
| HTTP API | `docs/API.md`. Dogex (and any conformant indexer) may expose these read routes; they are a convenience, not authority |
| Activation heights | **None in the protocol.** Rules apply from block 0. Dogex's `DOGEX_DOGEMAP_ACTIVATION_HEIGHT` is an operator switch, not protocol |
| This repository's contents | Spec, docs, schemas, vectors, and reference JavaScript only. No indexer source, secrets, or `.env` files |

Known limitation: unlisted overlay heights need Uber H3 4.2.1 `latLngToCell` to derive a cell. Existing `<n>.dogemap` text inscriptions ARE titles (first per height).

## Protocol

**ÐMaps** (`<n>.dogemap` or `p: "Ð:MAPS"`) — first-inscription title per Dogecoin `block_height`, plus a deterministic H3 overlay **derived from the height** (not a chosen address). Spec: `protocols/dogemaps/spec.md`.

The following are **not** in the spec and should not be invented: `params`, stakes, burns, claim windows, cooldowns, `upgrade`/`link` ops, protocol versions.

## Consensus rules (from the spec)

1. A ÐMaps title is the first `<n>.dogemap` (exact bytes) or JSON claim (`p`, `op:"claim"`, `title.block_height`) for `n`, with a `text/plain*` or `application/json*` content type and `n` ≤ confirmation height. It changes hands only by ordinary inscription transfers.
2. Every JSON body follows the strict JSON profile in `docs/INDEXING.md` §2.2. Keys the spec does not name (including `v`) are ignored.
3. Derived overlay cells use Uber H3 **4.2.1** `latLngToCell`. Official cells are in spec §4.5 (`89e98d184b7ffff` for height 0, res 9).
4. An H3 cell is not legal property.

## How to ingest

Read, in order: this file, `README.md`, `docs/h3.md`, `docs/INDEXING.md`, `protocols/dogemaps/spec.md`, `docs/API.md`, `CONFORMANCE.md`. For payloads, use `protocols/dogemaps/schemas` and `protocols/dogemaps/examples`. `llms.txt` is a shorter map of the same tree.

## Repository split

This repository was `jonheaven/dmaps` and held ÐLand too. On 2026-12-09 ÐLand moved to `jonheaven/dland`. No ÐMaps rule, vector or root changed.
