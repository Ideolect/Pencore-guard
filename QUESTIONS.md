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

---
<sub>Ideolect · Pencore</sub>
