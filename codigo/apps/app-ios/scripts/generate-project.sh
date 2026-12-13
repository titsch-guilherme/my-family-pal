#!/bin/bash
# Generates MyFamilyPal.xcodeproj from project.yml. XcodeGen 2.49+ (GitHub binary; do not use brew).
# Usage: XCODEGEN=/path/to/xcodegen scripts/generate-project.sh   (or xcodegen on the PATH)
# Local signing with a free Apple ID (Personal Team, DEC-200): MFP_DEVELOPMENT_TEAM=<team id> scripts/generate-project.sh
# includes project.personal-team.yml (automatic signing, no Associated Domains). Without it the project is the CI's.
set -euo pipefail
cd "$(dirname "$0")/.."
if [ -n "${MFP_DEVELOPMENT_TEAM:-}" ]; then
  export MFP_PERSONAL_TEAM=YES
  echo "Personal Team ${MFP_DEVELOPMENT_TEAM}: automatic signing, no Associated Domains (project.personal-team.yml)."
else
  export MFP_PERSONAL_TEAM=NO
fi
"${XCODEGEN:-xcodegen}" generate --spec project.yml
