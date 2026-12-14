#!/bin/sh
# Roda as jornadas E2E caixa preta de um módulo num aparelho, contra dev (ADR-0066).
#   sh scripts/rodar.sh and|ios <modulo> [pasta de saída]      ex.: sh scripts/rodar.sh and 01-identidade-e-familia
# Pede: o app `dev` instalado (com.myfamilypal.app.dev), o aparelho em pt-BR e MFP_E2E_TEST_KEY no ambiente ou no
# .env da raiz do repositório. Com mais de um aparelho ligado: MFP_ANDROID_DEVICE / MFP_IOS_DEVICE (serial ou UDID).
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

node "$AQUI/scripts/check-black-box.mjs"
mkdir -p "$SAIDA"
export MAESTRO_CLI_NO_ANALYTICS=1
cd "$AQUI"
# O Maestro expõe aos fluxos e scripts as variáveis de ambiente com prefixo MAESTRO_ só com esse nome; por isso a chave
# segue por -e. Ela não é escrita em arquivo nem aparece no relatório.
exec maestro --platform "$PLATAFORMA" ${APARELHO:+--device "$APARELHO"} test "flows/$MODULO" --config config.yaml \
  -e APP_ID=com.myfamilypal.app.dev -e PLAT="$PLAT" \
  -e MFP_E2E_BASE_URL="$MFP_E2E_BASE_URL" -e MFP_E2E_TEST_KEY="$MFP_E2E_TEST_KEY" \
  --include-tags="$PLAT" --format JUNIT --output "$SAIDA/junit.xml" --test-output-dir "$SAIDA"
