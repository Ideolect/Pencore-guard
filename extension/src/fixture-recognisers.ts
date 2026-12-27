// Ideolect · Pencore | pencore-guard | SPDX-License-Identifier: Apache-2.0 | (c) 2026 Mahammadali Palsaniya (Ideolect)
import type { RawHit, RawScan, ScanFunction } from "./recognisers.js";

/** A stable, deterministic recogniser double. It never sees real customer text. */
export class FixtureRecognisers {
  readonly #scan: ScanFunction;

  constructor(scan: ScanFunction) {
    this.#scan = scan;
  }

  scan(input: string): RawScan {
    return JSON.parse(this.#scan(input)) as RawScan;
  }
}

/** A tiny literal recogniser used to prove the wiring and privacy tests. */
export const fixtureEngine = new FixtureRecognisers((input) => {
  const classes: RawHit[] = [];
  const email = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
  for (const match of input.matchAll(email)) {
    const offset = match.index;
    classes.push({
      class: "email",
      count: 1,
      confidence_bands: { medium: 1 },
      offset,
      length: match[0].length,
    });
  }
  return JSON.stringify({ classes, truncated: false });
});
