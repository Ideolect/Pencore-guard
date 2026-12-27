// Ideolect · Pencore | pencore-guard | SPDX-License-Identifier: Apache-2.0 | (c) 2026 Mahammadali Palsaniya (Ideolect)

import { GuardService } from "./guard.js";
import { isRequestMessage, type ResponseMessage } from "./messages.js";
import { LocalPolicySource, type GuardPolicy } from "./policy.js";
import { WasmRecognisers } from "./recognisers.js";

let servicePromise: Promise<GuardService> | undefined;

async function service(): Promise<GuardService> {
  servicePromise ??= (async () => {
    const engine = await WasmRecognisers.load(chrome.runtime.getURL("recognisers/pencore-guard.wasm"));
    return new GuardService(engine, new LocalPolicySource());
  })();
  return servicePromise;
}

async function answer(text: string, pageURL: string): Promise<ResponseMessage> {
  const guard = await service();
  const result = await guard.answer(text, pageURL);
  return {
    type: "guard.answer",
    summary: result.summary,
    policy: result.policy,
    site: result.site,
    showingOnly: true,
  };
}

chrome.runtime.onMessage.addListener((message: unknown, _sender, sendResponse) => {
  if (!isRequestMessage(message)) {
    return false;
  }
  if (message.type === "guard.status") {
    void service().then(
      () => {
        sendResponse({
          type: "guard.status",
          ready: true,
          engine: "core wasm",
          policy: "local",
        } satisfies ResponseMessage);
      },
      () => {
        sendResponse({ type: "guard.error", message: "local recognisers unavailable" });
      },
    );
    return true;
  }
  void answer(message.text, message.pageURL).then(
    (response) => {
      sendResponse(response);
    },
    () => {
      sendResponse({ type: "guard.error", message: "local check failed" });
    },
  );
  return true;
});

export type { GuardPolicy };
