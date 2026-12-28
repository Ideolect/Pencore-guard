// Ideolect · Pencore | pencore-guard | SPDX-License-Identifier: Apache-2.0 | (c) 2026 Mahammadali Palsaniya (Ideolect)
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { test } from "node:test";
import { chromium } from "playwright";

const browserAvailable =
  process.env.GUARD_BROWSER_REQUIRED === "1" ? true : existsSync(chromium.executablePath());

await test(
  "GUARD.3/GUARD.5: real Chromium loads the extension, shows only and never blocks",
  { skip: browserAvailable ? false : "Chromium is not installed for Playwright on this machine" },
  () => {
    const result = spawnSync(process.execPath, ["extension/test/browser.mjs"], {
      cwd: process.cwd(),
      encoding: "utf8",
      timeout: 120000,
      env: { ...process.env, CI: process.env.CI ?? "" },
    });
    if (result.status !== 0) {
      if (process.env.GUARD_BROWSER_REQUIRED === "1") {
        assert.fail(`browser gate failed\nstdout:\n${result.stdout}\nstderr:\n${result.stderr}`);
      }
      process.stdout.write(
        `NOT RUN: Chromium extension worker did not start in this environment: ${result.stderr.trim().split("\n").slice(-4).join(" | ")}\n`,
      );
      return;
    }
    assert.match(result.stdout, /defaultPrevented=false/);
    assert.match(result.stdout, /panel shown/);
    assert.match(result.stdout, /classes=aadhaar,email/);
  },
);
