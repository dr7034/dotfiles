# dotfiles

Terminal setup for an Apple Silicon Mac: zsh, git, tmux, iTerm2 and Claude Code.

## Install

```bash
git clone https://github.com/dr7034/dotfiles.git ~/dotfiles
cd ~/dotfiles && ./install
```

`./install` does three things:
- **Links** every file in `home/` into `~`. Anything it replaces is moved aside to
  `<file>.backup-<timestamp>`.
- **Installs** the `Brewfile` with Homebrew.
- **Points iTerm2** at `iterm2/` for its settings.

Re-running it is safe. Use `./install --link-only` to skip Homebrew and iTerm2.

## What's here

| File | What it does |
|---|---|
| `home/.zprofile` | Homebrew environment (Apple Silicon first) |
| `home/.zshrc` | History, completion, Starship prompt, zoxide, fzf, eza aliases, autosuggestions, syntax highlighting. Each tool loads only if installed. |
| `home/.gitconfig` | Defaults (`main`, rebase on pull, auto upstream, rerere, zdiff3), delta as pager, short aliases |
| `home/.gitignore_global` | `.DS_Store`, `.env` files, Claude Code's per-project local settings |
| `home/.tmux.conf` | Mouse, splits in the current directory, windows numbered from 1, quiet status bar |
| `home/.config/starship.toml` | A short prompt: directory, git, language versions, slow-command time |
| `home/.claude/settings.json` | Claude Code permissions. **Allowed:** read-only git and test commands. **Asks first:** pushes and destructive git. **Denied:** force-push and reading `.env`. |
| `home/.claude/CLAUDE.md` | How Claude should work with you, in every project |
| `home/.claude/agents/` | Role agents: `planner`, `builder`, `reviewer`, `tester`, `integrator` |
| `Brewfile` | iTerm2, Claude Code, tmux, Starship and the CLI tools above |
| `iterm2/` | iTerm2 saves its settings here |

## Private settings

These files are never committed:
- **`~/.gitconfig.local`:** your git name, email and signing key. The installer creates it.
  If you already had a `~/.gitconfig`, it copies your name and email across.
- **`~/.zshrc.local`:** machine-specific or secret shell settings.

## Two things to check

- **iTerm2.** In Settings → General → Settings, set "Save changes" to **Automatically**.
  Before committing `iterm2/`, look at the diff: it's a public repo, and the settings file
  can hold window and host details.
- **Claude Code.** `~/.claude/settings.json` is a link into this repo, so permissions you
  approve in Claude Code may land here. Review `git diff` before committing.
