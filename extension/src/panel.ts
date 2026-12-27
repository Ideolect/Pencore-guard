// Ideolect · Pencore | pencore-guard | SPDX-License-Identifier: Apache-2.0 | (c) 2026 Mahammadali Palsaniya (Ideolect)

import { describe } from "./summary.js";

/** The four user-visible states. None of them has a blocking action. */
export type PanelState =
  | { readonly kind: "checking" }
  | { readonly kind: "clean"; readonly text: string }
  | { readonly kind: "found"; readonly text: string }
  | { readonly kind: "error"; readonly text: string };

export const PANEL_HOST_ID = "pencore-guard-panel";

/** Render text with textContent only. The caller passes findings, never the input. */
export function renderPanel(root: ParentNode, state: PanelState): HTMLElement {
  const doc = root.ownerDocument;
  if (doc === null) {
    throw new Error("panel root has no document");
  }
  const host = doc.createElement("div");
  host.id = PANEL_HOST_ID;
  host.setAttribute("role", "status");
  host.setAttribute("aria-live", "polite");
  host.setAttribute("aria-atomic", "true");
  const shadow = host.attachShadow({ mode: "closed" });
  const box = doc.createElement("div");
  box.setAttribute(
    "style",
    [
      "position:fixed",
      "right:16px",
      "bottom:16px",
      "z-index:2147483647",
      "max-width:360px",
      "padding:12px 14px",
      "border-radius:8px",
      "background:#111827",
      "color:#f9fafb",
      "font:14px/1.4 system-ui, sans-serif",
      "box-shadow:0 4px 18px rgba(0,0,0,.3)",
      "white-space:pre-wrap",
    ].join(";"),
  );
  box.textContent = state.kind === "checking" ? "Pencore Guard is checking locally…" : state.text;
  box.dataset.kind = state.kind;
  const close = doc.createElement("button");
  close.type = "button";
  close.textContent = "Dismiss";
  close.setAttribute(
    "style",
    "display:block;margin-top:8px;padding:4px 8px;border:0;border-radius:4px;cursor:pointer",
  );
  close.addEventListener("click", () => {
    host.remove();
  });
  shadow.append(box, close);
  root.appendChild(host);
  return host;
}

/** Create a panel state from an answer. It never receives the pasted bytes. */
export function stateFor(answer: {
  readonly summary: Parameters<typeof describe>[0];
  readonly policy: { readonly site: "allow" | "block" | "unknown"; readonly host: string };
}): PanelState {
  const text = describe(answer.summary);
  if (answer.summary.total === 0) {
    return { kind: "clean", text };
  }
  const site =
    answer.policy.site === "allow"
      ? `Policy allows ${answer.policy.host} for the configured classes.`
      : answer.policy.site === "block"
        ? `Policy marks ${answer.policy.host} as blocked for these classes.`
        : `No site rule for ${answer.policy.host || "this page"}.`;
  return {
    kind: "found",
    text: `${text}\n${site}\nPencore Guard only shows this. The paste is not stopped.`,
  };
}

export const ERROR_STATE: PanelState = {
  kind: "error",
  text: "Pencore Guard could not check locally. No text was sent anywhere.",
};

/** Remove any previous panel before showing a new result. */
export function clearPanel(root: ParentNode): void {
  const doc = root.ownerDocument;
  const existing = doc?.getElementById(PANEL_HOST_ID);
  existing?.remove();
}

export function panelPresent(root: ParentNode): boolean {
  return root.ownerDocument?.getElementById(PANEL_HOST_ID) !== null;
}
