<!-- Ideolect · Securenetes | securenetes-guard | SPDX-License-Identifier: Apache-2.0 | (c) 2026 Mahammadali Palsaniya (Ideolect) -->
<div align="center">

# securenetes-guard

**A browser guard that stops Aadhaar, PAN, UPI ids, keys and customer records from leaving through AI tools and unapproved sites, and never sends the text anywhere.**

[![check](https://github.com/Ideolect/securenetes-guard/actions/workflows/check.yml/badge.svg)](https://github.com/Ideolect/securenetes-guard/actions/workflows/check.yml)
[![Licence: Apache-2.0](https://img.shields.io/badge/licence-Apache--2.0-5fd0b4)](LICENSE)
[![Language: TypeScript](https://img.shields.io/badge/language-TypeScript-0b7a65)](#built-as)
[![Privacy: local only](https://img.shields.io/badge/privacy-local_only-07090a)](docs/PRIVACY.md)

</div>

> [!TIP]
> **SOLUTION:** most data leaves a company through a person pasting it into a chat box. The guard checks the text in
> the browser, before it is sent, and warns or blocks by company policy. Only counts and classes are reported.

Securenetes is one product built to face every attack, including the quietest one: a person pasting sensitive data
into the wrong place. The guard is the part of Securenetes that sits in the browser, with the same data recognisers
the infrastructure scan uses.

## Why it exists

Securenetes finds where sensitive data lives in the infrastructure. People are the other half: the guard closes the
path from a screen to an AI tool or an unapproved website, using the **same recognisers** as the core, so the
dashboard and the guard always agree on what is sensitive.

## How it works

```mermaid
flowchart LR
  U["person types or pastes"] --> R["recognisers in the browser<br/>same classes as the core"]
  R -->|"match"| D{"company policy"}
  D -->|"warn"| W["warning, the person decides"]
  D -->|"block"| B["blocked, reason shown"]
  R -. "counts + classes only" .-> P["company's Securenetes plane"]
  P -. "policy: sites, classes, warn or block" .-> D
```

## Design

1. **The text never leaves the machine.** Recognisers run locally; the plane receives counts and classes only. Tests
   fail on any network call that carries input text ([`docs/PRIVACY.md`](docs/PRIVACY.md)).
2. **India-first classes, done properly:** Aadhaar with its Verhoeff check, PAN structure, GSTIN with its check
   character, UPI ids, IFSC and Indian phone numbers, plus API keys and tokens. A checksum, not a regex guess, so
   false alarms stay rare.
3. **One source of truth.** The classes and their tests come from the core, compiled to WebAssembly, never a second
   copy here.
4. **Manifest V3 with the fewest permissions**, installed from the browser stores, with policy pushed by the
   company's plane instead of set by hand on each machine.

## Quick start

```sh
bash tools/check-mark.sh       # every file carries the Ideolect mark (CI)
```

Extension code comes with its own CI gate in the same pull request: `tsc --strict`, eslint and unit tests.

## Project layout

| Path | What it holds |
|---|---|
| [`docs/PRIVACY.md`](docs/PRIVACY.md) | the privacy promise; it wins over every feature |
| `tools/check-mark.sh` | CI: every file carries the Ideolect mark |

## Built as

TypeScript in strict mode for the Manifest V3 extension. The data recognisers are the core's own Go code compiled to
WebAssembly, so the guard and the core always give the same answer.

## Contributing

1. Read the core's [`CLAUDE.md`](https://github.com/Ideolect/Securenetes/blob/main/CLAUDE.md), then
   [`CLAUDE.md`](CLAUDE.md) and [`docs/PRIVACY.md`](docs/PRIVACY.md) here. The privacy promise wins over every
   feature.
2. Whether the guard stays public or moves to the Enterprise edition is decided by an ADR in the core before any code
   lands here.

## Licence and contact

Apache License 2.0, see [LICENSE](LICENSE). Part of [Securenetes](https://github.com/Ideolect/Securenetes) by
[Ideolect](https://github.com/Ideolect) · [mhdali@storive.in](mailto:mhdali@storive.in)

---
<sub>Ideolect · Securenetes</sub>
