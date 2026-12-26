#!/bin/bash
# Local check: dependency rules + swift build/test in each package.
# Usage: scripts/verify.sh   (from any folder)
set -euo pipefail
cd "$(dirname "$0")/.."

echo "== Regras de arquitetura =="
fail=0
# 1) A feature only depends on Core: no feature manifest points to another feature.
for manifest in Packages/Features/*/Package.swift; do
  if grep -E '\.package\(path:' "$manifest" | grep -v '"../../Core"' >/dev/null; then
    echo "ERROR: $manifest depends on something other than ../../Core"; fail=1
  fi
done
# 2) Core does not depend on features.
if grep -q 'Features' Packages/Core/Package.swift; then echo "ERROR: Core references Features"; fail=1; fi
# 3) domain/application without UI, HTTP or persistence.
forbidden='import (SwiftUI|UIKit|AppKit|SwiftData|MFPNetworking|MFPStorage|MFPDesignSystem)|URLSession'
for dir in Packages/Features/*/Sources/*/Domain Packages/Features/*/Sources/*/Application; do
  if grep -rnE "$forbidden" "$dir"; then echo "ERROR: forbidden import in $dir"; fail=1; fi
done
# 4) Adaptadores simulados e dublês só nos produtos *Fakes e no MFPTesting, que só os testes ligam (ADR-0051, ADR-0067):
#    nenhum Fake*, InMemorySession*, Recording* ou Sample* nas fontes principais dos pacotes nem no target MyFamilyPal (Dev e Prod).
if grep -rnE '(struct|class|actor|enum) (Fake[A-Za-z]*|InMemorySession[A-Za-z]*|Recording[A-Za-z]*|Sample[A-Za-z]*)\b' Packages/Core/Sources Packages/Features/*/Sources MyFamilyPal \
    | grep -vE '/Sources/([A-Za-z]+Fakes|MFPTesting)/'; then
  echo "ERRO: adaptador simulado fora de um produto *Fakes"; fail=1
fi
# 5) Nenhuma fonte principal nem o target MyFamilyPal importa um produto *Fakes; só MyFamilyPalMock e os testes.
if grep -rnE '^import MFP[A-Za-z]*Fakes' Packages/Core/Sources Packages/Features/*/Sources MyFamilyPal | grep -vE '/Sources/[A-Za-z]+Fakes/'; then
  echo "ERRO: import de *Fakes fora de MyFamilyPalMock, dos testes ou de outro *Fakes"; fail=1
fi
# 6) O target MyFamilyPal (Dev e Prod) não liga nenhum produto *Fakes no project.yml (ADR-0067).
if awk '/^  MyFamilyPal:/{t=1;next} /^  [A-Za-z]/{t=0} t' project.yml | grep -nE 'product: MFP[A-Za-z]*Fakes'; then
  echo "ERRO: o target MyFamilyPal liga um produto *Fakes"; fail=1
fi
[ "$fail" -eq 0 ] || exit 1
echo "OK"

# Every package is built and tested before the script fails, so one run shows all that is broken.
failed=""
for pkg in Packages/Core Packages/Features/*; do
  # A feature that has only generated sources so far is not a package yet.
  if [ ! -f "$pkg/Package.swift" ]; then echo "== $pkg: skipped, no Package.swift =="; continue; fi
  echo "== $pkg: build =="
  if ! swift build --package-path "$pkg" 2>&1 | tail -3; then
    echo "ERROR: build of $pkg failed"; failed="$failed $pkg"; continue
  fi
  echo "== $pkg: test =="
  set +e
  swift test --package-path "$pkg" 2>&1 | grep -E "Test run|error:|failed"
  status=${PIPESTATUS[0]}
  set -e
  if [ "$status" -ne 0 ]; then echo "ERROR: tests of $pkg failed"; failed="$failed $pkg"; fi
done
if [ -n "$failed" ]; then echo "ERROR: failed packages:$failed"; exit 1; fi
