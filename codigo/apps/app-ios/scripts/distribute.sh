#!/bin/bash
# Builds the Dev or Prod variant for iPhone/iPad, signs it ad hoc with the paid Apple Developer Program team and sends
# it to Firebase App Distribution (group dev-testers or prod-testers) of that environment's Firebase project (DEC-455).
# Runs on the responsible's Mac: store builds are local (ADR-0036, ADR-0044). Before the upload the .ipa passes
# scripts/verificar-sem-mock.ts (ADR-0067); a Prod .ipa must also not carry the test login of ADR-0066.
#
# Usage: MFP_DISTRIBUTION_TEAM=<paid team id> codigo/apps/app-ios/scripts/distribute.sh dev|prod [--no-upload] [notes]
#
# Ad hoc profiles only install on devices registered in the team (developer.apple.com > Devices; up to 100 iPhones and
# 100 iPads a year). Xcode creates and refreshes the profile (-allowProvisioningUpdates) with the Apple ID signed in at
# Xcode > Settings > Accounts. A free Personal Team (DEC-200) cannot sign ad hoc: the script stops.
# Runbook: 07-devops/ci-cd/distribuicao-dos-apps.md, section "iOS".
set -euo pipefail
cd "$(dirname "$0")/.."

env="${1:-}"
shift || true
upload=YES
if [ "${1:-}" = "--no-upload" ]; then upload=NO; shift; fi
notes="${*:-$(git log -1 --format='%h %s')}"

case "$env" in
  dev)  project=my-family-pal-dev; app_id=1:969619362715:ios:5ba4fefa0391d83d75473e; dir=Dev ;;
  prod) project=my-family-pal;     app_id=1:540724368760:ios:7b40e5cdab421fb0bbe48d; dir=Prod ;;
  *) echo "usage: MFP_DISTRIBUTION_TEAM=<team id> $0 dev|prod [--no-upload] [notes]" >&2; exit 2 ;;
esac

team="${MFP_DISTRIBUTION_TEAM:-}"
if [ -z "$team" ]; then
  echo "Set MFP_DISTRIBUTION_TEAM to the team id of the paid Apple Developer Program account." >&2
  exit 2
fi
# A free team signs only development builds for the developer's own devices: no ad hoc, no App Distribution.
free="$(defaults export com.apple.dt.Xcode - 2>/dev/null | MFP_TEAM="$team" python3 -I -c '
import os, plistlib, sys
teams = [t for ts in plistlib.loads(sys.stdin.buffer.read()).get("IDEProvisioningTeamByIdentifier", {}).values() for t in ts]
print("YES" if any(t.get("teamID") == os.environ["MFP_TEAM"] and t.get("isFreeProvisioningTeam") for t in teams) else "NO")
')"
if [ "$free" = "YES" ]; then
  echo "Team $team is a free Personal Team: ad hoc distribution needs the paid Apple Developer Program (EP-23)." >&2
  exit 1
fi

if [ ! -f "Firebase/$dir/GoogleService-Info.plist" ]; then
  ../scripts/firebase-config.sh "$env"
fi

# The regular project (with Associated Domains); MFP_DEVELOPMENT_TEAM would pick the Personal Team overlay.
MFP_DEVELOPMENT_TEAM= scripts/generate-project.sh

out="${MFP_DISTRIBUTION_DIR:-$HOME/projects/.mfp-tools/derived/ios-distribution}/$env"
rm -rf "$out"
mkdir -p "$out"
build="$(date -u +%Y%m%d%H%M)"

xcodebuild -project MyFamilyPal.xcodeproj -scheme "MyFamilyPal-$dir" -destination 'generic/platform=iOS' \
  -archivePath "$out/MyFamilyPal.xcarchive" -allowProvisioningUpdates -quiet \
  DEVELOPMENT_TEAM="$team" CODE_SIGN_STYLE=Automatic CURRENT_PROJECT_VERSION="$build" archive

cat > "$out/ExportOptions.plist" <<PLIST
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>method</key><string>release-testing</string>
  <key>teamID</key><string>$team</string>
  <key>signingStyle</key><string>automatic</string>
  <key>compileBitcode</key><false/>
  <key>thinning</key><string>&lt;none&gt;</string>
</dict>
</plist>
PLIST
xcodebuild -exportArchive -archivePath "$out/MyFamilyPal.xcarchive" -exportOptionsPlist "$out/ExportOptions.plist" \
  -exportPath "$out/export" -allowProvisioningUpdates -quiet
ipa="$(ls "$out"/export/*.ipa)"

# No simulated code in what testers get (ADR-0067).
node ../../infra/scripts/verificar-sem-mock.ts --env "$env" "$ipa"

# Prod never has the test login (ADR-0066, RN-IDF-TESTE-006): the code behind MFP_TEST_SIGN_IN is compiled only in
# the Dev configuration, so its Remote Config key must not be in the Prod binary.
if [ "$env" = prod ]; then
  check="$(mktemp -d)"
  unzip -q "$ipa" -d "$check"
  # grep without -q reads to the end: with pipefail, an early exit would kill `strings` (SIGPIPE) and turn a found
  # toggle into a failed pipeline, so the check would pass.
  if find "$check/Payload" -type f -perm -u+x -exec strings {} + | grep -F auth_password_sign_in_ui_enabled >/dev/null; then
    rm -rf "$check"
    echo "The Prod build carries the test login toggle (auth_password_sign_in_ui_enabled): not distributed." >&2
    exit 1
  fi
  rm -rf "$check"
fi

security cms -D -i "$out/MyFamilyPal.xcarchive/Products/Applications/"*.app/embedded.mobileprovision \
  | plutil -extract ProvisionedDevices raw -o - - 2>/dev/null | sed 's/^/Devices in the profile: /' || true

if [ "$upload" = NO ]; then
  echo "Built $ipa (build $build); not uploaded (--no-upload)."
  exit 0
fi
firebase appdistribution:distribute "$ipa" --project "$project" --app "$app_id" \
  --groups "$env-testers" --release-notes "$notes"
echo "Sent $ipa (build $build) to App Distribution, $project, group $env-testers."
