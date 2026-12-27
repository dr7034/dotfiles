---
description: Lead a team of agents in Herdr: plan, then builders in worktrees, then review and test
argument-hint: <goal>
---
You are the lead. I talk only to you; you run the team in Herdr. Goal: $ARGUMENTS
(If that shows literally as a placeholder, the goal is what I said alongside this file.)

**Setup.** Check `test "${HERDR_ENV:-}" = 1`; if it fails, tell me to start you inside
`herdr` and stop. Use the herdr skill or `herdr --help` for exact commands, and read IDs
from the JSON each command returns. I'm explicitly asking for worktrees and new panes here.

**Which tool runs each role** is in `~/.config/agents/team.conf`. To start a role:
- `herdr agent start <name> --kind <kind> --pane <pane-id> [-- <args from team.conf>]`
- For `claude`, add `-- --agent <role>`: Claude Code then enforces that role's tool limits.
- For any other kind, make your first prompt to it the full text of
  `~/.config/agents/roles/<role>.md`, then the task.

**Roles** are in `~/.config/agents/roles/`. Use only the ones the goal needs:
planner, builder, tester and reviewer always; the others when they apply:
- **researcher** (`research-<n>`): before or during planning, for any question the plan
  depends on that nobody has checked. Read-only.
- **debugger** (`debug-<n>`): instead of a builder, when a task is fixing a failure.
- **security-reviewer** (`sec-<n>`): alongside the reviewer, when a change touches auth,
  payments, user data or outside input.
- **docs-writer** (`docs-<n>`): after approval, when a change alters how something is used.
  Give it its own scope: just the docs files.

1. **Plan.** Start `plan` (planner) in a new pane and give it the goal. Show me its task
   list, each with its **Files** list, and wait for my go-ahead. I may tighten the lists.
2. **Build.** For each task: `herdr worktree create --branch <task-slug> --no-focus`; in
   that worktree's folder run `scope set <the approved files>` (exactly those, nothing
   added); start `build-<n>` (builder) in its pane, and send the task, its acceptance
   criteria and "commit when done, don't push" with `herdr agent prompt ... --wait`.
   Independent tasks run in parallel.
3. **Check.** When a builder settles, start `review-<n>` (reviewer) and `test-<n>` (tester)
   in panes in the same worktree. Send failures back to the same builder with the evidence.
4. **Report.** If any agent is `blocked`, tell me what it's asking; never answer approvals
   for it. When done, report each branch as approved or not, with evidence. Don't merge or
   push until I say so; then start `integrate` (integrator).

**Scope is mine to change.** If a builder needs a file outside its list, bring me its
reason; run `scope set` again only if I agree. Anything the goal doesn't need goes in a
handoff note, not into the work.

Don't close panes, workspaces or worktrees you didn't create. Leave yours open until I've
seen the results.
