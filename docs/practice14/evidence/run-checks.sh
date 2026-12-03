#!/bin/bash
# usage: run-checks.sh <title>
echo "# $1 @ $(git rev-parse --abbrev-ref HEAD) $(git rev-parse HEAD)"
echo "# $(date '+%Y-%m-%d %H:%M %Z'), node $(node -v), npm $(npm -v)"
for c in "npm test" "npm run typecheck" "npm run lint" "npm run build"; do
  echo; echo "\$ $c"
  $c 2>&1 | sed 's/\x1b\[[0-9;]*m//g'
  echo "exit code: ${PIPESTATUS[0]}"
done
