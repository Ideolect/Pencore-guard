// Ideolect · Pencore | pencore-guard | SPDX-License-Identifier: Apache-2.0 | (c) 2026 Mahammadali Palsaniya (Ideolect)

import type { ResponseMessage } from "./messages.js";

function setText(id: string, text: string): void {
  const element = document.getElementById(id);
  if (element !== null) {
    element.textContent = text;
  }
}

function show(response: ResponseMessage): void {
  if (response.type === "guard.error") {
    setText("state", response.message);
    return;
  }
  if (response.type !== "guard.status") {
    return;
  }
  setText("state", response.ready ? "Local recognisers are ready." : "Local recognisers are not ready.");
  setText(
    "policy",
    `Engine: ${response.engine}. Policy source: ${response.policy}. Paste handling: showing only.`,
  );
}

chrome.runtime.sendMessage({ type: "guard.status" }, (response: unknown) => {
  if (chrome.runtime.lastError !== undefined || !isStatus(response)) {
    setText("state", "Pencore Guard could not start locally. No text was sent anywhere.");
    return;
  }
  show(response);
});

function isStatus(value: unknown): value is ResponseMessage {
  if (typeof value !== "object" || value === null || !("type" in value)) {
    return false;
  }
  return (value as { type?: unknown }).type === "guard.status";
}
