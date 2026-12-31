#!/usr/bin/env bash
# Testes de captura nativos do iOS (swift-snapshot-testing, ADR-0044) no simulador.
#
#   scripts/snapshots.sh <pasta_saida> <junit_saida>
#
# Roda as suítes *SnapshotTests dos pacotes de features (padrão: Family, Account, Workouts, Goals; o módulo 02 passa Foods, Recipes e Menu) com `xcodebuild test`, grava as imagens
# ios-<id do roteiro>-<tamanho>[-escuro].png em <pasta_saida> e um JUnit em <junit_saida> com os nomes dos testes
# (que citam os RFs). Simulador: $MFP_IOS_DEVICE (nome ou UDID); senão, um iPhone em português, ligado ou disponível, que
# não seja o iPhone Duo; senão, o script para com erro. Use o simulador em português (Brasil). $MFP_SNAPSHOT_PACKAGES (ex.: "Workouts Goals") limita os
# pacotes; $MFP_SNAPSHOT_ONLY (ex.: "WorkoutsSnapshotTests/plano") limita os testes de um pacote.
# O pacote "App" roda as capturas da moldura do app (MyFamilyPalMockTests, hospedado pelo app Mock; módulo 00) e os testes
# de interface com toque, teclado e folhas do sistema (MyFamilyPalMockUITests). O pacote "Core" roda no simulador os testes do
# design system que precisam do UIKit (MFPDesignSystemTests), que o `swift test` no macOS pula.
set -euo pipefail

[ $# -eq 2 ] || { echo "uso: $0 <pasta_saida> <junit_saida>" >&2; exit 2; }
SAIDA=$(mkdir -p "$1" && cd "$1" && pwd)
JUNIT=$2
RAIZ=$(cd "$(dirname "$0")/.." && pwd)

DEVICE=${MFP_IOS_DEVICE:-}
if [ -z "$DEVICE" ]; then
  # Only an iPhone in Portuguese, and never the iPhone Duo: in another language the captures mix the two languages.
  DEVICE=$(xcrun simctl list devices available -j | python3 -I -c '
import json, os, plistlib, sys

def portuguese(d):
    path = os.path.join(d["dataPath"], "Library/Preferences/.GlobalPreferences.plist")
    if not os.path.exists(path):
        return False
    with open(path, "rb") as f:
        return (plistlib.load(f).get("AppleLanguages") or [""])[0].startswith("pt")

ds = [d for r in json.load(sys.stdin)["devices"].values() for d in r
      if d["name"].startswith("iPhone") and "Duo" not in d["name"] and portuguese(d)]
booted = [d for d in ds if d["state"] == "Booted"]
print(booted[0]["udid"] if booted else ds[-1]["udid"] if ds else "")')
fi
[ -n "$DEVICE" ] || { echo "nenhum iPhone em português encontrado: informe o simulador em MFP_IOS_DEVICE (nome ou UDID)" >&2; exit 1; }
case "$DEVICE" in
  *-*-*-*-*) DEST="id=$DEVICE" ;;
  *) DEST="platform=iOS Simulator,name=$DEVICE" ;;
esac

TMP=$(mktemp -d "${TMPDIR:-/tmp}/mfp-snapshots.XXXXXX")
trap 'rm -rf "$TMP"' EXIT
STATUS=0
RESULTADOS=()
for PACOTE in ${MFP_SNAPSHOT_PACKAGES:-Family Account Workouts Goals}; do
  if [ "$PACOTE" = App ]; then
    # The app frame (main navigation, data and connection; 00-compartilhado): the Mock app hosts MyFamilyPalMockTests.
    BUNDLE="$TMP/App.xcresult"
    echo "▶ MyFamilyPal-Mock ($DEST)"
    ( cd "$RAIZ" && scripts/generate-project.sh >/dev/null && \
      TEST_RUNNER_MFP_SNAPSHOTS_DIR="$SAIDA" xcodebuild test -quiet \
        -project MyFamilyPal.xcodeproj -scheme MyFamilyPal-Mock -configuration Mock -destination "$DEST" \
        -derivedDataPath "$TMP/dd-App" -resultBundlePath "$BUNDLE" CODE_SIGNING_ALLOWED=NO ) || STATUS=$?
    [ -d "$BUNDLE" ] && RESULTADOS+=("$BUNDLE")
    continue
  fi
  if [ "$PACOTE" = Core ]; then
    # The design system tests that need UIKit (layout with Dynamic Type, `#if canImport(UIKit)`): `swift test` runs on
    # macOS and skips them, so they run here on the simulator. MFP_SNAPSHOT_ONLY narrows them to one suite.
    BUNDLE="$TMP/Core.xcresult"
    echo "▶ Core-Package ($DEST)"
    ( cd "$RAIZ/Packages/Core" && \
      xcodebuild test -quiet -scheme Core-Package -destination "$DEST" \
        -only-testing "MFPDesignSystemTests${MFP_SNAPSHOT_ONLY:+/$MFP_SNAPSHOT_ONLY}" \
        -derivedDataPath "$TMP/dd-Core" -resultBundlePath "$BUNDLE" ) || STATUS=$?
    [ -d "$BUNDLE" ] && RESULTADOS+=("$BUNDLE")
    continue
  fi
  ESQUEMA="MFPFeature$PACOTE"
  # With more than one library product (the feature and its Fakes, ADR-0051) SwiftPM puts the test action only in the
  # "<package>-Package" scheme; with a single product, in the package scheme itself.
  XCESQUEMA=$ESQUEMA
  if (cd "$RAIZ/Packages/Features/$PACOTE" && xcodebuild -list 2>/dev/null | grep -qx "[[:space:]]*$ESQUEMA-Package"); then
    XCESQUEMA="$ESQUEMA-Package"
  fi
  BUNDLE="$TMP/$PACOTE.xcresult"
  echo "▶ $XCESQUEMA ($DEST)"
  ( cd "$RAIZ/Packages/Features/$PACOTE" && \
    TEST_RUNNER_MFP_SNAPSHOTS_DIR="$SAIDA" xcodebuild test -quiet \
      -scheme "$XCESQUEMA" -destination "$DEST" \
      -only-testing "${ESQUEMA}Tests/${MFP_SNAPSHOT_ONLY:-${PACOTE}SnapshotTests}" \
      -derivedDataPath "$TMP/dd-$PACOTE" -resultBundlePath "$BUNDLE" ) || STATUS=$?
  [ -d "$BUNDLE" ] && RESULTADOS+=("$BUNDLE")
