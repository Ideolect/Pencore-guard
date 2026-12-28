// Ideolect · Pencore | pencore-guard | SPDX-License-Identifier: Apache-2.0 | (c) 2026 Mahammadali Palsaniya (Ideolect)

import { type ResponseMessage } from "./messages.js";
import { ERROR_STATE, renderPanel, stateFor } from "./panel.js";

/**
 * Observe paste and drop only after the browser has accepted the input. The
 * listener is passive: this module never calls preventDefault, never writes to
 * the clipboard, and never changes the event or its target. It asks the local
 * service worker for classes and shows a panel.
 */
export function installPasteGuard(target: Document, send: typeof sendMessage): void {
  const check = (event: ClipboardEvent | DragEvent): void => {
    const text = clipboardText(event);
    if (text === "") {
      return;
    }
    void send({ type: "guard.scan", text, pageURL: target.location.href }).then(
      (response) => {
        render(target, response);
      },
      () => {
        render(target, { type: "guard.error", message: "local check failed" });
      },
    );
  };
  target.addEventListener("paste", check, { capture: true, passive: true });
  target.addEventListener("drop", check, { capture: true, passive: true });
}

function clipboardText(event: ClipboardEvent | DragEvent): string {
  if (event.type === "paste") {
    return (event as ClipboardEvent).clipboardData?.getData("text/plain") ?? "";
  }
  return (event as DragEvent).dataTransfer?.getData("text/plain") ?? "";
}

function render(target: Document, response: ResponseMessage): void {
  if (response.type === "guard.error") {
    renderPanel(target.documentElement, ERROR_STATE);
    return;
  }
  if (response.type !== "guard.answer") {
    return;
  }
  renderPanel(target.documentElement, stateFor(response));
}

function sendMessage(message: unknown): Promise<ResponseMessage> {
  return new Promise((resolve, reject) => {
    chrome.runtime.sendMessage(message, (response: unknown) => {
      const failure = chrome.runtime.lastError;
      if (failure !== undefined) {
        reject(new Error(failure.message));
        return;
      }
      if (!isResponseMessage(response)) {
        reject(new Error("guard response has the wrong shape"));
        return;
      }
      resolve(response);
    });
  });
}

function isResponseMessage(value: unknown): value is ResponseMessage {
  if (typeof value !== "object" || value === null || !("type" in value)) {
    return false;
  }
  const type = (value as { type?: unknown }).type;
  return type === "guard.answer" || type === "guard.error" || type === "guard.status";
}

if (typeof document !== "undefined") {
  installPasteGuard(document, sendMessage);
}
