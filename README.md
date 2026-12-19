<!-- Ideolect · Securenetes | securenetes-guard | SPDX-License-Identifier: Apache-2.0 | (c) 2026 Mahammadali Palsaniya (Ideolect) -->
# securenetes-guard

A browser guard that stops sensitive data (Aadhaar, PAN, UPI ids, GSTIN, keys, customer records) from being
pasted or typed into AI tools and other websites a company has not approved.

## Design

- **Local only.** The recognisers run inside the browser; the text never leaves the machine.
- **Same recognisers as Securenetes.** India-first classes from the core's data classification (task T72), so the
  guard and the data view agree on what is sensitive.
- **Policy from the company.** The company's Securenetes plane sends the policy (which sites, which classes, warn or
  block); the guard reports only counts and classes back, never the text.
- **Browser extension (Manifest V3)**, distributed through browser stores.

## Status

Not built yet: it starts after core task T72. Whether it stays public or moves to Enterprise is decided in an ADR
in the core before any code lands.

---
<sub>Ideolect · Securenetes</sub>
