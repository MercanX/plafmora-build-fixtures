#!/usr/bin/env bash
# Publishes the Plafmora build fixtures: every folder under fixtures/ becomes a
# branch of the same name with only that project in it; main gets this folder
# (README, script, fixtures) for reference. Each branch is one fresh commit and
# is force-pushed, so the remote always matches this folder exactly.
#
# Usage: bash push.sh [remote-url]
set -euo pipefail

url="${1:-https://github.com/MercanX/plafmora-build-fixtures.git}"
here="$(cd "$(dirname "$0")" && pwd)"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT

publish() { # publish <branch> <source folder>
  local b="$1" src="$2" w="$tmp/$1"
  mkdir -p "$w"
  (cd "$src" && tar --exclude=.git --exclude=node_modules -cf - .) | (cd "$w" && tar -xf -)
  (
    cd "$w"
    git init -q -b "$b"
    git config core.autocrlf false
    git config core.filemode true
    git add -A
    [ -f x ] && git update-index --chmod=+x x
    [ -f push.sh ] && git update-index --chmod=+x push.sh
    git commit -q -m "Fixture: $b"
    git push -q --force "$url" "HEAD:refs/heads/$b"
  )
  echo "pushed $b"
}

publish main "$here"
for d in "$here"/fixtures/*/; do
  publish "$(basename "$d")" "$d"
done
echo "done: $url"
