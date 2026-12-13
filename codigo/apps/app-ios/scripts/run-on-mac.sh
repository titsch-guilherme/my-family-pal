#!/bin/bash
# Builds the Dev variant (Cognito and API of dev) as an iPad app for this Apple silicon Mac ("Designed for iPad"),
# signed with the free Apple ID added in Xcode (Personal Team), installs it in ~/Applications and opens it (DEC-200).
# A free team's profile lasts 7 days: run this again when the app stops opening.
# Usage: codigo/apps/app-ios/scripts/run-on-mac.sh            (team found in Xcode; or MFP_DEVELOPMENT_TEAM=<id>)
# Runbook: 07-devops/ci-cd/app-ios-no-mac-com-apple-id-gratuito.md
set -euo pipefail
cd "$(dirname "$0")/.."

if [ -z "${MFP_DEVELOPMENT_TEAM:-}" ]; then
  MFP_DEVELOPMENT_TEAM="$(defaults export com.apple.dt.Xcode - 2>/dev/null | python3 -I -c '
import plistlib, sys
teams = [t for ts in plistlib.loads(sys.stdin.buffer.read()).get("IDEProvisioningTeamByIdentifier", {}).values() for t in ts]
free = [t for t in teams if t.get("isFreeProvisioningTeam")]
pick = free or teams
print(pick[0]["teamID"] if pick else "")
')"
fi
if [ -z "$MFP_DEVELOPMENT_TEAM" ]; then
  echo "No team in Xcode. Open Xcode > Settings > Accounts, add your Apple ID, then run this again." >&2
  exit 1
fi
export MFP_DEVELOPMENT_TEAM

if [ ! -f Firebase/Dev/GoogleService-Info.plist ]; then
  ../scripts/firebase-config.sh dev
fi

scripts/generate-project.sh

derived="${MFP_DERIVED_DATA:-$HOME/projects/.mfp-tools/derived/ios-mac}"
xcodebuild -project MyFamilyPal.xcodeproj -scheme MyFamilyPal-Dev \
  -destination 'platform=macOS,arch=arm64,variant=Designed for iPad' \
  -derivedDataPath "$derived" -allowProvisioningUpdates -quiet build

# An iOS app runs on the Mac only inside a wrapper bundle (Wrapper/<app> plus the WrappedBundle link), the layout
# Xcode and the App Store use; the bare .app fails with "incorrect executable format".
name="My Family Pal Dev.app"
app="$derived/Build/Products/Dev-iphoneos/$name"
dest="$HOME/Applications/$name"
pkill -f "Wrapper/$name/" 2>/dev/null || true
rm -rf "$dest"
mkdir -p "$dest/Wrapper"
cp -R "$app" "$dest/Wrapper/"
ln -s "Wrapper/$name" "$dest/WrappedBundle"
open "$dest"
expires="$(security cms -D -i "$app/embedded.mobileprovision" | plutil -extract ExpirationDate raw -o - -)"
echo "Installed: $dest (signing profile valid until $expires UTC; run this script again after that)"
