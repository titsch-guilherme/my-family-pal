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
# 4) Adaptadores simulados só nos produtos *Fakes e no MFPTesting, que só os testes ligam (ADR-0051): nenhum Fake*/InMemorySessionProvider nas fontes
#    principais dos pacotes nem no target MyFamilyPal (Dev e Prod). Treinos e Objetivos saem na fase 2 (módulo 03).
pending='Packages/Features/(Workouts|Goals)/'
if grep -rnE '(struct|class|actor) (Fake[A-Za-z]*|InMemorySessionProvider)\b' Packages/Core/Sources Packages/Features/*/Sources MyFamilyPal \
    | grep -vE '/Sources/([A-Za-z]+Fakes|MFPTesting)/' | grep -vE "$pending"; then
  echo "ERRO: adaptador simulado fora de um produto *Fakes"; fail=1
fi
# 5) Nenhuma fonte principal nem o target MyFamilyPal importa um produto *Fakes; só MyFamilyPalMock e os testes.
if grep -rnE '^import MFP[A-Za-z]*Fakes' Packages/Core/Sources Packages/Features/*/Sources MyFamilyPal | grep -vE '/Sources/[A-Za-z]+Fakes/'; then
  echo "ERRO: import de *Fakes fora de MyFamilyPalMock, dos testes ou de outro *Fakes"; fail=1
fi
[ "$fail" -eq 0 ] || exit 1
echo "OK"

for pkg in Packages/Core Packages/Features/*; do
  echo "== $pkg: build =="
  swift build --package-path "$pkg" 2>&1 | tail -3
  echo "== $pkg: test =="
  swift test --package-path "$pkg" 2>&1 | grep -E "Test run|error:|failed" || true
done
