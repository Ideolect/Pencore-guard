#!/usr/bin/env bash
# Ideolect · Pencore | pencore-guard | SPDX-License-Identifier: Apache-2.0 | (c) 2026 Mahammadali Palsaniya (Ideolect)
# Rebuild the committed browser recogniser from the pinned private core checkout.
# Requires: go, and read access to Ideolect/Pencore. Writes only the compiled
# artifact and the Go loader. No core source is copied into this repository.
set -euo pipefail

repo="$(cd "$(dirname "$0")/.." && pwd)"
# shellcheck source=/dev/null
. "$repo/recognisers/PROVENANCE.env"

core="${PENCORE_CORE_DIR:-${TMPDIR:-/tmp}/pencore-core-ref}"
if [ ! -d "$core/.git" ]; then
  git clone --quiet https://github.com/Ideolect/Pencore.git "$core"
fi
git -C "$core" fetch --quiet origin "$CORE_COMMIT"
git -C "$core" checkout --quiet "$CORE_COMMIT"

work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT
cp "$core/go.mod" "$core/go.sum" "$work/"
ln -s "$core/internal" "$work/internal"
mkdir -p "$work/cmd/guardwasm"
cp "$repo/recognisers/wasm/main.go" "$work/cmd/guardwasm/main.go"
(
  cd "$work"
  GOOS="$GOOS" GOARCH="$GOARCH" CGO_ENABLED=0 go build -trimpath -ldflags='-s -w' \
    -o "$repo/extension/recognisers/pencore-guard.wasm" ./cmd/guardwasm
)
{
  printf '%s\n' '# Ideolect · Pencore | pencore-guard | SPDX-License-Identifier: Apache-2.0 | (c) 2026 Mahammadali Palsaniya (Ideolect)'
  cat "$(go env GOROOT)/lib/wasm/wasm_exec.js"
} > "$repo/extension/recognisers/wasm_exec.js"
chmod 0644 "$repo/extension/recognisers/pencore-guard.wasm" "$repo/extension/recognisers/wasm_exec.js"

digest="$(git -C "$core" ls-files "$CORE_PACKAGE" | sort | (cd "$core" && xargs sha256sum) | sha256sum | cut -d' ' -f1)"
printf 'core commit: %s\n' "$(git -C "$core" rev-parse HEAD)"
printf 'core package file digest: %s\n' "$digest"
printf 'wasm sha256: %s\n' "$(sha256sum "$repo/extension/recognisers/pencore-guard.wasm" | cut -d' ' -f1)"
