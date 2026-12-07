#!/bin/bash
# Gera MyFamilyPal.xcodeproj a partir de project.yml. XcodeGen 2.49+ (binário do GitHub; não usar brew).
# Uso: XCODEGEN=/caminho/xcodegen scripts/generate-project.sh   (ou xcodegen no PATH)
set -euo pipefail
cd "$(dirname "$0")/.."
"${XCODEGEN:-xcodegen}" generate --spec project.yml
