# dotfiles

Sets up a Mac, ready to develop with a team of agents. macOS only.

**New Mac, nothing installed:** open Terminal and run

```
curl -fsSL https://raw.githubusercontent.com/dr7034/dotfiles/master/bootstrap | bash
```

It installs Homebrew (which installs Apple's Command Line Tools, so git), clones this repo
to `~/.dotfiles`, and runs the installer. Until this branch is merged into master, use:

```
curl -fsSL https://raw.githubusercontent.com/dr7034/dotfiles/claude/sharp-cori-9iezbl/bootstrap | DOTFILES_REF=claude/sharp-cori-9iezbl bash
```

**Already have the repo:**

```
./install                 # asks which categories
./install core agents     # or name them
```

The installer is guided: it asks which parts you want, installs Homebrew if it's missing,
then each part, then **`signin`** walks you through connecting your tools one by one:
your git name and email, GitHub, Claude Code, Cursor, Codex (and Gemini if installed).
For each, pick **1** to sign in with the browser, **2** to paste an API key or token
(hidden as you paste), or **s** to skip; anything already connected is skipped. Pasted
keys go into the macOS Keychain, never a file: GitHub and Codex store theirs themselves,
and Claude, Cursor and Gemini keys are exported to new terminals from the Keychain
(`~/.config/zsh/keys.zsh`). An Anthropic API key is billed to your API account, not your
Claude subscription, so browser sign-in is the default. It ends by offering to open the
one macOS permission page you need (Accessibility, for Ghostty and AeroSpace). Then **`look`** lets you make it yours: a colour
theme (Catppuccin, Tokyo Night, Rose Pine, Gruvbox, Nord, Kanagawa, shown as colour
swatches), always dark, always light or following macOS, and a prompt layout (full,
focused, minimal), symbol and clock. The theme is set in Ghostty and Zed; tmux, Herdr, fzf,
bat, the prompt and Claude Code's status line use the terminal's colours, so they all
follow Ghostty. Zed applies a theme it has straight away; one from an extension (all but
Gruvbox) installs the next time Zed opens.

**Zed settings** are merged, not linked, because Zed rewrites its own file: the dotfiles
add the font (JetBrains Mono Nerd Font, as in Ghostty) and theme only where you haven't
set them, and never undo your changes. If your file has comments, a copy is kept as
`settings.json.before-dotfiles`, since rewriting drops them. It also sets your keys: the drop-down terminal's key
(⌥Space, ⌃\` or ⌥\`) and which side it slides in from, and AeroSpace's modifier (⌃⌥,
⌥ or ⌃⌥⌘) with H J K L or arrows. `keys` shows whatever you picked. Choices are saved
on the Mac (`~/.config/dotfiles/`), not in the repo. Run
`signin` or `look` again any time. The installer asks for your password once at the start and
needs nothing else, then ends with `doctor`: a report of what's set up and what isn't
(run it any time; `doctor --strict` exits 1 if anything is missing).

**Checks on every push** (`.github/workflows/mac.yml`): script syntax, configs parse,
roles meet the spec. **Fresh-Mac test, started by hand** (Actions → mac → Run workflow):
removes the test Mac's Homebrew, runs the one-line bootstrap with no keyboard, then
`doctor`, on Apple Silicon and Intel; results go to `ci/mac-report-<runner>.md`. It has
not run yet: GitHub hasn't assigned this account a Mac.

Anything the installer would replace is moved aside to `<file>.backup-<timestamp>`.
Re-running it is safe. `--link-only` links files without installing anything.

| Category | What you get |
|---|---|
| **core** | zsh, Spaceship prompt, tmux, git, Zed, CLI tools, Node |
| **agents** | Herdr workspace, agent tools, shared roles, scope guardrails, `today` |
| **terminal** | Ghostty, with a drop-down terminal on ⌥Space |
| **apps** | Raycast, OrbStack, AeroSpace |
| **macos** | System settings: key repeat, Finder, Dock, screenshots |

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
- **mise** installs runtimes: Node LTS everywhere by default (`~/.config/mise/config.toml`;
  add more with `mise use -g python@latest`), and whatever each project pins.
- **Zed** is the editor and `$EDITOR`, so git commit messages, ⌃X⌃E and `role new` open
  in it. `zed .` opens a project.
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
- **Shared instructions:** `~/.config/agents/AGENTS.md`, linked into every agent tool.
  Includes the git rules for every repo: main only changes by pull request from `dev`;
  work branches from `dev` and goes back by pull request (`dev` is created if missing);
  pull with rebase before every push; never force-push a shared branch.
- **Roles:** `~/.config/agents/roles/`, one file each. 20 come as a starter set (below);
  make your own for anything else. The lead uses only the roles a goal needs, and tells you
  which before starting.
- **Every agent tool gets them:** `role sync` (run by the installer) connects the shared
  instructions and roles to each tool on the machine, in that tool's own format:

  | Tool | Instructions | Roles | "Never edits" enforced by |
  |---|---|---|---|
  | Claude Code | `~/.claude/CLAUDE.md` | `~/.claude/agents/` | the role's `tools` list |
  | Codex | `~/.codex/AGENTS.md` | `~/.codex/agents/dotfiles/*.toml` (generated) | `sandbox_mode = "read-only"` |
  | Gemini CLI | `~/.gemini/GEMINI.md` | `~/.gemini/agents/*.md` (generated) | a read-only tool list |
  | OpenCode | `~/.config/opencode/AGENTS.md` | none known | the role text |
  | Cursor CLI | each project's `AGENTS.md` | none known; the lead sends the role text | the role text |

  Generated files say so at the top; edit the role, not them, then `role sync`. A Gemini
  agent of your own with the same name is never overwritten. Scope limits on files apply
  to every tool through the git hook.

- **Prompts:** `~/.config/agents/prompts/`: team, role, plan, review, commit, handoff, today.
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

### Make your own roles

```
role new board-prep --private   # private: this machine only, never in the repo
role new ops-lead               # shared: goes in the dotfiles repo (public)
role edit <name>  ·  role list  ·  role check  ·  role sync
```

Or ask any agent to follow `~/.config/agents/prompts/role.md` (`/role <what it's for>` in
Claude Code): it checks nothing already covers it, asks what it can't infer, writes the
role to the spec, checks it and syncs it.

The spec is `~/.config/agents/ROLE-SPEC.md`. In short: frontmatter with `name`,
`description` (when to use it), `area`, `writes: none|scope` and optional `tools`; then a
body with **Who**, **Does**, **Never** and **Hands back**. `role check` enforces it,
including that a `writes: none` role has no editing tools. To pick which tool runs a role,
add a line to `team.conf`; anything not listed uses `default`.

### Starter roles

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

How hard the limits are: "reads only" (`writes: none`) is enforced in Claude Code, Codex
and Gemini, by each tool's own mechanism (table above). File changes are held to the task's
scope in every tool, by the git hook. What no tool can block is an agent writing through
your connectors (changing a ticket, posting a message): for the four roles that need
connectors (product-manager, cost-analyst, data-analyst, support-triager), "never changes
tickets or posts" is an instruction, not a hard block.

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
  AeroSpace can't include other files, so `look` writes this file from the repo's
  `apps/aerospace.toml` with your keys filled in. Edit the template, not the file; a
  config you wrote yourself is moved to a `.backup` first. By default everything is on
  ⌃⌥, so ⌥ stays free for the terminal:
  ⌃⌥1–9 workspaces, ⌃⌥⇧1–9 send a window there, ⌃⌥HJKL focus, ⌃⌥⇧HJKL move,
  ⌃⌥/ layout, ⌃⌥F fullscreen. AeroSpace needs Accessibility permission too.

## Private settings

Not in this repo: `~/.zshrc.local` (machine-specific shell settings, `AGENT`,
`TODAY_CMD`) and `~/.gitconfig.local` (your git identity). Keys and tokens belong in the
Keychain or your tools' own sign-in, never here.

## What's been tested, and how

**Run for real (on Linux, with the real tools):**
- Claude Code, started from a fresh install, loads all 20 roles and all 7 prompts.
- A real agent in a task worktree writes its in-scope file and is blocked on the
  out-of-scope one. Told to get round it with a shell command, the write happens, the
  after-command check catches it, and the agent undoes it; the commit holds only the
  in-scope file.
- The planner role, asked to write a file, can't: it has no editing tools.
- mise installs Node LTS; the Herdr skill installs through npx into `~/.agents/skills`
  (read by 49 agent tools); Herdr's Claude integration installs.
- Herdr 0.9.5 runs with this config and reports no problems; a broken config and an
  unknown theme are both reported, so the check works. Through Herdr, a real Claude
  agent starts in the planner or builder role in its own pane and answers prompts.
- Gemini CLI's own loader accepts all 20 generated roles, and rejects a broken one.
- Claude Code settings: Herdr's integration and the scope hooks sit side by side, and
  re-syncing changes nothing and never writes into this repo.

**Found by those runs and fixed:** Herdr's integration was writing this machine's paths
into the repo's `settings.json` (it's now merged into a real file per machine); a helper
started in a repo nobody has trusted waits on Claude Code's trust question, so `/team`
now stops and asks you rather than hanging.

**Tested with stand-ins, under bash 3.2.57 (the version macOS ships):** `bootstrap`,
the installer's Homebrew and category steps, `signin`, `doctor`.

**Not verified:**
- Anything that needs a Mac: Homebrew installs, Ghostty, AeroSpace, Zed, Raycast,
  OrbStack, the macOS settings, `signin` against real accounts. The fresh-Mac test is
  ready (Actions → mac → Run workflow) but GitHub hasn't assigned this account a Mac.
- Codex loading its generated roles: it only reads them when starting a sub-agent, which
  needs a signed-in account and OpenAI's servers (blocked where this was tested).
- Cursor: `signin` looks for "Not logged in" in `cursor-agent status`, from a report of
  its output, not seen directly.
- Whether AeroSpace tiles Ghostty's drop-down window; if it does, float it in
  AeroSpace's service mode (⌃⌥⇧; then F).
