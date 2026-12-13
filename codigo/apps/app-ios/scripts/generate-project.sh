#!/bin/bash
# Generates MyFamilyPal.xcodeproj from project.yml. XcodeGen 2.49+ (GitHub binary; do not use brew).
# Usage: XCODEGEN=/path/to/xcodegen scripts/generate-project.sh   (or xcodegen on the PATH)
set -euo pipefail
cd "$(dirname "$0")/.."
"${XCODEGEN:-xcodegen}" generate --spec project.yml
