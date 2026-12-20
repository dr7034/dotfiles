# Plan: a command centre and multi-agent desk

Status: **draft for review**. Nothing below is built yet.

## Goal

The Mac is a **command centre**: an always-on, live, agent-led desk that shows **now and the
future**, meaning every meeting, plan, task, review and conversation that needs you. It is
also the **workshop** where a team of Claude Code agents with roles (planner, builder,
reviewer, tester, integrator) works in parallel, in any language or stack.

At heart this is a **terminal setup**. Everything is designed to be language-agnostic, and
the following are **defined later**:
- which stacks get first-class presets
- which non-engineering roles join the team

Two halves, one system:
- **The desk:** live view of your world (Slack, Linear, GitHub, personal and work Google
  Calendar, agents).
- **The workshop:** the agent team that does the engineering work the desk surfaces.

This repo is rebuilt from scratch. The legacy files (old `bootstrap.sh`, `.osx`, `.macos`,
`brew.sh`, `init/`, the current `.zshrc`) are deleted. Git history keeps them.

## Ground rules for the build

- **Verify before building.** The Claude Code features this depends on (agent definition
  files, hooks, worktree isolation, agent teams and messaging, plugins, status line) are ones
  visible in current Claude Code tooling. Each is checked against the current docs before
  anything is built on it. Anything not confirmed is marked as such and not shipped.
- **Measure, don't pick favourites.** Terminal, multiplexer and prompt are chosen by benchmark
  on the actual machine.
- **Roles are enforced, not suggested.** A reviewer can't edit files because its tools don't
  allow it, not because its prompt asks it not to.

---

## 0. The desk

### What it shows

| View | Contents |
|---|---|
| **Now** | Current and next meeting with a countdown, anything blocked on you, live agents, Slack mentions and DMs waiting |
| **Today** | Both calendars merged, Linear issues due or in progress, PRs awaiting your review, your PRs awaiting others |
| **Horizon** | The next weeks: calendar, Linear cycles and projects, milestones, deadlines approaching |
| **Plans** | Every plan in one place: Linear projects, `PLAN.md` files across your repos, open decisions |
| **Agents** | The workshop team: role, task, branch, dev-server URL, state |
| **Briefing** | Agent-written: what needs you, what can wait, what changed since you last looked |

### What makes it feel alive

- **A sync daemon is always running** as a macOS background service (launchd). It keeps a
  local store current, so the desk never waits on a network call to draw.
  - **Push where possible:** Slack Socket Mode (no public URL needed).
  - **Fast polling elsewhere:** incremental sync for Google Calendar, Linear and GitHub.
  - Confirm each source's mechanism in phase 0.
- **One timeline.** Source events and workshop agent events merge into a single stream.
  Everything on screen updates as it happens.
- **The desk acts on its own (agent-led)**, within the autonomy tiers in section 7:
  - **Autonomous:** link PRs to Linear issues, flag scheduling conflicts across the two
    calendars, assemble notes for a meeting before it starts.
  - **Approval:** drafted Slack replies, moving Linear issues, starting builders on
    issues marked ready.
  - **Never without asking:** anything that sends a message or changes something outside
    the Mac.

### Surface

**Open decision E: terminal UI or local web app.**
- **Terminal UI.** Lives in a pane next to the agents. Limited visually.
- **Local web app** (Next.js on `localhost`, kept open full-screen on a display). This is
  where the component libraries from your screenshots fit: Arc UI for dashboards, Space UI
  for motion and AI interfaces. It's also the natural ancestor of Alan's desktop interface.

Recommendation: **web app as the desk, terminal panes for the workshop**, with a compact
`now` command in the terminal for a quick glance.

### Access and privacy

- **OAuth tokens** live in the macOS Keychain, never in the repo.
- **Data** lives in a local store under your home folder, git-ignored.
- **Two Google accounts.** The work account may be restricted by its Workspace admin
  (third-party app access), and installing a Slack app may need workspace-admin approval.
  Check both before phase 1b.
- **Two kinds of connection:**
  - direct APIs feed the live view, for speed and predictability
  - MCP servers for the same services let agents *act* on them

## 1. The agent team

Each role is an agent definition file (`claude/agents/<role>.md`) that sets its tools,
model tier, effort level and instructions.

