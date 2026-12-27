#!/usr/bin/env bash
# agents: runs after linking (also with --link-only). Connects the shared roles and
# AGENTS.md to every agent tool on this machine. Re-run any time: role sync
exec "$HOME/.local/bin/role" sync
