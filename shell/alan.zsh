# Alan speaks first when you open a terminal (R1). Throttled inside `alan greet`,
# so new tabs and splits don't repeat it.
if [[ -o interactive ]] && (( $+commands[alan] )); then
  alan greet 2>/dev/null
fi
