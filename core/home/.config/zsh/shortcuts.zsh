# ── Keyboard shortcuts ────────────────────────────────────────────────
# Run `keys` to see this list in the terminal.

# ↑ / ↓  search history by what you've already typed
autoload -Uz up-line-or-beginning-search down-line-or-beginning-search
zle -N up-line-or-beginning-search
zle -N down-line-or-beginning-search
bindkey '^[[A' up-line-or-beginning-search
bindkey '^[[B' down-line-or-beginning-search

# ⌥← / ⌥→  move by word   (iTerm2 profile sends Option as Esc+)
bindkey '^[b' backward-word
bindkey '^[f' forward-word

# ⌃X ⌃E  edit the current command in $EDITOR
autoload -Uz edit-command-line
zle -N edit-command-line
bindkey '^X^E' edit-command-line

# ⌃Space  accept the grey autosuggestion
bindkey '^ ' autosuggest-accept

# ⌃G  jump to a project (fuzzy, ranked by how often you go there)
_dot_jump() { zle -I; zi && zle reset-prompt; }
(( $+commands[zoxide] )) && { zle -N _dot_jump; bindkey '^G' _dot_jump; }

# ── Commands ──────────────────────────────────────────────────────────
mkcd() { mkdir -p "$1" && cd "$1"; }

# wt <name>   new git worktree + branch beside this repo, and cd into it
wt() {
  [[ -n "$1" ]] || { echo "usage: wt <branch-name>"; return 1; }
  local root; root="$(git rev-parse --show-toplevel)" || return
  local dir="${root:h}/${root:t}-$1"
  git worktree add -b "$1" "$dir" && cd "$dir"
}

# ports        what's listening      killport <port>   stop it
ports()    { lsof -nP -iTCP -sTCP:LISTEN; }
killport() { [[ -n "$1" ]] && lsof -ti tcp:"$1" | xargs -r kill; }

keys() {
  local m=$'\e[38;2;203;166;247m' d=$'\e[38;2;108;112;134m' r=$'\e[0m'
  h() { print "${m}  $1${r}${2:+  ${d}$2${r}}"; }
  print ""
  if [[ "$OSTYPE" == darwin* ]]; then
    h "Mac"
    print "  ⌥Space        drop-down terminal (Ghostty), from any app"
    print "  ⌃⌥1…9         go to workspace (AeroSpace)  ⌃⌥⇧1…9  send window there"
    print "  ⌃⌥H J K L     focus window               ⌃⌥⇧H J K L  move it"
    print "  ⌃⌥/  ⌃⌥F      change layout / fullscreen ⌘Space  Raycast"
  fi
  h "Shell"
  print "  ↑ ↓           history matching what you've typed"
  print "  ⌃R            search all history (atuin)  ⌃T  fuzzy file picker"
  print "  ⌥C            fuzzy cd                    ⌃G  jump to a project"
  print "  Tab           fuzzy completion (< > switch group)"
  print "  ⌃Space        accept suggestion           ⌃X⌃E  edit command in \$EDITOR"
  h "tmux" "(prefix ⌃B)"
  print "  ⌥← ⌥→ ⌥↑ ⌥↓   move between panes          ⌥1…⌥9  go to window"
  print "  prefix |  -   split right / down          prefix c  new window"
  print "  prefix a      new window with your agent  prefix f  project picker popup"
  print "  prefix r      reload config"
  h "Commands"
  print "  wt <name>     new worktree + branch       ports / killport <port>"
  print "  mkcd <dir>    make and enter a folder     keys  this list"
  print "  look          theme and prompt            signin  connect tools (keys, logins)"
  print "  doctor        what's set up, what isn't"
  (( $+functions[_agent_keys] )) && _agent_keys
  print ""
  unfunction h
}
