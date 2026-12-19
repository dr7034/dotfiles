# Plan: a multi-agent coding environment

Status: **draft for review**. Nothing below is built yet.

## Goal

An Apple Silicon Mac terminal setup built around a **team of Claude Code agents with roles**
(planner, builder, reviewer, tester, integrator). They work in parallel on Node projects,
each with its own workspace and its own running dev server, and you can see at a glance
what each one is doing and which one needs you.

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

## 2. Isolation and Node dev servers

- **One git worktree per builder.** No two agents ever edit the same checkout.
- **One port block per worktree.** It's written to that worktree's `.env.local`, so
  `pnpm dev` in builder-2 never collides with builder-1.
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
- **Mission-control dashboard:** a terminal UI (Node, so it's in your own stack) that reads
  the event log and shows the whole team live.

## 5. Claude Code configuration (from zero)

All of it lives in `claude/` and is symlinked to `~/.claude/`.

- `settings.json` with permissions tuned for Node work:
  - allowed: package-manager scripts, test runs, reading ports and processes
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

- **Brewfile** for everything installed: terminal, multiplexer, mise, pnpm, gh, ripgrep,
  fd, fzf, zoxide, eza, bat, delta, lazygit, jq, Caddy, hyperfine.
- **mise** for Node and other runtime versions, per project.
- **zsh:** a clean config that detects Homebrew at runtime, with a prompt chosen by
  benchmark.
- **`install`:** symlinks `home/` → `~` and `claude/` → `~/.claude/`. Safe to re-run;
  backs up anything it would replace.
- **A repo `CLAUDE.md`** so agents can safely extend this repo too.

## 7. Proposed repo layout

```
bin/agent            orchestration CLI
claude/              → ~/.claude (settings, CLAUDE.md, agents, skills, hooks)
home/                → ~ (zsh, git, terminal config)
terminal/            Ghostty / iTerm2 profiles, multiplexer layouts
dashboard/           mission-control TUI (Node)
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
| 2 | Benchmarks; pick terminal, multiplexer, prompt | Numbers committed in `bench/results/` |
| 3 | Claude Code core: settings, global CLAUDE.md, role agents | Each role runs alone and is held to its tool limits |
| 4 | Orchestration: `agent` CLI, worktrees, ports, local URLs | Three builders run parallel dev servers with no collisions |
| 5 | Visibility: hooks, notifications, status line, dashboard | A blocked agent is noticed within seconds |
| 6 | Full pipeline: planner → builders → reviewer/tester → integrator | One real feature goes from goal to merged |

## Open decisions

- **A.** Who runs the flow: a lead session, a script, or both. Recommendation: both, in
  that order.
- **B.** Component-registry MCP for agents: yes or no.
- **C.** Typical scale: how many builders at once, one repo or several. This sets the port
  scheme and the dashboard layout.
- **D.** Cloud offload: send long tasks to Claude Code cloud sessions, or keep everything
  local.
