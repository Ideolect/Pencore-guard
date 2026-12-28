// Ideolect · Pencore | pencore-guard | SPDX-License-Identifier: Apache-2.0 | (c) 2026 Mahammadali Palsaniya (Ideolect)

import assert from "node:assert/strict";
import { test } from "node:test";

import type { RawScan } from "../../extension/src/recognisers.js";

/** A tiny deterministic recogniser used to test wiring. It lives in tests only. */
export class FixtureRecognisers {
  readonly #scan: (input: string) => RawScan;

  constructor(scan: (input: string) => RawScan) {
    this.#scan = scan;
  }

  scan(input: string): RawScan {
    return this.#scan(input);
  }
}

export const fixtureEngine = new FixtureRecognisers((input) => {
  const classes: RawScan["classes"][number][] = [];
  const email = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
  for (const match of input.matchAll(email)) {
    classes.push({
      class: "email",
      count: 1,
      confidence_bands: { medium: 1 },
      offset: match.index,
      length: match[0].length,
    });
  }
  return { classes, truncated: false };
});

await test("test double: the fixture returns only value-free hits", () => {
  const scan = fixtureEngine.scan("mail me at fixture.person@example.test");
  assert.equal(scan.classes[0]?.class, "email");
  assert.equal(JSON.stringify(scan).includes("fixture.person@example.test"), false);
});
