#!/bin/bash
# Writes the Firebase config files of an environment into the apps (ADR-0057).
# dev files are versioned; prod files are not (public repository, PR template rule) and come from here locally
# or from the prod environment secret GOOGLE_SERVICES_JSON_BASE64 in CI.
# Usage: codigo/apps/scripts/firebase-config.sh prod    (needs `firebase login`)
set -euo pipefail
cd "$(dirname "$0")/.."
env="${1:-prod}"
case "$env" in
  dev)  project=my-family-pal-dev; android=1:969619362715:android:da80dc44901db89e75473e; ios=1:969619362715:ios:5ba4fefa0391d83d75473e; dir=Dev ;;
  prod) project=my-family-pal;     android=1:540724368760:android:e36a18feb8d8803cbbe48d; ios=1:540724368760:ios:7b40e5cdab421fb0bbe48d; dir=Prod ;;
  *) echo "usage: $0 dev|prod" >&2; exit 2 ;;
esac
mkdir -p "app-android/app/src/$env" "app-ios/Firebase/$dir"
firebase apps:sdkconfig ANDROID "$android" --project "$project" -o "app-android/app/src/$env/google-services.json"
firebase apps:sdkconfig IOS "$ios" --project "$project" -o "app-ios/Firebase/$dir/GoogleService-Info.plist"
