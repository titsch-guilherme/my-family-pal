#!/bin/bash
# License list of the app (RF-IDF-SOBRE-004, ADR-0068 item 4): reads Package.resolved and the LICENSE files the SwiftPM
# already checked out, identifies each SPDX by its text and writes licenses.json into the app bundle. The design system
# adds its fonts and icons at run time (MfpBundledLicenses). A package whose license is not recognized fails the build.
#
# Build phase of the MyFamilyPal target (Dev and Prod), before the resources are copied. The Mock target links no
# third-party package and has no phase: without licenses.json the app lists only the design system's assets. By hand (to check what goes in):
#   scripts/generate-licenses.sh --resolved <Package.resolved> --checkouts <SourcePackages/checkouts> --out /tmp/licenses.json
set -euo pipefail

resolved="" checkouts="" out=""
while [ $# -gt 0 ]; do
  case "$1" in
    --resolved) resolved="$2"; shift 2 ;;
    --checkouts) checkouts="$2"; shift 2 ;;
    --out) out="$2"; shift 2 ;;
    *) echo "error: unknown argument $1"; exit 2 ;;
  esac
done

# Inside Xcode: the workspace's Package.resolved, the checkouts of this build and the app bundle.
if [ -z "$resolved" ]; then resolved="${PROJECT_FILE_PATH}/project.xcworkspace/xcshareddata/swiftpm/Package.resolved"; fi
if [ -z "$checkouts" ]; then checkouts="${BUILD_DIR%/Build/*}/SourcePackages/checkouts"; fi
if [ -z "$out" ]; then out="${TARGET_BUILD_DIR}/${UNLOCALIZED_RESOURCES_FOLDER_PATH}/licenses.json"; fi
mkdir -p "$(dirname "$out")"

/usr/bin/python3 -I - "$resolved" "$checkouts" "$out" <<'PY'
import json, os, re, sys

resolved, checkouts, out = sys.argv[1:4]

# Packages that are only used by the tests (never linked to the app).
TEST_ONLY = {"swift-snapshot-testing", "swift-custom-dump", "xctest-dynamic-overlay", "swift-issue-reporting", "swift-syntax", "viewinspector"}  # viewinspector: DEC-291

# Packages whose license file is not a recognizable SPDX text: identity -> SPDX. Anything else unknown fails.
KNOWN: dict = {}

# Display names (the identity is the URL's last part).
NAMES = {
    "firebase-ios-sdk": "Firebase", "googleutilities": "GoogleUtilities", "googledatatransport": "GoogleDataTransport",
    "googleappmeasurement": "GoogleAppMeasurement", "nanopb": "nanopb", "promises": "Promises",
    "leveldb": "leveldb", "abseil-cpp-binary": "abseil", "grpc-binary": "gRPC", "gtm-session-fetcher": "GTMSessionFetcher",
    "interop-ios-for-google-sdks": "GoogleInterop", "app-check": "AppCheck", "swift-protobuf": "SwiftProtobuf",
    "google-ads-on-device-conversion-ios-sdk": "GoogleAdsOnDeviceConversion",
}

def spdx(text):
    t = " ".join(text.split())
    if "Apache License" in t and "Version 2.0" in t: return "Apache-2.0"
    if "Permission is hereby granted, free of charge" in t: return "MIT"
    if "This software is provided 'as-is', without any express or implied" in t: return "Zlib"
    if "Redistribution and use in source and binary forms" in t:
        return "BSD-3-Clause" if ("Neither the name" in t or "neither the name" in t) else "BSD-2-Clause"
    if "Permission to use, copy, modify, and/or distribute this software" in t: return "ISC"
    return None

def license_file(folder):
    for name in ("LICENSE", "LICENSE.txt", "LICENSE.md", "COPYING", "LICENSE-APACHE"):
        path = os.path.join(folder, name)
        if os.path.isfile(path): return path
    return None

data = json.load(open(resolved))
pins = data.get("pins") or data.get("object", {}).get("pins", [])
entries, failed = [], []
for pin in pins:
    identity = pin.get("identity") or pin["package"].lower()
    if identity in TEST_ONLY: continue
    state = pin.get("state", {})
    version = state.get("version") or (state.get("revision") or "")[:7]
    folder = os.path.join(checkouts, identity)
    if not os.path.isdir(folder):
        # The checkout folder keeps the URL's last part, which may differ from the identity in case.
        match = [d for d in os.listdir(checkouts) if d.lower() == identity] if os.path.isdir(checkouts) else []
        folder = os.path.join(checkouts, match[0]) if match else folder
    path = license_file(folder)
    text = open(path, encoding="utf-8", errors="replace").read().strip() if path else ""
    kind = spdx(text) if text else None
    kind = kind or KNOWN.get(identity)
    if not kind or not text:
        failed.append(f"{identity} {version} ({'no LICENSE file' if not text else 'license not recognized'})")
        continue
    url = pin.get("location") or pin.get("repositoryURL") or ""
    entries.append({"name": NAMES.get(identity, identity), "version": version, "spdx": kind, "text": text,
                    "website": re.sub(r"\.git$", "", url) or None})

if failed:
    print("error: packages without an identified license (ADR-0068): " + "; ".join(failed))
    sys.exit(1)
entries.sort(key=lambda e: (e["name"].lower(), e["version"]))
json.dump(entries, open(out, "w"), ensure_ascii=False, indent=1)
print(f"licenses.json: {len(entries)} packages")
PY
