# API keys you saved with `signin`, read from the macOS Keychain into this shell.
# ~/.config/dotfiles/keys holds only their names; the values never touch a file.
if [[ -r "$HOME/.config/dotfiles/keys" ]] && (( $+commands[security] )); then
  for _k in ${(f)"$(<"$HOME/.config/dotfiles/keys")"}; do
    [[ "$_k" =~ '^[A-Z_][A-Z0-9_]*$' ]] || continue
    _v="$(security find-generic-password -a "$USER" -s "dotfiles.$_k" -w 2>/dev/null)"
    [[ -n "$_v" ]] && export "$_k=$_v"
  done
  unset _k _v
fi
