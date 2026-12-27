# ── Path ──────────────────────────────────────────────────────────────
typeset -U path
path=("$HOME/.local/bin" $path)

export EDITOR="${EDITOR:-vim}"
export LANG="${LANG:-en_GB.UTF-8}"

# ── History ───────────────────────────────────────────────────────────
HISTFILE="$HOME/.zsh_history"
HISTSIZE=100000
SAVEHIST=100000
setopt SHARE_HISTORY EXTENDED_HISTORY HIST_IGNORE_ALL_DUPS HIST_IGNORE_SPACE HIST_REDUCE_BLANKS

# ── Behaviour ─────────────────────────────────────────────────────────
setopt AUTO_CD INTERACTIVE_COMMENTS NO_BEEP
bindkey -e

# ── Completion ────────────────────────────────────────────────────────
autoload -Uz compinit && compinit -d "$HOME/.zcompdump"
zstyle ':completion:*' matcher-list 'm:{a-z}={A-Za-z}'
zstyle ':completion:*' menu select

# ── Tools (each only if installed) ────────────────────────────────────
(( $+commands[starship] )) && eval "$(starship init zsh)"
(( $+commands[zoxide] ))   && eval "$(zoxide init zsh)"
(( $+commands[fzf] ))      && source <(fzf --zsh)

if (( $+commands[eza] )); then
  alias ls='eza --group-directories-first'
  alias ll='eza -l --git --group-directories-first'
  alias la='eza -la --git --group-directories-first'
else
  alias ll='ls -lh' la='ls -lah'
fi
alias g='git' t='tmux' c='claude'

# Colours that match the terminal theme (Catppuccin Mocha)
export FZF_DEFAULT_OPTS="--height 40% --layout reverse --border rounded \
  --color=bg+:#313244,bg:-1,spinner:#f5e0dc,hl:#f38ba8,fg:#cdd6f4,header:#f38ba8 \
  --color=info:#cba6f7,pointer:#f5e0dc,marker:#b4befe,fg+:#cdd6f4,prompt:#cba6f7,hl+:#f38ba8,border:#45475a"
export BAT_THEME="ansi"

# Shortcuts and small commands (see `keys`)
source "$HOME/.config/zsh/shortcuts.zsh"

# Your day, when you sit down: shown in the first terminal after 30 minutes away.
(( $+commands[today] )) && today --auto

# iTerm2 shell integration (marks, badges, "alert on next mark").
[[ -f "$HOME/.iterm2_shell_integration.zsh" ]] && source "$HOME/.iterm2_shell_integration.zsh"

# ── Machine-local and private settings (not in this repo) ─────────────
[[ -f "$HOME/.zshrc.local" ]] && source "$HOME/.zshrc.local"

# ── Plugins (syntax highlighting must load last) ──────────────────────
if [[ -n "$HOMEBREW_PREFIX" ]]; then
  [[ -f "$HOMEBREW_PREFIX/share/zsh-autosuggestions/zsh-autosuggestions.zsh" ]] &&
    source "$HOMEBREW_PREFIX/share/zsh-autosuggestions/zsh-autosuggestions.zsh"
  [[ -f "$HOMEBREW_PREFIX/share/zsh-syntax-highlighting/zsh-syntax-highlighting.zsh" ]] &&
    source "$HOMEBREW_PREFIX/share/zsh-syntax-highlighting/zsh-syntax-highlighting.zsh"
fi
