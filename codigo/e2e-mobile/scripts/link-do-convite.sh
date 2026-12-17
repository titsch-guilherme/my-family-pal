#!/bin/sh
# Confere que o link de convite de dev abre no app `dev` do emulador, e em nenhum outro. Só lê: não muda o aparelho.
#   sh scripts/link-do-convite.sh [serial]
# Por quê: os apps mock e dev declaram o mesmo domínio, e o Android entrega o link ao que estiver habilitado. Com o mock,
# a jornada de convites falha longe da causa (README.md, "Link de convite").
set -eu
SERIAL=${1:-}
APP=com.myfamilypal.app.dev
DOMINIO=dev.my-family-pal.com
ADB=${MFP_ADB:-$(command -v adb || echo "${ANDROID_HOME:-$HOME/Library/Android/sdk}/platform-tools/adb")}
SAIDA=$("$ADB" ${SERIAL:+-s "$SERIAL"} shell cmd package query-activities --brief -a android.intent.action.VIEW \
  -c android.intent.category.DEFAULT -c android.intent.category.BROWSABLE -d "https://$DOMINIO/invite/pre-voo" 2>&1) || {
  echo "Não foi possível consultar o aparelho Android: $SAIDA" >&2; exit 2; }
APPS=$(printf '%s\n' "$SAIDA" | tr -d '\r' | sed -n 's#^[[:space:]]*\([A-Za-z0-9_.]*\)/[A-Za-z0-9_.$]*$#\1#p' | sort -u | tr '\n' ' ' | sed 's/ $//')
[ "$APPS" = "$APP" ] && exit 0
echo "O link de convite (https://$DOMINIO/invite/...) não abre só no app dev. Hoje abre em: ${APPS:-nenhum app}." >&2
echo "Confira se o emulador não está em uso por outra thread e devolva o link ao app dev:" >&2
echo "  adb ${SERIAL:+-s $SERIAL }shell pm set-app-links-user-selection --user 0 --package $APP true $DOMINIO" >&2
exit 2
