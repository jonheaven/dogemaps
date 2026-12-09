# Conformance

An implementation may claim ÐMaps compatibility with this repository only if it passes all of the following.

1. **Claims.** Every claim case in `protocols/dogemaps/vectors/conformance.json` passes or fails as marked. Claim cases carry `body`, `content_type` and confirmation `height`; text and JSON claims report `block_height` and `form`.
2. **Geo.** Official ÐMaps geo cells (§4.5 and all 256 `geo_batch` heights) match, using Uber H3 4.2.1.
3. **API (if you expose HTTP).** Routes and shapes in [docs/API.md](docs/API.md).

An indexer that also applies ÐLand must pass the [dland conformance](https://github.com/jonheaven/dland/blob/main/CONFORMANCE.md) (the `dmaps-state/3` root).

```bash
npm test
```
