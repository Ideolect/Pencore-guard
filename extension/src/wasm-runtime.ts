// Ideolect · Pencore | pencore-guard | SPDX-License-Identifier: Apache-2.0 | (c) 2026 Mahammadali Palsaniya (Ideolect)

// Side-effect import of the pinned Go loader. The bundler places it once in
// the service worker; it sets globalThis.Go for the wasm recogniser.
import "../recognisers/wasm_exec.js";

export {};
