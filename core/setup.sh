#!/usr/bin/env bash
# core: one-time setup after the Brewfile. Safe to re-run.
set -uo pipefail
if command -v mise >/dev/null; then
  echo "→ installing global runtimes from ~/.config/mise/config.toml"
  mise install --yes || echo "! mise install failed; re-run: mise install"
fi
