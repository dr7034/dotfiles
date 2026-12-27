# dotfiles

Sets up a Mac, or the core of a Linux machine, ready to develop with a team of agents.
Pick the categories you want; each is independent.

```
git clone <this repo> ~/dotfiles && cd ~/dotfiles
./install                 # asks which categories
./install core agents     # or name them
```

Anything the installer would replace is moved aside to `<file>.backup-<timestamp>`.
Re-running it is safe. `--link-only` links files without installing anything.

| Category | What you get | Where |
|---|---|---|
| **core** | zsh, Spaceship prompt, tmux, git, CLI tools | macOS + Linux |
| **agents** | Herdr workspace, agent tools, shared roles, scope guardrails, `today` | macOS + Linux |
| **terminal** | Ghostty, with a drop-down terminal on ⌥Space | macOS |
| **apps** | Raycast, OrbStack, AeroSpace | macOS |
| **macos** | System settings: key repeat, Finder, Dock, screenshots | macOS |

Each category is a folder: `home/` is linked into `~`, its `Brewfile` is installed with
Homebrew, and `setup.sh` runs if there is one. To add something, put it in the right
folder; the installer picks it up. Run `keys` in a terminal for every shortcut.

## core

- **zsh**, starting in about 45 ms with all plugins loaded, using
  [antidote](https://antidote.sh) (plugin list: `~/.zsh_plugins.txt`):
  - fzf-tab: fuzzy menus for tab completion
  - zsh-autosuggestions: grey suggestions from history; ⌃Space accepts
  - fast-syntax-highlighting: colours commands as you type
- **Spaceship** prompt (`~/.config/spaceship.zsh`): folder, git, language versions when
  relevant, slow-command time, exit code, clock. Renders asynchronously, so it never
  holds up typing.
- **History and navigation:** atuin (⌃R searches all history), fzf (⌃T files, ⌥C folders),
  zoxide (⌃G jumps to a project). ↑↓ search history by what you've typed.
- **mise** installs each project's runtimes (Node, Python, Go, …).
- **tmux:** ⌥-arrows move between panes, ⌥1–9 switch windows; prefix **a** opens your agent,
  prefix **f** a project picker.
- **git:** modern defaults and delta for diffs. Your name and email go in
  `~/.gitconfig.local`, which is not in this repo. An existing identity is carried over.
- Commands: `wt <name>` (worktree and branch), `ports`, `killport <port>`, `mkcd`, `keys`.

## agents

Tool-agnostic: roles, prompts and guardrails are plain files any agent can use.

- **Herdr** (`~/.config/herdr/config.toml`) is the workspace. It runs Claude Code, Cursor's
  agent, Codex, Grok and others side by side, shows each as working, blocked or done, and
  keeps them running when you detach (⌃B q).
- **Shared instructions:** `~/.config/agents/AGENTS.md`. Claude Code reads it as its
  `CLAUDE.md`.
- **Roles:** `~/.config/agents/roles/`, one file each. The lead uses only the ones a goal
  needs, and tells you which before starting.

  | Area | Role | Job | Limits |
  |---|---|---|---|
  | Engineering | planner | Breaks the goal into tasks, each with its allowed files | Reads only |
  | | researcher | Answers a question the plan depends on, with sources | Reads only |
  | | builder | Does one task | Scope |
  | | debugger | Reproduces, isolates and fixes one bug | Scope |
  | | tester | Writes and runs tests for the task | Test files, within scope |
  | | reviewer | Checks the work against the task and the scope | Never edits |
  | | security-reviewer | Checks for exploitable security problems | Never edits |
  | | docs-writer | Updates docs to match the change | Docs files, within scope |
  | | integrator | Merges approved work | Checks scope; never pushes without asking |
  | Leadership | architect | Options, trade-offs and a decision, as an ADR | Writes the ADR only, within scope |
  | | strategist | Build vs buy, platform bets, roadmap trade-offs | Reads only |
  | | recruiter | Role definitions, job descriptions, interview loops | Writes docs only; never contacts anyone |
  | Product and design | product-manager | Turns a problem into a spec with acceptance criteria | Writes the spec only; never changes tickets |
  | | ux-designer | Flows, states, copy, accessibility review | Writes notes or spec, within scope |
  | Operations | sre | Incidents, runbooks, operational risk in changes | Read-only commands; never changes production |
  | | release-manager | Release contents, version, notes, go/no-go and rollback | Never tags, publishes or deploys |
  | | cost-analyst | Cloud, AI and licence spend; where to save | Reads only |
  | Data and business | data-analyst | Answers questions with read-only queries | Never writes data |
  | | support-triager | Turns customer reports into bug reports | Never replies or posts |
  | | compliance-reviewer | Licences, personal data, retention; flags for legal | Reads only; not legal advice |

  Document goals (a spec, ADR, strategy memo, hiring plan, runbook) run the same way: each
  document gets its own scope, and a different role reviews it.

  How hard the limits are: in Claude Code, a role with a `tools:` line can't use any tool
  outside it, so "reads only" is enforced. Roles that need your connectors (product-manager,
  cost-analyst, data-analyst, support-triager) have no `tools:` line, so for them "never
  changes tickets or posts" is an instruction, not a hard block; file edits are still held
  to their scope. Other tools follow the role's text.

  To add a role, add a file there and a line to `team.conf`, then re-run `./install agents`.
- **Prompts:** `~/.config/agents/prompts/`: team, plan, review, commit, handoff, today.
  In Claude Code they're slash commands (`/team`, …). With any other agent, ask it to
  follow the file.
- **A team:** inside Herdr, start your agent and give it `prompts/team.md` and a goal.
  It plans with you, starts builders in their own worktrees and panes, then a reviewer
  and tester for each, and stops before merging. `team.conf` sets which tool runs each
  role, for example Claude to lead and review, Cursor to build.
- **Your default agent:** `$AGENT`, the first installed of `claude` and `cursor-agent`.
  Override it in `~/.zshrc.local`. ⌃O starts it; so does `c`.
- **`today`** asks your agent about your day through its connectors (calendars, Slack,
  Linear, GitHub). It shows in the first terminal after 30 minutes away. `TODAY_CMD` sets
  which agent CLI to ask.

### Scope guardrails

Each task gets a list of files it may change, which you approve:

```
scope set 'src/auth/*' 'tests/auth/*'   # * includes subfolders
scope show   ·   scope check   ·   scope clear
```

| Check | Works with | When |
|---|---|---|
| Git pre-commit hook: refuses commits with files outside the scope | **any tool**, and you | at commit |
| Reviewer and integrator run `scope check` and refuse the branch | any tool | at review and merge |
| Claude Code hook: blocks out-of-scope edits before they happen, and flags shell commands that touch other files | Claude Code | as it works |

The scope lives in the worktree's git folder, so it's never committed and agents can't
edit it with their file tools. Worktrees without a scope aren't restricted. If a repo
already has a pre-commit hook, `scope set` leaves it alone and prints the line to add.
`git commit --no-verify` skips the hook; review and merge still catch it.

## terminal

Ghostty (`~/.config/ghostty/config`): Catppuccin Mocha, JetBrains Mono Nerd Font, slight
blur. **⌥Space** drops a terminal down from the top of the screen in any app. The first
time, allow Ghostty under System Settings → Privacy & Security → Accessibility; the
shortcut needs it.

## apps

- **Raycast:** launcher. To use it on ⌘Space, turn off Spotlight's shortcut first.
- **OrbStack:** Docker engine and Linux machines; replaces Docker Desktop.
- **AeroSpace** (`~/.config/aerospace/aerospace.toml`): tiles windows automatically.
  Everything is on ⌃⌥, so ⌥ stays free for the terminal:
  ⌃⌥1–9 workspaces, ⌃⌥⇧1–9 send a window there, ⌃⌥HJKL focus, ⌃⌥⇧HJKL move,
  ⌃⌥/ layout, ⌃⌥F fullscreen. AeroSpace needs Accessibility permission too.

## Private settings

Not in this repo: `~/.zshrc.local` (machine-specific shell settings, `AGENT`,
`TODAY_CMD`) and `~/.gitconfig.local` (your git identity). Keys and tokens belong in the
Keychain or your tools' own sign-in, never here.

## Not yet tested on a Mac

Tested on Linux: the installer, zsh with all plugins and the prompt, tmux, git, `scope`
and both hooks. Written from each tool's own docs and source but not yet run on a Mac:
Ghostty, AeroSpace, the macOS settings, Homebrew installs, and Herdr with real agents.
Whether AeroSpace tiles Ghostty's drop-down window is untested; if it does, float it in
AeroSpace's service mode (⌃⌥⇧; then F).
