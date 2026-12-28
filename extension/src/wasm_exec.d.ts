// Ideolect · Pencore | pencore-guard | SPDX-License-Identifier: Apache-2.0 | (c) 2026 Mahammadali Palsaniya (Ideolect)
interface GoInstance {
  readonly importObject: WebAssembly.Imports;
  run(instance: WebAssembly.Instance): Promise<void>;
}

declare class Go {
  constructor();
  readonly importObject: WebAssembly.Imports;
  run(instance: WebAssembly.Instance): Promise<void>;
}

// Ambient declaration for the pinned Go runtime loader, which is plain JS from
// the Go toolchain and is loaded for its side effect of defining globalThis.Go.
declare module "*wasm_exec.js";
