#!/bin/sh
# Roda as jornadas E2E caixa preta de um módulo num aparelho, contra dev (ADR-0066).
#   sh scripts/rodar.sh and|ios <modulo> [pasta de saída]      ex.: sh scripts/rodar.sh and 01-identidade-e-familia
# Pede: o app `dev` instalado (com.myfamilypal.app.dev), o aparelho em pt-BR e MFP_E2E_TEST_KEY no ambiente ou no
# .env da raiz do repositório. Com mais de um aparelho ligado: MFP_ANDROID_DEVICE / MFP_IOS_DEVICE (serial ou UDID).
# Só algumas jornadas do módulo: MFP_JORNADAS com os nomes dos arquivos, sem a extensão, separados por vírgula
# (ex.: MFP_JORNADAS=02-receitas-da-familia,03-diario-alimentar). A lista de um PR sai do jornadas_do_pr.py (README).
# Antes de rodar, confira que o emulador ou o simulador não está em uso por outra thread.
set -eu
AQUI=$(cd "$(dirname "$0")/.." && pwd)
RAIZ=$(cd "$AQUI/../.." && pwd)
PLAT=${1:?plataforma: and ou ios}
MODULO=${2:?módulo, ex.: 01-identidade-e-familia}
SAIDA=${3:-"$RAIZ/06-qualidade/auditorias-de-desenvolvimento/$MODULO/_local/e2e-$PLAT"}

ler() { [ -f "$RAIZ/.env" ] && sed -n "s/^$1=//p" "$RAIZ/.env" | tail -1 | sed "s/^['\"]//; s/['\"]\$//" || true; }
: "${MFP_E2E_TEST_KEY:=$(ler MFP_E2E_TEST_KEY)}"
: "${MFP_E2E_BASE_URL:=$(ler MFP_E2E_BASE_URL)}"
: "${MFP_E2E_BASE_URL:=https://dev.my-family-pal.com}"
[ -n "$MFP_E2E_TEST_KEY" ] || { echo "MFP_E2E_TEST_KEY ausente (07-devops/ambientes/README.md)." >&2; exit 2; }

case "$PLAT" in
  and) PLATAFORMA=android; APARELHO=${MFP_ANDROID_DEVICE:-} ;;
  ios) PLATAFORMA=ios; APARELHO=${MFP_IOS_DEVICE:-} ;;
  *) echo "plataforma: and ou ios" >&2; exit 2 ;;
esac

# O que roda: a pasta do módulo ou só as jornadas pedidas. O Maestro não olha as tags quando recebe um arquivo só, então
# a jornada que não é desta plataforma para aqui.
set --
if [ -n "${MFP_JORNADAS:-}" ]; then
  for JORNADA in $(printf '%s' "$MFP_JORNADAS" | tr ',' ' '); do
    FLUXO="flows/$MODULO/$JORNADA.yaml"
    [ -f "$AQUI/$FLUXO" ] || { echo "Jornada $JORNADA não existe em flows/$MODULO." >&2; exit 2; }
    sed '/^---/q' "$AQUI/$FLUXO" | grep -Eq "^[[:space:]]*-[[:space:]]*$PLAT[[:space:]]*$" \
      || { echo "Jornada $JORNADA não roda em $PLAT (sem a tag)." >&2; exit 2; }
    set -- "$@" "$FLUXO"
  done
