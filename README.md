<!-- Ideolect · Securenetes | securenetes-guard | SPDX-License-Identifier: Apache-2.0 | (c) 2026 Mahammadali Palsaniya (Ideolect) -->
<div align="center">

# securenetes-guard

**A browser guard that stops Aadhaar, PAN, UPI ids, keys and customer records from leaving through AI tools and unapproved sites, and never sends the text anywhere.**

[![check](https://github.com/Ideolect/securenetes-guard/actions/workflows/check.yml/badge.svg)](https://github.com/Ideolect/securenetes-guard/actions/workflows/check.yml)
[![Licence: Apache-2.0](https://img.shields.io/badge/licence-Apache--2.0-5fd0b4)](LICENSE)
[![Language: TypeScript + Go→Wasm](https://img.shields.io/badge/language-TypeScript_+_Go→Wasm-0b7a65)](#-language-locked)
[![Privacy: local only](https://img.shields.io/badge/privacy-local_only-07090a)](docs/PRIVACY.md)

**[Why](#-why-this-repository-exists)** · **[Where it sits](#-where-it-sits-in-the-nine-repositories)** · **[Design](#-design-what-makes-it-elite)** · **[Build and check](#-build-and-check)** · **[For agents](#-for-ai-agents-and-contributors)** · **[Status](#-status)**

</div>

> [!TIP]
> **SOLUTION:** most data leaves a company through a person pasting it into a chat box. The guard checks the text in
> the browser, before it is sent, and warns or blocks by company policy. Only counts and classes are reported.

## 🎯 Why this repository exists

Securenetes finds where sensitive data lives in the infrastructure (core tasks T71 to T74). People are the other half:
the guard closes the path from a screen to an AI tool or an unapproved website, with the **same recognisers** as the
core, so the dashboard and the guard always agree on what is sensitive.

```mermaid
flowchart LR
  U["person types or pastes"] --> R["recognisers in the browser<br/>(same classes as core T72, as WebAssembly)"]
  R -->|"match"| D{"company policy"}
  D -->|"warn"| W["warning, person decides"]
  D -->|"block"| B["blocked, reason shown"]
  R -. "counts + classes only" .-> P["company's Securenetes plane<br/>(/v1 API, T05)"]
  P -. "policy: sites, classes, warn/block" .-> D
```

## 🌐 Where it sits in the nine repositories

```mermaid
flowchart LR
  subgraph pub["Public"]
    CORE["<b>Securenetes</b> (core)<br/>one static Go binary · Apache-2.0"]
    PACKS["securenetes-packs<br/>YAML adapters + intel"]
    BENCH["securenetes-bench<br/>targets + answer keys"]
    SIEM["securenetes-siem<br/>KQL · SPL · EQL content"]
    GUARD["securenetes-guard<br/>browser data guard"]
    GH[".github<br/>org profile + policies"]
  end
  subgraph int["Internal"]
    ENT["securenetes-enterprise<br/>hosted server · Go"]
    OPS["securenetes-ops<br/>deploy config + runbooks"]
    STRAT["Ideolect-Starategy<br/>roadmap + handoff"]
  end
  PACKS -->|"loaded through the core's gates in CI"| CORE
  CORE -->|"CI pins a bench commit · N3 scores it"| BENCH
  CORE -->|"OCSF events · T46"| SIEM
  CORE -->|"recognisers as Wasm · policy over /v1"| GUARD
  ENT -->|"imports pkg/ at a pinned commit"| CORE
  OPS -->|"installs released binaries by checksum"| ENT
  STRAT -.->|"tasks · ADR proposals"| CORE
  GH -.->|"defaults for every repository"| CORE
  style GUARD stroke-width:4px
```

| Repository | Holds | Contract with the core |
|---|---|---|
| [**Securenetes**](https://github.com/Ideolect/Securenetes) | the binary, the loop, built-in packs, intel, `pkg/` | — |
| [securenetes-packs](https://github.com/Ideolect/securenetes-packs) | YAML tools, techniques, heals, adapters | CI builds the core and loads every pack through its gate |
| [securenetes-bench](https://github.com/Ideolect/securenetes-bench) | targets and proven answer keys | the core's CI pins a bench commit (N3) |
| [securenetes-siem](https://github.com/Ideolect/securenetes-siem) | Sentinel, Splunk, Elastic content | reads only the OCSF fields the core emits (T46) |
| **securenetes-guard** (this) | browser data guard, local only | recognisers from the core (T72); policy over `/v1` (T05) |
| [.github](https://github.com/Ideolect/.github) | org profile, security policy, templates | all repositories |
| securenetes-enterprise · securenetes-ops · Ideolect-Starategy | internal: hosted server, deploy config, strategy | see the core's [`docs/REPOS.md`](https://github.com/Ideolect/Securenetes/blob/main/docs/REPOS.md) |

## 🏅 Design (what makes it elite)

1. **The text never leaves the machine.** Recognisers run locally; the plane receives counts and classes only. This
   is a hard rule, checked by tests that fail on any network call carrying input text
   ([`docs/PRIVACY.md`](docs/PRIVACY.md)).
2. **India-first classes, done properly**: Aadhaar with its Verhoeff check, PAN structure, GSTIN with its check
   character, UPI ids, IFSC, Indian phone numbers, plus API keys and tokens. A checksum, not a regex guess, so false
   alarms stay rare.
3. **One source of truth.** Classes and their tests come from the core (T72), compiled to WebAssembly, never a second
   copy here.
4. **Manifest V3, least permissions**, distributed through the browser stores; policy is pushed by the company's
   plane, not set by hand on each machine.

## 📁 Layout

| Path | What it holds |
|---|---|
| [`docs/PRIVACY.md`](docs/PRIVACY.md) | the privacy promise; it wins over every feature |
| `tools/check-mark.sh` | CI: every file carries the Ideolect mark |

## 🔒 Language (locked)

Per core [ADR 0005](https://github.com/Ideolect/Securenetes/blob/main/docs/adr/0005-language-per-job.md):
**TypeScript (strict)** for the Manifest V3 extension shell, and **Go compiled to WebAssembly** for the data
recognisers, which are the same Go code as the core's (T72), so both give the same answer. The TypeScript CI gate
(`tsc --strict`, eslint, unit tests) lands in the same pull request as the first TypeScript file.

## 🧪 Build and check

```sh
bash tools/check-mark.sh       # every file carries the Ideolect mark (the only CI job today; exits 0 on main)
```

## 🤖 For AI agents and contributors

1. Read the core's [`CLAUDE.md`](https://github.com/Ideolect/Securenetes/blob/main/CLAUDE.md) and
   [`docs/adr/`](https://github.com/Ideolect/Securenetes/tree/main/docs/adr), then [`CLAUDE.md`](CLAUDE.md) and
   [`docs/PRIVACY.md`](docs/PRIVACY.md) here. The privacy promise wins over every feature.
2. Whether the guard stays public or moves to the Enterprise edition is decided by an ADR in the core **before any
   code lands here**.

## 📊 Status

| Part | State |
|---|---|
| Design, privacy promise, CI (mark) | Built |
| Edition ADR (open or Enterprise) | NOT DECIDED |
| Recognisers in the core (T72) and their WebAssembly build | NOT BUILT |
| Extension code | NOT BUILT: starts after T72 and the edition ADR |

---
<sub>Ideolect · Securenetes</sub>
