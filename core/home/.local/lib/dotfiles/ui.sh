# Terminal styling for the installer and setup steps. Source it; works in bash 3.2.
# 256-colour only, so it looks right in macOS Terminal (used for the first run) and Ghostty.
# NO_COLOR=1, or output that isn't a terminal, turns colour off.

if [[ -t 1 && -z "${NO_COLOR:-}" ]]; then
  _c() { printf '\033[38;5;%sm' "$1"; }
  C_MAUVE="$(_c 183)"; C_BLUE="$(_c 111)"; C_SKY="$(_c 117)"; C_GREEN="$(_c 151)"
  C_YELLOW="$(_c 223)"; C_RED="$(_c 211)"; C_DIM="$(_c 245)"; C_TEXT="$(_c 189)"
  C_BOLD=$'\033[1m'; C_OFF=$'\033[0m'
else
  C_MAUVE=""; C_BLUE=""; C_SKY=""; C_GREEN=""; C_YELLOW=""; C_RED=""; C_DIM=""; C_TEXT=""
  C_BOLD=""; C_OFF=""
fi

ui_banner() {   # $1: subtitle. Block letters with a mauve → sky gradient.
  local i=0 row
  local -a colours=(183 177 147 111 117 116)
  echo
  while IFS= read -r row; do
    if [[ -n "$C_OFF" ]]; then printf '  \033[38;5;%sm%s%s\n' "${colours[$i]}" "$row" "$C_OFF"; else echo "  $row"; fi
    i=$((i+1))
  done <<'ART'
██████╗  ██████╗ ████████╗███████╗██╗██╗     ███████╗███████╗
██╔══██╗██╔═══██╗╚══██╔══╝██╔════╝██║██║     ██╔════╝██╔════╝
██║  ██║██║   ██║   ██║   █████╗  ██║██║     █████╗  ███████╗
██║  ██║██║   ██║   ██║   ██╔══╝  ██║██║     ██╔══╝  ╚════██║
██████╔╝╚██████╔╝   ██║   ██║     ██║███████╗███████╗███████║
╚═════╝  ╚═════╝    ╚═╝   ╚═╝     ╚═╝╚══════╝╚══════╝╚══════╝
ART
  echo "  ${C_DIM}──────────────────────────────────────────────────────────────${C_OFF}"
  echo "  ${C_TEXT}${1:-}${C_OFF}"
  echo
}

UI_STEP_START=0
ui_step() {     # $1 n, $2 total, $3 title, $4 optional detail
  UI_STEP_START=$(date +%s)
  echo
  echo "  ${C_MAUVE}◆${C_OFF} ${C_DIM}step $1 of $2${C_OFF}  ${C_BOLD}${C_TEXT}$3${C_OFF}${4:+  ${C_DIM}$4${C_OFF}}"
}
ui_step_done() {
  local s=$(( $(date +%s) - UI_STEP_START ))
  echo "  ${C_DIM}╰─ done${C_OFF}${C_DIM} in ${s}s${C_OFF}"
}
ui_section() { echo; echo "  ${C_BLUE}┌${C_OFF} ${C_BOLD}${C_TEXT}$1${C_OFF}"; }
ui_line()  { echo "  ${C_DIM}│${C_OFF}  $*"; }
ui_ok()    { echo "  ${C_DIM}│${C_OFF}  ${C_GREEN}✓${C_OFF} $*"; }
ui_warn()  { echo "  ${C_DIM}│${C_OFF}  ${C_YELLOW}!${C_OFF} $*"; }
ui_err()   { echo "  ${C_DIM}│${C_OFF}  ${C_RED}✗${C_OFF} $*"; }
ui_dim()   { echo "  ${C_DIM}│  $*${C_OFF}"; }
ui_end()   { echo "  ${C_BLUE}└${C_OFF}"; }
ui_indent() { sed "s/^/  ${C_DIM}│${C_OFF}  /"; }

# ui_ask VAR "Question" [default]: a line of text
ui_ask() {
  local _v
  printf '  %s│%s  %s›%s %s%s%s ' "$C_DIM" "$C_OFF" "$C_MAUVE" "$C_OFF" "$2" "${3:+ ${C_DIM}($3)}" "$C_OFF"
  IFS= read -r _v || _v=""
  [[ -z "$_v" ]] && _v="${3:-}"
  eval "$1=\$_v"
}
# ui_secret VAR "Prompt": hidden input, never echoed or stored in history
ui_secret() {
  local _v
  printf '  %s│%s  %s›%s %s %s(hidden as you paste)%s ' "$C_DIM" "$C_OFF" "$C_MAUVE" "$C_OFF" "$2" "$C_DIM" "$C_OFF"
  IFS= read -rs _v || _v=""
  echo
  eval "$1=\$_v"
}
# ui_choose VAR "Question" "key|label" ...: a choice; the default is UI_DEFAULT if set,
# else the first option
ui_choose() {   # UI_NUM=1: show 1 2 3 instead of the keys (for keys nobody wants to type)
  local _var="$1" _q="$2"; shift 2
  local _o _k _n=0 _default="${UI_DEFAULT:-}" _shown=""
  [[ -z "$_default" ]] && _default="${1%%|*}"
  ui_line "$_q"
  for _o in "$@"; do
    _n=$((_n+1)); _k="${_o%%|*}"
    [[ -n "${UI_NUM:-}" ]] && { [[ "$_k" == "$_default" ]] && _shown="$_n"; _k="$_n"; }
    printf '  %s│%s     %s%s%s  %s\n' "$C_DIM" "$C_OFF" "$C_SKY" "$_k" "$C_OFF" "${_o#*|}"
  done
  local _a; ui_ask _a "choose" "${_shown:-$_default}"
  _n=0
  for _o in "$@"; do
    _n=$((_n+1))
    if [[ "${_o%%|*}" == "$_a" || ( -n "${UI_NUM:-}" && "$_n" == "$_a" ) ]]; then eval "$_var=\${_o%%|*}"; return; fi
  done
  eval "$_var=\$_default"
}
ui_yes() {   # ui_yes "Question": default yes
  local _a; ui_ask _a "$1 [Y/n]"
  [[ ! "$_a" =~ ^[Nn] ]]
}
