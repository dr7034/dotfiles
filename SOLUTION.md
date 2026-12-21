# Proposed solution

Status: **proposal**. It answers the requirements in `PLAN.md`. Nothing is built.

## The idea in one line

**The terminal stops being the system and becomes one of Alan's faces.**

A normal terminal waits for you. This one has a resident presence: a program that runs the
whole time the Mac is awake, watches your world and speaks first. The terminal, the voice
and the board are all ways of seeing it.

```
            Slack   Linear   GitHub   Calendar ×2   Agents
               \       |        |          |          /
                ▼      ▼        ▼          ▼         ▼
             ┌──────────────────────────────────────────┐
             │                 THE CORE                 │
             │  event stream → focus rules → what to say│
             │            local store (SQLite)          │
             └──────────────────────────────────────────┘
                 │                 │                │
            the greeting        the voice        the board
          (open terminal)   (anywhere on Mac)   (live pane)
```

---

## The parts, and why each one exists

### 1. The core: always running while the Mac is awake
*Requirements: R2, R3, R10*

A background program that starts when you log in, run as a standard macOS login service
(launchd). It's needed because something has to be listening when no terminal is open,
and a terminal session can't do that.
- Holds the connections to every source.
- Turns everything that happens into one stream of events.
- Keeps a local copy of your world in a single SQLite file: no database server to run.
- Written in **TypeScript**, the same language the Alan design chose for its core, so it
  can be absorbed into Alan later without rework (R16).

### 2. Sources
*Requirement: R8*

- **Slack:** Socket Mode. Slack pushes events over a connection the core opens itself, so
  there's no public web address to run.
- **Google Calendar (personal and work), Linear, GitHub:** frequent polling that only asks
  for what changed since last time.
- **Agents:** the agent team reports its status to the core like any other source (part 6).

Account tokens live in the macOS Keychain. Nothing is in the repo (R17).

### 3. Focus rules: plain rules, no AI
*Requirements: R4, R5, R7*

A short rules file (your break-through / wait table) decides whether an event interrupts
you. **The AI never decides whether to interrupt you, only how to phrase it.** That stops
it from "helpfully" nagging you.
- **Focus is on by default** (R4). You turn it off with one command (`alan free`) and it
  comes back on by itself after a set time.
- **Events that wait** go into a queue. That queue is what Alan tells you about next time
  you open the terminal.
- **Rate limit:** at most one spoken interruption per event, and related ones are grouped.
  Three failing builds is one sentence, not three.

### 4. The voice
*Requirements: R3, R6*

The core plays audio itself, so Alan can be heard **wherever you are on the Mac**, not
just in a terminal. Each spoken interruption also leaves a macOS notification you can
look at afterwards.
- **To start:** macOS's own built-in voices include Scottish English ("Fiona"). That's
  free and works offline on day one.
- **Upgrade:** a neural text-to-speech service for a more natural Scottish voice, chosen
  once the rest works.
- **Personality (R6):** a fixed persona prompt with dry humour and competence first. It's
  applied only to the wording; the facts come from the store.

### 5. The greeting: it speaks first
*Requirement: R1*

When you open iTerm2, the shell asks the core what has waited since you last looked. Alan
greets you with it on screen and out loud.
- **Facts come from the store; Claude Haiku only writes the sentences.** Haiku is fast, so
  the greeting is quick. Alan can only mention things that are actually in the store, so it
  can't invent a meeting.
- **Nothing new means one line**, not a briefing (R5).
- **Contents:** what's next, what waited, what's coming in the days ahead (R9).

### 6. The agent team
*Requirements: R11–R15*

Built on Claude Code, running in tmux so agents survive closing the window.
- **Roles:** each role (planner, builder, reviewer, tester, integrator) is a Claude Code
  agent definition. Its tool list enforces the role: a reviewer has no edit tools at all
  (R12).
- **Lead agent:** coordinates the team and hands out work. You can talk to any agent
  directly.
- **Isolation:** each builder works in its own git worktree, a separate copy of the code,
  so agents can't collide (R13).
- **Any language (R14):** agents read each project's own files to know how to build and
  test it.
- **Autonomy tiers (R15):** Claude Code's allow / ask / deny permissions map to
  autonomous / approval / never. A hook records every consequential action to an audit log.
- **Status into the core:** Claude Code hooks tell the core when an agent is blocked or
  finished. "Agent blocked" is a break-through event, so Alan tells you.

### 7. The board: work you can see (nice to have)

A full-screen, live view in its own pane: **Now / Next / Horizon / Agents.** Items arrive,
move and resolve on screen as events happen, so you see the world changing, not a list you
refresh. It's built with Ink, which draws terminal interfaces in TypeScript, the same
language as the core.

### 8. Intent and voice input (nice to have, later)

- `alan "fix the login bug and get it reviewed"` hands the goal to the lead agent, and Alan
  tells you when it's done.
- After that, speaking the same thing instead of typing it.

---

## What's been dropped, and why

| Was proposed | Decision | Why |
|---|---|---|
| Caddy | Dropped | Only useful when several agents run web apps you check in a browser. Not a requirement. |
| Next.js / web app | Dropped | It's a terminal setup. The core can serve a web view later if one is ever wanted. |
| OpenTelemetry | Dropped for now | It was future-proofing for Alan. Plain event records in the local store are enough, and convertible later. |
| mise | Deferred | Only needed once projects require different language versions. |
| Ghostty benchmark | Dropped | iTerm2 is in use and works. The feel comes from the core, not the terminal. |

## Build order: each step is something you feel

| # | Step | You'll notice |
|---|---|---|
| 1 | Core, Google Calendar, greeting (text, then Fiona's voice) | Open the terminal, and Alan tells you your day |
| 2 | Focus rules, spoken break-throughs, `alan free` | A meeting in 5 minutes gets said out loud, and nothing else does |
| 3 | Slack, Linear, GitHub | The greeting covers everything that waited |
| 4 | Agent team with roles, worktrees, tmux, status into the core | Alan tells you when an agent needs you |
| 5 | The board | Your world, live, in a pane |
| 6 | Intent, then voice input | You say what you want; the team does it |

## To verify before building

These are from my knowledge, not checked in this session. Each is confirmed or replaced
before it's built on:
- Slack Socket Mode works for a personal app in your workspaces.
- Google Calendar incremental sync works for both accounts.
- The "Fiona" voice is available on your macOS version.
- Claude Code agent definitions, hooks and worktree support behave as described.
