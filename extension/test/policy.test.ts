// Ideolect · Pencore | pencore-guard | SPDX-License-Identifier: Apache-2.0 | (c) 2026 Mahammadali Palsaniya (Ideolect)
import assert from "node:assert/strict";
import { test } from "node:test";

import {
  decidePolicy,
  DEFAULT_POLICY,
  LocalPolicySource,
  parsePolicy,
  PolicyError,
  type GuardPolicy,
} from "../../extension/src/policy.js";
import { PlanePolicySource } from "../../extension/src/plane-policy.js";
import { StubPolicySource } from "./stub-policy.js";
import { GuardService } from "../../extension/src/guard.js";
import { WasmRecognisers } from "../../extension/src/recognisers.js";
import { readFileSync } from "node:fs";

await import("../../../extension/recognisers/wasm_exec.js");

const policy: GuardPolicy = {
  version: 1,
  classes: ["aadhaar", "email", "in_mobile"],
  sites: [
    { host: "chat.example.com", mode: "block" },
    { host: "*.allowed.example", mode: "allow" },
  ],
};

await test("GUARD.4: policy is strict JSON with bounded known classes and hosts", () => {
  assert.deepEqual(parsePolicy(JSON.stringify(policy)), policy);
  assert.throws(() => parsePolicy("not json"), PolicyError);
  assert.throws(() => parsePolicy(JSON.stringify({ ...policy, version: 2 })), PolicyError);
  assert.throws(
    () => parsePolicy(JSON.stringify({ ...policy, classes: ["not_a_class"] })),
    PolicyError,
  );
  assert.throws(
    () => parsePolicy(JSON.stringify({ ...policy, classes: ["email", "email"] })),
    PolicyError,
  );
  assert.throws(
    () => parsePolicy(JSON.stringify({ ...policy, sites: [{ host: "https://evil.test/path", mode: "allow" }] })),
    PolicyError,
  );
  assert.throws(
    () => parsePolicy(JSON.stringify({ ...policy, sites: [{ host: "evil.test", mode: "warn" }] })),
    PolicyError,
  );
  assert.throws(() => parsePolicy(JSON.stringify({ ...policy, sites: new Array(501).fill({ host: "a.test", mode: "allow" }) })), PolicyError);
});

await test("GUARD.4: exact and wildcard sites decide display, never prevention", () => {
  const found = ["email", "aadhaar", "payment_card"];
  assert.deepEqual(decidePolicy(policy, "https://chat.example.com/room", found), {
    site: "block",
    host: "chat.example.com",
    classes: ["aadhaar", "email"],
  });
  assert.deepEqual(decidePolicy(policy, "https://sub.allowed.example/x", found), {
    site: "allow",
    host: "sub.allowed.example",
    classes: ["aadhaar", "email"],
  });
  assert.deepEqual(decidePolicy(policy, "https://unknown.test/", found), {
    site: "unknown",
    host: "unknown.test",
    classes: ["aadhaar", "email"],
  });
  assert.deepEqual(decidePolicy(policy, "file:///tmp/a", found).classes, []);
  assert.deepEqual(decidePolicy(policy, "not a url", found), { site: "unknown", host: "", classes: [] });
});

await test("GUARD.4: default policy is local and needs no network", async () => {
  const local = await new LocalPolicySource().load();
  assert.deepEqual(local, DEFAULT_POLICY);
  assert.deepEqual((await new StubPolicySource(policy).load()).classes, ["aadhaar", "email", "in_mobile"]);
});

await test("GUARD.4: plane policy adapter sends only a bounded GET and never input", async () => {
  const originalFetch = globalThis.fetch;
  const calls: { url: string; init: RequestInit | undefined }[] = [];
  const sentinel = "PASTE-MARKER-7f3a9c-never-send@example.com";
  try {
    globalThis.fetch = ((input: RequestInfo | URL, init?: RequestInit) => {
      calls.push({ url: typeof input === "string" ? input : input instanceof URL ? input.href : input.url, init });
      return Promise.resolve(
        new Response(JSON.stringify(policy), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }),
      );
    }) as typeof fetch;

    const source = new PlanePolicySource("https://plane.example", "test-token-not-a-secret");
    assert.deepEqual(await source.load(), policy);
    assert.equal(calls.length, 1);
    assert.equal(calls[0]?.url, "https://plane.example/v1/guard/policy");
    assert.equal(calls[0]?.init?.method, "GET");
    assert.equal(calls[0]?.init?.credentials, "omit");
    assert.equal(calls[0]?.init?.redirect, "error");
    const serialised = `${calls[0]?.url ?? ""} ${JSON.stringify(calls[0]?.init ?? {})}`;
    assert.equal(serialised.includes(sentinel), false);
    assert.equal(serialised.includes("PASTE-MARKER"), false);
    assert.deepEqual(Object.keys(calls[0]?.init?.headers as Record<string, string>).sort(), [
      "Accept",
      "Authorization",
    ]);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

await test("GUARD.4: plane policy adapter refuses insecure or credentialed endpoints", () => {
  assert.throws(() => new PlanePolicySource("http://plane.example"), PolicyError);
  assert.throws(() => new PlanePolicySource("https://user:pass@plane.example"), PolicyError);
  assert.doesNotThrow(() => new PlanePolicySource("http://localhost:8080"));
});

await test("GUARD.3/GUARD.4: the guard answer is showing-only and carries no input value", async () => {
  const bytes = readFileSync(new URL("../../../extension/recognisers/pencore-guard.wasm", import.meta.url));
  const engine = await WasmRecognisers.load(`data:application/wasm;base64,${bytes.toString("base64")}`);
  const guard = new GuardService(engine, new StubPolicySource(policy));
  const input = "aadhaar 2363 1234 5124 email asha@example.com";
  const answer = await guard.answer(input, "https://chat.example.com/room");
  assert.equal(answer.showingOnly, true);
  assert.equal(answer.policy.site, "block");
  assert.deepEqual(
    answer.summary.classes.map((item) => item.class),
    ["aadhaar", "email"],
  );
  const serialised = JSON.stringify(answer);
  assert.equal(serialised.includes("2363"), false);
  assert.equal(serialised.includes("asha@example.com"), false);
  assert.equal(serialised.includes(input), false);
});
