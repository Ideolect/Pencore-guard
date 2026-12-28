// Ideolect · Pencore | pencore-guard | SPDX-License-Identifier: Apache-2.0 | (c) 2026 Mahammadali Palsaniya (Ideolect)
// Real-Chromium integration for GUARD.3/GUARD.5. Development-only gate:
// load the unpacked extension, paste into a page, and prove the paste stays
// intact while the local panel shows classes and no input leaves the browser.
import assert from "node:assert/strict";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { chromium } from "playwright";

const extension = join(process.cwd(), "extension", "dist");
if (!existsSync(join(extension, "manifest.json"))) {
  throw new Error("extension/dist is not built; run npm run build first");
}

const profile = mkdtempSync(join(tmpdir(), "pencore-guard-browser-"));
const systemChromium =
  ["/snap/bin/chromium", "/usr/bin/chromium-browser", "/usr/bin/chromium"].find((path) => existsSync(path)) ??
  undefined;
const context = await chromium.launchPersistentContext(profile, {
  headless: true,
  ...(systemChromium === undefined ? {} : { executablePath: systemChromium }),
  args: [`--disable-extensions-except=${extension}`, `--load-extension=${extension}`, "--no-sandbox"],
});
const requests = [];
try {
  const bootPage = await context.newPage();
  await bootPage.goto("about:blank");
  await bootPage.waitForTimeout(1000);
  const worker = context.serviceWorkers()[0];
  assert.ok(worker !== undefined, "the extension service worker must start");
  const extensionId = new URL(worker.url()).host;
  const popup = await context.newPage();
  await popup.goto(`chrome-extension://${extensionId}/popup.html`);
  await popup.waitForTimeout(1000);
  const popupText = await popup.locator("body").textContent();
  assert.match(popupText ?? "", /Local recognisers are ready/);
  assert.match(popupText ?? "", /showing only/);

  const page = await context.newPage();
  page.on("request", (request) => {
    const url = request.url();
    if (!url.startsWith("chrome-extension://") && !url.startsWith("data:")) {
      requests.push(url);
    }
  });
  await page.goto("https://example.com", { waitUntil: "domcontentloaded", timeout: 30000 });
  await page.waitForTimeout(1000);
  await page.evaluate(() => {
    const target = document.createElement("textarea");
    target.id = "guard-target";
    document.body.appendChild(target);
    target.focus();
    window.__pasteEvents = [];
    document.addEventListener(
      "paste",
      (event) => {
        window.__pasteEvents.push({ defaultPrevented: event.defaultPrevented });
      },
      true,
    );
  });
  const secret = "Aadhaar 2363 1234 5124 email asha@example.com";
  await page.evaluate((text) => {
    const data = new DataTransfer();
    data.setData("text/plain", text);
    const target = document.getElementById("guard-target");
    target?.dispatchEvent(new ClipboardEvent("paste", { clipboardData: data, bubbles: true, cancelable: true }));
  }, secret);
  await page.waitForTimeout(1500);

  const events = await page.evaluate(() => window.__pasteEvents);
  assert.deepEqual(events, [{ defaultPrevented: false }], "the guard must not cancel the paste");
  const panelCount = await page.locator("#pencore-guard-panel").count();
  assert.equal(panelCount, 1, "the guard must show one local panel");

  const status = await popup.evaluate(async () => {
    return await chrome.runtime.sendMessage({ type: "guard.status" });
  });
  assert.equal(status.ready, true);
  assert.equal(status.engine, "core wasm");

  const scan = await popup.evaluate(async (text) => {
    return await chrome.runtime.sendMessage({
      type: "guard.scan",
      text,
      pageURL: "https://example.com/",
    });
  }, secret);
  const classes = scan.summary.classes.map((item) => item.class);
  assert.deepEqual(classes, ["aadhaar", "email"]);
  assert.equal(scan.showingOnly, true);
  assert.equal(JSON.stringify(scan).includes("2363 1234 5124"), false);
  assert.equal(JSON.stringify(scan).includes("asha@example.com"), false);
  assert.deepEqual(
    requests.filter((url) => url.includes("2363") || url.includes("asha%40") || url.includes("asha@")),
    [],
    "no request may carry the pasted value",
  );

  process.stdout.write(
    `PASS: Chromium ${context.browser()?.version() ?? "unknown"} loaded extension/dist; ` +
      `paste defaultPrevented=false; panel shown; classes=${classes.join(",")}; ` +
      `network requests without input=${requests.length}\n`,
  );
} finally {
  await context.close();
  rmSync(profile, { recursive: true, force: true });
}
