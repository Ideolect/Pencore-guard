// Ideolect · Pencore | pencore-guard | SPDX-License-Identifier: Apache-2.0 | (c) 2026 Mahammadali Palsaniya (Ideolect)
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { test } from "node:test";

import { ENGINE_PROVENANCE } from "../../extension/src/provenance.js";
import {
  MAX_SCAN_BYTES,
  parseRawScan,
  RecogniserError,
  WasmRecognisers,
} from "../../extension/src/recognisers.js";

await import("../../../extension/recognisers/wasm_exec.js");

function engineURL(): string {
  const bytes = readFileSync(
    new URL("../../../extension/recognisers/pencore-guard.wasm", import.meta.url),
  );
  return `data:application/wasm;base64,${bytes.toString("base64")}`;
}

await test("GUARD.2: the committed wasm is the pinned core artifact", () => {
  const bytes = readFileSync(
    new URL("../../../extension/recognisers/pencore-guard.wasm", import.meta.url),
  );
  const digest = createHash("sha256").update(bytes).digest("hex");
  assert.equal(digest, ENGINE_PROVENANCE.wasmSHA256);
  assert.equal(ENGINE_PROVENANCE.coreCommit, "21873b00a5836cd48830cf102d29eb046368e84c");
});

await test("GUARD.2: core wasm recognisers run locally and never return a matched value", async () => {
  const engine = await WasmRecognisers.load(engineURL());
  const text =
    "Aadhaar 2363 1234 5124; card 4111 1111 1111 1111; email asha@example.com; mobile +91 9876543210";
  const scan = engine.scan(text);
  const classes = new Map(scan.classes.map((hit) => [hit.class, hit.count]));
  assert.equal(classes.get("aadhaar"), 1);
  assert.equal(classes.get("payment_card"), 1);
  assert.equal(classes.get("email"), 1);
  assert.equal(classes.get("in_mobile"), 1);
  assert.equal(scan.truncated, false);
  const serialised = JSON.stringify(scan);
  for (const secret of ["2363 1234 5124", "4111 1111 1111 1111", "asha@example.com", "9876543210"]) {
    assert.equal(serialised.includes(secret), false, `matched value leaked: ${secret}`);
  }
});

await test("GUARD.2: no sensitive text is a clean result and the input bound fails closed", async () => {
  const engine = await WasmRecognisers.load(engineURL());
  assert.deepEqual(engine.scan("an ordinary sentence with no identifiers").classes, []);
  assert.throws(() => engine.scan("x".repeat(MAX_SCAN_BYTES + 1)), RecogniserError);
});

await test("GUARD.2: malformed wasm results are refused", () => {
  assert.throws(() => parseRawScan(null), RecogniserError);
  assert.throws(() => parseRawScan({ classes: [{}], truncated: false }), RecogniserError);
  assert.throws(
    () =>
      parseRawScan({
        classes: [{ class: "email", count: -1, confidence_bands: {}, offset: 0, length: 1 }],
        truncated: false,
      }),
    RecogniserError,
  );
  assert.throws(
    () =>
      parseRawScan({
        classes: [{ class: "email", count: 1, confidence_bands: { high: -2 }, offset: 0, length: 1 }],
        truncated: false,
      }),
    RecogniserError,
  );
  assert.throws(() => parseRawScan({ classes: [], truncated: "no" }), RecogniserError);
});
