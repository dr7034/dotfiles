# zsh: the core. Fast and plugin-light.
# Category files in ~/.config/zsh/*.zsh add to it (agents, terminal, ...).
# Measure startup: for i in {1..5}; do /usr/bin/time zsh -i -c exit; done

# ── Path and basics ───────────────────────────────────────────────────
typeset -U path fpath
path=("$HOME/.local/bin" $path)
# Zed for editing (git commits, ⌃X⌃E, role new); --wait returns when you close the tab.
if [[ -z "$EDITOR" ]]; then (( $+commands[zed] )) && export EDITOR="zed --wait" || export EDITOR=vim; fi
export VISUAL="$EDITOR" LANG="${LANG:-en_GB.UTF-8}"

# ── History ───────────────────────────────────────────────────────────
HISTFILE="$HOME/.zsh_history" HISTSIZE=100000 SAVEHIST=100000
setopt SHARE_HISTORY EXTENDED_HISTORY HIST_IGNORE_ALL_DUPS HIST_IGNORE_SPACE HIST_REDUCE_BLANKS

# ── Behaviour ─────────────────────────────────────────────────────────
setopt AUTO_CD AUTO_PUSHD PUSHD_IGNORE_DUPS INTERACTIVE_COMMENTS NO_BEEP
bindkey -e

# ── Completion (rebuilt at most once a day) ───────────────────────────
[[ -n "$HOMEBREW_PREFIX" ]] && fpath=("$HOMEBREW_PREFIX/share/zsh/site-functions" $fpath)
autoload -Uz compinit
if [[ -n ${ZDOTDIR:-$HOME}/.zcompdump(#qN.mh+24) ]]; then compinit; else compinit -C; fi
zstyle ':completion:*' matcher-list 'm:{a-z}={A-Za-z}'
zstyle ':completion:*' list-colors "${(s.:.)LS_COLORS}"
zstyle ':completion:*:descriptions' format '[%d]'
zstyle ':completion:*' menu no                                  # fzf-tab draws the menu
zstyle ':fzf-tab:*' switch-group '<' '>'
zstyle ':fzf-tab:complete:cd:*' fzf-preview 'eza -1 --color=always $realpath 2>/dev/null || ls $realpath'

# ── Plugins via antidote (order matters: fzf-tab first, highlighting last) ─
for _a in "${HOMEBREW_PREFIX:-/nonexistent}/opt/antidote/share/antidote/antidote.zsh" "$HOME/.antidote/antidote.zsh"; do
  [[ -f "$_a" ]] && { source "$_a"; antidote load "$HOME/.zsh_plugins.txt"; break; }
done; unset _a

# ── Tools (each only if installed) ────────────────────────────────────
(( $+commands[zoxide] )) && eval "$(zoxide init zsh)"
(( $+commands[fzf] ))    && source <(fzf --zsh)
(( $+commands[atuin] ))  && eval "$(atuin init zsh --disable-up-arrow)"   # takes ⌃R after fzf
(( $+commands[mise] ))   && eval "$(mise activate zsh)"

# Colours are ANSI names, so fzf follows the terminal theme you pick with `look`.
export FZF_DEFAULT_OPTS="--height 40% --layout reverse --border rounded \
  --color=bg+:black,bg:-1,fg:-1,fg+:-1,hl:red,hl+:red,header:red,info:magenta \
  --color=prompt:magenta,pointer:magenta,spinner:magenta,marker:blue,border:bright-black"
export BAT_THEME="ansi"

# ── Aliases ───────────────────────────────────────────────────────────
if (( $+commands[eza] )); then
  alias ls='eza --group-directories-first' ll='eza -l --git --group-directories-first' la='eza -la --git --group-directories-first'
else
  alias ll='ls -lh' la='ls -lah'
fi
alias g='git' t='tmux'

# ── Category add-ons, then machine-local settings (not in this repo) ──
for _f in "$HOME"/.config/zsh/*.zsh(N); do source "$_f"; done; unset _f
if [[ -f "$HOME/.zshrc.local" ]]; then source "$HOME/.zshrc.local"; fi
