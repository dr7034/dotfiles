#!/usr/bin/env bash
# apps: per-machine files that aren't links. Safe to re-run.
# AeroSpace has no includes, so `look` writes its config from apps/aerospace.toml with
# your keys filled in (defaults until you choose).
set -uo pipefail
if [[ -x "$HOME/.local/bin/look" ]]; then
  "$HOME/.local/bin/look" --apply </dev/null && echo "AeroSpace config written (~/.config/aerospace/aerospace.toml)"
else
  echo "! AeroSpace config not written: install core first, then run look"
fi
