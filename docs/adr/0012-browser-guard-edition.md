<!-- Ideolect · Pencore | pencore-guard | SPDX-License-Identifier: Apache-2.0 | (c) 2026 Mahammadali Palsaniya (Ideolect) -->
# 0012: The browser guard's edition

- Status: Accepted (2026-12-27)
- Decider: the founder

## Context

The guard checks text where a person types or pastes it. Its recognisers must be the core's own recognisers
compiled to WebAssembly, and the text must stay in the browser: only classes and counts may be reported
(`docs/PRIVACY.md`). The shell is a TypeScript strict Manifest V3 extension (ADR 0005).

GUARD.1 requires the edition to be decided in the core before code. The master roadmap's repository table
lists `Pencore-guard` as public and local only, while the same roadmap leaves the guard's edition open.
The core's ADR index has no 0012, and neither an accepted edition decision nor this lane's written
TypeScript yes is recorded in this repository. This file is the proposal, not the decision.

## Decision

Proposed: the browser guard stays in the public `Ideolect/Pencore-guard` repository. It ships as a
least-permission Manifest V3 extension whose recognisers are the core's Go implementation compiled to
WebAssembly. It reads site and class policy from the plane over `/v1`, shows the person what a paste
contains, and reports only class, count and approved or blocked site. Enterprise does not receive a
second copy of the extension or a different set of recognisers.

The extension does not stop a paste. It shows the finding and the company's policy; the founder's
section-14 answer of 2026-12-27 is showing only, so the stop-or-warn question is closed for this build.

The founder accepted this ADR on 2026-12-27 and recorded both yeses in `ANSWERS.md`: the guard stays in
this public repository, and TypeScript strict is approved for this lane under ADR 0005. The core's copy
of ADR 0012 follows in a later core pull request; it does not block this repository. This accepted copy
is the edition decision for the public guard.

## Consequences

- One public implementation keeps the browser answer equal to `pencore classify`, with no private fork.
- The public repository carries the privacy promise, the extension and its tests. The core still owns
  the recogniser source and receives its accepted copy of this ADR in a later core pull request.
- The first TypeScript change brings the ADR0005.3 gate in the same pull request: `tsc --strict`, eslint
  and unit tests. The privacy suite must fail on any network request that carries input text.
- The extension ships with a compiled WebAssembly recogniser artifact built from a pinned core commit.
  Core Go source is never copied into this public repository.
- Paste handling is showing only; no code path cancels, rewrites or blocks a paste.

## Alternatives considered

- **Enterprise only.** Rejected by the founder on 2026-12-27: the browser guard's privacy promise and
  shared recognisers stay in one public implementation, as the master roadmap already lists
  `Pencore-guard` as public.
- **Two editions with different recognisers.** Rejected: the browser and the core could disagree about
the same text, which breaks the one-answer rule.
- **A browser-only recogniser implementation.** Rejected: it would drift from the core and would need a
second test corpus; ADR 0005 assigns shared recognisers to Go compiled to WebAssembly.
- **Block the paste now.** Rejected: the founder's 2026-12-27 answer is showing only, so the guard
  displays classes, counts and the company's policy and never stops a paste.

---
<sub>Ideolect · Pencore</sub>
