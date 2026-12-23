#!/usr/bin/env bash
# Claude Code status line: model · folder · git branch, in Catppuccin Mocha.
# Claude Code passes session info as JSON on stdin.
input="$(cat)"
model="$(jq -r '.model.display_name // "Claude"' <<<"$input" 2>/dev/null)"
dir="$(jq -r '.workspace.current_dir // .cwd // empty' <<<"$input" 2>/dev/null)"
dir="${dir:-$PWD}"
branch="$(git -C "$dir" branch --show-current 2>/dev/null)"

mauve=$'\e[38;2;203;166;247m' text=$'\e[38;2;205;214;244m' lav=$'\e[38;2;180;190;254m' dim=$'\e[38;2;108;112;134m' r=$'\e[0m'
printf '%s●%s %s%s%s %s·%s %s%s%s' "$mauve" "$r" "$text" "$model" "$r" "$dim" "$r" "$text" "${dir##*/}" "$r"
[[ -n "$branch" ]] && printf ' %s·%s %s %s%s' "$dim" "$r" "$lav" "$branch" "$r"
printf '\n'
