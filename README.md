# ÐMaps — canonical public specification

**This repository is the canonical public specification for ÐMaps (`p: "Ð:MAPS"`, and the `<n>.dogemap` text convention): one transferable title per Dogecoin block height, with a deterministic H3 overlay derived from the height.** It does for Dogecoin what the Bitmap convention does for Bitcoin. It is meant to be implemented against today. The rules, schemas, worked vectors and reference code are in this tree.

> **Repository split (2026-12-09).** This repository was `jonheaven/dmaps`. ÐLand (packs, holder-gated builds, real-world anchors) and the shared state root moved to [jonheaven/dland](https://github.com/jonheaven/dland); recursive-asset editions with creator royalties are the new [jonheaven/drc-420](https://github.com/jonheaven/drc-420). No ÐMaps rule or vector changed.

---

## Design principles

**1. Holding the inscription is owning the parcel.** A title is an inscription. Whoever holds it owns that block's parcel. There is no registry, admin key, signature scheme or company in between.

**2. First valid inscription wins.** Block `n`'s title is the first inscription whose whole body is `<n>.dogemap` (or the JSON claim `{"p":"Ð:MAPS","op":"claim","title":{"block_height":n}}`). The `.dogemap` parcels already on chain are titles under this rule; nothing is migrated or re-claimed. Later claims for the same block are duplicates and do nothing.

**3. No fees, stakes, burns or knobs.** The inscription is the cost. There are no parameters to tune, no claim windows, no cooldowns, no `params` op, no activation heights and no versions inside the protocol. A rule that could be retuned would be a rule someone controls.

**4. The indexer is just a reader.** Any two indexers that read the same blocks reach the same titles. APIs, including Dogex's, are conveniences, not authorities.

**5. Obviously correct over clever.** Exact text, strict JSON, integer arithmetic, one total order (block, transaction, inscription). If a rule needs a paragraph of edge cases, it is cut. The [changelog](changelog.md) records each cut and why.

---

## Start here

A title for block `n` is an inscription of the text `<n>.dogemap` (content type `text/plain`), or the JSON in [protocols/dogemaps/examples/claim-valid.json](protocols/dogemaps/examples/claim-valid.json). Height 0's derived cell is `89e98d184b7ffff` (res 9). To read titles, ask any Dogex (or other conformant) indexer:

```http
GET /api/doginals/dogemaps/claims/{block}
GET /api/doginals/address/{address}/dogemaps
```

The public Dogex index is `https://dogex.command.dog` (brief: [dogex.command.dog/docs/dmaps](https://dogex.command.dog/docs/dmaps)). Routes: [docs/API.md](docs/API.md).

### What is stable now

| Feature | Status | Implement today? |
| --- | --- | --- |
| ÐMaps titles: `<n>.dogemap` text or JSON claim, first inscription wins | **Frozen rules** in [protocols/dogemaps/spec.md](protocols/dogemaps/spec.md) §1–§3. Official cells §4.5 | **Yes** |
| Derived H3 overlay (res 9), Uber H3 **4.2.1** | **Frozen.** Official cells: `(0,9)=89e98d184b7ffff`, `(1,9)=8901a2b054fffff`, `(12345,8)=88f166ced3fffff` | **Yes** |
| Deterministic indexing, strict JSON profile, reorgs | **Normative** [docs/INDEXING.md](docs/INDEXING.md) (0.3.0) | **Yes** (`npm test`) |
| Building on parcels: packs, builds, real-world anchors, the state root | [ÐLand](https://github.com/jonheaven/dland) | See that repo |
| Editions with royalties, optionally gated to title holders | [DRC-420](https://github.com/jonheaven/drc-420) | See that repo |
| Block picture (`dogemap-mondrian/1`), tx-values route | **Non-consensus / optional.** [docs/extensions/block-mondrian.md](docs/extensions/block-mondrian.md), reference code + vectors | Optional |
| Activation heights | **None in the protocol.** Rules apply from block 0. Dogex's `DOGEX_DOGEMAP_ACTIVATION_HEIGHT` is an operator switch | Index from genesis for canonical titles |

### Run the conformance tests

```bash
git clone https://github.com/jonheaven/dogemaps.git
cd dogemaps
npm install
npm test
```

One dependency: `h3-js` 4.2.1, pinned in `package-lock.json`. Node 18+. `npm run vectors` regenerates [protocols/dogemaps/vectors/conformance.json](protocols/dogemaps/vectors/conformance.json); `npm test` fails if it differs.

| You are… | Then read |
| --- | --- |
| New to H3 / parcels | [docs/h3.md](docs/h3.md), then [protocols/dogemaps/README.md](protocols/dogemaps/README.md) |
| Building a dApp | This section, then [docs/API.md](docs/API.md) |
| Building an indexer | [docs/INDEXING.md](docs/INDEXING.md), [CONFORMANCE.md](CONFORMANCE.md), the spec, `reference/` |
| An AI agent | [AGENTS.md](AGENTS.md) and [llms.txt](llms.txt) |

---

## What this protocol is

ÐMaps turns every Dogecoin block height into a transferable **title**, with a deterministic [H3](https://h3geo.org/) overlay **derived from that height**.

| | |
| ---: | --- |
| **ÐMaps** | v0.3, [protocols/dogemaps/spec.md](protocols/dogemaps/spec.md) |
| **Optional extensions** | [block picture `dogemap-mondrian/1`](docs/extensions/block-mondrian.md), [visual renderer](docs/extensions/visual-renderer.md), [collector scoring](docs/extensions/collector-scoring.md) (non-consensus) |
| **Indexing** | [docs/INDEXING.md](docs/INDEXING.md) |
| **Conformance** | [CONFORMANCE.md](CONFORMANCE.md) |
| **HTTP API** | [docs/API.md](docs/API.md) |
| **H3 primer** | [docs/h3.md](docs/h3.md) |
| **Chain** | Dogecoin |
| **License** | [MIT](LICENSE) |

This repo is **spec, docs, schemas, vectors, and reference JavaScript only**. It does not contain indexer source, secrets, or `.env` files.

## Authors

Jon Heaven — GitHub [@jonheaven](https://github.com/jonheaven) · X [@jontype](https://x.com/jontype)

If you ship this in a wallet, metaverse, or indexer, emit exactly `"p": "Ð:MAPS"` for JSON claims (or the `<n>.dogemap` text) and keep the op shape identical, so every indexer sees one title set.

## Relationship to Bitmap

Bitcoin Bitmaps (and `<n>.dogemap` on Dogecoin) associate a block number with a title-like inscription. ÐMaps *is* that claim — existing `.dogemap` titles count — with exact indexer rules and a derived H3 overlay. Bitmaps do not specify holder-gated builds, typed expansion packs, or a unique chosen real-world pin; [ÐLand](https://github.com/jonheaven/dland) adds those **without changing who won a ÐMaps title**. A holder who does nothing still has a valid parcel.