fi
[ $# -gt 0 ] || set -- "flows/$MODULO"

# iOS: o simulador não pode estar com o teclado físico do Mac ligado. Com ele, o teclado de software some enquanto o
# Maestro digita e volta no toque seguinte; o diálogo sobe e o toque cai fora do botão (README, "Teclado do simulador
# iOS"). O pré-voo só confere: não muda o aparelho.
if [ "$PLAT" = ios ]; then
  SIM=${APARELHO:-$(xcrun simctl list devices booted | sed -n 's/.*(\([0-9A-F-]\{36\}\)) (Booted).*/\1/p' | head -1)}
  [ -n "$SIM" ] || { echo "Nenhum simulador iOS ligado (xcrun simctl boot <udid>, ou MFP_IOS_DEVICE com o UDID)." >&2; exit 2; }
  TECLADO=$(defaults export com.apple.iphonesimulator - 2>/dev/null | plutil -extract "DevicePreferences.$SIM.ConnectHardwareKeyboard" raw - 2>/dev/null || echo ausente)
  case "$TECLADO" in
    false|0) ;;
    *)
      echo "Simulador iOS $SIM com o teclado físico ligado (ConnectHardwareKeyboard=$TECLADO)." >&2
      echo "Ajuste uma vez e reinicie só esse simulador (codigo/e2e-mobile/README.md, \"Teclado do simulador iOS\"):" >&2
      echo "  sh scripts/teclado-ios.sh $SIM && xcrun simctl shutdown $SIM && xcrun simctl boot $SIM" >&2
      exit 2 ;;
  esac
fi

# Android: o link de convite tem de abrir no app dev. Jornada que não abre convite não precisa dele. Quase todas abrem
# por um subfluxo, então a procura segue o que cada uma chama, até o fim.
abre_link() {
  LIDOS=' '
  FILA=$(find "$@" -name '*.yaml')
  while [ -n "$FILA" ]; do
    PROXIMA=
    for F in $FILA; do
      N=$(basename "$F")
      case "$LIDOS" in *" $N "*) continue ;; esac
      LIDOS="$LIDOS$N "
      grep -q 'openLink' "$F" && return 0
      for S in $(grep -oE '[A-Za-z0-9_-]+\.yaml' "$F" | sort -u); do
        [ ! -f "subflows/$S" ] || PROXIMA="$PROXIMA subflows/$S"
      done
    done
    FILA=$PROXIMA
  done
  return 1
}
if [ "$PLAT" = and ] && (cd "$AQUI" && abre_link "$@"); then
  sh "$AQUI/scripts/link-do-convite.sh" "$APARELHO"
fi

node "$AQUI/scripts/check-black-box.mjs"
mkdir -p "$SAIDA"
export MAESTRO_CLI_NO_ANALYTICS=1
cd "$AQUI"
# iOS: a preferência conferida acima não garante o efeito (Xcode 27.3). A sonda digita e vê se o teclado continua na tela.
# Só avisa: as jornadas têm contorno para isso (README, "Teclado do simulador iOS").
if [ "$PLAT" = ios ]; then
  if maestro --platform ios --device "$SIM" test scripts/sonda-teclado.yaml -e APP_ID=com.myfamilypal.app.dev \
    --test-output-dir "$SAIDA/sonda-teclado" > "$SAIDA/sonda-teclado.log" 2>&1; then
    echo "Teclado do simulador: continua na tela depois de digitar."
  elif grep -q 'Assertion is false: "space' "$SAIDA/sonda-teclado.log"; then
    echo "AVISO: o teclado do simulador $SIM some depois de digitar; o contorno das jornadas está ativo." >&2
  else
    echo "AVISO: a sonda do teclado não chegou ao fim ($SAIDA/sonda-teclado.log); o efeito não foi medido." >&2
  fi
fi
# A chave vai pelo ambiente, e não por -e: argumento aparece para qualquer usuário do Mac em `ps` e `pgrep -fl`. O Maestro
# expõe aos fluxos e scripts as variáveis com prefixo MAESTRO_, com esse nome (pre-voo.js e limpeza.js leem
# MAESTRO_MFP_E2E_TEST_KEY). Ela não é escrita em arquivo nem aparece no relatório.
export MAESTRO_MFP_E2E_TEST_KEY="$MFP_E2E_TEST_KEY"
unset MFP_E2E_TEST_KEY
exec maestro --platform "$PLATAFORMA" ${APARELHO:+--device "$APARELHO"} test "$@" --config config.yaml \
  -e APP_ID=com.myfamilypal.app.dev -e PLAT="$PLAT" \
  -e MFP_E2E_BASE_URL="$MFP_E2E_BASE_URL" \
  --include-tags="$PLAT" --format JUNIT --output "$SAIDA/junit.xml" --test-output-dir "$SAIDA"
