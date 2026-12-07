#!/bin/bash
# Verificação local: regras de dependência + swift build/test em cada pacote.
# Uso: scripts/verify.sh   (a partir de qualquer pasta)
set -euo pipefail
cd "$(dirname "$0")/.."

echo "== Regras de arquitetura =="
fail=0
# 1) Feature só depende de Core: nenhum manifest de feature aponta para outra feature.
for manifest in Packages/Features/*/Package.swift; do
  if grep -E '\.package\(path:' "$manifest" | grep -v '"../../Core"' >/dev/null; then
    echo "ERRO: $manifest depende de algo além de ../../Core"; fail=1
  fi
done
# 2) Core não depende de features.
if grep -q 'Features' Packages/Core/Package.swift; then echo "ERRO: Core referencia Features"; fail=1; fi
# 3) domain/application sem UI, HTTP ou persistência.
forbidden='import (SwiftUI|UIKit|AppKit|SwiftData|MFPNetworking|MFPStorage|MFPDesignSystem)|URLSession'
for dir in Packages/Features/*/Sources/*/Domain Packages/Features/*/Sources/*/Application; do
  if grep -rnE "$forbidden" "$dir"; then echo "ERRO: import proibido em $dir"; fail=1; fi
done
[ "$fail" -eq 0 ] || exit 1
echo "OK"

for pkg in Packages/Core Packages/Features/*; do
  echo "== $pkg: build =="
  swift build --package-path "$pkg" 2>&1 | tail -3
  echo "== $pkg: test =="
  swift test --package-path "$pkg" 2>&1 | grep -E "Test run|error:|failed" || true
done
