<!-- Ideolect · Pencore | pencore-guard | SPDX-License-Identifier: Apache-2.0 | (c) 2026 Mahammadali Palsaniya (Ideolect) -->
# The browser guard

Pencore Guard is a least-permission Manifest V3 extension. It shows a person what sensitive classes a
paste contains. It never stops, rewrites or cancels a paste: the founder's 2026-12-27 answer is showing
only. Recognisers run in the browser as the core's Go engine compiled to WebAssembly; the extension has no
runtime npm dependency and no remote code.

## Build and load

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm run build
```

The loadable extension is `extension/dist`. The development-only esbuild step bundles each entry point
into a classic script because Chromium does not load content scripts as ES modules; the bundles contain
no remote code and no npm runtime dependency. In Chromium, open `chrome://extensions`, enable Developer
mode, choose "Load unpacked", and select that directory. No account, token or plane is needed for the
default local policy.

## Permissions

`extension/manifest.json` requests no `permissions` and no `host_permissions`. Its content script matches
ordinary web pages, listens with passive `paste` and `drop` listeners, and only reads the text after the
browser has accepted it. It does not request clipboard, tabs, storage, cookies or webRequest access.

## Recognisers

The compiled engine is `extension/recognisers/pencore-guard.wasm`. Its provenance is
`recognisers/PROVENANCE.env`; verify it with:

```sh
bash tools/check-recogniser.sh
```

To rebuild from a checkout of the private core, set `PENCORE_CORE_DIR` and run
`bash tools/build-recognisers.sh`. The script checks out the pinned commit and writes only the compiled
artifact and Go's loader. Core source is never copied into this public repository.

The engine accepts one string and returns JSON containing only `class`, `offset`, `length` and
`confidence` bands. `extension/src/recognisers.ts` validates that boundary and refuses malformed results.
The scan is bounded to 1 MiB and 1000 hits.

## Policy from the plane

`GuardService` receives a `PolicySource`. The default is `LocalPolicySource`: all 12 classes, no site
rules. `PlanePolicySource` is the only policy network adapter. It sends one bounded GET to
`<planeBaseURL>/v1/guard/policy` with `credentials: "omit"`, redirects refused, a 5 second timeout and a
64 KiB response cap. It accepts only a version-1 JSON document with known classes and up to 500 exact or
wildcard site rules. The extension page CSP permits connections only to its own origin, HTTPS and
localhost HTTP. `extension/policy-config.json` has an empty `planeBaseURL` by default and may carry an
explicit token when a deployment configures it; no token is hard-coded or logged.

The core's `/v1/guard/policy` route is not present at the pinned core commit, so the live plane route is
waiting on core work. The adapter is covered by a local HTTP test double; no core source or private
endpoint is embedded here. The policy decision is used only to choose what the panel says. There is no
code path that stops a paste.

## Tests

`npm run check` runs `tsc --strict`, eslint, the build, unit tests, compiled-artifact verification and
the mark gate. `npm run test:browser` loads `extension/dist` into a real Chromium with Playwright and
proves the paste is not cancelled, one local panel appears, the service worker returns classes from the
wasm engine, the popup reports showing only, and no request carries the paste marker. The privacy suite
fails on XHR, beacon, WebSocket or EventSource use, on any request body or URL carrying the test paste
marker, on `preventDefault`, on clipboard writes, on storage access and on remote-code primitives.

---
<sub>Ideolect · Pencore</sub>
