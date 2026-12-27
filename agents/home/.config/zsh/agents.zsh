# Agents: shell side. Tool-agnostic: set AGENT in ~/.zshrc.local to pick your default,
# e.g.  export AGENT=cursor-agent   (otherwise the first one installed of claude, cursor-agent)
if [[ -z "$AGENT" ]]; then
  for _a in claude cursor-agent; do (( $+commands[$_a] )) && { export AGENT=$_a; break; }; done; unset _a
fi
alias c='$AGENT'

# ⌃O  start your agent here. With "c" on the line, continue the last chat (Claude Code only).
_dot_agent() {
  if [[ "$BUFFER" == "c" && "$AGENT" == claude ]]; then BUFFER="claude --continue"; else BUFFER="$AGENT"; fi
  zle accept-line
}
zle -N _dot_agent
bindkey '^O' _dot_agent

# Your day, when you sit down: in the first terminal after 30 minutes away.
(( $+commands[today] )) && today --auto

_agent_keys() {
  local m=$'\e[38;2;203;166;247m' d=$'\e[38;2;108;112;134m' r=$'\e[0m'
  print "${m}  Agents${r}  ${d}(default: ${AGENT:-none installed})${r}"
  print "  ⌃O            start your agent here       c  same, as a command"
  print "  herdr         agent workspace; inside: prefix ? for keys, prefix q detach"
  print "  prefix d      your day (in Herdr)         prefix t  scratch terminal (in Herdr)"
  print "  today         your day                    scope set|show|check  task file limits"
  print "  role list     all roles                   role new <name> [--private]  make one"
  print "  Lead a team:  in Herdr, ask your agent to follow ~/.config/agents/prompts/team.md"
  print "                (Claude Code: /team <goal>)"
}