done

# JUnit a partir dos .xcresult: um <testcase> por teste, com o nome de exibição (que cita os RFs).
python3 -I - "$JUNIT" "${RESULTADOS[@]}" <<'PY'
import json, re, subprocess, sys
from xml.sax.saxutils import quoteattr, escape

saida, bundles = sys.argv[1], sys.argv[2:]
casos = []

def exibicao(nome):
    """XCTest has no display name: `test_RF_APP_TELA_002_C01_dragToClose()` reads `[RF-APP-TELA-002] C01 dragToClose`."""
    m = re.match(r"test((?:_RF_[A-Z]+_[A-Z]+_\d{3})+)_(C\d{2})_(\w+)", nome)
    if not m:
        return nome
    rfs = "".join(f"[{r.replace('_', '-')}]" for r in re.findall(r"RF_[A-Z]+_[A-Z]+_\d{3}", m[1]))
    return f"{rfs} {m[2]} {m[3]}"

def visitar(no, suite):
    tipo = no.get("nodeType")
    if tipo == "Test Suite":
        suite = no.get("name", suite)
    if tipo == "Test Case":
        falhas = [f.get("name", "") for f in no.get("children", []) if f.get("nodeType") == "Failure Message"]
        dur = no.get("durationInSeconds", 0) or 0
        casos.append((suite, exibicao(no.get("name", "")), no.get("result", ""), falhas, dur))
        return
    for f in no.get("children", []):
        visitar(f, suite)

for b in bundles:
    out = subprocess.run(["xcrun", "xcresulttool", "get", "test-results", "tests", "--path", b],
                         capture_output=True, text=True, check=True).stdout
    for no in json.loads(out).get("testNodes", []):
        visitar(no, "")

falhou = sum(1 for c in casos if c[2] == "Failed")
pulou = sum(1 for c in casos if c[2] == "Skipped")
with open(saida, "w", encoding="utf-8") as f:
    f.write('<?xml version="1.0" encoding="UTF-8"?>\n')
    f.write(f'<testsuites name="ios-snapshots" tests="{len(casos)}" failures="{falhou}" skipped="{pulou}">\n')
    f.write(f'  <testsuite name="ios-snapshots" tests="{len(casos)}" failures="{falhou}" skipped="{pulou}">\n')
    for suite, nome, res, falhas, dur in casos:
        f.write(f'    <testcase classname={quoteattr(suite)} name={quoteattr(nome)} time="{dur:.3f}"')
        if res == "Failed":
            f.write(f'>\n      <failure message={quoteattr("; ".join(falhas)[:500])}>{escape(chr(10).join(falhas))}</failure>\n    </testcase>\n')
        elif res == "Skipped":
            f.write('>\n      <skipped/>\n    </testcase>\n')
        else:
            f.write('/>\n')
    f.write('  </testsuite>\n</testsuites>\n')
print(f"{len(casos)} teste(s), {falhou} falha(s); JUnit em {saida}")
PY

echo "capturas: $(ls "$SAIDA"/ios-*.png 2>/dev/null | wc -l | tr -d ' ') em $SAIDA"
exit $STATUS
