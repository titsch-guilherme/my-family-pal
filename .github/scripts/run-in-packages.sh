#!/usr/bin/env bash
# Runs one package.json script in every package given, one after the other, and fails at the end if any of them failed:
# a broken package does not hide the others. Used by the suites that check many packages in one job (DEC-1691).
# Usage: run-in-packages.sh [--if-present] <script> <path of a package.json>...
set -uo pipefail

flags=()
if [ "$1" = "--if-present" ]; then flags+=("$1"); shift; fi
script="$1"; shift
if [ "$#" -eq 0 ]; then echo "::error::No package to run ${script} in."; exit 1; fi

failed=()
for manifest in "$@"; do
  # A glob that matches nothing arrives here as it was written.
  if [ ! -f "$manifest" ]; then echo "::error::${manifest} does not exist."; failed+=("$manifest"); continue; fi
  dir="${manifest%/package.json}"
  echo "::group::${script}: ${dir}"
  pnpm --dir "$dir" run "${flags[@]}" "$script" || failed+=("$dir")
  echo "::endgroup::"
done

if [ "${#failed[@]}" -gt 0 ]; then
  for dir in "${failed[@]}"; do echo "::error::${script} failed in ${dir}."; done
  exit 1
fi
echo "${script}: $# packages."
