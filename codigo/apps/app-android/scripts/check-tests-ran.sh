#!/usr/bin/env bash
# Fails when a source set with JVM tests left no JUnit result: its test task is missing from the Gradle command.
# Run after the tests, from anywhere: scripts/check-tests-ran.sh
set -euo pipefail
cd "$(dirname "$0")/.."

missing=0
total=0
while IFS= read -r source_set; do
  grep -rqE --include='*.kt' '@(Test|ParameterizedTest)\b' "$source_set" || continue
  module="${source_set%/src/*}"
  # src/test runs in any test task of the module; src/testDev only in testDevDebugUnitTest.
  case "${source_set##*/}" in
    test) task='*' ;;
    *) task="${source_set##*/}DebugUnitTest" ;;
  esac
  results=$(find "$module/build/test-results" -path "$module/build/test-results/$task/TEST-*.xml" 2>/dev/null || true)
  if [ -z "$results" ]; then
    echo "::error::$source_set has tests, but no test task ran them."
    missing=1
    continue
  fi
  tests=$(echo "$results" | tr '\n' '\0' | xargs -0 grep -h '<testsuite ' | sed -E 's/.* tests="([0-9]+)".*/\1/' | awk '{ sum += $1 } END { print sum + 0 }')
  echo "$source_set: $tests"
  total=$((total + 1))
done < <(find . -type d -path '*/src/test*' -prune -not -path '*/build/*' | sort)

echo "$total source sets with tests ran them."
exit "$missing"
