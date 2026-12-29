# Spaceship prompt. Docs: https://spaceship-prompt.sh/config/intro/
# Colours are ANSI names, so they follow the terminal theme you pick with `look`.

SPACESHIP_PROMPT_ASYNC=true            # slow sections (git, versions) never block typing
SPACESHIP_PROMPT_ADD_NEWLINE=true
SPACESHIP_PROMPT_SEPARATE_LINE=true

SPACESHIP_PROMPT_ORDER=(
  dir git                              # where you are
  node bun deno python uv golang rust  # what you're running, only when relevant
  docker                               # OrbStack provides the Docker engine
  exec_time jobs                       # slow commands, background jobs
  line_sep
  exit_code char
)
SPACESHIP_RPROMPT_ORDER=(time)

SPACESHIP_DIR_TRUNC=3
SPACESHIP_DIR_COLOR=magenta
SPACESHIP_GIT_BRANCH_COLOR=blue
SPACESHIP_GIT_STATUS_COLOR=yellow
SPACESHIP_EXEC_TIME_ELAPSED=3          # show durations over 3 s
SPACESHIP_EXEC_TIME_COLOR=yellow
SPACESHIP_TIME_SHOW=true
SPACESHIP_TIME_FORMAT='%D{%H:%M}'
SPACESHIP_TIME_COLOR=8
SPACESHIP_EXIT_CODE_SHOW=true
SPACESHIP_EXIT_CODE_SYMBOL='✘ '
SPACESHIP_CHAR_SYMBOL='❯ '
SPACESHIP_CHAR_COLOR_SUCCESS=magenta
SPACESHIP_CHAR_COLOR_FAILURE=red

# Your layout from `look` (this Mac only), last so it wins.
[[ -r "$HOME/.config/dotfiles/prompt.zsh" ]] && source "$HOME/.config/dotfiles/prompt.zsh"
