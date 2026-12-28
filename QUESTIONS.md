<!-- Ideolect · Pencore | pencore-guard | SPDX-License-Identifier: Apache-2.0 | (c) 2026 Mahammadali Palsaniya (Ideolect) -->
# Questions for the founder

**SOLUTION:** Both founder yeses are answered in `ANSWERS.md` (2026-12-27): the guard is open and ADR 0012
is accepted, TypeScript strict is approved, and the extension shows only. GUARD.1 is no longer blocked;
ADR0005.3 and GUARD.2 to GUARD.5 proceed in this pull request.

## 1. GUARD.1 · open or Enterprise — ANSWERED

The founder answered on 2026-12-27: the browser guard stays OPEN in the public
`Ideolect/Pencore-guard` repository. `docs/adr/0012-browser-guard-edition.md` now carries
`Status: Accepted (2026-12-27)`. The core's copy follows in a later core pull request and does not block
this public guard build.

## 2. TypeScript written yes for this lane (ADR 0005) — ANSWERED

The founder gave the written yes on 2026-12-27: TypeScript strict for this repository, exactly as ADR
0005 names it. The gate (`tsc --strict`, eslint, unit tests) lands in this same pull request as the first
TypeScript. Development-only npm tools are pinned to exact versions with a committed lock file; the
extension itself has no runtime npm dependency.

## 3. Stopping a paste — ANSWERED

The founder answered on 2026-12-27: showing only. The extension warns and never stops a paste. GUARD.4
reads site and class policy but never cancels, rewrites or blocks the paste.

## What is waiting on other repositories

- The core's accepted copy of ADR 0012 lands in a later core pull request. The public guard keeps its own
  accepted copy here; no core source is copied into this public repository.
- GUARD.4's live `/v1` policy endpoint is not present on core `main` at the pinned commit. The extension
  uses the narrow `PolicySource` interface with a test double; a plane fetch adapter can be connected
  when the core exposes the route. The default local policy keeps the guard useful without a plane.

## What was run

See the pull request's "Done when → proof" and "Gates" tables for real commands and output. Anything not
run is marked `NOT RUN` there with the exact reason.

---
<sub>Ideolect · Pencore</sub>
