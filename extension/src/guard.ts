// Ideolect · Pencore | pencore-guard | SPDX-License-Identifier: Apache-2.0 | (c) 2026 Mahammadali Palsaniya (Ideolect)

import { decidePolicy, type GuardPolicy, type PolicyDecision, type PolicySource } from "./policy.js";
import type { RecogniserEngine } from "./recognisers.js";
import { summarise, type Summary } from "./summary.js";

/** The value-free answer shown to the person. */
export interface GuardAnswer {
  readonly summary: Summary;
  readonly policy: PolicyDecision;
  readonly site: string;
  readonly showingOnly: true;
}

/**
 * One local guard decision: recognise on-device, apply downloaded policy only
 * for display, and return no input text. It never modifies a paste.
 */
export class GuardService {
  readonly #engine: RecogniserEngine;
  readonly #policy: PolicySource;
  #cached: { readonly at: number; readonly policy: GuardPolicy } | undefined;

  constructor(engine: RecogniserEngine, policy: PolicySource) {
    this.#engine = engine;
    this.#policy = policy;
  }

  async answer(input: string, pageURL: string, now = Date.now()): Promise<GuardAnswer> {
    const scan = this.#engine.scan(input);
    const summary = summarise(scan);
    const policy = await this.#policyFor(now);
    const decision = decidePolicy(
      policy,
      pageURL,
      summary.classes.map((item) => item.class),
    );
    const shown = new Set<string>(decision.classes);
  const monitored = summary.classes.filter((item) => shown.has(item.class));
    const monitoredTotal = monitored.reduce((sum, item) => sum + item.count, 0);
    const filtered: Summary = {
      classes: monitored,
      total: monitoredTotal,
      truncated: summary.truncated,
    };
    return {
      summary: filtered,
      policy: decision,
      site: decision.host,
      showingOnly: true,
    };
  }

  async currentPolicy(now = Date.now()): Promise<GuardPolicy> {
    return this.#policyFor(now);
  }

  async #policyFor(now: number): Promise<GuardPolicy> {
    if (this.#cached !== undefined && now - this.#cached.at < 300_000) {
      return this.#cached.policy;
    }
    const policy = await this.#policy.load();
    this.#cached = { at: now, policy };
    return policy;
  }
}
