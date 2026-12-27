// Ideolect · Pencore | pencore-guard | SPDX-License-Identifier: Apache-2.0 | (c) 2026 Mahammadali Palsaniya (Ideolect)

/** One recogniser hit. The engine has no value field, so the raw match cannot be returned. */
export interface RawHit {
  readonly class: string;
  readonly count: number;
  readonly confidence_bands: Readonly<Record<string, number>>;
  readonly offset: number;
  readonly length: number;
}

/** The engine's bounded response. */
export interface RawScan {
  readonly classes: readonly RawHit[];
  readonly truncated: boolean;
}

/** The single global function installed by recognisers/pencore-guard.wasm. */
export type ScanFunction = (input: string) => string;

export interface RecogniserEngine {
  scan(input: string): RawScan;
}

/** The only shape the guard accepts from a recogniser, independent of its origin. */
export const MAX_SCAN_BYTES = 1 << 20;

/** Error type for a recogniser that failed closed. */
export class RecogniserError extends Error {
  override readonly name = "RecogniserError";
}

/**
 * Recognisers backed by the core's Go engine compiled to WebAssembly.
 * The module is loaded from the extension package and instantiated once.
 */
export class WasmRecognisers implements RecogniserEngine {
  readonly #scan: ScanFunction;

  private constructor(scan: ScanFunction) {
    this.#scan = scan;
  }

  static async load(wasmUrl: string): Promise<WasmRecognisers> {
    if (typeof WebAssembly === "undefined") {
      throw new RecogniserError("WebAssembly is not available; no text was sent anywhere");
    }
    const response = await fetch(wasmUrl);
    if (!response.ok) {
      throw new RecogniserError(`recogniser module could not be read (${String(response.status)})`);
    }
    const bytes = await response.arrayBuffer();
    const go = new Go();
    const result = await WebAssembly.instantiate(bytes, go.importObject);
    const instance = result instanceof WebAssembly.Instance ? result : result.instance;
    void go.run(instance);
    const candidate: unknown = Reflect.get(globalThis, "pencoreGuardScan");
    if (typeof candidate !== "function") {
      throw new RecogniserError("recogniser module did not install its scan function");
    }
    return new WasmRecognisers(candidate as ScanFunction);
  }

  scan(input: string): RawScan {
    if (typeof input !== "string") {
      throw new RecogniserError("scan input must be a string");
    }
    if (input.length > MAX_SCAN_BYTES) {
      throw new RecogniserError("input exceeds the local scan bound");
    }
    let decoded: unknown;
    try {
      decoded = JSON.parse(this.#scan(input));
    } catch {
      throw new RecogniserError("recogniser returned an unreadable result");
    }
    return parseRawScan(decoded);
  }
}

/** Validate every field from the wasm boundary; a malformed result fails closed. */
export function parseRawScan(value: unknown): RawScan {
  if (!isRawScan(value)) {
    throw new RecogniserError("recogniser result has the wrong shape");
  }
  return {
    classes: value.classes.map(parseRawHit),
    truncated: value.truncated,
  };
}

interface RawScanShape {
  readonly classes: readonly unknown[];
  readonly truncated: boolean;
}

function isRawScan(value: unknown): value is RawScanShape {
  return isRecord(value) && Array.isArray(value.classes) && typeof value.truncated === "boolean";
}

interface RawHitShape {
  readonly class: string;
  readonly count: number;
  readonly confidence_bands: Readonly<Record<string, unknown>>;
  readonly offset: number;
  readonly length: number;
}

function isRawHit(value: unknown): value is RawHitShape {
  if (!isRecord(value)) {
    return false;
  }
  const count: unknown = value.count;
  const offset: unknown = value.offset;
  const length: unknown = value.length;
  return (
    typeof value.class === "string" &&
    typeof count === "number" &&
    Number.isInteger(count) &&
    count >= 0 &&
    isRecord(value.confidence_bands) &&
    typeof offset === "number" &&
    Number.isInteger(offset) &&
    offset >= 0 &&
    typeof length === "number" &&
    Number.isInteger(length) &&
    length >= 0
  );
}

function parseRawHit(value: unknown): RawHit {
  if (!isRawHit(value)) {
    throw new RecogniserError("recogniser hit has the wrong shape");
  }
  const bands: Record<string, number> = {};
  for (const [name, count] of Object.entries(value.confidence_bands)) {
    const n: unknown = count;
    if (typeof n !== "number" || !Number.isInteger(n) || n < 0) {
      throw new RecogniserError("recogniser confidence band has the wrong shape");
    }
    bands[name] = n;
  }
  return {
    class: value.class,
    count: value.count,
    confidence_bands: bands,
    offset: value.offset,
    length: value.length,
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}
