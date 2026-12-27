<!-- Ideolect · Pencore | pencore-guard | SPDX-License-Identifier: Apache-2.0 | (c) 2026 Mahammadali Palsaniya (Ideolect) -->
<!-- owner answer 2026-12-27 -->
## Owner, 2026-12-27

Both yeses are given by the founder on 2026-12-27:
1. GUARD.1: the browser guard stays OPEN, in the public repository Ideolect/Pencore-guard. ADR 0012 is accepted.
   Set its status to "Accepted (2026-12-27)" in this repository. The core's copy follows in a later core PR and
   does not block you; do not touch the core.
2. TypeScript: yes for this repository, as ADR 0005 names it. The gate (tsc --strict, eslint, unit tests) lands
   in the same PR as the first TypeScript. Development-only npm tools are allowed for that gate: exact versions,
   a committed lock file, no runtime dependency in the extension.
3. Paste behaviour: showing only. The extension warns and never stops a paste.
Build ADR0005.3 and GUARD.2 to GUARD.5 in order, one commit each, on agent/152-GUARD and its PR 7. The core
repository is private: put no core source in this public repository. If a step needs core code that is not
public, build it behind an interface, list it in the PR as waiting and go on. Record these answers in
QUESTIONS.md as answered, before you finish. Never push to main.
