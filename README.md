<!-- Ideolect · Securenetes | securenetes-guard | SPDX-License-Identifier: Apache-2.0 | (c) 2026 Mahammadali Palsaniya (Ideolect) -->
<div align="center">

# Pencore Guard

**The quietest breach is a paste. The guard is designed to stop it in the browser, and the text never leaves the machine.**

[![check](https://github.com/Ideolect/securenetes-guard/actions/workflows/check.yml/badge.svg)](https://github.com/Ideolect/securenetes-guard/actions/workflows/check.yml)
[![Licence: Apache-2.0](https://img.shields.io/badge/licence-Apache--2.0-5fd0b4)](LICENSE)
[![Built in: TypeScript](https://img.shields.io/badge/built_in-TypeScript-0b7a65)](#built-as)
[![Platform: Pencore](https://img.shields.io/badge/platform-Pencore-07090a)](https://github.com/Ideolect/Securenetes)

</div>

> [!TIP]
> **SOLUTION:** check the text where it is typed, before it is sent. Warn or block by company policy, and report only
> classes and counts.

[Pencore](https://github.com/Ideolect/Securenetes) is one cyber security platform against every attack. It finds sensitive data across servers, clouds
and code. People are the other half: one customer list pasted into a chat box undoes all of it.

> [!NOTE]
> Pencore is the new name of Securenetes. Repositories, commands and environment variables are still called
> `securenetes`, so everything below works exactly as written.

This repository holds the design and the privacy promise the extension is built to. The extension code is **not in this
repository yet**; the recognisers it uses already run in the core (`securenetes classify`).

## How it works

```mermaid
flowchart LR
  U["a person types or pastes"] --> R["recognisers in the browser<br/>the same as the platform's"]
  R -->|"match"| D{"company policy"}
  D -->|"warn"| W["the person decides"]
  D -->|"block"| B["blocked, with the reason"]
  R -. "classes and counts only" .-> P["the company's Pencore"]
  P -. "policy" .-> D
```

## The design

1. **The text never leaves the machine.** Not to us, not to the company, not to a log. The promise is written in
   [`docs/PRIVACY.md`](docs/PRIVACY.md) and it wins over every feature.
2. **A checksum, not a guess.** Aadhaar by Verhoeff, GSTIN by its check character, cards by Luhn, IBAN by its own
   check; PAN, UPI and IFSC by structure. Few false alarms, so people do not learn to click past it.
3. **One source of truth.** The recognisers are the core's own, compiled to WebAssembly. The scan and the guard can
   never disagree.
4. **The fewest permissions.** Manifest V3, with policy pushed by the company.

## Check it

```sh
bash tools/check-mark.sh       # every file carries the Ideolect mark (CI)
```

## Built as

TypeScript in strict mode for the extension, with the core's Go recognisers as WebAssembly.

## For build agents

- If a feature needs the text to leave the browser, the feature is wrong.
- Extension code arrives with its own gate in the same pull request: `tsc --strict`, eslint, unit tests, and a test
  that fails on any network call carrying input text.
- Read the core's [`CLAUDE.md`](https://github.com/Ideolect/Securenetes/blob/main/CLAUDE.md), then [`CLAUDE.md`](CLAUDE.md) and
  [`docs/PRIVACY.md`](docs/PRIVACY.md) here.

## Licence and contact

Apache License 2.0: [LICENSE](LICENSE). Part of [Pencore](https://github.com/Ideolect/Securenetes) by
[Ideolect](https://github.com/Ideolect) · [mhdali@storive.in](mailto:mhdali@storive.in)

---
<sub>Ideolect · Securenetes</sub>