| Role | Job | Can edit code? | Model tier |
|---|---|---|---|
| **Planner** | Turns a goal into a task list with acceptance criteria. Reads, doesn't write. | No | Top tier, high effort |
| **Builder** (×N) | Implements one task in its own worktree and branch. | Yes, own worktree only | Top or mid tier |
| **Reviewer** | Reviews a builder's branch for correctness against the task's criteria. Read-only, can run tests. | No | Top tier |
| **Tester** | Writes and runs unit tests and browser tests (Playwright) against that builder's live dev server. | Tests only | Mid tier |
| **Integrator** | Merges approved branches, resolves conflicts, runs the full suite, cleans up worktrees. | Yes, merges only | Top tier |
| **Researcher** (optional) | Looks up docs and APIs, returns findings. | No | Fast tier |

**Flow:**

```
you ──goal──▶ Planner ──tasks──▶ Builder 1..N (parallel, isolated)
                                     │
                         Reviewer ◀──┤──▶ Tester (against that builder's server)
                                     │
                     approved ──▶ Integrator ──▶ main
```

Rejected work goes back to the same builder with the reviewer's findings. You can step in
at any point, or run any role by hand.

**Open decision A:** who runs the flow?
- **(a)** A lead Claude session runs it and you supervise.
- **(b)** A script runs it and the agents are workers.
- **(c)** Start with (a), add (b) for repeatable pipelines.

Recommendation: (c).

## 2. Isolation and local services

- **One git worktree per builder.** No two agents ever edit the same checkout.
- **One port block per worktree.** It's written to that worktree's environment file, so any
  long-running service (web or dev server, API, database, worker) in builder-2 never
  collides with builder-1's.
- **Stack detection.** `agent new` reads the project (`package.json`, `pyproject.toml`,
  `go.mod`, `Cargo.toml`, `mise.toml`, compose files, etc.) to know how to install, run and
  test it. Stacks without a preset fall back to the project's own `CLAUDE.md`.
- **Named local URLs.** A local reverse proxy (Caddy) maps `builder-1.localhost`,
  `builder-2.localhost`, etc. to each worktree's port, so you, the tester and the browser
  all use stable names, not port numbers.
- **`agent` CLI** (in `bin/`), a single entry point:
  - `agent new <role> <task>`: creates the worktree and branch, installs dependencies,
    assigns a port, opens a pane, launches Claude Code with that role.
  - `agent ls`: shows every agent with role, branch, port, server health and state.
  - `agent attach <name>`, `agent stop <name>`, `agent done <name>` (merge or discard,
    then clean up).

## 3. Terminal, panes and persistence

- **Candidates:** Ghostty vs iTerm2 for the terminal; tmux vs zellij for panes and
  persistence. Agents keep running when you close the window.
- **Layout:** one pane per agent, coloured by role, plus a control pane showing `agent ls`
  live.
- **Benchmark (`bench/`):** shell startup with `hyperfine`, input and prompt lag with
  `zsh-bench`, and render smoothness with six busy agent panes. The winner of each goes in.

## 4. Knowing which agent needs you

- **Hooks emit events.** Every Claude Code session writes state changes (started task,
  waiting for permission, finished, failed) to a local event log.
- **Notifications** come from that log: a macOS notification when an agent is blocked or
  done, and a badge on its pane.
- **A status line in each session** shows role, worktree, port, model and context use.
- **Mission-control dashboard:** a terminal UI that reads the event log and shows the whole
  team live. Its language is chosen when it's built.

## 5. Claude Code configuration (from zero)

All of it lives in `claude/` and is symlinked to `~/.claude/`.

- `settings.json` with a stack-neutral base, plus **per-stack permission presets** added
  as stacks are defined:
  - allowed: build, run and test commands, reading ports and processes
  - always asks: anything destructive (`git push --force`, `rm -rf`, branch deletion)
- A global `CLAUDE.md` with your working preferences.
- `agents/`: the role definitions from section 1.
- `skills/`: dev-server lifecycle, "what's on this port", running and reading tests,
  hand-off notes between roles.
- `hooks/`: the event emitter from section 4, plus auto-format after edits.
- **MCP servers:** chosen per need. **Open decision B:** should agents be able to install
  components from shadcn-style registries (the Arc UI, Componentry, Space UI, Skecher UI,
  Planes type of library)?

## 6. Base layer

- **Brewfile** for everything installed: terminal, multiplexer, mise, gh, ripgrep, fd, fzf,
  zoxide, eza, bat, delta, lazygit, jq, Caddy, hyperfine. Language toolchains are added when
  stacks are defined.
- **mise** for every language runtime and its version, per project.
- **zsh:** a clean config that detects Homebrew at runtime, with a prompt chosen by
  benchmark.
