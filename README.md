<!-- Ideolect · Securenetes | securenetes-guard | SPDX-License-Identifier: Apache-2.0 | (c) 2026 Mahammadali Palsaniya (Ideolect) -->
<div align="center">

# securenetes-guard

**A browser guard that stops Aadhaar, PAN, UPI ids, keys and customer records from leaving through AI tools and unapproved sites, and never sends the text anywhere.**

[![check](https://github.com/Ideolect/securenetes-guard/actions/workflows/check.yml/badge.svg)](https://github.com/Ideolect/securenetes-guard/actions/workflows/check.yml)
[![Licence: Apache-2.0](https://img.shields.io/badge/licence-Apache--2.0-5fd0b4)](LICENSE)
[![Language: TypeScript + Go→Wasm](https://img.shields.io/badge/language-TypeScript_+_Go→Wasm-0b7a65)](#-language-locked)
[![Privacy: local only](https://img.shields.io/badge/privacy-local_only-07090a)](docs/PRIVACY.md)

**[Where it sits](#-where-it-sits-in-the-nine-repositories)** · **[End state](#-end-state-from-the-master-roadmap)** · **[Master plan](#-every-task-the-master-roadmap-gives-this-repository)** · **[Why](#-why-this-repository-exists)** · **[Design](#-design-what-makes-it-elite)** · **[Build and check](#-build-and-check)** · **[For agents](#-for-ai-agents-and-contributors)** · **[Status](#-status)**

</div>

> [!TIP]
> **SOLUTION:** most data leaves a company through a person pasting it into a chat box. The guard checks the text in
> the browser, before it is sent, and warns or blocks by company policy. Only counts and classes are reported.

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

## 🎯 End state (from the master roadmap)

When the plan is done, **the same data recognisers protect the infrastructure and the people**: the core's local,
bounded, India-first classification engine (T72) is compiled to WebAssembly (GUARD.2) and runs inside a strict
TypeScript Manifest V3 extension with least permissions and a warn/block UI (GUARD.3); the company's plane pushes
sites, classes and warn/block policy over `/v1` (GUARD.4); and privacy tests fail on any network call that carries
input text (GUARD.5). Whether the guard is open or Enterprise is decided by an ADR before any code (GUARD.1).

## 📍 Every task the master roadmap gives this repository

From the master roadmap v1.0 (2026-12-20), with each step's real state on `main`. Related core tasks that this repository depends on are listed with it.

<!-- master:begin (generated from the master roadmap v1.0, 2026-12-20; regenerate, do not hand-edit) -->
**2 task groups · 10 steps:** ✅ 0 done · 🟡 0 partly built · ⬜ 10 to do · ⏸️ 0 later · ❓ 0 proposed

Legend: ✅ done on `main` · 🟡 partly built on `main` · ⬜ not started · ⏸️ later, needs the founder's yes first · ❓ proposed, needs the founder's yes. Nothing below 🟡 is shipped.

#### Horizon 2 — Product for paying companies

> Every common infrastructure a startup to a large company runs is covered with proof; the hosted plane is production-grade; data security reaches the depth of the leading data-security platforms, with exposures proven on the mirror instead of only listed.

<details><summary><b>2 task groups</b> · ✅ 0 · 🟡 0 · ⬜ 10 · ⏸️ 0 · ❓ 0</summary>

| ID | Task | Status | Language (locked) | Steps |
|---|---|---|---|---|
| `T72` | Local classification engine: fast, bounded, India-first, no data leaves | To do | Go (also compiled to WebAssembly for the guard) | ⬜ `T72.1` Samplers (read-only, bounded): object storage (first N objects per prefix, first M KiB of each; CSV, JSON, …<br>⬜ `T72.2` Detectors in Go, compiled once, zero-allocation scanning over byte slices (benchmarked, T69 rules): - …<br>⬜ `T72.3` Confidence per observation, and an "ignore" list per tenant.<br>⬜ `T72.4` Eval set: internal/data/testdata/eval/ synthetic files (generated by a Go test helper with a fixed seed; no …<br>⬜ `T72.5` Throughput benchmark: MB/s per core on the eval corpus, in the Done report. |
| `GUARD` | securenetes-guard | To do | TypeScript strict (Manifest V3 extension) + Go compiled to WebAssembly (recognisers) | ⬜ `GUARD.1` Edition ADR (open or Enterprise)<br>⬜ `GUARD.2` Recognisers to WebAssembly<br>⬜ `GUARD.3` Manifest V3 shell in TypeScript<br>⬜ `GUARD.4` Policy from the plane<br>⬜ `GUARD.5` Privacy tests |

</details>

<!-- master:end -->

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

From the founder's language table (the rows that touch this repository; Go is the binary):

| Language | Where | Never |
|---|---|---|
| **TypeScript** | the browser guard | — |
| **Go** | the binary, the `/v1` server, Enterprise, CI gates, the microVM tier | — |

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
