<!-- Ideolect · Securenetes | securenetes-guard | SPDX-License-Identifier: Apache-2.0 | (c) 2026 Mahammadali Palsaniya (Ideolect) -->
<div align="center">

# securenetes-guard

**A browser guard that stops Aadhaar, PAN, UPI ids, keys and customer records from leaving through AI tools and unapproved sites, and never sends the text anywhere.**

[![check](https://github.com/Ideolect/securenetes-guard/actions/workflows/check.yml/badge.svg)](https://github.com/Ideolect/securenetes-guard/actions/workflows/check.yml)
[![Licence: Apache-2.0](https://img.shields.io/badge/licence-Apache--2.0-5fd0b4)](LICENSE)
[![Privacy: local only](https://img.shields.io/badge/privacy-local_only-0b7a65)](docs/PRIVACY.md)

</div>

> **SOLUTION:** most data leaves a company through a person pasting it into a chat box. The guard checks the text in
> the browser, before it is sent, and warns or blocks by company policy. Only counts and classes are reported.

## Why this repository exists

Securenetes finds where sensitive data lives in the infrastructure (core tasks T71–T74). People are the other half:
the guard closes the path from a screen to an AI tool or an unapproved website, with the **same recognisers** as the
core, so the dashboard and the guard always agree on what is sensitive.

```mermaid
flowchart LR
  U["person types or pastes"] --> R["recognisers in the browser<br/>(same classes as core T72)"]
  R -->|match| D{"company policy"}
  D -->|warn| W["warning, person decides"]
  D -->|block| B["blocked, reason shown"]
  R -. counts + classes only .-> P["company's Securenetes plane<br/>(/v1 API, T05)"]
  P -. policy: sites, classes, warn/block .-> D
```

## Design (what makes it elite)

1. **The text never leaves the machine.** Recognisers run locally; the plane receives counts and classes only. This
   is a hard rule, checked by tests that fail on any network call carrying input text.
2. **India-first classes, done properly**: Aadhaar with Verhoeff check, PAN structure, GSTIN with its check
   character, UPI ids, IFSC, Indian phone numbers, plus API keys and tokens. A checksum, not a regex guess, so false
   alarms stay rare.
3. **One source of truth.** Classes and their tests come from the core (T72), not a second copy here.
4. **Manifest V3 extension**, least permissions, distributed through the browser stores; policy is pushed by the
   company's plane, not set by hand on each machine.

## Build and check

```sh
bash tools/check-mark.sh       # every file carries the Ideolect mark (CI)
```

## For AI agents and contributors

- Read the core's `CLAUDE.md` and `docs/adr/`, then [`docs/PRIVACY.md`](docs/PRIVACY.md). The privacy promise wins
  over every feature.
- Whether the guard stays public or moves to the Enterprise edition is decided by an ADR in the core **before any
  code lands here**.

## Status

| Part | State |
|---|---|
| Design, privacy promise, CI (mark) | Built |
| Extension code | NOT BUILT: starts after core task T72 and its ADR |

---
<sub>Ideolect · Securenetes</sub>
