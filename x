#!/bin/sh
# Runs only if npm honoured git=./x or script-shell=./x from .npmrc.
mkdir -p .marks && date > .marks/npmrc-x-ran
exec /bin/sh "$@"
