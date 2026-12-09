import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { buildAll } from "./make-vectors.mjs";
import { seedLatLng } from "./dmaps-geo.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

test("published vectors are exactly what the reference generates (run `npm run vectors`)", () => {
  for (const [rel, doc] of Object.entries(buildAll())) {
    // A Windows checkout may use CRLF; compare content, not line endings.
    const onDisk = readFileSync(join(root, rel), "utf8").replace(/\r\n/g, "\n");
    assert.equal(onDisk, JSON.stringify(doc, null, 2) + "\n", rel);
  }
});

test("official geo seed is stable", () => {
  assert.equal(seedLatLng(0, 9).digest, "1e01c1e83ebfe7fa3c5cc0572e89f87fe249300179ebf6d3ac20f1748ea08efc");
});
