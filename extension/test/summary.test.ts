// Ideolect · Pencore | pencore-guard | SPDX-License-Identifier: Apache-2.0 | (c) 2026 Mahammadali Palsaniya (Ideolect)
import assert from "node:assert/strict";
import { test } from "node:test";

import { describe, summarise } from "../../extension/src/summary.js";

await test("GUARD.3: summary groups by class and picks the strongest band", () => {
  const summary = summarise({
    classes: [
      { class: "email", count: 1, confidence_bands: { medium: 1 } },
      { class: "email", count: 2, confidence_bands: { high: 2 } },
      { class: "pan", count: 1, confidence_bands: { low: 1 } },
    ],
    truncated: false,
  });
  assert.deepEqual(summary.classes, [
    { class: "email", count: 3, confidence: "high" },
    { class: "pan", count: 1, confidence: "low" },
  ]);
  assert.equal(summary.total, 4);
  assert.match(describe(summary), /3 email address/);
  assert.match(describe(summary), /1 PAN/);
  assert.doesNotMatch(describe(summary), /attack|exploit|hack|heal|fix/i);
});

await test("GUARD.3: clean and truncated messages stay plain", () => {
  assert.equal(describe({ classes: [], total: 0, truncated: false }), "No known sensitive data classes found.");
  const text = describe({
    classes: [{ class: "aadhaar", count: 1, confidence: "high" }],
    total: 1,
    truncated: true,
  });
  assert.match(text, /stopped at its bound/);
});
