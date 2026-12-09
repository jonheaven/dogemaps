# Deterministic indexing (ÐMaps)

**Status:** Normative for any indexer that claims ÐMaps compatibility. **Version 0.3.0.** See [../changelog.md](../changelog.md).

Two independent indexers, given the same Dogecoin chain and this spec, **MUST** produce **identical** titles at every height. The rules apply from the first block: there are no protocol versions and no activation heights.

This file pins *how* ÐMaps payloads are folded into state. The title rules are in [../protocols/dogemaps/spec.md](../protocols/dogemaps/spec.md); where it and this file disagree, this file wins. **ÐLand** (packs, builds, anchors) adds records to the same state and shares this carrier, JSON profile and order; its rules, the full record set, and the `dmaps-state/3` state root are in the [dland repository](https://github.com/jonheaven/dland/blob/main/docs/INDEXING.md). A title is record `T <block_height> <inscription_id>` there.

Design rules: no trusted party, no off-chain input, no tunable parameter, no floating point in consensus (the derived H3 cell is display, not a rule), and every rule is a pure function of confirmed chain data. The only conflict rule is **first wins**: the first inscription for a title.

---

## 1. Constants

| Constant | Value |
| --- | --- |
| `H3_VERSION` | Uber H3 **4.2.1** |
| `MAPS_H3_RES` | `9` |
| `MAPS_MAX_PAYLOAD` | `8192` bytes |
| `MAX_DEPTH` | `32` |

They are the same on every network. There is no activation height, claim window, stake, cooldown or other tunable in the protocol. An indexer MAY start late to save work (Dogex: `DOGEX_DOGEMAP_ACTIVATION_HEIGHT`, off on mainnet by default); such an index is a partial one, and its titles match the canonical titles only if nothing it skipped was a claim.

---

## 2. Carrier and body

### 2.1 Carrier

Only Doginals inscription payloads count. OP_RETURN-only JSON MUST be ignored.

A **ÐMaps claim** is any inscription, at any index, in either envelope the indexer reads. A body that spans several transactions counts at the transaction that completes it. The content type MUST start with `text/plain` or `application/json` [`media_type`]. (ÐLand's `build` and `anchor` need the stricter committed `i0` carrier; claims do not.)

### 2.2 JSON profile (MUST)

Every ÐMaps JSON claim (and every ÐLand and DRC-420 body) is read through one profile, so indexers built on different JSON libraries agree byte for byte. A body that breaks any rule is **not** a protocol op (it is ignored, not an error):

1. Size: at most the protocol's `MAX_PAYLOAD` bytes.
2. Strict UTF-8, no byte-order mark.
3. Exactly one JSON value (RFC 8259) and it is an object. JSON whitespace (`SP`, `HT`, `LF`, `CR`) around it is allowed; nothing else is trimmed.
4. Nesting depth at most `MAX_DEPTH` (the top-level object is depth 1).
5. Every number is an integer literal: no fraction, no exponent, no `-0`, and `|n| ≤ 2^53 − 1`.
6. No string or key contains a lone surrogate escape (for example `"\ud800"`).
7. No object repeats a key, compared after unescaping.
8. Types are strict. A field the spec gives a type MUST have that type; `null` is never a valid value for a named field (`"note": null` is a bad note, not a missing one). Keys the spec does not name are ignored.

Inscription ids in bodies are canonical: `^[0-9a-f]{64}i(0|[1-9][0-9]{0,9})$` with the index ≤ `2^32 − 1`. Uppercase hex or a leading zero in the index is a different (invalid) string, not the same id.

The reference profile is [../reference/json-profile.mjs](../reference/json-profile.mjs).

---

## 3. Canonical inscription order (MUST)

Blocks are applied in height order, 0…tip, on the current best chain. Within a block, inscriptions are applied in transaction order (index in the block, ascending), and within a transaction in the Doginals inscription order. A body that spans transactions is applied at the transaction that completes it. That total order decides every "first".

---

## 4. ÐMaps titles

A complete inscription body confirmed at height `h` is a **claim** for block `n` when (reference reason names in brackets):

1. Its content type starts with `text/plain` or `application/json` [`media_type`], and either
2. **text:** the body bytes end with `.dogemap` and are exactly `<n>.dogemap`, where `n` matches `0|[1-9][0-9]*` [`dogemap_text`] and has at most 10 digits [`time_travel`]; or
3. **JSON:** otherwise, the body passes the profile §2.2 with `MAPS_MAX_PAYLOAD` [`too_large`, profile reasons], `p == "Ð:MAPS"` [`p`], `op == "claim"` [`op`], `title` is an object [`title`], and `title.block_height` is an integer `0 ≤ n ≤ 2^32 − 1` [`block_height`];
4. and `n ≤ h` [`time_travel`].

No other key is read. `v`, `chain`, `tier`, `geo`, `fair`, `ts` and `note` in old JSON claims are ignored, right or wrong; the H3 cell is derived from `n` (spec §4), never read.

**First claim wins** block `n`, in canonical order (§3). Both forms share one slot: a later claim for the same `n`, in either form, is a **duplicate** and MUST NOT replace the title. This holds inside a block too.

- No stake, burn, claim window, `params` op, per-address cap, or alias. The inscription is the cost.
- Title transfers follow Doginals (§6). The title id never changes.

The reference parser is [../reference/dmaps-claim.mjs](../reference/dmaps-claim.mjs); vectors `CLAIM-*` and `geo_batch` are in [../protocols/dogemaps/vectors/conformance.json](../protocols/dogemaps/vectors/conformance.json).

**Compatibility note (informative).** The text rule is the one the existing dogemap index applies (exact `<n>.dogemap`, `text/plain`/`application/json` media type, first per `n`). Some indexers start that index at a later height or skip cursed inscriptions; ÐMaps has neither cut-off. Compare their titles before relying on a match below such a height.

---

## 5. Reorgs (MUST)

On a reorg that disconnects heights `h…old_tip`: undo state written at those heights, newest first; replay the new branch from the common ancestor with the same rules; titles that existed only on the orphaned branch MUST disappear (the height is open until a claim confirms on the best chain). Implementations MAY rebuild from genesis; the resulting titles at each height MUST still match.

---

## 6. Transfers

Inscription transfers follow Doginals: spending the current satpoint moves the inscription to a new outpoint. The title *id* does not change. The holder of the title inscription is the owner of the parcel.

---

## 7. State commitment

A title is the record `T <block_height> <inscription_id>`. The audit root over titles and ÐLand records (`dmaps-state/3`) is specified, with the delta, the snapshot and the API, in [dland's INDEXING.md §8](https://github.com/jonheaven/dland/blob/main/docs/INDEXING.md#8-state-commitment-must). No ÐMaps rule reads it.

---

## 8. Conformance

1. The claim cases and geo cells in [../protocols/dogemaps/vectors/conformance.json](../protocols/dogemaps/vectors/conformance.json) match, including all 256 `geo_batch` heights.
2. `npm test` checks the reference against all of these and checks that the vector file equals what `npm run vectors` generates.

---

## 9. What is not in the consensus index

Derived H3 cells, the block picture, collector scores and UI geocoding are non-consensus: no rule reads them and they MUST NOT appear in state.
