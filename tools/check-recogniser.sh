#!/usr/bin/env bash
# Ideolect · Pencore | pencore-guard | SPDX-License-Identifier: Apache-2.0 | (c) 2026 Mahammadali Palsaniya (Ideolect)
# Verify the committed WebAssembly recogniser against the pinned provenance.
# Core source access is only needed when rebuilding; this check runs everywhere.
set -euo pipefail
repo="$(cd "$(dirname "$0")/.." && pwd)"
# shellcheck source=/dev/null
. "$repo/recognisers/PROVENANCE.env"

fail=0
check() {
  local name="$1" actual="$2" expected="$3"
  if [ "$actual" != "$expected" ]; then
    printf 'FAIL: %s: got %s want %s\n' "$name" "$actual" "$expected" >&2
    fail=1
  else
    printf 'PASS: %s = %s\n' "$name" "$actual"
  fi
}

check "wasm sha256" "$(sha256sum "$repo/extension/recognisers/pencore-guard.wasm" | cut -d' ' -f1)" "$WASM_SHA256"
check "wasm loader present" "$(test -s "$repo/extension/recognisers/wasm_exec.js" && echo yes)" "yes"
if grep -Eq 'api[_-]?key|secret|token|BEGIN (RSA|OPENSSH|EC) PRIVATE KEY' "$repo/extension/recognisers/wasm_exec.js"; then
  echo "FAIL: loader contains a secret-shaped word" >&2
  fail=1
else
  echo "PASS: no secret-shaped word in loader"
fi
exit "$fail"
