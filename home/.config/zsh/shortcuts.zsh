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

# ⌃O  start Claude Code here, or continue the last conversation if the line says "c"
_dot_claude() {
  [[ "$BUFFER" == "c" ]] && BUFFER="claude --continue" || BUFFER="claude"
  zle accept-line
}
zle -N _dot_claude
bindkey '^O' _dot_claude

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
  print -P ""
  print "${m}  Overlay${r}"
  print "  ⌥Space        show / hide the overlay terminal from any app"
  print "${m}  Shell${r}"
  print "  ↑ ↓           history matching what you've typed"
  print "  ⌃R            fuzzy history search        ⌃T  fuzzy file picker"
  print "  ⌥C            fuzzy cd                    ⌃G  jump to a project"
  print "  ⌃Space        accept suggestion           ⌃X⌃E  edit command in \$EDITOR"
  print "  ⌃O            Claude Code here  (type c then ⌃O to continue the last chat)"
  print "${m}  Herdr${r}  ${d}(run herdr; prefix is ⌃B; prefix ? shows every key)${r}"
  print "  prefix q      detach (agents keep running)   herdr  reattach"
  print "  prefix t      scratch terminal popup      prefix d  your day"
  print "${m}  tmux${r}  ${d}(prefix is ⌃B)${r}"
  print "  ⌥← ⌥→ ⌥↑ ⌥↓   move between panes          ⌥1…⌥9  go to window"
  print "  prefix |  -   split right / down          prefix c  new window"
  print "  prefix a      new window running Claude   prefix f  project picker popup"
  print "  prefix r      reload config"
  print "${m}  Commands${r}"
  print "  wt <name>     new worktree + branch       ports / killport <port>"
  print "  mkcd <dir>    make and enter a folder     keys  this list"
  print "  today         ask Claude about your day   scope set|show|check  task file limits"
  print "${m}  Claude Code${r}  ${d}(type / in a session)${r}"
  print "  /team <goal>  you talk to the lead; it runs builders, reviewers, testers in Herdr"
  print "  /today  /plan  /review  /commit  /handoff"
  print ""
}
