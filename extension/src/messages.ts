// Ideolect · Pencore | pencore-guard | SPDX-License-Identifier: Apache-2.0 | (c) 2026 Mahammadali Palsaniya (Ideolect)

import type { PolicyDecision } from "./policy.js";
import type { Summary } from "./summary.js";

/** Messages between the content script and the service worker. The scan request is local to the browser. */
export type RequestMessage =
  | { readonly type: "guard.scan"; readonly text: string; readonly pageURL: string }
  | { readonly type: "guard.status" };

export type ResponseMessage =
  | {
      readonly type: "guard.answer";
      readonly summary: Summary;
      readonly policy: PolicyDecision;
      readonly site: string;
      readonly showingOnly: true;
    }
  | { readonly type: "guard.error"; readonly message: string }
  | { readonly type: "guard.status"; readonly ready: boolean; readonly engine: string; readonly policy: string };

/** Bound the one message that carries input. It goes from content script to the local worker only. */
export const MAX_MESSAGE_CHARS = 1 << 20;

export function isRequestMessage(value: unknown): value is RequestMessage {
  if (typeof value !== "object" || value === null || !("type" in value)) {
    return false;
  }
  const message = value as { type?: unknown };
  if (message.type === "guard.status") {
    return true;
  }
  if (message.type !== "guard.scan") {
    return false;
  }
  const scan = value as { text?: unknown; pageURL?: unknown };
  return (
    typeof scan.text === "string" &&
    scan.text.length <= MAX_MESSAGE_CHARS &&
    typeof scan.pageURL === "string" &&
    scan.pageURL.length <= 4096
  );
}
