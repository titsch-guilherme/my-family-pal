#!/bin/sh
# Rodada completa das jornadas de uma plataforma, na `main`, contra dev. O responsável a dispara ao fechar cada módulo (DEC-2021).
#   sh scripts/rodada-completa.sh and|ios [modulo]      ex.: sh scripts/rodada-completa.sh and 02-alimentacao; sem o módulo, roda todos
# Roda numa worktree só dela, sem mudança solta: traz a `main`, compila e instala o app dev e roda as jornadas.
# Pede o mesmo que o rodar.sh (chave de teste, aparelho ligado e em pt-BR; MFP_ANDROID_DEVICE ou MFP_IOS_DEVICE).
# Sai com 1 se alguma jornada falhou ou ficou sem resultado; o resumo fica em _local/rodada-completa-<plataforma>.md.
set -eu
AQUI=$(cd "$(dirname "$0")/.." && pwd)
RAIZ=$(cd "$AQUI/../.." && pwd)
PLAT=${1:?plataforma: and ou ios}
MODULO=${2:-}
PYTHON=${MFP_PYTHON:-python3}
AUDITORIA=06-qualidade/auditorias-de-desenvolvimento
case "$PLAT" in and|ios) ;; *) echo "plataforma: and ou ios" >&2; exit 2 ;; esac
cd "$RAIZ"

# Traz a main por cima do que está aberto: só numa worktree separada e limpa, para não tirar o trabalho de ninguém do lugar.
[ -f .git ] || { echo "Rode numa worktree só da rodada, e não no clone principal." >&2; exit 2; }
[ -z "$(git status --porcelain)" ] || { echo "A worktree tem mudança sem commit." >&2; exit 2; }
if pgrep -f 'maestro\.cli' > /dev/null; then echo "Outra thread está com o Maestro neste Mac." >&2; exit 2; fi
git fetch -q origin main
git checkout -q --detach origin/main

bash codigo/apps/scripts/firebase-config.sh dev
if [ "$PLAT" = and ]; then
  (cd codigo/apps/app-android && ${MFP_ANDROID_DEVICE:+env ANDROID_SERIAL="$MFP_ANDROID_DEVICE"} ./gradlew --no-daemon --console=plain :app:installDevDebug)
else
  SIM=${MFP_IOS_DEVICE:-booted}
  DERIVADOS="$RAIZ/$AUDITORIA/_local/rodada-completa-ios"
  (cd codigo/apps/app-ios && sh scripts/generate-project.sh \
    && xcodebuild -quiet -project MyFamilyPal.xcodeproj -scheme MyFamilyPal-Dev -configuration Dev \
      -destination 'generic/platform=iOS Simulator' -derivedDataPath "$DERIVADOS" build)
  xcrun simctl install "$SIM" "$DERIVADOS/Build/Products/Dev-iphonesimulator/My Family Pal Dev.app"
fi

exec "$PYTHON" -I "$AUDITORIA/_ferramentas/jornadas_do_pr.py" --completa "$PLAT" ${MODULO:+--modulo "$MODULO"}