- **`install`:** symlinks `home/` → `~` and `claude/` → `~/.claude/`. Safe to re-run;
  backs up anything it would replace.
- **A repo `CLAUDE.md`** so agents can safely extend this repo too.

## 7. Designed to complement Alan

This repo does not build Alan, the separate personal assistant system. It is the
workshop that Alan's Engineer agent will use, so it follows these constraints from the
start:

1. **Same autonomy tiers.** Claude Code permissions map to Alan's three tiers:
   - **Autonomous** = allow
   - **Reviewable** = allow, plus an audit-log hook
   - **Approval** = ask

   Every consequential action is recorded and can be inspected.
2. **The workshop is the Engineer's body.** The role team in section 1 is what Alan's
   Engineer hands work to, through the `agent` CLI.
3. **OpenTelemetry-compatible events.** Hooks emit agent lifecycle events (started,
   blocked, review failed, merged) in OTel format. They are not a home-grown log.
4. **A focus signal.** The workshop publishes a simple state: active agents, whether you're
   attached, what is waiting on you. Alan can use it to decide when not to interrupt.
5. **Decision records.** Agents write engineering decisions (chosen, why, rejected) in a
   fixed format that Alan's memory can ingest. They also read them, so settled questions
   aren't reopened.
6. **One way out for notifications.** All alerts go through a single `notify` step.
   Today: a macOS notification. Later: hand off to Alan.
7. **An MCP interface.** A small MCP server exposes list agents, status, start task and
   read decisions, so Alan can drive the workshop.
8. **Vendor-neutral data, private overlay.** The workshop is tied to Claude Code, but
   everything it produces (events, audit log, decisions) is in open formats. Personal
   config lives in a git-ignored local overlay, never in this public repo.

## 8. Proposed repo layout

```
desk/                command centre: sync daemon, local store, web app
bin/agent            orchestration CLI
mcp/                 workshop MCP server (for Alan)
decisions/           decision-record format and template
claude/              → ~/.claude (settings, CLAUDE.md, agents, skills, hooks)
home/                → ~ (zsh, git, terminal config)
terminal/            Ghostty / iTerm2 profiles, multiplexer layouts
dashboard/           mission-control TUI
bench/               startup, lag and render benchmarks
Brewfile
install
CLAUDE.md            instructions for agents working on this repo
```

---

## Phases

| # | Phase | Done when |
|---|---|---|
| 0 | Verify Claude Code features against current docs | Each feature in sections 1, 4 and 5 is confirmed or cut |
| 1 | Clean slate: delete legacy, new layout, Brewfile, `install`, zsh | A fresh shell works from this repo alone |
| 1b | Desk v1: sync daemon, local store, Now / Today views, one source end to end (calendar first), then the others | You sit down and see your real day, updating live |
| 2 | Benchmarks; pick terminal, multiplexer, prompt | Numbers committed in `bench/results/` |
| 3 | Claude Code core: settings (three autonomy tiers), global CLAUDE.md, role agents, audit hook | Each role runs alone, is held to its tool limits, and its actions are in the audit log |
| 4 | Orchestration: `agent` CLI, worktrees, ports, local URLs | Three builders run parallel dev servers with no collisions |
| 5 | Visibility: OTel events, focus signal, `notify`, status line, dashboard | A blocked agent is noticed within seconds; events match the OTel format |
| 5b | Interfaces for Alan: decision records, MCP server | An MCP client can list agents and start a task |
| 6 | Full pipeline: planner → builders → reviewer/tester → integrator | One real feature goes from goal to merged |
| 7 | Desk v2: Horizon, Plans, Briefing, agent actions under the autonomy tiers | The desk prepares your day before you sit down |

## Open decisions

- **A.** Who runs the flow: a lead session, a script, or both. Recommendation: both, in
  that order.
- **B.** Component-registry MCP for agents: yes or no.
- **C.** Typical scale: how many builders at once, one repo or several. This sets the port
  scheme and the dashboard layout.
- **D.** Cloud offload: send long tasks to Claude Code cloud sessions, or keep everything
  local.
- **E.** Desk surface: local web app (recommended) or terminal UI.
- **F.** Host: the desk is only "always on" while the Mac is awake. A laptop that sleeps
  pauses it; an always-on machine (e.g. a Mac mini) would keep it running and could later
  host Alan too.
- **G.** Stacks to support first, and non-engineering roles: defined later.
