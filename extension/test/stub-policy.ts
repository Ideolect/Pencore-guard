// Ideolect · Pencore | pencore-guard | SPDX-License-Identifier: Apache-2.0 | (c) 2026 Mahammadali Palsaniya (Ideolect)
import type { GuardPolicy, PolicySource } from "../../extension/src/policy.js";

/** A test double for a plane policy source. It lives in tests only. */
export class StubPolicySource implements PolicySource {
  readonly #policy: GuardPolicy;

  constructor(policy: GuardPolicy) {
    this.#policy = policy;
  }

  load(): Promise<GuardPolicy> {
    return Promise.resolve(this.#policy);
  }
}
