<!-- Ideolect · Pencore | pencore-guard | SPDX-License-Identifier: Apache-2.0 | (c) 2026 Mahammadali Palsaniya (Ideolect) -->
# 0012: The browser guard's edition

- Status: Proposed (2026-12-25)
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

The extension does not stop a paste in this proposal. It shows the finding and the company's policy;
whether policy may ever stop a paste remains the founder's separate open decision (master section 14).

This decision takes effect only when the founder accepts it and the accepted ADR is recorded in the
core. Until then there is no extension code, no TypeScript toolchain and no policy client in this
repository.

## Consequences

- One public implementation keeps the browser answer equal to `pencore classify`, with no private fork.
- The public repository carries the privacy promise, the extension and its tests; the core still owns
the recogniser source and the edition ADR.
- The first TypeScript change must bring the ADR0005.3 gate in the same pull request: `tsc --strict`,
eslint and unit tests. The privacy suite must fail on any network request that carries input text.
- If the founder chooses Enterprise instead, this ADR must be replaced or superseded before code is
written, and the owned paths and distribution model must be named again.
- NOT RUN: no extension, WebAssembly adapter, policy client, TypeScript gate or privacy test exists yet.

## Alternatives considered

- **Enterprise only.** Rejected in this proposal: the browser guard's privacy promise and shared
  recognisers benefit from one public implementation, and the master roadmap already lists
  `Pencore-guard` as public. The founder may choose this instead when deciding GUARD.1.
- **Two editions with different recognisers.** Rejected: the browser and the core could disagree about
the same text, which breaks the one-answer rule.
- **A browser-only recogniser implementation.** Rejected: it would drift from the core and would need a
second test corpus; ADR 0005 assigns shared recognisers to Go compiled to WebAssembly.
- **Block the paste now.** Rejected for this build: the founder's stop-or-warn decision is open, so the
safe default is showing only.

---
<sub>Ideolect · Pencore</sub>
