#!/usr/bin/env bash
# core: per-machine files that aren't links. Safe to re-run.
set -uo pipefail
REPO="$(cd "$(dirname "$0")/.." && pwd)"
# Zed rewrites its own settings, so ours are merged in (yours win), never linked.
if command -v python3 >/dev/null; then
  python3 "$HOME/.local/lib/dotfiles/zed-settings.py" defaults "$REPO/core/zed-settings.json" \
    && echo "Zed settings: defaults merged (~/.config/zed/settings.json)"
fi
