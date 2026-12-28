// Ideolect · Pencore | pencore-guard | SPDX-License-Identifier: Apache-2.0 | (c) 2026 Mahammadali Palsaniya (Ideolect)

import "./wasm-runtime.js";
import { GuardService } from "./guard.js";
import { isRequestMessage, type ResponseMessage } from "./messages.js";
import {
  LocalPolicySource,
  type GuardPolicy,
  type PolicySource,
} from "./policy.js";
import { PlanePolicySource } from "./plane-policy.js";
import { WasmRecognisers } from "./recognisers.js";

interface PolicyConfig {
  readonly planeBaseURL: string;
  readonly token?: string;
}

let servicePromise: Promise<GuardService> | undefined;

async function policySource(): Promise<PolicySource> {
  const url = chrome.runtime.getURL("policy-config.json");
  const response = await fetch(url);
  if (!response.ok) {
    return new LocalPolicySource();
  }
  const config = (await response.json()) as Partial<PolicyConfig>;
  if (typeof config.planeBaseURL !== "string" || config.planeBaseURL === "") {
    return new LocalPolicySource();
  }
  return new PlanePolicySource(config.planeBaseURL, config.token);
}

async function service(): Promise<GuardService> {
  servicePromise ??= (async () => {
    const engine = await WasmRecognisers.load(chrome.runtime.getURL("recognisers/pencore-guard.wasm"));
    const policy = await policySource();
    return new GuardService(engine, policy);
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
          policy: "local or plane",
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
