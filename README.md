# dotfiles

Terminal setup for an Apple Silicon Mac: zsh, git, tmux, iTerm2 and Claude Code, all in
Catppuccin Mocha with JetBrains Mono Nerd Font.

- **Overlay:** press **⌥Space** anywhere and a translucent, blurred terminal slides down
  from the top of the screen, on every desktop. Press it again to hide it.
- **Prompt:** pill-shaped segments: directory, git, language versions, command duration,
  and the time on the right.
- **Shortcuts:** run `keys` for the full list.

## Install

```bash
git clone https://github.com/dr7034/dotfiles.git ~/dotfiles
cd ~/dotfiles && ./install
```

`./install` does two things:
- **Links** every file in `home/` into `~`. Anything it replaces is moved aside to
  `<file>.backup-<timestamp>`.
- **Installs** the `Brewfile` with Homebrew.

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
| `Brewfile` | iTerm2, the Nerd Font, Claude Code, tmux, Starship and the CLI tools above |

## Private settings

These files are never committed:
- **`~/.gitconfig.local`:** your git name, email and signing key. The installer creates it.
  If you already had a `~/.gitconfig`, it copies your name and email across.
- **`~/.zshrc.local`:** machine-specific or secret shell settings.

## Shortcuts

| Where | Keys |
|---|---|
| Anywhere | **⌥Space** overlay |
| Shell | **↑↓** history by prefix · **⌃R** history search · **⌃T** files · **⌥C** cd · **⌃G** jump to project · **⌃Space** accept suggestion · **⌃X⌃E** edit in editor · **⌃O** Claude Code here (`c` then ⌃O continues the last chat) |
| tmux | **⌥←→↑↓** panes · **⌥1–9** windows · prefix **\|** / **-** split · prefix **a** Claude window · prefix **f** project popup · prefix **r** reload |
| Claude Code | **/plan** · **/team** · **/review** · **/commit** · **/handoff** |
| Commands | `wt <name>` worktree + branch · `ports` · `killport <port>` · `mkcd <dir>` · `keys` |

## One thing to check

- **Claude Code.** `~/.claude/settings.json` is a link into this repo, so permissions you
  approve in Claude Code may land here. Review `git diff` before committing.
