// Ideolect · Pencore | pencore-guard | SPDX-License-Identifier: Apache-2.0 | (c) 2026 Mahammadali Palsaniya (Ideolect)

import {
  MAX_POLICY_BYTES,
  parsePolicy,
  PolicyError,
  type GuardPolicy,
  type PolicySource,
} from "./policy.js";

/**
 * Policy from the plane's future /v1 guard policy route.
 *
 * This is GUARD.4's only network adapter. The URL and optional bearer token
 * come from explicit configuration; there is no default plane URL and no
 * hard-coded credential. The route is bounded, timed and validated.
 */
export class PlanePolicySource implements PolicySource {
  readonly #endpoint: URL;
  readonly #token: string | undefined;

  constructor(planeBaseURL: string, token?: string) {
    let endpoint: URL;
    try {
      endpoint = new URL(planeBaseURL);
    } catch {
      throw new PolicyError("plane URL is invalid");
    }
    if (endpoint.username !== "" || endpoint.password !== "") {
      throw new PolicyError("plane URL must not carry credentials");
    }
    if (endpoint.protocol !== "https:" && !isLocalhost(endpoint.hostname)) {
      throw new PolicyError("plane URL must use https");
    }
    endpoint.pathname = `${endpoint.pathname.replace(/\/$/, "")}/v1/guard/policy`;
    endpoint.search = "";
    endpoint.hash = "";
    this.#endpoint = endpoint;
    this.#token = token;
  }

  async load(signal?: AbortSignal): Promise<GuardPolicy> {
    const timeout = AbortSignal.timeout(5000);
    const combined = signal === undefined ? timeout : AbortSignal.any([signal, timeout]);
    const headers: Record<string, string> = { Accept: "application/json" };
    if (this.#token !== undefined && this.#token !== "") {
      headers.Authorization = `Bearer ${this.#token}`;
    }
    const response = await fetch(this.#endpoint, {
      method: "GET",
      headers,
      credentials: "omit",
      redirect: "error",
      signal: combined,
    });
    if (!response.ok) {
      throw new PolicyError(`policy download failed (${String(response.status)})`);
    }
    const length = Number(response.headers.get("content-length") ?? "0");
    if (Number.isFinite(length) && length > MAX_POLICY_BYTES) {
      throw new PolicyError("policy body is too large");
    }
    const text = await response.text();
    if (text.length > MAX_POLICY_BYTES) {
      throw new PolicyError("policy body is too large");
    }
    return parsePolicy(text);
  }
}

function isLocalhost(host: string): boolean {
  return host === "localhost" || host === "127.0.0.1" || host === "::1" || host === "[::1]";
}
