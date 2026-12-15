#!/bin/sh
# Desliga o teclado físico do Mac para UM simulador iOS, mexendo só na chave ConnectHardwareKeyboard desse aparelho
# (as outras preferências dele e as dos outros aparelhos ficam como estão). Depois, reinicie só esse simulador.
#   sh scripts/teclado-ios.sh <udid> [true]      # "true" volta ao padrão (teclado físico ligado)
# Por quê: README.md, "Teclado do simulador iOS".
set -eu
UDID=${1:?UDID do simulador (xcrun simctl list devices)}
VALOR=${2:-false}
DOMINIO=${MFP_SIMULATOR_DOMAIN:-com.apple.iphonesimulator}
ATUAL=$(defaults export "$DOMINIO" - 2>/dev/null || true)
printf '%s' "$ATUAL" | /usr/bin/python3 -I -c '
import plistlib, sys
dados = sys.stdin.buffer.read()
prefs = plistlib.loads(dados) if dados.strip() else {}
prefs.setdefault("DevicePreferences", {}).setdefault(sys.argv[1], {})["ConnectHardwareKeyboard"] = sys.argv[2] == "true"
sys.stdout.buffer.write(plistlib.dumps(prefs))
' "$UDID" "$VALOR" | defaults import "$DOMINIO" -
echo "ConnectHardwareKeyboard=$VALOR para $UDID. Reinicie só esse simulador: xcrun simctl shutdown $UDID && xcrun simctl boot $UDID"
