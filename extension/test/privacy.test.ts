// Ideolect · Pencore | pencore-guard | SPDX-License-Identifier: Apache-2.0 | (c) 2026 Mahammadali Palsaniya (Ideolect)
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

import { distExists, readDist } from "./helpers.js";
import { isRequestMessage } from "../../extension/src/messages.js";

const CONTENT_BUNDLE = "content.js";
const WORKER_BUNDLE = "background.js";
const POPUP_BUNDLE = "popup.js";

await test("GUARD.5: the built extension has no network path carrying input text", () => {
  for (const name of [CONTENT_BUNDLE, WORKER_BUNDLE, POPUP_BUNDLE]) {
    assert.equal(distExists(name), true, `${name} is missing from the built extension`);
    const source = readDist(name);
    assert.doesNotMatch(source, /XMLHttpRequest/i, `${name} uses XHR`);
    assert.doesNotMatch(source, /sendBeacon/i, `${name} uses sendBeacon`);
    assert.doesNotMatch(source, /WebSocket/i, `${name} opens a WebSocket`);
    assert.doesNotMatch(source, /EventSource/i, `${name} opens an event stream`);
    assert.doesNotMatch(source, /navigator\.sendBeacon/i);
    assert.doesNotMatch(source, /document\.cookie/i);
    assert.doesNotMatch(source, /localStorage|sessionStorage|indexedDB/i, `${name} persists text`);
    assert.doesNotMatch(source, /\beval\s*\(|new Function\s*\(/);
  }
  const content = readDist(CONTENT_BUNDLE);
  assert.doesNotMatch(content, /\bfetch\s*\(/, "the content script must never reach the network");
  assert.doesNotMatch(content, /XMLHttpRequest|sendBeacon|WebSocket/);
  const worker = readDist(WORKER_BUNDLE);
  assert.equal([...worker.matchAll(/fetch\(/g)].length, 3, "only wasm, policy config and policy GET fetch");
  assert.doesNotMatch(worker, /method:\s*"POST"|method:\s*"PUT"|body:\s*/);
  assert.match(worker, /method:\s*"GET"/);
  const wasmAt = worker.indexOf("pencore-guard.wasm");
  const inputAt = worker.indexOf("message.text");
  assert.ok(wasmAt >= 0 && inputAt > wasmAt, "the worker's only input use follows the wasm loader");
});

await test("GUARD.5: a runtime hook fails on any network call carrying input text", async () => {
  const input = "GUARD5-PRIVATE-PASTE-4b81d2 asha@example.com 2363 1234 5124";
  const originalFetch = globalThis.fetch;
  const originalXHR = globalThis.XMLHttpRequest;
  const navigatorObject = globalThis.navigator as Navigator | undefined;
  const originalBeacon =
    typeof navigatorObject?.sendBeacon === "function"
      ? navigatorObject.sendBeacon.bind(navigatorObject)
      : undefined;
  const violations: string[] = [];
  const inspect = (where: string, value: unknown): void => {
    const text =
      typeof value === "string"
        ? value
        : value instanceof URL
          ? value.href
          : value instanceof Uint8Array
            ? new TextDecoder().decode(value)
            : "";
    if (text.includes(input) || text.includes("GUARD5-PRIVATE-PASTE")) {
      violations.push(`${where}: request carried the input`);
    }
  };
  const { PlanePolicySource } = await import("../../extension/src/plane-policy.js");
  const { WasmRecognisers } = await import("../../extension/src/recognisers.js");
  const { GuardService } = await import("../../extension/src/guard.js");
  const { readFileSync } = await import("node:fs");
  await import("../../../extension/recognisers/wasm_exec.js");
  const bytes = readFileSync(new URL("../../../extension/recognisers/pencore-guard.wasm", import.meta.url));
  const engine = await WasmRecognisers.load(`data:application/wasm;base64,${bytes.toString("base64")}`);
  try {
    globalThis.fetch = ((resource: RequestInfo | URL, init?: RequestInit) => {
      inspect("fetch url", resource instanceof Request ? resource.url : resource);
      inspect("fetch body", init?.body);
      return Promise.resolve(
        new Response(
          JSON.stringify({ version: 1, classes: ["aadhaar", "email", "in_mobile"], sites: [] }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        ),
      );
    }) as typeof fetch;
    globalThis.XMLHttpRequest = class {
      open(_method: string, url: string): void {
        inspect("XHR url", url);
      }
      send(body?: unknown): void {
        inspect("XHR body", body);
      }
    } as unknown as typeof XMLHttpRequest;
    const source = new PlanePolicySource("https://plane.example");
    const guard = new GuardService(engine, source);
    const answer = await guard.answer(input, "https://chat.example.com/");
    assert.equal(JSON.stringify(answer).includes("GUARD5-PRIVATE-PASTE"), false);
    assert.deepEqual(violations, []);
  } finally {
    globalThis.fetch = originalFetch;
    globalThis.XMLHttpRequest = originalXHR;
    if (originalBeacon !== undefined) {
      globalThis.navigator.sendBeacon = originalBeacon;
    }
  }
});

await test("GUARD.5: no paste path calls preventDefault or writes the clipboard", () => {
  for (const name of [CONTENT_BUNDLE, WORKER_BUNDLE, POPUP_BUNDLE]) {
    const source = readDist(name);
    assert.doesNotMatch(source, /preventDefault\s*\(/, `${name} prevents the paste`);
    assert.doesNotMatch(source, /stopPropagation\s*\(/, `${name} stops the paste event`);
    assert.doesNotMatch(source, /clipboardData\.setData|clipboard\.writeText|clipboard\.write\s*\(/);
    assert.doesNotMatch(source, /execCommand\s*\(\s*["']paste/);
  }
  const content = readDist("content.js");
  assert.match(content, /passive:\s*true/);
  assert.match(content, /addEventListener\("paste"/);
  assert.match(content, /addEventListener\("drop"/);
});

await test("GUARD.5: the scan message cannot carry unbounded text or a long URL", () => {
  assert.equal(isRequestMessage({ type: "guard.status" }), true);
  assert.equal(isRequestMessage({ type: "guard.scan", text: "short", pageURL: "https://x.test/" }), true);
  assert.equal(isRequestMessage({ type: "guard.scan", text: "x".repeat((1 << 20) + 1), pageURL: "https://x.test/" }), false);
  assert.equal(isRequestMessage({ type: "guard.scan", text: "short", pageURL: "https://x.test/" + "a".repeat(5000) }), false);
  assert.equal(isRequestMessage({ type: "guard.scan", text: 42, pageURL: "https://x.test/" }), false);
});

await test("GUARD.3/GUARD.5: manifest is least-permission MV3 with no host access request", () => {
  const manifest = JSON.parse(readDist("manifest.json")) as {
    manifest_version: number;
    permissions: string[];
    host_permissions: string[];
    content_security_policy: { extension_pages: string };
    background: { service_worker: string };
    content_scripts: { js: string[]; matches: string[] }[];
    action: { default_popup: string };
  };
  assert.equal(manifest.manifest_version, 3);
  assert.deepEqual(manifest.permissions, []);
  assert.deepEqual(manifest.host_permissions, []);
  assert.match(manifest.content_security_policy.extension_pages, /default-src 'none'/);
  assert.match(manifest.content_security_policy.extension_pages, /script-src 'self' 'wasm-unsafe-eval'/);
  assert.match(manifest.content_security_policy.extension_pages, /connect-src 'self' https:/);
  assert.doesNotMatch(
    manifest.content_security_policy.extension_pages.replace("'wasm-unsafe-eval'", ""),
    /unsafe-inline|unsafe-eval/,
  );
  assert.equal(manifest.background.service_worker, "background.js");
  assert.deepEqual(manifest.content_scripts[0]?.js, ["content.js"]);
  assert.equal(manifest.action.default_popup, "popup.html");
  const pkg = JSON.parse(readFileSync(new URL("../../../package.json", import.meta.url), "utf8")) as {
    dependencies?: Record<string, string>;
    devDependencies: Record<string, string>;
  };
  assert.equal(pkg.dependencies, undefined, "the extension must have no runtime npm dependency");
  for (const [name, version] of Object.entries(pkg.devDependencies)) {
    assert.doesNotMatch(version, /^[\^~*]/, `${name} must be pinned exactly`);
  }
});
