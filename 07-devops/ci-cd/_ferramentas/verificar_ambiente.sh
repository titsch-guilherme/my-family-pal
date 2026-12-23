#!/bin/sh
# Checks where a session is working and which local toolchains are present
# (skill /iniciar-trabalho, AGENTS.md section 7, rule 14). Read-only.
# Usage: sh 07-devops/ci-cd/_ferramentas/verificar_ambiente.sh [android|ios|web|servicos|docs]...
#        sh 07-devops/ci-cd/_ferramentas/verificar_ambiente.sh --sessao   (SessionStart hook in .claude/settings.json)
# One main clone per Mac (DEC-792): the MacBook Pro and the MacBook Air. The first one present here wins.
MAIN_CLONE=""
for c in /Users/gcastro/projects/my-family-pal /Users/jessicatitschkoski/projects/my-family-pal; do
  [ -d "$c/.git" ] && { MAIN_CLONE="$c"; break; }
done
# Neither clone and not macOS: a cloud session, which works in its own clone (DEC-792).
CLOUD=0
[ -z "$MAIN_CLONE" ] && [ "$(uname -s)" != "Darwin" ] && CLOUD=1
[ -n "$MAIN_CLONE" ] || MAIN_CLONE="/Users/gcastro/projects/my-family-pal"
TOOLS_DIR="$HOME/projects/.mfp-tools"
fail=0

# --sessao: one short warning when a session opens on one of the owner's Macs outside that Mac's main clone. Silent everywhere
# else (cloud sessions, the main clone and its worktrees), so the hook adds nothing to a session that is in place.
if [ "$1" = "--sessao" ]; then
  [ -d "$MAIN_CLONE/.git" ] || exit 0
  top=$(git rev-parse --show-toplevel 2>/dev/null) || exit 0
  case "$top" in
    "$MAIN_CLONE"|"$MAIN_CLONE"/.claude/worktrees/*) exit 0 ;;
  esac
  echo "AVISO (AGENTS.md, seção 7, regra 14): esta sessão abriu em $top, fora do clone principal $MAIN_CLONE."
  echo "Antes de alterar o repositório, crie ou reuse a worktree da thread no clone principal e trabalhe nela pelo shell:"
  echo "  git -C $MAIN_CLONE worktree list"
  echo "  git -C $MAIN_CLONE worktree add .claude/worktrees/<nome> -b <branch> origin/<base>"
  echo "Arquivos para o responsável abrir saem de lá, com o caminho absoluto (skill /iniciar-trabalho)."
  exit 0
fi

ok()   { printf 'ok    %s\n' "$1"; }
warn() { printf 'WARN  %s\n' "$1"; }
err()  { printf 'ERROR %s\n' "$1"; fail=1; }

top=$(git rev-parse --show-toplevel 2>/dev/null) || { err "not inside a git repository"; exit 1; }
common=$(cd "$(git rev-parse --git-common-dir)" && pwd)
if [ "$CLOUD" = 1 ]; then
  ok "cloud session: working in its own clone ($top); push before each stage ends"
  for area in "$@"; do
    case "$area" in android|ios) warn "$area work belongs on the Mac (DEC-792); a PR review can go on here" ;; esac
  done
elif [ "$common" = "$MAIN_CLONE/.git" ]; then
  ok "repository: main clone ($MAIN_CLONE)"
else
  err "repository is $common, not the main clone $MAIN_CLONE/.git (create a worktree there: git -C $MAIN_CLONE worktree add .claude/worktrees/<name> -b <branch> origin/<base>)"
fi
[ "$CLOUD" = 1 ] || case "$top" in
  "$MAIN_CLONE") warn "working in the main clone itself; use a worktree under $MAIN_CLONE/.claude/worktrees/<name> for thread work" ;;
  "$MAIN_CLONE"/.claude/worktrees/*) ok "worktree: $top" ;;
  *) err "working copy $top is outside $MAIN_CLONE/.claude/worktrees" ;;
esac
remote=$(git remote get-url origin 2>/dev/null)
case "$remote" in
  *titsch-guilherme/my-family-pal*) ok "origin: $remote" ;;
  *) warn "origin is $remote (expected titsch-guilherme/my-family-pal)" ;;
esac
hooks=$(git config core.hooksPath)
[ "$hooks" = ".githooks" ] && ok "pre-commit hook enabled" || warn "pre-commit hook off (enable: git config core.hooksPath .githooks)"

has() { command -v "$1" >/dev/null 2>&1; }
need() { if has "$1"; then ok "$1: $($1 $2 2>&1 | grep -v WARNING | head -1)"; else err "$1 missing ($3)"; fi; }

if [ "$CLOUD" = 1 ] && ! has python3.14 && python3 -c 'import sys; sys.exit(sys.version_info < (3, 13))' 2>/dev/null; then
  warn "python3.14 missing: run the tools with python3 ($(python3 --version 2>&1))"
else
  need python3.14 --version "tools use python3.14; the system python3 (3.9) fails"
fi
for area in "$@"; do
  case "$area" in
    web|servicos)
      need node --version "Node 26.14.0, see .nvmrc"
      need pnpm --version "corepack enable"
      if [ -d "$TOOLS_DIR/node_modules/playwright" ]; then ok "playwright in $TOOLS_DIR (NODE_PATH=$TOOLS_DIR/node_modules)"; else warn "playwright not in $TOOLS_DIR (mkdir -p $TOOLS_DIR && cd $TOOLS_DIR && npm i playwright && npx playwright install chromium)"; fi ;;
    android)
      need java -version "JDK 17"
      sdk="${ANDROID_HOME:-$HOME/Library/Android/sdk}"
      [ -d "$sdk" ] && ok "Android SDK: $sdk" || err "Android SDK not found (set ANDROID_HOME or sdk.dir in codigo/apps/app-android/local.properties)"
      need maestro --version "Maestro CLI for codigo/e2e-mobile"
      if [ -d "$TOOLS_DIR/node_modules/playwright" ]; then ok "playwright in $TOOLS_DIR"; else warn "playwright not in $TOOLS_DIR (needed by comparar-design.cjs)"; fi ;;
    ios)
      need xcodebuild -version "Xcode"
      need xcodegen --version "brew install xcodegen"
      need maestro --version "Maestro CLI for codigo/e2e-mobile"
      if [ -d "$TOOLS_DIR/node_modules/playwright" ]; then ok "playwright in $TOOLS_DIR"; else warn "playwright not in $TOOLS_DIR (needed by comparar-design.cjs)"; fi ;;
    docs) : ;;
    *) warn "unknown area: $area" ;;
  esac
done

[ "$CLOUD" = 1 ] && exit $fail
echo
echo "Worktrees of the main clone:"
git -C "$MAIN_CLONE" worktree list 2>/dev/null | sed 's/^/      /'
exit $fail
