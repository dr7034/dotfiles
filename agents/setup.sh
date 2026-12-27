#!/usr/bin/env bash
# agents: one-time setup after the Brewfile. Safe to re-run.
set -uo pipefail
if command -v herdr >/dev/null; then
  # Herdr's agent skill teaches any agent to drive Herdr (start helpers, read panes, wait).
  if command -v npx >/dev/null; then
    echo "→ installing Herdr's agent skill for every supported agent"
    npx --yes skills add herdrdev/herdr --skill herdr -g || echo "! skill install failed; re-run ./install agents later"
  elif [[ -d "$HOME/.claude" ]]; then
    mkdir -p "$HOME/.claude/skills/herdr" && herdr --skill > "$HOME/.claude/skills/herdr/SKILL.md"
    echo "→ installed Herdr's agent skill for Claude Code (no npx found for other tools)"
  fi
  # Session restore after restarts, per tool that's installed.
  for kind in claude cursor codex; do
    bin=$kind; [[ $kind == cursor ]] && bin=cursor-agent
    command -v "$bin" >/dev/null && { echo "→ Herdr integration: $kind"; herdr integration install "$kind" || true; }
  done
fi
