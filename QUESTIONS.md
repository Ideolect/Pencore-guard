<!-- Ideolect · Pencore | pencore-guard | SPDX-License-Identifier: Apache-2.0 | (c) 2026 Mahammadali Palsaniya (Ideolect) -->
# Questions for the founder

**SOLUTION:** GUARD.1 is written as a Proposed ADR and the build is stopped. Two written yeses are needed
before any extension code can land: the guard's edition (open or Enterprise) and TypeScript for this lane.

## 1. GUARD.1 · open or Enterprise

May the browser guard remain in the public `Ideolect/Pencore-guard` repository as proposed in
[`docs/adr/0012-browser-guard-edition.md`](docs/adr/0012-browser-guard-edition.md), or must it move to
Pencore Enterprise?

The proposal is public, with one shared recogniser implementation. It is not accepted and no code has
been written. The accepted edition ADR belongs in the core's `docs/adr/` as ADR 0012 before GUARD.2 to
GUARD.5 start. This lane owns only `Pencore-guard`, so the proposal is recorded here for the founder and
the core to decide.

## 2. TypeScript written yes for this lane (ADR 0005)

Do you give the written yes for a TypeScript strict Manifest V3 extension in this repository, with
`tsc --strict`, eslint and unit tests landing in the same pull request as the first TypeScript
(ADR0005.3)?

The core's accepted ADR 0005 language table names TypeScript for the browser extension. What is not in
this repository is the founder's lane-specific written yes that BRIEF.md requires before the build. Please
record that yes here, or point to the written approval that covers this pull request.

## 3. Stopping a paste

No code will stop a paste. The build will show the person the classes and counts and the company's
policy only. The separate master-section-14 decision on whether company policy may stop a paste stays
open and is not needed for this stopped state.

## What was run

Only the ADR proposal and this question file were added. `bash tools/check-mark.sh` is the repository's
existing gate; its real output is in the pull request. There is no Go module, TypeScript source or test
suite in this repository yet, so the Go gates and the ADR0005.3 TypeScript gates are NOT RUN.

## Resume condition

Record both yeses in this repository and accept ADR 0012 in the core. Then build GUARD.2 to GUARD.5 in
order, one commit per step, with showing only as the paste behaviour.

## Re-checked 2026-12-26 (brief 152-GUARD)

The stop condition still holds. No extension code was added.

- This repository's `origin/main` is `3b687feceb33ed0945835b973cded2502ed08a60`; its ADR 0012 still says
  `Status: Proposed (2026-12-25)`, and no owner answer for GUARD.1 or this lane's TypeScript yes is recorded
  here.
- Core `main` is still `21873b00a5836cd48830cf102d29eb046368e84c`, the commit the brief names. Its
  `docs/adr/` index contains 0001 to 0011 only: there is no accepted ADR 0012.
- Core ADR 0005 is Accepted and names TypeScript for the browser extension. That is not the founder's
  lane-specific written yes required by section 3 of this brief. No such yes was found in core `main`.
- `bash tools/check-mark.sh` passed: `PASS: every tracked file carries the mark` (exit 0). `git diff --check`
  passed with no output (exit 0).
- The Go gates are NOT RUN: there is no `go.mod`, `cmd/`, `internal/` or `pkg/` in this repository. The
  TypeScript gate, eslint, unit tests and privacy tests are NOT RUN: no extension or toolchain may land
  before both yeses.

---
<sub>Ideolect · Pencore</sub>
