/**
 * Regenerates the published ÐMaps vectors from the reference implementation:
 *   protocols/dogemaps/vectors/conformance.json.
 * `npm test` checks the committed file against the reference, so a rule change that is not reflected in the
 * vectors fails CI. Run `npm run vectors` after an intentional change and review the diff.
 * (The ÐLand vectors and the dmaps-state/3 worked log are generated in the dland repo.)
 */
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseClaim, dogemapsCell } from "./dmaps-claim.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");

// ---------------------------------------------------------------------------
// ÐMaps conformance (claims)
// ---------------------------------------------------------------------------

function mapsConformance() {
  const TXT = "text/plain;charset=utf-8";
  const JSN = "application/json";
  const j = (o) => JSON.stringify(o);
  const C = [
    ["CLAIM-001", "Text claim", "0.dogemap", TXT, 100],
    ["CLAIM-002", "Text claim, plain text/plain", "5000000.dogemap", "text/plain", 6000000],
    ["CLAIM-003", "Text claim with application/json media type (read like the existing index)", "7.dogemap", JSN, 100],
    ["CLAIM-004", "Block equal to the confirmation height", "100.dogemap", TXT, 100],
    ["CLAIM-005", "Time travel: block above the confirmation height", "101.dogemap", TXT, 100],
    ["CLAIM-006", "Leading zero", "07.dogemap", TXT, 100],
    ["CLAIM-007", "Sign", "+7.dogemap", TXT, 100],
    ["CLAIM-008", "Leading space (no trimming)", " 7.dogemap", TXT, 100],
    ["CLAIM-009", "Trailing newline (no trimming)", "7.dogemap\n", TXT, 100],
    ["CLAIM-010", "Uppercase suffix", "7.DOGEMAP", TXT, 100],
    ["CLAIM-011", "Two dots", "7.7.dogemap", TXT, 100],
    ["CLAIM-012", "Empty number", ".dogemap", TXT, 100],
    ["CLAIM-013", "Bitmap suffix is not a dogemap", "7.bitmap", TXT, 100],
    ["CLAIM-014", "Image media type", "7.dogemap", "image/png", 100],
    ["CLAIM-015", "No media type", "7.dogemap", null, 100],
    ["CLAIM-016", "text/html is not text/plain", "7.dogemap", "text/html", 100],
    ["CLAIM-017", "Eleven digits is above any real height", "12345678901.dogemap", TXT, 100],
    ["CLAIM-018", "Unicode digits are not digits", "\u0667.dogemap", TXT, 100],
    ["CLAIM-019", "JSON claim: p, op, title.block_height", j({ p: "Ð:MAPS", op: "claim", title: { block_height: 0 } }), JSN, 100],
    ["CLAIM-020", "0.1-era JSON claim (v, chain, tier, geo, fair are not read)", j({ p: "Ð:MAPS", v: "1", op: "claim", chain: "dogecoin", title: { block_height: 12345, tier: "standard" }, geo: { h3_res: 9, h3_cell: dogemapsCell(12345) }, fair: { stake_koinu: "10000000", stake_burn: true } }), JSN, 100000],
    ["CLAIM-021", "A wrong geo cell is not read (the cell is always derived)", j({ p: "Ð:MAPS", op: "claim", title: { block_height: 12345 }, geo: { h3_res: 9, h3_cell: "8928308280fffff" } }), JSN, 100000],
    ["CLAIM-022", "JSON claim in a text/plain inscription", j({ p: "Ð:MAPS", op: "claim", title: { block_height: 0 } }), TXT, 100],
    ["CLAIM-023", "JSON time travel", j({ p: "Ð:MAPS", op: "claim", title: { block_height: 101 } }), JSN, 100],
    ["CLAIM-024", "Top-level block alias is not read", j({ p: "Ð:MAPS", op: "claim", block: 0 }), JSN, 100],
    ["CLAIM-025", "block_height as a string", j({ p: "Ð:MAPS", op: "claim", title: { block_height: "0" } }), JSN, 100],
    ["CLAIM-026", "block_height written as 0.0 (JSON profile)", '{"p":"Ð:MAPS","op":"claim","title":{"block_height":0.0}}', JSN, 100],
    ["CLAIM-027", "Duplicate key (JSON profile)", '{"p":"Ð:MAPS","op":"claim","title":{"block_height":0},"title":{"block_height":1}}', JSN, 100],
    ["CLAIM-028", "Wrong marker", j({ p: "dogemap", op: "claim", title: { block_height: 0 } }), JSN, 100],
    ["CLAIM-029", "Other op", j({ p: "Ð:MAPS", op: "upgrade", title: { block_height: 0 } }), JSN, 100],
    ["CLAIM-030", "params is not an op", j({ p: "Ð:MAPS", op: "params", params: { H3_RES: 8 } }), JSN, 100],
    ["CLAIM-031", "JSON body larger than 8192 bytes", j({ p: "Ð:MAPS", op: "claim", title: { block_height: 0 }, note: "x".repeat(8192) }), JSN, 100],
    ["CLAIM-032", "Any v is fine (no versions inside the protocol)", j({ p: "Ð:MAPS", v: "2", op: "claim", title: { block_height: 0 } }), JSN, 100],
    ["CLAIM-033", "title must be an object", j({ p: "Ð:MAPS", op: "claim", title: 0 }), JSN, 100],
  ].map(([cid, description, body, content_type, height]) => {
    const r = parseClaim(body, content_type, height);
    const c = { id: cid, description, body, content_type, height };
    return r.ok ? { ...c, expect: "pass", block_height: r.block_height, form: r.form } : { ...c, expect: "fail", why: r.why };
  });
  const OFFICIAL = [[0, 9], [1, 9], [12345, 8], [12345, 9], [5000000, 9], [6000000, 9], [999999999, 9]];
  const vectors = OFFICIAL.map(([bh, r]) => ({
    id: `DOGEMAPS-GEO-${bh}-${r}`,
    description: `Official derived cell for (block_height=${bh}, h3_res=${r})`,
    expect: "cell",
    block_height: bh,
    h3_res: r,
    h3_cell: dogemapsCell(bh, r),
  }));
  const geo_batch = [];
  for (let bh = 0; bh < 256; bh++) geo_batch.push(dogemapsCell(bh, 9));
  return {
    $comment: "ÐMaps. claims: body text, content type, confirmation height -> pass (block_height, form) or fail (reference reason; pass/fail is normative, reason strings are informative). vectors: official derived H3 cells (H3 4.2.1). geo_batch: DOGEMAPS_H3(h, 9) for h = 0..255.",
    version: "3",
    protocol: "Ð:MAPS",
    h3_library: "4.2.1",
    claims: C,
    vectors,
    geo_batch,
  };
}

export function buildAll() {
  return {
    "protocols/dogemaps/vectors/conformance.json": mapsConformance(),
  };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  for (const [rel, doc] of Object.entries(buildAll())) {
    writeFileSync(join(root, rel), JSON.stringify(doc, null, 2) + "\n");
    console.log("wrote", rel);
  }
}
