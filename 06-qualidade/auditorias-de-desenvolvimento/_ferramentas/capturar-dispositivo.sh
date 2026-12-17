#!/usr/bin/env bash
# Captura do emulador Android (adb) ou do simulador iOS (simctl) para a auditoria de desenvolvimento (ADR-0043).
#
# Navegue até a tela descrita em `como_chegar` no roteiro e rode, na raiz do repositório:
#   06-qualidade/auditorias-de-desenvolvimento/_ferramentas/capturar-dispositivo.sh <modulo> <and|ios> <id-do-roteiro> [--video <segundos>]
# Com --video, a gravação começa na hora e dura <segundos>: faça o fluxo enquanto grava.
# A imagem/vídeo vai para a pasta de imagens (DEC-602) e entra no manifesto capturas.json (tela, estado, RFs do roteiro).
# MFP_DADOS descreve os dados usados (padrão: app com adaptadores simulados). MFP_PYTHON escolhe o Python (3.12+; padrão: python3.14, se existir).
set -euo pipefail
MOD="${1:?módulo}"; PLAT="${2:?and ou ios}"; ID="${3:?id do roteiro}"; shift 3
VIDEO=0
if [[ "${1:-}" == "--video" ]]; then VIDEO="${2:?segundos}"; fi
RAIZ="$(git rev-parse --show-toplevel)"
# auditoria_dev.py needs Python 3.12+; the python3 of macOS is 3.9.
PY="${MFP_PYTHON:-$(command -v python3.14 || echo python3)}"
FERR="$RAIZ/06-qualidade/auditorias-de-desenvolvimento/_ferramentas/auditoria_dev.py"
PASTA="$(ls -d "$RAIZ"/06-qualidade/auditorias-de-desenvolvimento/*"$MOD"* | head -1)"
ROT="$PASTA/roteiro-de-captura.json"
campo() { "$PY" -I -c 'import json,sys;c=[x for x in json.load(open(sys.argv[1]))["capturas"] if x["id"]==sys.argv[2]];v=c[0].get(sys.argv[3],"") if c else sys.exit("id fora do roteiro: "+sys.argv[2]);print(",".join(v) if isinstance(v,list) else v)' "$ROT" "$ID" "$1"; }
TELA="$(campo tela)"; ESTADO="$(campo estado)"; RFS="$(campo rfs)"; CRIT="$(campo criterios)"; DESC="$(campo descricao)"
TMP="$(mktemp -d)"
if [[ "$VIDEO" != "0" ]]; then ARQ="$TMP/$PLAT-$ID-compact.mp4"; else ARQ="$TMP/$PLAT-$ID-compact.png"; fi
case "$PLAT" in
  and)
    if [[ "$VIDEO" != "0" ]]; then
      adb shell screenrecord --time-limit "$VIDEO" /sdcard/mfp-captura.mp4
      adb pull /sdcard/mfp-captura.mp4 "$ARQ" >/dev/null && adb shell rm /sdcard/mfp-captura.mp4
    else
      adb exec-out screencap -p > "$ARQ"
    fi
    ORIGEM=adb ;;
  ios)
    if [[ "$VIDEO" != "0" ]]; then
      xcrun simctl io booted recordVideo --codec=h264 --force "$ARQ" & PID=$!
      sleep "$VIDEO"; kill -INT "$PID"; wait "$PID" || true
    else
      xcrun simctl io booted screenshot "$ARQ" >/dev/null
    fi
    ORIGEM=simctl ;;
  *) echo "plataforma inválida: $PLAT (and ou ios)"; exit 2 ;;
esac
"$PY" -I "$FERR" registrar-captura "$MOD" --arquivo "$ARQ" --plataforma "$PLAT" --tela "$TELA" --estado "$ESTADO" \
  --rfs "$RFS" --criterios "$CRIT" --tamanho compact --descricao "$DESC" --roteiro "$ID" \
  --dados "${MFP_DADOS:-app com adaptadores simulados}" --origem "$ORIGEM"
rm -rf "$TMP"
