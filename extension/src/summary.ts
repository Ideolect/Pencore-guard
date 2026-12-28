// Ideolect · Pencore | pencore-guard | SPDX-License-Identifier: Apache-2.0 | (c) 2026 Mahammadali Palsaniya (Ideolect)

/** Aggregated, value-free output shown to the person. */
export interface ClassSummary {
  readonly class: string;
  readonly count: number;
  readonly confidence: "low" | "medium" | "high";
}

export interface Summary {
  readonly classes: readonly ClassSummary[];
  readonly total: number;
  readonly truncated: boolean;
}

export interface RawScanLike {
  readonly classes: readonly {
    readonly class: string;
    readonly count: number;
    readonly confidence_bands: Readonly<Record<string, number>>;
  }[];
  readonly truncated: boolean;
}

const BAND_ORDER = ["high", "medium", "low"] as const;
type Band = (typeof BAND_ORDER)[number];

/** Summarise hits by class and strongest band. Never reads offsets or input text. */
export function summarise(scan: RawScanLike): Summary {
  const byClass = new Map<string, { count: number; bands: Map<Band, number> }>();
  for (const hit of scan.classes) {
    if (hit.count <= 0) {
      continue;
    }
    const entry = byClass.get(hit.class) ?? { count: 0, bands: new Map<Band, number>() };
    entry.count += hit.count;
    for (const band of BAND_ORDER) {
      const count = hit.confidence_bands[band] ?? 0;
      if (count > 0) {
        entry.bands.set(band, (entry.bands.get(band) ?? 0) + count);
      }
    }
    byClass.set(hit.class, entry);
  }
  const classes: ClassSummary[] = [];
  let total = 0;
  for (const name of [...byClass.keys()].sort()) {
    const entry = byClass.get(name);
    if (entry === undefined) {
      continue;
    }
    const confidence = BAND_ORDER.find((band) => (entry.bands.get(band) ?? 0) > 0) ?? "low";
    classes.push({ class: name, count: entry.count, confidence });
    total += entry.count;
  }
  return { classes, total, truncated: scan.truncated };
}

/** Plain words for the page; the word list stays inside the panel. */
export function describe(summary: Summary): string {
  if (summary.total === 0) {
    return "No known sensitive data classes found.";
  }
  const parts = summary.classes.map(
    (item) => `${String(item.count)} ${label(item.class)} (${item.confidence})`,
  );
  const tail = summary.truncated ? "; the local scan stopped at its bound" : "";
  return `This paste contains ${parts.join(", ")}${tail}.`;
}

function label(name: string): string {
  switch (name) {
    case "aadhaar":
      return "Aadhaar number";
    case "payment_card":
      return "payment card number";
    case "gstin":
      return "GSTIN";
    case "iban":
      return "IBAN";
    case "pan":
      return "PAN";
    case "ifsc":
      return "IFSC";
    case "upi":
      return "UPI handle";
    case "in_mobile":
      return "Indian mobile number";
    case "email":
      return "email address";
    case "voter_id":
      return "voter ID";
    case "passport":
      return "passport number";
    case "date_of_birth":
      return "date of birth";
    default:
      return "sensitive value";
  }
}
