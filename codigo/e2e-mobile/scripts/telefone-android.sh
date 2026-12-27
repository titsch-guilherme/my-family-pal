#!/bin/sh
# Roda um comando de jornadas num telefone Android de verdade, em vez do emulador, sem mudar o rodar.sh nem os roteiros.
#   sh scripts/telefone-android.sh <serial> <comando...>
#   ex.: sh scripts/telefone-android.sh <serial> sh scripts/rodar.sh and 01-identidade-e-familia
# Faz duas coisas enquanto o comando roda (README, "Telefone Android"):
#   1. O Maestro não reinstala o driver: a MIUI tira dele a permissão de abrir o app a cada instalação.
#   2. Fecha a janela "Salvar senha" do Google, que cobre a tela depois do login: vê a janela no estado do preenchimento
#      automático (`dumpsys autofill`) e manda "voltar". Não muda configuração do telefone.
set -eu
SERIAL=${1:?serial do telefone (adb devices)}
shift
[ $# -gt 0 ] || { echo "Falta o comando a rodar." >&2; exit 2; }
ADB=${ADB:-$(command -v adb || echo "$HOME/Library/Android/sdk/platform-tools/adb")}
[ "$("$ADB" -s "$SERIAL" get-state 2>/dev/null)" = device ] || { echo "Telefone $SERIAL não está no adb." >&2; exit 2; }
"$ADB" -s "$SERIAL" shell pm list packages --user 0 dev.mobile.maestro | grep -q . \
  || { echo "O driver do Maestro não está no telefone (README, \"Telefone Android\")." >&2; exit 2; }
MAESTRO=$(command -v maestro) || { echo "maestro não está no PATH." >&2; exit 2; }

PASTA=$(mktemp -d)
# Um `maestro` na frente do PATH, que só acrescenta a opção depois de `test`.
cat > "$PASTA/maestro" <<EOF
#!/bin/sh
for A do
  shift
  set -- "\$@" "\$A"
  if [ "\$A" = test ] && [ -z "\${POSTO:-}" ]; then POSTO=1; set -- "\$@" --no-reinstall-driver; fi
done
exec "$MAESTRO" "\$@"
EOF
chmod +x "$PASTA/maestro"

(
  ABERTA=
  while :; do
    if "$ADB" -s "$SERIAL" shell dumpsys autofill 2>/dev/null | grep -q 'showsSaveUi: true'; then
      # Um "voltar" por janela: repetido com o estado ainda aberto, ele sairia da tela da jornada.
      [ -n "$ABERTA" ] || { "$ADB" -s "$SERIAL" shell input keyevent BACK && echo "Janela \"Salvar senha\" fechada." >&2; }
      ABERTA=1
    else
      ABERTA=
    fi
    sleep 2
  done
) &
VIGIA=$!
trap 'kill "$VIGIA" 2>/dev/null || true; rm -rf "$PASTA"' EXIT
trap 'exit 130' INT TERM

SAIDA=0
PATH="$PASTA:$PATH" MFP_ANDROID_DEVICE="$SERIAL" "$@" || SAIDA=$?
exit "$SAIDA"
