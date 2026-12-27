# dotfiles

Terminal setup for an Apple Silicon Mac: zsh, git, tmux, iTerm2 and Claude Code, all in
Catppuccin Mocha with JetBrains Mono Nerd Font.

- **Overlay:** press **⌥Space** anywhere and a translucent, blurred terminal slides down
  from the top of the screen, on every desktop. Press it again to hide it.
- **Prompt:** pill-shaped segments: directory, git, language versions, command duration,
  and the time on the right.
- **Your day:** `today` (or `/today` in Claude Code) asks Claude for your calendars,
  Slack, Linear and GitHub through your connectors. Shown when you sit down.
- **Agent team:** run `herdr`, start `claude`, and type `/team <goal>`. You talk to that
  one lead; it starts builder, reviewer and tester agents in their own Herdr panes and
  worktrees, and stops before merging. Herdr shows every agent as working, blocked or done,
  and they keep running when you detach (⌃B q).
- **Scope guardrails:** each task gets a list of files it may change, approved by you.
  Builders are blocked from editing anything else; shell commands that touch other files
  are flagged to undo; the reviewer and integrator refuse any branch that strays. Only you
  change a scope. See `scope` below.
- **Shortcuts:** run `keys` for the full list.

## Install

```bash
git clone https://github.com/dr7034/dotfiles.git ~/dotfiles
cd ~/dotfiles && ./install
```

`./install` does three things:
- **Links** every file in `home/` into `~`. Anything it replaces is moved aside to
  `<file>.backup-<timestamp>`.
- **Installs** the `Brewfile` with Homebrew.
- **Connects Herdr to Claude Code:** `herdr integration install claude`, plus Herdr's agent
  skill in `~/.claude/skills/herdr`. The integration adds hook entries to
  `~/.claude/settings.json`, which is linked to this repo, so review that diff before
  committing it.

Re-running it is safe. Use `./install --link-only` to skip Homebrew.

**Then, once, in iTerm2:** Settings → Profiles, select **Desk**, then Other Actions → Set as
Default. The **Overlay** profile needs nothing: ⌥Space works as soon as iTerm2 loads it.

## What's here

| File | What it does |
|---|---|
| `home/.zprofile` | Homebrew environment (Apple Silicon first) |
| `home/.zshrc` | History, completion, Starship prompt, zoxide, fzf, eza aliases, autosuggestions, syntax highlighting. Each tool loads only if installed. |
| `home/.config/zsh/shortcuts.zsh` | Keybindings, plus the `wt`, `ports`, `killport`, `mkcd` and `keys` commands |
| `home/.gitconfig` | Defaults (`main`, rebase on pull, auto upstream, rerere, zdiff3), delta as pager, short aliases |
| `home/.gitignore_global` | `.DS_Store`, `.env` files, Claude Code's per-project local settings |
| `home/.tmux.conf` | Catppuccin status bar, ⌥-arrow pane moves, ⌥-number windows, Claude Code window, popup project picker |
| `home/.config/starship.toml` | The pill prompt |
| `home/Library/…/DynamicProfiles/dotfiles.json` | iTerm2 profiles: **Desk** (main window) and **Overlay** (⌥Space hotkey window) |
| `home/.claude/settings.json` | Claude Code permissions. **Allowed:** read-only git and test commands. **Asks first:** pushes and destructive git. **Denied:** force-push and reading `.env`. |
| `home/.claude/CLAUDE.md` | How Claude should work with you, in every project |
| `home/.claude/agents/` | Role agents: `planner`, `builder`, `reviewer`, `tester`, `integrator` |
| `home/.claude/commands/` | Slash commands: `/plan`, `/team`, `/review`, `/commit`, `/handoff` |
| `home/.claude/statusline.sh` | Claude Code status line: model · folder · branch |
| `home/.local/bin/today` | Asks Claude about your day and shows it |
| `home/.local/bin/scope` | Sets and checks the files a task's worktree may change |
| `home/.claude/hooks/scope-guard` | Claude Code hook that enforces `scope` |
| `home/.config/herdr/config.toml` | Herdr: Catppuccin, state symbols, scratch and `today` popups |
| `Brewfile` | iTerm2, the Nerd Font, Claude Code, Herdr, tmux, Starship and the CLI tools above |

## Private settings

These files are never committed:
- **`~/.gitconfig.local`:** your git name, email and signing key. The installer creates it.
  If you already had a `~/.gitconfig`, it copies your name and email across.
- **`~/.zshrc.local`:** machine-specific or secret shell settings.

## `today`

`today` asks Claude about your day using the connectors you've already connected
(calendars, Slack, Linear, GitHub), read only. The prompt is
`home/.claude/commands/today.md`; edit it to change what you get. Inside Claude Code,
`/today` does the same.

The first terminal after 30 minutes away shows the last answer straight away and
fetches a fresh one behind it. Run `today` for a fresh answer now.

The first time, run `/today` inside `claude` and allow the read tools it asks for, so the
non-interactive `today` isn't blocked.

## Scope guardrails

`scope` works in any git worktree, with or without `/team`:

```
scope set 'src/auth/*' 'tests/auth/*'   # only these may change (* includes subfolders)
scope show                              # what's allowed, and the base commit
scope check                             # changed files outside scope; exit 1 if any
scope clear
```

The scope is stored in the worktree's git folder, so it's never committed and an agent's
file tools can't edit it. With no scope set, nothing is restricted.

What's enforced, and what isn't:
- **Blocked before it happens:** edits through Claude Code's Edit, Write, MultiEdit and
  NotebookEdit tools outside the list, outside the worktree, or to the scope itself.
- **Caught straight after:** a shell command that changes other files. The agent is told
  to undo it. It can't be stopped beforehand, because a command's effects aren't known
  until it runs.
- **Caught at review:** anything still out of scope, committed or not. The reviewer and
  integrator both refuse the branch.
- **Not covered:** agents other than Claude Code (for example Cursor's), which don't run
  Claude Code hooks; there, review and merge are the only checks.

## Shortcuts

| Where | Keys |
|---|---|
| Anywhere | **⌥Space** overlay |
| Shell | **↑↓** history by prefix · **⌃R** history search · **⌃T** files · **⌥C** cd · **⌃G** jump to project · **⌃Space** accept suggestion · **⌃X⌃E** edit in editor · **⌃O** Claude Code here (`c` then ⌃O continues the last chat) |
| tmux | **⌥←→↑↓** panes · **⌥1–9** windows · prefix **\|** / **-** split · prefix **a** Claude window · prefix **f** project popup · prefix **r** reload |
| Claude Code | **/team** lead an agent team in Herdr · **/today** · **/plan** · **/review** · **/commit** · **/handoff** |
| Herdr | prefix **q** detach · prefix **t** scratch popup · prefix **d** your day · prefix **?** every key |
| Commands | `scope set <files>` / `scope show` / `scope check` task limits · `today` your day · `wt <name>` worktree + branch · `ports` · `killport <port>` · `mkcd <dir>` · `keys` |

## One thing to check

- **Claude Code.** `~/.claude/settings.json` is a link into this repo, so permissions you
  approve in Claude Code may land here. Review `git diff` before committing.
