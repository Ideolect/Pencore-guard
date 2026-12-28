// Ideolect · Pencore | pencore-guard | SPDX-License-Identifier: Apache-2.0 | (c) 2026 Mahammadali Palsaniya (Ideolect)

/** The closed set of classes the pinned core recogniser can emit. */
export const KNOWN_CLASSES = [
  "aadhaar",
  "payment_card",
  "gstin",
  "iban",
  "pan",
  "ifsc",
  "upi",
  "in_mobile",
  "email",
  "voter_id",
  "passport",
  "date_of_birth",
] as const;

export type ClassName = (typeof KNOWN_CLASSES)[number];

export type SiteMode = "allow" | "block";

export interface SiteRule {
  /** Exact host (example.com) or one wildcard label (*.example.com). */
  readonly host: string;
  readonly mode: SiteMode;
}

/** Policy downloaded from the plane. It never contains pasted text. */
export interface GuardPolicy {
  readonly version: 1;
  readonly classes: readonly ClassName[];
  readonly sites: readonly SiteRule[];
}

export type SiteDecision = "allow" | "block" | "unknown";

export interface PolicyDecision {
  readonly site: SiteDecision;
  readonly host: string;
  readonly classes: readonly ClassName[];
}

/** A source of site/class policy. Implementations never receive input text. */
export interface PolicySource {
  load(signal?: AbortSignal): Promise<GuardPolicy>;
}

export const DEFAULT_POLICY: GuardPolicy = {
  version: 1,
  classes: KNOWN_CLASSES,
  sites: [],
};

export const MAX_POLICY_BYTES = 64 << 10;
const MAX_SITES = 500;
const HOST_MAX = 253;

/** The policy source when no plane is configured: local, all classes, no site rules. */
export class LocalPolicySource implements PolicySource {
  load(): Promise<GuardPolicy> {
    return Promise.resolve(DEFAULT_POLICY);
  }
}

/** Parse a bounded policy body. Unknown fields, classes and hosts fail closed. */
export function parsePolicy(text: string): GuardPolicy {
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    throw new PolicyError("policy is not valid JSON");
  }
  if (
    !isRecord(value) ||
    value.version !== 1 ||
    !Array.isArray(value.classes) ||
    !Array.isArray(value.sites) ||
    !hasOnlyKeys(value, ["version", "classes", "sites"])
  ) {
    throw new PolicyError("policy has the wrong shape");
  }
  if (value.classes.length > KNOWN_CLASSES.length || value.sites.length > MAX_SITES) {
    throw new PolicyError("policy is out of bounds");
  }
  const classes: ClassName[] = [];
  for (const item of value.classes) {
    if (typeof item !== "string" || !isKnownClass(item) || classes.includes(item)) {
      throw new PolicyError("policy names an unknown or duplicate class");
    }
    classes.push(item);
  }
  const sites: SiteRule[] = [];
  for (const item of value.sites) {
    sites.push(parseSiteRule(item));
  }
  return { version: 1, classes, sites };
}

function parseSiteRule(value: unknown): SiteRule {
  if (
    !isRecord(value) ||
    !hasOnlyKeys(value, ["host", "mode"]) ||
    typeof value.host !== "string" ||
    (value.mode !== "allow" && value.mode !== "block")
  ) {
    throw new PolicyError("site rule has the wrong shape");
  }
  const host = value.host.toLowerCase();
  if (host.length === 0 || host.length > HOST_MAX || !isValidHostPattern(host)) {
    throw new PolicyError("site rule host is invalid");
  }
  return { host, mode: value.mode };
}

function isValidHostPattern(host: string): boolean {
  const bare = host.startsWith("*.") ? host.slice(2) : host;
  if (bare.length === 0 || bare.includes("*") || bare.includes("/") || bare.includes(":")) {
    return false;
  }
  return /^(?=.{1,253}$)[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)*$/.test(bare);
}

/**
 * Decide what policy says about a page and which found classes to show.
 * The decision is display-only. There is deliberately no "prevent" field.
 */
export function decidePolicy(policy: GuardPolicy, pageURL: string, found: readonly string[]): PolicyDecision {
  let host: string;
  try {
    const url = new URL(pageURL);
    if (url.protocol !== "http:" && url.protocol !== "https:") {
      return { site: "unknown", host: "", classes: [] };
    }
    host = url.hostname.toLowerCase();
  } catch {
    return { site: "unknown", host: "", classes: [] };
  }
  let site: SiteDecision = "unknown";
  for (const rule of policy.sites) {
    if (hostMatches(rule.host, host)) {
      site = rule.mode;
      break;
    }
  }
  const classes = policy.classes.filter((name) => found.includes(name));
  return { site, host, classes };
}

function hostMatches(pattern: string, host: string): boolean {
  if (pattern.startsWith("*.")) {
    const suffix = pattern.slice(1);
    return host.endsWith(suffix) && host.length > suffix.length;
  }
  return host === pattern;
}

function isKnownClass(value: string): value is ClassName {
  return (KNOWN_CLASSES as readonly string[]).includes(value);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function hasOnlyKeys(value: Record<string, unknown>, allowed: readonly string[]): boolean {
  return Object.keys(value).every((key) => allowed.includes(key));
}

/** Policy errors carry no downloaded body or response text. */
export class PolicyError extends Error {
  override readonly name = "PolicyError";
}
