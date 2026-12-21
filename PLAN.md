# Requirements: the command centre

Status: **gathering requirements**. No solution has been chosen and nothing is built.

## What this is

A terminal setup on an Apple Silicon Mac that is a **command centre**: an agent-led desk that
is always on, feels alive, and gives a view into **now and the future**: every plan, task list,
meeting and conversation that needs you. It is also where a **team of agents with roles**
does the work.

This repo starts from scratch. The legacy files are removed; git history keeps them.

## Requirements

### Speaking first (the core)

| # | Requirement |
|---|---|
| R1 | **It speaks first when you open it**, without being asked. |
| R2 | **Interruptions are triggered by events**, never on a timer. |
| R3 | **A spoken voice that reaches you anywhere on the Mac**, not only in the terminal. |
| R4 | **Deep focus is the default** unless you say otherwise. |
| R5 | **Useless nagging is the worst failure.** Missing something is the lesser evil. |
| R6 | **Alan's personality:** dry humour, competence first. |
| R7 | **Only events matching rules you set break focus.** It doesn't decide or learn this on its own. |

### What it knows about

| # | Requirement |
|---|---|
| R8 | Sources: **Slack, Linear, GitHub, Google Calendar (personal and work).** |
| R9 | Shows **now and the future**: every plan, task list and commitment, not just today. |
| R10 | **Always on and live.** It updates as things happen, not when asked. |

### The agent team

| # | Requirement |
|---|---|
| R11 | **Every agent has a role** (e.g. planner, builder, reviewer, tester, integrator). |
| R12 | **Roles are enforced.** An agent can't act outside its role. |
| R13 | Agents work **in parallel without getting in each other's way.** |
| R14 | **Works with any language or stack.** It is not tied to one. |
| R15 | **Consequential actions follow autonomy tiers** (autonomous / reviewable / needs approval) and leave an audit trail. |

### Fit and boundaries

| # | Requirement |
|---|---|
| R16 | **Complements Alan** (a separate system, not built here). Alan should later be able to use what this produces without rework. |
| R17 | **This repo is public.** No personal data, accounts or tokens are ever committed. |

### Nice to have

- **Intent:** say what you want done and the team works out how.
- **Work you can see:** agents and tasks visible as live things, not scrolling text.
- **Voice input:** talking to it, not only hearing it.

### Already in use, or acceptable

- iTerm2 is what's in use today.
- Fine with: tmux, Claude Haiku. (*Haiku* to confirm: the fast Claude model?)

---

## Open questions

**Focus rules (R7).** For each event, does it **break through** or **wait**?

| Event | Break through or wait? |
|---|---|
| Meeting starting soon (how many minutes before?) | |
| Someone waiting in Slack (DMs? mentions? after how long?) | |
| Review requested | |
| Agent blocked, waiting on you | |
| Agent finished | |
| Build failing (any, or only main or production?) | |
| Calendar clash | |
| Linear issue assigned (any, or only urgent?) | |

**Other questions:**
- **Events that wait:** do they stay silent until you next open it, or show quietly somewhere
  you can glance at?
- **Voice:** what should it sound like? Any accent?
- **Always on:** the Mac sleeps. Is "always on" meant while the Mac is awake, or does it need
  to run when the laptop is closed?
- **Admin checks:** does your work Google account allow third-party app access? Does
  installing a Slack app need admin approval?
- **Agent team:**
  - who coordinates it: a lead agent, you, or both
  - how many agents at once
  - local only, or also cloud
- **Later:** which stacks come first; whether there are non-engineering roles.

---

## Later: solution ideas, not chosen

Recorded so they aren't lost. None is decided, and each must earn its place against the
requirements above.

- Terminal and panes: Ghostty, iTerm2, tmux, zellij
- Isolation: git worktrees per agent, port block per agent, local names via Caddy
- Runtimes: mise
- Desk surface: terminal UI, or a local web app (Next.js) using the component libraries from
  the screenshots
- Live data: background service (launchd), local store, Slack Socket Mode, incremental sync
- Events and records: OpenTelemetry format, decision records, MCP server for Alan
- Claude Code: role agent files, hooks, status line, skills, permission presets
- Measurement: hyperfine, zsh-bench
