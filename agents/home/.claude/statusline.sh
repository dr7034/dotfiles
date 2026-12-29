#!/usr/bin/env bash
# Claude Code status line: model · folder · git branch, in ANSI colours (follows `look`).
# Claude Code passes session info as JSON on stdin.
input="$(cat)"
model="$(jq -r '.model.display_name // "Claude"' <<<"$input" 2>/dev/null)"
dir="$(jq -r '.workspace.current_dir // .cwd // empty' <<<"$input" 2>/dev/null)"
dir="${dir:-$PWD}"
branch="$(git -C "$dir" branch --show-current 2>/dev/null)"

mauve=$'\e[35m' text=$'\e[39m' lav=$'\e[34m' dim=$'\e[90m' r=$'\e[0m'
printf '%s●%s %s%s%s %s·%s %s%s%s' "$mauve" "$r" "$text" "$model" "$r" "$dim" "$r" "$text" "${dir##*/}" "$r"
[[ -n "$branch" ]] && printf ' %s·%s %s %s%s' "$dim" "$r" "$lav" "$branch" "$r"
printf '\n'
